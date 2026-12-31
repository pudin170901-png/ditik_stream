function playTrackAudio(videoId) {
  const host = document.getElementById("audio-host");
  if (!host) return;
  if (videoId) {
    host.innerHTML = `<iframe width="200" height="200" allow="autoplay; encrypted-media" src="https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1&enablejsapi=1&rel=0" frameborder="0"></iframe>`;
    return;
  }
  // Fallback soft Web Audio synth preview untuk mode Tes tanpa videoId
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const notes = [440, 554.37, 659.25];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.06, ctx.currentTime + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.14 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.14);
      osc.stop(ctx.currentTime + idx * 0.14 + 0.48);
    });
  } catch {
    // abaikan jika autoplay diblokir browser
  }
}

export function createRenderer(root, { escapeHtml }) {
  function renderNowPlaying(track) {
    root.innerHTML = `
      <div class="glass-card anim-pop" style="display:inline-flex;align-items:center;gap:16px;padding:14px 22px;border-color:rgba(34,211,238,0.55);min-width:370px;">
        <div style="width:54px;height:54px;border-radius:999px;background:radial-gradient(circle at center,#0f172a 24%,#22d3ee 25%,#6366f1 65%,#0f172a 100%);border:2px solid #22d3ee;animation:spinSlow 5s linear infinite;flex-shrink:0;"></div>
        <div style="flex:1;min-width:0;">
          <div style="font-size:11px;font-weight:800;letter-spacing:1.2px;color:#22d3ee;text-transform:uppercase;">🎵 Now Playing • Req by ${escapeHtml(track.requester || "Penonton")}</div>
          <div style="font-size:16px;font-weight:800;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(track.title || "Judul Lagu")}</div>
          <div style="font-size:13px;color:#cbd5e1;">${escapeHtml(track.artist || "Nama Artis")}</div>
        </div>
        <div style="display:flex;align-items:flex-end;gap:3px;height:24px;">
          <span style="width:4px;background:#22d3ee;border-radius:4px;animation:eqPulse 0.7s infinite;"></span>
          <span style="width:4px;background:#f43f5e;border-radius:4px;animation:eqPulse 0.55s infinite 0.15s;"></span>
          <span style="width:4px;background:#a855f7;border-radius:4px;animation:eqPulse 0.8s infinite 0.25s;"></span>
        </div>
      </div>
    `;
  }

  return {
    onEvent(data) {
      renderNowPlaying(data);
      playTrackAudio(data.videoId);
    },
    destroy() {
      const host = document.getElementById("audio-host");
      if (host) host.innerHTML = "";
    },
  };
}
