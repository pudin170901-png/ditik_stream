/**
 * Running Text Template 3 — 3D Cinema Reveal (Transparent)
 * Setiap kalimat dipisah koma (,) tampil bergantian dengan animasi huruf 3D sinematik.
 */
export function createRenderer(root) {
  let lines = [
    "Selamat datang di Live Stream",
    "Request lagu ketik !play judul",
    "Bantu tap layar & kirim gift",
    "Jangan lupa follow biar ga ketinggalan",
  ];
  let intervalMs = 4800;
  let currentIndex = 0;
  let cycleTimer = null;
  let pendingTimers = [];
  let lineElements = [];

  root.innerHTML = `
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@700;900&family=Montserrat:wght@800;900&display=swap');

      .rt-cinema-host {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: transparent !important;
        overflow: hidden;
        font-family: 'Montserrat', sans-serif;
      }

      .rt-cinema-stage {
        perspective: 1200px;
        width: 95%;
        max-width: 1150px;
        height: 120px;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        transform-style: preserve-3d;
      }

      .rt-cinema-line {
        position: absolute;
        display: flex;
        flex-wrap: nowrap;
        justify-content: center;
        align-items: center;
        white-space: nowrap;
        transform-style: preserve-3d;
        pointer-events: none;
      }

      .rt-cinema-char {
        display: inline-block;
        font-size: 36px;
        font-weight: 900;
        letter-spacing: 3px;
        text-transform: uppercase;
        color: #FFFFFF;
        opacity: 0;
        transform-style: preserve-3d;
        transform: translateZ(-260px) rotateY(45deg) rotateX(15deg) translateY(15px);
        filter: blur(12px);
        transition:
          transform 0.75s cubic-bezier(0.16, 1, 0.3, 1),
          opacity 0.55s ease,
          filter 0.65s ease;
        text-shadow:
          0 1px 0 #e5e7eb,
          0 2px 0 #9ca3af,
          0 3px 0 #6b7280,
          0 4px 0 #374151,
          0 5px 0 #111827,
          0 10px 22px rgba(0, 0, 0, 0.95),
          0 0 18px rgba(255, 255, 255, 0.35);
      }

      .rt-cinema-line.gold .rt-cinema-char {
        color: #FDE047;
        text-shadow:
          0 1px 0 #eab308,
          0 2px 0 #ca8a04,
          0 3px 0 #a16207,
          0 4px 0 #713f12,
          0 5px 0 #422006,
          0 10px 22px rgba(0, 0, 0, 0.95),
          0 0 22px rgba(250, 204, 21, 0.65);
      }

      .rt-cinema-char.space {
        width: 14px;
      }

      .rt-cinema-line.active .rt-cinema-char {
        opacity: 1;
        transform: translateZ(0px) rotateY(0deg) rotateX(0deg) translateY(0);
        filter: blur(0px);
      }

      .rt-cinema-line.exit .rt-cinema-char {
        opacity: 0;
        transform: translateZ(200px) rotateY(-35deg) scale(1.15);
        filter: blur(10px);
        transition:
          transform 0.6s cubic-bezier(0.7, 0, 0.84, 0),
          opacity 0.45s ease,
          filter 0.5s ease;
      }

      @keyframes rtCinemaDrift {
        0%, 100% {
          transform: rotateY(-3deg) rotateX(2deg) scale(1);
        }
        50% {
          transform: rotateY(3deg) rotateX(-1deg) scale(1.03);
        }
      }

      .rt-cinema-line.active {
        animation: rtCinemaDrift 4.5s ease-in-out infinite;
      }
    </style>
    <div class="rt-cinema-host">
      <div class="rt-cinema-stage" id="rtCinemaStage"></div>
    </div>
  `;

  const stage = root.querySelector("#rtCinemaStage");

  function clearAllTimers() {
    if (cycleTimer) {
      clearInterval(cycleTimer);
      cycleTimer = null;
    }
    for (const t of pendingTimers) {
      clearTimeout(t);
    }
    pendingTimers = [];
  }

  function scheduleTimeout(fn, ms) {
    const id = setTimeout(() => {
      pendingTimers = pendingTimers.filter((item) => item !== id);
      fn();
    }, ms);
    pendingTimers.push(id);
  }

  function showLine(index) {
    const activeEl = lineElements[index];
    if (!activeEl) return;
    activeEl.classList.remove("exit");
    void activeEl.offsetWidth;
    activeEl.classList.add("active");
  }

  function nextLine() {
    if (lineElements.length <= 1) return;
    const currentEl = lineElements[currentIndex];
    if (currentEl) {
      currentEl.classList.remove("active");
      currentEl.classList.add("exit");
    }

    currentIndex = (currentIndex + 1) % lineElements.length;
    const nextIdx = currentIndex;

    scheduleTimeout(() => {
      showLine(nextIdx);
    }, 450);

    scheduleTimeout(() => {
      if (currentEl) {
        currentEl.classList.remove("exit");
      }
    }, 1200);
  }

  function rebuildAndStart() {
    clearAllTimers();
    stage.innerHTML = "";
    currentIndex = 0;

    lineElements = lines.map((text, lineIdx) => {
      const wrapper = document.createElement("div");
      wrapper.className = "rt-cinema-line" + (lineIdx % 2 === 1 ? " gold" : "");

      const chars = Array.from(text);
      chars.forEach((letter, charIdx) => {
        const span = document.createElement("span");
        span.className = letter === " " ? "rt-cinema-char space" : "rt-cinema-char";
        span.textContent = letter === " " ? "\u00A0" : letter;
        span.style.transitionDelay = `${charIdx * 32}ms`;
        wrapper.appendChild(span);
      });

      stage.appendChild(wrapper);
      return wrapper;
    });

    if (lineElements.length > 0) {
      scheduleTimeout(() => showLine(0), 40);
      if (lineElements.length > 1) {
        cycleTimer = setInterval(nextLine, intervalMs);
      }
    }
  }

  function applySettings(settings) {
    if (!settings) return;
    let changed = false;

    if (settings.intervalMs !== undefined) {
      const nextMs = Math.max(1500, Number(settings.intervalMs) || 4800);
      if (nextMs !== intervalMs) {
        intervalMs = nextMs;
        changed = true;
      }
    }

    if (typeof settings.text === "string") {
      const parsed = settings.text
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (parsed.length > 0) {
        lines = parsed;
        changed = true;
      }
    }

    if (changed) {
      rebuildAndStart();
    }
  }

  rebuildAndStart();

  return {
    onConfig(settings) {
      applySettings(settings);
    },
    onEvent(data) {
      applySettings(data);
    },
    destroy() {
      clearAllTimers();
    },
  };
}
