import ytSearch from "yt-search";

/**
 * Parsing komentar TikTok untuk Music Request.
 * Mendukung format:
 *   1. "Judul Lagu, Nama Artis" (sesuai instruksi: komentar judul lagu, nama artis)
 *   2. "!play Judul Lagu - Nama Artis" / "!req Judul Lagu, Nama Artis"
 */
export function parseMusicComment(comment) {
  const raw = String(comment || "").trim();
  if (!raw || raw.length < 4 || raw.length > 120) return null;

  const cmdMatch = raw.match(/^!(?:play|req|request|lagu|musik)\s+(.+)$/i);
  if (cmdMatch) {
    const body = cmdMatch[1].trim();
    const parts = body.split(/[-,]/).map((s) => s.trim()).filter(Boolean);
    return {
      title: parts[0] || body,
      artist: parts[1] || "",
      query: body,
    };
  }

  // Format langsung: "Judul Lagu, Nama Artis"
  if (raw.includes(",")) {
    const parts = raw.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length === 2 && parts[0].length >= 2 && parts[1].length >= 2) {
      return {
        title: parts[0],
        artist: parts[1],
        query: `${parts[0]} ${parts[1]}`,
      };
    }
  }

  return null;
}

/**
 * Mencari video/audio YouTube untuk diputar otomatis pada Overlay Music Request.
 */
export async function resolveMusicTrack(query, fallbackTitle, fallbackArtist) {
  try {
    const result = await ytSearch(query);
    const video = result?.videos?.[0];
    if (!video) {
      return {
        title: fallbackTitle,
        artist: fallbackArtist || "Unknown Artist",
        videoId: null,
        thumbnail: "",
        duration: "03:30",
      };
    }
    return {
      title: video.title || fallbackTitle,
      artist: fallbackArtist || video.author?.name || "YouTube Music",
      videoId: video.videoId,
      thumbnail: video.thumbnail || "",
      duration: video.timestamp || "03:30",
    };
  } catch {
    return {
      title: fallbackTitle,
      artist: fallbackArtist || "Unknown Artist",
      videoId: null,
      thumbnail: "",
      duration: "03:30",
    };
  }
}
