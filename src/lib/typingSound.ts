/**
 * Zero-dependency Web Audio API warm, audible mechanical keystroke synthesizer.
 * - Louder balanced volume so it reads clearly at normal device volume.
 * - Slower throttle (125ms min gap) so scrolling never sounds frantic or machine-gunned.
 * - Respects browser autoplay rules and persisted localStorage mute toggle.
 */
const STORAGE_KEY = 'deepak_portfolio_sound_enabled';

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let lastTickMs = 0;

export function isSoundEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setSoundEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
  if (enabled) {
    ensureContext();
    playKeyTick(1.05, true);
  }
}

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  if (!noiseBuffer && audioCtx) {
    const len = Math.floor(audioCtx.sampleRate * 0.04);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
    }
    noiseBuffer = buf;
  }
  return audioCtx;
}

/**
 * Plays one warm, crisp, clearly audible tactile mechanical keystroke tick.
 * Throttled to 125ms minimum spacing for a calm, natural typing pace.
 */
export function playKeyTick(pitchBoost = 1, force = false): void {
  if (!force && !isSoundEnabled()) return;
  const nowMs = performance.now();
  if (!force && nowMs - lastTickMs < 125) return;
  lastTickMs = nowMs;

  const ctx = ensureContext();
  if (!ctx || ctx.state !== 'running') return;

  const t = ctx.currentTime;

  // 1) Tactile low-mid switch thock body
  const osc = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  osc.type = 'triangle';
  const baseFreq = (175 + Math.random() * 40) * pitchBoost;
  osc.frequency.setValueAtTime(baseFreq, t);
  osc.frequency.exponentialRampToValueAtTime(58, t + 0.038);

  bodyGain.gain.setValueAtTime(0.24, t);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.046);

  osc.connect(bodyGain);
  bodyGain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.05);

  // 2) Crisp mechanical keycap transient click (filtered short noise burst)
  if (noiseBuffer) {
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900 + Math.random() * 500, t);
    filter.Q.setValueAtTime(1.1, t);

    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(0.22, t);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.024);

    noise.connect(filter);
    filter.connect(clickGain);
    clickGain.connect(ctx.destination);
    noise.start(t);
  }
}
