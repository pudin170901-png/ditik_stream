/**
 * Auto Caption Template 4 — 3D Street-Art Graffiti Mural
 * Palet: Lime Neon (#C6FF34), Violet Neon (#7F3AED), Bold Black (#000000), White (#FFFFFF)
 * Elemen: Dinding bata hitam matte + ambient glow, mahkota grafiti emas, kaleng spray paint,
 * panah street-art, dripping paint, label KATA -> DEMI -> KATA, audio waveform player, dan teks 3D real-time.
 */
export function createRenderer(root, { escapeHtml }) {
  root.innerHTML = `
    <style>
      @keyframes grafPopIn {
        0% { opacity: 0; transform: perspective(750px) rotate(-3deg) scale(0.84) translateY(20px); }
        65% { opacity: 1; transform: perspective(750px) rotate(-1deg) scale(1.03) translateY(-2px); }
        100% { opacity: 1; transform: perspective(750px) rotate(-1.2deg) scale(1) translateY(0); }
      }
      @keyframes grafPopOut {
        0% { opacity: 1; transform: perspective(750px) rotate(-1.2deg) scale(1); }
        100% { opacity: 0; transform: perspective(750px) rotate(2deg) scale(0.9) translateY(-14px); }
      }
      @keyframes grafWordPop {
        0% { opacity: 0; transform: scale(0.75) translateY(8px) rotate(-3deg); }
        100% { opacity: 1; transform: scale(1) translateY(0) rotate(0deg); }
      }
      @keyframes waveBounce {
        0%, 100% { height: 6px; }
        50% { height: 22px; }
      }
      .graf-stage {
        position: fixed;
        bottom: 24px;
        left: 20px;
        right: 20px;
        display: flex;
        justify-content: center;
        pointer-events: none;
      }
      .graf-card {
        position: relative;
        width: min(760px, 94vw);
        padding: 18px 24px 20px;
        border-radius: 22px;
        background-color: #0b0b0f;
        /* Pola dinding bata hitam matte + ambient glow ungu & lime */
        background-image:
          radial-gradient(circle at 12% 18%, rgba(127, 58, 237, 0.36), transparent 46%),
          radial-gradient(circle at 88% 82%, rgba(198, 255, 52, 0.28), transparent 48%),
          linear-gradient(335deg, rgba(255,255,255,0.03) 23px, transparent 23px),
          linear-gradient(155deg, rgba(255,255,255,0.03) 23px, transparent 23px),
          linear-gradient(335deg, rgba(255,255,255,0.025) 23px, transparent 23px),
          linear-gradient(155deg, rgba(255,255,255,0.025) 23px, transparent 23px);
        background-size: 100% 100%, 100% 100%, 58px 58px, 58px 58px, 58px 58px, 58px 58px;
        background-position: 0 0, 0 0, 0 2px, 4px 35px, 29px 31px, 34px 6px;
        border: 3px solid #000000;
        box-shadow:
          0 0 0 2px rgba(198, 255, 52, 0.65),
          0 16px 40px rgba(0, 0, 0, 0.72),
          0 0 36px rgba(127, 58, 237, 0.4);
        animation: grafPopIn 0.3s cubic-bezier(.22, 1, .36, 1) forwards;
      }
      .graf-card.is-leaving {
        animation: grafPopOut 0.22s ease-in forwards;
      }
      .graf-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 10px;
      }
      .graf-title {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        font-weight: 900;
        letter-spacing: 1px;
        text-transform: uppercase;
      }
      .graf-auto {
        color: #C6FF34;
        -webkit-text-stroke: 1px #000000;
        text-shadow: 2px 2px 0 #000000;
      }
      .graf-caption {
        color: #7F3AED;
        -webkit-text-stroke: 1px #000000;
        text-shadow: 2px 2px 0 #000000, 0 0 12px rgba(127, 58, 237, 0.8);
      }
      .graf-tag {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 10px;
        border-radius: 999px;
        background: #000000;
        border: 1.5px solid #C6FF34;
        color: #FFFFFF;
        font-size: 10px;
        font-weight: 900;
        letter-spacing: 0.8px;
        box-shadow: 0 4px 0 #7F3AED;
      }
      .graf-words {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 8px 10px;
        padding: 6px 4px 10px;
        min-height: 52px;
      }
      .graf-word {
        display: inline-block;
        font-size: 32px;
        font-weight: 900;
        line-height: 1.1;
        text-transform: uppercase;
        -webkit-text-stroke: 2px #000000;
        paint-order: stroke fill;
        animation: grafWordPop 0.2s cubic-bezier(.22, 1, .36, 1) both;
      }
      .graf-word.c-lime {
        color: #C6FF34;
        text-shadow: 0 2px 0 #000, 0 4px 0 #000, 3px 5px 0 #000, 0 0 18px rgba(198,255,52,0.55);
      }
      .graf-word.c-violet {
        color: #A78BFA;
        text-shadow: 0 2px 0 #000, 0 4px 0 #7F3AED, 3px 5px 0 #000, 0 0 18px rgba(127,58,237,0.7);
      }
      .graf-word.c-white {
        color: #FFFFFF;
        text-shadow: 0 2px 0 #000, 0 4px 0 #000, 3px 5px 0 #000, 0 0 14px rgba(255,255,255,0.45);
      }
      .graf-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-top: 6px;
        padding-top: 8px;
        border-top: 1px dashed rgba(198, 255, 52, 0.28);
      }
      .graf-wave {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        height: 24px;
      }
      .graf-wave span {
        width: 4px;
        border-radius: 99px;
        background: #C6FF34;
        border: 1px solid #000;
        animation: waveBounce 0.65s ease-in-out infinite;
      }
      .graf-wave span:nth-child(2n) { background: #7F3AED; animation-duration: 0.52s; }
      .graf-wave span:nth-child(3n) { background: #FFFFFF; animation-duration: 0.78s; }
      .graf-timer {
        font-family: ui-monospace, monospace;
        font-size: 12px;
        font-weight: 900;
        color: #C6FF34;
        background: #000;
        padding: 3px 9px;
        border-radius: 8px;
        border: 1px solid rgba(198,255,52,0.5);
      }
      .graf-drips {
        position: absolute;
        left: 26px;
        right: 26px;
        bottom: -14px;
        height: 16px;
        display: flex;
        justify-content: space-around;
        pointer-events: none;
      }
      .drip {
        width: 7px;
        border-radius: 0 0 99px 99px;
        border: 1.5px solid #000;
        border-top: none;
      }
    </style>
    <div id="graf-stage" class="graf-stage"></div>
  `;

  const stage = root.querySelector("#graf-stage");

  const CROWN_SVG = `<svg width="24" height="20" viewBox="0 0 28 22" fill="none"><path d="M3 18L1 5L8.5 11L14 2L19.5 11L27 5L25 18H3Z" fill="#FACC15" stroke="#000" stroke-width="2.2" stroke-linejoin="round"/><rect x="3" y="18" width="22" height="3" rx="1.5" fill="#C6FF34" stroke="#000" stroke-width="1.5"/></svg>`;
  const SPRAY_SVG = `<svg width="24" height="26" viewBox="0 0 26 28" fill="none"><rect x="7" y="9" width="12" height="17" rx="3" fill="#7F3AED" stroke="#000" stroke-width="2"/><rect x="9" y="13" width="8" height="7" rx="1.5" fill="#C6FF34" stroke="#000" stroke-width="1.5"/><path d="M9 9L11 5H15L17 9" fill="#FFF" stroke="#000" stroke-width="2"/><rect x="11.5" y="2" width="3" height="3" fill="#C6FF34" stroke="#000" stroke-width="1.4"/><circle cx="21" cy="3" r="1.5" fill="#C6FF34"/><circle cx="24" cy="5.5" r="1.2" fill="#FFF"/><circle cx="22.5" cy="8" r="1" fill="#7F3AED"/></svg>`;
  const ARROW_SVG = `<svg width="28" height="14" viewBox="0 0 32 16" fill="none"><path d="M2 8H26M26 8L19 2M26 8L19 14" stroke="#C6FF34" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  let hideTimer = null;
  let removeTimer = null;
  let tickTimer = null;
  let startedAt = 0;
  let lastFinalNorm = "";
  let lastFinalAt = 0;

  function normalizeText(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function formatSec(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  }

  function clearNow() {
    clearTimeout(hideTimer);
    clearTimeout(removeTimer);
    clearInterval(tickTimer);
    const card = stage.querySelector("#graf-card");
    if (card) {
      card.classList.add("is-leaving");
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

  function buildWordsHtml(text) {
    const colors = ["c-lime", "c-white", "c-violet"];
    return text
      .split(/\s+/)
      .filter(Boolean)
      .slice(-5)
      .map((w, i) => `<span class="graf-word ${colors[i % colors.length]}">${escapeHtml(w)}</span>`)
      .join("");
  }

  function ensureCard() {
    let card = stage.querySelector("#graf-card");
    if (card && !card.classList.contains("is-leaving")) {
      return card;
    }

    startedAt = Date.now();
    stage.innerHTML = `
      <div class="graf-card" id="graf-card">
        <div class="graf-header">
          <div class="graf-title">
            ${CROWN_SVG}
            <span class="graf-auto">AUTO</span>
            <span class="graf-caption">CAPTION</span>
            <span class="graf-tag">KATA → DEMI → KATA</span>
          </div>
          <div style="display:inline-flex;align-items:center;gap:8px;">
            ${ARROW_SVG}
            ${SPRAY_SVG}
          </div>
        </div>
        <div class="graf-words" id="graf-words"></div>
        <div class="graf-footer">
          <div style="display:inline-flex;align-items:center;gap:10px;">
            <span style="font-size:11px;font-weight:900;color:#C6FF34;-webkit-text-stroke:0.6px #000;">3D ANIMASI!</span>
            <div class="graf-wave">
              <span style="animation-delay:0s"></span>
              <span style="animation-delay:0.1s"></span>
              <span style="animation-delay:0.2s"></span>
              <span style="animation-delay:0.05s"></span>
              <span style="animation-delay:0.18s"></span>
              <span style="animation-delay:0.28s"></span>
              <span style="animation-delay:0.12s"></span>
            </div>
          </div>
          <div class="graf-timer" id="graf-timer">00:00</div>
        </div>
        <div class="graf-drips">
          <span class="drip" style="height:13px;background:#C6FF34;"></span>
          <span class="drip" style="height:8px;background:#FFFFFF;"></span>
          <span class="drip" style="height:15px;background:#7F3AED;"></span>
          <span class="drip" style="height:10px;background:#C6FF34;"></span>
          <span class="drip" style="height:12px;background:#FFFFFF;"></span>
          <span class="drip" style="height:9px;background:#7F3AED;"></span>
        </div>
      </div>
    `;

    clearInterval(tickTimer);
    tickTimer = setInterval(() => {
      const tEl = stage.querySelector("#graf-timer");
      if (tEl) tEl.textContent = formatSec(Date.now() - startedAt);
    }, 500);

    return stage.querySelector("#graf-card");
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

      ensureCard();
      const wordsEl = stage.querySelector("#graf-words");
      if (wordsEl) {
        wordsEl.innerHTML = buildWordsHtml(clean);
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
      clearInterval(tickTimer);
    },
  };
}
