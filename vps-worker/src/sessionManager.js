import { TikTokLiveConnection, WebcastEvent, ControlEvent } from "tiktok-live-connector";
import { parseMusicComment, resolveMusicTrack } from "./musicResolver.js";

/**
 * Pilih URL avatar terbaik dari TikTok protobuf v3.
 * Utamakan URL pertama dari avatarThumb/avatarMedium (paling stabil di CDN TikTok).
 */
function pickAvatarUrl(u, data) {
  const candidates = [
    ...(Array.isArray(u?.avatarThumb?.urlList) ? u.avatarThumb.urlList : []),
    ...(Array.isArray(u?.avatarMedium?.urlList) ? u.avatarMedium.urlList : []),
    ...(Array.isArray(u?.avatarLarge?.urlList) ? u.avatarLarge.urlList : []),
    ...(Array.isArray(u?.avatarJpg?.urlList) ? u.avatarJpg.urlList : []),
    ...(Array.isArray(u?.profilePicture?.url) ? u.profilePicture.url : []),
    ...(Array.isArray(u?.profilePicture?.urls) ? u.profilePicture.urls : []),
    u?.profilePictureUrl,
    data?.profilePictureUrl,
  ].filter((x) => typeof x === "string" && x.startsWith("http"));

  return candidates[0] || "";
}

/**
 * Helper ekstrak profil user kompatibel penuh dengan TikTok-Live-Connector v2.6+ (protobuf v3)
 */
function extractUser(data) {
  const u = data?.user || data || {};
  const username = String(u?.displayId || u?.uniqueId || data?.uniqueId || "").trim();
  const nickname = String(u?.nickname || data?.nickname || username || "Penonton").trim();
  return {
    user: nickname,
    username,
    avatar: pickAvatarUrl(u, data),
  };
}

/**
 * Mengelola semua sesi TikTok Live aktif & distribusi event real-time ke overlay & dashboard WebSocket.
 */
export class SessionManager {
  constructor(broadcastFn) {
    this.broadcast = broadcastFn;
    /** @type {Map<string, any>} key = overlay_token */
    this.sessions = new Map();

    // Cek masa expired setiap 30 detik agar overlay & sesi otomatis berhenti saat expired
    setInterval(() => this.enforceExpirations(), 30_000);
  }

  isExpired(expiredAt) {
    if (!expiredAt) return false;
    const ts = Date.parse(String(expiredAt).replace(" ", "T"));
    return !Number.isNaN(ts) && ts < Date.now();
  }

  enforceExpirations() {
    for (const [token, session] of this.sessions.entries()) {
      if (this.isExpired(session.expiredAt)) {
        this.disconnect(token, "Masa aktif lisensi telah berakhir.");
        this.broadcast(token, {
          type: "expired",
          reason: "Masa aktif lisensi telah berakhir. Overlay dihentikan otomatis.",
        });
      }
    }
  }

