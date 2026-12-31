export function createRenderer(root, { escapeHtml, renderAvatar }) {
  root.innerHTML = `<div id="chat-bubbles" style="display:flex;flex-direction:column;gap:10px;max-width:440px;"></div>`;
  const list = root.querySelector("#chat-bubbles");

  return {
    onEvent(data) {
      const el = document.createElement("div");
      el.className = "anim-pop";
      el.style.cssText = "display:flex;align-items:center;gap:10px;";
      el.innerHTML = `
        ${renderAvatar(data.avatar, data.user)}
        <div style="background:linear-gradient(135deg,rgba(99,102,241,0.9),rgba(244,63,94,0.85));padding:10px 16px;border-radius:18px 18px 18px 4px;box-shadow:0 8px 24px rgba(99,102,241,0.35);max-width:360px;">
          <div style="font-size:12px;font-weight:800;color:#fef08a;">@${escapeHtml(data.user || "Penonton")}</div>
          <div style="font-size:14px;color:#fff;margin-top:2px;">${escapeHtml(data.comment || "")}</div>
        </div>
      `;
      list.appendChild(el);
      while (list.children.length > 6) list.removeChild(list.firstChild);
    },
  };
}
