import pkg from "../../package.json";
import type { AuthUser, MemberItem, UpdateInfo } from "../types";
import { isNewerVersion } from "../utils/format";

export const VPS_DOMAIN = "https://ditik.saz.web.id";
export const API_BASE = `${VPS_DOMAIN}/api`;
export const GITHUB_REPO = "pudin170901-png/ditik_stream";
export const APP_VERSION: string = String(pkg.version || "1.0.0");

const STORAGE_TOKEN_KEY = "ditik_admin_token";
const STORAGE_USER_KEY = "ditik_admin_user";

export function getSavedToken(): string | null {
  try {
    return localStorage.getItem(STORAGE_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getSavedUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    return parsed?.role === "admin" ? parsed : null;
  } catch {
    return null;
  }
}

export function saveSession(token: string, user: AuthUser): void {
  try {
    localStorage.setItem(STORAGE_TOKEN_KEY, token);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
  } catch {
    // abaikan
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    localStorage.removeItem(STORAGE_USER_KEY);
  } catch {
    // abaikan
  }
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

interface GitHubAsset {
  name: string;
  size: number;
  browser_download_url: string;
}

interface GitHubRelease {
  tag_name: string;
  name: string;
  body: string;
  draft: boolean;
  prerelease: boolean;
  published_at: string;
  assets: GitHubAsset[];
}

export const api = {
  async login(licenseKey: string): Promise<{ token: string; user: AuthUser }> {
    const res = await request<{ token: string; user: AuthUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        license_key: licenseKey.trim().toLowerCase(),
      }),
    });

    if (res.user?.role !== "admin") {
      // Pastikan sesi member langsung dibersihkan jika tidak sengaja dipakai login di app admin
      try {
        await fetch(`${API_BASE}/auth/logout`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${res.token}`,
          },
        });
      } catch {
        // abaikan
      }
      clearSession();
      throw new Error("Aplikasi ini khusus untuk akun Admin DiTik.");
    }

    return res;
  },

  async logout(): Promise<void> {
    try {
      await request("/auth/logout", { method: "POST" });
    } finally {
      clearSession();
    }
  },

  async me(): Promise<{ user: AuthUser }> {
    const res = await request<{ user: AuthUser }>("/auth/me");
    if (res.user?.role !== "admin") {
      clearSession();
      throw new Error("Sesi ini bukan akun Admin DiTik.");
    }
    return res;
  },

  async listMembers(): Promise<{ members: MemberItem[] }> {
    return request<{ members: MemberItem[] }>("/admin/members");
  },

  async createMember(payload: {
    name: string;
    expired_at: string;
  }): Promise<{ member: MemberItem; message: string }> {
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

  async extendMember(
    id: number,
    payload: { days?: number; expired_at?: string }
  ): Promise<{ message: string; expired_at: string }> {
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

  /**
   * Cek rilis terbaru khusus Android Admin (tag GitHub Releases diawali "admin-v").
   */
  async checkAndroidUpdate(): Promise<UpdateInfo | null> {
    const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/releases?per_page=20`, {
      headers: {
        Accept: "application/vnd.github+json",
      },
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error("Gagal memeriksa pembaruan dari GitHub Releases.");
    }
    const releases = (await res.json()) as GitHubRelease[];
    if (!Array.isArray(releases)) return null;

    const adminReleases = releases.filter(
      (r) =>
        !r.draft &&
        !r.prerelease &&
        typeof r.tag_name === "string" &&
        r.tag_name.toLowerCase().startsWith("admin-v")
    );
    if (adminReleases.length === 0) return null;

    for (const rel of adminReleases) {
      const apkAsset = Array.isArray(rel.assets)
        ? rel.assets.find((a) => a.name.toLowerCase().endsWith(".apk"))
        : undefined;
      if (!apkAsset) continue;

      const latestVersion = rel.tag_name.replace(/^admin-v/i, "").trim();
      if (isNewerVersion(latestVersion, APP_VERSION)) {
        return {
          currentVersion: APP_VERSION,
          latestVersion,
          tagName: rel.tag_name,
          releaseName: rel.name || `DiTik Admin v${latestVersion}`,
          notes: rel.body || "Pembaruan aplikasi DiTik Admin terbaru tersedia.",
          apkUrl: apkAsset.browser_download_url,
          apkName: apkAsset.name,
          apkSizeBytes: apkAsset.size || 0,
          publishedAt: rel.published_at || "",
          isDebugApk: apkAsset.name.toLowerCase().includes("debug"),
        };
      }
      return null;
    }

    return null;
  },
};
