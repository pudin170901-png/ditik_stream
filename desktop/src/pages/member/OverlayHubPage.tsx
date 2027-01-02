import React, { useEffect, useState } from "react";
import { Copy, Play, Save, Sparkles, Check, Volume2 } from "lucide-react";
import { api, buildOverlayUrl } from "../../services/api";
import type { AuthUser, CoreOverlayType, OverlayConfigRecord } from "../../types";
import { CORE_OVERLAYS, getOverlayByKey } from "../../utils/overlayRegistry";
import { OverlayPreviewCanvas } from "../../components/overlays/OverlayPreviewCanvas";
import { playChatSound, type ChatSoundType } from "../../utils/chatSound";

interface OverlayHubPageProps {
  user: AuthUser;
  onToast: (type: "success" | "error" | "info", text: string) => void;
}

export const OverlayHubPage: React.FC<OverlayHubPageProps> = ({ user, onToast }) => {
  const [selectedType, setSelectedType] = useState<CoreOverlayType>("chat");
  const [selectedTemplates, setSelectedTemplates] = useState<Record<string, string>>({});
  const [triggerKey, setTriggerKey] = useState(1);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  // Khusus Notifikasi Suara Chat
  const [chatSoundEnabled, setChatSoundEnabled] = useState(false);
  const [chatSoundType, setChatSoundType] = useState<ChatSoundType>("pop_chime");

  const currentOverlay = getOverlayByKey(selectedType);
  const currentTemplate = selectedTemplates[selectedType] || "template-1";
  const overlayUrl = buildOverlayUrl(selectedType, currentTemplate, user.overlay_token);

  useEffect(() => {
    api
      .getOverlayConfigs()
      .then((res) => {
        const map: Record<string, string> = {};
        Object.entries(res.configs || {}).forEach(([k, v]: [string, OverlayConfigRecord]) => {
          map[k] = v.template_id || "template-1";
          if (k === "chat" && v.settings) {
            if (typeof v.settings.desktopSoundEnabled === "boolean") {
              setChatSoundEnabled(v.settings.desktopSoundEnabled);
            } else if (typeof v.settings.soundEnabled === "boolean") {
              setChatSoundEnabled(v.settings.soundEnabled);
            }
            if (v.settings.soundType === "pop_chime" || v.settings.soundType === "bubble_pop") {
              setChatSoundType(v.settings.soundType);
            }
          }
        });
        setSelectedTemplates(map);
      })
      .catch(() => {
        // gunakan default template-1 jika belum ada config tersimpan
      });
  }, []);

  const handleSelectTemplate = (templateId: string) => {
    setSelectedTemplates((prev) => ({ ...prev, [selectedType]: templateId }));
    setTriggerKey((k) => k + 1);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const settings =
        selectedType === "chat"
          ? {
              soundEnabled: false,
              desktopSoundEnabled: chatSoundEnabled,
              soundType: chatSoundType,
            }
          : {};
      await api.saveOverlayConfig(selectedType, currentTemplate, settings);
      onToast("success", `Pengaturan ${currentOverlay.label} disimpan & langsung aktif di OBS!`);
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Gagal menyimpan pengaturan.");
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    // 1. Trigger animasi langsung di preview sebelah kanan
    setTriggerKey((k) => k + 1);
    if (selectedType === "chat" && chatSoundEnabled) {
      playChatSound(chatSoundType);
    }
    // 2. Kirim event demo ke VPS agar overlay OBS yang terbuka juga ikut menampilkan demo
    try {
      await api.triggerOverlayTest(selectedType, currentTemplate, currentOverlay.samplePayload);
      onToast("success", `Demo ${currentOverlay.label} dikirim ke preview & overlay!`);
    } catch {
      onToast("info", `Demo ${currentOverlay.label} ditampilkan pada preview.`);
    }
  };

  const handleCopyUrl = async () => {
    await navigator.clipboard.writeText(overlayUrl);
    setCopied(true);
    onToast("success", "Link overlay bertoken berhasil disalin untuk OBS!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Overlay Studio</h1>
          <p className="text-xs text-slate-400 mt-1">
            Pilih jenis overlay & template di kiri, lalu lihat preview langsung di kanan.
          </p>
        </div>
      </div>

      {/* 1. Pilih Overlay — Baris Ringkas Horizontal di Atas */}
      <div className="p-3 rounded-2xl bg-[#0c1220] border border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            1. Pilih Overlay
          </div>
          <span className="text-[10px] font-semibold text-slate-500">
            {CORE_OVERLAYS.length} Jenis Overlay
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5">
          {CORE_OVERLAYS.map((item) => {
            const active = item.key === selectedType;
            return (
              <button
                key={item.key}
                onClick={() => {
                  setSelectedType(item.key);
                  setTriggerKey((k) => k + 1);
                }}
                className={`text-center px-2.5 py-2 rounded-xl border text-xs font-bold truncate transition ${
                  active
                    ? "bg-cyan-500/15 border-cyan-400/60 text-cyan-200 shadow-sm"
                    : "bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Layout 2 Kolom: Kiri Template & Aksi, Kanan Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* KIRI (5 kolom) */}
        <div className="lg:col-span-5 space-y-3.5">
          {/* Pilih Template */}
          <div className="p-3.5 rounded-2xl bg-[#0c1220] border border-slate-800">
            <div className="flex items-center justify-between mb-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                2. Pilih Template {currentOverlay.label}
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-cyan-300 font-semibold">
                {currentOverlay.templates.length} Template
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[215px] overflow-y-auto pr-1">
              {currentOverlay.templates.map((tpl) => {
                const active = currentTemplate === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    onClick={() => handleSelectTemplate(tpl.id)}
                    className={`w-full text-left p-2.5 rounded-xl border transition ${
                      active
                        ? "bg-gradient-to-r from-cyan-500/15 to-indigo-500/15 border-cyan-400/60"
                        : "bg-slate-950/70 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5 truncate">
                        <Sparkles className="w-3 h-3 text-cyan-400 shrink-0" />
                        <span className="truncate">{tpl.name}</span>
                      </span>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 shrink-0">
                        {tpl.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-snug">
                      {tpl.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Khusus Chat: Pengaturan Notifikasi Suara */}
          {selectedType === "chat" && (
            <div className="p-3.5 rounded-2xl bg-[#0c1220] border border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>3. Notifikasi Suara Chat</span>
                </div>
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={chatSoundEnabled}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setChatSoundEnabled(next);
                      window.dispatchEvent(
                        new CustomEvent("ditik:chat-sound-config", {
                          detail: { soundEnabled: next, soundType: chatSoundType },
                        })
                      );
                      if (next) playChatSound(chatSoundType);
                    }}
                    className="w-4 h-4 rounded accent-cyan-400 cursor-pointer"
                  />
                  <span className="text-xs font-bold text-white">
                    {chatSoundEnabled ? "Aktif" : "Nonaktif"}
                  </span>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "pop_chime" as ChatSoundType, label: "Pop & Chime", desc: "Pop lembut + chime jernih" },
                  { id: "bubble_pop" as ChatSoundType, label: "Bubble Pop", desc: "Gelembung pop empuk" },
                ].map((opt) => {
                  const selected = chatSoundType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={!chatSoundEnabled}
                      onClick={() => {
                        setChatSoundType(opt.id);
                        window.dispatchEvent(
                          new CustomEvent("ditik:chat-sound-config", {
                            detail: { soundEnabled: chatSoundEnabled, soundType: opt.id },
                          })
                        );
                        if (chatSoundEnabled) playChatSound(opt.id);
                      }}
                      className={`text-left p-2.5 rounded-xl border transition disabled:opacity-45 disabled:cursor-not-allowed ${
                        selected && chatSoundEnabled
                          ? "bg-cyan-500/15 border-cyan-400/60 text-cyan-100"
                          : "bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold">{opt.label}</span>
                        <span
                          className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                            selected && chatSoundEnabled
                              ? "border-cyan-400 bg-cyan-400/20"
                              : "border-slate-600"
                          }`}
                        >
                          {selected && chatSoundEnabled && (
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-300" />
                          )}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5 truncate">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Aksi: Tes, Simpan, Salin Link */}
          <div className="p-3.5 rounded-2xl bg-[#0c1220] border border-slate-800 space-y-2.5">
            <div className="flex gap-2">
              <button
                onClick={handleTest}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 hover:opacity-95 text-white text-xs font-bold shadow-lg shadow-cyan-500/20 transition"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Tes Overlay</span>
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold transition disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? "Menyimpan..." : "Simpan"}</span>
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
                Link OBS Browser Source (Terproteksi Token Member)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={overlayUrl}
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300 truncate"
                />
                <button
                  onClick={handleCopyUrl}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 text-xs font-bold shrink-0 transition"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? "Disalin" : "Salin Link"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* KANAN (7 kolom): Live Preview */}
        <div className="lg:col-span-7 lg:sticky lg:top-0">
          <OverlayPreviewCanvas
            overlayType={selectedType}
            templateId={currentTemplate}
            triggerKey={triggerKey}
            sampleData={currentOverlay.samplePayload}
          />
        </div>
      </div>
    </div>
  );
};
