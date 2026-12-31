export function createRenderer(root, { escapeHtml, renderAvatar }) {
  root.innerHTML = `<div id="tap-combo"></div>`;
  const slot = root.querySelector("#tap-combo");
  let timer = null;

  return {
    onEvent(data) {
      clearTimeout(timer);
      slot.innerHTML = `
        <div class="glass-card anim-pop" style="display:inline-flex;align-items:center;gap:12px;padding:12px 20px;border-color:rgba(244,63,94,0.55);">
          ${renderAvatar(data.avatar, data.user)}
          <div>
            <div style="font-size:12px;color:#fda4af;font-weight:700;">TAP LAYAR COMBO</div>
            <div style="font-size:15px;font-weight:800;color:#fff;">${escapeHtml(data.user || "Penonton")}</div>
          </div>
          <div style="font-size:22px;font-weight:900;color:#fb7185;margin-left:8px;">❤️ +${Number(data.likeCount || 15)}</div>
        </div>
      `;
      timer = setTimeout(() => { slot.innerHTML = ""; }, 4000);
    },
  };
}
