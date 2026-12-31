import "dotenv/config";
import http from "node:http";
import express from "express";
import { WebSocketServer } from "ws";
import { SessionManager } from "./sessionManager.js";

const PORT = Number(process.env.WORKER_PORT || 4100);
const WORKER_SECRET = process.env.WORKER_SECRET || "";
const PHP_API_BASE = (process.env.PHP_API_BASE || "https://ditik.saz.web.id/api").replace(/\/$/, "");

const app = express();
app.use(express.json({ limit: "1mb" }));

// Simpan koneksi WebSocket overlay berdasarkan token member
/** @type {Map<string, Set<import('ws').WebSocket>>} */
const clientsByToken = new Map();

function broadcast(token, message) {
  const set = clientsByToken.get(token);
  if (!set || set.size === 0) return;
  const serialized = JSON.stringify(message);
  for (const ws of set) {
    if (ws.readyState === 1) {
      ws.send(serialized);
    }
  }
}

const sessionManager = new SessionManager(broadcast);

// Middleware keamanan untuk endpoint internal (hanya dipanggil PHP API)
function requireInternalSecret(req, res, next) {
  if (WORKER_SECRET && req.headers["x-internal-secret"] !== WORKER_SECRET) {
    return res.status(403).json({ ok: false, message: "Akses ditolak." });
  }
  return next();
}

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "ditik-live-service", activeSessions: sessionManager.sessions.size });
});

app.post("/internal/connect", requireInternalSecret, async (req, res) => {
  const { token, username, expired_at, music_request_enabled } = req.body || {};
  const result = await sessionManager.connect({
    token,
    username,
    expiredAt: expired_at,
    musicRequestEnabled: music_request_enabled,
  });
  res.status(result.ok ? 200 : 400).json(result);
});

app.post("/internal/disconnect", requireInternalSecret, (req, res) => {
  const { token } = req.body || {};
  if (token) sessionManager.disconnect(token);
  res.json({ ok: true });
});

app.get("/internal/status", requireInternalSecret, (req, res) => {
  const token = String(req.query.token || "");
  res.json(sessionManager.getStatus(token));
});

app.post("/internal/config-update", requireInternalSecret, (req, res) => {
  const { token, overlay_key, template_id, settings } = req.body || {};
  if (token) {
    sessionManager.updateConfig(token, overlay_key, template_id, settings);
  }
  res.json({ ok: true });
});

app.post("/internal/test-event", requireInternalSecret, (req, res) => {
  const { token, overlay_key, template_id, payload } = req.body || {};
  if (token) {
    broadcast(token, {
      type: overlay_key,
      isTest: true,
      template_id,
      payload: payload || {},
    });
  }
  res.json({ ok: true });
});

app.post("/internal/caption", requireInternalSecret, (req, res) => {
  const { token, text, is_final, timestamp } = req.body || {};
  if (token && text) {
    broadcast(token, {
      type: "auto_caption",
      payload: { text, isFinal: Boolean(is_final), timestamp: timestamp || Date.now() },
    });
  }
  res.json({ ok: true });
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: "/ws" });

async function verifyTokenWithApi(token) {
  try {
    const resp = await fetch(`${PHP_API_BASE}/overlay/verify?token=${encodeURIComponent(token)}`);
    const data = await resp.json();
    return data;
  } catch {
    return { ok: false, valid: false, reason: "Gagal memverifikasi token." };
  }
}

wss.on("connection", async (ws, req) => {
  const url = new URL(req.url || "/", `http://localhost:${PORT}`);
  const token = url.searchParams.get("token") || "";

  if (!token) {
    ws.send(JSON.stringify({ type: "expired", reason: "Token overlay tidak ditemukan." }));
    ws.close(4001, "Missing token");
    return;
  }

  const verification = await verifyTokenWithApi(token);
  if (!verification?.valid) {
    ws.send(
      JSON.stringify({
        type: "expired",
        reason: verification?.reason || "Token tidak valid atau masa aktif telah berakhir.",
      })
    );
    ws.close(4003, "Invalid or expired token");
    return;
  }

  if (!clientsByToken.has(token)) {
    clientsByToken.set(token, new Set());
  }
  clientsByToken.get(token).add(ws);

  ws.send(
    JSON.stringify({
      type: "connected",
      expired_at: verification.expired_at,
      configs: verification.configs || {},
    })
  );

  // Terima caption real-time, status, & heartbeat ping dari client OBS/Desktop
  ws.on("message", (raw) => {
    try {
      const msg = JSON.parse(String(raw));
      if (msg.type === "ping") {
        ws.isAlive = true;
        if (ws.readyState === 1) {
          ws.send(JSON.stringify({ type: "pong", ts: Date.now() }));
        }
        return;
      }
      if (msg.type === "push_caption" && typeof msg.text === "string" && msg.text.trim() !== "") {
        broadcast(token, {
          type: "auto_caption",
          payload: {
            text: msg.text.trim(),
            isFinal: Boolean(msg.isFinal),
            timestamp: Date.now(),
          },
        });
      } else if (msg.type === "caption_status") {
        broadcast(token, {
          type: "caption_status",
          payload: {
            active: Boolean(msg.active),
            timestamp: Date.now(),
          },
        });
      }
    } catch {
      // abaikan pesan tidak valid
    }
  });

  // Keepalive ping/pong setiap 25 detik + deteksi zombie socket agar OBS & Desktop selalu fresh
  ws.isAlive = true;
  ws.on("pong", () => {
    ws.isAlive = true;
  });

  const pingTimer = setInterval(() => {
    if (ws.readyState !== 1) return;
    if (!ws.isAlive) {
      ws.terminate();
      return;
    }
    ws.isAlive = false;
    try {
      ws.ping();
    } catch {
      // abaikan error ping
    }
  }, 25_000);

  // Verifikasi ulang berkala setiap 60 detik agar jika expired saat OBS terbuka langsung berhenti
  const checkTimer = setInterval(async () => {
    const check = await verifyTokenWithApi(token);
    if (!check?.valid) {
      ws.send(
        JSON.stringify({
          type: "expired",
          reason: check?.reason || "Masa aktif lisensi berakhir. Overlay dihentikan.",
        })
      );
      ws.close(4003, "Expired");
    }
  }, 60_000);

  ws.on("close", () => {
    clearInterval(pingTimer);
    clearInterval(checkTimer);
    const set = clientsByToken.get(token);
    if (set) {
      set.delete(ws);
      if (set.size === 0) clientsByToken.delete(token);
    }
  });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`[DiTik Live Service] Running on http://127.0.0.1:${PORT}`);
});
