export function createRenderer(root, { escapeHtml, renderAvatar }) {
  root.innerHTML = `<div id="join-banner"></div>`;
  const slot = root.querySelector("#join-banner");
  let timer = null;

  return {
    onEvent(data) {
      clearTimeout(timer);
      slot.innerHTML = `
        <div class="anim-pop" style="display:inline-flex;align-items:center;gap:14px;padding:14px 24px;border-radius:18px;background:linear-gradient(90deg,rgba(14,165,233,0.92),rgba(139,92,246,0.92));box-shadow:0 12px 32px rgba(14,165,233,0.4);">
          ${renderAvatar(data.avatar, data.user)}
          <div>
            <div style="font-size:16px;font-weight:800;color:#fff;">✨ ${escapeHtml(data.user || "Penonton")}</div>
            <div style="font-size:12px;color:rgba(255,255,255,0.9);">Masuk ke room LIVE sekarang</div>
          </div>
        </div>
      `;
      timer = setTimeout(() => { slot.innerHTML = ""; }, 4500);
    },
  };
}
