import React from "react";
import { CheckCircle2, AlertCircle, Info } from "lucide-react";

export interface ToastMessage {
  id: number;
  type: "success" | "error" | "info";
  text: string;
}

export const ToastContainer: React.FC<{ toasts: ToastMessage[] }> = ({ toasts }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm">
      {toasts.map((t) => {
        const style =
          t.type === "success"
            ? "bg-emerald-950/95 border-emerald-500/40 text-emerald-100"
            : t.type === "error"
            ? "bg-rose-950/95 border-rose-500/40 text-rose-100"
            : "bg-slate-900/95 border-cyan-500/40 text-cyan-100";
        const Icon =
          t.type === "success" ? CheckCircle2 : t.type === "error" ? AlertCircle : Info;

        return (
          <div
            key={t.id}
            className={`animate-pop flex items-center gap-2.5 px-4 py-3 rounded-xl border backdrop-blur-md shadow-xl text-sm font-medium ${style}`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{t.text}</span>
          </div>
        );
      })}
    </div>
  );
};
