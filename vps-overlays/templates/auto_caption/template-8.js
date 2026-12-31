/**
 * Auto Caption Template 8 — Api Komedi 3D (template-8.js)
 * Gaya: Playful Cartoon Flame 3D / Comic Reaction di atas latar belakang transparan penuh.
 * Elemen: Huruf 3D puffy glossy (#FFE600 -> #FF7A00 -> #FF2A2A) outline cokelat bata lembut (#5C1D0C),
 * lidah api kartun membulat lucu (SVG), animasi micro-shake heboh, tanda seru ganda (!!),
 * bintang kilau kuning, percikan api bulat (spark pops), serta kata demi kata cepat hilang.
 */
export function createRenderer(root, { escapeHtml }) {
  root.innerHTML = `
    <style>
      @keyframes flameMicroShake {
        0% { opacity: 0; transform: scale(0.75) translateY(16px); }
        35% { opacity: 1; transform: scale(1.06) translate(-3px, -2px) rotate(-2deg); }
        55% { transform: scale(1.02) translate(3px, 1px) rotate(2deg); }
        75% { transform: scale(1.01) translate(-2px, 0px) rotate(-1deg); }
        100% { opacity: 1; transform: scale(1) translate(0, 0) rotate(0deg); }
      }
      @keyframes flameFadeOut {
        0% { opacity: 1; transform: scale(1); }
        100% { opacity: 0; transform: scale(0.88) translateY(-14px); }
      }
      @keyframes flameWiggle {
        0%, 100% { transform: translateY(0) scaleY(1) rotate(-3deg); }
        50% { transform: translateY(-4px) scaleY(1.08) rotate(4deg); }
      }
      @keyframes sparkPop {
        0%, 100% { transform: scale(0.85); opacity: 0.75; }
        50% { transform: scale(1.22); opacity: 1; }
      }
      .flame-stage {
        position: fixed;
        bottom: 28px;
        left: 20px;
        right: 20px;
        display: flex;
        justify-content: center;
        pointer-events: none;
        background: transparent;
      }
      .flame-wrap {
        position: relative;
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        max-width: 900px;
        padding: 30px 52px 14px;
        background: transparent;
        animation: flameMicroShake 0.28s cubic-bezier(.22, 1, .36, 1) forwards;
      }
      .flame-wrap.is-leaving {
        animation: flameFadeOut 0.16s ease-in forwards;
      }
      .flame-words {
        position: relative;
        z-index: 2;
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 6px 12px;
        text-align: center;
      }
      .flame-word {
        display: inline-block;
        font-size: 40px;
        font-weight: 900;
        line-height: 1.12;
        letter-spacing: 0.4px;
        text-transform: uppercase;
        -webkit-text-stroke: 2.5px #5C1D0C;
        paint-order: stroke fill;
      }
      .flame-word.f-yellow {
        background: linear-gradient(180deg, #FFF7AE 0%, #FFE600 42%, #FF7A00 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        filter:
          drop-shadow(0 2px 0 #7C2D12)
          drop-shadow(0 4px 0 #5C1D0C)
          drop-shadow(0 0 12px rgba(255, 230, 0, 0.55));
      }
      .flame-word.f-orange {
        background: linear-gradient(180deg, #FFE600 0%, #FF6B00 45%, #FF2A2A 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        filter:
          drop-shadow(0 2px 0 #991B1B)
          drop-shadow(0 4px 0 #5C1D0C)
          drop-shadow(0 0 14px rgba(255, 107, 0, 0.6));
      }
      .flame-deco {
        position: absolute;
        z-index: 3;
        pointer-events: none;
      }
      .flame-bang {
        font-size: 28px;
        font-weight: 900;
        color: #FFE600;
        -webkit-text-stroke: 2px #5C1D0C;
        text-shadow: 0 3px 0 #FF2A2A, 0 5px 0 #5C1D0C;
        transform: rotate(12deg);
        animation: sparkPop 1s ease-in-out infinite;
      }
    </style>
    <div id="flame-stage" class="flame-stage"></div>
  `;

  const stage = root.querySelector("#flame-stage");

  const CARTOON_FLAME_SVG = `
    <svg width="36" height="42" viewBox="0 0 40 46" fill="none" style="animation:flameWiggle 0.9s ease-in-out infinite;filter:drop-shadow(0 3px 0 #5C1D0C);">
      <path d="M20 3C24 11 35 16 35 28C35 37 28.5 43 20 43C11.5 43 5 37 5 28C5 20 11 15 13 11C13 15 15.5 17 17 17C16 11 18 6 20 3Z" fill="url(#fg1)" stroke="#5C1D0C" stroke-width="3" stroke-linejoin="round"/>
      <path d="M20 19C23 24 28 26 28 32C28 36.5 24.5 39.5 20 39.5C15.5 39.5 12 36.5 12 32C12 27 17 24 20 19Z" fill="#FFE600"/>
      <ellipse cx="16" cy="27" rx="2" ry="4" fill="#FFFFFF" opacity="0.75" transform="rotate(-18 16 27)"/>
      <defs>
        <linearGradient id="fg1" x1="20" y1="3" x2="20" y2="43" gradientUnits="userSpaceOnUse">
          <stop stop-color="#FFE600"/>
          <stop offset="0.5" stop-color="#FF7A00"/>
          <stop offset="1" stop-color="#FF2A2A"/>
        </linearGradient>
      </defs>
    </svg>
  `;

  const SPARK_SVG = `
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" style="animation:sparkPop 1.2s ease-in-out infinite;">
      <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z" fill="#FFE600" stroke="#5C1D0C" stroke-width="2" stroke-linejoin="round"/>
    </svg>
  `;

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
    const el = stage.querySelector("#flame-wrap");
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
    return text
      .split(/\s+/)
      .filter(Boolean)
      .slice(-5)
      .map((w, idx) => {
        const cls = idx % 2 === 0 ? "f-yellow" : "f-orange";
        return `<span class="flame-word ${cls}">${escapeHtml(w)}</span>`;
      })
      .join("");
  }

  function ensureWrap() {
    let el = stage.querySelector("#flame-wrap");
    if (el && !el.classList.contains("is-leaving")) return el;

    stage.innerHTML = `
      <div class="flame-wrap" id="flame-wrap">
        <div class="flame-deco" style="left:8px;top:4px;transform:rotate(-14deg);">${CARTOON_FLAME_SVG}</div>
        <div class="flame-deco" style="right:10px;top:2px;transform:rotate(14deg) scale(0.9);">${CARTOON_FLAME_SVG}</div>
        <div class="flame-deco flame-bang" style="right:48px;top:-6px;">!!</div>
        <div class="flame-deco" style="left:50%;top:-10px;transform:translateX(-50%);">${SPARK_SVG}</div>
        <div class="flame-deco" style="left:16px;bottom:8px;width:10px;height:10px;border-radius:999px;background:#FFE600;border:2px solid #5C1D0C;"></div>
        <div class="flame-deco" style="right:20px;bottom:10px;width:12px;height:12px;border-radius:999px;background:#FF7A00;border:2px solid #5C1D0C;"></div>
        <div class="flame-words" id="flame-words"></div>
      </div>
    `;
    return stage.querySelector("#flame-wrap");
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
      const wordsEl = stage.querySelector("#flame-words");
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
