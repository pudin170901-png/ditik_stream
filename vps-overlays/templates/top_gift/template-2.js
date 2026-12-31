export function createRenderer(root, { escapeHtml }) {
  function renderVip(leaders) {
    root.innerHTML = `
      <div style="display:inline-flex;gap:10px;flex-wrap:wrap;">
        ${leaders.slice(0, 3).map((item, i) => `
          <div class="anim-pop" style="padding:10px 18px;border-radius:16px;background:linear-gradient(135deg,#eab308,#d97706);color:#0f172a;box-shadow:0 10px 24px rgba(234,179,8,0.38);">
            <div style="font-size:11px;font-weight:900;">VIP #${i + 1}</div>
            <div style="font-size:15px;font-weight:900;">${escapeHtml(item.user)}</div>
            <div style="font-size:12px;font-weight:700;">💎 ${Number(item.total || 0).toLocaleString("id-ID")} Koin</div>
          </div>
        `).join("")}
      </div>
    `;
  }

  return {
    onEvent(data) {
      const leaders = Array.isArray(data.leaders) ? data.leaders : [];
      if (leaders.length > 0) renderVip(leaders);
    },
  };
}
