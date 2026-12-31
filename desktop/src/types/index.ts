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

export type CoreOverlayType =
  | "chat"
  | "join"
  | "gift"
  | "tap"
  | "share"
  | "follow"
  | "top_like"
  | "top_gift";

export type AllOverlayType =
  | CoreOverlayType
  | "running_text"
  | "music_request"
  | "music_lyric"
  | "auto_caption";

export interface OverlayTemplateMeta {
  id: string;
  name: string;
  description: string;
  badge: string;
  accent: string;
}

export interface OverlayConfigRecord {
  template_id: string;
  settings: Record<string, unknown>;
  updated_at?: string;
}

export interface LiveStatus {
  connected: boolean;
  username?: string | null;
  viewer_count: number;
  like_count: number;
  connected_at?: string | null;
  error?: string | null;
}
