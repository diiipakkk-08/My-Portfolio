/**
 * Zero-dependency Web Audio API subtle mechanical typing sound synthesizer.
 * Respects browser autoplay rules and global mute state persisted in localStorage.
 */
const STORAGE_KEY = 'deepak_portfolio_sound_enabled';

let audioCtx: AudioContext | null = null;
let lastTickMs = 0;

export function isSoundEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    return val === 'true';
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
    playKeyTick(1.1);
  }
}

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Plays a single soft, crisp mechanical key-tick. Throttled so fast scrolling never clips.
 */
export function playKeyTick(pitchBoost = 1): void {
  if (!isSoundEnabled()) return;
  const nowMs = performance.now();
  if (nowMs - lastTickMs < 65) return;
  lastTickMs = nowMs;

  const ctx = ensureContext();
  if (!ctx || ctx.state !== 'running') return;

  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  // Short crisp tactile blip (mechanical switch aesthetic)
  osc.type = 'triangle';
  const baseFreq = (210 + Math.random() * 55) * pitchBoost;
  osc.frequency.setValueAtTime(baseFreq, t);
  osc.frequency.exponentialRampToValueAtTime(75, t + 0.028);

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1400, t);
  filter.Q.setValueAtTime(1.4, t);

  gain.gain.setValueAtTime(0.055, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(t);
  osc.stop(t + 0.036);
}
