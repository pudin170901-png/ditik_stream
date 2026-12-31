/**
 * Auto Caption Template 1 — Live Subtitle Stream (Cepat Hilang Kata Demi Kata)
 */
export function createRenderer(root, { escapeHtml }) {
  let hideTimer = null;
  let removeTimer = null;

  function clearNow() {
    clearTimeout(hideTimer);
    clearTimeout(removeTimer);
    const el = root.querySelector("#cap1-box");
    if (el) {
      el.style.transition = "opacity 0.15s ease, transform 0.15s ease";
      el.style.opacity = "0";
      el.style.transform = "translateY(-8px)";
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

      const existing = root.querySelector("#cap1-text");
      if (existing) {
        existing.textContent = text;
        existing.style.color = data.isFinal ? "#ffffff" : "#a5f3fc";
      } else {
        root.innerHTML = `
          <div style="position:fixed;bottom:24px;left:16px;right:16px;display:flex;justify-content:center;pointer-events:none;">
            <div id="cap1-box" class="glass-card anim-slide" style="max-width:780px;padding:12px 24px;border-radius:16px;background:rgba(7,11,20,0.88);border-color:rgba(34,211,238,0.55);text-align:center;">
              <div id="cap1-text" style="font-size:24px;font-weight:800;line-height:1.3;color:${data.isFinal ? "#ffffff" : "#a5f3fc"};text-shadow:0 2px 10px rgba(0,0,0,0.7);">
                ${escapeHtml(text)}
              </div>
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
