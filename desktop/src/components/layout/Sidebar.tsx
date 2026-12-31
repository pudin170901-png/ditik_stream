import React from "react";
import {
  LayoutDashboard,
  Layers,
  Type,
  Music,
  FileText,
  Mic,
  Info,
  Users,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { DiTikLogo } from "../common/DiTikLogo";
import type { AuthUser } from "../../types";
import { daysRemaining } from "../../utils/format";

export type NavKey =
  | "admin_members"
  | "dashboard"
  | "overlay"
  | "running_text"
  | "music_request"
  | "music_lyric"
  | "auto_caption"
  | "info";

interface SidebarProps {
  user: AuthUser;
  activeNav: NavKey;
  onSelect: (nav: NavKey) => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  user,
  activeNav,
  onSelect,
  onLogout,
}) => {
  const isAdmin = user.role === "admin";
  const remaining = daysRemaining(user.expired_at);

  const memberItems: Array<{ key: NavKey; label: string; icon: React.ElementType }> = [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "overlay", label: "Overlay", icon: Layers },
    { key: "running_text", label: "Running Text", icon: Type },
    { key: "music_request", label: "Music Request", icon: Music },
    { key: "music_lyric", label: "Music Lyric", icon: FileText },
    { key: "auto_caption", label: "Auto Caption", icon: Mic },
    { key: "info", label: "Informasi", icon: Info },
  ];

  // Role Admin hanya menampilkan Data Member
  const adminItems: Array<{ key: NavKey; label: string; icon: React.ElementType }> = [
    { key: "admin_members", label: "Data Member", icon: Users },
  ];

  const items = isAdmin ? adminItems : memberItems;

  return (
    <aside className="w-64 shrink-0 bg-[#0a101d] border-r border-slate-800/80 flex flex-col justify-between p-4 select-none">
      <div>
        <div className="px-2 pt-1 pb-5 border-b border-slate-800/80">
          <DiTikLogo subtitle={isAdmin ? "Admin Panel" : "Live Overlay Studio"} />
        </div>

        {/* Profil singkat */}
        <div className="mt-4 mb-5 p-3 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-bold text-slate-100 truncate">{user.name}</div>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                isAdmin
                  ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                  : "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30"
              }`}
            >
              {user.role}
            </span>
          </div>
          {!isAdmin && (
            <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>
                {remaining !== null && remaining > 0
                  ? `Aktif • ${remaining} hari lagi`
                  : "Lisensi Aktif"}
              </span>
            </div>
          )}
        </div>

        {/* Navigasi */}
        <nav className="flex flex-col gap-1.5">
          {items.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.key;
            return (
              <button
                key={item.key}
                onClick={() => onSelect(item.key)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  active
                    ? "bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-200 border border-cyan-500/35 shadow-sm"
                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-cyan-400" : "text-slate-500"}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tombol Logout untuk Member & Admin (akan disembunyikan nanti saat mode 1-PC lock penuh) */}
      <div className="pt-4 border-t border-slate-800/80">
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};
