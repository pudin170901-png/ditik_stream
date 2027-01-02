import React from "react";
import type { CoreOverlayType } from "../../types";

interface OverlayPreviewCanvasProps {
  overlayType: CoreOverlayType;
  templateId: string;
  triggerKey: number;
  sampleData: Record<string, unknown>;
}

const AvatarDot: React.FC<{ name: string }> = ({ name }) => (
  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-400 to-rose-500 flex items-center justify-center font-bold text-sm text-white shrink-0 shadow">
    {(name || "D").charAt(0).toUpperCase()}
  </div>
);

export const OverlayPreviewCanvas: React.FC<OverlayPreviewCanvasProps> = ({
  overlayType,
  templateId,
  triggerKey,
  sampleData,
}) => {
  const user = String(sampleData.user || "Nadia Pratama");
  const leaders = Array.isArray(sampleData.leaders)
    ? (sampleData.leaders as Array<{ user: string; total: number }>)
    : [
        { user: "Sultan_Arga", total: 12500 },
        { user: "Dinda_Ayu", total: 6420 },
        { user: "Bima_Sakti", total: 3890 },
      ];

  const renderStage = () => {
    switch (overlayType) {
      case "chat": {
        const comment = String(
          sampleData.comment || "Halo kak! Keren banget overlay DiTik-nya 🔥✨"
        );
        if (templateId === "template-8") {
          return (
            <div key={triggerKey} className="flex items-center justify-center w-full">
              <div
                className="animate-pop"
                style={{ width: "304px", paddingTop: "8px", color: "#eef6ff" }}
              >
                <div
                  style={{
                    display: "inline-block",
                    maxWidth: "calc(100% - 28px)",
                    background: "#1e74bd",
                    border: "1px solid #4f85ef",
                    color: "#fff",
                    padding: "2px 10px",
                    borderRadius: "9999px",
                    fontSize: "10.5px",
                    fontWeight: 700,
                    marginLeft: "14px",
                    marginBottom: "-9px",
                    position: "relative",
                    zIndex: 2,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {user}
                </div>
                <div
                  style={{
                    background: "rgba(16, 28, 44, 0.84)",
                    border: "1px solid rgba(79, 133, 239, 0.35)",
                    borderRadius: "12px",
                    padding: "15px 14px 10px 12px",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <span
                    className="av-base shrink-0 inline-flex items-center justify-center rounded-full overflow-hidden"
                    style={{
                      width: "34px",
                      height: "34px",
                      background: "linear-gradient(135deg, #1e74bd, #4f85ef)",
                      border: "1.5px solid rgba(255, 255, 255, 0.45)",
                    }}
                  >
                    <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%" }} fill="none">
                      <rect width="64" height="64" fill="url(#preview-ft8-chat-ag)" />
                      <defs>
                        <linearGradient id="preview-ft8-chat-ag" x1="0" y1="0" x2="64" y2="64">
                          <stop stopColor="#1e74bd" />
                          <stop offset="1" stopColor="#4f85ef" />
                        </linearGradient>
                      </defs>
                      <path d="M16 58c2-11 8-16 16-16s14 5 16 16H16z" fill="#eef6ff" />
                      <circle cx="32" cy="25" r="9.5" fill="#eef6ff" />
                    </svg>
                  </span>
                  <div
                    style={{
                      flex: 1,
                      minWidth: 0,
                      fontSize: "12px",
                      opacity: 0.92,
                      lineHeight: 1.4,
                      whiteSpace: "normal",
                      overflowWrap: "anywhere",
                      wordBreak: "break-word",
                    }}
                  >
                    {comment}
                  </div>
                </div>
              </div>
            </div>
          );
        }
        if (templateId === "template-7") {
          return (
            <div key={triggerKey} className="flex items-center justify-center w-full">
              <div
                className="animate-pop"
                style={{
                  width: "302px",
                  padding: "10px 13px",
                  background:
                    "linear-gradient(180deg, rgba(30, 116, 189, 0.26), rgba(14, 22, 36, 0.55))",
                  borderTop: "2px solid #4f85ef",
                  color: "#eef6ff",
                  display: "flex",
                  alignItems: "center",
                  gap: "11px",
                }}
              >
                <span
                  className="av-base shrink-0 inline-flex items-center justify-center rounded-full overflow-hidden"
                  style={{
                    width: "34px",
                    height: "34px",
                    background: "linear-gradient(135deg, #1e74bd, #4f85ef)",
                    border: "1.5px solid rgba(255, 255, 255, 0.45)",
                  }}
                >
                  <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%" }} fill="none">
                    <rect width="64" height="64" fill="url(#preview-tr7-chat-ag)" />
                    <defs>
                      <linearGradient id="preview-tr7-chat-ag" x1="0" y1="0" x2="64" y2="64">
                        <stop stopColor="#1e74bd" />
                        <stop offset="1" stopColor="#4f85ef" />
                      </linearGradient>
                    </defs>
                    <path d="M16 58c2-11 8-16 16-16s14 5 16 16H16z" fill="#eef6ff" />
                    <circle cx="32" cy="25" r="9.5" fill="#eef6ff" />
                  </svg>
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: "11px",
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                      color: "#9fc2ff",
                      fontWeight: 700,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {user}
                  </div>
                  <div
                    style={{
                      fontSize: "12px",
                      opacity: 0.92,
                      marginTop: "2px",
                      lineHeight: 1.4,
                      whiteSpace: "normal",
                      overflowWrap: "anywhere",
                      wordBreak: "break-word",
                    }}
                  >
                    {comment}
                  </div>
                </div>
              </div>
            </div>
          );
        }
        if (templateId === "template-6") {
          return (
            <div key={triggerKey} className="flex items-center justify-center w-full">
              <div
                className="animate-pop"
                style={{
                  width: "312px",
                  padding: "9px 14px",
                  background: "linear-gradient(90deg, #222321ec 0%, #222321b0 72%, transparent 100%)",
                  borderRadius: "8px 0 0 8px",
                  color: "#ece7cf",
                  display: "flex",
                  gap: "10px",
                  alignItems: "center",
                }}
              >
                <span
                  className="av-orb shrink-0 inline-flex items-center justify-center rounded-full overflow-hidden"
                  style={{
                    width: "32px",
                    height: "32px",
                    background: "#ece7cf",
                    border: "1.5px solid #ece7cf",
                  }}
                >
                  <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%" }} fill="none">
                    <circle cx="32" cy="32" r="32" fill="#ece7cf" />
                    <path d="M16 57c2-10 8-15 16-15s14 5 16 15H16z" fill="#222321" />
                    <circle cx="32" cy="25" r="9" fill="#222321" />
                    <path
                      d="M23 24c2-6 16-6 18 0"
                      stroke="#ece7cf"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: "12px",
                      fontWeight: 700,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {user}
                  </div>
                  <div
                    style={{
                      fontSize: "12px",
                      opacity: 0.86,
                      marginTop: "1px",
                      lineHeight: 1.4,
                      whiteSpace: "normal",
                      overflowWrap: "anywhere",
                      wordBreak: "break-word",
                    }}
                  >
                    {comment}
                  </div>
                </div>
              </div>
            </div>
          );
        }
        if (templateId === "template-5") {
          return (
            <div key={triggerKey} className="flex items-center justify-center w-full">
              <div className="animate-pop" style={{ width: "300px", color: "#d2e6e3" }}>
                <div
                  style={{
                    display: "inline-block",
                    maxWidth: "100%",
                    background: "#1e292ef2",
                    border: "1px solid #d2e6e345",
                    borderBottom: "none",
                    padding: "2px 10px",
                    borderRadius: "6px 6px 0 0",
                    fontSize: "10.5px",
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {user}
                </div>
                <div
                  style={{
                    background: "#1e292ee6",
                    border: "1px solid #d2e6e345",
                    borderRadius: "0 10px 10px 10px",
                    padding: "9px 12px",
                    display: "flex",
                    gap: "9px",
                    alignItems: "center",
                  }}
                >
                  <span
                    className="av-orb shrink-0 inline-flex items-center justify-center rounded-full overflow-hidden"
                    style={{
                      width: "32px",
                      height: "32px",
                      background: "#d2e6e3",
                      border: "1.5px solid #d2e6e3",
                    }}
                  >
                    <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%" }} fill="none">
                      <circle cx="32" cy="32" r="32" fill="#d2e6e3" />
                      <path d="M16 57c2-10 8-15 16-15s14 5 16 15H16z" fill="#1e292e" />
                      <circle cx="32" cy="25" r="9" fill="#1e292e" />
                      <path
                        d="M23 24c2-6 16-6 18 0"
                        stroke="#d2e6e3"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  <div
                    style={{
                      flex: 1,
                      minWidth: 0,
                      fontSize: "12px",
                      opacity: 0.88,
                      lineHeight: 1.4,
                      whiteSpace: "normal",
                      overflowWrap: "anywhere",
                      wordBreak: "break-word",
                    }}
                  >
                    {comment}
                  </div>
                </div>
              </div>
            </div>
          );
        }
        if (templateId === "template-4") {
          const words = comment.trim().split(/\s+/);
          const commentLines: string[] = [];
          for (let i = 0; i < words.length; i += 7) {
            commentLines.push(words.slice(i, i + 7).join(" "));
          }
          return (
            <div key={triggerKey} className="flex items-center justify-center w-full">
              <div className="animate-slide relative pt-[22px] w-full max-w-md">
                <div
                  className="absolute top-0 left-0 w-[145px] h-[34px] bg-black rounded-tl-[14px] rounded-tr-[16px] z-[1]"
                  style={{
                    borderTop: "2px solid #e6ff00",
                    borderLeft: "2px solid #e6ff00",
                  }}
                >
                  <div
                    className="absolute -right-[22px] bottom-[12px] w-[22px] h-[22px] bg-transparent rounded-bl-[14px]"
                    style={{ boxShadow: "-8px 8px 0 0 #000000" }}
                  />
                </div>
                <div
                  className="relative bg-black rounded-tr-[18px] rounded-br-[18px] rounded-bl-[18px] px-5 pt-4 pb-5 flex items-start gap-4 z-[2] shadow-2xl overflow-hidden"
                  style={{ borderBottom: "2px solid #1f1f1f" }}
                >
                  <div
                    className="w-[64px] h-[64px] min-w-[64px] -mt-1 rounded-[12px] bg-[#969696] flex items-center justify-center font-semibold text-sm text-white shrink-0"
                    style={{ boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.12)" }}
                  >
                    {(user || "D").charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 flex flex-col justify-center min-w-0">
                    <div
                      className="self-end text-xs font-bold uppercase tracking-wider mb-2 -mt-1 truncate max-w-full"
                      style={{ color: "#d1fe01" }}
                    >
                      {user}
                    </div>
                    <div className="text-sm text-white/95 leading-relaxed break-words text-right w-full">
                      {commentLines.map((line, idx) => (
                        <React.Fragment key={idx}>
                          {line}
                          {idx < commentLines.length - 1 && <br />}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        }
        if (templateId === "template-3") {
          return (
            <div key={triggerKey} className="flex items-center justify-center w-full">
              <div className="animate-pop relative overflow-hidden inline-flex items-center gap-3.5 max-w-md px-5 py-4 pb-5 rounded-2xl bg-gradient-to-br from-slate-900/95 to-indigo-950/95 border border-cyan-400/55 shadow-2xl shadow-cyan-500/20">
                <div className="p-0.5 rounded-full bg-gradient-to-br from-cyan-400 to-rose-500 shrink-0">
                  <AvatarDot name={user} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-extrabold text-cyan-300 truncate">{user}</span>
                    <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-200 border border-cyan-400/35">
                      CHAT
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-white leading-snug">{comment}</div>
                </div>
                <div
                  className="absolute left-0 bottom-0 h-1 bg-gradient-to-r from-cyan-400 via-indigo-400 to-rose-500"
                  style={{ width: "100%", animation: "marqueeRun 4.5s linear forwards" }}
                />
              </div>
            </div>
          );
        }
        if (templateId === "template-2") {
          return (
            <div key={triggerKey} className="flex flex-col gap-3 w-full max-w-md">
              <div className="animate-pop flex items-center gap-3">
                <AvatarDot name={user} />
                <div className="bg-gradient-to-br from-indigo-500/95 to-rose-500/90 px-4 py-2.5 rounded-2xl rounded-bl-sm shadow-lg shadow-indigo-500/30">
                  <div className="text-xs font-extrabold text-yellow-200">@{user}</div>
                  <div className="text-sm text-white mt-0.5">{comment}</div>
                </div>
              </div>
              <div className="animate-pop flex items-center gap-3 opacity-80">
                <AvatarDot name="Bima" />
                <div className="bg-gradient-to-br from-indigo-500/80 to-rose-500/80 px-4 py-2.5 rounded-2xl rounded-bl-sm">
                  <div className="text-xs font-extrabold text-yellow-200">@Bima_Sakti</div>
                  <div className="text-sm text-white mt-0.5">Gas terus bang, mantap LIVE-nya!</div>
                </div>
              </div>
            </div>
          );
        }
        return (
          <div key={triggerKey} className="flex flex-col gap-3 w-full max-w-md">
            <div className="animate-slide flex items-start gap-3 px-4 py-3 rounded-2xl bg-slate-900/85 border border-cyan-400/30 border-l-4 border-l-cyan-400 shadow-xl backdrop-blur-md">
              <AvatarDot name={user} />
              <div>
                <div className="text-xs font-bold text-cyan-300">{user}</div>
                <div className="text-sm text-slate-100 mt-0.5">{comment}</div>
              </div>
            </div>
            <div className="animate-slide flex items-start gap-3 px-4 py-3 rounded-2xl bg-slate-900/70 border border-cyan-400/20 border-l-4 border-l-cyan-400/70">
              <AvatarDot name="Raka" />
              <div>
                <div className="text-xs font-bold text-cyan-300">Raka_ID</div>
                <div className="text-sm text-slate-200 mt-0.5">Hadir dari Bandung! 🔥</div>
              </div>
            </div>
          </div>
        );
      }

      case "join": {
        if (templateId === "template-8") {
          return (
            <div key={triggerKey} className="flex items-center justify-center w-full">
              <div style={{ transform: "scale(1.35)", transformOrigin: "center" }}>
                <div
                  className="animate-pop"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "7px",
                    maxWidth: "260px",
                    padding: "4px 14px 4px 8px",
                    background: "rgba(30, 116, 189, 0.34)",
                    clipPath: "polygon(0 0, 100% 0, calc(100% - 8px) 50%, 100% 100%, 0 100%)",
                    color: "#fff",
                    fontSize: "11px",
                  }}
                >
                  <span
                    className="av-base shrink-0 inline-flex items-center justify-center rounded-full overflow-hidden"
                    style={{
                      width: "20px",
                      height: "20px",
                      background: "linear-gradient(135deg, #1e74bd, #4f85ef)",
                      border: "1.5px solid rgba(255, 255, 255, 0.45)",
                    }}
                  >
                    <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%" }} fill="none">
                      <rect width="64" height="64" fill="url(#preview-ft8-join-ag)" />
                      <defs>
                        <linearGradient id="preview-ft8-join-ag" x1="0" y1="0" x2="64" y2="64">
                          <stop stopColor="#1e74bd" />
                          <stop offset="1" stopColor="#4f85ef" />
                        </linearGradient>
                      </defs>
                      <path d="M16 58c2-11 8-16 16-16s14 5 16 16H16z" fill="#eef6ff" />
                      <circle cx="32" cy="25" r="9.5" fill="#eef6ff" />
                    </svg>
                  </span>
                  <span
                    style={{
                      minWidth: 0,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {user}
                  </span>
                </div>
              </div>
            </div>
          );
        }
        if (templateId === "template-7") {
          return (
            <div key={triggerKey} className="flex items-center justify-center w-full">
              <div style={{ transform: "scale(1.35)", transformOrigin: "center" }}>
                <div
                  className="animate-pop"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    color: "#eef6ff",
                  }}
                >
                  <span
                    style={{
                      position: "relative",
                      zIndex: 2,
                      padding: "2px",
                      borderRadius: "9999px",
                      background: "#0f1724",
                      border: "1px solid #4f85ef",
                      display: "inline-flex",
                      flexShrink: 0,
                    }}
                  >
                    <span
                      className="av-base inline-flex items-center justify-center rounded-full overflow-hidden"
                      style={{
                        width: "20px",
                        height: "20px",
                        background: "linear-gradient(135deg, #1e74bd, #4f85ef)",
                        border: "1.5px solid rgba(255, 255, 255, 0.45)",
                      }}
                    >
                      <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%" }} fill="none">
                        <rect width="64" height="64" fill="url(#preview-tr7-join-ag)" />
                        <defs>
                          <linearGradient id="preview-tr7-join-ag" x1="0" y1="0" x2="64" y2="64">
                            <stop stopColor="#1e74bd" />
                            <stop offset="1" stopColor="#4f85ef" />
                          </linearGradient>
                        </defs>
                        <path d="M16 58c2-11 8-16 16-16s14 5 16 16H16z" fill="#eef6ff" />
                        <circle cx="32" cy="25" r="9.5" fill="#eef6ff" />
                      </svg>
                    </span>
                  </span>
                  <span
                    style={{
                      marginLeft: "-7px",
                      maxWidth: "220px",
                      padding: "3px 11px 3px 12px",
                      background: "rgba(30, 116, 189, 0.3)",
                      borderRadius: "0 9999px 9999px 0",
                      fontSize: "11px",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {user}
                  </span>
                </div>
              </div>
            </div>
          );
        }
        if (templateId === "template-6") {
          return (
            <div key={triggerKey} className="flex items-center justify-center w-full">
              <div style={{ transform: "scale(1.35)", transformOrigin: "center" }}>
                <div
                  className="animate-pop"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    maxWidth: "260px",
                    padding: "4px 9px",
                    background: "#222321dc",
                    borderTop: "1px solid #ece7cf65",
                    borderRight: "1px solid #ece7cf65",
                    color: "#ece7cf",
                    fontSize: "11px",
                  }}
                >
                  <span
                    className="av-orb shrink-0 inline-flex items-center justify-center rounded-full overflow-hidden"
                    style={{
                      width: "20px",
                      height: "20px",
                      background: "#ece7cf",
                      border: "1.5px solid #ece7cf",
                    }}
                  >
                    <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%" }} fill="none">
                      <circle cx="32" cy="32" r="32" fill="#ece7cf" />
                      <path d="M19 56c2-9 6-14 13-14s11 5 13 14H19z" fill="#222321" />
                      <circle cx="32" cy="25" r="9.5" fill="#222321" />
                    </svg>
                  </span>
                  <span
                    style={{
                      minWidth: 0,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {user}
                  </span>
                </div>
              </div>
            </div>
          );
        }
        if (templateId === "template-5") {
          return (
            <div key={triggerKey} className="flex items-center justify-center w-full">
              <div style={{ transform: "scale(1.35)", transformOrigin: "center" }}>
                <div
                  className="animate-pop"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "7px",
                    maxWidth: "260px",
                    padding: "3px 9px",
                    background: "#1e292ecc",
                    border: "1px solid #d2e6e335",
                    borderRadius: "8px 2px 8px 2px",
                    color: "#d2e6e3",
                    fontSize: "11px",
                  }}
                >
                  <span
                    className="av-orb shrink-0 inline-flex items-center justify-center rounded-full overflow-hidden"
                    style={{
                      width: "20px",
                      height: "20px",
                      background: "#d2e6e3",
                      border: "1.5px solid #d2e6e3",
                    }}
                  >
                    <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%" }} fill="none">
                      <circle cx="32" cy="32" r="32" fill="#d2e6e3" />
                      <path d="M19 56c2-9 6-14 13-14s11 5 13 14H19z" fill="#1e292e" />
                      <circle cx="32" cy="25" r="9.5" fill="#1e292e" />
                    </svg>
                  </span>
                  <strong
                    style={{
                      minWidth: 0,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {user}
                  </strong>
                  <span style={{ opacity: 0.6, fontSize: "9.5px", flexShrink: 0 }}>+1</span>
                </div>
              </div>
            </div>
          );
        }
        if (templateId === "template-4") {
          return (
            <div key={triggerKey} className="flex items-center justify-center w-full">
              <svg width="0" height="0" className="absolute">
                <defs>
                  <clipPath id="preview-j3-notched-clip" clipPathUnits="objectBoundingBox">
                    <path d="M 0.14, 0 L 0.54, 0 C 0.61, 0, 0.63, 0.09, 0.70, 0.09 L 0.86, 0.09 C 0.94, 0.09, 1, 0.15, 1, 0.23 L 1, 0.86 C 1, 0.94, 0.94, 1, 0.86, 1 L 0.14, 1 C 0.06, 1, 0, 0.94, 0, 0.86 L 0, 0.14 C 0, 0.06, 0.06, 0, 0.14, 0 Z" />
                  </clipPath>
                </defs>
              </svg>
              <div
                className="animate-pop relative w-[215px] h-[215px]"
                style={{ filter: "drop-shadow(0 14px 28px rgba(0, 0, 0, 0.65))" }}
              >
                <div className="absolute top-[5px] right-[24px] flex gap-1 z-10">
                  <span className="w-[5px] h-[5px] rounded-full bg-[#d1fe01]" />
                  <span className="w-[5px] h-[5px] rounded-full bg-[#d1fe01]" />
                  <span className="w-[5px] h-[5px] rounded-full bg-[#d1fe01]" />
                </div>
                <div
                  className="relative w-full h-full bg-[#0b0b0d] overflow-hidden"
                  style={{ clipPath: "url(#preview-j3-notched-clip)" }}
                >
                  <div className="w-full h-full bg-gradient-to-br from-zinc-700 via-zinc-800 to-zinc-950 flex items-center justify-center text-[#d1fe01]/65">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-20 h-20">
                      <path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2.25c-4.35 0-8 2.22-8 5.25V21h16v-1.5c0-3.03-3.65-5.25-8-5.25Z" />
                    </svg>
                  </div>
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        "linear-gradient(90deg, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.1) 45%, rgba(0,0,0,0.15) 100%), linear-gradient(0deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 48%)",
                    }}
                  />
                  <div
                    className="absolute left-3 top-4 bottom-[62px] text-[12px] font-extrabold uppercase tracking-[1.5px] whitespace-nowrap overflow-hidden text-ellipsis text-[#d1fe01]"
                    style={{
                      writingMode: "vertical-rl",
                      transform: "rotate(180deg)",
                      textShadow: "0 2px 10px rgba(0,0,0,0.85)",
                    }}
                  >
                    {user}
                  </div>
                  <div
                    className="absolute left-3 right-3 bottom-3 h-10 bg-[#d1fe01] rounded-[12px] flex items-center justify-center p-1"
                    style={{ boxShadow: "0 4px 18px rgba(209, 254, 1, 0.4)" }}
                  >
                    <div
                      className="w-full h-full border-2 border-[#fff700] rounded-[8px] flex items-center justify-center text-black text-lg font-extrabold tracking-[1.6px] uppercase leading-none"
                      style={{
                        boxShadow:
                          "0 0 10px rgba(255, 247, 0, 0.95), inset 0 0 8px rgba(255, 247, 0, 0.75)",
                      }}
                    >
                      Welcome
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        }
        if (templateId === "template-2") {
          return (
            <div
              key={triggerKey}
              className="animate-pop inline-flex items-center gap-3.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-sky-500/95 to-violet-600/95 shadow-xl shadow-sky-500/30"
            >
              <AvatarDot name={user} />
              <div>
                <div className="text-base font-extrabold text-white">✨ {user}</div>
                <div className="text-xs text-white/90">Masuk ke room LIVE sekarang</div>
              </div>
            </div>
          );
        }
        return (
          <div
            key={triggerKey}
            className="animate-slide inline-flex items-center gap-3 pl-3 pr-5 py-2.5 rounded-full bg-slate-900/85 border border-cyan-400/45 shadow-xl backdrop-blur-md"
          >
            <AvatarDot name={user} />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                Selamat Datang
              </div>
              <div className="text-sm font-bold text-white">{user} baru saja bergabung!</div>
            </div>
          </div>
        );
      }

      case "gift": {
        const giftName = String(sampleData.giftName || "Galaxy");
        const repeat = Number(sampleData.repeatCount || 3);
        const diamonds = Number(sampleData.diamonds || 3000);
        if (templateId === "template-8") {
          return (
            <div key={triggerKey} className="flex items-center justify-center w-full">
              <div style={{ transform: "scale(1.25)", transformOrigin: "center" }}>
                <div
                  className="animate-pop relative inline-block"
                  style={{
                    background: "transparent",
                    border: "none",
                    padding: "8px 10px",
                    filter: "drop-shadow(0 6px 16px rgba(30, 116, 189, 0.42))",
                  }}
                >
                  <span
                    style={{
                      position: "absolute",
                      top: "-6px",
                      right: "6px",
                      fontSize: "10px",
                      color: "#4f85ef",
                      pointerEvents: "none",
                    }}
                  >
                    ✦
                  </span>
                  <span
                    style={{
                      position: "absolute",
                      bottom: 0,
                      left: "4px",
                      width: "4px",
                      height: "4px",
                      borderRadius: "9999px",
                      background: "#1e74bd",
                      pointerEvents: "none",
                    }}
                  />
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "4px",
                      textAlign: "center",
                    }}
                  >
                    <span
                      className="av-base shrink-0 inline-flex items-center justify-center rounded-full overflow-hidden"
                      style={{
                        width: "42px",
                        height: "42px",
                        background: "linear-gradient(135deg, #1e74bd, #4f85ef)",
                        border: "1.5px solid rgba(255, 255, 255, 0.45)",
                      }}
                    >
                      <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%" }} fill="none">
                        <rect width="64" height="64" fill="url(#preview-ft8-gift-ag)" />
                        <defs>
                          <linearGradient id="preview-ft8-gift-ag" x1="0" y1="0" x2="64" y2="64">
                            <stop stopColor="#1e74bd" />
                            <stop offset="1" stopColor="#4f85ef" />
                          </linearGradient>
                        </defs>
                        <path d="M16 58c2-11 8-16 16-16s14 5 16 16H16z" fill="#eef6ff" />
                        <circle cx="32" cy="25" r="9.5" fill="#eef6ff" />
                      </svg>
                    </span>
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "flex-end",
                        gap: "3px",
                        height: "14px",
                        margin: "2px 0",
                      }}
                    >
                      <span
                        className="animate-pulse"
                        style={{ width: "2.5px", height: "11px", background: "#1e74bd", borderRadius: "2px" }}
                      />
                      <span
                        className="animate-pulse"
                        style={{ width: "2.5px", height: "14px", background: "#4f85ef", borderRadius: "2px" }}
                      />
                      <span
                        className="animate-pulse"
                        style={{ width: "2.5px", height: "9px", background: "#1e74bd", borderRadius: "2px" }}
                      />
                    </div>
                    <div
                      style={{
                        fontSize: "13px",
                        fontWeight: 800,
                        color: "#fff",
                        textShadow:
                          "0 2px 10px rgba(10, 25, 48, 0.9), 0 0 3px rgba(30, 116, 189, 0.8)",
                      }}
                    >
                      {user} • x{repeat}
                    </div>
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                        fontSize: "11px",
                        color: "#b9d4ff",
                        textShadow:
                          "0 2px 10px rgba(10, 25, 48, 0.9), 0 0 3px rgba(30, 116, 189, 0.8)",
                      }}
                    >
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#4f85ef"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="3" y="8" width="18" height="4" rx="1" />
                        <path d="M12 8v13" />
                        <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
                        <path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" />
                      </svg>
                      <span>{giftName}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        }
        if (templateId === "template-7") {
          return (
            <div key={triggerKey} className="flex items-center justify-center w-full">
              <div style={{ transform: "scale(1.2)", transformOrigin: "center" }}>
                <div
                  className="animate-pop relative inline-block"
                  style={{
                    background: "transparent",
                    border: "none",
                    padding: "8px 10px",
                    filter: "drop-shadow(0 6px 16px rgba(30, 116, 189, 0.42))",
                  }}
                >
                  <span
                    style={{
                      position: "absolute",
                      top: "-6px",
                      right: "6px",
                      fontSize: "10px",
                      color: "#4f85ef",
                      pointerEvents: "none",
                    }}
                  >
                    ✦
                  </span>
                  <span
                    style={{
                      position: "absolute",
                      bottom: 0,
                      left: "4px",
                      width: "4px",
                      height: "4px",
                      borderRadius: "9999px",
                      background: "#1e74bd",
                      pointerEvents: "none",
                    }}
                  />
                  <div style={{ display: "flex", alignItems: "center", gap: "11px" }}>
                    <span
                      className="av-base shrink-0 inline-flex items-center justify-center overflow-hidden"
                      style={{
                        width: "42px",
                        height: "42px",
                        clipPath: "polygon(50% 0%, 95% 25%, 95% 75%, 50% 100%, 5% 75%, 5% 25%)",
                        background: "linear-gradient(135deg, #1e74bd, #4f85ef)",
                        border: "1.5px solid rgba(255, 255, 255, 0.45)",
                      }}
                    >
                      <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%" }} fill="none">
                        <rect width="64" height="64" fill="url(#preview-tr7-gift-ag)" />
                        <defs>
                          <linearGradient id="preview-tr7-gift-ag" x1="0" y1="0" x2="64" y2="64">
                            <stop stopColor="#1e74bd" />
                            <stop offset="1" stopColor="#4f85ef" />
                          </linearGradient>
                        </defs>
                        <path d="M16 58c2-11 8-16 16-16s14 5 16 16H16z" fill="#eef6ff" />
                        <circle cx="32" cy="25" r="9.5" fill="#eef6ff" />
                      </svg>
                    </span>
                    <div>
                      <div
                        style={{
                          fontSize: "10px",
                          letterSpacing: "0.14em",
                          textTransform: "uppercase",
                          color: "#9fc2ff",
                          textShadow:
                            "0 2px 10px rgba(10, 25, 48, 0.9), 0 0 3px rgba(30, 116, 189, 0.8)",
                        }}
                      >
                        Gift Masuk
                      </div>
                      <div
                        style={{
                          fontSize: "14px",
                          fontWeight: 800,
                          color: "#fff",
                          textShadow:
                            "0 2px 10px rgba(10, 25, 48, 0.9), 0 0 3px rgba(30, 116, 189, 0.8)",
                        }}
                      >
                        {user}
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "5px",
                          fontSize: "12px",
                          color: "#d6e8ff",
                          textShadow:
                            "0 2px 10px rgba(10, 25, 48, 0.9), 0 0 3px rgba(30, 116, 189, 0.8)",
                        }}
                      >
                        <svg
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#4f85ef"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect x="3" y="8" width="18" height="4" rx="1" />
                          <path d="M12 8v13" />
                          <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
                          <path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" />
                        </svg>
                        <span>
                          {giftName} <strong>x{repeat}</strong>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        }
        if (templateId === "template-6") {
          return (
            <div key={triggerKey} className="flex items-center justify-center w-full">
              <div style={{ transform: "scale(1.25)", transformOrigin: "center" }}>
                <div
                  className="animate-pop relative inline-block"
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "#ece7cf",
                    filter: "drop-shadow(0 6px 14px rgba(34, 35, 33, 0.55))",
                  }}
                >
                  <span
                    style={{
                      position: "absolute",
                      top: "-6px",
                      right: "8px",
                      fontSize: "10px",
                      color: "#ece7cf",
                      pointerEvents: "none",
                    }}
                  >
                    ✦
                  </span>
                  <span
                    style={{
                      position: "absolute",
                      bottom: 0,
                      left: "4px",
                      width: "4px",
                      height: "4px",
                      borderRadius: "9999px",
                      background: "#ece7cf",
                      pointerEvents: "none",
                    }}
                  />
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "4px",
                      textAlign: "center",
                    }}
                  >
                    <span
                      className="av-orb shrink-0 inline-flex items-center justify-center rounded-full overflow-hidden"
                      style={{
                        width: "42px",
                        height: "42px",
                        background: "#ece7cf",
                        border: "1.5px solid #ece7cf",
                      }}
                    >
                      <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%" }} fill="none">
                        <circle cx="32" cy="32" r="32" fill="#ece7cf" />
                        <path d="M16 57c2-10 8-15 16-15s14 5 16 15H16z" fill="#222321" />
                        <circle cx="32" cy="25" r="9" fill="#222321" />
                        <path
                          d="M23 24c2-6 16-6 18 0"
                          stroke="#ece7cf"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "flex-end",
                        gap: "3px",
                        height: "14px",
                        margin: "2px 0",
                      }}
                    >
                      <span
                        className="animate-pulse"
                        style={{ width: "2.5px", height: "10px", background: "#ece7cf", borderRadius: "2px" }}
                      />
                      <span
                        className="animate-pulse"
                        style={{ width: "2.5px", height: "14px", background: "#ece7cf", borderRadius: "2px" }}
                      />
                      <span
                        className="animate-pulse"
                        style={{ width: "2.5px", height: "9px", background: "#ece7cf", borderRadius: "2px" }}
                      />
                      <span
                        className="animate-pulse"
                        style={{ width: "2.5px", height: "13px", background: "#ece7cf", borderRadius: "2px" }}
                      />
                    </div>
                    <div
                      style={{
                        fontSize: "13px",
                        fontWeight: 800,
                        textShadow: "0 2px 10px #222321, 0 0 2px #222321",
                      }}
                    >
                      {user} • x{repeat}
                    </div>
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                        fontSize: "11px",
                        opacity: 0.88,
                        textShadow: "0 2px 10px #222321, 0 0 2px #222321",
                      }}
                    >
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#ece7cf"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="3" y="8" width="18" height="4" rx="1" />
                        <path d="M12 8v13" />
                        <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
                        <path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" />
                      </svg>
                      <span>{giftName}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        }
        if (templateId === "template-5") {
          return (
            <div key={triggerKey} className="flex items-center justify-center w-full">
              <div style={{ transform: "scale(1.25)", transformOrigin: "center" }}>
                <div
                  className="animate-pop relative inline-block"
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "#d2e6e3",
                    filter: "drop-shadow(0 6px 14px rgba(30, 41, 46, 0.55))",
                  }}
                >
                  <span
                    style={{
                      position: "absolute",
                      top: "-6px",
                      right: "8px",
                      fontSize: "10px",
                      color: "#d2e6e3",
                      pointerEvents: "none",
                    }}
                  >
                    ✦
                  </span>
                  <span
                    style={{
                      position: "absolute",
                      bottom: 0,
                      left: "4px",
                      width: "4px",
                      height: "4px",
                      borderRadius: "9999px",
                      background: "#d2e6e3",
                      pointerEvents: "none",
                    }}
                  />
                  <div
                    style={{
                      position: "relative",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      textAlign: "center",
                      padding: "6px 14px",
                    }}
                  >
                    <span
                      style={{
                        position: "absolute",
                        top: "-10px",
                        left: "50%",
                        transform: "translateX(-50%)",
                        fontSize: "52px",
                        fontWeight: 900,
                        lineHeight: 1,
                        opacity: 0.16,
                        letterSpacing: "-0.04em",
                        color: "#d2e6e3",
                        whiteSpace: "nowrap",
                        pointerEvents: "none",
                      }}
                    >
                      x{repeat}
                    </span>
                    <div
                      style={{
                        position: "relative",
                        zIndex: 2,
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <span
                        className="av-orb shrink-0 inline-flex items-center justify-center rounded-full overflow-hidden"
                        style={{
                          width: "42px",
                          height: "42px",
                          background: "#d2e6e3",
                          border: "1.5px solid #d2e6e3",
                        }}
                      >
                        <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%" }} fill="none">
                          <circle cx="32" cy="32" r="32" fill="#d2e6e3" />
                          <path d="M16 57c2-10 8-15 16-15s14 5 16 15H16z" fill="#1e292e" />
                          <circle cx="32" cy="25" r="9" fill="#1e292e" />
                          <path
                            d="M23 24c2-6 16-6 18 0"
                            stroke="#d2e6e3"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                        </svg>
                      </span>
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#d2e6e3"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="3" y="8" width="18" height="4" rx="1" />
                        <path d="M12 8v13" />
                        <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
                        <path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" />
                      </svg>
                    </div>
                    <div
                      style={{
                        position: "relative",
                        zIndex: 2,
                        fontSize: "13.5px",
                        fontWeight: 800,
                        marginTop: "4px",
                        textShadow: "0 2px 10px #1e292e, 0 0 2px #1e292e",
                      }}
                    >
                      {user}
                    </div>
                    <div
                      style={{
                        position: "relative",
                        zIndex: 2,
                        fontSize: "11px",
                        opacity: 0.9,
                        textShadow: "0 2px 10px #1e292e, 0 0 2px #1e292e",
                      }}
                    >
                      kirim {giftName} <strong>x{repeat}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        }
        if (templateId === "template-2") {
          return (
            <div
              key={triggerKey}
              className="animate-pop inline-flex items-center gap-4 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-pink-500/95 via-indigo-500/95 to-cyan-500/95 shadow-xl shadow-pink-500/30"
            >
              <AvatarDot name={user} />
              <div>
                <div className="text-base font-black text-white">{user}</div>
                <div className="text-xs text-pink-50">
                  💎 {giftName} ({diamonds.toLocaleString("id-ID")} Koin)
                </div>
              </div>
              <div className="bg-slate-950/40 px-3 py-1 rounded-full font-black text-lg text-white">
                ×{repeat}
              </div>
            </div>
          );
        }
        return (
          <div
            key={triggerKey}
            className="animate-pop inline-flex items-center gap-4 px-6 py-4 rounded-2xl bg-gradient-to-br from-slate-900/95 to-purple-950/95 border-2 border-amber-400 shadow-xl shadow-amber-500/25"
          >
            <AvatarDot name={user} />
            <div>
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-amber-400">
                🎁 Gift Masuk
              </div>
              <div className="text-base font-extrabold text-white">{user}</div>
              <div className="text-xs text-amber-200">
                Mengirim <b>{giftName}</b> ×{repeat}
              </div>
            </div>
            <div className="text-3xl font-black text-amber-400 pl-2">×{repeat}</div>
          </div>
        );
      }

      case "tap": {
        const likes = Number(sampleData.likeCount || 25);
        if (templateId === "template-2") {
          return (
            <div
              key={triggerKey}
              className="animate-pop inline-flex items-center gap-3.5 px-5 py-3 rounded-2xl bg-slate-900/85 border border-rose-500/50 shadow-xl"
            >
              <AvatarDot name={user} />
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-rose-300">
                  Tap Layar Combo
                </div>
                <div className="text-sm font-extrabold text-white">{user}</div>
              </div>
              <div className="text-xl font-black text-rose-400 ml-2">❤️ +{likes}</div>
            </div>
          );
        }
        return (
          <div key={triggerKey} className="relative h-32 w-full flex items-center justify-center">
            <div className="animate-float-heart inline-flex items-center gap-2 px-4 py-2 rounded-full bg-rose-500/95 text-white text-sm font-bold shadow-lg shadow-rose-500/40">
              <span>❤️</span>
              <span>
                {user} +{likes}
              </span>
            </div>
          </div>
        );
      }

      case "share": {
        if (templateId === "template-2") {
          return (
            <div
              key={triggerKey}
              className="animate-pop inline-flex items-center gap-3 px-5 py-3 rounded-full bg-gradient-to-r from-emerald-600 to-cyan-500 shadow-lg shadow-emerald-500/35"
            >
              <AvatarDot name={user} />
              <div className="text-sm font-extrabold text-white">
                🚀 {user} membagikan siaran!
              </div>
            </div>
          );
        }
        return (
          <div
            key={triggerKey}
            className="animate-slide inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-slate-900/85 border border-emerald-400/35 border-l-4 border-l-emerald-400 shadow-xl"
          >
            <AvatarDot name={user} />
            <div>
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400">
                🔗 Terima Kasih Sudah Share
              </div>
              <div className="text-sm font-bold text-white">{user} membagikan LIVE ini!</div>
            </div>
          </div>
        );
      }

      case "follow": {
        if (templateId === "template-2") {
          return (
            <div
              key={triggerKey}
              className="animate-slide inline-flex items-center gap-3.5 px-5 py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-pink-500 shadow-xl shadow-violet-500/35"
            >
              <AvatarDot name={user} />
              <div>
                <div className="text-sm font-black text-white">+1 FOLLOW • {user}</div>
                <div className="text-xs text-white/85">Selamat bergabung di komunitas!</div>
              </div>
            </div>
          );
        }
        return (
          <div
            key={triggerKey}
            className="animate-pop inline-flex items-center gap-3.5 px-5 py-3.5 rounded-2xl bg-slate-900/85 border border-purple-400/50 shadow-xl"
          >
            <AvatarDot name={user} />
            <div>
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-purple-300">
                ⭐ Follower Baru
              </div>
              <div className="text-base font-extrabold text-white">{user}</div>
              <div className="text-xs text-slate-300">Terima kasih sudah follow!</div>
            </div>
          </div>
        );
      }

      case "top_like": {
        if (templateId === "template-2") {
          return (
            <div key={triggerKey} className="flex flex-wrap gap-2.5 justify-center">
              {leaders.slice(0, 3).map((item, idx) => (
                <div
                  key={item.user}
                  className="animate-pop px-4 py-2.5 rounded-xl bg-gradient-to-br from-rose-500/90 to-orange-500/90 shadow-lg"
                >
                  <div className="text-[10px] font-black text-white/90">#{idx + 1} TOP LIKE</div>
                  <div className="text-sm font-extrabold text-white">{item.user}</div>
                  <div className="text-xs text-rose-50">
                    ❤️ {item.total.toLocaleString("id-ID")}
                  </div>
                </div>
              ))}
            </div>
          );
        }
        const medals = ["🥇", "🥈", "🥉"];
        return (
          <div
            key={triggerKey}
            className="w-full max-w-xs p-4 rounded-2xl bg-slate-900/90 border border-rose-500/40 shadow-xl"
          >
            <div className="text-xs font-extrabold uppercase tracking-wider text-rose-400 mb-3">
              ❤️ Top Like LIVE
            </div>
            <div className="flex flex-col gap-2">
              {leaders.slice(0, 3).map((item, idx) => (
                <div
                  key={item.user}
                  className="animate-slide flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white/5"
                >
                  <span className="w-5 text-center">{medals[idx] || idx + 1}</span>
                  <AvatarDot name={item.user} />
                  <span className="flex-1 text-xs font-bold text-white truncate">{item.user}</span>
                  <span className="text-xs font-extrabold text-rose-300">
                    {item.total.toLocaleString("id-ID")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case "top_gift": {
        if (templateId === "template-2") {
          return (
            <div key={triggerKey} className="flex flex-wrap gap-2.5 justify-center">
              {leaders.slice(0, 3).map((item, idx) => (
                <div
                  key={item.user}
                  className="animate-pop px-4 py-2.5 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 shadow-lg"
                >
                  <div className="text-[10px] font-black">VIP #{idx + 1}</div>
                  <div className="text-sm font-black">{item.user}</div>
                  <div className="text-xs font-bold">
                    💎 {item.total.toLocaleString("id-ID")} Koin
                  </div>
                </div>
              ))}
            </div>
          );
        }
        const crowns = ["👑", "🥈", "🥉"];
        return (
          <div
            key={triggerKey}
            className="w-full max-w-xs p-4 rounded-2xl bg-gradient-to-b from-indigo-950/95 to-slate-900/95 border border-amber-400/50 shadow-xl"
          >
            <div className="text-xs font-extrabold uppercase tracking-wider text-amber-400 mb-3">
              👑 Top Gift Sultan
            </div>
            <div className="flex flex-col gap-2">
              {leaders.slice(0, 3).map((item, idx) => (
                <div
                  key={item.user}
                  className="animate-slide flex items-center gap-2.5 px-3 py-2 rounded-xl bg-amber-400/10 border border-amber-400/20"
                >
                  <span className="w-5 text-center">{crowns[idx] || idx + 1}</span>
                  <AvatarDot name={item.user} />
                  <span className="flex-1 text-xs font-bold text-white truncate">{item.user}</span>
                  <span className="text-xs font-extrabold text-amber-300">
                    💎 {item.total.toLocaleString("id-ID")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      }
    }
  };

  return (
    <div className="relative w-full h-full min-h-[360px] rounded-2xl border border-slate-800 bg-[radial-gradient(circle_at_top_right,#1e293b_0%,#070b14_70%)] overflow-hidden flex flex-col">
      {/* Grid transparan ala OBS Preview */}
      <div
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(45deg, #94a3b8 25%, transparent 25%), linear-gradient(-45deg, #94a3b8 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #94a3b8 75%), linear-gradient(-45deg, transparent 75%, #94a3b8 75%)",
          backgroundSize: "20px 20px",
          backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0",
        }}
      />
      <div className="relative z-10 flex items-center justify-between px-4 py-2.5 border-b border-slate-800/80 bg-slate-950/60">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
          <span className="text-xs font-semibold text-slate-300">
            Live Preview OBS ({overlayType.replace("_", " ").toUpperCase()} • {templateId})
          </span>
        </div>
        <span className="text-[11px] px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
          Transparan 16:9
        </span>
      </div>
      <div className="relative z-10 flex-1 p-6 flex items-center justify-center">
        {renderStage()}
      </div>
    </div>
  );
};
