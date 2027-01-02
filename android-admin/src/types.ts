export type UserRole = "admin" | "member";

export interface AuthUser {
  id: number;
  name: string;
  role: UserRole;
  license_key: string;
  overlay_token: string;
  expired_at: string | null;
  tiktok_username?: string | null;
}

export interface MemberItem {
  id: number;
  name: string;
  license_key: string;
  overlay_token: string;
  expired_at: string;
  status: "active" | "suspended" | "expired";
  device_id?: string | null;
  tiktok_username?: string | null;
  created_at?: string;
}

export interface ToastMessage {
  id: number;
  type: "success" | "error" | "info";
  text: string;
}

export interface UpdateInfo {
  currentVersion: string;
  latestVersion: string;
  tagName: string;
  releaseName: string;
  notes: string;
  apkUrl: string;
  apkName: string;
  apkSizeBytes: number;
  publishedAt: string;
  isDebugApk: boolean;
}
