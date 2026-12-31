/**
 * Chat Template 4 — Slide & Elastic Bounce (Pop-Up)
 * Menampilkan 1 pesan chat terbaru bergaya pop-up kartu folder hitam dengan
 * animasi Slide & Elastic Bounce + kilatan cahaya (Shine), username #d1fe01,
 * lalu otomatis menghilang halus dari layar OBS.
 */
export function createRenderer(root, { escapeHtml, renderAvatar }) {
  root.innerHTML = `
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap');

      #cf4-popup-slot {
        font-family: 'Poppins', "Inter", "Segoe UI", system-ui, sans-serif;
        min-height: 140px;
        width: 100%;
        max-width: 820px;
        display: flex;
        align-items: flex-start;
      }

      /* Wrapper satu item chat + Animasi Slide & Elastic Bounce */
      .cf4-chat-item {
        position: relative;
        width: 100%;
        padding-top: 22px;
        opacity: 0;
        animation: cf4SlideBounce 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        will-change: transform, opacity;
      }

      .cf4-chat-item.is-leaving {
        animation: cf4PopupOut 0.38s ease-in forwards;
      }

      /* Tab folder kiri atas */
      .cf4-folder-tab {
        position: absolute;
        top: 0;
        left: 0;
        width: 165px;
        height: 36px;
        background-color: #000000;
        border-radius: 14px 16px 0 0;
        border-top: 2px solid #e6ff00;
        border-left: 2px solid #e6ff00;
        z-index: 1;
      }

      /* Lengkungan halus antara tab dan badan kotak */
      .cf4-folder-tab::after {
        content: "";
        position: absolute;
        right: -22px;
        bottom: 14px;
        width: 22px;
        height: 22px;
        background: transparent;
        border-bottom-left-radius: 14px;
        box-shadow: -8px 8px 0 0 #000000;
      }

      /* Badan utama kotak chat */
      .cf4-chat-card {
        position: relative;
        background-color: #000000;
        border-radius: 0 18px 18px 18px;
        padding: 20px 26px 24px 24px;
        display: flex;
        align-items: flex-start;
        gap: 22px;
        z-index: 2;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
        border-bottom: 2px solid #1f1f1f;
        overflow: hidden;
      }

      /* Efek kilatan cahaya (Shine) */
      .cf4-chat-card::before {
        content: "";
        position: absolute;
        top: 0;
        left: -100%;
        width: 60%;
        height: 100%;
        background: linear-gradient(
          120deg,
          transparent,
          rgba(230, 255, 0, 0.22),
          transparent
        );
        animation: cf4ShineSweep 1.2s ease-out 0.35s forwards;
        pointer-events: none;
      }

      /* Kotak Avatar */
      .cf4-avatar-box {
        width: 76px;
        height: 76px;
        min-width: 76px;
        margin-top: 2px;
        border-radius: 12px;
        background-color: #969696;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #ffffff;
        font-size: 11px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.12);
        flex-shrink: 0;
      }

      .cf4-avatar-box .avatar {
        width: 100% !important;
        height: 100% !important;
        border-radius: 12px !important;
        border: none !important;
        background: #969696 !important;
      }

      .cf4-avatar-box .avatar img {
        width: 100% !important;
        height: 100% !important;
        object-fit: cover !important;
        border-radius: 12px !important;
      }

      .cf4-avatar-box .avatar svg {
        width: 34px !important;
        height: 34px !important;
      }

      /* Area teks kanan */
      .cf4-chat-content {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: center;
        min-width: 0;
      }

      .cf4-username {
        align-self: flex-end;
        color: #d1fe01;
        font-size: 25px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.8px;
        margin-bottom: 10px;
        margin-top: -6px;
        max-width: 100%;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .cf4-message {
        color: rgba(255, 255, 255, 0.96);
        font-size: 24px;
        font-weight: 400;
        line-height: 1.5;
        letter-spacing: 0.15px;
        text-align: right;
        align-self: flex-end;
        width: 100%;
        text-wrap: pretty;
        overflow-wrap: break-word;
        word-break: break-word;
      }

      /* Keyframes Animasi */
      @keyframes cf4SlideBounce {
        0% {
          opacity: 0;
          transform: translateX(-80px) scale(0.92);
        }
        100% {
          opacity: 1;
          transform: translateX(0) scale(1);
        }
      }

      @keyframes cf4PopupOut {
        0% {
          opacity: 1;
          transform: translateX(0) scale(1);
        }
        100% {
          opacity: 0;
          transform: translateX(-40px) scale(0.94);
          filter: blur(2px);
        }
      }

      @keyframes cf4ShineSweep {
        100% {
          left: 160%;
        }
      }
    </style>
    <div id="cf4-popup-slot"></div>
  `;

  const slot = root.querySelector("#cf4-popup-slot");
  let hideTimer = null;
  let removeTimer = null;
  let isShowing = false;
  const queue = [];

  function formatCommentLines(rawText) {
    const trimmed = String(rawText || "").trim();
    if (!trimmed) return "";
    const words = trimmed.split(/\s+/);
    if (words.length <= 7) return escapeHtml(trimmed);
    const lines = [];
    for (let i = 0; i < words.length; i += 7) {
      lines.push(escapeHtml(words.slice(i, i + 7).join(" ")));
    }
    return lines.join("<br>");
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
      slot.innerHTML = "";
      return;
    }

    isShowing = true;
    const next = queue.shift();
    slot.innerHTML = `
      <div class="cf4-chat-item" id="cf4-active-card">
        <div class="cf4-folder-tab"></div>
        <div class="cf4-chat-card">
          <div class="cf4-avatar-box">${renderAvatar(next.avatar, next.rawUser)}</div>
          <div class="cf4-chat-content">
            <div class="cf4-username">${next.user}</div>
            <div class="cf4-message">${next.commentHtml}</div>
          </div>
        </div>
      </div>
    `;

    // Jika masih ada antrian chat lain, tampil lebih ringkas (2.6 detik); jika tidak ada, 4.5 detik
    const displayMs = queue.length > 0 ? 2600 : 4500;
    hideTimer = setTimeout(() => {
      const card = slot.querySelector("#cf4-active-card");
      if (card) card.classList.add("is-leaving");
      removeTimer = setTimeout(() => {
        showNext();
      }, 380);
    }, displayMs);
  }

  return {
    onEvent(data, isTest) {
      const rawUser = data.user || data.username || "Penonton";
      const user = escapeHtml(rawUser);
      const commentHtml = formatCommentLines(data.comment || data.content || data.message || "");
      if (!commentHtml) return;

      const item = { rawUser, user, avatar: data.avatar, commentHtml };

      // Saat klik Tes Overlay -> langsung tampil instan tanpa menunggu antrian lama
      if (isTest) {
        clearTimers();
        queue.length = 0;
        queue.push(item);
        showNext();
        return;
      }

      queue.push(item);
      // Batasi antrian maksimal 15 pesan agar tetap real-time saat chat sangat ramai
      while (queue.length > 15) queue.shift();

      if (!isShowing) {
        showNext();
      }
    },
    clear() {
      clearTimers();
      queue.length = 0;
      isShowing = false;
      slot.innerHTML = "";
    },
    destroy() {
      clearTimers();
      queue.length = 0;
      isShowing = false;
    },
  };
}
