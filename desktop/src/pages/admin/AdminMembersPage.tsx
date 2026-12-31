import React, { useEffect, useState } from "react";
import {
  Plus,
  CalendarPlus,
  Pencil,
  Trash2,
  Copy,
  Search,
  X,
  RefreshCw,
} from "lucide-react";
import { api } from "../../services/api";
import type { MemberItem } from "../../types";
import { formatDateId, toInputDate } from "../../utils/format";

interface AdminMembersPageProps {
  onToast: (type: "success" | "error" | "info", text: string) => void;
}

export const AdminMembersPage: React.FC<AdminMembersPageProps> = ({ onToast }) => {
  const [members, setMembers] = useState<MemberItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Modal Tambah
  const [showAdd, setShowAdd] = useState(false);
  const [addName, setAddName] = useState("");
  const [addExpired, setAddExpired] = useState(toInputDate(null));
  const [saving, setSaving] = useState(false);

  // Modal Edit
  const [editTarget, setEditTarget] = useState<MemberItem | null>(null);
  const [editName, setEditName] = useState("");
  const [editExpired, setEditExpired] = useState("");
  const [editStatus, setEditStatus] = useState<"active" | "suspended">("active");

  // Modal Perpanjang
  const [extendTarget, setExtendTarget] = useState<MemberItem | null>(null);
  const [extendDays, setExtendDays] = useState(30);

  const loadMembers = async () => {
    setLoading(true);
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
    loadMembers();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addName.trim() || !addExpired) return;
    setSaving(true);
    try {
      const res = await api.createMember({
        name: addName.trim(),
        expired_at: addExpired,
      });
      onToast(
        "success",
        `Member dibuat! Lisensi otomatis: ${res.member.license_key}`
      );
      setShowAdd(false);
      setAddName("");
      setAddExpired(toInputDate(null));
      loadMembers();
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Gagal menambah member.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setSaving(true);
    try {
      await api.updateMember(editTarget.id, {
        name: editName.trim(),
        expired_at: editExpired,
        status: editStatus,
      });
      onToast("success", "Data member berhasil diperbarui.");
      setEditTarget(null);
      loadMembers();
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Gagal memperbarui member.");
    } finally {
      setSaving(false);
    }
  };

  const handleExtend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!extendTarget) return;
    setSaving(true);
    try {
      const res = await api.extendMember(extendTarget.id, { days: extendDays });
      onToast(
        "success",
        `Masa aktif ${extendTarget.name} diperpanjang hingga ${formatDateId(res.expired_at)}.`
      );
      setExtendTarget(null);
      loadMembers();
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Gagal memperpanjang member.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (member: MemberItem) => {
    const ok = window.confirm(
      `Hapus member "${member.name}" (${member.license_key})? Tindakan ini tidak dapat dibatalkan.`
    );
    if (!ok) return;
    try {
      await api.deleteMember(member.id);
      onToast("success", `Member ${member.name} berhasil dihapus.`);
      loadMembers();
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Gagal menghapus member.");
    }
  };

  const copyLicense = async (license: string) => {
    await navigator.clipboard.writeText(license);
    onToast("info", `Lisensi ${license} disalin ke clipboard.`);
  };

  const filtered = members.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.license_key.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header + Tombol Tambah di pojok kanan atas */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Data Member</h1>
          <p className="text-xs text-slate-400 mt-1">
            Kelola lisensi member DiTik tersinkron langsung dengan database VPS.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={loadMembers}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition"
            title="Muat ulang"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={() => {
              setAddName("");
              setAddExpired(toInputDate(null));
              setShowAdd(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 hover:opacity-95 text-white text-sm font-bold shadow-lg shadow-cyan-500/20 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah</span>
          </button>
        </div>
      </div>

      {/* Pencarian */}
      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama member atau lisensi..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0c1220] border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/60"
        />
      </div>

      {/* Tabel Data Member */}
      <div className="bg-[#0c1220] border border-slate-800/90 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/60 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="py-3.5 px-5 font-bold">Nama Member</th>
                <th className="py-3.5 px-5 font-bold">Kode Lisensi</th>
                <th className="py-3.5 px-5 font-bold">Expired</th>
                <th className="py-3.5 px-5 font-bold">Status</th>
                <th className="py-3.5 px-5 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    Memuat data member...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    Belum ada data member. Klik tombol <b>Tambah</b> di pojok kanan atas.
                  </td>
                </tr>
              ) : (
                filtered.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-900/40 transition">
                    <td className="py-3.5 px-5 font-semibold text-white">{m.name}</td>
                    <td className="py-3.5 px-5">
                      <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 font-mono text-xs text-cyan-300">
                        <span>{m.license_key}</span>
                        <button
                          onClick={() => copyLicense(m.license_key)}
                          className="text-slate-400 hover:text-cyan-200"
                          title="Salin lisensi"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-slate-300 text-xs font-medium">
                      {formatDateId(m.expired_at)}
                    </td>
                    <td className="py-3.5 px-5">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                          m.status === "active"
                            ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                            : m.status === "expired"
                            ? "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                            : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setExtendTarget(m);
                            setExtendDays(30);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 border border-emerald-500/30 transition"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" />
                          <span>Perpanjang</span>
                        </button>
                        <button
                          onClick={() => {
                            setEditTarget(m);
                            setEditName(m.name);
                            setEditExpired(toInputDate(m.expired_at));
                            setEditStatus(m.status === "suspended" ? "suspended" : "active");
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25 border border-cyan-500/30 transition"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => handleDelete(m)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/15 text-rose-300 hover:bg-rose-500/25 border border-rose-500/30 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah Member */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0c1220] border border-slate-800 rounded-2xl p-6 shadow-2xl animate-pop">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-extrabold text-white">Tambah Member Baru</h2>
              <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Nama Member
                </label>
                <input
                  type="text"
                  required
                  value={addName}
                  onChange={(e) => setAddName(e.target.value)}
                  placeholder="Contoh: Budi Streamer"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Tanggal Expired
                </label>
                <input
                  type="date"
                  required
                  value={addExpired}
                  onChange={(e) => setAddExpired(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-xs text-cyan-200">
                Saat disimpan, sistem otomatis membuat kode lisensi acak 12 karakter huruf kecil diawali{" "}
                <code className="font-mono font-bold">zas-</code>.
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-500 to-indigo-500 hover:opacity-95 disabled:opacity-50"
                >
                  {saving ? "Menyimpan..." : "Simpan & Generate Lisensi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Edit Member */}
      {editTarget && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0c1220] border border-slate-800 rounded-2xl p-6 shadow-2xl animate-pop">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-extrabold text-white">Edit Member</h2>
              <button onClick={() => setEditTarget(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Nama Member
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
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
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as "active" | "suspended")}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
                >
                  <option value="active">Aktif</option>
                  <option value="suspended">Nonaktif / Suspended</option>
                </select>
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditTarget(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50"
                >
                  {saving ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Perpanjang */}
      {extendTarget && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0c1220] border border-slate-800 rounded-2xl p-6 shadow-2xl animate-pop">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-white">Perpanjang Masa Aktif</h2>
              <button onClick={() => setExtendTarget(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Member: <b className="text-white">{extendTarget.name}</b> ({extendTarget.license_key})
            </p>
            <form onSubmit={handleExtend} className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {[7, 30, 90].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setExtendDays(d)}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition ${
                      extendDays === d
                        ? "bg-emerald-500/20 border-emerald-400 text-emerald-200"
                        : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    +{d} Hari
                  </button>
                ))}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Atau jumlah hari kustom
                </label>
                <input
                  type="number"
                  min={1}
                  max={3650}
                  value={extendDays}
                  onChange={(e) => setExtendDays(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-400"
                />
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setExtendTarget(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50"
                >
                  {saving ? "Memproses..." : `Perpanjang +${extendDays} Hari`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
