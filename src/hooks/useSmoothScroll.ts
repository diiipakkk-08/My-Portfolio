import { useEffect } from 'react';

/**
 * Lightweight inertial smooth-scroll controller (Lenis-style feel, zero dependencies).
 * Gives wheel scrolling a slower, weighted, consistent glide in both forward and reverse
 * directions without hijacking touch scrolling or breaking keyboard/anchor navigation.
 */
export function useSmoothScroll(enabled = true) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if ('ontouchstart' in window && navigator.maxTouchPoints > 0) return;

    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let rafId: number | null = null;
    let isRunning = false;

    const getMaxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const clampTarget = (y: number) => Math.min(Math.max(y, 0), getMaxScroll());

    const tick = () => {
      const diff = targetY - currentY;
      // Smooth damped lerp: deliberate, unhurried sebg.ch pacing
      currentY += diff * 0.085;

      if (Math.abs(diff) < 0.35) {
        currentY = targetY;
        window.scrollTo(0, currentY);
        isRunning = false;
        rafId = null;
        return;
      }

      window.scrollTo(0, currentY);
      rafId = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (!isRunning) {
        isRunning = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onWheel = (e: WheelEvent) => {
      // Allow pinch-to-zoom and horizontal scroll untouched
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();

      // Normalize wheel delta (mice vs trackpads) and dampen speed slightly for deliberate reading
      const delta =
        e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
      const dampened = delta * 0.72;

      if (!isRunning) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
      targetY = clampTarget(targetY + dampened);
      start();
    };

    // Keep in sync when user drags scrollbar, presses PageDown/Home, or clicks navbar anchor links
    const onNativeScroll = () => {
      if (!isRunning) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key)) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
          isRunning = false;
        }
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onNativeScroll);
      window.removeEventListener('keydown', onKeyDown);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);
}
