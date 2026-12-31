export function createRenderer(root, { escapeHtml, renderAvatar }) {
  root.innerHTML = `<div id="follow-ribbon"></div>`;
  const slot = root.querySelector("#follow-ribbon");
  let timer = null;

  return {
    onEvent(data) {
      clearTimeout(timer);
      slot.innerHTML = `
        <div class="anim-slide" style="display:inline-flex;align-items:center;gap:12px;padding:12px 22px;border-radius:16px;background:linear-gradient(135deg,#7c3aed,#ec4899);box-shadow:0 12px 30px rgba(124,58,237,0.45);">
          ${renderAvatar(data.avatar, data.user)}
          <div>
            <div style="font-size:15px;font-weight:900;color:#fff;">+1 FOLLOW • ${escapeHtml(data.user || "Pengikut Baru")}</div>
            <div style="font-size:12px;color:rgba(255,255,255,0.88);">Selamat bergabung di komunitas!</div>
          </div>
        </div>
      `;
      timer = setTimeout(() => { slot.innerHTML = ""; }, 5000);
    },
  };
}
