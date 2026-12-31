export function createRenderer(root, { escapeHtml }) {
  root.innerHTML = `<div id="tap-zone" style="position:relative;width:360px;height:200px;"></div>`;
  const zone = root.querySelector("#tap-zone");

  return {
    onEvent(data) {
      const bubble = document.createElement("div");
      bubble.className = "anim-float";
      const left = 12 + Math.floor(Math.random() * 140);
      bubble.style.cssText = `position:absolute;bottom:10px;left:${left}px;display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:rgba(244,63,94,0.9);box-shadow:0 8px 20px rgba(244,63,94,0.4);font-size:13px;font-weight:700;color:#fff;`;
      bubble.innerHTML = `<span>❤️</span><span>${escapeHtml(data.user || "Penonton")} +${Number(data.likeCount || 10)}</span>`;
      zone.appendChild(bubble);
      setTimeout(() => bubble.remove(), 1900);
    },
  };
}
