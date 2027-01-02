import React, { useEffect, useMemo, useState } from "react";
import { Copy, Play, Save, Sparkles, Check } from "lucide-react";
import { api, buildOverlayUrl } from "../../services/api";
import type { AuthUser } from "../../types";
import { RUNNING_TEXT_TEMPLATES } from "../../utils/overlayRegistry";

interface RunningTextPageProps {
  user: AuthUser;
  onToast: (type: "success" | "error" | "info", text: string) => void;
}

export const RunningTextPage: React.FC<RunningTextPageProps> = ({ user, onToast }) => {
  const [templateId, setTemplateId] = useState("template-1");
  const [text, setText] = useState(
    "Selamat datang di LIVE DiTik, Jangan lupa tap layar & follow, Terima kasih untuk semua supporter!"
  );
  const [speed, setSpeed] = useState(16);
  const [intervalMs, setIntervalMs] = useState(3200);
  const [fadeIdx, setFadeIdx] = useState(0);
  const [cinemaActiveIdx, setCinemaActiveIdx] = useState<number | null>(0);
  const [cinemaExitIdx, setCinemaExitIdx] = useState<number | null>(null);
  const [flipActiveIdx, setFlipActiveIdx] = useState<number | null>(0);
  const [flipExitIdx, setFlipExitIdx] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  const fadeItems = useMemo(() => {
    const arr = text
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return arr.length > 0 ? arr : ["Masukkan teks dipisah koma (,)"];
  }, [text]);

  useEffect(() => {
    api
      .getOverlayConfigs()
      .then((res) => {
        const cfg = res.configs?.running_text;
        if (cfg) {
          setTemplateId(cfg.template_id || "template-1");
          if (typeof cfg.settings?.text === "string") setText(cfg.settings.text);
          if (typeof cfg.settings?.speed === "number") setSpeed(cfg.settings.speed);
          if (typeof cfg.settings?.intervalMs === "number") setIntervalMs(cfg.settings.intervalMs);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (templateId !== "template-2" && templateId !== "template-5" && templateId !== "template-7") return;
    setFadeIdx(0);
    const id = setInterval(() => {
      setFadeIdx((prev) => (prev + 1) % fadeItems.length);
    }, Math.max(1500, intervalMs));
    return () => clearInterval(id);
  }, [templateId, fadeItems, intervalMs]);

  useEffect(() => {
    if (templateId !== "template-3") return;
    let current = 0;
    let enterTimer: ReturnType<typeof setTimeout> | null = null;
    let clearExitTimer: ReturnType<typeof setTimeout> | null = null;

    setCinemaExitIdx(null);
    setCinemaActiveIdx(null);
    const bootTimer = setTimeout(() => {
      setCinemaActiveIdx(0);
    }, 40);

    if (fadeItems.length <= 1) {
      return () => clearTimeout(bootTimer);
    }

    const cycleId = setInterval(() => {
      const prevIdx = current;
      const nextIdx = (current + 1) % fadeItems.length;
      current = nextIdx;

      setCinemaActiveIdx(null);
      setCinemaExitIdx(prevIdx);

      enterTimer = setTimeout(() => {
        setCinemaActiveIdx(nextIdx);
      }, 450);

      clearExitTimer = setTimeout(() => {
        setCinemaExitIdx((ex) => (ex === prevIdx ? null : ex));
      }, 1200);
    }, Math.max(1500, intervalMs));

    return () => {
      clearTimeout(bootTimer);
      clearInterval(cycleId);
      if (enterTimer) clearTimeout(enterTimer);
      if (clearExitTimer) clearTimeout(clearExitTimer);
    };
  }, [templateId, fadeItems, intervalMs]);

  useEffect(() => {
    if (templateId !== "template-4") return;
    let current = 0;
    let enterTimer: ReturnType<typeof setTimeout> | null = null;
    let clearExitTimer: ReturnType<typeof setTimeout> | null = null;

    setFlipExitIdx(null);
    setFlipActiveIdx(0);

    if (fadeItems.length <= 1) return;

    const cycleId = setInterval(() => {
      const prevIdx = current;
      const nextIdx = (current + 1) % fadeItems.length;
      current = nextIdx;

      setFlipActiveIdx(null);
      setFlipExitIdx(prevIdx);

      enterTimer = setTimeout(() => {
        setFlipActiveIdx(nextIdx);
      }, 350);

      clearExitTimer = setTimeout(() => {
        setFlipExitIdx((ex) => (ex === prevIdx ? null : ex));
      }, 950);
    }, Math.max(1500, intervalMs));

    return () => {
      clearInterval(cycleId);
      if (enterTimer) clearTimeout(enterTimer);
      if (clearExitTimer) clearTimeout(clearExitTimer);
    };
  }, [templateId, fadeItems, intervalMs]);

  const overlayUrl = buildOverlayUrl("running_text", templateId, user.overlay_token);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.saveOverlayConfig("running_text", templateId, {
        text,
        speed,
        intervalMs,
      });
      onToast("success", "Pengaturan Running Text disimpan & disinkronkan.");
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Gagal menyimpan.");
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    try {
      await api.triggerOverlayTest("running_text", templateId, { text, speed, intervalMs });
      onToast("success", "Preview Running Text dikirim ke overlay!");
    } catch {
      onToast("info", "Running Text aktif di preview.");
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(overlayUrl);
    setCopied(true);
    onToast("success", "Link Running Text bertoken disalin!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">Running Text</h1>
        <p className="text-xs text-slate-400 mt-1">
          Pilih mode teks berjalan (marquee) atau fade bergantian otomatis berdasarkan pemisah koma (,).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Kiri */}
        <div className="lg:col-span-5 space-y-3.5">
          <div className="p-3.5 rounded-2xl bg-[#0c1220] border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Pilih Template
              </div>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-cyan-300">
                {RUNNING_TEXT_TEMPLATES.length} Template
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[210px] overflow-y-auto pr-1">
              {RUNNING_TEXT_TEMPLATES.map((tpl) => {
                const active = templateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    onClick={() => setTemplateId(tpl.id)}
                    className={`w-full text-left p-2.5 rounded-xl border transition ${
                      active
                        ? "bg-gradient-to-r from-cyan-500/15 to-purple-500/15 border-cyan-400/60"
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
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Isi Teks {templateId !== "template-1" && "(pisahkan dengan tanda koma ,)"}
              </label>
              <textarea
                rows={3}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Kalimat 1, Kalimat 2, Kalimat 3"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            {templateId === "template-1" || templateId === "template-6" ? (
              <div>
                <label className="flex justify-between text-xs font-semibold text-slate-300 mb-1">
                  <span>Kecepatan Jalan (detik/putaran)</span>
                  <span className={templateId === "template-6" ? "text-rose-300" : "text-cyan-300"}>
                    {speed}s
                  </span>
                </label>
                <input
                  type="range"
                  min={6}
                  max={35}
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                  className={templateId === "template-6" ? "w-full accent-rose-400" : "w-full accent-cyan-400"}
                />
              </div>
            ) : (
              <div>
                <label className="flex justify-between text-xs font-semibold text-slate-300 mb-1">
                  <span>
                    {templateId === "template-3"
                      ? "Durasi Pergantian 3D Reveal"
                      : templateId === "template-4"
                        ? "Durasi Pergantian 3D Flip"
                        : templateId === "template-5"
                          ? "Durasi Pergantian 3D Flip Headline"
                          : templateId === "template-7"
                            ? "Durasi Pergantian Kinetic Stack"
                            : "Durasi Pergantian Fade"}
                  </span>
                  <span
                    className={
                      templateId === "template-3"
                        ? "text-amber-300"
                        : templateId === "template-4"
                          ? "text-lime-300"
                          : templateId === "template-5"
                            ? "text-red-400"
                            : templateId === "template-7"
                              ? "text-orange-400"
                              : "text-purple-300"
                    }
                  >
                    {(intervalMs / 1000).toFixed(1)}s
                  </span>
                </label>
                <input
                  type="range"
                  min={1500}
                  max={8000}
                  step={500}
                  value={intervalMs}
                  onChange={(e) => setIntervalMs(Number(e.target.value))}
                  className={
                    templateId === "template-3"
                      ? "w-full accent-amber-400"
                      : templateId === "template-4"
                        ? "w-full accent-lime-400"
                        : templateId === "template-5"
                          ? "w-full accent-red-500"
                          : templateId === "template-7"
                            ? "w-full accent-orange-500"
                            : "w-full accent-purple-400"
                  }
                />
              </div>
            )}

            <div className="flex gap-2 pt-0.5">
              <button
                onClick={handleTest}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 text-white text-xs font-bold"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Tes</span>
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? "Menyimpan..." : "Simpan"}</span>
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

        {/* Kanan: Preview */}
        <div className="lg:col-span-7 lg:sticky lg:top-0">
          <div className="min-h-[410px] rounded-2xl border border-slate-800 bg-[radial-gradient(circle_at_top_right,#1e293b_0%,#070b14_70%)] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 bg-slate-950/60">
              <span className="text-xs font-semibold text-slate-300">
                Live Preview Running Text ({templateId})
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300">
                {templateId === "template-1"
                  ? "Marquee"
                  : templateId === "template-6"
                    ? "Wave Marquee"
                    : `${fadeItems.length} Item Koma`}
              </span>
            </div>

            <div className="flex-1 p-6 flex items-center justify-center overflow-hidden">
              {templateId === "template-1" ? (
                <div className="w-full overflow-hidden rounded-2xl bg-slate-900/85 border border-cyan-400/40 py-3.5 shadow-xl">
                  <div
                    className="flex w-max gap-16 text-lg font-bold text-white"
                    style={{ animation: `marqueeRun ${speed}s linear infinite` }}
                  >
                    <span className="whitespace-nowrap pl-6">{text}</span>
                    <span className="whitespace-nowrap">{text}</span>
                  </div>
                </div>
              ) : templateId === "template-3" ? (
                <div className="w-full h-full flex items-center justify-center overflow-hidden">
                  <style>{`
                    .rt-preview-cinema-stage {
                      perspective: 1200px;
                      width: 100%;
                      height: 120px;
                      display: flex;
                      align-items: center;
                      justify-content: center;
                      position: relative;
                      transform-style: preserve-3d;
                      font-family: 'Montserrat', 'Inter', sans-serif;
                    }
                    .rt-preview-cinema-line {
                      position: absolute;
                      display: flex;
                      flex-wrap: nowrap;
                      justify-content: center;
                      align-items: center;
                      white-space: nowrap;
                      transform-style: preserve-3d;
                      pointer-events: none;
                    }
                    .rt-preview-cinema-char {
                      display: inline-block;
                      font-size: 22px;
                      font-weight: 900;
                      letter-spacing: 2px;
                      text-transform: uppercase;
                      color: #FFFFFF;
                      opacity: 0;
                      transform-style: preserve-3d;
                      transform: translateZ(-260px) rotateY(45deg) rotateX(15deg) translateY(15px);
                      filter: blur(12px);
                      transition:
                        transform 0.75s cubic-bezier(0.16, 1, 0.3, 1),
                        opacity 0.55s ease,
                        filter 0.65s ease;
                      text-shadow:
                        0 1px 0 #e5e7eb,
                        0 2px 0 #9ca3af,
                        0 3px 0 #6b7280,
                        0 4px 0 #374151,
                        0 5px 0 #111827,
                        0 10px 22px rgba(0, 0, 0, 0.95),
                        0 0 18px rgba(255, 255, 255, 0.35);
                    }
                    .rt-preview-cinema-line.gold .rt-preview-cinema-char {
                      color: #FDE047;
                      text-shadow:
                        0 1px 0 #eab308,
                        0 2px 0 #ca8a04,
                        0 3px 0 #a16207,
                        0 4px 0 #713f12,
                        0 5px 0 #422006,
                        0 10px 22px rgba(0, 0, 0, 0.95),
                        0 0 22px rgba(250, 204, 21, 0.65);
                    }
                    .rt-preview-cinema-char.space {
                      width: 10px;
                    }
                    .rt-preview-cinema-line.active .rt-preview-cinema-char {
                      opacity: 1;
                      transform: translateZ(0px) rotateY(0deg) rotateX(0deg) translateY(0);
                      filter: blur(0px);
                    }
                    .rt-preview-cinema-line.exit .rt-preview-cinema-char {
                      opacity: 0;
                      transform: translateZ(200px) rotateY(-35deg) scale(1.15);
                      filter: blur(10px);
                      transition:
                        transform 0.6s cubic-bezier(0.7, 0, 0.84, 0),
                        opacity 0.45s ease,
                        filter 0.5s ease;
                    }
                    @keyframes rtPreviewCinemaDrift {
                      0%, 100% { transform: rotateY(-3deg) rotateX(2deg) scale(1); }
                      50% { transform: rotateY(3deg) rotateX(-1deg) scale(1.03); }
                    }
                    .rt-preview-cinema-line.active {
                      animation: rtPreviewCinemaDrift 4.5s ease-in-out infinite;
                    }
                  `}</style>
                  <div className="rt-preview-cinema-stage">
                    {fadeItems.map((line, lineIdx) => {
                      const isActive = cinemaActiveIdx === lineIdx;
                      const isExit = cinemaExitIdx === lineIdx;
                      return (
                        <div
                          key={`${lineIdx}-${line}`}
                          className={`rt-preview-cinema-line${lineIdx % 2 === 1 ? " gold" : ""}${
                            isActive ? " active" : ""
                          }${isExit ? " exit" : ""}`}
                        >
                          {Array.from(line).map((letter, charIdx) => (
                            <span
                              key={charIdx}
                              className={
                                letter === " "
                                  ? "rt-preview-cinema-char space"
                                  : "rt-preview-cinema-char"
                              }
                              style={{ transitionDelay: `${charIdx * 32}ms` }}
                            >
                              {letter === " " ? "\u00A0" : letter}
                            </span>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : templateId === "template-4" ? (
                <div className="w-full h-full flex items-center justify-center overflow-hidden">
                  <style>{`
                    .rt-preview-flip-stage {
                      perspective: 1100px;
                      width: 100%;
                      height: 120px;
                      display: flex;
                      align-items: center;
                      justify-content: center;
                      position: relative;
                      transform-style: preserve-3d;
                      font-family: 'Montserrat', 'Inter', sans-serif;
                    }
                    .rt-preview-flip-line {
                      position: absolute;
                      width: 100%;
                      text-align: center;
                      font-size: 22px;
                      font-weight: 900;
                      letter-spacing: 1.5px;
                      text-transform: uppercase;
                      color: #FFFFFF;
                      white-space: nowrap;
                      opacity: 0;
                      transform-origin: center center -35px;
                      transform: rotateX(-85deg) translateY(20px);
                      filter: blur(8px);
                      pointer-events: none;
                      transition:
                        transform 0.8s cubic-bezier(0.16, 1, 0.3, 1),
                        opacity 0.6s ease,
                        filter 0.6s ease;
                      text-shadow:
                        0 1px 0 #e5e7eb,
                        0 2px 0 #9ca3af,
                        0 3px 0 #6b7280,
                        0 4px 0 #374151,
                        0 5px 0 #111827,
                        0 10px 22px rgba(0, 0, 0, 0.95),
                        0 0 18px rgba(127, 58, 237, 0.55);
                    }
                    .rt-preview-flip-line.accent {
                      color: #C6FF34;
                      text-shadow:
                        0 1px 0 #a3e635,
                        0 2px 0 #84cc16,
                        0 3px 0 #4d7c0f,
                        0 4px 0 #365314,
                        0 5px 0 #1a2e05,
                        0 10px 22px rgba(0, 0, 0, 0.95),
                        0 0 22px rgba(198, 255, 52, 0.65);
                    }
                    .rt-preview-flip-line.active {
                      opacity: 1;
                      transform: rotateX(0deg) translateY(0);
                      filter: blur(0px);
                    }
                    .rt-preview-flip-line.exit {
                      opacity: 0;
                      transform: rotateX(85deg) translateY(-20px);
                      filter: blur(8px);
                    }
                  `}</style>
                  <div className="rt-preview-flip-stage">
                    {fadeItems.map((line, lineIdx) => {
                      const isActive = flipActiveIdx === lineIdx;
                      const isExit = flipExitIdx === lineIdx;
                      return (
                        <div
                          key={`${lineIdx}-${line}`}
                          className={`rt-preview-flip-line${lineIdx % 2 === 1 ? " accent" : ""}${
                            isActive ? " active" : ""
                          }${isExit ? " exit" : ""}`}
                        >
                          {line}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : templateId === "template-5" ? (
                <div className="w-full h-full flex items-center justify-center overflow-hidden">
                  <style>{`
                    .rt-preview-headline-wrap {
                      --rt-scale: 0.82;
                      width: 100%;
                      display: flex;
                      flex-direction: column;
                      align-items: center;
                      text-align: center;
                      padding: 8px 12px;
                      background: transparent;
                      perspective: 900px;
                      font-family: 'Montserrat', 'Inter', sans-serif;
                    }
                    .rt-preview-headline-title {
                      font-size: calc(34px * var(--rt-scale));
                      font-weight: 900;
                      text-transform: uppercase;
                      letter-spacing: 0.05em;
                      color: #ffffff;
                      line-height: 1.12;
                      max-width: 100%;
                      transform-origin: center center -24px;
                      text-shadow: 0 3px 16px rgba(0, 0, 0, 0.78), 0 1px 3px rgba(0, 0, 0, 0.9);
                      animation: rtPreviewFlipHeadlineIn 0.72s cubic-bezier(0.16, 1, 0.3, 1) both;
                    }
                    @keyframes rtPreviewFlipHeadlineIn {
                      0% {
                        opacity: 0;
                        transform: rotateX(-85deg) translateY(14px);
                        filter: blur(5px);
                      }
                      100% {
                        opacity: 1;
                        transform: rotateX(0deg) translateY(0);
                        filter: blur(0);
                      }
                    }
                  `}</style>
                  <div className="rt-preview-headline-wrap">
                    <div
                      key={`${fadeIdx}-${fadeItems[fadeIdx % fadeItems.length]}`}
                      className="rt-preview-headline-title"
                    >
                      {fadeItems[fadeIdx % fadeItems.length]}
                    </div>
                    <div
                      style={{
                        marginTop: "6px",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "10px",
                        maxWidth: "100%",
                        fontSize: "calc(11.5px * var(--rt-scale))",
                        letterSpacing: "0.24em",
                        textTransform: "uppercase",
                        color: "#ef4444",
                        fontWeight: 700,
                        textShadow: "0 2px 10px rgba(0, 0, 0, 0.85)",
                      }}
                    >
                      <span>NEXT</span>
                      <span
                        style={{
                          width: "20px",
                          height: "1.5px",
                          background: "#ef4444",
                          flexShrink: 0,
                        }}
                      />
                      <span
                        style={{
                          color: "#cbd5e1",
                          fontWeight: 500,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {fadeItems[(fadeIdx + 1) % fadeItems.length]}
                      </span>
                    </div>
                  </div>
                </div>
              ) : templateId === "template-6" ? (
                <div className="w-full overflow-hidden py-4 bg-transparent">
                  <style>{`
                    .rt-preview-wave-track {
                      --rt-scale: 0.78;
                      display: flex;
                      width: max-content;
                      animation: marqueeRun ${speed}s linear infinite;
                      font-family: 'Montserrat', 'Inter', sans-serif;
                    }
                    .rt-preview-wave-group {
                      display: flex;
                      align-items: center;
                      flex-shrink: 0;
                    }
                    .rt-preview-wave-item {
                      display: inline-flex;
                      align-items: baseline;
                      gap: 7px;
                      font-size: calc(27px * var(--rt-scale));
                      text-transform: uppercase;
                      white-space: nowrap;
                      text-shadow: 0 3px 14px rgba(0, 0, 0, 0.8), 0 1px 3px rgba(0, 0, 0, 0.92);
                      animation: rtPreviewWaveBounce 2.2s ease-in-out infinite;
                    }
                    @keyframes rtPreviewWaveBounce {
                      0%, 100% { transform: translateY(0); }
                      50% { transform: translateY(-9px); }
                    }
                  `}</style>
                  <div className="rt-preview-wave-track">
                    {[0, 1].map((dupIdx) => (
                      <div key={dupIdx} className="rt-preview-wave-group">
                        {fadeItems.map((line, idx) => {
                          const words = line.split(/\s+/).filter(Boolean);
                          const splitIdx = Math.ceil(words.length / 2);
                          const firstPart =
                            words.length > 1 ? words.slice(0, splitIdx).join(" ") : "";
                          const secondPart =
                            words.length > 1 ? words.slice(splitIdx).join(" ") : line;
                          return (
                            <React.Fragment key={`${dupIdx}-${idx}-${line}`}>
                              <span
                                className="rt-preview-wave-item"
                                style={{ animationDelay: `${(idx * 0.35).toFixed(2)}s` }}
                              >
                                {firstPart && (
                                  <span
                                    style={{
                                      fontWeight: 300,
                                      letterSpacing: "0.12em",
                                      color: "#ffffff",
                                    }}
                                  >
                                    {firstPart}
                                  </span>
                                )}
                                <span
                                  style={{
                                    fontWeight: 900,
                                    letterSpacing: "0.03em",
                                    color: "#fb7185",
                                  }}
                                >
                                  {secondPart}
                                </span>
                              </span>
                              <span
                                style={{
                                  display: "inline-block",
                                  width: "7px",
                                  height: "7px",
                                  borderRadius: "9999px",
                                  background: "#fb7185",
                                  margin: "0 28px",
                                  opacity: 0.85,
                                  flexShrink: 0,
                                  boxShadow: "0 0 10px rgba(251, 113, 133, 0.6)",
                                }}
                              />
                            </React.Fragment>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              ) : templateId === "template-7" ? (
                <div className="w-full h-full flex items-center justify-center overflow-hidden">
                  <style>{`
                    .rt-preview-kinetic-wrap {
                      --rt-scale: 0.78;
                      width: 100%;
                      display: flex;
                      flex-direction: column;
                      align-items: center;
                      text-align: center;
                      padding: 8px 12px;
                      background: transparent;
                      font-family: 'Montserrat', 'Inter', sans-serif;
                    }
                    .rt-preview-kinetic-in {
                      animation: rtPreviewKineticIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
                    }
                    .rt-preview-kinetic-bar {
                      margin-top: 8px;
                      width: 120px;
                      height: 2px;
                      background: linear-gradient(90deg, transparent, #f58220, transparent);
                      transform-origin: center;
                      animation: rtPreviewLineGrow 0.6s ease both;
                    }
                    @keyframes rtPreviewKineticIn {
                      0% {
                        opacity: 0;
                        transform: translateY(18px) skewX(-6deg) scale(0.95);
                        filter: blur(4px);
                      }
                      100% {
                        opacity: 1;
                        transform: translateY(0) skewX(0deg) scale(1);
                        filter: blur(0);
                      }
                    }
                    @keyframes rtPreviewLineGrow {
                      0% { opacity: 0; transform: scaleX(0); }
                      100% { opacity: 1; transform: scaleX(1); }
                    }
                  `}</style>
                  {(() => {
                    const currentIdx = fadeIdx % fadeItems.length;
                    const currentLine = fadeItems[currentIdx];
                    const words = currentLine.split(/\s+/).filter(Boolean);
                    const splitIdx = Math.ceil(words.length / 2);
                    const firstPart =
                      words.length > 1 ? words.slice(0, splitIdx).join(" ") : "";
                    const secondPart =
                      words.length > 1 ? words.slice(splitIdx).join(" ") : currentLine;
                    return (
                      <div key={`${currentIdx}-${currentLine}`} className="rt-preview-kinetic-wrap">
                        <div
                          className="rt-preview-kinetic-in"
                          style={{
                            fontSize: "calc(38px * var(--rt-scale))",
                            fontWeight: 900,
                            textTransform: "uppercase",
                            lineHeight: 1.05,
                            letterSpacing: "0.03em",
                            textShadow: "0 3px 16px rgba(0, 0, 0, 0.78), 0 1px 3px rgba(0, 0, 0, 0.9)",
                          }}
                        >
                          {firstPart && (
                            <>
                              <span
                                style={{
                                  color: "transparent",
                                  WebkitTextStroke: "1.5px #ffffff",
                                  paintOrder: "stroke fill",
                                }}
                              >
                                {firstPart}
                              </span>{" "}
                            </>
                          )}
                          <span style={{ color: "#f58220", fontStyle: "italic" }}>
                            {secondPart}
                          </span>
                        </div>
                        <div className="rt-preview-kinetic-bar" />
                      </div>
                    );
                  })()}
                </div>
              ) : (
                <div className="inline-flex items-center gap-3 px-7 py-4 rounded-2xl bg-slate-900/85 border border-purple-400/50 shadow-xl min-w-[320px] justify-center">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_12px_#22d3ee]" />
                  <div
                    key={`${fadeIdx}-${fadeItems[fadeIdx]}`}
                    className="text-lg font-extrabold text-white animate-fade-cycle"
                  >
                    {fadeItems[fadeIdx % fadeItems.length]}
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
