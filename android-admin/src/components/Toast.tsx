import React from "react";
import { CheckCircle2, AlertCircle, Info } from "lucide-react";
import type { ToastMessage } from "../types";

interface ToastContainerProps {
  toasts: ToastMessage[];
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-3 left-3 right-3 z-50 flex flex-col gap-2 pointer-events-none safe-top">
      {toasts.map((t) => {
        const cls =
          t.type === "success"
            ? "bg-emerald-950/95 border-emerald-500/50 text-emerald-100"
            : t.type === "error"
              ? "bg-rose-950/95 border-rose-500/50 text-rose-100"
              : "bg-slate-900/95 border-cyan-500/50 text-cyan-100";
        const Icon =
          t.type === "success" ? CheckCircle2 : t.type === "error" ? AlertCircle : Info;

        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border shadow-2xl backdrop-blur-md text-xs font-semibold ${cls}`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="leading-snug">{t.text}</span>
          </div>
        );
      })}
    </div>
  );
};
