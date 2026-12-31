/**
 * Auto Caption Template 2 — Podcast Highlight Bar (Cepat Hilang Kata Demi Kata)
 */
export function createRenderer(root, { escapeHtml }) {
  let hideTimer = null;
  let removeTimer = null;

  function clearNow() {
    clearTimeout(hideTimer);
    clearTimeout(removeTimer);
    const el = root.querySelector("#cap2-box");
    if (el) {
      el.style.transition = "opacity 0.15s ease, transform 0.15s ease";
      el.style.opacity = "0";
      el.style.transform = "scale(0.94)";
      removeTimer = setTimeout(() => { root.innerHTML = ""; }, 160);
    } else {
      root.innerHTML = "";
    }
  }

  return {
    onEvent(data) {
      if (data?.clear === true) {
        clearNow();
        return;
      }
      clearTimeout(hideTimer);
      clearTimeout(removeTimer);

      const words = String(data.text || "").trim().split(/\s+/).filter(Boolean).slice(-6);
      if (words.length === 0) return;
      const text = words.join(" ");

      const existing = root.querySelector("#cap2-text");
      if (existing) {
        existing.textContent = text;
      } else {
        root.innerHTML = `
          <div style="position:fixed;bottom:24px;left:16px;right:16px;display:flex;justify-content:center;pointer-events:none;">
            <div id="cap2-box" class="anim-pop" style="max-width:800px;padding:12px 24px;border-radius:14px;background:linear-gradient(90deg,rgba(99,102,241,0.95),rgba(236,72,153,0.95));box-shadow:0 10px 28px rgba(99,102,241,0.45);text-align:center;">
              <span style="font-size:11px;font-weight:900;letter-spacing:1px;background:rgba(0,0,0,0.3);padding:3px 8px;border-radius:6px;margin-right:10px;vertical-align:middle;">LIVE CAPTION</span>
              <span id="cap2-text" style="font-size:22px;font-weight:800;color:#fff;vertical-align:middle;">${escapeHtml(text)}</span>
            </div>
          </div>
        `;
      }

      hideTimer = setTimeout(clearNow, data.isFinal ? 850 : 650);
    },
    destroy() {
      clearTimeout(hideTimer);
      clearTimeout(removeTimer);
    },
  };
}
