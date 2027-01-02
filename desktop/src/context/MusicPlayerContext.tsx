import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { api, VPS_DOMAIN } from "../services/api";
import type { AuthUser } from "../types";

export type MusicRequestFormat = "title_artist" | "artist_title";
export type MusicLyricSource = "music_request" | "global";

export interface GlobalMediaTrack {
  title: string;
  artist: string;
  appName: string;
}

interface GlobalMediaInfoPayload {
  active: boolean;
  playing: boolean;
  title: string;
  artist: string;
  app_id: string;
  position_ms: number;
  duration_ms: number;
  raw_position_ms: number;
  last_updated_ms: number;
}

function formatMediaAppName(appId: string): string {
  const lower = String(appId || "").toLowerCase();
  if (lower.includes("chrome")) return "Google Chrome";
  if (lower.includes("msedge") || lower.includes("edge")) return "Microsoft Edge";
  if (lower.includes("spotify")) return "Spotify";
  if (lower.includes("firefox")) return "Firefox";
  if (lower.includes("brave")) return "Brave";
  if (lower.includes("opera")) return "Opera";
  if (lower.includes("vlc")) return "VLC";
  if (lower.includes("applemusic") || lower.includes("itunes")) return "Apple Music";
  if (lower.includes("zune")) return "Media Player";
  const cleaned = String(appId || "")
    .replace(/\.exe$/i, "")
    .split(/[\\!/]/)
    .pop();
  return cleaned ? cleaned.trim() : "Media Windows";
}

function normalizeGlobalTrack(rawTitle: string, rawArtist: string): { title: string; artist: string } {
  let title = String(rawTitle || "")
    .replace(/\s*[-|•·]\s*YouTube(?:\s+Music)?\s*$/i, "")
    .replace(/\([^)]*(official|video|lyric|lirik|audio|mv|hd|4k|visualizer|music\s*video|clip|explicit|remaster(?:ed)?)[^)]*\)/gi, " ")
    .replace(/\[[^\]]*(official|video|lyric|lirik|audio|mv|hd|4k|visualizer|music\s*video|clip|explicit|remaster(?:ed)?)[^\]]*\]/gi, " ")
    .replace(/\|.*$/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  let artist = String(rawArtist || "")
    .replace(/\s*[-|•·]\s*Topic\s*$/i, "")
    .replace(/\b(official|vevo|youtube\s*music|channel)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  // Jika judul berbentuk "Artis - Judul" (umum di YouTube/Chrome)
  const sepMatch = title.match(/^(.{2,60}?)\s+[–—-]\s+(.{2,100})$/);
  if (sepMatch) {
    const left = sepMatch[1].trim();
    const right = sepMatch[2].trim();
    const artistLower = artist.toLowerCase();
    const looksGenericArtist =
      !artist ||
      artistLower.includes("youtube") ||
      artistLower.includes("chrome") ||
      artistLower.includes("vevo") ||
      artistLower === "unknown artist" ||
      right.toLowerCase().includes(artistLower) ||
      !title.toLowerCase().includes(artistLower);

    if (looksGenericArtist) {
      artist = left;
      title = right;
    }
  }

  return {
    title: title || String(rawTitle || "").trim(),
    artist,
  };
}

function truncateText(value: string, maxLen: number): string {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, Math.max(1, maxLen - 1)).trim();
  const lastSpace = sliced.lastIndexOf(" ");
  const cut = lastSpace >= Math.floor(maxLen * 0.55) ? sliced.slice(0, lastSpace) : sliced;
  return `${cut.replace(/[\s,–—-]+$/, "")}…`;
}

/**
 * Merapikan & meringkas judul lagu serta nama artis agar tampilan overlay
 * tidak kepanjangan (buang kurung/braket/feat/channel/duplikasi artis).
 */
