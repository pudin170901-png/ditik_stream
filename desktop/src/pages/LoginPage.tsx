import React, { useState } from "react";
import { KeyRound, ArrowRight, ShieldCheck, AlertCircle } from "lucide-react";
import { DiTikLogo } from "../components/common/DiTikLogo";
import { api, saveSession, VPS_DOMAIN } from "../services/api";
import type { AuthUser } from "../types";

interface LoginPageProps {
  onSuccess: (user: AuthUser) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onSuccess }) => {
  const [licenseKey, setLicenseKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleaned = licenseKey.trim().toLowerCase();
    if (!cleaned) {
      setError("Masukkan kode lisensi terlebih dahulu.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.login(cleaned);
      saveSession(res.token, res.user);
      onSuccess(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal login. Periksa kode lisensi Anda.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#070b14] relative overflow-hidden flex items-center justify-center p-6">
      {/* Glow background */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-rose-500/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-md bg-[#0c1220]/90 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl">
        <div className="flex justify-center mb-6">
          <DiTikLogo size={48} subtitle="TikTok Live Overlay Studio" />
        </div>

        <div className="text-center mb-7">
          <h1 className="text-xl font-extrabold text-white">Masuk ke DiTik</h1>
          <p className="text-xs text-slate-400 mt-1.5">
            Masukkan kode lisensi Member atau Admin untuk memulai.
          </p>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-xs font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              Kode Lisensi
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={licenseKey}
                onChange={(e) => setLicenseKey(e.target.value.toLowerCase())}
                placeholder="zas-xxxxxxxx"
                autoComplete="off"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950/80 border border-slate-700/80 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-rose-500 hover:opacity-95 disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 transition-all"
          >
            <span>{loading ? "Memverifikasi..." : "Masuk Aplikasi"}</span>
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Server Terenkripsi
          </span>
          <span className="font-mono text-slate-400">{VPS_DOMAIN.replace("https://", "")}</span>
        </div>
      </div>
    </div>
  );
};
