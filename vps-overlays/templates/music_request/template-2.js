function playTrackAudio(videoId) {
  const host = document.getElementById("audio-host");
  if (!host) return;
  if (videoId) {
    host.innerHTML = `<iframe width="200" height="200" allow="autoplay; encrypted-media" src="https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1&enablejsapi=1&rel=0" frameborder="0"></iframe>`;
  }
}

export function createRenderer(root, { escapeHtml }) {
  return {
    onEvent(data) {
      root.innerHTML = `
        <div class="anim-slide" style="display:inline-flex;align-items:center;gap:14px;padding:12px 20px;border-radius:999px;background:linear-gradient(90deg,rgba(15,23,42,0.92),rgba(49,46,129,0.92));border:1px solid rgba(244,63,94,0.5);box-shadow:0 10px 28px rgba(0,0,0,0.4);">
          <span style="font-size:20px;">🎧</span>
          <div>
            <div style="font-size:14px;font-weight:800;color:#fff;">${escapeHtml(data.title || "Judul Lagu")} <span style="color:#fda4af;font-weight:600;">— ${escapeHtml(data.artist || "Artis")}</span></div>
            <div style="font-size:11px;color:#94a3b8;">Request dari @${escapeHtml(data.requester || "Penonton")}</div>
          </div>
        </div>
      `;
      playTrackAudio(data.videoId);
    },
    destroy() {
      const host = document.getElementById("audio-host");
      if (host) host.innerHTML = "";
    },
  };
}
