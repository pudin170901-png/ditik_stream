export function createRenderer(root, { escapeHtml }) {
  let items = ["Selamat datang di LIVE", "Jangan lupa tap layar", "Follow untuk info LIVE berikutnya"];
  let intervalMs = 3500;
  let index = 0;
  let timer = null;

  function renderCurrent() {
    const current = items[index % items.length] || "";
    root.innerHTML = `
      <div class="glass-card" style="display:inline-flex;align-items:center;gap:12px;padding:14px 26px;border-color:rgba(168,85,247,0.55);min-width:340px;justify-content:center;">
        <span style="width:10px;height:10px;border-radius:999px;background:#22d3ee;box-shadow:0 0 12px #22d3ee;"></span>
        <div key="${index}" style="font-size:18px;font-weight:800;color:#fff;animation:fadeSwap ${intervalMs}ms ease-in-out both;">
          ${escapeHtml(current)}
        </div>
      </div>
    `;
    index = (index + 1) % items.length;
  }

  function startCycle() {
    clearInterval(timer);
    index = 0;
    renderCurrent();
    timer = setInterval(renderCurrent, intervalMs);
  }

  function applyText(rawText) {
    const parsed = String(rawText || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (parsed.length > 0) items = parsed;
    startCycle();
  }

  startCycle();

  return {
    onConfig(settings) {
      if (settings.intervalMs) intervalMs = Math.max(1500, Number(settings.intervalMs));
      if (settings.text) applyText(settings.text);
    },
    onEvent(data) {
      if (data.text) applyText(data.text);
    },
    destroy() {
      clearInterval(timer);
    },
  };
}