  async connect({ token, username, expiredAt, musicRequestEnabled = false }) {
    if (this.isExpired(expiredAt)) {
      return {
        ok: false,
        message: "Masa aktif lisensi telah berakhir. Silakan hubungi admin untuk perpanjangan.",
      };
    }

    if (this.sessions.has(token)) {
      this.disconnect(token);
    }

    const cleanUsername = String(username || "").replace(/^@+/, "").trim();
    const tiktok = new TikTokLiveConnection(cleanUsername, {
      processInitialData: true,
      enableExtendedGiftInfo: true,
      fetchRoomInfoOnConnect: false,
      disableEulerFallbacks: false,
    });

    const session = {
      token,
      username: cleanUsername,
      expiredAt,
      connected: false,
      connectedAt: null,
      roomId: null,
      viewerCount: 0,
      likeCount: 0,
      musicRequestEnabled: Boolean(musicRequestEnabled),
      topLikes: new Map(),
      topGifts: new Map(),
      lastError: null,
      manualDisconnect: false,
      reconnecting: false,
      reconnectAttempts: 0,
      reconnectTimer: null,
      tiktok,
    };

    // Pasang listener SEBELUM connect() agar data awal (processInitialData) langsung tertangkap!
    this.bindTikTokEvents(session);

    try {
      const state = await tiktok.connect();
      session.connected = true;
      session.connectedAt = new Date().toISOString();
      session.roomId = state?.roomId || null;
      if (state?.roomInfo?.user_count) {
        session.viewerCount = Number(state.roomInfo.user_count);
      }
      this.sessions.set(token, session);

      this.broadcast(token, {
        type: "live_status",
        payload: {
          connected: true,
          username: cleanUsername,
          viewer_count: session.viewerCount,
          like_count: session.likeCount,
          connected_at: session.connectedAt,
        },
      });

      return {
        ok: true,
        connected: true,
        username: cleanUsername,
        room_id: session.roomId,
        viewer_count: session.viewerCount,
      };
    } catch (err) {
      const raw = String(err?.message || err || "").toLowerCase();
      console.error(`[Connect Failed] @${cleanUsername}:`, err?.message || err);

      // Pesan ramah pengguna — TIDAK PERNAH menyebut kesalahan internal worker
      let friendly = `Akun @${cleanUsername} tidak sedang LIVE atau username tidak ditemukan.`;
      if (raw.includes("offline") || raw.includes("not found") || raw.includes("isn't online")) {
        friendly = `Akun @${cleanUsername} saat ini sedang tidak LIVE. Pastikan siaran LIVE sudah dimulai lalu coba Hubungkan kembali.`;
      } else if (raw.includes("rate") || raw.includes("limit") || raw.includes("429")) {
        friendly = `Koneksi ke TikTok sedang padat sementara. Tunggu 10-30 detik lalu klik Hubungkan kembali.`;
      } else if (raw.includes("captcha") || raw.includes("sign") || raw.includes("blocked")) {
        friendly = `TikTok membatasi permintaan sementara dari jaringan ini. Silakan coba beberapa saat lagi.`;
      }

      return {
        ok: false,
        connected: false,
        message: friendly,
      };
    }
  }

