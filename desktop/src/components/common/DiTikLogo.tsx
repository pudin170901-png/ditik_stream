import React from "react";
import logoUrl from "../../assets/ditik-logo.svg";

interface DiTikLogoProps {
  size?: number;
  showText?: boolean;
  subtitle?: string;
}

export const DiTikLogo: React.FC<DiTikLogoProps> = ({
  size = 38,
  showText = true,
  subtitle = "Live Overlay Studio",
}) => {
  return (
    <div className="flex items-center gap-3 select-none">
      <img
        src={logoUrl}
        alt="DiTik Logo"
        style={{ width: size, height: size }}
        className="rounded-xl shadow-lg shadow-cyan-500/20"
      />
      {showText && (
        <div className="leading-tight">
          <div className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-cyan-300 via-indigo-300 to-rose-400 bg-clip-text text-transparent">
            DiTik
          </div>
          {subtitle && (
            <div className="text-[11px] font-medium text-slate-400 tracking-wide">
              {subtitle}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
