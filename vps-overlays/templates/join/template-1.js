export function createRenderer(root, { escapeHtml, renderAvatar }) {
  root.innerHTML = `<div id="join-slot"></div>`;
  const slot = root.querySelector("#join-slot");
  let timer = null;

  return {
    onEvent(data) {
      clearTimeout(timer);
      slot.innerHTML = `
        <div class="glass-card anim-slide" style="display:inline-flex;align-items:center;gap:12px;padding:10px 20px 10px 12px;border-radius:999px;border-color:rgba(34,211,238,0.5);">
          ${renderAvatar(data.avatar, data.user)}
          <div>
            <div style="font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#22d3ee;font-weight:700;">Selamat Datang</div>
            <div style="font-size:15px;font-weight:700;color:#fff;">${escapeHtml(data.user || "Penonton")} baru saja bergabung!</div>
          </div>
        </div>
      `;
      timer = setTimeout(() => { slot.innerHTML = ""; }, 4500);
    },
  };
}
