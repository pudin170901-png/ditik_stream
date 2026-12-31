import React, { useEffect, useRef, useState } from "react";
import { Download, RefreshCw, Sparkles, X } from "lucide-react";
import { check, type Update } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";

interface AutoUpdateModalProps {
  onToast?: (type: "success" | "error" | "info", text: string) => void;
}

export const AutoUpdateModal: React.FC<AutoUpdateModalProps> = ({ onToast }) => {
  const [availableUpdate, setAvailableUpdate] = useState<Update | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [progressPct, setProgressPct] = useState<number | null>(null);
  const [statusText, setStatusText] = useState<string>("");
  const [errorText, setErrorText] = useState<string | null>(null);
  const checkedRef = useRef(false);

  useEffect(() => {
    if (checkedRef.current) return;
    checkedRef.current = true;

    const checkForUpdates = async () => {
      try {
        const update = await check();
        if (update) {
          setAvailableUpdate(update);
          onToast?.("info", `Pembaruan DiTik v${update.version} tersedia!`);
        }
      } catch {
        // Abaikan error saat startup (misal mode dev browser / offline / belum ada rilis)
      }
    };

    // Beri jeda singkat agar UI aplikasi tampil mulus dulu sebelum cek update
    const timer = window.setTimeout(checkForUpdates, 2500);
    return () => window.clearTimeout(timer);
  }, [onToast]);

  const handleInstall = async () => {
    if (!availableUpdate || installing) return;

    setInstalling(true);
    setErrorText(null);
    setProgressPct(0);
    setStatusText("Menyiapkan unduhan pembaruan...");

    let downloaded = 0;
    let contentLength = 0;

    try {
      await availableUpdate.downloadAndInstall((event) => {
        switch (event.event) {
          case "Started":
            contentLength = event.data.contentLength ?? 0;
            setStatusText("Mengunduh pembaruan...");
            break;
          case "Progress":
            downloaded += event.data.chunkLength;
            if (contentLength > 0) {
              const pct = Math.min(100, Math.round((downloaded / contentLength) * 100));
              setProgressPct(pct);
              setStatusText(`Mengunduh pembaruan... ${pct}%`);
            }
            break;
          case "Finished":
            setProgressPct(100);
            setStatusText("Memasang pembaruan & memulai ulang aplikasi...");
            break;
        }
      });

      await relaunch();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal memasang pembaruan otomatis. Coba lagi melalui menu Informasi.";
      setErrorText(msg);
      setInstalling(false);
      onToast?.("error", "Gagal memasang pembaruan otomatis.");
    }
  };

  if (!availableUpdate || dismissed) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-gradient-to-br from-[#0e1629] to-[#0a101d] border border-cyan-500/35 shadow-2xl shadow-cyan-950/40 p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white tracking-tight">
                Update Tersedia: v{availableUpdate.version}
              </h2>
              <p className="text-xs text-slate-400">
                Versi terbaru DiTik siap dipasang otomatis.
              </p>
            </div>
          </div>

          {!installing && (
            <button
              onClick={() => setDismissed(true)}
              aria-label="Tutup"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {availableUpdate.body && (
          <div className="max-h-40 overflow-y-auto rounded-xl bg-slate-950/80 border border-slate-800 p-3.5 text-xs text-slate-300 whitespace-pre-line leading-relaxed">
            {availableUpdate.body}
          </div>
        )}

        {installing && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-cyan-300 font-semibold">
              <span className="inline-flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                {statusText}
              </span>
              {progressPct !== null && <span>{progressPct}%</span>}
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-indigo-500 transition-all duration-200"
                style={{ width: `${progressPct ?? 15}%` }}
              />
            </div>
          </div>
        )}

        {errorText && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200">
            {errorText}
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-1">
          {!installing && (
            <button
              onClick={() => setDismissed(true)}
              className="px-4 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 text-xs font-semibold transition"
            >
              Nanti Saja
            </button>
          )}
          <button
            onClick={handleInstall}
            disabled={installing}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 hover:opacity-95 disabled:opacity-60 text-white text-xs font-extrabold shadow-lg shadow-cyan-500/20 transition"
          >
            <Download className="w-4 h-4" />
            <span>{installing ? "Memasang..." : "Update Sekarang"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
