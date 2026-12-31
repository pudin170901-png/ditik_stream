export function createRenderer(root, { escapeHtml }) {
  let config = {
    text: "Selamat datang di LIVE! Jangan lupa tap layar, follow, dan share ya!",
    speed: 14,
    accent: "#22d3ee",
  };

  function draw() {
    const duration = Math.max(5, Number(config.speed || 14));
    const safeText = escapeHtml(config.text || "");
    root.innerHTML = `
      <div class="glass-card" style="width:100%;overflow:hidden;padding:12px 0;border-color:${escapeHtml(config.accent || "#22d3ee")};">
        <div style="display:flex;width:max-content;gap:64px;animation:marqueeFast ${duration}s linear infinite;">
          <span style="white-space:nowrap;font-size:18px;font-weight:700;color:#fff;padding-left:24px;">${safeText}</span>
          <span style="white-space:nowrap;font-size:18px;font-weight:700;color:#fff;">${safeText}</span>
        </div>
      </div>
      <style>
        @keyframes marqueeFast {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
      </style>
    `;
  }

  draw();
  return {
    onConfig(settings) {
      config = { ...config, ...settings };
      draw();
    },
    onEvent(data) {
      if (data.text) config.text = data.text;
      if (data.speed) config.speed = data.speed;
      draw();
    },
  };
}
