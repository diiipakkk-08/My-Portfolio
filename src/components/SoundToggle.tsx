import React, { useEffect, useState } from 'react';
import {
  SOUND_STATE_EVENT,
  initSoundUnlock,
  isAudioReady,
  isSoundEnabled,
  setSoundEnabled,
} from '../lib/typingSound';

/**
 * Minimal floating circular sound toggle button (bottom-right corner),
 * inspired by https://www.sebg.ch/.
 * Reflects both persisted preference and Web Audio readiness so a single click
 * activates suspended audio instead of requiring off-then-on toggling.
 */
export const SoundToggle: React.FC = () => {
  const [enabled, setEnabled] = useState<boolean>(() => isSoundEnabled());
  const [ready, setReady] = useState<boolean>(() => isAudioReady());

  useEffect(() => {
    initSoundUnlock();
    setEnabled(isSoundEnabled());
    setReady(isAudioReady());

    const sync = () => {
      setEnabled(isSoundEnabled());
      setReady(isAudioReady());
    };

    window.addEventListener(SOUND_STATE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SOUND_STATE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const isAudiblyActive = enabled && ready;

  const toggle = () => {
    if (enabled && !ready) {
      // Browser held AudioContext suspended prior to first gesture: unlock in one click.
      setSoundEnabled(true);
      setEnabled(true);
      setReady(isAudioReady());
      return;
    }

    const next = !enabled;
    setEnabled(next);
    setSoundEnabled(next);
    setReady(next && isAudioReady());
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={
        isAudiblyActive
          ? 'Mute typing sound'
          : enabled
            ? 'Activate typing sound'
            : 'Enable typing sound'
      }
      aria-pressed={isAudiblyActive}
      title={
        isAudiblyActive
          ? 'Mute typing sound'
          : enabled
            ? 'Click to activate typing sound'
            : 'Enable typing sound'
      }
      className="fixed bottom-5 right-5 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-[#141416]/20 bg-[#F7F5EE] text-[#141416] shadow-md transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#1B4FD8] cursor-pointer"
    >
      {isAudiblyActive ? (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
      ) : enabled ? (
        <span className="relative flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="h-5 w-5 opacity-70" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          </svg>
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-[#1B4FD8] ring-2 ring-[#F7F5EE] animate-pulse"
          />
        </span>
      ) : (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <line x1="23" y1="9" x2="17" y2="15" />
          <line x1="17" y1="9" x2="23" y2="15" />
        </svg>
      )}
    </button>
  );
};
