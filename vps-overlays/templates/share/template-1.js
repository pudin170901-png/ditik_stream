export function createRenderer(root, { escapeHtml, renderAvatar }) {
  root.innerHTML = `<div id="share-ribbon"></div>`;
  const slot = root.querySelector("#share-ribbon");
  let timer = null;

  return {
    onEvent(data) {
      clearTimeout(timer);
      slot.innerHTML = `
        <div class="glass-card anim-slide" style="display:inline-flex;align-items:center;gap:12px;padding:12px 20px;border-left:4px solid #10b981;">
          ${renderAvatar(data.avatar, data.user)}
          <div>
            <div style="font-size:11px;font-weight:800;letter-spacing:1px;color:#34d399;text-transform:uppercase;">🔗 Terima Kasih Sudah Share</div>
            <div style="font-size:15px;font-weight:700;color:#fff;">${escapeHtml(data.user || "Penonton")} membagikan LIVE ini!</div>
          </div>
        </div>
      `;
      timer = setTimeout(() => { slot.innerHTML = ""; }, 4500);
    },
  };
}
