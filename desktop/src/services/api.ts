import { invoke } from "@tauri-apps/api/core";
import type { AllOverlayType, AuthUser, LiveStatus, MemberItem, OverlayConfigRecord } from "../types";

export const VPS_DOMAIN = "https://ditik.saz.web.id";
export const API_BASE = `${VPS_DOMAIN}/api`;
export const OVERLAY_BASE = `${VPS_DOMAIN}/overlay`;

// Konfigurasi GitHub Releases untuk sinkronisasi Cek Update
export const GITHUB_REPO = "pudin170901-png/ditik_stream";
export const APP_VERSION = "1.0.7";
export const CREATOR_INFO = {
  brand: "DiTik Studio",
  website: "https://ditik.saz.web.id",
  address: "Jln. Raya Lelea Desa Lelea, Blok Ilir Kec. Indramayu, Kode Pos 45261, Jawa Barat, Indonesia",
  email: "support@saz.web.id",
};

const STORAGE_TOKEN_KEY = "ditik_auth_token";
const STORAGE_USER_KEY = "ditik_auth_user";

export function getSavedToken(): string | null {
  return localStorage.getItem(STORAGE_TOKEN_KEY);
}

export function getSavedUser(): AuthUser | null {
  const raw = localStorage.getItem(STORAGE_USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function saveSession(token: string, user: AuthUser): void {
  localStorage.setItem(STORAGE_TOKEN_KEY, token);
  localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
}

export function clearSession(): void {
  localStorage.removeItem(STORAGE_TOKEN_KEY);
  localStorage.removeItem(STORAGE_USER_KEY);
}

export async function getDeviceId(): Promise<string> {
  try {
    return await invoke<string>("get_device_id");
  } catch {
    // Fallback untuk mode browser dev
    let fallback = localStorage.getItem("ditik_web_device_id");
    if (!fallback) {
      fallback = "dtk-web-" + Math.random().toString(36).slice(2, 14);
      localStorage.setItem("ditik_web_device_id", fallback);
    }
    return fallback;
  }
}

export function buildOverlayUrl(
  type: AllOverlayType,
  _templateId: string,
  overlayToken: string
): string {
  // Link permanen tanpa mengunci template di URL:
  // Saat klik Simpan di aplikasi, OBS otomatis mengganti template & pengaturan secara real-time!
  const params = new URLSearchParams({
    type,
    token: overlayToken,
  });
  return `${OVERLAY_BASE}/?${params.toString()}`;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getSavedToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error("Tidak dapat terhubung ke server DiTik. Periksa koneksi internet Anda.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.ok === false) {
    throw new Error(data?.message || "Permintaan tidak dapat diproses. Silakan coba lagi.");
  }
  return data as T;
}

export const api = {
  async login(licenseKey: string): Promise<{ token: string; user: AuthUser }> {
    const device_id = await getDeviceId();
    return request<{ token: string; user: AuthUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ license_key: licenseKey.trim().toLowerCase(), device_id }),
    });
  },

  async logout(): Promise<void> {
    try {
      await request("/auth/logout", { method: "POST" });
    } finally {
      clearSession();
    }
  },

  async me(): Promise<{ user: AuthUser }> {
    return request<{ user: AuthUser }>("/auth/me");
  },

  // Admin: Kelola Member
  async listMembers(): Promise<{ members: MemberItem[] }> {
    return request<{ members: MemberItem[] }>("/admin/members");
  },

  async createMember(payload: { name: string; expired_at: string }): Promise<{ member: MemberItem; message: string }> {
    return request("/admin/members", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async updateMember(
    id: number,
    payload: { name: string; expired_at: string; status: string }
  ): Promise<{ message: string }> {
    return request(`/admin/members/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  async extendMember(id: number, payload: { days?: number; expired_at?: string }): Promise<{ message: string; expired_at: string }> {
    return request(`/admin/members/${id}/extend`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async deleteMember(id: number): Promise<{ message: string }> {
    return request(`/admin/members/${id}`, {
      method: "DELETE",
    });
  },

  // Member: Live Connection
  async connectLive(username: string): Promise<{
    connected: boolean;
    username: string;
    viewer_count: number;
    message: string;
  }> {
    return request("/live/connect", {
      method: "POST",
      body: JSON.stringify({ username }),
    });
  },

  async disconnectLive(): Promise<{ connected: boolean; message: string }> {
    return request("/live/disconnect", { method: "POST" });
  },

  async getLiveStatus(): Promise<LiveStatus> {
    return request<LiveStatus>("/live/status");
  },

  // Member: Overlays
  async getOverlayConfigs(): Promise<{
    overlay_token: string;
    configs: Record<string, OverlayConfigRecord>;
  }> {
    return request("/overlay/configs");
  },

  async saveOverlayConfig(
    key: AllOverlayType,
    template_id: string,
    settings: Record<string, unknown> = {}
  ): Promise<{ message: string }> {
    return request(`/overlay/configs/${key}`, {
      method: "PUT",
      body: JSON.stringify({ template_id, settings }),
    });
  },

  async triggerOverlayTest(
    overlay_key: AllOverlayType,
    template_id: string,
    payload: Record<string, unknown>
  ): Promise<{ message: string }> {
    return request("/overlay/test", {
      method: "POST",
      body: JSON.stringify({ overlay_key, template_id, payload }),
    });
  },

  async pushCaption(text: string, is_final: boolean): Promise<void> {
    await request("/overlay/caption", {
      method: "POST",
      body: JSON.stringify({ text, is_final }),
    });
  },

  async requestHostMusic(text: string): Promise<{
    track: { title: string; artist: string; requester: string; videoId?: string };
  }> {
    return request("/overlay/music-request", {
      method: "POST",
      body: JSON.stringify({ text }),
    });
  },

  async syncMusicLyrics(payload: {
    title?: string;
    artist?: string;
    started_at?: number;
    duration_sec?: number;
    position_ms?: number;
    clear?: boolean;
  }): Promise<{
    synced: boolean;
    lines: Array<{ timeMs: number; text: string }>;
  }> {
    return request("/overlay/music-lyric", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};
