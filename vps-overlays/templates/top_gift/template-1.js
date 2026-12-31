export function createRenderer(root, { escapeHtml, renderAvatar }) {
  function renderBoard(leaders) {
    const crowns = ["👑", "🥈", "🥉", "4", "5"];
    root.innerHTML = `
      <div class="glass-card" style="width:330px;padding:16px;border-color:rgba(245,158,11,0.55);background:linear-gradient(180deg,rgba(30,27,75,0.9),rgba(15,23,42,0.92));">
        <div style="font-size:13px;font-weight:800;letter-spacing:1.2px;color:#fbbf24;margin-bottom:12px;text-transform:uppercase;">👑 Top Gift Sultan</div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${leaders.map((item, i) => `
            <div class="anim-slide" style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;background:rgba(251,191,36,0.08);border:1px solid rgba(251,191,36,0.2);">
              <span style="width:22px;text-align:center;font-weight:800;">${crowns[i] || i + 1}</span>
              ${renderAvatar(item.avatar, item.user)}
              <div style="flex:1;min-width:0;font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(item.user)}</div>
              <div style="font-size:13px;font-weight:800;color:#fcd34d;">💎 ${Number(item.total || 0).toLocaleString("id-ID")}</div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  return {
    onEvent(data) {
      const leaders = Array.isArray(data.leaders) ? data.leaders : [];
      if (leaders.length > 0) renderBoard(leaders);
    },
  };
}
