import React from "react";
import { Download, X, Sparkles } from "lucide-react";
import type { UpdateInfo } from "../types";
import { formatBytes, formatDateId } from "../utils/format";

interface AndroidUpdateModalProps {
  update: UpdateInfo | null;
  onClose: () => void;
}

export const AndroidUpdateModal: React.FC<AndroidUpdateModalProps> = ({ update, onClose }) => {
  if (!update) return null;

  const handleDownload = () => {
    window.open(update.apkUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-3 safe-bottom">
      <div className="animate-sheet-up w-full max-w-md rounded-3xl bg-[#0c1220] border border-cyan-500/35 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-gradient-to-r from-cyan-500/10 to-indigo-500/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-white">Update Tersedia!</h2>
              <p className="text-[11px] text-cyan-300 font-semibold">
                v{update.currentVersion} → v{update.latestVersion}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
            {update.apkSizeBytes > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 font-semibold text-slate-300">
                {formatBytes(update.apkSizeBytes)}
              </span>
            )}
            {update.publishedAt && (
              <span className="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800">
                Rilis {formatDateId(update.publishedAt)}
              </span>
            )}
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 max-h-40 overflow-y-auto">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Catatan Rilis
            </div>
            <p className="text-xs text-slate-200 whitespace-pre-line leading-relaxed">
              {update.notes}
            </p>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed">
            Setelah APK selesai diunduh, buka file unduhan lalu ketuk <b>Perbarui / Install</b> untuk
            langsung memperbarui tanpa logout.
          </p>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
            >
              Nanti Saja
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="flex-[1.5] inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-500 text-white text-xs font-extrabold shadow-lg shadow-cyan-500/25 active:scale-[0.99]"
            >
              <Download className="w-4 h-4" />
              <span>Unduh &amp; Update</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
