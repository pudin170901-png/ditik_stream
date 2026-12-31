export type ChatSoundType = "pop_chime" | "bubble_pop";

let sharedAudioCtx: AudioContext | null = null;
let unlockBound = false;

function getAudioCtx(): AudioContext | null {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
      sharedAudioCtx = new Ctx();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

/**
 * Unlock AudioContext pada interaksi pertama user agar notifikasi chat real-time
 * langsung berbunyi tanpa tertahan status suspended di WebView/Browser.
 */
export function ensureChatAudioUnlocked(): void {
  if (unlockBound || typeof window === "undefined") return;
  unlockBound = true;

  const unlock = () => {
    const ctx = getAudioCtx();
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
  };

  window.addEventListener("pointerdown", unlock, { passive: true });
  window.addEventListener("keydown", unlock, { passive: true });
}

function scheduleSound(ctx: AudioContext, type: ChatSoundType): void {
  const now = ctx.currentTime;

  if (type === "bubble_pop") {
    // Suara Bubble Pop yang empuk & bouncy
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.085);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
    return;
  }

  // Default: Pop & Chime (pop lembut + chime 2 nada harmonis)
  const popOsc = ctx.createOscillator();
  const popGain = ctx.createGain();
  popOsc.type = "sine";
  popOsc.frequency.setValueAtTime(280, now);
  popOsc.frequency.exponentialRampToValueAtTime(640, now + 0.06);
  popGain.gain.setValueAtTime(0.001, now);
  popGain.gain.linearRampToValueAtTime(0.16, now + 0.01);
  popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
  popOsc.connect(popGain);
  popGain.connect(ctx.destination);
  popOsc.start(now);
  popOsc.stop(now + 0.09);

  // Chime 2 nada (C6 -> G6)
  [1046.5, 1567.98].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = now + 0.05 + idx * 0.08;
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.12, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.32);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.35);
  });
}

/**
 * Memutar suara notifikasi chat menggunakan Web Audio API (instan, jernih, tanpa file eksternal).
 */
export function playChatSound(type: ChatSoundType): void {
  const ctx = getAudioCtx();
  if (!ctx) return;

  if (ctx.state === "suspended") {
    ctx
      .resume()
      .then(() => scheduleSound(ctx, type))
      .catch(() => {});
    return;
  }

  scheduleSound(ctx, type);
}
