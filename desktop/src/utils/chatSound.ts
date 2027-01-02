export type ChatSoundType = "pop_chime" | "bubble_pop";

const SAMPLE_RATE = 44100;
const POOL_SIZE = 3;
const blobUrlCache: Partial<Record<ChatSoundType, Promise<string | null>>> = {};
const audioPools: Partial<Record<ChatSoundType, HTMLAudioElement[]>> = {};
const poolCursor: Record<ChatSoundType, number> = { pop_chime: 0, bubble_pop: 0 };
let prewarmed = false;
let deviceChangeBound = false;

function scheduleSound(ctx: BaseAudioContext, type: ChatSoundType): void {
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

function encodeWavFromAudioBuffer(buffer: AudioBuffer): Blob {
  const numChannels = 1;
  const sampleRate = buffer.sampleRate;
  const samples = buffer.getChannelData(0);
  const dataLength = samples.length * 2;
  const arrayBuffer = new ArrayBuffer(44 + dataLength);
  const view = new DataView(arrayBuffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, "RIFF");
  view.setUint32(4, 36 + dataLength, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true); // 16-bit
  writeString(36, "data");
  view.setUint32(40, dataLength, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([arrayBuffer], { type: "audio/wav" });
}

async function renderSoundBlobUrl(type: ChatSoundType): Promise<string | null> {
  try {
    const OfflineCtx =
      window.OfflineAudioContext ||
      (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
        .webkitOfflineAudioContext;
    if (!OfflineCtx) return null;

    const durationSec = type === "bubble_pop" ? 0.22 : 0.52;
    const offlineCtx = new OfflineCtx(1, Math.ceil(SAMPLE_RATE * durationSec), SAMPLE_RATE);
    scheduleSound(offlineCtx, type);
    const rendered = await offlineCtx.startRendering();
    const blob = encodeWavFromAudioBuffer(rendered);
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

function getSoundBlobUrl(type: ChatSoundType): Promise<string | null> {
  if (!blobUrlCache[type]) {
    blobUrlCache[type] = renderSoundBlobUrl(type);
  }
  return blobUrlCache[type]!;
}

/**
 * Fallback sekali pakai jika OfflineAudioContext tidak tersedia.
 * AudioContext langsung ditutup setelah bunyi selesai agar tidak mengunci output device.
 */
function playViaOneShotContext(type: ChatSoundType): void {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;

    const ctx = new Ctx();
    const run = () => {
      scheduleSound(ctx, type);
      setTimeout(() => {
        ctx.close().catch(() => {});
      }, 550);
    };

    if (ctx.state === "suspended") {
      ctx
        .resume()
        .then(run)
        .catch(() => {
          ctx.close().catch(() => {});
        });
      return;
    }

    run();
  } catch {
    // abaikan jika audio tidak tersedia
  }
}

function createAudioPool(url: string): HTMLAudioElement[] {
  const pool: HTMLAudioElement[] = [];
  for (let i = 0; i < POOL_SIZE; i++) {
    const el = new Audio(url);
    el.preload = "auto";
    el.volume = 1;
    try {
      el.load();
    } catch {
      // abaikan
    }
    pool.push(el);
  }
  return pool;
}

async function ensurePool(type: ChatSoundType): Promise<HTMLAudioElement[] | null> {
  const existing = audioPools[type];
  if (existing && existing.length > 0) return existing;

  const url = await getSoundBlobUrl(type);
  if (!url) return null;

  // Hindari menimpa pool jika panggilan paralel sudah membuatnya
  if (!audioPools[type] || audioPools[type]!.length === 0) {
    audioPools[type] = createAudioPool(url);
  }
  return audioPools[type]!;
}

function refreshAudioPools(): void {
  (["pop_chime", "bubble_pop"] as ChatSoundType[]).forEach((type) => {
    const cachedUrlPromise = blobUrlCache[type];
    const oldPool = audioPools[type];
    if (oldPool) {
      oldPool.forEach((el) => {
        try {
          el.pause();
          el.src = "";
        } catch {
          // abaikan
        }
      });
      delete audioPools[type];
    }
    if (cachedUrlPromise) {
      void cachedUrlPromise.then((url) => {
        if (url) {
          audioPools[type] = createAudioPool(url);
        }
      });
    }
  });
}

function bindDeviceChangeRefresh(): void {
  if (deviceChangeBound || typeof navigator === "undefined") return;
  try {
    if (navigator.mediaDevices && typeof navigator.mediaDevices.addEventListener === "function") {
      navigator.mediaDevices.addEventListener("devicechange", () => {
        refreshAudioPools();
      });
      deviceChangeBound = true;
    }
  } catch {
    // abaikan jika API mediaDevices tidak tersedia
  }
}

function playFromPool(type: ChatSoundType, pool: HTMLAudioElement[]): void {
  const idx = poolCursor[type] % pool.length;
  poolCursor[type] = (idx + 1) % pool.length;
  const el = pool[idx];
  try {
    el.currentTime = 0;
  } catch {
    // abaikan
  }
  el.play().catch(() => {});
}

/**
 * Pre-warm WAV blob cache dan pool HTMLAudioElement tanpa membuat live AudioContext singleton
 * agar tidak mengunci perangkat output audio di Microsoft Edge WebView2.
 */
export function ensureChatAudioUnlocked(): void {
  if (prewarmed || typeof window === "undefined") return;
  prewarmed = true;
  bindDeviceChangeRefresh();
  void ensurePool("pop_chime");
  void ensurePool("bubble_pop");
}

/**
 * Memutar suara notifikasi chat menggunakan pool HTMLAudioElement yang sudah di-preload
 * (sumber WAV hasil render OfflineAudioContext), sehingga berbunyi instan tanpa delay decode ulang
 * dan tetap mengikuti output Microsoft Edge WebView2 di Windows App volume and device preferences.
 */
export function playChatSound(type: ChatSoundType): void {
  // Fast path sinkron jika pool sudah siap
  const pool = audioPools[type];
  if (pool && pool.length > 0) {
    playFromPool(type, pool);
    return;
  }

  void ensurePool(type).then((readyPool) => {
    if (!readyPool || readyPool.length === 0) {
      playViaOneShotContext(type);
      return;
    }
    playFromPool(type, readyPool);
  });
}
