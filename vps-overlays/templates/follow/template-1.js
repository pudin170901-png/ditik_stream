export function createRenderer(root, { escapeHtml, renderAvatar }) {
  root.innerHTML = `<div id="follow-badge"></div>`;
  const slot = root.querySelector("#follow-badge");
  let timer = null;

  return {
    onEvent(data) {
      clearTimeout(timer);
      slot.innerHTML = `
        <div class="glass-card anim-pop" style="display:inline-flex;align-items:center;gap:14px;padding:14px 22px;border-color:rgba(168,85,247,0.6);">
          ${renderAvatar(data.avatar, data.user)}
          <div>
            <div style="font-size:11px;font-weight:800;letter-spacing:1.2px;color:#c084fc;text-transform:uppercase;">⭐ Follower Baru</div>
            <div style="font-size:16px;font-weight:800;color:#fff;">${escapeHtml(data.user || "Pengikut Baru")}</div>
            <div style="font-size:12px;color:#cbd5e1;">Terima kasih sudah follow!</div>
          </div>
        </div>
      `;
      timer = setTimeout(() => { slot.innerHTML = ""; }, 5000);
    },
  };
}
