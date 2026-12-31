/**
 * DiTik Modular Overlay Core Engine v3
 * URL permanen OBS: https://ditik.saz.web.id/overlay/?type=chat&token=XXXX
 * - Validasi token & auto-stop saat lisensi expired
 * - Hot-swap template secara REAL-TIME saat klik tombol Simpan di aplikasi DiTik (tanpa refresh OBS & tanpa salin ulang link!)
 * - Avatar real akun TikTok melalui /api/avatar agar anti-blank
 */

const params = new URLSearchParams(window.location.search);
const overlayType = (params.get("type") || "chat").replace(/[^a-z_]/g, "");
const initialTemplate = (params.get("template") || "template-1").replace(/[^a-z0-9_-]/g, "");
const token = params.get("token") || "";
const root = document.getElementById("overlay-root");

export function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Render avatar asli akun TikTok melalui proxy domain sendiri (/api/avatar).
 * Tanpa huruf inisial bulat — jika akun benar-benar tidak punya foto, tampil ikon profil SVG rapi.
 */
const DEFAULT_AVATAR_SVG =
  `<svg viewBox="0 0 24 24" fill="none" style="width:20px;height:20px;opacity:0.75;" xmlns="http://www.w3.org/2000/svg">` +
  `<circle cx="12" cy="8.5" r="4" fill="#94a3b8"/>` +
  `<path d="M4.5 20c.8-3.8 3.7-6 7.5-6s6.7 2.2 7.5 6" fill="#94a3b8"/>` +
  `</svg>`;

export function renderAvatar(avatar, _name) {
  const url = typeof avatar === "string" ? avatar.trim() : "";

  if (url && url.startsWith("http")) {
    const proxied = `${window.location.origin}/api/avatar?url=${encodeURIComponent(url)}`;
    return `
      <div class="avatar" style="position:relative;overflow:hidden;background:#1e293b;border:1.5px solid rgba(56,189,248,0.45);">
        ${DEFAULT_AVATAR_SVG}
        <img
          src="${escapeHtml(proxied)}"
          alt=""
          referrerpolicy="no-referrer"
          style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:999px;display:block;"
          onerror="if(!this.dataset.triedDirect){this.dataset.triedDirect='1';this.src='${escapeHtml(url)}';}else{this.remove();}"
        />
      </div>
    `;
  }
  return `
    <div class="avatar" style="background:#1e293b;border:1.5px solid rgba(148,163,184,0.35);">
      ${DEFAULT_AVATAR_SVG}
    </div>
  `;
}

function showStoppedState(message) {
  root.innerHTML = `<div class="expired-banner"><span>⛔</span><span>${escapeHtml(message)}</span></div>`;
}

let activeTemplateId = "";
let renderer = null;
let currentSettings = {};
const recentEvents = [];

let notifAudioCtx = null;
let lastNotifSoundAt = 0;

/**
 * Notifikasi suara khusus event Chat di OBS (Pop & Chime / Bubble Pop)
 */
function scheduleChatNotifSound(ctx, soundType) {
  const now = ctx.currentTime;

  if (soundType === "bubble_pop") {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.085);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.14);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
    return;
  }

  // Pop & Chime
  const popOsc = ctx.createOscillator();
  const popGain = ctx.createGain();
  popOsc.type = "sine";
  popOsc.frequency.setValueAtTime(280, now);
  popOsc.frequency.exponentialRampToValueAtTime(640, now + 0.06);
  popGain.gain.setValueAtTime(0.001, now);
  popGain.gain.linearRampToValueAtTime(0.16, now + 0.01);
  popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
  popOsc.connect(popGain);
  popGain.connect(ctx.destination);
  popOsc.start(now);
  popOsc.stop(now + 0.09);

  [1046.5, 1567.98].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = now + 0.05 + idx * 0.08;
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.12, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.32);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.35);
  });
}

function playChatNotificationSound(soundType) {
  const nowMs = Date.now();
  // Cooldown ringan 180ms agar tidak pecah saat chat sangat ramai
  if (nowMs - lastNotifSoundAt < 180) return;
  lastNotifSoundAt = nowMs;

  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!notifAudioCtx || notifAudioCtx.state === "closed") {
      notifAudioCtx = new Ctx();
    }
    const ctx = notifAudioCtx;
    if (ctx.state === "suspended") {
      ctx
        .resume()
        .then(() => scheduleChatNotifSound(ctx, soundType))
        .catch(() => {});
      return;
    }
    scheduleChatNotifSound(ctx, soundType);
  } catch {
    // abaikan jika audio belum aktif
  }
}

