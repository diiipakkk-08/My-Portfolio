import React, { useEffect, useState } from 'react';
import {
  SOUND_STATE_EVENT,
  initSoundUnlock,
  isSoundEnabled,
  setSoundEnabled,
} from '../lib/typingSound';

/**
 * Minimal floating circular sound toggle button (bottom-right corner),
 * inspired by https://www.sebg.ch/.
 * Sound is enabled by default and the first normal user interaction unlocks audio
 * where browser autoplay policies require it. This control only mutes/unmutes it.
 */
export const SoundToggle: React.FC = () => {
  const [enabled, setEnabled] = useState<boolean>(() => isSoundEnabled());

  useEffect(() => {
    initSoundUnlock();
    setEnabled(isSoundEnabled());

    const sync = () => {
      setEnabled(isSoundEnabled());
    };

    window.addEventListener(SOUND_STATE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SOUND_STATE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const isAudiblyActive = enabled;

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    setSoundEnabled(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={
        isAudiblyActive
          ? 'Mute typing sound'
          : 'Enable typing sound'
      }
      aria-pressed={isAudiblyActive}
      title={
        isAudiblyActive
          ? 'Mute typing sound'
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
