import React, { useEffect, useMemo, useState } from "react";
import {
  Plus,
  CalendarPlus,
  Pencil,
  Trash2,
  Copy,
  Search,
  X,
  RefreshCw,
  LogOut,
  Download,
  Users,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { api, APP_VERSION } from "../services/api";
import type { AuthUser, MemberItem } from "../types";
import { copyToClipboard, daysRemaining, formatDateId, toInputDate } from "../utils/format";

interface AdminMembersPageProps {
  user: AuthUser;
  onLogout: () => void;
  onCheckUpdate: (manual: boolean) => void;
  checkingUpdate: boolean;
  onToast: (type: "success" | "error" | "info", text: string) => void;
}

type StatusFilter = "all" | "active" | "expired" | "suspended";

function getEffectiveStatus(m: MemberItem): "active" | "expired" | "suspended" {
  if (m.status === "suspended") return "suspended";
  const left = daysRemaining(m.expired_at);
  if (m.status === "expired" || (left !== null && left <= 0)) return "expired";
  return "active";
}

export const AdminMembersPage: React.FC<AdminMembersPageProps> = ({
  user,
  onLogout,
  onCheckUpdate,
  checkingUpdate,
  onToast,
}) => {
  const [members, setMembers] = useState<MemberItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [saving, setSaving] = useState(false);

  // Modal Tambah
  const [showAdd, setShowAdd] = useState(false);
  const [addName, setAddName] = useState("");
  const [addExpired, setAddExpired] = useState(toInputDate(null, 30));
  const [createdMember, setCreatedMember] = useState<MemberItem | null>(null);

  // Modal Edit
  const [editTarget, setEditTarget] = useState<MemberItem | null>(null);
  const [editName, setEditName] = useState("");
  const [editExpired, setEditExpired] = useState("");
  const [editStatus, setEditStatus] = useState<"active" | "suspended">("active");

  // Modal Perpanjang
  const [extendTarget, setExtendTarget] = useState<MemberItem | null>(null);
  const [extendDays, setExtendDays] = useState(30);

  // Modal Hapus
  const [deleteTarget, setDeleteTarget] = useState<MemberItem | null>(null);

  const loadMembers = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await api.listMembers();
      setMembers(res.members || []);
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Gagal memuat data member.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadMembers();
  }, []);

  const stats = useMemo(() => {
    let active = 0;
    let expired = 0;
    let suspended = 0;
    for (const m of members) {
      const st = getEffectiveStatus(m);
      if (st === "active") active += 1;
      else if (st === "expired") expired += 1;
      else suspended += 1;
    }
    return { total: members.length, active, expired, suspended };
  }, [members]);

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      const st = getEffectiveStatus(m);
      if (filter !== "all" && st !== filter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.license_key.toLowerCase().includes(q) ||
        (m.tiktok_username || "").toLowerCase().includes(q)
      );
    });
  }, [members, search, filter]);

  const handleCopy = async (text: string, label: string) => {
    const ok = await copyToClipboard(text);
    onToast(ok ? "success" : "error", ok ? `${label} berhasil disalin!` : "Gagal menyalin teks.");
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addName.trim() || !addExpired) return;
    setSaving(true);
    try {
      const res = await api.createMember({
        name: addName.trim(),
        expired_at: addExpired,
      });
      setCreatedMember(res.member);
      setAddName("");
      setAddExpired(toInputDate(null, 30));
      onToast("success", `Member ${res.member.name} berhasil dibuat!`);
      void loadMembers(true);
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Gagal menambah member.");
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (m: MemberItem) => {
    setEditTarget(m);
    setEditName(m.name);
    setEditExpired(toInputDate(m.expired_at));
    setEditStatus(m.status === "suspended" ? "suspended" : "active");
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget || !editName.trim() || !editExpired) return;
    setSaving(true);
    try {
      await api.updateMember(editTarget.id, {
        name: editName.trim(),
        expired_at: editExpired,
        status: editStatus,
      });
      onToast("success", "Data member berhasil diperbarui.");
      setEditTarget(null);
      void loadMembers(true);
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Gagal memperbarui member.");
    } finally {
      setSaving(false);
    }
  };

  const handleExtend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!extendTarget || extendDays <= 0) return;
    setSaving(true);
    try {
      const res = await api.extendMember(extendTarget.id, { days: extendDays });
      onToast(
        "success",
        `${extendTarget.name} diperpanjang sampai ${formatDateId(res.expired_at)}.`
      );
      setExtendTarget(null);
      void loadMembers(true);
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Gagal memperpanjang masa aktif.");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await api.deleteMember(deleteTarget.id);
      onToast("success", `Member ${deleteTarget.name} berhasil dihapus.`);
      setDeleteTarget(null);
      void loadMembers(true);
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Gagal menghapus member.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#070b14] text-slate-100"
      style={{ paddingBottom: "calc(6.5rem + env(safe-area-inset-bottom, 0px))" }}
    >
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-[#070b14]/90 backdrop-blur-lg border-b border-slate-800/80 safe-top">
        <div className="px-4 py-3 flex items-center justify-between gap-2 max-w-2xl mx-auto">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="./icon.png"
              alt="DiTik"
              className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 object-contain p-0.5 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-white truncate leading-tight">
                DiTik Admin
              </div>
              <div className="text-[10px] text-slate-400 truncate">
                {user.name} • v{APP_VERSION}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onCheckUpdate(true)}
              disabled={checkingUpdate}
              title="Cek Update"
              className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-cyan-300 active:scale-95 disabled:opacity-50"
            >
              <Download className={`w-4 h-4 ${checkingUpdate ? "animate-bounce" : ""}`} />
            </button>
            <button
              type="button"
              onClick={() => void loadMembers()}
              disabled={loading}
              title="Refresh"
              className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 active:scale-95 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              type="button"
              onClick={onLogout}
              title="Logout"
              className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 active:scale-95"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="px-4 py-4 space-y-3.5 max-w-2xl mx-auto">
        {/* Ringkasan Statistik */}
        <div className="grid grid-cols-3 gap-2">
          <div className="p-3 rounded-2xl bg-[#0c1220] border border-slate-800">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase">
              <Users className="w-3.5 h-3.5 text-cyan-400" />
              <span>Total</span>
            </div>
            <div className="text-xl font-extrabold text-white mt-1">{stats.total}</div>
          </div>
          <div className="p-3 rounded-2xl bg-[#0c1220] border border-slate-800">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Aktif</span>
            </div>
            <div className="text-xl font-extrabold text-emerald-300 mt-1">{stats.active}</div>
          </div>
          <div className="p-3 rounded-2xl bg-[#0c1220] border border-slate-800">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              <span>Non/Exp</span>
            </div>
            <div className="text-xl font-extrabold text-amber-300 mt-1">
              {stats.expired + stats.suspended}
            </div>
          </div>
        </div>

        {/* Pencarian */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, lisensi, atau @tiktok..."
            className="w-full pl-10 pr-9 py-3 rounded-2xl bg-[#0c1220] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400"
              aria-label="Hapus pencarian"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Chips */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {[
            { id: "all" as const, label: `Semua (${stats.total})` },
            { id: "active" as const, label: `Aktif (${stats.active})` },
            { id: "expired" as const, label: `Expired (${stats.expired})` },
            { id: "suspended" as const, label: `Nonaktif (${stats.suspended})` },
          ].map((chip) => {
            const active = filter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setFilter(chip.id)}
                className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap border transition ${
                  active
                    ? "bg-cyan-500/20 border-cyan-400/60 text-cyan-200"
                    : "bg-[#0c1220] border-slate-800 text-slate-400"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Daftar Kartu Member */}
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">Memuat data member...</div>
        ) : filteredMembers.length === 0 ? (
          <div className="py-12 px-4 text-center rounded-3xl bg-[#0c1220] border border-slate-800">
            <div className="text-sm font-bold text-slate-300">Tidak ada member ditemukan</div>
            <p className="text-xs text-slate-500 mt-1">
              Ubah kata kunci/filter atau tekan tombol + Tambah untuk membuat member baru.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredMembers.map((m) => {
              const eff = getEffectiveStatus(m);
              const left = daysRemaining(m.expired_at);
              const badgeClass =
                eff === "active"
                  ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/35"
                  : eff === "suspended"
                    ? "bg-rose-500/15 text-rose-300 border-rose-500/35"
                    : "bg-amber-500/15 text-amber-300 border-amber-500/35";
              const badgeLabel =
                eff === "active" ? "Aktif" : eff === "suspended" ? "Nonaktif" : "Expired";

              return (
                <div
                  key={m.id}
                  className="p-4 rounded-3xl bg-[#0c1220] border border-slate-800 shadow-lg space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-base font-extrabold text-white truncate">{m.name}</h3>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Exp: <span className="text-slate-200 font-semibold">{formatDateId(m.expired_at)}</span>
                        {left !== null && (
                          <span
                            className={`ml-1.5 font-semibold ${
                              left <= 0
                                ? "text-rose-400"
                                : left <= 5
                                  ? "text-amber-300"
                                  : "text-emerald-300"
                            }`}
                          >
                            ({left <= 0 ? "Habis" : `${left} hr lagi`})
                          </span>
                        )}
                      </div>
                      {m.tiktok_username && (
                        <div className="text-[11px] text-cyan-300 mt-0.5">@{m.tiktok_username}</div>
                      )}
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full border text-[10px] font-extrabold uppercase tracking-wider shrink-0 ${badgeClass}`}
                    >
                      {badgeLabel}
                    </span>
                  </div>

                  {/* Baris Lisensi + Salin 1 Ketuk */}
                  <button
                    type="button"
                    onClick={() => void handleCopy(m.license_key, "Kode lisensi")}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 active:scale-[0.99] transition"
                  >
                    <span className="text-xs font-mono text-cyan-200 truncate">{m.license_key}</span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-cyan-300 shrink-0">
                      <Copy className="w-3.5 h-3.5" />
                      Salin
                    </span>
                  </button>

                  {/* Tombol Aksi */}
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setExtendTarget(m);
                        setExtendDays(30);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-xs font-bold active:scale-95"
                    >
                      <CalendarPlus className="w-3.5 h-3.5" />
                      <span>Perpanjang</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(m)}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-xs font-bold active:scale-95"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(m)}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-bold active:scale-95"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Bottom Action Bar Tambah Member */}
      <div
        className="fixed inset-x-0 bottom-0 z-30 bg-[#070b14]/90 backdrop-blur-lg border-t border-slate-800/80 px-4 pt-3"
        style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom, 0px))" }}
      >
        <div className="max-w-2xl mx-auto">
          <button
            type="button"
            onClick={() => {
              setCreatedMember(null);
              setAddName("");
              setAddExpired(toInputDate(null, 30));
              setShowAdd(true);
            }}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-500 text-white text-sm font-extrabold leading-none shadow-lg shadow-cyan-500/25 active:scale-[0.99] transition"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Tambah Member</span>
          </button>
        </div>
      </div>

      {/* Modal Tambah Member */}
      {showAdd && (
        <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-3 safe-bottom">
          <div className="animate-sheet-up w-full max-w-md rounded-3xl bg-[#0c1220] border border-slate-800 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
              <h2 className="text-base font-extrabold text-white">
                {createdMember ? "Member Berhasil Dibuat" : "Tambah Member Baru"}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setShowAdd(false);
                  setCreatedMember(null);
                }}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {createdMember ? (
              <div className="p-5 space-y-4">
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-2">
                  <div className="text-xs font-bold text-emerald-300">
                    Lisensi siap dikirim ke {createdMember.name}
                  </div>
                  <div className="text-sm font-mono font-bold text-white break-all bg-slate-950 p-3 rounded-xl border border-slate-800">
                    {createdMember.license_key}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Masa aktif sampai: <b className="text-white">{formatDateId(createdMember.expired_at)}</b>
                  </div>
                </div>
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => void handleCopy(createdMember.license_key, "Kode lisensi")}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-2xl bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 text-xs font-extrabold"
                  >
                    <Copy className="w-4 h-4" />
                    Salin Lisensi
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAdd(false);
                      setCreatedMember(null);
                    }}
                    className="flex-1 py-3 rounded-2xl bg-slate-800 text-white text-xs font-bold"
                  >
                    Selesai
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreate} className="p-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Nama Member
                  </label>
                  <input
                    type="text"
                    required
                    value={addName}
                    onChange={(e) => setAddName(e.target.value)}
                    placeholder="Contoh: Budi Live"
                    className="w-full px-3.5 py-3 rounded-2xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Berlaku Sampai
                  </label>
                  <input
                    type="date"
                    required
                    value={addExpired}
                    onChange={(e) => setAddExpired(e.target.value)}
                    className="w-full px-3.5 py-3 rounded-2xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
                  />
                  <div className="grid grid-cols-4 gap-1.5 mt-2">
                    {[7, 30, 90, 365].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setAddExpired(toInputDate(null, d))}
                        className="py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px] font-bold text-cyan-300 active:scale-95"
                      >
                        {d} hr
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-500 text-white text-sm font-extrabold disabled:opacity-60"
                >
                  {saving ? "Menyimpan..." : "Buat Member & Lisensi"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal Edit Member */}
      {editTarget && (
        <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-3 safe-bottom">
          <div className="animate-sheet-up w-full max-w-md rounded-3xl bg-[#0c1220] border border-slate-800 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
              <h2 className="text-base font-extrabold text-white">Edit Member</h2>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleEdit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Nama Member
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-2xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Tanggal Expired
                </label>
                <input
                  type="date"
                  required
                  value={editExpired}
                  onChange={(e) => setEditExpired(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-2xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Status Akun
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEditStatus("active")}
                    className={`py-2.5 rounded-2xl border text-xs font-bold ${
                      editStatus === "active"
                        ? "bg-emerald-500/20 border-emerald-400/60 text-emerald-200"
                        : "bg-slate-950 border-slate-800 text-slate-400"
                    }`}
                  >
                    Aktif
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditStatus("suspended")}
                    className={`py-2.5 rounded-2xl border text-xs font-bold ${
                      editStatus === "suspended"
                        ? "bg-rose-500/20 border-rose-400/60 text-rose-200"
                        : "bg-slate-950 border-slate-800 text-slate-400"
                    }`}
                  >
                    Nonaktif
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-500 text-white text-sm font-extrabold disabled:opacity-60"
              >
                {saving ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Perpanjang */}
      {extendTarget && (
        <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-3 safe-bottom">
          <div className="animate-sheet-up w-full max-w-md rounded-3xl bg-[#0c1220] border border-slate-800 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
              <h2 className="text-base font-extrabold text-white">Perpanjang Masa Aktif</h2>
              <button
                type="button"
                onClick={() => setExtendTarget(null)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleExtend} className="p-5 space-y-4">
              <div className="text-xs text-slate-300">
                Member: <b className="text-white">{extendTarget.name}</b>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Exp saat ini: {formatDateId(extendTarget.expired_at)}
                </div>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {[7, 14, 30, 90, 365].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setExtendDays(d)}
                    className={`py-2.5 rounded-xl border text-xs font-extrabold ${
                      extendDays === d
                        ? "bg-emerald-500/20 border-emerald-400/60 text-emerald-200"
                        : "bg-slate-950 border-slate-800 text-slate-400"
                    }`}
                  >
                    +{d}
                  </button>
                ))}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Tambah Jumlah Hari
                </label>
                <input
                  type="number"
                  min={1}
                  max={3650}
                  required
                  value={extendDays}
                  onChange={(e) => setExtendDays(Number(e.target.value))}
                  className="w-full px-3.5 py-3 rounded-2xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-400"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 text-sm font-extrabold disabled:opacity-60"
              >
                {saving ? "Memperpanjang..." : `Perpanjang +${extendDays} Hari`}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus */}
      {deleteTarget && (
        <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-3 safe-bottom">
          <div className="animate-sheet-up w-full max-w-md rounded-3xl bg-[#0c1220] border border-rose-500/35 shadow-2xl overflow-hidden">
            <div className="p-5 space-y-4">
              <div className="space-y-1">
                <h2 className="text-base font-extrabold text-white">Hapus Member?</h2>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Member <b className="text-white">{deleteTarget.name}</b> dan lisensinya (
                  <span className="font-mono text-rose-300">{deleteTarget.license_key}</span>) akan
                  dihapus permanen.
                </p>
              </div>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="flex-1 py-3 rounded-2xl bg-slate-800 text-slate-200 text-xs font-bold"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => void handleConfirmDelete()}
                  disabled={saving}
                  className="flex-1 py-3 rounded-2xl bg-rose-500 text-white text-xs font-extrabold disabled:opacity-60"
                >
                  {saving ? "Menghapus..." : "Ya, Hapus"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
