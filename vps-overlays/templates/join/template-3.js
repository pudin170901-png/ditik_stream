/**
 * Join Template 3 — Cyber Shutter & Bar Slide (Pop-Up)
 * Kartu notch 235x235 bergaya cyber dengan avatar penuh, 3 titik neon #d1fe01,
 * username vertikal #d1fe01, bar Welcome neon kuning, animasi Cyber Shutter & Bar Slide,
 * serta antrian pop-up halus agar setiap penonton baru tampil rapi di OBS.
 */
export function createRenderer(root, { escapeHtml }) {
  root.innerHTML = `
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@500;700;800&display=swap');

      #j3-join-container {
        font-family: 'Poppins', "Inter", "Segoe UI", system-ui, sans-serif;
        position: relative;
        width: 235px;
        height: 235px;
      }

      .j3-join-card {
        position: relative;
        width: 235px;
        height: 235px;
        opacity: 0;
        filter: drop-shadow(0 14px 28px rgba(0, 0, 0, 0.65));
        will-change: transform, opacity, clip-path;
        animation: j3ShutterCard 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }

      .j3-join-card.is-leaving {
        animation: j3ShutterOut 0.45s cubic-bezier(0.4, 0, 1, 1) forwards;
      }

      /* Tiga titik di area lekukan kanan atas */
      .j3-notch-dots {
        position: absolute;
        top: 6px;
        right: 26px;
        display: flex;
        gap: 4px;
        z-index: 6;
      }

      .j3-notch-dots span {
        width: 5px;
        height: 5px;
        border-radius: 50%;
        background-color: #d1fe01;
      }

      /* Badan kartu berbentuk notch */
      .j3-card-shape {
        position: relative;
        width: 100%;
        height: 100%;
        background-color: #0b0b0d;
        clip-path: url(#j3-notched-card-clip);
        overflow: hidden;
      }

      /* Avatar memenuhi seluruh kotak */
      .j3-card-avatar {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      /* Placeholder jika belum ada URL foto profil atau gagal dimuat */
      .j3-avatar-fallback {
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, #27272a 0%, #111114 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        color: rgba(209, 254, 1, 0.65);
      }

      .j3-avatar-fallback svg {
        width: 84px;
        height: 84px;
      }

      /* Gradasi gelap agar teks vertikal & bar bawah kontras */
      .j3-card-overlay {
        position: absolute;
        inset: 0;
        background:
          linear-gradient(90deg, rgba(0, 0, 0, 0.78) 0%, rgba(0, 0, 0, 0.1) 45%, rgba(0, 0, 0, 0.15) 100%),
          linear-gradient(0deg, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0) 48%);
        pointer-events: none;
        z-index: 1;
      }

      /* Username Vertikal (#d1fe01) */
      .j3-join-username {
        position: absolute;
        left: 14px;
        top: 18px;
        bottom: 66px;
        writing-mode: vertical-rl;
        transform: rotate(180deg);
        color: #d1fe01;
        font-size: 13px;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 1.5px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        text-shadow: 0 2px 10px rgba(0, 0, 0, 0.85);
        z-index: 3;
        animation: j3SlideVertText 0.55s ease-out 0.25s backwards;
      }

      /* Bar Bawah (#d1fe01) */
      .j3-neon-bar {
        position: absolute;
        left: 12px;
        right: 12px;
        bottom: 12px;
        height: 44px;
        background-color: #d1fe01;
        border-radius: 13px;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 5px;
        box-shadow: 0 4px 18px rgba(209, 254, 1, 0.4);
        z-index: 4;
        animation: j3BarSlideUp 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) 0.3s backwards;
      }

      /* Frame Kuning Glow + Tulisan Welcome Hitam Polosan (20px) */
      .j3-welcome-frame {
        width: 100%;
        height: 100%;
        border: 2px solid #fff700;
        border-radius: 9px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #000000;
        font-size: 20px;
        font-weight: 800;
        letter-spacing: 1.8px;
        text-transform: uppercase;
        line-height: 1;
        white-space: nowrap;
        overflow: hidden;
        box-shadow:
          0 0 10px rgba(255, 247, 0, 0.95),
          inset 0 0 8px rgba(255, 247, 0, 0.75);
      }

      @keyframes j3ShutterCard {
        0% {
          opacity: 0;
          transform: translateY(20px);
          clip-path: inset(100% 0 0 0);
        }
        100% {
          opacity: 1;
          transform: translateY(0);
          clip-path: inset(0 0 0 0);
        }
      }

      @keyframes j3ShutterOut {
        0% {
          opacity: 1;
          transform: translateY(0);
          clip-path: inset(0 0 0 0);
        }
        100% {
          opacity: 0;
          transform: translateY(-16px);
          clip-path: inset(0 0 100% 0);
        }
      }

      @keyframes j3BarSlideUp {
        0% {
          opacity: 0;
          transform: translateY(40px);
        }
        100% {
          opacity: 1;
          transform: translateY(0);
        }
      }

      @keyframes j3SlideVertText {
        0% {
          opacity: 0;
          transform: rotate(180deg) translateY(-18px);
        }
        100% {
          opacity: 1;
          transform: rotate(180deg) translateY(0);
        }
      }
    </style>

    <svg width="0" height="0" style="position:absolute;">
      <defs>
        <clipPath id="j3-notched-card-clip" clipPathUnits="objectBoundingBox">
          <path d="
            M 0.14, 0
            L 0.54, 0
            C 0.61, 0, 0.63, 0.09, 0.70, 0.09
            L 0.86, 0.09
            C 0.94, 0.09, 1, 0.15, 1, 0.23
            L 1, 0.86
            C 1, 0.94, 0.94, 1, 0.86, 1
            L 0.14, 1
            C 0.06, 1, 0, 0.94, 0, 0.86
            L 0, 0.14
            C 0, 0.06, 0.06, 0, 0.14, 0
            Z" />
        </clipPath>
      </defs>
    </svg>

    <div id="j3-join-container"></div>
  `;

  const container = root.querySelector("#j3-join-container");
  let hideTimer = null;
  let removeTimer = null;
  let isShowing = false;
  const queue = [];

  const FALLBACK_SVG = `
    <div class="j3-avatar-fallback">
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2.25c-4.35 0-8 2.22-8 5.25V21h16v-1.5c0-3.03-3.65-5.25-8-5.25Z"/>
      </svg>
    </div>
  `;

  function buildFullAvatar(avatar, safeUser) {
    const url = typeof avatar === "string" ? avatar.trim() : "";
    if (url && url.startsWith("http")) {
      const proxied = `${window.location.origin}/api/avatar?url=${encodeURIComponent(url)}`;
      return `
        ${FALLBACK_SVG}
        <img
          class="j3-card-avatar"
          src="${escapeHtml(proxied)}"
          alt="${safeUser}"
          referrerpolicy="no-referrer"
          onerror="if(!this.dataset.triedDirect){this.dataset.triedDirect='1';this.src='${escapeHtml(url)}';}else{this.remove();}"
        />
      `;
    }
    return FALLBACK_SVG;
  }

  function clearTimers() {
    clearTimeout(hideTimer);
    clearTimeout(removeTimer);
    hideTimer = null;
    removeTimer = null;
  }

  function showNext() {
    if (queue.length === 0) {
      isShowing = false;
      container.innerHTML = "";
      return;
    }

    isShowing = true;
    const next = queue.shift();

    container.innerHTML = `
      <div class="j3-join-card" id="j3-active-card">
        <div class="j3-notch-dots"><span></span><span></span><span></span></div>
        <div class="j3-card-shape">
          ${buildFullAvatar(next.avatar, next.safeUser)}
          <div class="j3-card-overlay"></div>
          <div class="j3-join-username">${next.safeUser}</div>
          <div class="j3-neon-bar">
            <div class="j3-welcome-frame">Welcome</div>
          </div>
        </div>
      </div>
    `;

    const displayMs = queue.length > 0 ? 2800 : 4500;
    hideTimer = setTimeout(() => {
      const card = container.querySelector("#j3-active-card");
      if (card) card.classList.add("is-leaving");
      removeTimer = setTimeout(() => {
        showNext();
      }, 480);
    }, displayMs);
  }

  return {
    onEvent(data, isTest) {
      const safeUser = escapeHtml(data?.user || data?.username || "Penonton");
      const item = { safeUser, avatar: data?.avatar || "" };

      if (isTest) {
        clearTimers();
        queue.length = 0;
        queue.push(item);
        showNext();
        return;
      }

      queue.push(item);
      while (queue.length > 10) queue.shift();

      if (!isShowing) {
        showNext();
      }
    },
    clear() {
      clearTimers();
      queue.length = 0;
      isShowing = false;
      container.innerHTML = "";
    },
    destroy() {
      clearTimers();
      queue.length = 0;
      isShowing = false;
    },
  };
}
