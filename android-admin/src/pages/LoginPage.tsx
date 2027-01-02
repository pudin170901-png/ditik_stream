import React, { useState } from "react";
import { KeyRound, ShieldCheck, ArrowRight, Loader2 } from "lucide-react";
import { api, APP_VERSION, saveSession } from "../services/api";
import type { AuthUser } from "../types";

interface LoginPageProps {
  onSuccess: (user: AuthUser) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onSuccess }) => {
  const [licenseKey, setLicenseKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = licenseKey.trim();
    if (!trimmed) {
      setError("Masukkan kode lisensi admin terlebih dahulu.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await api.login(trimmed);
      saveSession(res.token, res.user);
      onSuccess(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center px-5 py-10 safe-top safe-bottom bg-[radial-gradient(ellipse_at_top,#122244_0%,#070b14_65%)]">
      <div className="w-full max-w-sm mx-auto space-y-6">
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-20 h-20 rounded-3xl bg-slate-900/90 border border-cyan-500/35 shadow-2xl shadow-cyan-500/15 flex items-center justify-center p-2.5">
            <img src="./icon.png" alt="DiTik Admin" className="w-full h-full object-contain rounded-2xl" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-[10px] font-bold text-cyan-300 uppercase tracking-wider mb-1.5">
              <ShieldCheck className="w-3 h-3" />
              <span>Admin Panel Android</span>
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">DiTik Admin</h1>
            <p className="text-xs text-slate-400 mt-1">
              Kelola member, lisensi, dan masa aktif langsung dari HP Android Anda.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-5 rounded-3xl bg-[#0c1220]/95 border border-slate-800 shadow-2xl space-y-4"
        >
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-2">
              Kode Lisensi Admin
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                autoComplete="off"
                autoCapitalize="none"
                value={licenseKey}
                onChange={(e) => {
                  setLicenseKey(e.target.value);
                  if (error) setError("");
                }}
                placeholder="Masukkan lisensi admin"
                className="w-full pl-10 pr-4 py-3.5 rounded-2xl bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          {error && (
            <div className="px-3.5 py-2.5 rounded-2xl bg-rose-500/15 border border-rose-500/35 text-xs font-semibold text-rose-200 leading-snug">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-500 text-white text-sm font-extrabold shadow-lg shadow-cyan-500/25 active:scale-[0.99] transition disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memverifikasi...</span>
              </>
            ) : (
              <>
                <span>Masuk Admin</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center text-[11px] text-slate-500">
          DiTik Admin Android v{APP_VERSION} • Khusus akun Role Admin
        </div>
      </div>
    </div>
  );
};
