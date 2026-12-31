export function createRenderer(root, { escapeHtml }) {
  function renderCompact(leaders) {
    root.innerHTML = `
      <div style="display:inline-flex;gap:10px;flex-wrap:wrap;">
        ${leaders.slice(0, 3).map((item, i) => `
          <div class="anim-pop" style="padding:10px 16px;border-radius:14px;background:linear-gradient(135deg,rgba(244,63,94,0.88),rgba(249,115,22,0.88));box-shadow:0 8px 20px rgba(244,63,94,0.35);">
            <div style="font-size:11px;font-weight:800;opacity:0.9;">#${i + 1} TOP LIKE</div>
            <div style="font-size:14px;font-weight:800;color:#fff;">${escapeHtml(item.user)}</div>
            <div style="font-size:12px;color:#fff1f2;">❤️ ${Number(item.total || 0).toLocaleString("id-ID")}</div>
          </div>
        `).join("")}
      </div>
    `;
  }

  return {
    onEvent(data) {
      const leaders = Array.isArray(data.leaders) ? data.leaders : [];
      if (leaders.length > 0) renderCompact(leaders);
    },
  };
}