  bindTikTokEvents(session) {
    const { tiktok, token } = session;

    tiktok.on(WebcastEvent.ROOM_USER, (data) => {
      const rawTotal = data?.total ?? data?.viewerCount ?? data?.viewer_count ?? 0;
      const viewers = Number(rawTotal);
      if (!Number.isNaN(viewers) && viewers > 0) {
        session.viewerCount = viewers;
      } else if (Array.isArray(data?.ranks) && data.ranks.length > 0 && session.viewerCount === 0) {
        session.viewerCount = data.ranks.length;
      }
      this.broadcast(token, {
        type: "live_stats",
        payload: {
          viewer_count: session.viewerCount,
          like_count: session.likeCount,
        },
      });
    });

    tiktok.on(WebcastEvent.CHAT, async (data) => {
      // Abaikan backlog komentar lama saat sesi baru mulai connect (processInitialData)
      if (!session.connected) return;

      const u = extractUser(data);
      const comment = String(data?.content || data?.comment || data?.text || "").trim();
      if (!comment) return;

      const payload = {
        ...u,
        comment,
        timestamp: Date.now(),
      };
      this.broadcast(token, { type: "chat", payload });

      // Cek apakah komentar adalah Music Request saat fitur aktif
      if (session.musicRequestEnabled) {
        try {
          const parsed = parseMusicComment(comment);
          if (parsed) {
            const track = await resolveMusicTrack(parsed.query, parsed.title, parsed.artist);
            this.broadcast(token, {
              type: "music_request",
              payload: {
                ...track,
                requester: payload.user,
                avatar: payload.avatar,
                timestamp: Date.now(),
              },
            });
          }
        } catch (err) {
          console.error(`[MusicRequest Error] @${session.username}:`, err?.message || err);
        }
      }
    });

    tiktok.on(WebcastEvent.MEMBER, (data) => {
      const u = extractUser(data);
      this.broadcast(token, {
        type: "join",
        payload: {
          ...u,
          timestamp: Date.now(),
        },
      });
    });

    tiktok.on(WebcastEvent.GIFT, (data) => {
      const giftType = Number(data?.gift?.type ?? data?.giftType ?? data?.giftDetails?.giftType ?? 0);
      if (giftType === 1 && !data?.repeatEnd) return;

      const u = extractUser(data);
      const giftName = data?.gift?.name || data?.giftDetails?.giftName || data?.giftName || "Gift";
      const giftIcon =
        data?.gift?.image?.urlList?.[0] ||
        data?.giftDetails?.icon?.url?.[0] ||
        data?.giftPictureUrl ||
        "";
      const repeatCount = Number(data?.repeatCount ?? data?.comboCount ?? 1);
      const diamondUnit = Number(
        data?.gift?.diamondCount ?? data?.giftDetails?.diamondCount ?? data?.diamondCount ?? 1
      );
      const diamonds = diamondUnit * repeatCount;

      const key = u.username || u.user || "anon";
      const prev = session.topGifts.get(key) || {
        user: u.user,
        avatar: u.avatar,
        total: 0,
      };
      prev.total += diamonds;
      if (u.avatar) prev.avatar = u.avatar;
      session.topGifts.set(key, prev);

      this.broadcast(token, {
        type: "gift",
        payload: {
          ...u,
          giftName,
          giftIcon,
          repeatCount,
          diamonds,
          timestamp: Date.now(),
        },
      });

      this.emitLeaderboard(session, "top_gift", session.topGifts);
    });

    tiktok.on(WebcastEvent.LIKE, (data) => {
      const u = extractUser(data);
      const likes = Number(data?.count ?? data?.likeCount ?? 1);
      const totalRoomLikes = Number(data?.total ?? data?.totalLikeCount ?? 0);
      session.likeCount = totalRoomLikes > 0 ? totalRoomLikes : session.likeCount + likes;

      const key = u.username || u.user || "anon";
      const prev = session.topLikes.get(key) || {
        user: u.user,
        avatar: u.avatar,
        total: 0,
      };
      prev.total += likes;
      if (u.avatar) prev.avatar = u.avatar;
      session.topLikes.set(key, prev);

      this.broadcast(token, {
        type: "tap",
        payload: {
          ...u,
          likeCount: likes,
          totalLikeCount: session.likeCount,
          timestamp: Date.now(),
        },
      });

      this.broadcast(token, {
        type: "live_stats",
        payload: {
          viewer_count: session.viewerCount,
          like_count: session.likeCount,
        },
      });

      this.emitLeaderboard(session, "top_like", session.topLikes);
    });

    tiktok.on(WebcastEvent.SHARE, (data) => {
      const u = extractUser(data);
      this.broadcast(token, {
        type: "share",
        payload: {
          ...u,
          timestamp: Date.now(),
        },
      });
    });

    tiktok.on(WebcastEvent.FOLLOW, (data) => {
      const u = extractUser(data);
      this.broadcast(token, {
        type: "follow",
        payload: {
          ...u,
          timestamp: Date.now(),
        },
      });
    });

    tiktok.on(WebcastEvent.STREAM_END, () => {
      session.manualDisconnect = true;
      if (session.reconnectTimer) {
        clearTimeout(session.reconnectTimer);
        session.reconnectTimer = null;
      }
      session.connected = false;
      session.lastError = "Siaran LIVE telah berakhir.";
      this.sessions.delete(token);
      this.broadcast(token, {
        type: "live_status",
        payload: { connected: false, error: session.lastError },
      });
    });

    tiktok.on(ControlEvent.DISCONNECTED, () => {
      if (this.sessions.get(token) !== session) return;
      if (session.manualDisconnect || this.isExpired(session.expiredAt)) {
        session.connected = false;
        this.sessions.delete(token);
        this.broadcast(token, {
          type: "live_status",
          payload: { connected: false, error: session.lastError },
        });
        return;
      }
      this.scheduleReconnect(session);
    });

    tiktok.on(ControlEvent.ERROR, (err) => {
      console.error(`[TikTok Stream Error] @${session.username}:`, err?.message || err);
    });
  }

