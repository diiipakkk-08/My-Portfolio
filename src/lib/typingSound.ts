/**
 * Zero-dependency Web Audio API soft tactile laptop-key sound synthesizer.
 * Clean, subtle low-passed wooden pop (like a modern chiclet/soft tactile switch),
 * throttled to 135ms so scrolling always sounds calm and refined.
 */
const STORAGE_KEY = 'deepak_portfolio_sound_enabled';

let audioCtx: AudioContext | null = null;
let clickBuffer: AudioBuffer | null = null;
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
    playKeyTick(1.0, true);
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
  if (!clickBuffer && audioCtx) {
    const len = Math.floor(audioCtx.sampleRate * 0.014);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      // Very tight decaying impulse for a soft tactile tap (zero hiss)
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    clickBuffer = buf;
  }
  return audioCtx;
}

export function playKeyTick(pitchBoost = 1, force = false): void {
  if (!force && !isSoundEnabled()) return;
  const nowMs = performance.now();
  if (!force && nowMs - lastTickMs < 135) return;
  lastTickMs = nowMs;

  const ctx = ensureContext();
  if (!ctx || ctx.state !== 'running') return;

  const t = ctx.currentTime;

  // Soft damped sine pluck (clean wooden body)
  const osc = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  osc.type = 'sine';
  const baseFreq = (145 + Math.random() * 25) * pitchBoost;
  osc.frequency.setValueAtTime(baseFreq, t);
  osc.frequency.exponentialRampToValueAtTime(62, t + 0.028);

  bodyGain.gain.setValueAtTime(0.22, t);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);

  osc.connect(bodyGain);
  bodyGain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.035);

  // Subtle low-passed keycap tap
  if (clickBuffer) {
    const src = ctx.createBufferSource();
    src.buffer = clickBuffer;
    const lpf = ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.frequency.setValueAtTime(920 + Math.random() * 220, t);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.32, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.015);

    src.connect(lpf);
    lpf.connect(g);
    g.connect(ctx.destination);
    src.start(t);
  }
}
