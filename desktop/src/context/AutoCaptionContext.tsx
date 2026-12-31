import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { openUrl } from "@tauri-apps/plugin-opener";
import { api, OVERLAY_BASE, VPS_DOMAIN } from "../services/api";
import type { AuthUser } from "../types";

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: {
    resultIndex: number;
    results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
  }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
}

interface AutoCaptionContextValue {
  templateId: string;
  setTemplateId: (id: string) => void;
  language: string;
  setLanguage: (lang: string) => void;
  devices: MediaDeviceInfo[];
  selectedDeviceId: string;
  setSelectedDeviceId: (id: string) => void;
  listening: boolean;
  companionActive: boolean;
  micBrowserOpen: boolean;
  webviewBlocked: boolean;
  audioLevel: number;
  liveCaption: string;
  isFinal: boolean;
  startListening: () => Promise<void>;
  stopListening: () => void;
  openBrowserMicCapture: () => Promise<void>;
  closeBrowserMicCapture: () => void;
  sendTestCaption: () => Promise<void>;
}

const AutoCaptionContext = createContext<AutoCaptionContextValue | null>(null);

export const AutoCaptionProvider: React.FC<{
  user: AuthUser;
  onToast: (type: "success" | "error" | "info", text: string) => void;
  children: React.ReactNode;
}> = ({ user, onToast, children }) => {
  const [templateId, setTemplateId] = useState("template-1");
  const [language, setLanguage] = useState("id-ID");
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState("");
  const [listening, setListening] = useState(false);
  const [companionActive, setCompanionActive] = useState(false);
  const [micBrowserOpen, setMicBrowserOpen] = useState(false);
  const [webviewBlocked, setWebviewBlocked] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [liveCaption, setLiveCaption] = useState("");
  const [isFinal, setIsFinal] = useState(true);

  const wsRef = useRef<WebSocket | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const shouldRestartRef = useRef(false);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastPushRef = useRef<number>(0);
  const previewClearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showPreviewWords = (rawText: string, finalFlag: boolean, holdMs?: number) => {
    const words = String(rawText || "").trim().split(/\s+/).filter(Boolean).slice(-5);
    if (words.length === 0) return;
    setLiveCaption(words.join(" "));
    setIsFinal(finalFlag);

    if (previewClearTimerRef.current) clearTimeout(previewClearTimerRef.current);
    const delay = holdMs ?? (finalFlag ? 850 : 650);
    previewClearTimerRef.current = setTimeout(() => {
      setLiveCaption("");
    }, delay);
  };

  const loadAudioInputs = async () => {
    try {
      const list = await navigator.mediaDevices.enumerateDevices();
      const inputs = list.filter((d) => d.kind === "audioinput");
      setDevices(inputs);
      if (inputs.length > 0 && !selectedDeviceId) {
        setSelectedDeviceId(inputs[0].deviceId);
      }
    } catch {
      // izin mic belum diberikan
    }
  };

  // Sinkronkan config & dengarkan caption real-time dari WebSocket (termasuk dari Chrome/Edge companion)
  useEffect(() => {
    loadAudioInputs();
    api
      .getOverlayConfigs()
      .then((res) => {
        const cfg = res.configs?.auto_caption;
        if (cfg) {
          setTemplateId(cfg.template_id || "template-1");
          if (typeof cfg.settings?.language === "string") setLanguage(cfg.settings.language);
        }
      })
      .catch(() => {});

    let active = true;
    let ws: WebSocket | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;

    const connectWs = () => {
      if (!active || !user.overlay_token) return;
      const wsBase = VPS_DOMAIN.replace(/^https:/, "wss:").replace(/^http:/, "ws:");
      ws = new WebSocket(`${wsBase}/ws?token=${encodeURIComponent(user.overlay_token)}`);
      wsRef.current = ws;
      ws.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data);
          if (msg.type === "auto_caption" && msg.payload?.text) {
            showPreviewWords(String(msg.payload.text), Boolean(msg.payload.isFinal));
            setCompanionActive(true);
            setMicBrowserOpen(true);
          } else if (msg.type === "caption_status") {
            const activeFlag = Boolean(msg.payload?.active);
            setCompanionActive(activeFlag);
            setMicBrowserOpen(activeFlag);
            if (!activeFlag) {
              if (previewClearTimerRef.current) clearTimeout(previewClearTimerRef.current);
              setLiveCaption("");
            }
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
      stopListening();
    };
  }, [user.overlay_token]);

  const broadcastCaption = (text: string, finalFlag: boolean) => {
    const now = Date.now();
    if (!finalFlag && now - lastPushRef.current < 160) return;
    lastPushRef.current = now;
    api.pushCaption(text, finalFlag).catch(() => {});
  };

  const startAudioMeter = async () => {
    const constraints: MediaStreamConstraints = {
      audio: {
        deviceId: selectedDeviceId ? { exact: selectedDeviceId } : undefined,
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: true,
      },
    };
    const stream = await navigator.mediaDevices.getUserMedia(constraints);
    streamRef.current = stream;
    await loadAudioInputs();

    const ctx = new (window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    audioCtxRef.current = ctx;
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);

    const buffer = new Uint8Array(analyser.frequencyBinCount);
    const tick = () => {
      analyser.getByteFrequencyData(buffer);
      let sum = 0;
      for (let i = 0; i < buffer.length; i++) sum += buffer[i];
      setAudioLevel(Math.min(100, Math.round((sum / buffer.length / 85) * 100)));
      rafRef.current = requestAnimationFrame(tick);
    };
    tick();
  };

  const stopListening = () => {
    shouldRestartRef.current = false;
    setListening(false);
    setAudioLevel(0);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  };

  const openBrowserMicCapture = async () => {
    const url = `${OVERLAY_BASE}/caption-mic.html?token=${encodeURIComponent(
      user.overlay_token
    )}&lang=${encodeURIComponent(language)}`;
    setMicBrowserOpen(true);
    try {
      await openUrl(url);
      onToast(
        "success",
        "Mic Capture dibuka di Chrome/Edge! Klik 'Mulai Tangkap Suara' di sana — aman pindah menu di DiTik."
      );
    } catch {
      window.open(url, "_blank");
    }
  };

  const closeBrowserMicCapture = () => {
    setMicBrowserOpen(false);
    setCompanionActive(false);
    if (previewClearTimerRef.current) clearTimeout(previewClearTimerRef.current);
    setLiveCaption("");
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "caption_status", active: false }));
    }
    onToast("info", "Mic Capture dihentikan.");
  };

  const startListening = async () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike })
        .webkitSpeechRecognition;

    if (!SpeechRec) {
      setWebviewBlocked(true);
      onToast("info", "Membuka Mic Capture di Chrome/Edge untuk hasil terbaik...");
      await openBrowserMicCapture();
      return;
    }

    try {
      await startAudioMeter();
    } catch {
      onToast("error", "Izin mikrofon ditolak atau perangkat audio tidak tersedia.");
      return;
    }

    const rec = new SpeechRec();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = language;
    rec.maxAlternatives = 1;

    rec.onresult = (event) => {
      let interim = "";
      let finalChunk = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const transcript = res[0]?.transcript || "";
        if (res.isFinal) finalChunk += transcript;
        else interim += transcript;
      }
      const display = (finalChunk || interim).trim();
      if (display) {
        showPreviewWords(display, Boolean(finalChunk));
        broadcastCaption(display, Boolean(finalChunk));
      }
    };

    rec.onerror = (ev) => {
      if (ev.error === "not-allowed") {
        stopListening();
        onToast("error", "Akses mikrofon tidak diizinkan.");
      } else if (ev.error === "network" || ev.error === "service-not-allowed") {
        // Hentikan loop agar TIDAK spam toast di Windows WebView2!
        stopListening();
        setWebviewBlocked(true);
        onToast(
          "info",
          "WebView2 Windows membatasi Speech API. Gunakan tombol 'Buka Mic Capture (Chrome/Edge)' di bawah — gratis & zero delay!"
        );
      }
    };

    rec.onend = () => {
      if (shouldRestartRef.current) {
        try {
          rec.start();
        } catch {
          setTimeout(() => {
            if (shouldRestartRef.current) {
              try {
                rec.start();
              } catch {}
            }
          }, 150);
        }
      }
    };

    recognitionRef.current = rec;
    shouldRestartRef.current = true;
    setWebviewBlocked(false);
    setListening(true);
    setLiveCaption("Mendengarkan suara masuk...");
    rec.start();
  };

  const sendTestCaption = async () => {
    const sample = "Halo semuanya ini tes caption 3D!";
    showPreviewWords(sample, true, 1600);
    try {
      await api.pushCaption(sample, true);
      onToast("success", "Teks demo Auto Caption dikirim ke OBS!");
    } catch {
      onToast("info", "Teks demo ditampilkan pada preview.");
    }
  };

  return (
    <AutoCaptionContext.Provider
      value={{
        templateId,
        setTemplateId,
        language,
        setLanguage,
        devices,
        selectedDeviceId,
        setSelectedDeviceId,
        listening,
        companionActive,
        micBrowserOpen,
        webviewBlocked,
        audioLevel,
        liveCaption,
        isFinal,
        startListening,
        stopListening,
        openBrowserMicCapture,
        closeBrowserMicCapture,
        sendTestCaption,
      }}
    >
      {children}
    </AutoCaptionContext.Provider>
  );
};

export function useAutoCaption(): AutoCaptionContextValue {
  const ctx = useContext(AutoCaptionContext);
  if (!ctx) throw new Error("useAutoCaption harus digunakan di dalam AutoCaptionProvider");
  return ctx;
}
