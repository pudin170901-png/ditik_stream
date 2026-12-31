/**
 * Running Text Template 4 — 3D FLIP (Transparent)
 * Setiap kalimat dipisah koma (,) tampil bergantian dengan animasi 3D Horizontal Flip.
 */
export function createRenderer(root) {
  let lines = [
    "Selamat datang di Live Stream",
    "Request lagu ketik !play judul",
    "Tap layar & kirim gift ya",
    "Jangan lupa follow akun ini",
  ];
  let intervalMs = 4000;
  let currentIndex = 0;
  let cycleTimer = null;
  let pendingTimers = [];
  let lineElements = [];

  root.innerHTML = `
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@800;900&display=swap');

      .rt-flip-host {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: transparent !important;
        overflow: hidden;
        font-family: 'Montserrat', sans-serif;
      }

      .rt-flip-stage {
        perspective: 1100px;
        width: 95%;
        max-width: 1150px;
        height: 120px;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        transform-style: preserve-3d;
      }

      .rt-flip-line {
        position: absolute;
        width: 100%;
        text-align: center;
        font-size: 34px;
        font-weight: 900;
        letter-spacing: 2px;
        text-transform: uppercase;
        color: #FFFFFF;
        white-space: nowrap;
        opacity: 0;
        transform-origin: center center -35px;
        transform: rotateX(-85deg) translateY(20px);
        filter: blur(8px);
        pointer-events: none;
        transition:
          transform 0.8s cubic-bezier(0.16, 1, 0.3, 1),
          opacity 0.6s ease,
          filter 0.6s ease;
        text-shadow:
          0 1px 0 #e5e7eb,
          0 2px 0 #9ca3af,
          0 3px 0 #6b7280,
          0 4px 0 #374151,
          0 5px 0 #111827,
          0 10px 22px rgba(0, 0, 0, 0.95),
          0 0 18px rgba(127, 58, 237, 0.55);
      }

      .rt-flip-line.accent {
        color: #C6FF34;
        text-shadow:
          0 1px 0 #a3e635,
          0 2px 0 #84cc16,
          0 3px 0 #4d7c0f,
          0 4px 0 #365314,
          0 5px 0 #1a2e05,
          0 10px 22px rgba(0, 0, 0, 0.95),
          0 0 22px rgba(198, 255, 52, 0.65);
      }

      .rt-flip-line.active {
        opacity: 1;
        transform: rotateX(0deg) translateY(0);
        filter: blur(0px);
      }

      .rt-flip-line.exit {
        opacity: 0;
        transform: rotateX(85deg) translateY(-20px);
        filter: blur(8px);
      }
    </style>
    <div class="rt-flip-host">
      <div class="rt-flip-stage" id="rtFlipStage"></div>
    </div>
  `;

  const stage = root.querySelector("#rtFlipStage");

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

  function nextLine() {
    if (lineElements.length <= 1) return;
    const currentEl = lineElements[currentIndex];
    if (currentEl) {
      currentEl.classList.remove("active");
      currentEl.classList.add("exit");
    }

    currentIndex = (currentIndex + 1) % lineElements.length;
    const nextEl = lineElements[currentIndex];

    scheduleTimeout(() => {
      if (nextEl) {
        nextEl.classList.remove("exit");
        void nextEl.offsetWidth;
        nextEl.classList.add("active");
      }
    }, 350);

    scheduleTimeout(() => {
      if (currentEl) {
        currentEl.classList.remove("exit");
      }
    }, 950);
  }

  function rebuildAndStart() {
    clearAllTimers();
    stage.innerHTML = "";
    currentIndex = 0;

    lineElements = lines.map((text, i) => {
      const el = document.createElement("div");
      el.className = "rt-flip-line" + (i % 2 === 1 ? " accent" : "") + (i === 0 ? " active" : "");
      el.textContent = text;
      stage.appendChild(el);
      return el;
    });

    if (lineElements.length > 1) {
      cycleTimer = setInterval(nextLine, intervalMs);
    }
  }

  function applySettings(settings) {
    if (!settings) return;
    let changed = false;

    if (settings.intervalMs !== undefined) {
      const nextMs = Math.max(1500, Number(settings.intervalMs) || 4000);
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
