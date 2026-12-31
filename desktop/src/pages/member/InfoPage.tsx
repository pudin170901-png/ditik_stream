import React, { useState } from "react";
import {
  RefreshCw,
  Download,
  MapPin,
  Globe,
  Mail,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Server,
  GitBranch,
} from "lucide-react";
import { check } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";
import { openUrl } from "@tauri-apps/plugin-opener";
import { APP_VERSION, CREATOR_INFO, GITHUB_REPO, VPS_DOMAIN } from "../../services/api";
import { DiTikLogo } from "../../components/common/DiTikLogo";

interface InfoPageProps {
  onToast: (type: "success" | "error" | "info", text: string) => void;
}

interface UpdateInfoState {
  status: "idle" | "checking" | "up-to-date" | "available" | "installing" | "error";
  latestVersion?: string;
  notes?: string;
  releaseUrl?: string;
  message?: string;
}

export const InfoPage: React.FC<InfoPageProps> = ({ onToast }) => {
  const [updateState, setUpdateState] = useState<UpdateInfoState>({ status: "idle" });

  const handleCheckUpdate = async () => {
    setUpdateState({ status: "checking", message: "Memeriksa rilis terbaru di GitHub..." });

    try {
      const update = await check();
      if (update) {
        setUpdateState({
          status: "available",
          latestVersion: update.version,
          notes: update.body || "Pembaruan terbaru DiTik tersedia untuk diunduh.",
        });
        onToast("info", `Versi baru v${update.version} tersedia!`);
        return;
      }
      setUpdateState({
        status: "up-to-date",
        latestVersion: APP_VERSION,
        message: "Aplikasi DiTik Anda sudah menggunakan versi terbaru.",
      });
      onToast("success", "Aplikasi sudah versi terbaru.");
      return;
    } catch {
      try {
        const resp = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/releases/latest`, {
          headers: { Accept: "application/vnd.github+json" },
        });
        if (!resp.ok) {
          throw new Error("Belum ada rilis publik di GitHub atau repository belum diatur.");
        }
        const data = await resp.json();
        const tag = String(data.tag_name || "").replace(/^v/i, "");
        if (tag && tag !== APP_VERSION) {
          setUpdateState({
            status: "available",
            latestVersion: tag,
            notes: data.body || "Pembaruan terbaru tersedia di GitHub Releases.",
            releaseUrl: data.html_url,
          });
          onToast("info", `Versi baru v${tag} tersedia di GitHub!`);
        } else {
          setUpdateState({
            status: "up-to-date",
            latestVersion: APP_VERSION,
            message: "Aplikasi DiTik Anda sudah menggunakan versi terbaru.",
          });
          onToast("success", "Aplikasi sudah versi terbaru.");
        }
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Tidak dapat menjangkau GitHub Releases saat ini.";
        setUpdateState({ status: "error", message: msg });
        onToast("error", msg);
      }
    }
  };

  const handleInstallUpdate = async () => {
    if (updateState.releaseUrl) {
      try {
        await openUrl(updateState.releaseUrl);
      } catch {
        window.open(updateState.releaseUrl, "_blank");
      }
      return;
    }

    setUpdateState((prev) => ({
      ...prev,
      status: "installing",
      message: "Mengunduh & memasang pembaruan...",
    }));
    try {
      const update = await check();
      if (update) {
        await update.downloadAndInstall();
        await relaunch();
      }
    } catch {
      setUpdateState((prev) => ({
        ...prev,
        status: "error",
        message: "Gagal memasang pembaruan otomatis. Silakan unduh dari GitHub Releases.",
      }));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">Informasi Aplikasi</h1>
        <p className="text-xs text-slate-400 mt-1">
          Detail versi aplikasi, sinkronisasi pembaruan GitHub Releases, dan informasi pembuat DiTik.
        </p>
      </div>

      {/* Layout 2 Kolom Seimbang & Rapi */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Kiri (7 kolom): Versi & Cek Update */}
        <div className="lg:col-span-7 space-y-5">
          <div className="p-6 rounded-2xl bg-gradient-to-br from-[#0e1629] to-[#0a101d] border border-slate-800 shadow-xl space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-800/80">
              <DiTikLogo size={48} subtitle="TikTok Live Overlay Studio" />

              <button
                onClick={handleCheckUpdate}
                disabled={updateState.status === "checking" || updateState.status === "installing"}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 hover:opacity-95 disabled:opacity-50 text-white text-xs font-bold shadow-lg shadow-cyan-500/20 transition"
              >
                <RefreshCw
                  className={`w-4 h-4 ${updateState.status === "checking" ? "animate-spin" : ""}`}
                />
                <span>
                  {updateState.status === "checking" ? "Memeriksa..." : "Cek Update"}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/90">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Versi Aplikasi
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="text-xl font-extrabold text-cyan-300">v{APP_VERSION}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    Stabil
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/90">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Kanal Update GitHub</span>
                </div>
                <div className="mt-2 text-xs font-bold text-white font-mono truncate">
                  github.com/{GITHUB_REPO}
                </div>
              </div>
            </div>

            {/* Status Hasil Cek Update */}
            {updateState.status === "idle" && (
              <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 text-xs text-slate-400">
                Klik tombol <b className="text-slate-200">Cek Update</b> untuk memeriksa apakah ada rilis terbaru di GitHub Releases.
              </div>
            )}

            {updateState.status === "up-to-date" && (
              <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{updateState.message}</span>
              </div>
            )}

            {updateState.status === "available" && (
              <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/35 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-extrabold text-cyan-200 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    Update Tersedia: v{updateState.latestVersion}
                  </div>
                  <button
                    onClick={handleInstallUpdate}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh & Pasang</span>
                  </button>
                </div>
                {updateState.notes && (
                  <p className="text-xs text-slate-300 whitespace-pre-line leading-relaxed">
                    {updateState.notes}
                  </p>
                )}
              </div>
            )}

            {updateState.status === "error" && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs leading-relaxed">
                {updateState.message}
              </div>
            )}
          </div>
        </div>

        {/* Kanan (5 kolom): Pembuat Aplikasi & Info Server */}
        <div className="lg:col-span-5 space-y-5">
          <div className="p-6 rounded-2xl bg-[#0c1220] border border-slate-800 shadow-xl space-y-4">
            <div className="text-sm font-extrabold text-white pb-3 border-b border-slate-800/80">
              Alamat Pembuat Aplikasi
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-rose-500/15 border border-rose-500/25 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-rose-400" />
                </div>
                <div>
                  <div className="font-bold text-white">{CREATOR_INFO.brand}</div>
                  <div className="text-slate-400 mt-0.5 leading-relaxed">
                    {CREATOR_INFO.address}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/25 flex items-center justify-center shrink-0">
                  <Globe className="w-4 h-4 text-cyan-400" />
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Website Resmi</div>
                  <div className="font-mono font-semibold text-cyan-300">
                    {CREATOR_INFO.website}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/15 border border-indigo-500/25 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-indigo-400" />
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Kontak Dukungan</div>
                  <div className="font-semibold text-slate-200">{CREATOR_INFO.email}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#0c1220] border border-slate-800 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-slate-400 font-semibold">
                <Server className="w-4 h-4 text-cyan-400" />
                Server Sinkronisasi
              </span>
              <span className="font-mono text-emerald-300 font-bold">
                {VPS_DOMAIN.replace("https://", "")}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-slate-400 font-semibold">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Keamanan Overlay
              </span>
              <span className="text-slate-200 font-semibold">Token &amp; Auto-Expire</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
