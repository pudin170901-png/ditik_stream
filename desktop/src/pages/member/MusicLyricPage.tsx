import React, { useEffect, useState } from "react";
import { Copy, Check, Play, Save, Sparkles, FileText, Music, Globe } from "lucide-react";
import { api, buildOverlayUrl } from "../../services/api";
import type { AuthUser } from "../../types";
import { MUSIC_LYRIC_TEMPLATES } from "../../utils/overlayRegistry";
import { useMusicPlayer, type LyricLine } from "../../context/MusicPlayerContext";

interface MusicLyricPageProps {
  user: AuthUser;
  onToast: (type: "success" | "error" | "info", text: string) => void;
}

const DEMO_LYRICS: LyricLine[] = [
  { timeMs: 0, text: "Bagaimana dengan aku terlanjur mencintaimu" },
];
const DEMO_DURATION_MS = 4000;

export const MusicLyricPage: React.FC<MusicLyricPageProps> = ({ user, onToast }) => {
  const {
    enabled,
    currentTrack,
    isPlaying,
    lyricLines,
    lyricSynced,
    playbackPositionMs,
    lyricOffsetMs,
    setLyricOffsetMs,
    lyricSource,
    setLyricSource,
    globalTrack,
    globalIsPlaying,
    globalLyricLines,
    globalLyricSynced,
    globalPlaybackPositionMs,
  } = useMusicPlayer();
  const [templateId, setTemplateId] = useState("template-1");
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  const [demoMode, setDemoMode] = useState(false);
  const [demoStartedAt, setDemoStartedAt] = useState(0);
  const [demoPositionMs, setDemoPositionMs] = useState(0);

  useEffect(() => {
    api
      .getOverlayConfigs()
      .then((res) => {
        const cfg = res.configs?.music_lyric;
        if (cfg?.template_id) {
          setTemplateId(cfg.template_id);
        }
      })
      .catch(() => {});
  }, []);

  const activeIsPlaying = lyricSource === "global" ? globalIsPlaying : isPlaying;
  const activeLyricLines = lyricSource === "global" ? globalLyricLines : lyricLines;
  const activeLyricSynced = lyricSource === "global" ? globalLyricSynced : lyricSynced;
  const activePlaybackPositionMs =
    lyricSource === "global" ? globalPlaybackPositionMs : playbackPositionMs;

  // Matikan mode demo otomatis saat lagu asli mulai diputar dari sumber aktif
  useEffect(() => {
    if (activeIsPlaying && activeLyricLines.length > 0) {
      setDemoMode(false);
    }
  }, [activeIsPlaying, activeLyricLines]);

  // Auto-hilang setelah 1 kali tampil pada mode Demo (Tes Lirik)
  useEffect(() => {
    if (!demoMode || !demoStartedAt) return;
    const hideTimer = setTimeout(() => {
      setDemoMode(false);
      setDemoPositionMs(0);
    }, DEMO_DURATION_MS);
    return () => clearTimeout(hideTimer);
  }, [demoMode, demoStartedAt]);

  const hasLiveMusic = activeIsPlaying && activeLyricLines.length > 0;
  const showingDemoPreview = demoMode || !hasLiveMusic;
  const effectiveLines = showingDemoPreview ? DEMO_LYRICS : activeLyricLines;
  const effectivePosMs = showingDemoPreview ? demoPositionMs : activePlaybackPositionMs;

  // Hitung indeks baris aktif secara akurat (tetap -1 saat intro sebelum vokal masuk)
  let activeIdx = -1;
  if (effectiveLines.length > 0 && effectivePosMs >= effectiveLines[0].timeMs) {
    activeIdx = 0;
    for (let i = 0; i < effectiveLines.length; i++) {
      if (effectivePosMs >= effectiveLines[i].timeMs) {
        activeIdx = i;
      } else {
        break;
      }
    }
  }

  const overlayUrl = buildOverlayUrl("music_lyric", templateId, user.overlay_token);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.saveOverlayConfig("music_lyric", templateId, {
        offsetMs: lyricOffsetMs,
        source: lyricSource,
      });
      onToast("success", "Template & timing Music Lyric disimpan & langsung aktif di OBS!");
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Gagal menyimpan.");
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    const now = Date.now();
    setDemoMode(true);
    setDemoStartedAt(now);
    setDemoPositionMs(0);

    try {
      await api.triggerOverlayTest("music_lyric", templateId, {
        title: "Sial",
        artist: "Mahalini",
        startedAt: now,
        positionMs: 0,
        isDemo: true,
        autoHideMs: DEMO_DURATION_MS,
        synced: true,
        lines: DEMO_LYRICS,
      });
      onToast("success", "Tes Lirik ditampilkan 1 kali di preview & overlay OBS!");
    } catch {
      onToast("info", "Tes Lirik ditampilkan 1 kali pada preview.");
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(overlayUrl);
    setCopied(true);
    onToast("success", "Link Music Lyric bertoken berhasil disalin untuk OBS!");
    setTimeout(() => setCopied(false), 2000);
  };

  const activeLine = activeIdx >= 0 ? effectiveLines[activeIdx] : null;
  const nextLine = activeIdx >= 0 ? effectiveLines[activeIdx + 1] : null;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">Music Lyric</h1>
        <p className="text-xs text-slate-400 mt-1">
          Overlay lirik lagu berjalan real-time yang tersinkron langsung dengan alunan vokal lagu di Music Request.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Kiri */}
        <div className="lg:col-span-5 space-y-3.5">
          <div className="p-3.5 rounded-2xl bg-[#0c1220] border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Pilih Template Music Lyric
              </div>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-cyan-300">
                {MUSIC_LYRIC_TEMPLATES.length} Template
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[210px] overflow-y-auto pr-1">
              {MUSIC_LYRIC_TEMPLATES.map((tpl) => {
                const active = templateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    onClick={() => setTemplateId(tpl.id)}
                    className={`w-full text-left p-2.5 rounded-xl border transition ${
                      active
                        ? "bg-gradient-to-r from-cyan-500/15 to-indigo-500/15 border-cyan-400/60"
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
            {/* Pilihan Sumber Overlay: Sinkron 2 arah dengan Music Request */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Sumber Overlay (Sinkron Music Request)
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setLyricSource("music_request")}
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl border text-[11px] font-bold transition ${
                    lyricSource === "music_request"
                      ? "bg-cyan-500/15 border-cyan-400/60 text-cyan-200"
                      : "bg-slate-950/70 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
                  }`}
                >
                  <Music className="w-3.5 h-3.5 shrink-0" />
                  <span>Request Komentar</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (lyricSource !== "global" && enabled) {
                      onToast(
                        "error",
                        "Nonaktifkan Music Request terlebih dahulu sebelum pindah ke Global."
                      );
                      return;
                    }
                    setLyricSource("global");
                  }}
                  title={
                    lyricSource !== "global" && enabled
                      ? "Nonaktifkan Music Request terlebih dahulu sebelum pindah ke Global"
                      : undefined
                  }
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl border text-[11px] font-bold transition ${
                    lyricSource === "global"
                      ? "bg-emerald-500/15 border-emerald-400/60 text-emerald-200"
                      : enabled
                        ? "bg-slate-950/50 border-slate-800 text-slate-500 opacity-50 cursor-not-allowed"
                        : "bg-slate-950/70 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
                  }`}
                >
                  <Globe className="w-3.5 h-3.5 shrink-0" />
                  <span>Global (Browser)</span>
                </button>
              </div>
              {lyricSource !== "global" && enabled && (
                <p className="text-[11px] text-amber-300/90">
                  Nonaktifkan <b>Music Request</b> terlebih dahulu jika ingin pindah ke mode{" "}
                  <b>Global</b>.
                </p>
              )}
            </div>

            <div className="flex items-center justify-between text-xs px-3 py-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="inline-flex items-center gap-2 text-slate-400 font-semibold">
                {lyricSource === "global" ? (
                  <>
                    <Globe className="w-3.5 h-3.5 text-emerald-400" />
                    Global Media (Windows)
                  </>
                ) : (
                  <>
                    <Music className="w-3.5 h-3.5 text-cyan-400" />
                    Sinkron Music Request
                  </>
                )}
              </span>
              {lyricSource === "global" ? (
                <span
                  className={`text-[11px] font-bold truncate max-w-[180px] ${
                    globalTrack
                      ? globalIsPlaying
                        ? "text-emerald-300"
                        : "text-amber-300"
                      : "text-slate-400"
                  }`}
                  title={
                    globalTrack
                      ? `${globalTrack.title}${globalTrack.artist ? ` - ${globalTrack.artist}` : ""} (${globalTrack.appName})`
                      : undefined
                  }
                >
                  {globalTrack
                    ? `${globalTrack.title} • ${globalTrack.appName}`
                    : "Putar musik di Chrome / Spotify"}
                </span>
              ) : (
                <span
                  className={`text-[11px] font-bold truncate max-w-[180px] ${
                    isPlaying ? "text-emerald-300" : "text-slate-400"
                  }`}
                >
                  {isPlaying && currentTrack ? currentTrack.title : "Menunggu lagu diputar"}
                </span>
              )}
            </div>

            {/* Pengaturan Fine-Tune Sinkronisasi Vokal */}
            <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400">
                Geser Timing Lirik
              </span>
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setLyricOffsetMs(lyricOffsetMs - 500)}
                  className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-200"
                >
                  -0.5s
                </button>
                <button
                  type="button"
                  onClick={() => setLyricOffsetMs(0)}
                  title="Reset ke 0 detik"
                  className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-[11px] font-mono font-bold text-cyan-300 min-w-[52px] text-center"
                >
                  {lyricOffsetMs >= 0 ? "+" : ""}
                  {(lyricOffsetMs / 1000).toFixed(1)}s
                </button>
                <button
                  type="button"
                  onClick={() => setLyricOffsetMs(lyricOffsetMs + 500)}
                  className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-200"
                >
                  +0.5s
                </button>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleTest}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 hover:opacity-95 text-white text-xs font-bold shadow-lg shadow-cyan-500/20"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Tes Lirik</span>
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? "..." : "Simpan"}</span>
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
                Link OBS Browser Source (Terproteksi Token Member)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={overlayUrl}
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300 truncate"
                />
                <button
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 text-xs font-bold shrink-0"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? "Disalin" : "Salin Link"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Kanan: Live Preview */}
        <div className="lg:col-span-7 lg:sticky lg:top-0">
          <div className="min-h-[360px] rounded-2xl border border-slate-800 bg-[radial-gradient(circle_at_top_right,#1e293b_0%,#070b14_70%)] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 bg-slate-950/60">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-cyan-400" />
                Live Preview Music Lyric ({templateId})
              </span>
              <span
                className={`text-[11px] px-2 py-0.5 rounded font-semibold ${
                  demoMode
                    ? "bg-indigo-500/15 text-indigo-300"
                    : hasLiveMusic
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-indigo-500/15 text-indigo-300"
                }`}
              >
                {demoMode
                  ? "Mode Demo"
                  : hasLiveMusic
                    ? activeLyricSynced
                      ? lyricSource === "global"
                        ? "Global Sinkron Real-Time"
                        : "Lirik Sinkron Real-Time"
                      : "Lirik Berjalan"
                    : "Preview Demo"}
              </span>
            </div>

            <div className="flex-1 p-6 flex flex-col items-center justify-center text-center gap-2.5">
              {!activeLine ? (
                <div className="space-y-1.5 select-none">
                  <div className="text-xs font-bold text-slate-400">
                    {isPlaying && effectiveLines.length > 0
                      ? "Menunggu vokal masuk..."
                      : "Menunggu lagu dari Music Request..."}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Putar lagu di menu <b>Music Request</b> atau klik tombol <b>Tes Lirik</b> untuk melihat animasi.
                  </div>
                </div>
              ) : templateId === "template-7" ? (
                (() => {
                  const words = activeLine.text.trim().split(/\s+/).filter(Boolean);
                  const rows: string[][] = [];
                  for (let i = 0; i < words.length; i += 2) {
                    rows.push(words.slice(i, i + 2));
                  }
                  return (
                    <div
                      key={`${templateId}-${activeIdx}-${activeLine.text}-${demoStartedAt}`}
                      style={{
                        width: "290px",
                        maxWidth: "100%",
                        padding: "8px 10px",
                        background: "transparent",
                        display: "flex",
                        flexDirection: "column",
                        gap: "4px",
                      }}
                    >
                      <style>{`
                        .ml-preview-poetic-wt {
                          display: inline-block;
                          opacity: 0;
                          animation: mlPreviewPoeticMask 0.48s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                        }
                        @keyframes mlPreviewPoeticMask {
                          0% {
                            opacity: 0;
                            clip-path: inset(0 100% 0 0);
                            transform: translateY(6px);
                          }
                          100% {
                            opacity: 1;
                            clip-path: inset(0 0 0 0);
                            transform: translateY(0);
                          }
                        }
                      `}</style>
                      <div
                        style={{
                          width: "36px",
                          height: "2px",
                          background: "#4f85ef",
                          marginBottom: "4px",
                        }}
                      />
                      {rows.map((chunk, rowIdx) => {
                        const isLeft = rowIdx % 2 === 0;
                        return (
                          <div
                            key={rowIdx}
                            style={{
                              display: "flex",
                              gap: "0.32em",
                              justifyContent: isLeft ? "flex-start" : "flex-end",
                              paddingLeft: isLeft ? "10px" : undefined,
                              paddingRight: isLeft ? undefined : "10px",
                              fontSize: "19px",
                              lineHeight: 1.35,
                              flexWrap: "wrap",
                            }}
                          >
                            {chunk.map((word, offset) => {
                              const wordIdx = rowIdx * 2 + offset;
                              const isAccent = wordIdx % 3 === 2;
                              return (
                                <span
                                  key={`${word}-${wordIdx}`}
                                  className="ml-preview-poetic-wt"
                                  style={{
                                    animationDelay: `${(wordIdx * 0.24).toFixed(3)}s`,
                                    color: isAccent ? "#4f85ef" : "#ffffff",
                                    fontWeight: isAccent ? 800 : 600,
                                    textShadow:
                                      "0 3px 14px rgba(10, 22, 42, 0.92), 0 1px 3px rgba(0, 0, 0, 0.95)",
                                  }}
                                >
                                  {word}
                                </span>
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>
                  );
                })()
              ) : templateId === "template-6" ? (
                (() => {
                  const words = activeLine.text.trim().split(/\s+/).filter(Boolean);
                  const previewNextText = showingDemoPreview
                    ? "Sampai fajar menyapa dengan hangat yang sama"
                    : nextLine?.text || "";
                  return (
                    <div
                      key={`${templateId}-${activeIdx}-${activeLine.text}-${demoStartedAt}`}
                      style={{
                        width: "530px",
                        maxWidth: "100%",
                        padding: "10px 16px",
                        textAlign: "center",
                        background: "transparent",
                        color: "#F3E5AB",
                      }}
                    >
                      <style>{`
                        .ml-preview-drift-word {
                          display: inline-block;
                          opacity: 0;
                          animation: mlPreviewWordDrift 0.58s cubic-bezier(0.22, 1, 0.36, 1) forwards;
                        }
                        .ml-preview-drift-bar {
                          width: 160px;
                          height: 1px;
                          background: linear-gradient(90deg, transparent, #F3E5AB, transparent);
                          margin: 10px auto 7px;
                          transform-origin: center;
                          animation: mlPreviewBarGrow 2.96s ease-out forwards;
                        }
                        @keyframes mlPreviewWordDrift {
                          0% {
                            opacity: 0;
                            transform: translateY(10px) translateX(-4px);
                            filter: blur(4px);
                          }
                          100% {
                            opacity: 1;
                            transform: translateY(0) translateX(0);
                            filter: blur(0);
                          }
                        }
                        @keyframes mlPreviewBarGrow {
                          0% { opacity: 0.15; transform: scaleX(0); }
                          100% { opacity: 1; transform: scaleX(1); }
                        }
                      `}</style>
                      <div
                        style={{
                          fontFamily: "Georgia, 'Times New Roman', serif",
                          fontSize: "21px",
                          fontWeight: 600,
                          lineHeight: 1.42,
                          color: "#F3E5AB",
                          textShadow:
                            "0 3px 16px rgba(0, 0, 0, 0.95), 0 0 2px rgba(29, 32, 36, 0.95)",
                          display: "flex",
                          flexWrap: "wrap",
                          justifyContent: "center",
                          columnGap: "0.34em",
                          rowGap: "0.1em",
                        }}
                      >
                        {words.map((word, idx) => (
                          <span
                            key={`${word}-${idx}`}
                            className="ml-preview-drift-word"
                            style={{ animationDelay: `${(idx * 0.24).toFixed(3)}s` }}
                          >
                            {word}
                          </span>
                        ))}
                      </div>
                      <div className="ml-preview-drift-bar" />
                      {previewNextText && (
                        <div
                          style={{
                            fontSize: "10.5px",
                            letterSpacing: "0.22em",
                            textTransform: "uppercase",
                            color: "rgba(243, 229, 171, 0.56)",
                            textShadow: "0 2px 10px rgba(0, 0, 0, 0.95)",
                          }}
                        >
                          {previewNextText}
                        </div>
                      )}
                    </div>
                  );
                })()
              ) : templateId === "template-3" ? (
                (() => {
                  const words = activeLine.text.trim().split(/\s+/).filter(Boolean);
                  const isEven = activeIdx % 2 === 1;
                  const primaryColor = isEven ? "#ffffff" : "#d1fe01";
                  const secondaryColor = isEven ? "#d1fe01" : "#ffffff";
                  const w1 = words[0] || "♪";
                  const w2 = words[1] || "";
                  const w3 = words[2] || "";
                  const bottom = words.slice(3).join(" ");
                  const isLong = activeLine.text.length > 28;
                  const blackShadow =
                    "0 3px 0 #000000, 0 7px 18px rgba(0, 0, 0, 0.95), 0 2px 5px rgba(0, 0, 0, 0.9)";
                  return (
                    <div
                      key={`${templateId}-${activeIdx}-${activeLine.text}-${demoStartedAt}`}
                      className="animate-pop relative inline-flex flex-col items-stretch gap-1 uppercase select-none px-6 py-4 max-w-full"
                      style={{ textShadow: blackShadow }}
                    >
                      <span
                        className="absolute -top-2 left-0 text-3xl font-black leading-none"
                        style={{ color: primaryColor }}
                      >
                        “
                      </span>
                      <div className="grid grid-cols-[auto_1fr] items-stretch gap-2.5 max-w-full">
                        <div
                          className={`${isLong ? "text-xl" : "text-3xl"} font-black leading-none flex items-center justify-center`}
                          style={{
                            color: primaryColor,
                            writingMode: "vertical-rl",
                            transform: "rotate(180deg)",
                          }}
                        >
                          {w1}
                        </div>
                        <div className="flex flex-col justify-center gap-1 text-left min-w-0">
                          {w2 && (
                            <div
                              className={`${isLong ? "text-2xl" : "text-4xl"} font-black leading-none tracking-tight break-words`}
                              style={{ color: secondaryColor }}
                            >
                              {w2}
                            </div>
                          )}
                          {w3 && (
                            <div
                              className={`${isLong ? "text-xl" : "text-3xl"} font-black leading-none break-words`}
                              style={{ color: secondaryColor }}
                            >
                              {w3}
                            </div>
                          )}
                        </div>
                      </div>
                      {bottom && (
                        <div
                          className={`${isLong ? "text-2xl" : "text-4xl"} font-black leading-none text-center tracking-tight break-words`}
                          style={{ color: primaryColor }}
                        >
                          {bottom}
                        </div>
                      )}
                      <span
                        className="absolute -bottom-3 right-0 text-3xl font-black leading-none"
                        style={{ color: primaryColor }}
                      >
                        ”
                      </span>
                    </div>
                  );
                })()
              ) : templateId === "template-2" ? (
                (() => {
                  const words = activeLine.text.trim().split(/\s+/).filter(Boolean);
                  const mid = words.length <= 1 ? 1 : Math.ceil(words.length / 2);
                  const partA = words.slice(0, mid).join(" ");
                  const partB = words.slice(mid).join(" ");
                  return (
                    <div
                      key={`${templateId}-${activeIdx}-${activeLine.text}-${demoStartedAt}`}
                      className="w-full max-w-xl flex flex-col items-center gap-2.5 select-none"
                      style={{ perspective: "1000px" }}
                    >
                      <div
                        className="animate-pop px-6 py-2.5 rounded-lg bg-[#0a0a0a] text-white text-xl font-black uppercase tracking-wide border-2 border-white/15 border-l-[6px] border-l-[#d1fe01] shadow-[0_14px_32px_rgba(0,0,0,0.6),0_0_20px_rgba(209,254,1,0.18)]"
                        style={{ transform: "rotateY(6deg) skewX(-6deg)" }}
                      >
                        {partA}
                      </div>
                      {partB && (
                        <div
                          className="animate-pop px-6 py-2.5 rounded-lg bg-[#0a0a0a] text-[#d1fe01] text-xl font-black uppercase tracking-wide border-2 border-[#d1fe01] border-r-[6px] border-r-[#d1fe01] shadow-[0_14px_32px_rgba(0,0,0,0.65),0_0_24px_rgba(209,254,1,0.2)]"
                          style={{ transform: "rotateY(-6deg) skewX(-6deg)" }}
                        >
                          {partB}
                        </div>
                      )}
                      <div className="w-full max-w-xs h-1.5 mt-1 rounded-full bg-black/70 border border-white/15 overflow-hidden">
                        <div className="h-full w-2/3 bg-gradient-to-r from-[#d1fe01] to-white shadow-[0_0_10px_rgba(209,254,1,0.5)]" />
                      </div>
                    </div>
                  );
                })()
              ) : (
                <>
                  <div
                    key={`${templateId}-${activeIdx}-${activeLine.text}-${demoStartedAt}`}
                    className="animate-pop text-2xl font-black text-white leading-snug max-w-xl"
                    style={{
                      textShadow:
                        "0 2px 10px rgba(0,0,0,0.85), 0 0 20px rgba(34,211,238,0.45)",
                    }}
                  >
                    {activeLine.text}
                  </div>
                  {nextLine?.text && (
                    <div className="text-sm font-semibold text-slate-400/70 max-w-lg">
                      {nextLine.text}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