async function loadTemplate(nextTemplateId, settingsToApply = null, forceReload = false) {
  const safeId = String(nextTemplateId || "template-1").replace(/[^a-z0-9_-]/g, "");
  if (!forceReload && safeId === activeTemplateId && renderer) {
    if (settingsToApply && typeof renderer.onConfig === "function") {
      renderer.onConfig(settingsToApply);
    }
    return true;
  }

  try {
    // Cache-bust ringan agar OBS selalu memuat versi terbaru template
    const mod = await import(`../templates/${overlayType}/${safeId}.js?v=${Date.now()}`);
    if (renderer && typeof renderer.destroy === "function") {
      renderer.destroy();
    }
    root.innerHTML = "";
    activeTemplateId = safeId;
    renderer = mod.createRenderer(root, { escapeHtml, renderAvatar });

    const effectiveSettings = settingsToApply || currentSettings;
    if (effectiveSettings && Object.keys(effectiveSettings).length > 0 && typeof renderer.onConfig === "function") {
      renderer.onConfig(effectiveSettings);
    }

    // Putar ulang event terakhir pada template baru agar perubahan langsung terlihat seketika di OBS
    if (recentEvents.length > 0 && typeof renderer.onEvent === "function") {
      for (const ev of recentEvents) {
        renderer.onEvent(ev.payload, ev.isTest);
      }
    }
    return true;
  } catch {
    return false;
  }
}

async function applyServerConfig(cfg) {
  if (!cfg) return;
  const nextSettings = cfg.settings || {};
  const settingsChanged = JSON.stringify(nextSettings) !== JSON.stringify(currentSettings);
  currentSettings = nextSettings;

  if (cfg.template_id && cfg.template_id !== activeTemplateId) {
    await loadTemplate(cfg.template_id, currentSettings, true);
  } else if (settingsChanged && renderer?.onConfig) {
    renderer.onConfig(currentSettings);
  }
}

