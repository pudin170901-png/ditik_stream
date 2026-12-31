export function createRenderer(root, { escapeHtml, renderAvatar }) {
  root.innerHTML = `<div id="gift-stage"></div>`;
  const stage = root.querySelector("#gift-stage");
  let timer = null;

  return {
    onEvent(data) {
      clearTimeout(timer);
      stage.innerHTML = `
        <div class="anim-pop" style="display:inline-flex;align-items:center;gap:16px;padding:16px 24px;border-radius:20px;background:linear-gradient(135deg,rgba(15,23,42,0.95),rgba(88,28,135,0.92));border:2px solid #f59e0b;box-shadow:0 0 36px rgba(245,158,11,0.45);">
          ${renderAvatar(data.avatar, data.user)}
          <div>
            <div style="font-size:11px;font-weight:800;letter-spacing:1.5px;color:#fbbf24;text-transform:uppercase;">🎁 Gift Masuk</div>
            <div style="font-size:17px;font-weight:800;color:#fff;">${escapeHtml(data.user || "Sultan")}</div>
            <div style="font-size:13px;color:#fde68a;">Mengirim <b>${escapeHtml(data.giftName || "Rose")}</b> ×${Number(data.repeatCount || 1)}</div>
          </div>
          <div style="font-size:28px;font-weight:900;color:#fbbf24;padding-left:8px;">×${Number(data.repeatCount || 1)}</div>
        </div>
      `;
      timer = setTimeout(() => { stage.innerHTML = ""; }, 5500);
    },
  };
}
