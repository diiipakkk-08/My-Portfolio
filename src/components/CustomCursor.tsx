import React, { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], input, textarea, select, label';

export const CustomCursor: React.FC = () => {
  const circleRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    const update = () => setEnabled(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('has-custom-cursor');
      return;
    }

    const el = circleRef.current;
    if (!el) return;

    document.documentElement.classList.add('has-custom-cursor');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let currentScale = 1;
    let visible = false;
    let hovering = false;
    let pressing = false;

    const getTargetScale = () => (pressing ? 0.8 : hovering ? 1.85 : 1);

    const applyTransform = () => {
      el.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${currentScale.toFixed(3)})`;
      el.style.opacity = visible ? '1' : '0';
    };

    const tick = () => {
      const ease = reducedMotion ? 1 : 0.28;
      const targetScale = getTargetScale();
      currentX += (targetX - currentX) * ease;
      currentY += (targetY - currentY) * ease;
      currentScale += (targetScale - currentScale) * ease;
      applyTransform();

      if (
        Math.abs(targetX - currentX) > 0.2 ||
        Math.abs(targetY - currentY) > 0.2 ||
        Math.abs(targetScale - currentScale) > 0.005
      ) {
        rafId = requestAnimationFrame(tick);
      } else {
        currentX = targetX;
        currentY = targetY;
        currentScale = targetScale;
        applyTransform();
        rafId = 0;
      }
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      if (!visible) {
        visible = true;
        currentX = e.clientX;
        currentY = e.clientY;
      }
      targetX = e.clientX;
      targetY = e.clientY;
      const target = e.target as Element | null;
      hovering = Boolean(target?.closest(INTERACTIVE_SELECTOR));
      schedule();
    };

    const onDown = () => {
      pressing = true;
      schedule();
    };

    const onUp = () => {
      pressing = false;
      schedule();
    };

    const onLeave = () => {
      visible = false;
      applyTransform();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={circleRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[9999] h-5 w-5 rounded-full bg-white mix-blend-difference opacity-0"
      style={{
        transition: 'opacity 140ms ease, width 160ms ease, height 160ms ease',
        willChange: 'transform, opacity',
      }}
    />
  );
};
