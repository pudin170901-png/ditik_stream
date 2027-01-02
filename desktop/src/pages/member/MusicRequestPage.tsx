import React, { useState } from "react";
import {
  Copy,
  Music,
  Play,
  SkipForward,
  Square,
  Volume2,
  Sparkles,
  Check,
  Save,
  ListMusic,
  Trash2,
  Clock,
  Send,
  Globe,
} from "lucide-react";
import { api, buildOverlayUrl } from "../../services/api";
import type { AuthUser } from "../../types";
import { MUSIC_REQUEST_TEMPLATES } from "../../utils/overlayRegistry";
import {
  DEMO_TRACKS,
  formatCompactMusicTrack,
  useMusicPlayer,
} from "../../context/MusicPlayerContext";

interface MusicRequestPageProps {
  user: AuthUser;
  onToast: (type: "success" | "error" | "info", text: string) => void;
}

export const MusicRequestPage: React.FC<MusicRequestPageProps> = ({ user, onToast }) => {
  const {
    enabled,
    toggleEnabled,
    templateId,
    setTemplateId,
    volume,
    setVolume,
    commands,
    setCommands,
    requestFormat,
    setRequestFormat,
    maxDurationMinutes,
    setMaxDurationMinutes,
    currentTrack,
    queue,
    isPlaying,
    lyricSource,
    setLyricSource,
    globalTrack,
    globalIsPlaying,
    enqueueOrPlay,
    skipTrack,
    removeFromQueue,
    stopTrack,
    persistConfig,
  } = useMusicPlayer();

  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [demoCursor, setDemoCursor] = useState(0);
  const [hostRequestText, setHostRequestText] = useState("");
  const [requestingHost, setRequestingHost] = useState(false);

  const isGlobalMode = lyricSource === "global";
  const previewTrack = isGlobalMode
    ? globalTrack
      ? {
          title: globalTrack.title,
          artist: globalTrack.artist || globalTrack.appName,
          requester: globalTrack.appName,
        }
      : {
          title: DEMO_TRACKS[0].title,
          artist: DEMO_TRACKS[0].artist,
          requester: "Google Chrome",
        }
    : currentTrack || DEMO_TRACKS[0];

  const compactPreview = formatCompactMusicTrack(previewTrack.title, previewTrack.artist);
  const previewPrimary =
    requestFormat === "artist_title"
      ? compactPreview.artist || compactPreview.title
      : compactPreview.title;
  const previewSecondary =
    requestFormat === "artist_title"
      ? compactPreview.artist
        ? compactPreview.title
        : ""
      : compactPreview.artist;

  const primaryCommand =
    commands
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean)[0] || "!play";

  const formatHint =
    requestFormat === "artist_title" ? "Artis - Judul Lagu" : "Judul Lagu - Artis";
  const formatExample =
    requestFormat === "artist_title"
      ? `${primaryCommand} Mahalini - Sial`
      : `${primaryCommand} Sial - Mahalini`;

  const handleToggleEnabled = async (checked: boolean) => {
    await toggleEnabled(checked);
    onToast(
      checked ? "success" : "info",
      checked
        ? "Music Request DIAKTIFKAN."
        : "Music Request DINONAKTIFKAN — pemutaran & antrean dibersihkan."
    );
  };

  const handleTestRequest = () => {
    const next = DEMO_TRACKS[demoCursor % DEMO_TRACKS.length];
    setDemoCursor((c) => c + 1);
    const result = enqueueOrPlay(next);
    if (result === "queued") {
      onToast("info", `Masuk antrean: ${next.title} — ${next.artist}`);
    } else {
      onToast("success", `Memutar demo: ${next.title} — ${next.artist}`);
    }
  };

  const handleSkip = () => {
    const hasNext = skipTrack();
    onToast(
      "info",
      hasNext ? "Lanjut ke lagu berikutnya di antrean." : "Antrean kosong — pemutaran dihentikan."
    );
  };

  const handleStopAudio = () => {
    stopTrack();
    onToast("info", "Pemutaran lagu dihentikan.");
  };

  const handleHostRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = hostRequestText.trim();
    if (!raw || requestingHost) return;

    const cmdList = commands
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
    const escaped = cmdList.map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const strictRegex =
      escaped.length > 0 ? new RegExp(`^(?:${escaped.join("|")})\\s+.+$`, "i") : null;

    if (!strictRegex || !strictRegex.test(raw)) {
      onToast(
        "error",
        `Gunakan perintah yang tersimpan (${cmdList.join(", ")}). Contoh: ${formatExample}`
      );
      return;
    }

    setRequestingHost(true);
    try {
      const res = await api.requestHostMusic(raw);
      const status = enqueueOrPlay(res.track);
      setHostRequestText("");
      if (status === "queued") {
        onToast("info", `Masuk antrean: ${res.track.title} — ${res.track.artist}`);
      } else {
        onToast("success", `Memutar: ${res.track.title} — ${res.track.artist}`);
      }
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Gagal memproses request lagu.");
    } finally {
      setRequestingHost(false);
    }
  };

  const overlayUrl = buildOverlayUrl("music_request", templateId, user.overlay_token);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(overlayUrl);
    setCopied(true);
    onToast("success", "Link overlay visual Music Request bertoken disalin!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Music Request</h1>
          <p className="text-xs text-slate-400 mt-1">
            Penonton cukup komentar{" "}
            <code className="text-cyan-300">
              {primaryCommand} {formatHint}
            </code>{" "}
            untuk memutar lagu otomatis.
          </p>
        </div>

        {/* Checkbox Aktif / Nonaktif — hanya tampil di mode Request Komentar */}
        {!isGlobalMode && (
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
        )}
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
                      persistConfig(
                        enabled,
                        tpl.id,
                        volume,
                        commands,
                        maxDurationMinutes,
                        requestFormat,
                        lyricSource
                      );
                      if (isGlobalMode && globalTrack) {
                        const c = formatCompactMusicTrack(
                          globalTrack.title,
                          globalTrack.artist || globalTrack.appName
                        );
                        api
                          .triggerOverlayTest("music_request", tpl.id, {
                            title: c.title,
                            artist: c.artist || globalTrack.appName,
                            requester: globalTrack.appName,
                            requestFormat,
                            isGlobal: true,
                            nowPlaying: true,
                          })
                          .catch(() => {});
                      }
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
            {/* Sumber Overlay — Sinkron 2 arah dengan Music Lyric */}
            <div className="space-y-1.5 pb-2.5 border-b border-slate-800/80">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Sumber Overlay
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setLyricSource("music_request");
                    persistConfig(
                      enabled,
                      templateId,
                      volume,
                      commands,
                      maxDurationMinutes,
                      requestFormat,
                      "music_request"
                    );
                    onToast("info", "Sumber Overlay: Request Komentar (sinkron Music Lyric).");
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-[11px] font-bold transition ${
                    !isGlobalMode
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
                    if (!isGlobalMode && enabled) {
                      onToast(
                        "error",
                        "Nonaktifkan Music Request terlebih dahulu sebelum pindah ke Global."
                      );
                      return;
                    }
                    setLyricSource("global");
                    persistConfig(
                      enabled,
                      templateId,
                      volume,
                      commands,
                      maxDurationMinutes,
                      requestFormat,
                      "global"
                    );
                    onToast("info", "Sumber Overlay: Global Browser/App (sinkron Music Lyric).");
                  }}
                  title={
                    !isGlobalMode && enabled
                      ? "Nonaktifkan Music Request terlebih dahulu sebelum pindah ke Global"
                      : undefined
                  }
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-[11px] font-bold transition ${
                    isGlobalMode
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
              {!isGlobalMode && enabled && (
                <p className="text-[11px] text-amber-300/90">
                  Nonaktifkan <b>Music Request</b> terlebih dahulu jika ingin pindah ke mode{" "}
                  <b>Global</b>.
                </p>
              )}
            </div>

            {!isGlobalMode && (
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <div className="sm:col-span-7">
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Perintah Request (pisah koma)
                  </label>
                  <input
                    type="text"
                    value={commands}
                    onChange={(e) => setCommands(e.target.value)}
                    placeholder="!play, !req, !request"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-cyan-200 placeholder:text-slate-600 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div className="sm:col-span-5">
                  <label className="flex items-center gap-1 text-[11px] font-semibold text-slate-300 mb-1">
                    <Clock className="w-3 h-3 text-cyan-400" />
                    <span>Maks. Menit (0 = Full)</span>
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={maxDurationMinutes}
                    onChange={(e) => setMaxDurationMinutes(Number(e.target.value))}
                    placeholder="0"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Format Request
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "title_artist" as const, label: "1. Judul Lagu - Artis" },
                  { id: "artist_title" as const, label: "2. Artis - Judul Lagu" },
                ].map((opt) => {
                  const selected = requestFormat === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setRequestFormat(opt.id);
                        persistConfig(
                          enabled,
                          templateId,
                          volume,
                          commands,
                          maxDurationMinutes,
                          opt.id,
                          lyricSource
                        );
                        if (isGlobalMode && globalTrack) {
                          const c = formatCompactMusicTrack(
                            globalTrack.title,
                            globalTrack.artist || globalTrack.appName
                          );
                          api
                            .triggerOverlayTest("music_request", templateId, {
                              title: c.title,
                              artist: c.artist || globalTrack.appName,
                              requester: globalTrack.appName,
                              requestFormat: opt.id,
                              isGlobal: true,
                              nowPlaying: true,
                            })
                            .catch(() => {});
                        } else if (!isGlobalMode && isPlaying && currentTrack) {
                          const c = formatCompactMusicTrack(currentTrack.title, currentTrack.artist);
                          api
                            .triggerOverlayTest("music_request", templateId, {
                              title: c.title,
                              artist: c.artist || currentTrack.artist,
                              requester: currentTrack.requester,
                              videoId: currentTrack.videoId,
                              requestFormat: opt.id,
                              nowPlaying: true,
                            })
                            .catch(() => {});
                        }
                      }}
                      className={`px-3 py-2 rounded-xl border text-[11px] font-bold transition ${
                        selected
                          ? "bg-cyan-500/15 border-cyan-400/60 text-cyan-200"
                          : "bg-slate-950/70 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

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
                onMouseUp={() =>
                  persistConfig(
                    enabled,
                    templateId,
                    volume,
                    commands,
                    maxDurationMinutes,
                    requestFormat,
                    lyricSource
                  )
                }
                onTouchEnd={() =>
                  persistConfig(
                    enabled,
                    templateId,
                    volume,
                    commands,
                    maxDurationMinutes,
                    requestFormat,
                    lyricSource
                  )
                }
                className="w-full accent-cyan-400"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleTestRequest}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-rose-500 text-white text-xs font-bold shadow-lg shadow-cyan-500/20"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Tes</span>
              </button>
              <button
                onClick={handleSkip}
                disabled={!isPlaying && queue.length === 0}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/40 text-indigo-200 text-xs font-bold disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <SkipForward className="w-3.5 h-3.5" />
                <span>Skip</span>
              </button>
              {isPlaying && (
                <button
                  onClick={handleStopAudio}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 text-xs font-bold"
                >
                  <Square className="w-3.5 h-3.5" />
                  <span>Stop</span>
                </button>
              )}
              <button
                onClick={async () => {
                  setSaving(true);
                  await persistConfig(
                    enabled,
                    templateId,
                    volume,
                    commands,
                    maxDurationMinutes,
                    requestFormat,
                    lyricSource
                  );
                  setSaving(false);
                  onToast("success", "Pengaturan Music Request disimpan & langsung aktif di OBS!");
                }}
                disabled={saving}
                className="ml-auto inline-flex items-center justify-center gap-1.5 py-2 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? "..." : "Simpan"}</span>
              </button>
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

        {/* Kanan: Preview + Daftar Antrean */}
        <div className="lg:col-span-7 space-y-3.5 lg:sticky lg:top-0">
          <div className="min-h-[240px] rounded-2xl border border-slate-800 bg-[radial-gradient(circle_at_top_right,#1e293b_0%,#070b14_70%)] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 bg-slate-950/60">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-2">
                <Music className="w-3.5 h-3.5 text-cyan-400" />
                Live Preview Music Request ({templateId})
              </span>
              <span
                className={`text-[11px] px-2 py-0.5 rounded font-semibold ${
                  isGlobalMode
                    ? globalTrack
                      ? globalIsPlaying
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-amber-500/15 text-amber-300"
                      : "bg-slate-800 text-slate-300"
                    : isPlaying
                      ? "bg-cyan-500/15 text-cyan-300"
                      : enabled
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-slate-800 text-slate-400"
                }`}
              >
                {isGlobalMode
                  ? globalTrack
                    ? globalIsPlaying
                      ? `Global Aktif • ${globalTrack.appName}`
                      : `Global Jeda • ${globalTrack.appName}`
                    : "Global • Putar di Chrome / Spotify"
                  : isPlaying
                    ? maxDurationMinutes > 0
                      ? `Memutar (Maks. ${maxDurationMinutes} mnt)`
                      : "Sedang Memutar"
                    : enabled
                      ? "Siap Menerima Request"
                      : "Nonaktif"}
              </span>
            </div>

            <div className="flex-1 p-6 flex items-center justify-center">
              {templateId === "template-1" ? (
                <div
                  key={previewTrack.title}
                  className="animate-pop inline-flex items-center gap-4 px-6 py-4 rounded-2xl bg-slate-900/90 border border-cyan-400/50 shadow-2xl min-w-[340px]"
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
                      {isGlobalMode
                        ? `🎵 Now Playing • ${previewTrack.requester}`
                        : `🎵 Now Playing • Req by ${previewTrack.requester}`}
                    </div>
                    <div className="text-base font-extrabold text-white truncate">
                      {previewPrimary}
                    </div>
                    {previewSecondary && (
                      <div className="text-xs text-slate-300 truncate">{previewSecondary}</div>
                    )}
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
              ) : templateId === "template-6" ? (
                <div
                  key={`${previewPrimary}-${previewSecondary}`}
                  className="animate-slide"
                  style={{
                    width: "345px",
                    maxWidth: "100%",
                    padding: "10px 12px",
                    background:
                      "linear-gradient(90deg, rgba(29, 32, 36, 0.88) 0%, rgba(29, 32, 36, 0.52) 72%, transparent 100%)",
                    color: "#F3E5AB",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      marginBottom: "4px",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "flex-end",
                        gap: "2.5px",
                        height: "10px",
                        flexShrink: 0,
                      }}
                    >
                      <span
                        className="animate-pulse"
                        style={{ width: "2px", height: "10px", background: "#F3E5AB" }}
                      />
                      <span
                        className="animate-pulse"
                        style={{ width: "2px", height: "7px", background: "#F3E5AB" }}
                      />
                      <span
                        className="animate-pulse"
                        style={{ width: "2px", height: "10px", background: "#F3E5AB" }}
                      />
                      <span
                        className="animate-pulse"
                        style={{ width: "2px", height: "6px", background: "#F3E5AB" }}
                      />
                    </span>
                    <span
                      style={{
                        fontSize: "9px",
                        fontWeight: 700,
                        letterSpacing: "0.28em",
                        textTransform: "uppercase",
                        color: "rgba(243, 229, 171, 0.75)",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {isGlobalMode
                        ? `NOW PLAYING • ${previewTrack.requester}`
                        : `REQ • @${previewTrack.requester}`}
                    </span>
                  </div>
                  <div
                    style={{
                      fontFamily: "Georgia, 'Times New Roman', serif",
                      fontSize: previewPrimary.length > 22 ? "15px" : "20px",
                      fontWeight: 700,
                      letterSpacing: "0.06em",
                      color: "#F3E5AB",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      textShadow: "0 2px 12px rgba(0, 0, 0, 0.9)",
                    }}
                  >
                    {previewPrimary}
                  </div>
                  <div
                    style={{
                      height: "1px",
                      width: "100%",
                      background: "linear-gradient(90deg, #F3E5AB, transparent)",
                      margin: "6px 0 5px",
                    }}
                  />
                  {previewSecondary && (
                    <div
                      style={{
                        fontSize: "10px",
                        letterSpacing: "0.2em",
                        textTransform: "uppercase",
                        color: "rgba(243, 229, 171, 0.72)",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        textShadow: "0 2px 8px rgba(0, 0, 0, 0.9)",
                      }}
                    >
                      {previewSecondary}
                    </div>
                  )}
                </div>
              ) : templateId === "template-7" ? (
                <div
                  key={`${previewPrimary}-${previewSecondary}`}
                  className="animate-slide"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    maxWidth: "100%",
                    color: "#eef6ff",
                  }}
                >
                  <style>{`
                    .mr-preview7-wt {
                      display: inline-block;
                      opacity: 0;
                      animation: mrPreview7Slide 0.42s cubic-bezier(0.22, 1, 0.36, 1) forwards;
                    }
                    @keyframes mrPreview7Slide {
                      0% { opacity: 0; transform: translateX(-8px); }
                      100% { opacity: 1; transform: translateX(0); }
                    }
                  `}</style>
                  <div
                    style={{
                      position: "relative",
                      zIndex: 2,
                      padding: "4px",
                      borderRadius: "9999px",
                      background: "#0f1724",
                      border: "1.8px solid #4f85ef",
                      boxShadow: "0 4px 14px rgba(10, 20, 38, 0.6)",
                      display: "inline-flex",
                      flexShrink: 0,
                    }}
                  >
                    <svg
                      className="animate-spin"
                      width="40"
                      height="40"
                      viewBox="0 0 44 44"
                      fill="none"
                      style={{ animationDuration: "5s", flexShrink: 0 }}
                    >
                      <circle
                        cx="22"
                        cy="22"
                        r="20"
                        fill="rgba(14,22,36,0.9)"
                        stroke="#4f85ef"
                        strokeWidth="1.6"
                      />
                      <circle
                        cx="22"
                        cy="22"
                        r="13"
                        stroke="#1e74bd"
                        strokeWidth="1.1"
                        strokeDasharray="7 5"
                      />
                      <circle cx="22" cy="22" r="4.5" fill="#4f85ef" />
                      <circle cx="22" cy="22" r="1.6" fill="#eaf2fc" />
                    </svg>
                  </div>
                  <div
                    style={{
                      marginLeft: "-14px",
                      width: "300px",
                      maxWidth: "78vw",
                      padding: "10px 18px 10px 24px",
                      background:
                        "linear-gradient(90deg, rgba(30, 116, 189, 0.36), rgba(16, 28, 44, 0.82))",
                      borderTop: "1.5px solid #4f85ef",
                      borderRight: "1px solid rgba(79, 133, 239, 0.35)",
                      borderRadius: "0 9999px 9999px 0",
                      minWidth: 0,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "8px",
                        fontSize: "9.5px",
                        letterSpacing: "0.1em",
                        textTransform: "uppercase",
                        color: "#9fc2ff",
                        fontWeight: 700,
                      }}
                    >
                      <span
                        style={{
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {isGlobalMode ? previewTrack.requester : `@${previewTrack.requester}`}
                      </span>
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "flex-end",
                          gap: "2.5px",
                          height: "10px",
                          flexShrink: 0,
                        }}
                      >
                        <span
                          className="animate-pulse"
                          style={{ width: "2.5px", height: "10px", background: "#4f85ef", borderRadius: "1px" }}
                        />
                        <span
                          className="animate-pulse"
                          style={{ width: "2.5px", height: "7px", background: "#1e74bd", borderRadius: "1px" }}
                        />
                        <span
                          className="animate-pulse"
                          style={{ width: "2.5px", height: "10px", background: "#4f85ef", borderRadius: "1px" }}
                        />
                        <span
                          className="animate-pulse"
                          style={{ width: "2.5px", height: "6px", background: "#1e74bd", borderRadius: "1px" }}
                        />
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: "13.5px",
                        fontWeight: 700,
                        color: "#fff",
                        marginTop: "2px",
                        lineHeight: 1.28,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {previewPrimary
                        .trim()
                        .split(/\s+/)
                        .filter(Boolean)
                        .map((word, idx, arr) => (
                          <React.Fragment key={`${word}-${idx}`}>
                            <span
                              className="mr-preview7-wt"
                              style={{ animationDelay: `${(idx * 0.23).toFixed(3)}s` }}
                            >
                              {word}
                            </span>
                            {idx < arr.length - 1 ? " " : ""}
                          </React.Fragment>
                        ))}
                    </div>
                    {previewSecondary && (
                      <div
                        style={{
                          fontSize: "10.5px",
                          color: "#c7dfff",
                          opacity: 0.8,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {previewSecondary}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div
                  key={previewTrack.title}
                  className="animate-slide inline-flex items-center gap-3.5 px-5 py-3 rounded-full bg-gradient-to-r from-slate-900/95 to-indigo-950/95 border border-rose-400/45 shadow-2xl"
                >
                  <span className="text-xl">🎧</span>
                  <div>
                    <div className="text-sm font-extrabold text-white">
                      {previewPrimary}
                      {previewSecondary && (
                        <span className="text-rose-300 font-semibold"> — {previewSecondary}</span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {isGlobalMode
                        ? `Sedang diputar • ${previewTrack.requester}`
                        : `Request dari @${previewTrack.requester}`}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Request Lagu Sendiri (Host) & Daftar Antrean — hanya tampil di mode Request Komentar */}
          {!isGlobalMode && (
            <>
              <form
                onSubmit={handleHostRequestSubmit}
                className="p-3.5 rounded-2xl bg-[#0c1220] border border-slate-800 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Request Lagu (Host)
                  </label>
                  <span className="text-[10px] font-mono text-cyan-300">
                    Format: {primaryCommand} {formatHint}
                  </span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={hostRequestText}
                    onChange={(e) => setHostRequestText(e.target.value)}
                    disabled={requestingHost}
                    placeholder={`Contoh: ${formatExample}`}
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={requestingHost || !hostRequestText.trim()}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 hover:opacity-95 disabled:opacity-50 text-white text-xs font-bold shrink-0 transition"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{requestingHost ? "Mencari..." : "Request"}</span>
                  </button>
                </div>
              </form>

              <div className="p-3.5 rounded-2xl bg-[#0c1220] border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <ListMusic className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Daftar Antrean Lagu</span>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-cyan-300">
                    {queue.length} Antrean
                  </span>
                </div>

                {queue.length === 0 ? (
                  <div className="py-5 text-center text-xs text-slate-500 rounded-xl bg-slate-950/60 border border-slate-800/70">
                    Belum ada lagu di antrean. Request baru saat lagu sedang berjalan akan masuk ke sini.
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-[165px] overflow-y-auto pr-1">
                    {queue.map((item, idx) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-5 h-5 rounded-md bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-[10px] font-extrabold flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">{item.title}</div>
                            <div className="text-[11px] text-slate-400 truncate">
                              {item.artist} • Req @{item.requester}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => removeFromQueue(item.id)}
                          title="Hapus dari antrean"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
