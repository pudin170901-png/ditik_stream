/**
 * Auto Caption Template 7 — Stiker Vinyl 3D (template-7.js)
 * Gaya: Die-Cut Glossy Vinyl Sticker 3D di atas latar belakang transparan penuh.
 * Elemen: Pinggiran putih die-cut tebal, warna solid mencolok (#FF2E63, #2563EB, #FFE600),
 * kilap laminasi diagonal (glossy vinyl), sudut mengelupas (peel & stick),
 * stiker mini "STICK!", "KATA -> DEMI -> KATA", petir & sparkle, serta kata demi kata cepat hilang.
 */
export function createRenderer(root, { escapeHtml }) {
  root.innerHTML = `
    <style>
      @keyframes vinylPeelStickIn {
        0% { opacity: 0; transform: perspective(750px) translateY(-30px) scale(1.1) rotate(-4deg) rotateX(18deg); }
        65% { opacity: 1; transform: perspective(750px) translateY(3px) scale(0.98) rotate(-1deg) rotateX(-2deg); }
        100% { opacity: 1; transform: perspective(750px) translateY(0) scale(1) rotate(-1.5deg) rotateX(0deg); }
      }
      @keyframes vinylPeelOut {
        0% { opacity: 1; transform: scale(1) rotate(-1.5deg); }
        100% { opacity: 0; transform: translateY(-16px) scale(0.92) rotate(3deg); }
      }
      .vinyl-stage {
        position: fixed;
        top: 28px;
        left: 20px;
        right: 20px;
        display: flex;
        justify-content: center;
        pointer-events: none;
        background: transparent;
      }
      .vinyl-wrap {
        position: relative;
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        max-width: 900px;
        padding: 18px 42px 14px;
        background: transparent;
        animation: vinylPeelStickIn 0.24s cubic-bezier(.22, 1, .36, 1) forwards;
      }
      .vinyl-wrap.is-leaving {
        animation: vinylPeelOut 0.16s ease-in forwards;
      }
      .vinyl-top-row {
        display: inline-flex;
        align-items: center;
        gap: 10px;
      }
      .vinyl-stick-badge {
        position: relative;
        padding: 4px 14px;
        border-radius: 10px;
        background: linear-gradient(135deg, #FF2E63 0%, #FF2E63 55%, #ff6b8f 100%);
        color: #FFFFFF;
        font-size: 12px;
        font-weight: 900;
        letter-spacing: 1px;
        border: 4px solid #FFFFFF;
        transform: rotate(-6deg);
        box-shadow: 0 6px 14px rgba(0, 0, 0, 0.42);
        overflow: hidden;
      }
      /* Efek sudut mengelupas (curled peel corner) */
      .vinyl-stick-badge::after {
        content: "";
        position: absolute;
        top: 0;
        right: 0;
        width: 11px;
        height: 11px;
        background: linear-gradient(225deg, #e2e8f0 48%, #94a3b8 52%, #ffffff 60%);
        border-bottom-left-radius: 4px;
        box-shadow: -2px 2px 4px rgba(0, 0, 0, 0.3);
      }
      .vinyl-mini-pill {
        padding: 4px 12px;
        border-radius: 999px;
        background: #FFE600;
        color: #0f172a;
        font-size: 10px;
        font-weight: 900;
        letter-spacing: 0.9px;
        border: 3.5px solid #FFFFFF;
        transform: rotate(2.5deg);
        box-shadow: 0 5px 12px rgba(0, 0, 0, 0.35);
      }
      .vinyl-words {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 8px 12px;
        text-align: center;
      }
      .vinyl-word {
        position: relative;
        display: inline-block;
        padding: 4px 16px;
        border-radius: 16px;
        font-size: 34px;
        font-weight: 900;
        line-height: 1.12;
        letter-spacing: 0.5px;
        text-transform: uppercase;
        border: 5px solid #FFFFFF;
        box-shadow:
          0 8px 18px rgba(0, 0, 0, 0.45),
          inset 0 3px 0 rgba(255, 255, 255, 0.38);
        overflow: hidden;
      }
      /* Kilap laminasi vinil diagonal */
      .vinyl-word::before {
        content: "";
        position: absolute;
        inset: -20% -10%;
        background: linear-gradient(125deg, transparent 34%, rgba(255,255,255,0.34) 46%, rgba(255,255,255,0.08) 54%, transparent 62%);
        pointer-events: none;
      }
      /* Sudut kanan-atas sedikit terangkat (peel corner) pada kata terakhir */
      .vinyl-word:last-child::after {
        content: "";
        position: absolute;
        top: 0;
        right: 0;
        width: 15px;
        height: 15px;
        background: linear-gradient(225deg, #f1f5f9 45%, #cbd5e1 52%, #ffffff 60%);
        border-bottom-left-radius: 6px;
        box-shadow: -3px 3px 6px rgba(0, 0, 0, 0.35);
      }
      .vinyl-word.v-magenta {
        background: #FF2E63;
        color: #FFFFFF;
        transform: rotate(-2deg);
      }
      .vinyl-word.v-blue {
        background: #2563EB;
        color: #FFFFFF;
        transform: rotate(1.8deg);
      }
      .vinyl-word.v-yellow {
        background: #FFE600;
        color: #0f172a;
        transform: rotate(-1.5deg);
      }
      .vinyl-deco {
        position: absolute;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: #FFFFFF;
        border-radius: 999px;
        padding: 4px;
        box-shadow: 0 5px 12px rgba(0, 0, 0, 0.38);
      }
    </style>
    <div id="vinyl-stage" class="vinyl-stage"></div>
  `;

  const stage = root.querySelector("#vinyl-stage");

  const BOLT_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M13 2L4 14H11L10 22L20 10H13L13 2Z" fill="#FFE600" stroke="#0f172a" stroke-width="2" stroke-linejoin="round"/></svg>`;
  const SPARK_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z" fill="#7C3AED" stroke="#0f172a" stroke-width="1.6" stroke-linejoin="round"/></svg>`;

  let hideTimer = null;
  let removeTimer = null;
  let lastFinalNorm = "";
  let lastFinalAt = 0;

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
    const el = stage.querySelector("#vinyl-wrap");
    if (el) {
      el.classList.add("is-leaving");
      removeTimer = setTimeout(() => {
        stage.innerHTML = "";
      }, 170);
    } else {
      stage.innerHTML = "";
    }
  }

  function scheduleClear(ms) {
    clearTimeout(hideTimer);
    clearTimeout(removeTimer);
    hideTimer = setTimeout(clearNow, ms);
  }

  function buildWords(text) {
    const styles = ["v-magenta", "v-blue", "v-yellow"];
    return text
      .split(/\s+/)
      .filter(Boolean)
      .slice(-5)
      .map((w, idx) => `<span class="vinyl-word ${styles[idx % styles.length]}">${escapeHtml(w)}</span>`)
      .join("");
  }

  function ensureWrap() {
    let el = stage.querySelector("#vinyl-wrap");
    if (el && !el.classList.contains("is-leaving")) return el;

    stage.innerHTML = `
      <div class="vinyl-wrap" id="vinyl-wrap">
        <div class="vinyl-deco" style="left:4px;top:14px;transform:rotate(-12deg);">${BOLT_SVG}</div>
        <div class="vinyl-deco" style="right:6px;top:10px;transform:rotate(14deg);">${SPARK_SVG}</div>
        <div class="vinyl-top-row">
          <span class="vinyl-stick-badge">STICK!</span>
          <span class="vinyl-mini-pill">KATA → DEMI → KATA</span>
        </div>
        <div class="vinyl-words" id="vinyl-words"></div>
      </div>
    `;
    return stage.querySelector("#vinyl-wrap");
  }

  return {
    onEvent(data) {
      if (data?.clear === true) {
        clearNow();
        return;
      }

      const clean = String(data.text || "").trim();
      if (!clean) return;

      const norm = normalizeText(clean);
      const now = Date.now();
      const isFinal = Boolean(data.isFinal);

      if (!norm || (norm === lastFinalNorm && now - lastFinalAt < 2500)) {
        return;
      }

      ensureWrap();
      const wordsEl = stage.querySelector("#vinyl-words");
      if (wordsEl) {
        wordsEl.innerHTML = buildWords(clean);
      }

      if (isFinal) {
        lastFinalNorm = norm;
        lastFinalAt = now;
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
