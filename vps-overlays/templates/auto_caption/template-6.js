/**
 * Auto Caption Template 6 — Komik Boing 3D (template-6.js)
 * Gaya: Retro Comic Pop-Art / Manga Action 3D di atas latar belakang transparan penuh.
 * Elemen: Action burst bergerigi kuning-merah-putih, badge "BOING!", awan puff komik,
 * bintang aksi 4-titik, tanda seru ganda (!!), stiker "KATA -> DEMI -> KATA",
 * serta tipografi 3D miring bertekstur halftone dengan bold black outline & blok shadow merah-oranye.
 */
export function createRenderer(root, { escapeHtml }) {
  root.innerHTML = `
    <style>
      @keyframes komikBoingIn {
        0% { opacity: 0; transform: scale(0.6) rotate(-9deg) translateY(24px); }
        55% { opacity: 1; transform: scale(1.09) rotate(-2deg) translateY(-6px); }
        78% { transform: scale(0.96) rotate(-4deg) translateY(2px); }
        100% { opacity: 1; transform: scale(1) rotate(-3deg) translateY(0); }
      }
      @keyframes komikBoingOut {
        0% { opacity: 1; transform: scale(1) rotate(-3deg); }
        100% { opacity: 0; transform: scale(0.82) rotate(5deg) translateY(-18px); }
      }
      @keyframes badgeBoing {
        0%, 100% { transform: rotate(10deg) scale(1); }
        50% { transform: rotate(14deg) scale(1.1); }
      }
      @keyframes starSpin {
        0%, 100% { transform: scale(0.9) rotate(0deg); }
        50% { transform: scale(1.18) rotate(16deg); }
      }
      .komik-stage {
        position: fixed;
        bottom: 26px;
        left: 20px;
        right: 20px;
        display: flex;
        justify-content: center;
        pointer-events: none;
        background: transparent;
      }
      .komik-wrap {
        position: relative;
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        max-width: 900px;
        padding: 26px 56px 20px;
        background: transparent;
        animation: komikBoingIn 0.36s cubic-bezier(.22, 1, .36, 1) forwards;
      }
      .komik-wrap.is-leaving {
        animation: komikBoingOut 0.22s ease-in forwards;
      }
      .komik-burst-bg {
        position: absolute;
        inset: -12px -18px;
        z-index: 0;
        pointer-events: none;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .komik-boing-badge {
        position: absolute;
        top: -6px;
        right: 12px;
        z-index: 3;
        padding: 5px 14px;
        background: linear-gradient(135deg, #ef4444, #f97316, #facc15);
        color: #ffffff;
        font-size: 16px;
        font-weight: 900;
        letter-spacing: 1px;
        -webkit-text-stroke: 1.4px #000000;
        paint-order: stroke fill;
        border: 3px solid #000000;
        clip-path: polygon(8% 0%, 28% 12%, 48% 0%, 66% 14%, 92% 2%, 86% 36%, 100% 56%, 82% 74%, 92% 100%, 62% 86%, 44% 100%, 28% 84%, 4% 96%, 14% 66%, 0% 42%, 14% 24%);
        filter: drop-shadow(-3px 4px 0 #000000);
        animation: badgeBoing 1.4s ease-in-out infinite;
      }
      .komik-words {
        position: relative;
        z-index: 2;
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 6px 12px;
        text-align: center;
        transform: skewX(-6deg);
      }
      .komik-word {
        display: inline-block;
        font-size: 40px;
        font-weight: 900;
        line-height: 1.1;
        text-transform: uppercase;
        -webkit-text-stroke: 3px #000000;
        paint-order: stroke fill;
      }
      .komik-word.k-yellow {
        color: #FFD700;
        background-image: radial-gradient(rgba(220, 38, 38, 0.32) 1.2px, transparent 1.2px);
        background-size: 6px 6px;
        -webkit-background-clip: text;
        text-shadow:
          -2px 2px 0 #000000,
          -3px 4px 0 #ea580c,
          -5px 6px 0 #dc2626,
          -7px 8px 0 #000000;
      }
      .komik-word.k-fire {
        background: linear-gradient(180deg, #FEF08A 0%, #FFD700 35%, #F97316 70%, #DC2626 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        filter:
          drop-shadow(-2px 2px 0 #000000)
          drop-shadow(-3px 4px 0 #dc2626)
          drop-shadow(-2px 3px 0 #000000);
      }
      .komik-sticker {
        position: relative;
        z-index: 3;
        margin-top: 4px;
        padding: 4px 14px;
        background: #ffffff;
        color: #000000;
        font-size: 11px;
        font-weight: 900;
        letter-spacing: 1px;
        border: 2.5px solid #000000;
        border-radius: 6px;
        transform: rotate(2deg);
        box-shadow: -4px 4px 0 #dc2626, -6px 6px 0 #000000;
      }
      .komik-deco {
        position: absolute;
        z-index: 3;
        pointer-events: none;
      }
      .komik-bang {
        font-size: 28px;
        font-weight: 900;
        color: #FFD700;
        -webkit-text-stroke: 2px #000000;
        text-shadow: -3px 3px 0 #dc2626, -4px 4px 0 #000000;
        transform: rotate(-14deg);
      }
    </style>
    <div id="komik-stage" class="komik-stage"></div>
  `;

  const stage = root.querySelector("#komik-stage");

  const BURST_SVG = `
    <svg viewBox="0 0 600 220" width="100%" height="100%" preserveAspectRatio="none" style="opacity:0.92;filter:drop-shadow(-4px 6px 0 #000);">
      <polygon points="300,8 345,48 415,12 435,62 520,28 505,86 588,108 512,138 560,192 462,170 430,214 358,176 300,212 242,176 170,214 138,170 40,192 88,138 12,108 95,86 80,28 165,62 185,12 255,48" fill="#DC2626" stroke="#000" stroke-width="6" stroke-linejoin="round"/>
      <polygon points="300,26 340,60 400,30 416,74 486,46 474,94 544,110 478,134 516,176 436,158 410,194 350,164 300,194 250,164 190,194 164,158 84,176 122,134 56,110 126,94 114,46 184,74 200,30 260,60" fill="#FFD700" stroke="#000" stroke-width="4" stroke-linejoin="round"/>
      <polygon points="300,48 332,74 378,52 390,86 444,68 434,104 486,114 438,130 462,158 404,146 384,172 338,150 300,172 262,150 216,172 196,146 138,158 162,130 114,114 166,104 156,68 210,86 222,52 268,74" fill="#FFFFFF" opacity="0.9"/>
    </svg>
  `;

  const CLOUD_SVG = `
    <svg width="44" height="28" viewBox="0 0 48 30" fill="none">
      <path d="M12 26H36C41.5 26 45 22.5 45 18C45 14 42 10.8 38 10.2C36.8 5.4 32.5 2 27.2 2C22.4 2 18.4 5 16.8 9.2C15.8 8.8 14.6 8.5 13.4 8.5C8.2 8.5 4 12.6 4 17.5C4 22.2 7.6 26 12 26Z" fill="#FFFFFF" stroke="#000" stroke-width="3"/>
    </svg>
  `;

  const STAR_SVG = `
    <svg width="26" height="26" viewBox="0 0 28 28" fill="none" style="animation:starSpin 1.6s ease-in-out infinite;">
      <path d="M14 2L17.5 10.5L26 14L17.5 17.5L14 26L10.5 17.5L2 14L10.5 10.5L14 2Z" fill="#FFD700" stroke="#000" stroke-width="2.4" stroke-linejoin="round"/>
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
    const el = stage.querySelector("#komik-wrap");
    if (el) {
      el.classList.add("is-leaving");
      removeTimer = setTimeout(() => {
        stage.innerHTML = "";
      }, 230);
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
        const cls = idx % 2 === 0 ? "k-yellow" : "k-fire";
        return `<span class="komik-word ${cls}">${escapeHtml(w)}</span>`;
      })
      .join("");
  }

  function ensureWrap() {
    let el = stage.querySelector("#komik-wrap");
    if (el && !el.classList.contains("is-leaving")) return el;

    stage.innerHTML = `
      <div class="komik-wrap" id="komik-wrap">
        <div class="komik-burst-bg">${BURST_SVG}</div>
        <div class="komik-boing-badge">BOING!</div>
        <div class="komik-deco komik-bang" style="left:12px;top:-2px;">!!</div>
        <div class="komik-deco" style="left:8px;bottom:10px;">${CLOUD_SVG}</div>
        <div class="komik-deco" style="right:10px;bottom:14px;">${STAR_SVG}</div>
        <div class="komik-deco" style="left:22%;top:-12px;">${STAR_SVG}</div>

        <div class="komik-words" id="komik-words"></div>
        <div class="komik-sticker">KATA → DEMI → KATA</div>
      </div>
    `;
    return stage.querySelector("#komik-wrap");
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

      if (!norm || (norm === lastFinalNorm && now - lastFinalAt < 3000)) {
        return;
      }

      ensureWrap();
      const wordsEl = stage.querySelector("#komik-words");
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
