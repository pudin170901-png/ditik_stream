import React, { useCallback, useEffect, useRef, useState } from "react";
import type { PluginListenerHandle } from "@capacitor/core";
import {
  Download,
  X,
  Sparkles,
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import type { UpdateInfo } from "../types";
import { formatBytes, formatDateId } from "../utils/format";
import { ApkUpdater, isNativeApkUpdaterAvailable } from "../plugins/apkUpdater";

type UpdatePhase = "idle" | "downloading" | "permission_required" | "ready" | "error";

interface AndroidUpdateModalProps {
  update: UpdateInfo | null;
  onClose: () => void;
}

export const AndroidUpdateModal: React.FC<AndroidUpdateModalProps> = ({ update, onClose }) => {
  const [phase, setPhase] = useState<UpdatePhase>("idle");
  const [percent, setPercent] = useState(0);
  const [downloadedBytes, setDownloadedBytes] = useState(0);
  const [totalBytes, setTotalBytes] = useState(0);
  const [downloadedPath, setDownloadedPath] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const cancellingRef = useRef(false);
  const listenerRef = useRef<PluginListenerHandle | null>(null);
  const resumingInstallRef = useRef(false);

  const removeProgressListener = useCallback(async () => {
    const active = listenerRef.current;
    listenerRef.current = null;
    if (active) {
      try {
        await active.remove();
      } catch {
        // abaikan
      }
    }
  }, []);

  useEffect(() => {
    cancellingRef.current = false;
    resumingInstallRef.current = false;
    setPhase("idle");
    setPercent(0);
    setDownloadedBytes(0);
    setTotalBytes(update?.apkSizeBytes || 0);
    setDownloadedPath("");
    setErrorMsg("");
    void removeProgressListener();

    return () => {
      void removeProgressListener();
    };
  }, [update, removeProgressListener]);

  const handleInstallExisting = useCallback(async () => {
    try {
      const res = await ApkUpdater.installDownloaded(
        downloadedPath ? { filePath: downloadedPath } : undefined
      );
      if (res.filePath) {
        setDownloadedPath(res.filePath);
      }
      if (res.status === "permission_required") {
        setPhase("permission_required");
      } else if (res.status === "installer_opened") {
        setPhase("ready");
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal membuka installer Android.");
      setPhase("error");
    }
  }, [downloadedPath]);

  useEffect(() => {
    if (!update || phase !== "permission_required" || !downloadedPath) return;
    if (!isNativeApkUpdaterAvailable()) return;

    const tryResumeInstall = async () => {
      if (document.hidden || resumingInstallRef.current) return;
      resumingInstallRef.current = true;
      try {
        const perm = await ApkUpdater.canInstallPackages();
        if (perm.granted) {
          await handleInstallExisting();
        }
      } catch {
        // biarkan user tetap bisa menekan "Pasang Sekarang"
      } finally {
        resumingInstallRef.current = false;
      }
    };

    const onVisibilityChange = () => {
      if (!document.hidden) {
        void tryResumeInstall();
      }
    };
    const onFocus = () => {
      void tryResumeInstall();
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("focus", onFocus);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("focus", onFocus);
    };
  }, [update, phase, downloadedPath, handleInstallExisting]);

  if (!update) return null;

  const openInBrowserFallback = () => {
    window.open(update.apkUrl, "_blank", "noopener,noreferrer");
  };

  const handleDownload = async () => {
    if (!isNativeApkUpdaterAvailable()) {
      openInBrowserFallback();
      return;
    }

    cancellingRef.current = false;
    setPhase("downloading");
    setPercent(0);
    setDownloadedBytes(0);
    setTotalBytes(update.apkSizeBytes || 0);
    setErrorMsg("");

    try {
      await removeProgressListener();
      listenerRef.current = await ApkUpdater.addListener("downloadProgress", (evt) => {
        setDownloadedBytes(evt.downloadedBytes);
        if (evt.totalBytes > 0) {
          setTotalBytes(evt.totalBytes);
        }
        setPercent(evt.percent);
      });

      const res = await ApkUpdater.downloadAndInstall({
        url: update.apkUrl,
        fileName: update.apkName || `DiTik-Admin-v${update.latestVersion}.apk`,
      });

      if (res.filePath) {
        setDownloadedPath(res.filePath);
      }

      if (res.status === "permission_required") {
        setPercent(100);
        setPhase("permission_required");
      } else if (res.status === "installer_opened") {
        setPercent(100);
        setPhase("ready");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal mengunduh pembaruan.";
      if (cancellingRef.current || msg.toLowerCase().includes("dibatalkan")) {
        setPhase("idle");
        setPercent(0);
        setDownloadedBytes(0);
      } else {
        setErrorMsg(msg);
        setPhase("error");
      }
    } finally {
      await removeProgressListener();
    }
  };

  const handleCancelDownload = async () => {
    cancellingRef.current = true;
    try {
      await ApkUpdater.cancelDownload();
    } catch {
      // abaikan
    }
    setPhase("idle");
    setPercent(0);
    setDownloadedBytes(0);
  };

  const handleOpenPermissionSettings = async () => {
    try {
      await ApkUpdater.openInstallPermissionSettings();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal membuka pengaturan izin Android.");
      setPhase("error");
    }
  };

  const isDownloading = phase === "downloading";
  const displayTotal = totalBytes > 0 ? totalBytes : update.apkSizeBytes;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm px-3 pt-3"
      style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom, 0px))" }}
    >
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
            disabled={isDownloading}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none"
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

          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 max-h-36 overflow-y-auto">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Catatan Rilis
            </div>
            <p className="text-xs text-slate-200 whitespace-pre-line leading-relaxed">
              {update.notes}
            </p>
          </div>

          {phase === "idle" && (
            <>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Unduhan dan pembaruan dilakukan langsung di dalam aplikasi tanpa membuka browser.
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
                  onClick={() => void handleDownload()}
                  className="flex-[1.5] inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-500 text-white text-xs font-extrabold shadow-lg shadow-cyan-500/25 active:scale-[0.99]"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh &amp; Update</span>
                </button>
              </div>
            </>
          )}

          {phase === "downloading" && (
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-cyan-500/30 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-cyan-300">Mengunduh pembaruan...</span>
                  <span className="text-white tabular-nums">
                    {percent >= 0 ? `${percent}%` : "..."}
                  </span>
                </div>

                <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                  {percent >= 0 ? (
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500 transition-[width] duration-150"
                      style={{ width: `${Math.max(2, Math.min(100, percent))}%` }}
                    />
                  ) : (
                    <div className="h-full w-full rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500 animate-pulse" />
                  )}
                </div>

                <div className="text-[11px] text-slate-400 tabular-nums">
                  {formatBytes(downloadedBytes)}
                  {displayTotal > 0 ? ` / ${formatBytes(displayTotal)}` : ""}
                </div>
              </div>

              <button
                type="button"
                onClick={() => void handleCancelDownload()}
                className="w-full py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold active:scale-[0.99]"
              >
                Batalkan Unduhan
              </button>
            </div>
          )}

          {phase === "permission_required" && (
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/35 flex items-start gap-2.5">
                <ShieldAlert className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-100 leading-relaxed">
                  Unduhan selesai! Aktifkan izin <b>&quot;Izinkan dari sumber ini&quot;</b> untuk
                  DiTik Admin (hanya 1 kali), lalu kembali ke aplikasi.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => void handleOpenPermissionSettings()}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-500 text-white text-xs font-extrabold shadow-lg shadow-cyan-500/25 active:scale-[0.99]"
                >
                  <ShieldAlert className="w-4 h-4" />
                  <span>Buka Pengaturan Izin</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleInstallExisting()}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold active:scale-[0.99]"
                >
                  <Download className="w-4 h-4" />
                  <span>Pasang Sekarang</span>
                </button>
              </div>
            </div>
          )}

          {phase === "ready" && (
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/35 flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                <p className="text-xs text-emerald-100 leading-relaxed">
                  Installer Android telah dibuka. Ketuk <b>Perbarui</b> untuk menyelesaikan
                  pembaruan.
                </p>
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => void handleInstallExisting()}
                  className="flex-[1.5] inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 text-xs font-extrabold active:scale-[0.99]"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Buka Installer Lagi</span>
                </button>
              </div>
            </div>
          )}

          {phase === "error" && (
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/35 flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-rose-300 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-rose-200">Pembaruan Gagal</div>
                  <p className="text-[11px] text-rose-100/90 leading-relaxed">
                    {errorMsg || "Terjadi kesalahan saat mengunduh atau membuka pembaruan."}
                  </p>
                </div>
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => void handleDownload()}
                  className="flex-[1.5] inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-500 text-white text-xs font-extrabold shadow-lg shadow-cyan-500/25 active:scale-[0.99]"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Coba Lagi</span>
                </button>
              </div>

              <button
                type="button"
                onClick={openInBrowserFallback}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-[11px] font-semibold text-slate-400 hover:text-cyan-300 transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Unduh via Browser</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
