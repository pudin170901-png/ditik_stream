/**
 * Auto Caption Template 3 — 3D Kinetic Transparent (Atas Tengah, Kata Demi Kata Cepat Hilang)
 */
export function createRenderer(root, { escapeHtml }) {
  root.innerHTML = `
    <style>
      @keyframes caption3dIn {
        0% { opacity: 0; transform: perspective(700px) rotateX(-24deg) translateY(-14px) scale(0.9); }
        100% { opacity: 1; transform: perspective(700px) rotateX(-5deg) translateY(0) scale(1); }
      }
      @keyframes caption3dOut {
        0% { opacity: 1; transform: perspective(700px) rotateX(-5deg) translateY(0) scale(1); }
        100% { opacity: 0; transform: perspective(700px) rotateX(18deg) translateY(-12px) scale(0.92); }
      }
      .caption-3d-wrap {
        position: fixed;
        top: 28px;
        left: 24px;
        right: 24px;
        display: flex;
        justify-content: center;
        pointer-events: none;
        background: transparent;
      }
      .caption-3d-text {
        max-width: 960px;
        text-align: center;
        font-size: 36px;
        font-weight: 900;
        letter-spacing: 0.4px;
        line-height: 1.25;
        color: #ffffff;
        -webkit-text-stroke: 1.5px #0f172a;
        text-shadow:
          0 1px 0 #38bdf8,
          0 2px 0 #0284c7,
          0 3px 0 #0369a1,
          0 4px 0 #1e1b4b,
          0 5px 0 #0f172a,
          0 6px 0 #020617,
          0 12px 24px rgba(0, 0, 0, 0.78),
          0 0 22px rgba(34, 211, 238, 0.55);
        transform-style: preserve-3d;
        animation: caption3dIn 0.18s cubic-bezier(.22, 1, .36, 1) forwards;
      }
      .caption-3d-text.is-leaving {
        animation: caption3dOut 0.15s ease-in forwards;
      }
    </style>
    <div id="caption-3d-stage" class="caption-3d-wrap"></div>
  `;

  const stage = root.querySelector("#caption-3d-stage");
  let lastFinalNorm = "";
  let lastFinalAt = 0;
  let lastRenderedNorm = "";
  let utteranceOpen = false;
  let hideTimer = null;
  let removeTimer = null;

  function normalizeText(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function clearNow() {
    clearTimeout(hideTimer);
    clearTimeout(removeTimer);
    const el = stage.querySelector("#active-3d-caption");
    if (el) {
      el.classList.add("is-leaving");
      removeTimer = setTimeout(() => {
        stage.innerHTML = "";
        utteranceOpen = false;
        lastRenderedNorm = "";
      }, 160);
    } else {
      stage.innerHTML = "";
      utteranceOpen = false;
      lastRenderedNorm = "";
    }
  }

  function scheduleClear(ms) {
    clearTimeout(hideTimer);
    clearTimeout(removeTimer);
    hideTimer = setTimeout(clearNow, ms);
  }

  return {
    onEvent(data) {
      if (data?.clear === true) {
        clearNow();
        return;
      }

      const words = String(data.text || "").trim().split(/\s+/).filter(Boolean).slice(-5);
      if (words.length === 0) return;
      const clean = words.join(" ");

      const norm = normalizeText(clean);
      if (!norm) return;

      const now = Date.now();
      const isFinal = Boolean(data.isFinal);

      if (norm === lastFinalNorm && now - lastFinalAt < 2500) {
        return;
      }
      if (norm === lastRenderedNorm && !isFinal) {
        scheduleClear(650);
        return;
      }

      const activeEl = stage.querySelector("#active-3d-caption");
      if (utteranceOpen && activeEl && !activeEl.classList.contains("is-leaving")) {
        activeEl.textContent = clean;
      } else {
        stage.innerHTML = `<div class="caption-3d-text" id="active-3d-caption">${escapeHtml(clean)}</div>`;
        utteranceOpen = true;
      }

      lastRenderedNorm = norm;

      if (isFinal) {
        lastFinalNorm = norm;
        lastFinalAt = now;
        utteranceOpen = false;
        scheduleClear(850);
      } else {
        scheduleClear(650);
      }
    },
    destroy() {
      clearTimeout(hideTimer);
      clearTimeout(removeTimer);
    },
  };
}
