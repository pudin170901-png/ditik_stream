import React, { useEffect, useRef, useState } from "react";
import {
  Radio,
  PlugZap,
  Unplug,
  AlertTriangle,
  Users,
  Heart,
  ShieldCheck,
  Calendar,
  Activity,
} from "lucide-react";
import { api, VPS_DOMAIN } from "../../services/api";
import type { AuthUser, LiveStatus } from "../../types";
import { formatDateId } from "../../utils/format";

interface DashboardPageProps {
  user: AuthUser;
  onToast: (type: "success" | "error" | "info", text: string) => void;
}

interface LiveFeedItem {
  id: string;
  type: string;
  user: string;
  text: string;
  time: string;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ user, onToast }) => {
  const [username, setUsername] = useState(user.tiktok_username || "");
  const [status, setStatus] = useState<LiveStatus>({
    connected: false,
    viewer_count: 0,
    like_count: 0,
  });
  const [busy, setBusy] = useState(false);
  const [errorInfo, setErrorInfo] = useState<string | null>(null);
  const [feed, setFeed] = useState<LiveFeedItem[]>([]);
  const wsRef = useRef<WebSocket | null>(null);

  const pushFeed = (type: string, actor: string, text: string) => {
    const now = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    setFeed((prev) => [
      { id: `${Date.now()}-${Math.random()}`, type, user: actor, text, time: now },
      ...prev.slice(0, 19),
    ]);
  };

  // Sinkronisasi status awal + WebSocket real-time langsung ke VPS
  useEffect(() => {
    let active = true;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const loadInitialStatus = async () => {
      try {
        const res = await api.getLiveStatus();
        if (!active) return;
        setStatus(res);
        if (res.connected && res.username) {
          setUsername(res.username);
          setErrorInfo(null);
        }
      } catch {
        // abaikan
      }
    };

    const connectWs = () => {
      if (!active || !user.overlay_token) return;
      const wsBase = VPS_DOMAIN.replace(/^https:/, "wss:").replace(/^http:/, "ws:");
      const ws = new WebSocket(`${wsBase}/ws?token=${encodeURIComponent(user.overlay_token)}`);
      wsRef.current = ws;

      ws.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data);
          const p = msg.payload || {};

          if (msg.type === "live_status") {
            setStatus((prev) => ({
              ...prev,
              connected: Boolean(p.connected),
              username: p.username || prev.username,
              viewer_count: typeof p.viewer_count === "number" ? p.viewer_count : prev.viewer_count,
              like_count: typeof p.like_count === "number" ? p.like_count : prev.like_count,
            }));
            if (!p.connected && p.error) {
              setErrorInfo(String(p.error));
            }
          } else if (msg.type === "live_stats") {
            const v = Number(p.viewer_count);
            const l = Number(p.like_count);
            setStatus((prev) => ({
              ...prev,
              viewer_count: !Number.isNaN(v) && v > 0 ? v : prev.viewer_count,
              like_count: !Number.isNaN(l) && l > 0 ? l : prev.like_count,
            }));
          } else if (msg.type === "chat" && !msg.isTest) {
            pushFeed("CHAT", p.user || "Penonton", p.comment || "");
          } else if (msg.type === "gift" && !msg.isTest) {
            pushFeed(
              "GIFT",
              p.user || "Supporter",
              `Mengirim ${p.giftName || "Gift"} ×${p.repeatCount || 1}`
            );
          } else if (msg.type === "join" && !msg.isTest) {
            pushFeed("JOIN", p.user || "Penonton", "Bergabung ke LIVE");
          } else if (msg.type === "follow" && !msg.isTest) {
            pushFeed("FOLLOW", p.user || "Follower", "Mulai mengikuti Anda");
          } else if (msg.type === "share" && !msg.isTest) {
            pushFeed("SHARE", p.user || "Penonton", "Membagikan siaran LIVE");
          }
        } catch {
          // abaikan pesan non-JSON
        }
      };

      ws.onclose = () => {
        if (active) {
          reconnectTimer = setTimeout(connectWs, 3000);
        }
      };
    };

    loadInitialStatus();
    connectWs();
    const syncTimer = setInterval(loadInitialStatus, 5000);

    return () => {
      active = false;
      clearInterval(syncTimer);
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (wsRef.current) wsRef.current.close();
    };
  }, [user.overlay_token]);

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = username.replace(/^@+/, "").trim();
    if (!clean) {
      setErrorInfo("Masukkan username TikTok Anda terlebih dahulu.");
      return;
    }

    setBusy(true);
    setErrorInfo(null);
    try {
      const res = await api.connectLive(clean);
      setStatus({
        connected: true,
        username: res.username,
        viewer_count: res.viewer_count || 0,
        like_count: 0,
      });
      setFeed([]);
      onToast("success", res.message || `Terhubung ke LIVE @${clean}`);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Akun tidak sedang LIVE atau username tidak ditemukan.";
      setStatus((prev) => ({ ...prev, connected: false }));
      setErrorInfo(msg);
      onToast("error", msg);
    } finally {
      setBusy(false);
    }
  };

  const handleDisconnect = async () => {
    setBusy(true);
    try {
      await api.disconnectLive();
      setStatus({ connected: false, viewer_count: 0, like_count: 0 });
      setErrorInfo(null);
      onToast("info", "Koneksi siaran TikTok telah diputuskan.");
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Gagal memutuskan koneksi.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">Dashboard LIVE</h1>
        <p className="text-xs text-slate-400 mt-1">
          Hubungkan akun TikTok Anda untuk mengaktifkan semua overlay secara real-time.
        </p>
      </div>

      {/* Kartu Koneksi Utama */}
      <div className="bg-gradient-to-br from-[#0e1629] to-[#0a101d] border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
                status.connected
                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                  : "bg-slate-800/80 text-slate-400 border border-slate-700"
              }`}
            >
              <Radio className={`w-5 h-5 ${status.connected ? "animate-pulse" : ""}`} />
            </div>
            <div>
              <div className="text-sm font-bold text-white">Koneksi TikTok LIVE</div>
              <div className="text-xs text-slate-400">
                {status.connected
                  ? `Sedang terhubung real-time ke @${status.username}`
                  : "Belum terhubung ke siaran LIVE"}
              </div>
            </div>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-bold border ${
              status.connected
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/35"
                : "bg-slate-800 text-slate-400 border-slate-700"
            }`}
          >
            {status.connected ? "● TERHUBUNG" : "○ BELUM TERHUBUNG"}
          </span>
        </div>

        <form onSubmit={handleConnect} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-sm">
              @
            </span>
            <input
              type="text"
              value={username}
              disabled={status.connected || busy}
              onChange={(e) => setUsername(e.target.value.replace(/^@+/, ""))}
              placeholder="Masukkan username TikTok yang sedang LIVE (tanpa @)"
              className="w-full pl-9 pr-4 py-3 rounded-xl bg-slate-950/90 border border-slate-700/80 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-400 disabled:opacity-60"
            />
          </div>

          {status.connected ? (
            <button
              type="button"
              onClick={handleDisconnect}
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-rose-500 hover:bg-rose-400 disabled:opacity-50 text-white text-sm font-bold shadow-lg shadow-rose-500/25 transition"
            >
              <Unplug className="w-4 h-4" />
              <span>{busy ? "Memutuskan..." : "Putuskan"}</span>
            </button>
          ) : (
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 hover:opacity-95 disabled:opacity-50 text-white text-sm font-bold shadow-lg shadow-cyan-500/25 transition"
            >
              <PlugZap className="w-4 h-4" />
              <span>{busy ? "Menghubungkan..." : "Hubungkan"}</span>
            </button>
          )}
        </form>

        {/* Info Error ramah pengguna (tidak pernah menyebut worker error) */}
        {errorInfo && !status.connected && (
          <div className="mt-4 flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-xs leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorInfo}</span>
          </div>
        )}
      </div>

      {/* Statistik Ringkas Real-Time */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-[#0c1220] border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Penonton Aktif</span>
            <Users className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-white">
            {status.viewer_count.toLocaleString("id-ID")}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0c1220] border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Total Tap Layar</span>
            <Heart className="w-4 h-4 text-rose-400" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-white">
            {status.like_count.toLocaleString("id-ID")}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0c1220] border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Masa Aktif Lisensi</span>
            <Calendar className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-lg font-extrabold text-emerald-300">
            {formatDateId(user.expired_at)}
          </div>
          <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Token overlay otomatis terlindungi</span>
          </div>
        </div>
      </div>

      {/* Aktivitas LIVE Real-Time */}
      <div className="bg-[#0c1220] border border-slate-800 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Activity className="w-4 h-4 text-cyan-400" />
            <span>Aktivitas LIVE Real-Time</span>
          </div>
          <span className="text-[11px] text-slate-400">
            {status.connected ? "Menerima event langsung dari TikTok" : "Menunggu koneksi LIVE"}
          </span>
        </div>

        {feed.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            {status.connected
              ? "Terhubung! Menunggu chat, join, gift, atau interaksi masuk..."
              : "Hubungkan username TikTok yang sedang LIVE untuk melihat aktivitas real-time di sini."}
          </div>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {feed.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-slate-950/70 border border-slate-800/80 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 font-bold text-[10px] shrink-0">
                    {item.type}
                  </span>
                  <span className="font-bold text-white shrink-0">{item.user}</span>
                  <span className="text-slate-300 truncate">{item.text}</span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono shrink-0">{item.time}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
