export function createRenderer(root, { escapeHtml, renderAvatar }) {
  root.innerHTML = `<div id="chat-list" style="display:flex;flex-direction:column;gap:10px;max-width:440px;"></div>`;
  const list = root.querySelector("#chat-list");

  return {
    onEvent(data) {
      const el = document.createElement("div");
      el.className = "glass-card anim-slide";
      el.style.cssText = "display:flex;align-items:flex-start;gap:12px;padding:12px 16px;border-left:4px solid #22d3ee;";
      el.innerHTML = `
        ${renderAvatar(data.avatar, data.user)}
        <div style="min-width:0;flex:1;">
          <div style="font-size:13px;font-weight:700;color:#67e8f9;margin-bottom:2px;">${escapeHtml(data.user || "Penonton")}</div>
          <div style="font-size:15px;line-height:1.4;color:#f8fafc;word-break:break-word;">${escapeHtml(data.comment || "")}</div>
        </div>
      `;
      list.appendChild(el);
      while (list.children.length > 6) list.removeChild(list.firstChild);
    },
  };
}
