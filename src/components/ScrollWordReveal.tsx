import React, { useEffect, useRef, useState } from 'react';
import { playKeyTick } from '../lib/typingSound';

interface ScrollWordRevealProps {
  text: string;
  progress?: number;
  className?: string;
  activeClassName?: string;
  inactiveClassName?: string;
  wordClassName?: (word: string, index: number) => string;
}

export const ScrollWordReveal: React.FC<ScrollWordRevealProps> = ({
  text,
  progress: externalProgress,
  className = '',
  activeClassName = 'text-neutral-950 font-black opacity-100',
  inactiveClassName = 'text-neutral-300 font-bold opacity-30',
  wordClassName,
}) => {
  const containerRef = useRef<HTMLHeadingElement>(null);
  const [internalProgress, setInternalProgress] = useState<number>(0);

  useEffect(() => {
    if (externalProgress !== undefined) return;

    const handleScroll = () => {
      const el = containerRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      const start = windowHeight * 0.85;
      const end = windowHeight * 0.44;

      const current = rect.top;
      const p = Math.min(Math.max((start - current) / (start - end), 0), 1);
      setInternalProgress(p);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [externalProgress]);

  const p = externalProgress !== undefined ? externalProgress : internalProgress;
  const words = text.split(/\s+/).filter(Boolean);
  const revealedCount = Math.min(words.length, Math.ceil(Math.max(0, p) * words.length));
  const previousCount = useRef(revealedCount);

  useEffect(() => {
    if (revealedCount > previousCount.current) playKeyTick();
    previousCount.current = revealedCount;
  }, [revealedCount]);

  return (
    <h2 ref={containerRef} className={`${className} flex flex-wrap gap-x-3.5 gap-y-2 select-none`}>
      {words.map((word, i) => {
        const wordThreshold = i / words.length;
        const isActive = p > wordThreshold;
        return (
          <span
            key={i}
            className={`transition-colors duration-200 inline-block transform ${wordClassName?.(word, i) ?? ''} ${
              isActive ? activeClassName : inactiveClassName
            }`}
          >
            {word}
          </span>
        );
      })}
    </h2>
  );
};