export function formatCompactMusicTrack(
  rawTitle: string,
  rawArtist: string
): { title: string; artist: string } {
  let title = String(rawTitle || "")
    .replace(/\s*[-|•·]\s*YouTube(?:\s+Music)?\s*$/i, "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/【[^】]*】/g, " ")
    .replace(/\s*(?:\||\/\/).*/g, " ")
    .replace(/\s+(?:feat|ft|prod)\.?\s+[^–—-]+$/i, " ")
    .replace(/\s+/g, " ")
    .trim();

  let artist = String(rawArtist || "")
    .replace(/\s*[-|•·]\s*Topic\s*$/i, "")
    .replace(/\b(official|vevo|youtube\s*music|youtube|channel)\b/gi, " ")
    .replace(/\s*(?:\||\/\/).*/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (artist.toLowerCase() === "unknown artist") {
    artist = "";
  }

  // Jika judul masih berbentuk "A - B", buang duplikasi artis atau pisahkan otomatis
  const sepMatch = title.match(/^(.{2,60}?)\s+[–—-]\s+(.{2,100})$/);
  if (sepMatch) {
    const left = sepMatch[1].trim();
    const right = sepMatch[2].trim();
    const leftL = left.toLowerCase();
    const rightL = right.toLowerCase();
    const artistL = artist.toLowerCase();

    if (!artist) {
      artist = left;
      title = right;
    } else if (leftL === artistL || leftL.includes(artistL) || artistL.includes(leftL)) {
      title = right;
    } else if (rightL === artistL || rightL.includes(artistL) || artistL.includes(rightL)) {
      title = left;
    }
  }

  const fallbackTitle = String(rawTitle || "").trim() || "Judul Lagu";
  return {
    title: truncateText(title || fallbackTitle, 34),
    artist: artist ? truncateText(artist, 26) : "",
  };
}

export interface LyricLine {
  timeMs: number;
  text: string;
}

export interface MusicTrackItem {
  id: string;
  title: string;
  artist: string;
  requester: string;
  videoId?: string;
}

interface YTPlayerLike {
  loadVideoById: (videoId: string) => void;
  playVideo: () => void;
  stopVideo: () => void;
  setVolume: (vol: number) => void;
  getCurrentTime?: () => number;
  getDuration?: () => number;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    el: HTMLElement | string,
    options: {
      width?: string | number;
      height?: string | number;
      videoId?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: () => void;
        onStateChange?: (e: { data: number }) => void;
      };
    }
  ) => YTPlayerLike;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const SOURCE_STORAGE_KEY = "ditik:music_source";

function readInitialLyricSource(): MusicLyricSource {
  try {
    const saved = window.localStorage.getItem(SOURCE_STORAGE_KEY);
    if (saved === "global" || saved === "music_request") {
      return saved;
    }
  } catch {
    // abaikan
  }
  return "music_request";
}

export const DEMO_TRACKS: Omit<MusicTrackItem, "id">[] = [
  { title: "Sial", artist: "Mahalini", requester: "Nadia Pratama", videoId: "fWNaR-rxAic" },
  { title: "Komang", artist: "Raim Laode", requester: "Rizky_ID", videoId: "2Vv-BfVoq4g" },
];

function makeTrackId(): string {
  return `trk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

interface MusicPlayerContextValue {
  enabled: boolean;
  toggleEnabled: (next: boolean) => Promise<void>;
  templateId: string;
  setTemplateId: (v: string) => void;
  volume: number;
  setVolume: (v: number) => void;
  commands: string;
  setCommands: (v: string) => void;
  requestFormat: MusicRequestFormat;
  setRequestFormat: (v: MusicRequestFormat) => void;
  maxDurationMinutes: number;
  setMaxDurationMinutes: (v: number) => void;
  currentTrack: MusicTrackItem | null;
  queue: MusicTrackItem[];
  isPlaying: boolean;
  lyricLines: LyricLine[];
  lyricStartedAt: number;
  lyricSynced: boolean;
  playbackPositionMs: number;
  lyricOffsetMs: number;
  setLyricOffsetMs: (v: number) => void;
  lyricSource: MusicLyricSource;
  setLyricSource: (v: MusicLyricSource) => void;
  globalTrack: GlobalMediaTrack | null;
  globalIsPlaying: boolean;
  globalLyricLines: LyricLine[];
  globalLyricSynced: boolean;
  globalPlaybackPositionMs: number;
  enqueueOrPlay: (track: Omit<MusicTrackItem, "id">) => "playing" | "queued";
  skipTrack: () => boolean;
  removeFromQueue: (id: string) => void;
  stopTrack: () => void;
  persistConfig: (
    nextEnabled?: boolean,
    nextTemplate?: string,
    nextVol?: number,
    nextCommands?: string,
    nextMaxMin?: number,
    nextFormat?: MusicRequestFormat,
    nextSource?: MusicLyricSource
  ) => Promise<void>;
}

const MusicPlayerContext = createContext<MusicPlayerContextValue | null>(null);

export const MusicPlayerProvider: React.FC<{
  user: AuthUser;
  children: React.ReactNode;
}> = ({ user, children }) => {
  // Default TIDAK AKTIF untuk member baru
  const [enabled, setEnabled] = useState(false);
  const [templateId, setTemplateId] = useState("template-1");
  const [volume, setVolumeState] = useState(75);
  const [commands, setCommands] = useState("!play, !req, !request");
  const [requestFormat, setRequestFormat] = useState<MusicRequestFormat>("title_artist");
  const [maxDurationMinutes, setMaxDurationMinutesState] = useState(0);
  const [currentTrack, setCurrentTrack] = useState<MusicTrackItem | null>(null);
  const [queue, setQueue] = useState<MusicTrackItem[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [lyricLines, setLyricLines] = useState<LyricLine[]>([]);
  const [lyricStartedAt, setLyricStartedAt] = useState<number>(0);
  const [lyricSynced, setLyricSynced] = useState(false);
  const [playbackPositionMs, setPlaybackPositionMs] = useState<number>(0);
  const [lyricOffsetMs, setLyricOffsetMsState] = useState<number>(0);
  const [lyricSource, setLyricSourceState] = useState<MusicLyricSource>(readInitialLyricSource);
  const [globalTrack, setGlobalTrack] = useState<GlobalMediaTrack | null>(null);
  const [globalIsPlaying, setGlobalIsPlaying] = useState<boolean>(false);
  const [globalLyricLines, setGlobalLyricLines] = useState<LyricLine[]>([]);
  const [globalLyricSynced, setGlobalLyricSynced] = useState<boolean>(false);
  const [globalPlaybackPositionMs, setGlobalPlaybackPositionMs] = useState<number>(0);

  const wsRef = useRef<WebSocket | null>(null);
  const lyricOffsetRef = useRef<number>(0);
  const lyricSourceRef = useRef<MusicLyricSource>(readInitialLyricSource());
  const globalTrackKeyRef = useRef<string>("");
  const globalPlayingRef = useRef<boolean>(false);
  const globalDurationRef = useRef<number>(0);
  const globalAnchorPosRef = useRef<number>(0);
  const globalAnchorAtRef = useRef<number>(0);
  const globalPendingSyncRef = useRef<boolean>(false);
  const awaitingNewTrackStartRef = useRef<boolean>(false);
  const pendingLyricTrackRef = useRef<MusicTrackItem | null>(null);
  const playerHostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerLike | null>(null);
  const playerReadyRef = useRef(false);
  const pendingVideoIdRef = useRef<string | null>(null);

  const volumeRef = useRef(75);
  const enabledRef = useRef(false);
  const templateIdRef = useRef("template-1");
  const requestFormatRef = useRef<MusicRequestFormat>("title_artist");
  const maxDurationRef = useRef(0);
  const isPlayingRef = useRef(false);
  const queueRef = useRef<MusicTrackItem[]>([]);
  const maxDurationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    volumeRef.current = volume;
    if (playerRef.current && playerReadyRef.current) {
      try {
        playerRef.current.setVolume(volume);
      } catch {
        // abaikan
      }
    }
  }, [volume]);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  useEffect(() => {
    templateIdRef.current = templateId;
  }, [templateId]);

  useEffect(() => {
    requestFormatRef.current = requestFormat;
  }, [requestFormat]);

  useEffect(() => {
    maxDurationRef.current = maxDurationMinutes;
  }, [maxDurationMinutes]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  const clearMaxDurationTimer = () => {
    if (maxDurationTimerRef.current) {
      clearTimeout(maxDurationTimerRef.current);
      maxDurationTimerRef.current = null;
    }
  };

  const setLyricOffsetMs = (nextMs: number) => {
    const clamped = Math.max(-15000, Math.min(15000, Math.round(nextMs)));
    setLyricOffsetMsState(clamped);
    lyricOffsetRef.current = clamped;
  };

  const setLyricSource = (nextSource: MusicLyricSource) => {
    if (lyricSourceRef.current === nextSource) return;
    if (nextSource === "global" && enabledRef.current) return;
    lyricSourceRef.current = nextSource;
    setLyricSourceState(nextSource);
    try {
      window.localStorage.setItem(SOURCE_STORAGE_KEY, nextSource);
    } catch {
      // abaikan
    }

    // Reset cache global agar langsung sync ulang saat kembali ke mode global
    globalTrackKeyRef.current = "";
    globalPlayingRef.current = false;
    globalAnchorPosRef.current = 0;
    globalAnchorAtRef.current = 0;
    globalDurationRef.current = 0;
    globalPendingSyncRef.current = false;
    setGlobalTrack(null);
    setGlobalIsPlaying(false);
    setGlobalLyricLines([]);
    setGlobalLyricSynced(false);
    setGlobalPlaybackPositionMs(0);

    // Saat kembali ke mode Request Komentar, jika ada lagu aktif langsung sinkronkan kembali kedua overlay
    if (nextSource === "music_request") {
      if (isPlayingRef.current && currentTrack) {
        pendingLyricTrackRef.current = currentTrack;
        const compact = formatCompactMusicTrack(currentTrack.title, currentTrack.artist);
        api
          .triggerOverlayTest("music_request", templateIdRef.current, {
            title: compact.title,
            artist: compact.artist || currentTrack.artist,
            requester: currentTrack.requester,
            videoId: currentTrack.videoId,
            requestFormat: requestFormatRef.current,
            nowPlaying: true,
          })
          .catch(() => {});
      } else {
        api
          .triggerOverlayTest("music_request", templateIdRef.current, {
            clear: true,
            nowPlaying: true,
          })
          .catch(() => {});
        api.syncMusicLyrics({ clear: true }).catch(() => {});
      }
    } else {
      api
        .triggerOverlayTest("music_request", templateIdRef.current, {
          clear: true,
          nowPlaying: true,
        })
        .catch(() => {});
      api.syncMusicLyrics({ clear: true }).catch(() => {});
    }
  };

  // Kirim posisi waktu audio vokal YouTube secara real-time ke Preview & OBS Overlay
  useEffect(() => {
    if (!isPlaying) {
      setPlaybackPositionMs(0);
      return;
    }

    let tickCount = 0;
    const syncTimer = setInterval(() => {
      if (!playerRef.current || !playerReadyRef.current) return;
      try {
        const sec = playerRef.current.getCurrentTime?.() ?? 0;
        // Tunggu sampai YouTube benar-benar mulai memutar audio (> 0.2s) agar lirik tidak start duluan saat buffering
        if (sec <= 0.2) return;
        // Saat baru ganti/Skip lagu, abaikan sisa waktu lagu lama sampai YouTube reset ke awal (< 2.5s)
        if (awaitingNewTrackStartRef.current) {
          if (sec >= 2.5) return;
          awaitingNewTrackStartRef.current = false;
        }
        const posMs = Math.max(0, Math.round(sec * 1000) + lyricOffsetRef.current);
        setPlaybackPositionMs(posMs);

        // Hanya kirim sinkronisasi lirik ke OBS jika sumber lirik sedang diset ke "music_request"
        if (lyricSourceRef.current !== "music_request") return;

        // Begitu YouTube mulai memutar lagu baru, ambil durasi aslinya agar pencocokan LRCLIB presisi
        if (pendingLyricTrackRef.current) {
          const trackToSync = pendingLyricTrackRef.current;
          pendingLyricTrackRef.current = null;
          const durSec = Math.round(playerRef.current.getDuration?.() ?? 0);
          api
            .syncMusicLyrics({
              title: trackToSync.title,
              artist: trackToSync.artist,
              started_at: Date.now() - posMs,
              duration_sec: durSec,
              position_ms: posMs,
            })
            .then((res) => {
              if (lyricSourceRef.current !== "music_request") return;
              setLyricLines(Array.isArray(res.lines) ? res.lines : []);
              setLyricSynced(Boolean(res.synced));
            })
            .catch(() => {
              if (lyricSourceRef.current !== "music_request") return;
              setLyricLines([]);
              setLyricSynced(false);
            });
        }

        // Broadcast posisi real-time ke OBS setiap 600ms (3x tick 200ms) agar hemat bandwidth & presisi
        tickCount += 1;
        if (tickCount % 3 === 1 && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(
            JSON.stringify({
              type: "lyric_time",
              positionMs: posMs,
              playing: true,
            })
          );
        }
      } catch {
        // abaikan
      }
    }, 200);

    return () => clearInterval(syncTimer);
  }, [isPlaying]);

  // Mode Global: deteksi otomatis musik dari Chrome / Edge / Spotify / Media Windows via SMTC
  useEffect(() => {
    if (lyricSource !== "global") return;

    let active = true;
    let pollInFlight = false;
    let tickCount = 0;

    const getEstimatedRawPos = () => {
      const base = globalAnchorPosRef.current;
      const elapsed =
        globalPlayingRef.current && globalAnchorAtRef.current > 0
          ? Math.max(0, Date.now() - globalAnchorAtRef.current)
          : 0;
      const next = base + elapsed;
      const dur = globalDurationRef.current;
      return dur > 0 ? Math.min(dur, next) : next;
    };

    const pollSession = async () => {
      if (!active || pollInFlight || lyricSourceRef.current !== "global") return;
      pollInFlight = true;
      try {
        const info = await invoke<GlobalMediaInfoPayload | null>("get_global_media_session");
        if (!active || lyricSourceRef.current !== "global") return;

        if (!info || !info.active || !info.title.trim()) {
          if (globalTrackKeyRef.current) {
            globalTrackKeyRef.current = "";
            globalPlayingRef.current = false;
            globalAnchorPosRef.current = 0;
            globalAnchorAtRef.current = 0;
            globalDurationRef.current = 0;
            globalPendingSyncRef.current = false;
            setGlobalTrack(null);
            setGlobalIsPlaying(false);
            setGlobalLyricLines([]);
            setGlobalLyricSynced(false);
            setGlobalPlaybackPositionMs(0);
            api
              .triggerOverlayTest("music_request", templateIdRef.current, {
                clear: true,
                nowPlaying: true,
              })
              .catch(() => {});
            api.syncMusicLyrics({ clear: true }).catch(() => {});
          }
          return;
        }

        const key = `${info.title.trim()}::${info.artist.trim()}`;
        const serverPosMs = Math.max(0, Number(info.position_ms || 0));
        const durMs = Math.max(0, Number(info.duration_ms || 0));
        const now = Date.now();
        const prevPlaying = globalPlayingRef.current;

        if (key !== globalTrackKeyRef.current) {
          globalTrackKeyRef.current = key;
          globalPlayingRef.current = Boolean(info.playing);
          globalDurationRef.current = durMs;
          globalAnchorPosRef.current = serverPosMs;
          globalAnchorAtRef.current = now;

          const parsed = normalizeGlobalTrack(info.title, info.artist);
          const appName = formatMediaAppName(info.app_id);
          const compact = formatCompactMusicTrack(parsed.title, parsed.artist);

          setGlobalTrack({ title: compact.title, artist: compact.artist, appName });
          setGlobalIsPlaying(Boolean(info.playing));
          setGlobalLyricLines([]);
          setGlobalLyricSynced(false);
          setGlobalPlaybackPositionMs(Math.max(0, serverPosMs + lyricOffsetRef.current));

          api
            .triggerOverlayTest("music_request", templateIdRef.current, {
              title: compact.title,
              artist: compact.artist || appName,
              requester: appName,
              requestFormat: requestFormatRef.current,
              isGlobal: true,
              nowPlaying: true,
            })
            .catch(() => {});

          const syncKey = key;
          globalPendingSyncRef.current = true;
          api
            .syncMusicLyrics({
              title: parsed.title,
              artist: parsed.artist,
              started_at: now - Math.max(0, serverPosMs + lyricOffsetRef.current),
              duration_sec: durMs > 0 ? Math.round(durMs / 1000) : 0,
              position_ms: Math.max(0, serverPosMs + lyricOffsetRef.current),
            })
            .then((res) => {
              if (!active || lyricSourceRef.current !== "global" || globalTrackKeyRef.current !== syncKey) {
                return;
              }
              globalPendingSyncRef.current = false;
              setGlobalLyricLines(Array.isArray(res.lines) ? res.lines : []);
              setGlobalLyricSynced(Boolean(res.synced));
            })
            .catch(() => {
              if (!active || lyricSourceRef.current !== "global" || globalTrackKeyRef.current !== syncKey) {
                return;
              }
              globalPendingSyncRef.current = false;
              setGlobalLyricLines([]);
              setGlobalLyricSynced(false);
            });
          return;
        }

        // Lagu sama: perbarui durasi, status play/pause, & re-anchor bila user melakukan seek (> 1.5s)
        globalDurationRef.current = durMs;
        const estimated = getEstimatedRawPos();
        const drift = Math.abs(serverPosMs - estimated);

        if (prevPlaying !== Boolean(info.playing) || drift > 1500) {
          globalPlayingRef.current = Boolean(info.playing);
          globalAnchorPosRef.current = serverPosMs;
          globalAnchorAtRef.current = now;
          setGlobalIsPlaying(Boolean(info.playing));

          const adjustedPos = Math.max(0, serverPosMs + lyricOffsetRef.current);
          setGlobalPlaybackPositionMs(adjustedPos);

          if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(
              JSON.stringify({
                type: "lyric_time",
                positionMs: adjustedPos,
                playing: Boolean(info.playing),
              })
            );
          }
        }
      } catch {
        // Aman di mode web non-Tauri atau jika SMTC tidak tersedia
      } finally {
        pollInFlight = false;
      }
    };

    void pollSession();
    const pollTimer = setInterval(() => {
      void pollSession();
    }, 700);

    const interpTimer = setInterval(() => {
      if (!active || lyricSourceRef.current !== "global" || !globalTrackKeyRef.current) return;
      if (!globalPlayingRef.current) return;
      const adjustedPos = Math.max(0, Math.round(getEstimatedRawPos()) + lyricOffsetRef.current);
      setGlobalPlaybackPositionMs(adjustedPos);

      tickCount += 1;
      if (
        !globalPendingSyncRef.current &&
        tickCount % 3 === 1 &&
        wsRef.current &&
        wsRef.current.readyState === WebSocket.OPEN
      ) {
        wsRef.current.send(
          JSON.stringify({
            type: "lyric_time",
            positionMs: adjustedPos,
            playing: true,
          })
        );
      }
    }, 200);

    return () => {
      active = false;
      clearInterval(pollTimer);
      clearInterval(interpTimer);
    };
  }, [lyricSource]);

  const broadcastNowPlayingToObs = (track: MusicTrackItem | null) => {
    if (!track) {
      pendingLyricTrackRef.current = null;
      setLyricLines([]);
      setLyricStartedAt(0);
      setLyricSynced(false);
      setPlaybackPositionMs(0);
      if (lyricSourceRef.current === "music_request") {
        api
          .triggerOverlayTest("music_request", templateIdRef.current, {
            clear: true,
            nowPlaying: true,
          })
          .catch(() => {});
        api.syncMusicLyrics({ clear: true }).catch(() => {});
      }
      return;
    }
    const startedAt = Date.now();
    setLyricLines([]);
    setLyricSynced(false);
    setLyricStartedAt(startedAt);
    setPlaybackPositionMs(0);
    // Tandai agar sinkronisasi lirik & overlay dipicu hanya saat mode Request Komentar aktif
    if (lyricSourceRef.current === "music_request") {
      pendingLyricTrackRef.current = track;
      const compact = formatCompactMusicTrack(track.title, track.artist);
      api
        .triggerOverlayTest("music_request", templateIdRef.current, {
          title: compact.title,
          artist: compact.artist || track.artist,
          requester: track.requester,
          videoId: track.videoId,
          requestFormat: requestFormatRef.current,
          nowPlaying: true,
        })
        .catch(() => {});
    }
  };

  const startMaxDurationTimer = () => {
    clearMaxDurationTimer();
    const mins = maxDurationRef.current;
    if (mins > 0) {
      maxDurationTimerRef.current = setTimeout(() => {
        advanceToNextTrack();
      }, mins * 60 * 1000);
    }
  };

  const playTrackNow = (track: MusicTrackItem) => {
    awaitingNewTrackStartRef.current = true;
    setCurrentTrack(track);
    const vid = String(track.videoId || "").trim();
    broadcastNowPlayingToObs(track);

    if (!vid) {
      setIsPlaying(false);
      isPlayingRef.current = false;
      clearMaxDurationTimer();
      return;
    }

    setIsPlaying(true);
    isPlayingRef.current = true;
    startMaxDurationTimer();

    if (playerRef.current && playerReadyRef.current) {
      try {
        playerRef.current.loadVideoById(vid);
        playerRef.current.setVolume(volumeRef.current);
        playerRef.current.playVideo();
      } catch {
        // abaikan
      }
    } else {
      pendingVideoIdRef.current = vid;
    }
  };

  const advanceToNextTrack = (): boolean => {
    clearMaxDurationTimer();
    const currentQueue = queueRef.current;
    if (currentQueue.length > 0) {
      const [nextTrack, ...rest] = currentQueue;
      queueRef.current = rest;
      setQueue(rest);
      playTrackNow(nextTrack);
      return true;
    }

    pendingVideoIdRef.current = null;
    if (playerRef.current && playerReadyRef.current) {
      try {
        playerRef.current.stopVideo();
      } catch {
        // abaikan
      }
    }
    setIsPlaying(false);
    isPlayingRef.current = false;
    setCurrentTrack(null);
    broadcastNowPlayingToObs(null);
    return false;
  };

  const setVolume = (nextVol: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(nextVol)));
    setVolumeState(clamped);
    volumeRef.current = clamped;
    if (playerRef.current && playerReadyRef.current) {
      try {
        playerRef.current.setVolume(clamped);
      } catch {
        // abaikan
      }
    }
  };

  const setMaxDurationMinutes = (nextMin: number) => {
    const sanitized = Number.isFinite(nextMin) ? Math.max(0, Math.min(60, Math.floor(nextMin))) : 0;
    setMaxDurationMinutesState(sanitized);
    maxDurationRef.current = sanitized;
    if (isPlayingRef.current) {
      startMaxDurationTimer();
    }
  };

  // Inisialisasi YouTube IFrame Player API tersembunyi di background aplikasi
  useEffect(() => {
    let disposed = false;

    const createPlayer = () => {
      if (disposed || !playerHostRef.current || !window.YT?.Player || playerRef.current) return;
      playerRef.current = new window.YT.Player(playerHostRef.current, {
        width: 240,
        height: 180,
        playerVars: {
          autoplay: 1,
          controls: 0,
          rel: 0,
          playsinline: 1,
          enablejsapi: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: () => {
            if (disposed) return;
            playerReadyRef.current = true;
            try {
              playerRef.current?.setVolume(volumeRef.current);
              if (pendingVideoIdRef.current) {
                const vid = pendingVideoIdRef.current;
                pendingVideoIdRef.current = null;
                playerRef.current?.loadVideoById(vid);
                playerRef.current?.setVolume(volumeRef.current);
                playerRef.current?.playVideo();
                setIsPlaying(true);
                isPlayingRef.current = true;
              }
            } catch {
              // abaikan
            }
          },
          onStateChange: (ev) => {
            if (disposed || !window.YT?.PlayerState) return;
            if (ev.data === window.YT.PlayerState.PLAYING) {
              setIsPlaying(true);
              isPlayingRef.current = true;
              try {
                playerRef.current?.setVolume(volumeRef.current);
              } catch {
                // abaikan
              }
            } else if (ev.data === window.YT.PlayerState.ENDED) {
              advanceToNextTrack();
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      createPlayer();
    } else {
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevReady?.();
        createPlayer();
      };
      if (!document.getElementById("ditik-yt-iframe-api")) {
        const script = document.createElement("script");
        script.id = "ditik-yt-iframe-api";
        script.src = "https://www.youtube.com/iframe_api";
        script.async = true;
        document.head.appendChild(script);
      }
    }

    return () => {
      disposed = true;
      clearMaxDurationTimer();
      playerReadyRef.current = false;
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // abaikan
        }
        playerRef.current = null;
      }
    };
  }, []);

  const enqueueOrPlay = (rawTrack: Omit<MusicTrackItem, "id">): "playing" | "queued" => {
    const item: MusicTrackItem = { ...rawTrack, id: makeTrackId() };
    if (isPlayingRef.current) {
      const nextQ = [...queueRef.current, item];
      queueRef.current = nextQ;
      setQueue(nextQ);
      return "queued";
    }
    playTrackNow(item);
    return "playing";
  };

  const skipTrack = (): boolean => {
    return advanceToNextTrack();
  };

  const removeFromQueue = (id: string) => {
    const nextQ = queueRef.current.filter((item) => item.id !== id);
    queueRef.current = nextQ;
    setQueue(nextQ);
  };

  const stopTrack = () => {
    clearMaxDurationTimer();
    pendingVideoIdRef.current = null;
    if (playerRef.current && playerReadyRef.current) {
      try {
        playerRef.current.stopVideo();
      } catch {
        // abaikan
      }
    }
    setIsPlaying(false);
    isPlayingRef.current = false;
    setCurrentTrack(null);
    broadcastNowPlayingToObs(null);
  };

  const persistConfig = async (
    nextEnabled: boolean = enabled,
    nextTemplate: string = templateId,
    nextVol: number = volume,
    nextCommands: string = commands,
    nextMaxMin: number = maxDurationMinutes,
    nextFormat: MusicRequestFormat = requestFormat,
    nextSource: MusicLyricSource = lyricSourceRef.current
  ) => {
    try {
      window.localStorage.setItem(SOURCE_STORAGE_KEY, nextSource);
    } catch {
      // abaikan
    }
    try {
      await api.saveOverlayConfig("music_request", nextTemplate, {
        enabled: nextEnabled,
        volume: nextVol,
        commands: nextCommands.trim() || "!play",
        maxDurationMinutes: nextMaxMin,
        requestFormat: nextFormat,
        source: nextSource,
      });
    } catch {
      // Abaikan jika offline saat preview
    }
  };

  const toggleEnabled = async (next: boolean) => {
    setEnabled(next);
    enabledRef.current = next;

    // Jika dinonaktifkan: otomatis putus lagu, hapus semua antrean, dan bersihkan overlay OBS
    if (!next) {
      queueRef.current = [];
      setQueue([]);
      stopTrack();
    }

    await persistConfig(next, templateId, volume, commands, maxDurationMinutes, requestFormat);
  };

  // Muat config tersimpan & dengarkan event music_request secara real-time di background
  useEffect(() => {
    api
      .getOverlayConfigs()
      .then((res) => {
        const cfg = res.configs?.music_request;
        if (cfg) {
          setTemplateId(cfg.template_id || "template-1");
          if (typeof cfg.settings?.enabled === "boolean") {
            setEnabled(cfg.settings.enabled);
            enabledRef.current = cfg.settings.enabled;
          }
          if (typeof cfg.settings?.volume === "number") setVolume(cfg.settings.volume);
          if (typeof cfg.settings?.commands === "string" && cfg.settings.commands.trim()) {
            setCommands(cfg.settings.commands);
          }
          if (typeof cfg.settings?.maxDurationMinutes === "number") {
            setMaxDurationMinutes(cfg.settings.maxDurationMinutes);
          }
          if (
            cfg.settings?.requestFormat === "title_artist" ||
            cfg.settings?.requestFormat === "artist_title"
          ) {
            setRequestFormat(cfg.settings.requestFormat);
          }
        }
        const lyricCfg = res.configs?.music_lyric;
        if (lyricCfg && typeof lyricCfg.settings?.offsetMs === "number") {
          setLyricOffsetMs(lyricCfg.settings.offsetMs);
        }

        // Jika localStorage belum pernah diset, ikuti source tersimpan dari config VPS
        let hasStoredSource = false;
        try {
          const s = window.localStorage.getItem(SOURCE_STORAGE_KEY);
          hasStoredSource = s === "global" || s === "music_request";
        } catch {
          hasStoredSource = false;
        }
        if (!hasStoredSource) {
          const serverSource = cfg?.settings?.source ?? lyricCfg?.settings?.source;
          if (serverSource === "global" || serverSource === "music_request") {
            lyricSourceRef.current = serverSource;
            setLyricSourceState(serverSource);
            try {
              window.localStorage.setItem(SOURCE_STORAGE_KEY, serverSource);
            } catch {
              // abaikan
            }
          }
        }

        // Pastikan konsistensi: jika Music Request masih aktif, paksa sumber tetap Request Komentar
        if (enabledRef.current && lyricSourceRef.current === "global") {
          lyricSourceRef.current = "music_request";
          setLyricSourceState("music_request");
          try {
            window.localStorage.setItem(SOURCE_STORAGE_KEY, "music_request");
          } catch {
            // abaikan
          }
        }
      })
      .catch(() => {});

    if (!user.overlay_token) return;

    let active = true;
    let ws: WebSocket | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;

    const connectWs = () => {
      if (!active) return;
      const wsBase = VPS_DOMAIN.replace(/^https:/, "wss:").replace(/^http:/, "ws:");
      ws = new WebSocket(`${wsBase}/ws?token=${encodeURIComponent(user.overlay_token)}`);
      wsRef.current = ws;

      ws.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data);
          // Saat sesi LIVE diputus atau dihubungkan ulang -> bersihkan antrean & hentikan lagu lama
          if (msg.type === "live_status") {
            queueRef.current = [];
            setQueue([]);
            stopTrack();
            return;
          }
          if (msg.type === "music_request" && msg.payload) {
            // Abaikan echo internal yang dikirim desktop untuk update overlay OBS
            if (msg.payload.nowPlaying || msg.payload.clear) return;
            if (!enabledRef.current || lyricSourceRef.current !== "music_request") return;

            const p = msg.payload;
            enqueueOrPlay({
              title: String(p.title || "Judul Lagu"),
              artist: String(p.artist || "Unknown Artist"),
              requester: String(p.requester || "Penonton"),
              videoId: typeof p.videoId === "string" ? p.videoId : undefined,
            });
          }
        } catch {
          // abaikan
        }
      };

      ws.onclose = () => {
        if (wsRef.current === ws) wsRef.current = null;
        if (active) retryTimer = setTimeout(connectWs, 3000);
      };
    };

    connectWs();
    return () => {
      active = false;
      if (retryTimer) clearTimeout(retryTimer);
      if (ws) ws.close();
      wsRef.current = null;
    };
  }, [user.overlay_token]);

  return (
    <MusicPlayerContext.Provider
      value={{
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
        lyricLines,
        lyricStartedAt,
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
        enqueueOrPlay,
        skipTrack,
        removeFromQueue,
        stopTrack,
        persistConfig,
      }}
    >
      {children}
      {/* YouTube IFrame Player tersembunyi di background (tetap berjalan saat pindah menu & ganti template) */}
      <div
        aria-hidden="true"
        className="fixed -left-[9999px] -top-[9999px] w-[240px] h-[180px] opacity-0 pointer-events-none overflow-hidden"
      >
        <div ref={playerHostRef} />
      </div>
    </MusicPlayerContext.Provider>
  );
};

export function useMusicPlayer(): MusicPlayerContextValue {
  const ctx = useContext(MusicPlayerContext);
  if (!ctx) throw new Error("useMusicPlayer harus digunakan di dalam MusicPlayerProvider");
  return ctx;
}
