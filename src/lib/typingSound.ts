/**
 * Zero-dependency Web Audio API soft tactile laptop-key sound synthesizer.
 * Clean, subtle low-passed wooden pop (like a modern chiclet/soft tactile switch),
 * throttled to 55ms so fast word-by-word typing stays crisp and synced.
 * Automatically unlocks Web Audio on the first browser gesture so visitors
 * never need to toggle the sound button off and back on.
 */
const STORAGE_KEY = 'deepak_portfolio_sound_enabled';
const MIN_TICK_GAP_MS = 55;

export const SOUND_STATE_EVENT = 'portfolio-sound-state';

let audioCtx: AudioContext | null = null;
let clickBuffer: AudioBuffer | null = null;
let lastTickMs = 0;
let unlockListenersInstalled = false;

export function isSoundEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

export function isAudioReady(): boolean {
  return Boolean(audioCtx && audioCtx.state === 'running');
}

function notifySoundState(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(SOUND_STATE_EVENT, {
      detail: { enabled: isSoundEnabled(), ready: isAudioReady() },
    })
  );
}

function getAudioContextCtor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  return (
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext ||
    null
  );
}

function ensureClickBuffer(ctx: AudioContext): void {
  if (clickBuffer) return;
  const len = Math.floor(ctx.sampleRate * 0.014);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    // Very tight decaying impulse for a soft tactile tap (zero hiss)
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
  }
  clickBuffer = buf;
}

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = getAudioContextCtor();
    if (!Ctx) return null;
    audioCtx = new Ctx();
    audioCtx.onstatechange = () => {
      if (audioCtx?.state === 'running') {
        removeUnlockListeners();
      }
      notifySoundState();
    };
  }
  ensureClickBuffer(audioCtx);
  if (audioCtx.state === 'suspended') {
    audioCtx
      .resume()
      .then(() => {
        if (audioCtx?.state === 'running') {
          removeUnlockListeners();
        }
        notifySoundState();
      })
      .catch(() => {});
  } else if (audioCtx.state === 'running') {
    removeUnlockListeners();
  }
  return audioCtx;
}

const UNLOCK_EVENTS: (keyof WindowEventMap)[] = [
  'wheel',
  'pointerdown',
  'mousedown',
  'touchstart',
  'touchend',
  'keydown',
  'click',
];

function handleUnlockGesture(): void {
  if (!isSoundEnabled()) return;
  const ctx = ensureContext();
  if (ctx?.state === 'running') {
    removeUnlockListeners();
    notifySoundState();
  }
}

function removeUnlockListeners(): void {
  if (typeof window === 'undefined' || !unlockListenersInstalled) return;
  unlockListenersInstalled = false;
  for (const evt of UNLOCK_EVENTS) {
    window.removeEventListener(evt, handleUnlockGesture, true);
  }
}

export function initSoundUnlock(): void {
  if (typeof window === 'undefined' || !isSoundEnabled()) return;
  const ctx = ensureContext();
  if (ctx?.state === 'running') {
    notifySoundState();
    return;
  }
  if (unlockListenersInstalled) return;
  unlockListenersInstalled = true;
  for (const evt of UNLOCK_EVENTS) {
    window.addEventListener(evt, handleUnlockGesture, { capture: true, passive: true });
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
    initSoundUnlock();
    playKeyTick(1.0, true);
  } else {
    removeUnlockListeners();
  }
  notifySoundState();
}

function synthesizeTick(ctx: AudioContext, pitchBoost: number): void {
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

export function playKeyTick(pitchBoost = 1, force = false): void {
  if (!force && !isSoundEnabled()) return;

  const ctx = ensureContext();
  if (!ctx) return;

  if (ctx.state !== 'running') {
    ctx
      .resume()
      .then(() => {
        if (ctx.state !== 'running' || (!force && !isSoundEnabled())) return;
        const nowMs = performance.now();
        if (!force && nowMs - lastTickMs < MIN_TICK_GAP_MS) return;
        lastTickMs = nowMs;
        synthesizeTick(ctx, pitchBoost);
        notifySoundState();
      })
      .catch(() => {});
    return;
  }

  const nowMs = performance.now();
  if (!force && nowMs - lastTickMs < MIN_TICK_GAP_MS) return;
  lastTickMs = nowMs;

  synthesizeTick(ctx, pitchBoost);
}

if (typeof window !== 'undefined') {
  initSoundUnlock();
}
