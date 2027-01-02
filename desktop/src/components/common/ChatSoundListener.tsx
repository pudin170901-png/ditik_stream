import React, { useEffect, useRef } from "react";
import { api, VPS_DOMAIN } from "../../services/api";
import type { AuthUser } from "../../types";
import { ensureChatAudioUnlocked, playChatSound, type ChatSoundType } from "../../utils/chatSound";

interface ChatSoundListenerProps {
  user: AuthUser;
}

function resolveDesktopSoundEnabled(settings: Record<string, unknown>): boolean {
  if (typeof settings.desktopSoundEnabled === "boolean") {
    return settings.desktopSoundEnabled;
  }
  return Boolean(settings.soundEnabled);
}

/**
 * Listener global khusus notifikasi suara event Chat di aplikasi Desktop DiTik.
 * - 100% bebas blokir autoplay browser/OBS karena berjalan di aplikasi desktop.
 * - Tetap aktif meski member pindah menu (Dashboard, Overlay, Running Text, dll.).
 * - Otomatis mengikuti status centang (Aktif/Nonaktif) & pilihan suara (Pop & Chime / Bubble Pop).
 */
export const ChatSoundListener: React.FC<ChatSoundListenerProps> = ({ user }) => {
  const enabledRef = useRef<boolean>(false);
  const soundTypeRef = useRef<ChatSoundType>("pop_chime");
  const lastPlayedRef = useRef<number>(0);

  useEffect(() => {
    ensureChatAudioUnlocked();
    let active = true;
    let ws: WebSocket | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    let heartbeatTimer: ReturnType<typeof setInterval> | null = null;
    let lastActivityAt = Date.now();
    let localOverride = false;

    const stopHeartbeat = () => {
      if (heartbeatTimer) {
        clearInterval(heartbeatTimer);
        heartbeatTimer = null;
      }
    };

    const scheduleReconnect = () => {
      if (!active || retryTimer) return;
      retryTimer = setTimeout(() => {
        retryTimer = null;
        connectWs();
      }, 1000);
    };

    // Muat pengaturan awal dari VPS
    api
      .getOverlayConfigs()
      .then((res) => {
        if (!active) return;
        const chatCfg = res.configs?.chat?.settings;
        if (chatCfg) {
          enabledRef.current = resolveDesktopSoundEnabled(chatCfg);
          if (chatCfg.soundType === "pop_chime" || chatCfg.soundType === "bubble_pop") {
            soundTypeRef.current = chatCfg.soundType;
          }
        }
      })
      .catch(() => {});

    // Dengarkan juga perubahan instan dari OverlayHubPage (sebelum/sesudah Simpan)
    const onLocalChange = (ev: Event) => {
      const detail = (ev as CustomEvent<{ soundEnabled: boolean; soundType: ChatSoundType }>).detail;
      if (!detail) return;
      localOverride = true;
      enabledRef.current = Boolean(detail.soundEnabled);
      if (detail.soundType === "pop_chime" || detail.soundType === "bubble_pop") {
        soundTypeRef.current = detail.soundType;
      }
    };
    window.addEventListener("ditik:chat-sound-config", onLocalChange);

    const connectWs = () => {
      if (!active || !user.overlay_token) return;
      if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
        return;
      }
      const wsBase = VPS_DOMAIN.replace(/^https:/, "wss:").replace(/^http:/, "ws:");
      ws = new WebSocket(`${wsBase}/ws?token=${encodeURIComponent(user.overlay_token)}`);

      ws.onopen = () => {
        lastActivityAt = Date.now();
        stopHeartbeat();
        // Keepalive ping tiap 20 detik & putus paksa jika tidak ada respons > 45 detik (zombie socket)
        heartbeatTimer = setInterval(() => {
          if (!ws || ws.readyState !== WebSocket.OPEN) return;
          if (Date.now() - lastActivityAt > 45_000) {
            try {
              ws.close();
            } catch {
              // abaikan
            }
            return;
          }
          try {
            ws.send(JSON.stringify({ type: "ping" }));
          } catch {
            // abaikan
          }
        }, 20_000);
      };

      ws.onmessage = (evt) => {
        lastActivityAt = Date.now();
        try {
          const msg = JSON.parse(evt.data);
          if (msg.type === "pong") return;

          if (msg.type === "connected" && msg.configs?.chat?.settings && !localOverride) {
            const s = msg.configs.chat.settings;
            enabledRef.current = resolveDesktopSoundEnabled(s);
            if (s.soundType === "pop_chime" || s.soundType === "bubble_pop") {
              soundTypeRef.current = s.soundType;
            }
            return;
          }

          if (msg.type === "config_update" && msg.overlay_key === "chat" && msg.settings) {
            localOverride = false;
            enabledRef.current = resolveDesktopSoundEnabled(msg.settings);
            if (
              msg.settings.soundType === "pop_chime" ||
              msg.settings.soundType === "bubble_pop"
            ) {
              soundTypeRef.current = msg.settings.soundType;
            }
            return;
          }

          // Bunyikan notif setiap kali ada komentar masuk dari penonton TikTok LIVE!
          if (msg.type === "chat" && !msg.isTest && enabledRef.current) {
            const now = Date.now();
            if (now - lastPlayedRef.current >= 180) {
              lastPlayedRef.current = now;
              playChatSound(soundTypeRef.current);
            }
          }
        } catch {
          // abaikan payload non-JSON
        }
      };

      ws.onerror = () => {
        try {
          ws?.close();
        } catch {
          // abaikan
        }
      };

      ws.onclose = () => {
        stopHeartbeat();
        scheduleReconnect();
      };
    };

    const onOnline = () => {
      if (!active) return;
      if (!ws || (ws.readyState !== WebSocket.OPEN && ws.readyState !== WebSocket.CONNECTING)) {
        connectWs();
      }
    };
    window.addEventListener("online", onOnline);

    connectWs();

    return () => {
      active = false;
      stopHeartbeat();
      window.removeEventListener("ditik:chat-sound-config", onLocalChange);
      window.removeEventListener("online", onOnline);
      if (retryTimer) clearTimeout(retryTimer);
      if (ws) ws.close();
    };
  }, [user.overlay_token]);

  return null;
};
