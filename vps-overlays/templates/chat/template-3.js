/**
 * Chat Template 3 — Single Pop-Up Spotlight (Animasi Muncul -> Auto Menghilang)
 * Hanya menampilkan 1 pesan chat terbaru dengan efek pop-up neon, progress bar durasi,
 * lalu otomatis menghilang halus setelah beberapa detik.
 */
export function createRenderer(root, { escapeHtml, renderAvatar }) {
  root.innerHTML = `
    <style>
      @keyframes chatPopupIn {
        0% { opacity: 0; transform: translateY(28px) scale(0.84); filter: blur(4px); }
        60% { opacity: 1; transform: translateY(-4px) scale(1.03); filter: blur(0); }
        100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
      }
      @keyframes chatPopupOut {
        0% { opacity: 1; transform: translateY(0) scale(1); }
        100% { opacity: 0; transform: translateY(-18px) scale(0.92); filter: blur(3px); }
      }
      @keyframes chatProgressShrink {
        from { width: 100%; }
        to { width: 0%; }
      }
      .chat-popup-card {
        position: relative;
        overflow: hidden;
        display: inline-flex;
        align-items: center;
        gap: 14px;
        max-width: 480px;
        min-width: 280px;
        padding: 14px 20px 18px 16px;
        border-radius: 20px;
        background: linear-gradient(135deg, rgba(15, 23, 42, 0.94), rgba(30, 27, 75, 0.92));
        border: 1.5px solid rgba(34, 211, 238, 0.55);
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.45), 0 0 24px rgba(34, 211, 238, 0.22);
        backdrop-filter: blur(14px);
        animation: chatPopupIn 0.42s cubic-bezier(.22, 1, .36, 1) forwards;
      }
      .chat-popup-card.is-leaving {
        animation: chatPopupOut 0.38s ease-in forwards;
      }
      .chat-popup-bar {
        position: absolute;
        left: 0;
        bottom: 0;
        height: 4px;
        background: linear-gradient(90deg, #22d3ee, #818cf8, #f43f5e);
        animation: chatProgressShrink 4.5s linear forwards;
      }
    </style>
    <div id="chat-popup-slot" style="min-height:96px;display:flex;align-items:flex-start;"></div>
  `;

  const slot = root.querySelector("#chat-popup-slot");
  let hideTimer = null;
  let removeTimer = null;

  return {
    onEvent(data) {
      clearTimeout(hideTimer);
      clearTimeout(removeTimer);

      const user = escapeHtml(data.user || "Penonton");
      const comment = escapeHtml(data.comment || "");
      if (!comment) return;

      slot.innerHTML = `
        <div class="chat-popup-card" id="active-popup-card">
          <div style="padding:2px;border-radius:999px;background:linear-gradient(135deg,#22d3ee,#f43f5e);flex-shrink:0;">
            ${renderAvatar(data.avatar, data.user)}
          </div>
          <div style="min-width:0;flex:1;">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:3px;">
              <span style="font-size:13px;font-weight:800;color:#67e8f9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${user}</span>
              <span style="font-size:9px;font-weight:800;letter-spacing:0.8px;padding:2px 6px;border-radius:999px;background:rgba(34,211,238,0.16);color:#a5f3fc;border:1px solid rgba(34,211,238,0.35);">CHAT</span>
            </div>
            <div style="font-size:16px;font-weight:600;line-height:1.35;color:#ffffff;word-break:break-word;">${comment}</div>
          </div>
          <div class="chat-popup-bar"></div>
        </div>
      `;

      // Setelah 4.5 detik mulai animasi keluar, lalu hapus bersih dari layar OBS
      hideTimer = setTimeout(() => {
        const card = slot.querySelector("#active-popup-card");
        if (card) card.classList.add("is-leaving");
        removeTimer = setTimeout(() => {
          slot.innerHTML = "";
        }, 400);
      }, 4500);
    },
    destroy() {
      clearTimeout(hideTimer);
      clearTimeout(removeTimer);
    },
  };
}