async function bootstrap() {
  if (!token) {
    showStoppedState("Token overlay tidak ditemukan.");
    return;
  }

  // 1. Cek konfigurasi tersimpan dari VPS terlebih dahulu agar OBS langsung pakai template yang disimpan
  let bootTemplate = initialTemplate;
  try {
    const res = await fetch(`${window.location.origin}/api/overlay/verify?token=${encodeURIComponent(token)}`, {
      cache: "no-store",
    });
    const data = await res.json();
    if (!data?.valid) {
      showStoppedState(data?.reason || "Token tidak valid atau masa aktif berakhir.");
      return;
    }
    const saved = data.configs?.[overlayType];
    if (saved) {
      bootTemplate = saved.template_id || initialTemplate;
      currentSettings = saved.settings || {};
    }
  } catch {
    // fallback ke initialTemplate
  }

  const loaded = await loadTemplate(bootTemplate, currentSettings, true);
  if (!loaded) {
    showStoppedState(`Template "${overlayType}/${bootTemplate}" tidak ditemukan.`);
    return;
  }

  const wsProto = window.location.protocol === "https:" ? "wss:" : "ws:";
  const wsUrl = `${wsProto}//${window.location.host}/ws?token=${encodeURIComponent(token)}`;
  let socket = null;
  let stopped = false;
  let reconnectDelay = 1000;
  let reconnectTimer = null;
  let heartbeatTimer = null;
  let lastActivityAt = Date.now();

  // Backup sinkronisasi ringan tiap 5 detik (jika event WS config_update sempat terlewat saat OBS idle)
  const configSyncInterval = setInterval(async () => {
    if (stopped) return;
    try {
      const res = await fetch(`${window.location.origin}/api/overlay/verify?token=${encodeURIComponent(token)}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!data?.valid) {
        stopped = true;
        clearInterval(configSyncInterval);
        if (heartbeatTimer) clearInterval(heartbeatTimer);
        if (reconnectTimer) clearTimeout(reconnectTimer);
        if (socket) socket.close();
        if (renderer?.destroy) renderer.destroy();
        showStoppedState(data?.reason || "Masa aktif lisensi berakhir. Overlay dinonaktifkan.");
        return;
      }
      if (data.configs?.[overlayType]) {
        await applyServerConfig(data.configs[overlayType]);
      }
    } catch {
      // abaikan gangguan jaringan sementara
    }
  }, 5000);

  function stopHeartbeat() {
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
  }

  function scheduleReconnect() {
    if (stopped || reconnectTimer) return;
    const wait = reconnectDelay;
    reconnectDelay = Math.min(reconnectDelay * 1.6, 5000);
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      connect();
    }, wait);
  }

  function connect() {
    if (stopped) return;
    if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
      return;
    }

    socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      reconnectDelay = 1000;
      lastActivityAt = Date.now();
      stopHeartbeat();
      // Kirim ping aplikasi tiap 20 detik & putus paksa jika tidak ada respon > 45 detik (zombie socket)
      heartbeatTimer = setInterval(() => {
        if (!socket || socket.readyState !== WebSocket.OPEN) return;
        if (Date.now() - lastActivityAt > 45_000) {
          try {
            socket.close();
          } catch {
            // abaikan
          }
          return;
        }
        try {
          socket.send(JSON.stringify({ type: "ping" }));
        } catch {
          // abaikan
        }
      }, 20_000);
    };

    socket.onmessage = async (evt) => {
      lastActivityAt = Date.now();
      try {
        const msg = JSON.parse(evt.data);
        if (msg.type === "pong") return;

        if (msg.type === "expired") {
          stopped = true;
          clearInterval(configSyncInterval);
          stopHeartbeat();
          if (reconnectTimer) clearTimeout(reconnectTimer);
          socket.close();
          if (renderer && renderer.destroy) renderer.destroy();
          showStoppedState(msg.reason || "Masa aktif lisensi berakhir. Overlay dinonaktifkan.");
          return;
        }

        if (msg.type === "connected" && msg.configs?.[overlayType]) {
          await applyServerConfig(msg.configs[overlayType]);
          return;
        }

        // Saat sesi LIVE diputus atau dihubungkan ulang -> bersihkan antrean chat lama agar tidak muncul lagi
        if (msg.type === "live_status" && overlayType === "chat") {
          recentEvents.length = 0;
          if (typeof renderer?.clear === "function") {
            renderer.clear();
          }
          return;
        }

        // Saat tombol SIMPAN diklik di aplikasi DiTik -> langsung ganti template & config di OBS real-time!
        if (msg.type === "config_update" && msg.overlay_key === overlayType) {
          await applyServerConfig({
            template_id: msg.template_id,
            settings: msg.settings || {},
          });
          return;
        }

        // Jika Mic Capture dihentikan / audio terputus -> langsung bersihkan teks auto_caption
        if (msg.type === "caption_status" && overlayType === "auto_caption" && msg.payload?.active === false) {
          if (renderer?.onEvent) {
            renderer.onEvent({ clear: true }, false);
          }
          return;
        }

        if (msg.type === overlayType) {
          if (msg.isTest && msg.template_id && msg.template_id !== activeTemplateId) {
            await loadTemplate(msg.template_id, currentSettings, true);
          }

          const payload = msg.payload || {};
          if (overlayType === "chat") {
            recentEvents.push({ payload, isTest: Boolean(msg.isTest) });
            while (recentEvents.length > 5) recentEvents.shift();
            if (!msg.isTest && currentSettings?.soundEnabled) {
              playChatNotificationSound(currentSettings.soundType || "pop_chime");
            }
          } else {
            recentEvents.length = 0;
            recentEvents.push({ payload, isTest: Boolean(msg.isTest) });
          }

          if (renderer?.onEvent) {
            try {
              renderer.onEvent(payload, Boolean(msg.isTest));
            } catch (renderErr) {
              console.error("[DiTik Overlay Render Error]", renderErr);
            }
          }
        }
      } catch {
        // abaikan payload non-JSON
      }
    };

    socket.onerror = () => {
      try {
        socket.close();
      } catch {
        // abaikan
      }
    };

    socket.onclose = (ev) => {
      stopHeartbeat();
      if (stopped || ev.code === 4001 || ev.code === 4003) {
        return;
      }
      scheduleReconnect();
    };
  }

  connect();
}

bootstrap();
