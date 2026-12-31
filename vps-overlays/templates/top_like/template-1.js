export function createRenderer(root, { escapeHtml, renderAvatar }) {
  function renderList(leaders) {
    const medals = ["🥇", "🥈", "🥉", "4", "5"];
    root.innerHTML = `
      <div class="glass-card" style="width:320px;padding:16px;border-color:rgba(244,63,94,0.45);">
        <div style="font-size:13px;font-weight:800;letter-spacing:1px;color:#fb7185;margin-bottom:12px;text-transform:uppercase;">❤️ Top Like LIVE</div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${leaders.map((item, i) => `
            <div class="anim-slide" style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,0.06);">
              <span style="width:22px;text-align:center;font-weight:800;">${medals[i] || i + 1}</span>
              ${renderAvatar(item.avatar, item.user)}
              <div style="flex:1;min-width:0;font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(item.user)}</div>
              <div style="font-size:13px;font-weight:800;color:#fda4af;">${Number(item.total || 0).toLocaleString("id-ID")}</div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  return {
    onEvent(data) {
      const leaders = Array.isArray(data.leaders) ? data.leaders : [];
      if (leaders.length > 0) renderList(leaders);
    },
  };
}