  scheduleReconnect(session) {
    if (session.reconnecting || session.manualDisconnect) return;
    const maxAttempts = 5;
    if (session.reconnectAttempts >= maxAttempts) {
      session.connected = false;
      session.lastError = "Koneksi ke TikTok LIVE terputus. Silakan hubungkan kembali.";
      this.sessions.delete(session.token);
      this.broadcast(session.token, {
        type: "live_status",
        payload: { connected: false, error: session.lastError },
      });
      return;
    }

    session.reconnecting = true;
    session.reconnectAttempts += 1;
    const delayMs = Math.min(3000 * session.reconnectAttempts, 12000);
    console.warn(
      `[TikTok Auto-Reconnect] @${session.username} percobaan ${session.reconnectAttempts}/${maxAttempts} dalam ${delayMs}ms...`
    );

    session.reconnectTimer = setTimeout(async () => {
      session.reconnectTimer = null;
      if (session.manualDisconnect || this.sessions.get(session.token) !== session) {
        session.reconnecting = false;
        return;
      }
      if (this.isExpired(session.expiredAt)) {
        session.reconnecting = false;
        this.disconnect(session.token, "Masa aktif lisensi telah berakhir.");
        return;
      }

      try {
        try {
          session.tiktok.disconnect();
        } catch {
          // abaikan
        }
        const nextTiktok = new TikTokLiveConnection(session.username, {
          processInitialData: false,
          enableExtendedGiftInfo: true,
          fetchRoomInfoOnConnect: false,
          disableEulerFallbacks: false,
        });
        session.tiktok = nextTiktok;
        this.bindTikTokEvents(session);

        const state = await nextTiktok.connect();
        if (session.manualDisconnect || this.sessions.get(session.token) !== session) {
          try {
            nextTiktok.disconnect();
          } catch {
            // abaikan
          }
          return;
        }
        session.connected = true;
        session.reconnecting = false;
        session.reconnectAttempts = 0;
        session.roomId = state?.roomId || session.roomId;
        console.log(`[TikTok Reconnected] @${session.username}`);
      } catch (err) {
        console.error(`[TikTok Reconnect Failed] @${session.username}:`, err?.message || err);
        session.reconnecting = false;
        this.scheduleReconnect(session);
      }
    }, delayMs);
  }

  emitLeaderboard(session, type, map) {
    const leaders = Array.from(map.values())
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
    this.broadcast(session.token, {
      type,
      payload: { leaders, timestamp: Date.now() },
    });
  }

  updateConfig(token, overlayKey, templateId, settings) {
    const session = this.sessions.get(token);
    if (session && overlayKey === "music_request") {
      session.musicRequestEnabled = Boolean(settings?.enabled);
    }
    this.broadcast(token, {
      type: "config_update",
      overlay_key: overlayKey,
      template_id: templateId,
      settings,
    });
  }

  disconnect(token, reason = null) {
    const session = this.sessions.get(token);
    if (!session) return;
    session.manualDisconnect = true;
    if (session.reconnectTimer) {
      clearTimeout(session.reconnectTimer);
      session.reconnectTimer = null;
    }
    try {
      session.tiktok.disconnect();
    } catch {
      // abaikan error saat menutup socket
    }
    session.connected = false;
    session.lastError = reason;
    this.sessions.delete(token);
    this.broadcast(token, {
      type: "live_status",
      payload: { connected: false, error: reason },
    });
  }

  getStatus(token) {
    const session = this.sessions.get(token);
    if (!session) {
      return {
        ok: true,
        connected: false,
        viewer_count: 0,
        like_count: 0,
        connected_at: null,
      };
    }
    return {
      ok: true,
      connected: session.connected,
      username: session.username,
      viewer_count: session.viewerCount,
      like_count: session.likeCount,
      connected_at: session.connectedAt,
      error: session.lastError,
    };
  }
}
