import React, { useState } from "react";
import { Mic, MicOff, Copy, Play, Check, Sparkles, Volume2, Save, ExternalLink } from "lucide-react";
import { api, buildOverlayUrl } from "../../services/api";
import type { AuthUser } from "../../types";
import { AUTO_CAPTION_TEMPLATES } from "../../utils/overlayRegistry";
import { useAutoCaption } from "../../context/AutoCaptionContext";

interface AutoCaptionPageProps {
  user: AuthUser;
  onToast: (type: "success" | "error" | "info", text: string) => void;
}

export const AutoCaptionPage: React.FC<AutoCaptionPageProps> = ({ user, onToast }) => {
  const {
    templateId,
    setTemplateId,
    language,
    setLanguage,
    devices,
    selectedDeviceId,
    setSelectedDeviceId,
    listening,
    companionActive,
    webviewBlocked,
    audioLevel,
    liveCaption,
    isFinal,
    startListening,
    stopListening,
    openBrowserMicCapture,
    sendTestCaption,
  } = useAutoCaption();

  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.saveOverlayConfig("auto_caption", templateId, { language });
      onToast("success", "Template Auto Caption disimpan & langsung aktif di OBS!");
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Gagal menyimpan.");
    } finally {
      setSaving(false);
    }
  };

  const overlayUrl = buildOverlayUrl("auto_caption", templateId, user.overlay_token);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(overlayUrl);
    setCopied(true);
    onToast("success", "Link Auto Caption bertoken disalin!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">Auto Caption</h1>
        <p className="text-xs text-slate-400 mt-1">
          Tangkap suara mic, podcast, atau vokal secara real-time — tetap berjalan lancar meskipun Anda pindah menu!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Kiri */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 rounded-2xl bg-[#0c1220] border border-slate-800 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Sumber Audio (Mic / Podcast / Stereo Mix / Loopback)
              </label>
              <select
                value={selectedDeviceId}
                disabled={listening}
                onChange={(e) => setSelectedDeviceId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400 disabled:opacity-60"
              >
                {devices.length === 0 && <option value="">Default Microphone</option>}
                {devices.map((d, idx) => (
                  <option key={d.deviceId || idx} value={d.deviceId}>
                    {d.label || `Audio Input ${idx + 1}`}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Bahasa Pengenalan Suara
              </label>
              <select
                value={language}
                disabled={listening}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400 disabled:opacity-60"
              >
                <option value="id-ID">Bahasa Indonesia (id-ID)</option>
                <option value="en-US">English (en-US)</option>
                <option value="ms-MY">Bahasa Melayu (ms-MY)</option>
              </select>
            </div>

            {/* Tombol Utama: Mic Capture via Chrome/Edge (100% stabil di Windows & aman pindah nav) */}
            <button
              onClick={openBrowserMicCapture}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:opacity-95 text-slate-950 text-xs font-extrabold shadow-lg shadow-emerald-500/20 transition"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Buka Mic Capture (Chrome/Edge — Direkomendasikan)</span>
            </button>

            {webviewBlocked && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 leading-relaxed">
                WebView2 Windows tidak menyediakan Speech API bawaan. Klik tombol hijau{" "}
                <b>Buka Mic Capture (Chrome/Edge)</b> di atas — teks otomatis masuk ke OBS &amp; Preview ini dan tetap aktif saat Anda pindah menu!
              </div>
            )}

            {/* Audio Level Meter */}
            <div>
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1.5">
                <span className="inline-flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                  Level Input Suara (Mode Lokal)
                </span>
                <span className="text-cyan-300">{audioLevel}%</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-rose-400 transition-all duration-75"
                  style={{ width: `${audioLevel}%` }}
                />
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              {listening ? (
                <button
                  onClick={stopListening}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold"
                >
                  <MicOff className="w-4 h-4" />
                  <span>Hentikan</span>
                </button>
              ) : (
                <button
                  onClick={startListening}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold"
                >
                  <Mic className="w-4 h-4" />
                  <span>Mic Lokal</span>
                </button>
              )}
              <button
                onClick={sendTestCaption}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Tes</span>
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-200 text-xs font-bold disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? "..." : "Simpan"}</span>
              </button>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#0c1220] border border-slate-800 space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Template Caption
            </div>
            {AUTO_CAPTION_TEMPLATES.map((tpl) => {
              const active = templateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  onClick={() => setTemplateId(tpl.id)}
                  className={`w-full text-left p-3 rounded-xl border transition ${
                    active
                      ? "bg-cyan-500/15 border-cyan-400/60"
                      : "bg-slate-950/70 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    {tpl.name}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{tpl.description}</div>
                </button>
              );
            })}

            <div className="flex gap-2 pt-2">
              <input
                type="text"
                readOnly
                value={overlayUrl}
                className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300 truncate"
              />
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-bold"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Disalin" : "Salin Link"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Kanan: Preview */}
        <div className="lg:col-span-7">
          <div className="min-h-[360px] rounded-2xl border border-slate-800 bg-[radial-gradient(circle_at_top_right,#1e293b_0%,#070b14_70%)] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 bg-slate-950/60">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    listening || companionActive
                      ? "bg-emerald-400 animate-pulse"
                      : "bg-slate-600"
                  }`}
                />
                Live Preview Auto Caption ({templateId})
              </span>
              <div className="flex items-center gap-2">
                {companionActive && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    ● Mic Chrome/Edge Sinkron
                  </span>
                )}
                <span className="text-[11px] text-cyan-300 font-mono">{language}</span>
              </div>
            </div>

            <div
              className={`flex-1 p-6 flex justify-center ${
                !liveCaption
                  ? "items-center"
                  : templateId === "template-3" || templateId === "template-7"
                  ? "items-start pt-10"
                  : "items-end pb-12"
              }`}
            >
              {!liveCaption ? (
                <div className="text-center space-y-1.5 select-none">
                  <div className="text-xs font-bold text-slate-400">
                    Menunggu suara masuk...
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Bicara lewat Mic Capture atau klik tombol <b>Tes</b> untuk melihat preview.
                  </div>
                </div>
              ) : templateId === "template-9" ? (
                <div
                  key={liveCaption}
                  className="animate-pop max-w-xl w-full flex justify-center items-center px-6 py-4 select-none"
                  style={{ perspective: "1000px" }}
                >
                  <div
                    className="flex flex-wrap justify-center items-center gap-x-4 gap-y-2 text-center"
                    style={{
                      transformStyle: "preserve-3d",
                      transform: "rotateZ(-3deg) skewX(-8deg) rotateY(8deg)",
                    }}
                  >
                    {(() => {
                      const words = liveCaption
                        .split(/\s+/)
                        .filter(Boolean)
                        .slice(-4);
                      return words.map((word, idx) => {
                        const isActiveWord = idx === words.length - 1;
                        return (
                          <span
                            key={`${word}-${idx}`}
                            className="relative inline-block text-3xl font-black uppercase leading-tight tracking-wide"
                            style={
                              isActiveWord
                                ? {
                                    color: "#D1FF00",
                                    textShadow:
                                      "3px 3px 0 #000000, 6px 6px 0 #627800, 9px 9px 0 #000000, 0 0 22px rgba(209, 255, 0, 0.58)",
                                    transform: "scale(1.07)",
                                  }
                                : {
                                    color: "#D9D9D9",
                                    opacity: 0.95,
                                    textShadow:
                                      "3px 3px 0 #000000, 5px 5px 0 #2b2b2e, 7px 7px 0 #000000",
                                  }
                            }
                          >
                            {word}
                          </span>
                        );
                      });
                    })()}
                  </div>
                </div>
              ) : templateId === "template-8" ? (
                <div
                  key={liveCaption}
                  className="animate-pop relative max-w-xl w-full inline-flex flex-col items-center px-14 pt-8 pb-4 select-none"
                >
                  {/* Lidah Api Kartun Kiri & Kanan */}
                  <div className="absolute left-2 top-1 -rotate-12 pointer-events-none">
                    <svg width="32" height="38" viewBox="0 0 40 46" fill="none">
                      <path
                        d="M20 3C24 11 35 16 35 28C35 37 28.5 43 20 43C11.5 43 5 37 5 28C5 20 11 15 13 11C13 15 15.5 17 17 17C16 11 18 6 20 3Z"
                        fill="#FF7A00"
                        stroke="#5C1D0C"
                        strokeWidth="3"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M20 19C23 24 28 26 28 32C28 36.5 24.5 39.5 20 39.5C15.5 39.5 12 36.5 12 32C12 27 17 24 20 19Z"
                        fill="#FFE600"
                      />
                    </svg>
                  </div>
                  <div className="absolute right-2 top-1 rotate-12 pointer-events-none">
                    <svg width="30" height="36" viewBox="0 0 40 46" fill="none">
                      <path
                        d="M20 3C24 11 35 16 35 28C35 37 28.5 43 20 43C11.5 43 5 37 5 28C5 20 11 15 13 11C13 15 15.5 17 17 17C16 11 18 6 20 3Z"
                        fill="#FF2A2A"
                        stroke="#5C1D0C"
                        strokeWidth="3"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M20 19C23 24 28 26 28 32C28 36.5 24.5 39.5 20 39.5C15.5 39.5 12 36.5 12 32C12 27 17 24 20 19Z"
                        fill="#FFE600"
                      />
                    </svg>
                  </div>

                  {/* Tanda Seru Ganda !! & Bintang Kilau */}
                  <span
                    className="absolute right-11 -top-1 text-2xl font-black rotate-12"
                    style={{
                      color: "#FFE600",
                      WebkitTextStroke: "2px #5C1D0C",
                      textShadow: "0 3px 0 #FF2A2A",
                    }}
                  >
                    !!
                  </span>
                  <div className="absolute left-1/2 -top-2 -translate-x-1/2 pointer-events-none">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"
                        fill="#FFE600"
                        stroke="#5C1D0C"
                        strokeWidth="2"
                      />
                    </svg>
                  </div>

                  {/* Percikan Api Bulat */}
                  <span className="absolute left-5 bottom-2 w-2.5 h-2.5 rounded-full bg-[#FFE600] border-2 border-[#5C1D0C]" />
                  <span className="absolute right-6 bottom-2 w-3 h-3 rounded-full bg-[#FF7A00] border-2 border-[#5C1D0C]" />

                  {/* Teks 3D Puffy Gradasi Api Ceria */}
                  <div className="flex flex-wrap justify-center gap-x-2.5 gap-y-1 text-center">
                    {liveCaption
                      .split(/\s+/)
                      .filter(Boolean)
                      .slice(0, 5)
                      .map((word, idx) => (
                        <span
                          key={`${word}-${idx}`}
                          className="text-3xl font-black uppercase leading-tight bg-clip-text text-transparent"
                          style={{
                            backgroundImage:
                              idx % 2 === 0
                                ? "linear-gradient(180deg, #FFF7AE 0%, #FFE600 42%, #FF7A00 100%)"
                                : "linear-gradient(180deg, #FFE600 0%, #FF6B00 45%, #FF2A2A 100%)",
                            WebkitTextStroke: "2px #5C1D0C",
                            paintOrder: "stroke fill",
                            filter:
                              idx % 2 === 0
                                ? "drop-shadow(0 3px 0 #5C1D0C) drop-shadow(0 0 10px rgba(255,230,0,0.5))"
                                : "drop-shadow(0 3px 0 #5C1D0C) drop-shadow(0 0 10px rgba(255,107,0,0.55))",
                          }}
                        >
                          {word}
                        </span>
                      ))}
                  </div>
                </div>
              ) : templateId === "template-7" ? (
                <div
                  key={liveCaption}
                  className="animate-pop relative max-w-xl w-full inline-flex flex-col items-center gap-2.5 px-10 py-4 select-none"
                  style={{ transform: "rotate(-1.5deg)" }}
                >
                  {/* Stiker Petir & Sparkle Die-Cut Putih */}
                  <div className="absolute left-1 top-3 bg-white rounded-full p-1 shadow-lg -rotate-12">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M13 2L4 14H11L10 22L20 10H13L13 2Z"
                        fill="#FFE600"
                        stroke="#0f172a"
                        strokeWidth="2"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <div className="absolute right-2 top-2 bg-white rounded-full p-1 shadow-lg rotate-12">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"
                        fill="#7C3AED"
                        stroke="#0f172a"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>

                  {/* Baris Label Stiker Mini */}
                  <div className="inline-flex items-center gap-2.5">
                    <span className="relative px-3.5 py-1 rounded-lg bg-[#FF2E63] text-white text-[11px] font-black tracking-wider border-[3.5px] border-white -rotate-6 shadow-lg">
                      STICK!
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#FFE600] text-slate-950 text-[10px] font-black tracking-wider border-[3px] border-white rotate-2 shadow-lg">
                      KATA → DEMI → KATA
                    </span>
                  </div>

                  {/* Kata Demi Kata Die-Cut Glossy Vinyl */}
                  <div className="flex flex-wrap justify-center gap-2.5 text-center">
                    {liveCaption
                      .split(/\s+/)
                      .filter(Boolean)
                      .slice(0, 5)
                      .map((word, idx) => {
                        const palettes = [
                          { bg: "#FF2E63", fg: "#FFFFFF", rot: "-2deg" },
                          { bg: "#2563EB", fg: "#FFFFFF", rot: "1.8deg" },
                          { bg: "#FFE600", fg: "#0f172a", rot: "-1.5deg" },
                        ];
                        const p = palettes[idx % 3];
                        return (
                          <span
                            key={`${word}-${idx}`}
                            className="relative px-3.5 py-1 rounded-2xl text-2xl font-black uppercase leading-tight border-[4.5px] border-white shadow-xl overflow-hidden"
                            style={{
                              backgroundColor: p.bg,
                              color: p.fg,
                              transform: `rotate(${p.rot})`,
                              boxShadow:
                                "0 8px 18px rgba(0,0,0,0.45), inset 0 3px 0 rgba(255,255,255,0.35)",
                            }}
                          >
                            {word}
                          </span>
                        );
                      })}
                  </div>
                </div>
              ) : templateId === "template-6" ? (
                <div
                  key={liveCaption}
                  className="animate-pop relative max-w-xl w-full inline-flex flex-col items-center gap-1.5 px-14 py-7 select-none"
                  style={{ transform: "rotate(-3deg)" }}
                >
                  {/* Action Burst Bergerigi SVG sama persis dengan OBS */}
                  <div className="absolute -inset-3 z-0 pointer-events-none">
                    <svg
                      viewBox="0 0 600 220"
                      width="100%"
                      height="100%"
                      preserveAspectRatio="none"
                      style={{ opacity: 0.92, filter: "drop-shadow(-4px 6px 0 #000)" }}
                    >
                      <polygon
                        points="300,8 345,48 415,12 435,62 520,28 505,86 588,108 512,138 560,192 462,170 430,214 358,176 300,212 242,176 170,214 138,170 40,192 88,138 12,108 95,86 80,28 165,62 185,12 255,48"
                        fill="#DC2626"
                        stroke="#000"
                        strokeWidth="6"
                        strokeLinejoin="round"
                      />
                      <polygon
                        points="300,26 340,60 400,30 416,74 486,46 474,94 544,110 478,134 516,176 436,158 410,194 350,164 300,194 250,164 190,194 164,158 84,176 122,134 56,110 126,94 114,46 184,74 200,30 260,60"
                        fill="#FFD700"
                        stroke="#000"
                        strokeWidth="4"
                        strokeLinejoin="round"
                      />
                      <polygon
                        points="300,48 332,74 378,52 390,86 444,68 434,104 486,114 438,130 462,158 404,146 384,172 338,150 300,172 262,150 216,172 196,146 138,158 162,130 114,114 166,104 156,68 210,86 222,52 268,74"
                        fill="#FFFFFF"
                        opacity="0.9"
                      />
                    </svg>
                  </div>

                  {/* Emblem BOING! Bergerigi */}
                  <div
                    className="absolute -top-2 right-3 z-20 px-3.5 py-1 text-white text-sm font-black tracking-wider border-[3px] border-black"
                    style={{
                      background: "linear-gradient(135deg, #ef4444, #f97316, #facc15)",
                      WebkitTextStroke: "1.2px #000000",
                      paintOrder: "stroke fill",
                      clipPath:
                        "polygon(8% 0%, 28% 12%, 48% 0%, 66% 14%, 92% 2%, 86% 36%, 100% 56%, 82% 74%, 92% 100%, 62% 86%, 44% 100%, 28% 84%, 4% 96%, 14% 66%, 0% 42%, 14% 24%)",
                      transform: "rotate(12deg)",
                      filter: "drop-shadow(-3px 4px 0 #000000)",
                    }}
                  >
                    BOING!
                  </div>

                  {/* Tanda Seru Ganda !! */}
                  <span
                    className="absolute -top-1 left-3 z-20 text-2xl font-black"
                    style={{
                      color: "#FFD700",
                      WebkitTextStroke: "2px #000000",
                      textShadow: "-3px 3px 0 #dc2626, -4px 4px 0 #000000",
                      transform: "rotate(-14deg)",
                    }}
                  >
                    !!
                  </span>

                  {/* Awan Kartun Komik (Kiri Bawah) */}
                  <div className="absolute left-2 bottom-2.5 z-20 pointer-events-none">
                    <svg width="42" height="26" viewBox="0 0 48 30" fill="none">
                      <path
                        d="M12 26H36C41.5 26 45 22.5 45 18C45 14 42 10.8 38 10.2C36.8 5.4 32.5 2 27.2 2C22.4 2 18.4 5 16.8 9.2C15.8 8.8 14.6 8.5 13.4 8.5C8.2 8.5 4 12.6 4 17.5C4 22.2 7.6 26 12 26Z"
                        fill="#FFFFFF"
                        stroke="#000"
                        strokeWidth="3"
                      />
                    </svg>
                  </div>

                  {/* Bintang Aksi 4-Titik (Kiri Atas & Kanan Bawah) */}
                  <div className="absolute left-[22%] -top-3 z-20 pointer-events-none">
                    <svg width="24" height="24" viewBox="0 0 28 28" fill="none">
                      <path
                        d="M14 2L17.5 10.5L26 14L17.5 17.5L14 26L10.5 17.5L2 14L10.5 10.5L14 2Z"
                        fill="#FFD700"
                        stroke="#000"
                        strokeWidth="2.4"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <div className="absolute right-3 bottom-3.5 z-20 pointer-events-none">
                    <svg width="24" height="24" viewBox="0 0 28 28" fill="none">
                      <path
                        d="M14 2L17.5 10.5L26 14L17.5 17.5L14 26L10.5 17.5L2 14L10.5 10.5L14 2Z"
                        fill="#FFD700"
                        stroke="#000"
                        strokeWidth="2.4"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>

                  {/* Teks Komik 3D Halftone & Gradasi Api */}
                  <div className="relative z-10 flex flex-wrap justify-center gap-x-2.5 gap-y-1 text-center -skew-x-6">
                    {liveCaption
                      .split(/\s+/)
                      .filter(Boolean)
                      .slice(0, 9)
                      .map((word, idx) =>
                        idx % 2 === 0 ? (
                          <span
                            key={`${word}-${idx}`}
                            className="text-3xl font-black uppercase leading-tight"
                            style={{
                              color: "#FFD700",
                              backgroundImage:
                                "radial-gradient(rgba(220,38,38,0.32) 1.2px, transparent 1.2px)",
                              backgroundSize: "6px 6px",
                              WebkitTextStroke: "2.5px #000000",
                              paintOrder: "stroke fill",
                              textShadow:
                                "-2px 2px 0 #000, -3px 4px 0 #ea580c, -5px 6px 0 #dc2626, -6px 7px 0 #000",
                            }}
                          >
                            {word}
                          </span>
                        ) : (
                          <span
                            key={`${word}-${idx}`}
                            className="text-3xl font-black uppercase leading-tight bg-clip-text text-transparent"
                            style={{
                              backgroundImage:
                                "linear-gradient(180deg, #FEF08A 0%, #FFD700 35%, #F97316 70%, #DC2626 100%)",
                              WebkitTextStroke: "2.5px #000000",
                              paintOrder: "stroke fill",
                              filter:
                                "drop-shadow(-2px 2px 0 #000) drop-shadow(-3px 4px 0 #dc2626) drop-shadow(-2px 3px 0 #000)",
                            }}
                          >
                            {word}
                          </span>
                        )
                      )}
                  </div>

                  {/* Stiker Komik Miring */}
                  <div className="relative z-20 mt-1 px-3.5 py-1 bg-white text-black text-[10px] font-black tracking-wider border-[2.5px] border-black rounded rotate-2 shadow-[-4px_4px_0_#dc2626,-6px_6px_0_#000]">
                    KATA → DEMI → KATA
                  </div>
                </div>
              ) : templateId === "template-5" ? (
                <div
                  key={liveCaption}
                  className="animate-pop relative max-w-xl w-full flex flex-col items-center gap-2 px-10 py-3 select-none"
                >
                  <span className="absolute left-2 top-2 text-lg">🔥</span>
                  <span className="absolute right-2 top-1 text-lg">🚀</span>
                  <span className="absolute left-3 bottom-3 text-lg">🔊</span>
                  <span className="absolute right-3 bottom-3 text-lg">🎵</span>

                  <div className="inline-flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-white via-purple-200 to-cyan-100 text-indigo-950 text-[9px] font-black tracking-wider">
                      KATA → DEMI → KATA
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-rose-400 to-yellow-300 text-indigo-950 text-[9px] font-black rotate-6">
                      WOW!
                    </span>
                  </div>

                  <div className="flex flex-wrap justify-center gap-x-2.5 gap-y-1 text-center">
                    {liveCaption
                      .split(/\s+/)
                      .filter(Boolean)
                      .slice(0, 9)
                      .map((word, idx) => (
                        <span
                          key={`${word}-${idx}`}
                          className="text-3xl font-black leading-tight bg-clip-text text-transparent"
                          style={{
                            backgroundImage:
                              idx % 3 === 2
                                ? "linear-gradient(180deg, #fda4af 0%, #fb7185 45%, #fde047 100%)"
                                : "linear-gradient(110deg, #a5f3fc 0%, #ffffff 30%, #d8b4fe 60%, #fbcfe8 80%, #fef08a 100%)",
                            WebkitTextStroke: "1px rgba(30,27,75,0.9)",
                            filter:
                              idx % 3 === 2
                                ? "drop-shadow(0 3px 0 #be185d)"
                                : "drop-shadow(0 3px 0 #4f46e5)",
                          }}
                        >
                          {word}
                        </span>
                      ))}
                  </div>

                  <div
                    className="mt-1 px-5 py-1 rounded-full border border-white text-slate-900 text-[10px] font-black tracking-widest uppercase shadow-lg"
                    style={{
                      background:
                        "linear-gradient(90deg, #ffffff 0%, #e9d5ff 30%, #cffafe 58%, #fef08a 84%, #ffffff 100%)",
                      transform: "rotate(-1.5deg)",
                    }}
                  >
                    ✦ VIRAL &amp; DINAMIS! ✦
                  </div>
                </div>
              ) : templateId === "template-4" ? (
                <div
                  key={liveCaption}
                  className="animate-pop relative max-w-xl w-full p-5 rounded-2xl border-2 border-black shadow-2xl"
                  style={{
                    backgroundColor: "#0b0b0f",
                    backgroundImage:
                      "radial-gradient(circle at 12% 18%, rgba(127,58,237,0.38), transparent 46%), radial-gradient(circle at 88% 82%, rgba(198,255,52,0.28), transparent 48%)",
                    boxShadow: "0 0 0 2px rgba(198,255,52,0.65), 0 14px 36px rgba(0,0,0,0.7)",
                    transform: "rotate(-1deg)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2 text-xs font-black tracking-wider">
                      <span>👑</span>
                      <span style={{ color: "#C6FF34" }}>AUTO</span>
                      <span style={{ color: "#7F3AED" }}>CAPTION</span>
                      <span className="px-2 py-0.5 rounded-full bg-black border border-[#C6FF34] text-[9px] text-white">
                        KATA → DEMI → KATA
                      </span>
                    </div>
                    <span className="text-xs font-black" style={{ color: "#C6FF34" }}>
                      ➔ 🥫
                    </span>
                  </div>

                  <div className="flex flex-wrap justify-center gap-2 py-2">
                    {liveCaption
                      .split(/\s+/)
                      .filter(Boolean)
                      .slice(0, 10)
                      .map((word, idx) => {
                        const colors = ["#C6FF34", "#FFFFFF", "#A78BFA"];
                        return (
                          <span
                            key={`${word}-${idx}`}
                            className="text-2xl font-black uppercase leading-tight"
                            style={{
                              color: colors[idx % 3],
                              WebkitTextStroke: "1.4px #000000",
                              textShadow: "0 3px 0 #000, 2px 4px 0 #000",
                            }}
                          >
                            {word}
                          </span>
                        );
                      })}
                  </div>

                  <div className="mt-2 pt-2 border-t border-dashed border-[#C6FF34]/30 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black" style={{ color: "#C6FF34" }}>
                        3D ANIMASI!
                      </span>
                      <div className="flex items-end gap-1 h-4">
                        <span className="w-1 h-3 rounded-full bg-[#C6FF34]" />
                        <span className="w-1 h-4 rounded-full bg-[#7F3AED]" />
                        <span className="w-1 h-2 rounded-full bg-white" />
                        <span className="w-1 h-4 rounded-full bg-[#C6FF34]" />
                      </div>
                    </div>
                    <span className="font-mono text-[11px] font-black px-2 py-0.5 rounded bg-black border border-[#C6FF34]/50 text-[#C6FF34]">
                      00:03
                    </span>
                  </div>
                </div>
              ) : templateId === "template-3" ? (
                <div
                  key={liveCaption}
                  className="animate-pop max-w-xl w-full text-center px-4 select-none"
                  style={{
                    transform: "perspective(700px) rotateX(-5deg)",
                  }}
                >
                  <div
                    className="text-3xl font-black tracking-wide leading-snug text-white"
                    style={{
                      WebkitTextStroke: "1.2px #0f172a",
                      textShadow:
                        "0 1px 0 #38bdf8, 0 2px 0 #0284c7, 0 3px 0 #0369a1, 0 4px 0 #1e1b4b, 0 5px 0 #0f172a, 0 10px 20px rgba(0,0,0,0.75), 0 0 18px rgba(34,211,238,0.5)",
                    }}
                  >
                    {liveCaption}
                  </div>
                </div>
              ) : templateId === "template-1" ? (
                <div className="max-w-xl w-full px-6 py-4 rounded-2xl bg-slate-950/85 border border-cyan-400/45 shadow-2xl text-center">
                  <div
                    className={`text-lg font-extrabold leading-snug ${
                      isFinal ? "text-white" : "text-cyan-200"
                    }`}
                  >
                    {liveCaption}
                  </div>
                </div>
              ) : (
                <div className="max-w-xl w-full px-6 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600/95 to-pink-600/95 shadow-2xl text-center">
                  <span className="text-[10px] font-black tracking-wider bg-black/30 px-2 py-0.5 rounded mr-2.5 align-middle">
                    LIVE CAPTION
                  </span>
                  <span className="text-base font-extrabold text-white align-middle">
                    {liveCaption}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
