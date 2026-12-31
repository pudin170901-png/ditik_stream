export function createRenderer(root, { escapeHtml, renderAvatar }) {
  root.innerHTML = `<div id="share-toast"></div>`;
  const slot = root.querySelector("#share-toast");
  let timer = null;

  return {
    onEvent(data) {
      clearTimeout(timer);
      slot.innerHTML = `
        <div class="anim-pop" style="display:inline-flex;align-items:center;gap:12px;padding:12px 22px;border-radius:999px;background:linear-gradient(90deg,#059669,#06b6d4);box-shadow:0 10px 28px rgba(16,185,129,0.4);">
          ${renderAvatar(data.avatar, data.user)}
          <div style="font-size:14px;font-weight:800;color:#fff;">🚀 ${escapeHtml(data.user || "Penonton")} membagikan siaran!</div>
        </div>
      `;
      timer = setTimeout(() => { slot.innerHTML = ""; }, 4500);
    },
  };
}
