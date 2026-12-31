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
        if (templateId === "template-3") {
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
