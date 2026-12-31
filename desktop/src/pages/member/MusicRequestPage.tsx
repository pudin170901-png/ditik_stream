import React, { useEffect, useRef, useState } from "react";
import { Copy, Music, Play, Square, Volume2, Sparkles, Check, Save } from "lucide-react";
import { api, buildOverlayUrl } from "../../services/api";
import type { AuthUser } from "../../types";
import { MUSIC_REQUEST_TEMPLATES } from "../../utils/overlayRegistry";

interface MusicRequestPageProps {
  user: AuthUser;
  onToast: (type: "success" | "error" | "info", text: string) => void;
}

interface TrackItem {
  title: string;
  artist: string;
  requester: string;
  videoId?: string;
}

const DEMO_TRACKS: TrackItem[] = [
  { title: "Sial", artist: "Mahalini", requester: "Nadia Pratama", videoId: "fWNaR-rxAic" },
  { title: "Komang", artist: "Raim Laode", requester: "Rizky_ID", videoId: "2Vv-BfVoq4g" },
];

export const MusicRequestPage: React.FC<MusicRequestPageProps> = ({ user, onToast }) => {
  const [enabled, setEnabled] = useState(true);
  const [templateId, setTemplateId] = useState("template-1");
  const [volume, setVolume] = useState(75);
  const [currentTrack, setCurrentTrack] = useState<TrackItem>(DEMO_TRACKS[0]);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    api
      .getOverlayConfigs()
      .then((res) => {
        const cfg = res.configs?.music_request;
        if (cfg) {
          setTemplateId(cfg.template_id || "template-1");
          if (typeof cfg.settings?.enabled === "boolean") setEnabled(cfg.settings.enabled);
          if (typeof cfg.settings?.volume === "number") setVolume(cfg.settings.volume);
        }
      })
      .catch(() => {});

    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const persistConfig = async (nextEnabled: boolean, nextTemplate: string, nextVol: number) => {
    try {
      await api.saveOverlayConfig("music_request", nextTemplate, {
        enabled: nextEnabled,
        volume: nextVol,
      });
    } catch {
      // Abaikan jika offline saat preview
    }
  };

  const handleToggleEnabled = async (checked: boolean) => {
    setEnabled(checked);
    await persistConfig(checked, templateId, volume);
    onToast(
      checked ? "success" : "info",
      checked ? "Music Request DIAKTIFKAN." : "Music Request DINONAKTIFKAN."
    );
  };

  // Putar audio melodi instan saat Tes Request agar audio langsung jalan
  const playPreviewAudio = () => {
    try {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      audioCtxRef.current = ctx;
      const gainLevel = Math.max(0.02, (volume / 100) * 0.14);
      const melody = [392.0, 493.88, 587.33, 783.99, 659.25, 587.33];
      melody.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = freq;
        const t = ctx.currentTime + idx * 0.22;
        gain.gain.setValueAtTime(gainLevel, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.38);
      });
      setIsPlayingPreview(true);
      setTimeout(() => setIsPlayingPreview(false), 1800);
    } catch {
      // fallback
    }
  };

  const handleTestRequest = async () => {
    const next = currentTrack.title === DEMO_TRACKS[0].title ? DEMO_TRACKS[1] : DEMO_TRACKS[0];
    setCurrentTrack(next);
    playPreviewAudio();

    try {
      await api.triggerOverlayTest("music_request", templateId, {
        title: next.title,
        artist: next.artist,
        requester: next.requester,
        videoId: next.videoId,
      });
      onToast("success", `Memutar demo request: ${next.title} — ${next.artist}`);
    } catch {
      onToast("info", `Preview audio diputar: ${next.title} — ${next.artist}`);
    }
  };

  const handleStopAudio = () => {
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setIsPlayingPreview(false);
  };

  const overlayUrl = buildOverlayUrl("music_request", templateId, user.overlay_token);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(overlayUrl);
    setCopied(true);
    onToast("success", "Link Music Request bertoken disalin!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Music Request</h1>
          <p className="text-xs text-slate-400 mt-1">
            Penonton cukup komentar <code className="text-cyan-300">Judul Lagu, Nama Artis</code> untuk memutar lagu otomatis.
          </p>
        </div>

        {/* Checkbox Aktif / Nonaktif */}
        <label className="inline-flex items-center gap-3 px-4 py-2 rounded-xl bg-[#0c1220] border border-slate-800 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => handleToggleEnabled(e.target.checked)}
            className="w-4 h-4 rounded accent-cyan-400 cursor-pointer"
          />
          <span className="text-xs font-bold text-white">
            {enabled ? "Music Request Aktif" : "Music Request Nonaktif"}
          </span>
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              enabled ? "bg-emerald-400 shadow-[0_0_10px_#34d399]" : "bg-slate-600"
            }`}
          />
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Kiri */}
        <div className="lg:col-span-5 space-y-3.5">
          <div className="p-3.5 rounded-2xl bg-[#0c1220] border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Pilih Template Music Request
              </div>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-cyan-300">
                {MUSIC_REQUEST_TEMPLATES.length} Template
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[210px] overflow-y-auto pr-1">
              {MUSIC_REQUEST_TEMPLATES.map((tpl) => {
                const active = templateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    onClick={() => {
                      setTemplateId(tpl.id);
                      persistConfig(enabled, tpl.id, volume);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl border transition ${
                      active
                        ? "bg-gradient-to-r from-cyan-500/15 to-rose-500/15 border-cyan-400/60"
                        : "bg-slate-950/70 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5 truncate">
                        <Sparkles className="w-3 h-3 text-cyan-400 shrink-0" />
                        <span className="truncate">{tpl.name}</span>
                      </span>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 shrink-0">
                        {tpl.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-snug">
                      {tpl.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#0c1220] border border-slate-800 space-y-3">
            <div>
              <label className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-1.5">
                <span className="inline-flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                  Volume Audio
                </span>
                <span className="text-cyan-300">{volume}%</span>
              </label>
              <input
                type="range"
                min={0}
                max={100}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                onMouseUp={() => persistConfig(enabled, templateId, volume)}
                className="w-full accent-cyan-400"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleTestRequest}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-gradient-to-r from-cyan-500 to-rose-500 text-white text-xs font-bold shadow-lg shadow-cyan-500/20"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Tes Request</span>
              </button>
              <button
                onClick={async () => {
                  setSaving(true);
                  await persistConfig(enabled, templateId, volume);
                  setSaving(false);
                  onToast("success", "Template Music Request disimpan & langsung aktif di OBS!");
                }}
                disabled={saving}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? "..." : "Simpan"}</span>
              </button>
              {isPlayingPreview && (
                <button
                  onClick={handleStopAudio}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-800 text-rose-300 text-xs font-bold"
                >
                  <Square className="w-3.5 h-3.5" />
                  <span>Stop</span>
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={overlayUrl}
                className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300 truncate"
              />
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-bold shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Disalin" : "Salin Link"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Kanan: Preview */}
        <div className="lg:col-span-7 lg:sticky lg:top-0">
          <div className="min-h-[360px] rounded-2xl border border-slate-800 bg-[radial-gradient(circle_at_top_right,#1e293b_0%,#070b14_70%)] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 bg-slate-950/60">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-2">
                <Music className="w-3.5 h-3.5 text-cyan-400" />
                Live Preview Music Request ({templateId})
              </span>
              <span
                className={`text-[11px] px-2 py-0.5 rounded font-semibold ${
                  enabled
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "bg-slate-800 text-slate-400"
                }`}
              >
                {enabled ? "Auto-Play Siap" : "Nonaktif"}
              </span>
            </div>

            <div className="flex-1 p-6 flex items-center justify-center">
              {templateId === "template-1" ? (
                <div
                  key={currentTrack.title}
                  className="animate-pop inline-flex items-center gap-4 px-6 py-4 rounded-2xl bg-slate-900/90 border border-cyan-400/50 shadow-2xl min-w-[360px]"
                >
                  <div
                    className="w-14 h-14 rounded-full border-2 border-cyan-400 shrink-0 animate-spin"
                    style={{
                      animationDuration: "5s",
                      background:
                        "radial-gradient(circle at center,#0f172a 24%,#22d3ee 25%,#6366f1 65%,#0f172a 100%)",
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-300">
                      🎵 Now Playing • Req by {currentTrack.requester}
                    </div>
                    <div className="text-base font-extrabold text-white truncate">
                      {currentTrack.title}
                    </div>
                    <div className="text-xs text-slate-300">{currentTrack.artist}</div>
                  </div>
                  <div className="flex items-end gap-1 h-6">
                    <span
                      className="w-1 bg-cyan-400 rounded-full"
                      style={{ animation: "eqBar 0.7s infinite" }}
                    />
                    <span
                      className="w-1 bg-rose-400 rounded-full"
                      style={{ animation: "eqBar 0.55s infinite 0.15s" }}
                    />
                    <span
                      className="w-1 bg-purple-400 rounded-full"
                      style={{ animation: "eqBar 0.8s infinite 0.25s" }}
                    />
                  </div>
                </div>
              ) : (
                <div
                  key={currentTrack.title}
                  className="animate-slide inline-flex items-center gap-3.5 px-5 py-3 rounded-full bg-gradient-to-r from-slate-900/95 to-indigo-950/95 border border-rose-400/45 shadow-2xl"
                >
                  <span className="text-xl">🎧</span>
                  <div>
                    <div className="text-sm font-extrabold text-white">
                      {currentTrack.title}{" "}
                      <span className="text-rose-300 font-semibold">— {currentTrack.artist}</span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Request dari @{currentTrack.requester}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
