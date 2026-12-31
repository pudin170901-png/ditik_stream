/**
 * Auto Caption Template 9 — Kinetic Action Glitch 3D (template-9.js)
 * Gaya: 3D Perspective Kinetic Action Glitch di atas latar belakang transparan penuh.
 * Elemen: Track miring 3D (rotateZ -3deg, skewX -8deg, rotateY 8deg), huruf bold uppercase
 * Montserrat 900, kata aktif menyala Lime (#D1FF00) dengan snap 3D + ghost glitch layer
 * (Lime & Gray), kata sudah lewat Silver (#D9D9D9) dengan bayangan blok 3D hitam tegas,
 * serta animasi keluar halus (captionExit3D).
 */
export function createRenderer(root, { escapeHtml }) {
  root.innerHTML = `
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@800;900&display=swap');

      :root {
        --kag-silver: #D9D9D9;
        --kag-gray: #A6A6A6;
        --kag-lime: #D1FF00;
        --kag-black: #000000;
      }

      .kag-stage {
        position: fixed;
        bottom: 36px;
        left: 20px;
        right: 20px;
        min-height: 130px;
        perspective: 1000px;
        display: flex;
        justify-content: center;
        align-items: center;
        pointer-events: none;
        background: transparent;
        font-family: 'Montserrat', 'Inter', 'Segoe UI', sans-serif;
      }

      .kag-track {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        align-items: center;
        gap: 12px 18px;
        max-width: 1120px;
        transform-style: preserve-3d;
        transform: rotateZ(-3deg) skewX(-8deg) rotateY(8deg);
        will-change: transform, opacity, filter;
      }

      .kag-track.is-leaving {
        animation: kagCaptionExit3D 0.34s cubic-bezier(0.4, 0, 1, 1) forwards;
      }

      .kag-word {
        position: relative;
        display: inline-block;
        font-family: 'Montserrat', 'Inter', 'Segoe UI', sans-serif;
        font-size: clamp(32px, 5vw, 56px);
        font-weight: 900;
        text-transform: uppercase;
        line-height: 1.12;
        letter-spacing: 0.6px;
        color: var(--kag-silver);
        text-shadow:
          3px 3px 0 var(--kag-black),
          5px 5px 0 #2b2b2e,
          7px 7px 0 var(--kag-black);
        transform-style: preserve-3d;
        will-change: transform, opacity;
      }

      .kag-word::before,
      .kag-word::after {
        content: attr(data-text);
        position: absolute;
        inset: 0;
        opacity: 0;
        pointer-events: none;
      }

      .kag-word::before {
        color: var(--kag-lime);
        text-shadow: none;
        transform: translateZ(-2px);
      }

      .kag-word::after {
        color: var(--kag-gray);
        text-shadow: none;
        transform: translateZ(-4px);
      }

      .kag-word.is-pending {
        opacity: 0;
        transform: translateX(52px) translateZ(-40px) scale(1.12);
        pointer-events: none;
      }

      .kag-word.is-active {
        color: var(--kag-lime);
        text-shadow:
          3px 3px 0 var(--kag-black),
          6px 6px 0 #627800,
          9px 9px 0 var(--kag-black),
          0 0 26px rgba(209, 255, 0, 0.58);
        animation: kagActionSnap3D 0.36s cubic-bezier(0.22, 1.5, 0.36, 1) forwards;
      }

      .kag-word.is-active::before {
        animation: kagGlitchLimeOffset 0.38s steps(3, end) forwards;
      }

      .kag-word.is-active::after {
        animation: kagGlitchGrayOffset 0.38s steps(3, end) forwards;
      }

      .kag-word.is-past {
        opacity: 0.95;
        color: var(--kag-silver);
        text-shadow:
          3px 3px 0 var(--kag-black),
          5px 5px 0 #2b2b2e,
          7px 7px 0 var(--kag-black);
        transform: translateX(0) translateZ(0) scale(1);
        transition: color 0.18s ease, text-shadow 0.18s ease, transform 0.2s ease, opacity 0.2s ease;
      }

      @keyframes kagActionSnap3D {
        0% {
          opacity: 0;
          transform: translateX(56px) translateZ(65px) scale(1.24);
        }
        65% {
          opacity: 1;
          transform: translateX(-7px) translateZ(34px) scale(1.06);
        }
        100% {
          opacity: 1;
          transform: translateX(0) translateZ(30px) scale(1.07);
        }
      }

      @keyframes kagGlitchLimeOffset {
        0% {
          opacity: 0.92;
          transform: translate(-14px, -5px) translateZ(-2px);
        }
        50% {
          opacity: 0.65;
          transform: translate(9px, 3px) translateZ(-2px);
        }
        100% {
          opacity: 0;
          transform: translate(0, 0) translateZ(-2px);
        }
      }

      @keyframes kagGlitchGrayOffset {
        0% {
          opacity: 0.92;
          transform: translate(14px, 5px) translateZ(-4px);
        }
        50% {
          opacity: 0.6;
          transform: translate(-10px, -3px) translateZ(-4px);
        }
        100% {
          opacity: 0;
          transform: translate(0, 0) translateZ(-4px);
        }
      }

      @keyframes kagCaptionExit3D {
        0% {
          opacity: 1;
          transform: rotateZ(-3deg) skewX(-8deg) rotateY(8deg) translateX(0) scale(1);
          filter: blur(0);
        }
        100% {
          opacity: 0;
          transform: rotateZ(-3deg) skewX(-8deg) rotateY(8deg) translateX(-44px) scale(0.94);
          filter: blur(4px);
        }
      }
    </style>
    <div id="kag-stage" class="kag-stage"></div>
  `;

  const stage = root.querySelector("#kag-stage");

  const timers = [];
  let lastFinalNorm = "";
  let lastFinalAt = 0;
  let lastRenderedWords = [];
  let hasLiveInterim = false;

  function clearAllTimers() {
    while (timers.length) {
      clearTimeout(timers.pop());
    }
  }

  function schedule(fn, ms) {
    const id = setTimeout(fn, ms);
    timers.push(id);
    return id;
  }

  function normalizeText(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function splitChunks(sentence, maxWords = 4) {
    const words = String(sentence || "").trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const chunks = [];
    for (let i = 0; i < words.length; i += maxWords) {
      chunks.push(words.slice(i, i + maxWords));
    }
    if (chunks.length > 1 && chunks[chunks.length - 1].length === 1 && chunks[chunks.length - 2].length >= 4) {
      chunks[chunks.length - 1].unshift(chunks[chunks.length - 2].pop());
    }
    return chunks;
  }

  function clearNow() {
    clearAllTimers();
    hasLiveInterim = false;
    lastRenderedWords = [];
    const track = stage.querySelector(".kag-track");
    if (track && !track.classList.contains("is-leaving")) {
      track.classList.add("is-leaving");
      schedule(() => {
        stage.innerHTML = "";
      }, 350);
    } else if (!track) {
      stage.innerHTML = "";
    }
  }

  function renderLiveWords(words) {
    const visible = words.slice(-4);
    if (!visible.length) return;

    let track = stage.querySelector(".kag-track");
    if (!track || track.classList.contains("is-leaving")) {
      stage.innerHTML = `<div class="kag-track"></div>`;
      track = stage.querySelector(".kag-track");
      lastRenderedWords = [];
    }

    const prevKey = lastRenderedWords.join(" ");
    const nextKey = visible.join(" ");
    if (prevKey === nextKey && track.children.length === visible.length) {
      return;
    }

    const prevLast = lastRenderedWords[lastRenderedWords.length - 1] || "";
    const nextLast = visible[visible.length - 1] || "";
    const activeChanged = prevLast !== nextLast || lastRenderedWords.length !== visible.length;

    track.innerHTML = visible
      .map((w, idx) => {
        const safe = escapeHtml(w);
        const isLast = idx === visible.length - 1;
        const cls = isLast ? "is-active" : "is-past";
        return `<span class="kag-word ${cls}" data-text="${safe}">${safe}</span>`;
      })
      .join("");

    if (activeChanged) {
      const lastEl = track.lastElementChild;
      if (lastEl) {
        lastEl.classList.remove("is-active");
        void lastEl.offsetWidth;
        lastEl.classList.add("is-active");
      }
    }

    lastRenderedWords = visible;
  }

  function playChunkedSentence(sentence) {
    clearAllTimers();
    lastRenderedWords = [];
    hasLiveInterim = false;

    const chunks = splitChunks(sentence, 4);
    if (!chunks.length) {
      stage.innerHTML = "";
      return;
    }

    const wordDelayMs = 300;
    const holdMs = 1100;

    function renderChunk(chunkIdx) {
      const chunk = chunks[chunkIdx];
      const track = document.createElement("div");
      track.className = "kag-track";
      track.innerHTML = chunk
        .map((w) => {
          const safe = escapeHtml(w);
          return `<span class="kag-word is-pending" data-text="${safe}">${safe}</span>`;
        })
        .join("");

      stage.innerHTML = "";
      stage.appendChild(track);

      const wordEls = track.querySelectorAll(".kag-word");

      function stepWord(wordIdx) {
        wordEls.forEach((el, idx) => {
          if (idx < wordIdx) {
            el.classList.remove("is-pending", "is-active");
            el.classList.add("is-past");
          } else if (idx === wordIdx) {
            el.classList.remove("is-pending", "is-past");
            void el.offsetWidth;
            el.classList.add("is-active");
          }
        });

        if (wordIdx + 1 < chunk.length) {
          schedule(() => stepWord(wordIdx + 1), wordDelayMs);
        } else {
          const isLastChunk = chunkIdx + 1 >= chunks.length;
          const waitMs = isLastChunk ? holdMs : wordDelayMs + 220;

          schedule(() => {
            track.classList.add("is-leaving");
            schedule(() => {
              if (!isLastChunk) {
                renderChunk(chunkIdx + 1);
              } else {
                stage.innerHTML = "";
              }
            }, 350);
          }, waitMs);
        }
      }

      stepWord(0);
    }

    renderChunk(0);
  }

  return {
    onEvent(data, isTest) {
      if (data?.clear === true) {
        clearNow();
        return;
      }

      const clean = String(data?.text || "").trim();
      if (!clean) return;

      const norm = normalizeText(clean);
      const now = Date.now();
      const isFinal = Boolean(data?.isFinal);

      if (!norm || (!isTest && norm === lastFinalNorm && now - lastFinalAt < 2500)) {
        return;
      }

      const words = clean.split(/\s+/).filter(Boolean);

      // Jika event berupa kalimat utuh (mis. tombol Tes atau final tanpa interim sebelumnya)
      if ((isTest || (isFinal && !hasLiveInterim)) && words.length > 1) {
        lastFinalNorm = norm;
        lastFinalAt = now;
        playChunkedSentence(clean);
        return;
      }

      clearAllTimers();
      renderLiveWords(words);

      if (isFinal) {
        lastFinalNorm = norm;
        lastFinalAt = now;
        hasLiveInterim = false;
        schedule(clearNow, 950);
      } else {
        hasLiveInterim = true;
        schedule(clearNow, 750);
      }
    },
    destroy() {
      clearAllTimers();
    },
  };
}
