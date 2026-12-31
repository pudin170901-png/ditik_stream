/**
 * Auto Caption Template 5 — Iridescent Holo 3D (Tanpa Background / Transparent)
 * - 100% transparan penuh (tanpa kotak, tanpa asap gelap)
 * - Material kaca krom iridescent / holographic glossy pastel (cyan, ungu, pink, emas)
 * - Aksen hangat coral-peach -> kuning pastel ("BOUNCE STYLE!") + pita pearlescent ("VIRAL & DINAMIS!")
 * - Ikon dekoratif mengambang (api pastel, roket mini, speaker, not musik, hati, sparkle)
 * - Real-time, anti duplikat, cepat menghilang saat audio berhenti/terputus
 */
export function createRenderer(root, { escapeHtml }) {
  root.innerHTML = `
    <style>
      @keyframes holoBounceIn {
        0% { opacity: 0; transform: perspective(800px) scale(0.76) translateY(22px) rotateX(18deg); }
        60% { opacity: 1; transform: perspective(800px) scale(1.05) translateY(-4px) rotateX(-4deg); }
        100% { opacity: 1; transform: perspective(800px) scale(1) translateY(0) rotateX(0deg); }
      }
      @keyframes holoFadeOut {
        0% { opacity: 1; transform: scale(1) translateY(0); }
        100% { opacity: 0; transform: scale(0.9) translateY(-14px); }
      }
      @keyframes holoFloat {
        0%, 100% { transform: translateY(0px) rotate(-4deg); }
        50% { transform: translateY(-7px) rotate(5deg); }
      }
      @keyframes holoSparkle {
        0%, 100% { opacity: 0.55; transform: scale(0.85) rotate(0deg); }
        50% { opacity: 1; transform: scale(1.2) rotate(18deg); }
      }
      @keyframes holoShimmer {
        0% { background-position: 0% 50%; }
        100% { background-position: 200% 50%; }
      }
      .holo-stage {
        position: fixed;
        bottom: 30px;
        left: 20px;
        right: 20px;
        display: flex;
        justify-content: center;
        pointer-events: none;
        background: transparent;
      }
      .holo-cluster {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        max-width: 920px;
        padding: 16px 46px 12px;
        background: transparent;
        animation: holoBounceIn 0.34s cubic-bezier(.22, 1, .36, 1) forwards;
      }
      .holo-cluster.is-leaving {
        animation: holoFadeOut 0.22s ease-in forwards;
      }
      .holo-top-row {
        display: inline-flex;
        align-items: center;
        gap: 8px;
      }
      .holo-pill {
        padding: 3px 11px;
        border-radius: 999px;
        background: linear-gradient(90deg, rgba(255,255,255,0.92), rgba(233,213,255,0.92), rgba(207,250,254,0.92));
        border: 1.5px solid rgba(255,255,255,0.95);
        color: #1e1b4b;
        font-size: 10px;
        font-weight: 900;
        letter-spacing: 0.8px;
        box-shadow: 0 3px 0 rgba(124, 58, 237, 0.45);
      }
      .holo-wow {
        padding: 2px 9px;
        border-radius: 999px;
        background: linear-gradient(135deg, #fb7185, #fde047);
        color: #1e1b4b;
        font-size: 10px;
        font-weight: 900;
        transform: rotate(6deg);
        box-shadow: 0 3px 0 rgba(190, 24, 93, 0.45);
      }
      .holo-words {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 6px 12px;
        text-align: center;
      }
      .holo-word {
        display: inline-block;
        font-size: 40px;
        font-weight: 900;
        line-height: 1.12;
        letter-spacing: 0.5px;
        -webkit-text-stroke: 1.5px rgba(30, 27, 75, 0.92);
        paint-order: stroke fill;
      }
      .holo-word.w-chrome {
        background: linear-gradient(110deg, #a5f3fc 0%, #ffffff 22%, #d8b4fe 45%, #fbcfe8 68%, #fef08a 86%, #a5f3fc 100%);
        background-size: 200% auto;
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        animation: holoShimmer 3.2s linear infinite;
        filter:
          drop-shadow(0 2px 0 #4f46e5)
          drop-shadow(0 4px 0 #1e1b4b)
          drop-shadow(0 0 10px rgba(167, 139, 250, 0.55));
      }
      .holo-word.w-warm {
        background: linear-gradient(180deg, #fda4af 0%, #fb7185 45%, #fde047 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        filter:
          drop-shadow(0 2px 0 #be185d)
          drop-shadow(0 4px 0 #4c0519)
          drop-shadow(0 0 10px rgba(251, 113, 133, 0.45));
      }
      .holo-ribbon {
        position: relative;
        margin-top: 2px;
        padding: 5px 22px;
        border-radius: 999px;
        background: linear-gradient(90deg, #ffffff 0%, #e9d5ff 28%, #cffafe 55%, #fef08a 82%, #ffffff 100%);
        border: 1.5px solid #ffffff;
        color: #0f172a;
        font-size: 12px;
        font-weight: 900;
        letter-spacing: 1.2px;
        text-transform: uppercase;
        transform: rotate(-1.5deg);
        box-shadow: 0 4px 0 rgba(79, 70, 229, 0.5), 0 0 16px rgba(196, 181, 253, 0.55);
      }
      .holo-deco {
        position: absolute;
        font-size: 20px;
        animation: holoFloat 2.4s ease-in-out infinite;
        filter: drop-shadow(0 2px 4px rgba(30, 27, 75, 0.5));
      }
      .holo-spark {
        position: absolute;
        font-size: 15px;
        animation: holoSparkle 1.8s ease-in-out infinite;
      }
    </style>
    <div id="holo-stage" class="holo-stage"></div>
  `;

  const stage = root.querySelector("#holo-stage");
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
    const el = stage.querySelector("#holo-cluster");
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
        const cls = idx % 3 === 2 ? "w-warm" : "w-chrome";
        return `<span class="holo-word ${cls}">${escapeHtml(w)}</span>`;
      })
      .join("");
  }

  function ensureCluster() {
    let el = stage.querySelector("#holo-cluster");
    if (el && !el.classList.contains("is-leaving")) return el;

    stage.innerHTML = `
      <div class="holo-cluster" id="holo-cluster">
        <span class="holo-deco" style="left:6px;top:8px;animation-delay:0s;">🔥</span>
        <span class="holo-deco" style="right:6px;top:4px;animation-delay:0.4s;">🚀</span>
        <span class="holo-deco" style="left:12px;bottom:14px;animation-delay:0.7s;">🔊</span>
        <span class="holo-deco" style="right:14px;bottom:14px;animation-delay:0.2s;">🎵</span>
        <span class="holo-spark" style="left:28%;top:-4px;animation-delay:0.1s;">✨</span>
        <span class="holo-spark" style="right:26%;top:-2px;animation-delay:0.6s;">💖</span>

        <div class="holo-top-row">
          <span class="holo-pill">KATA → DEMI → KATA</span>
          <span class="holo-wow">WOW!</span>
        </div>

        <div class="holo-words" id="holo-words"></div>

        <div class="holo-ribbon">✦ VIRAL &amp; DINAMIS! ✦</div>
      </div>
    `;
    return stage.querySelector("#holo-cluster");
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

      ensureCluster();
      const wordsEl = stage.querySelector("#holo-words");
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
