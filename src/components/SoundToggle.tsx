import React, { useEffect, useState } from 'react';
import { isSoundEnabled, setSoundEnabled } from '../lib/typingSound';

/**
 * Minimal floating circular sound toggle button (bottom-right corner),
 * inspired by https://www.sebg.ch/.
 */
export const SoundToggle: React.FC = () => {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(isSoundEnabled());
  }, []);

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    setSoundEnabled(next);
    window.dispatchEvent(new CustomEvent('portfolio-sound-toggle', { detail: { enabled: next } }));
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={enabled ? 'Mute typing sound' : 'Enable typing sound'}
      aria-pressed={enabled}
      title={enabled ? 'Mute typing sound' : 'Enable typing sound'}
      className="fixed bottom-5 right-5 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-[#141416]/20 bg-[#F7F5EE] text-[#141416] shadow-md transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#1B4FD8]"
    >
      {enabled ? (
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
