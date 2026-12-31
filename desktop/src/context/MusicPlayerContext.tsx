import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { api, VPS_DOMAIN } from "../services/api";
import type { AuthUser } from "../types";

export type MusicRequestFormat = "title_artist" | "artist_title";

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
    nextFormat?: MusicRequestFormat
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

  const wsRef = useRef<WebSocket | null>(null);
  const lyricOffsetRef = useRef<number>(0);
  const awaitingNewTrackStartRef = useRef<boolean>(false);
  const pendingLyricTrackRef = useRef<MusicTrackItem | null>(null);
  const playerHostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerLike | null>(null);
  const playerReadyRef = useRef(false);
  const pendingVideoIdRef = useRef<string | null>(null);

  const volumeRef = useRef(75);
  const enabledRef = useRef(false);
  const templateIdRef = useRef("template-1");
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
              setLyricLines(Array.isArray(res.lines) ? res.lines : []);
              setLyricSynced(Boolean(res.synced));
            })
            .catch(() => {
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

  const broadcastNowPlayingToObs = (track: MusicTrackItem | null) => {
    if (!track) {
      pendingLyricTrackRef.current = null;
      setLyricLines([]);
      setLyricStartedAt(0);
      setLyricSynced(false);
      setPlaybackPositionMs(0);
      api
        .triggerOverlayTest("music_request", templateIdRef.current, {
          clear: true,
          nowPlaying: true,
        })
        .catch(() => {});
      api.syncMusicLyrics({ clear: true }).catch(() => {});
      return;
    }
    const startedAt = Date.now();
    setLyricLines([]);
    setLyricSynced(false);
    setLyricStartedAt(startedAt);
    setPlaybackPositionMs(0);
    // Tandai agar sinkronisasi lirik dipicu tepat saat YouTube mulai memutar & durasi video terbaca
    pendingLyricTrackRef.current = track;
    api
      .triggerOverlayTest("music_request", templateIdRef.current, {
        title: track.title,
        artist: track.artist,
        requester: track.requester,
        videoId: track.videoId,
        nowPlaying: true,
      })
      .catch(() => {});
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
    nextFormat: MusicRequestFormat = requestFormat
  ) => {
    try {
      await api.saveOverlayConfig("music_request", nextTemplate, {
        enabled: nextEnabled,
        volume: nextVol,
        commands: nextCommands.trim() || "!play",
        maxDurationMinutes: nextMaxMin,
        requestFormat: nextFormat,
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
            if (!enabledRef.current) return;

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
