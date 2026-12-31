export function createRenderer(root, { escapeHtml, renderAvatar }) {
  root.innerHTML = `<div id="gift-holo"></div>`;
  const stage = root.querySelector("#gift-holo");
  let timer = null;

  return {
    onEvent(data) {
      clearTimeout(timer);
      stage.innerHTML = `
        <div class="anim-pop" style="display:inline-flex;align-items:center;gap:14px;padding:14px 22px;border-radius:16px;background:linear-gradient(120deg,rgba(236,72,153,0.92),rgba(99,102,241,0.92),rgba(6,182,212,0.92));box-shadow:0 12px 35px rgba(236,72,153,0.45);">
          ${renderAvatar(data.avatar, data.user)}
          <div>
            <div style="font-size:16px;font-weight:900;color:#fff;">${escapeHtml(data.user || "Supporter")}</div>
            <div style="font-size:13px;color:#fdf2f8;">💎 ${escapeHtml(data.giftName || "TikTok Universe")} (${Number(data.diamonds || 100)} Koin)</div>
          </div>
          <div style="background:rgba(15,23,42,0.45);padding:6px 12px;border-radius:999px;font-weight:900;font-size:18px;color:#fff;">×${Number(data.repeatCount || 1)}</div>
        </div>
      `;
      timer = setTimeout(() => { stage.innerHTML = ""; }, 5500);
    },
  };
}
