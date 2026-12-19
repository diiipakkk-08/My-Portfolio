import React, { useEffect, useRef, useState } from 'react';

export interface BlueprintGridBgProps {
  /** 'dark' for blue/navy/purple/black sections, 'light' for white/yellow/gray sections */
  variant?: 'dark' | 'light';
  /** Base line color (overrides variant default) */
  lineColor?: string;
  /** Crosshair (+) color (overrides variant default) */
  crosshairColor?: string;
  /** Grid cell size in px */
  cellSize?: number;
  /** Subtle radial spotlight color revealed beneath the cursor */
  spotlightColor?: string;
  /** Tight radius of the cursor spotlight in px */
  spotlightRadius?: number;
  /** Optional extra classes */
  className?: string;
}

const VARIANT_DEFAULTS = {
  dark: {
    lineColor: 'rgba(255, 255, 255, 0.11)',
    crosshairColor: 'rgba(255, 255, 255, 0.34)',
    spotlightColor: 'rgba(175, 212, 255, 0.38)',
  },
  light: {
    lineColor: 'rgba(11, 11, 12, 0.08)',
    crosshairColor: 'rgba(11, 11, 12, 0.24)',
    spotlightColor: 'rgba(0, 71, 255, 0.14)',
  },
};

/**
 * Clean Technical Blueprint Grid + Crosshair background texture
 * with a tight, brighter cursor-following spotlight glow.
 * Drop inside every section with `variant="dark"` or `variant="light"`.
 */
export const BlueprintGridBg: React.FC<BlueprintGridBgProps> = ({
  variant = 'dark',
  lineColor,
  crosshairColor,
  cellSize = 72,
  spotlightColor,
  spotlightRadius = 185,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const spotRef = useRef<HTMLDivElement | null>(null);
  const [hasFinePointer, setHasFinePointer] = useState(false);

  const palette = VARIANT_DEFAULTS[variant];
  const resolvedLine = lineColor ?? palette.lineColor;
  const resolvedCross = crosshairColor ?? palette.crosshairColor;
  const resolvedSpot = spotlightColor ?? palette.spotlightColor;

  useEffect(() => {
    const mqPointer = window.matchMedia('(pointer: fine)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    const update = () => {
      setHasFinePointer(mqPointer.matches && !mqReduced.matches);
    };
    update();

    mqPointer.addEventListener('change', update);
    mqReduced.addEventListener('change', update);
    return () => {
      mqPointer.removeEventListener('change', update);
      mqReduced.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    if (!hasFinePointer) return;
    const container = containerRef.current;
    const spot = spotRef.current;
    if (!container || !spot) return;

    let rafId = 0;
    let targetX = -999;
    let targetY = -999;
    let currX = -999;
    let currY = -999;
    let active = false;

    const tick = () => {
      currX += (targetX - currX) * 0.2;
      currY += (targetY - currY) * 0.2;
      spot.style.background = `radial-gradient(${spotlightRadius}px circle at ${currX.toFixed(1)}px ${currY.toFixed(1)}px, ${resolvedSpot}, transparent 68%)`;

      if (Math.abs(targetX - currX) > 0.35 || Math.abs(targetY - currY) > 0.35) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const inside = x >= -24 && x <= rect.width + 24 && y >= -24 && y <= rect.height + 24;

      if (!inside) {
        if (active) {
          active = false;
          spot.style.opacity = '0';
        }
        return;
      }

      if (!active) {
        active = true;
        currX = x;
        currY = y;
        spot.style.opacity = '1';
      }
      targetX = x;
      targetY = y;

      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onLeave = () => {
      active = false;
      spot.style.opacity = '0';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [hasFinePointer, resolvedSpot, spotlightRadius]);

  const encodedCross = encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${cellSize}" height="${cellSize}" viewBox="0 0 ${cellSize} ${cellSize}">
      <path d="M ${cellSize} 0 L 0 0 0 ${cellSize}" fill="none" stroke="${resolvedLine}" stroke-width="1"/>
      <path d="M 0 -5 L 0 5 M -5 0 L 5 0" fill="none" stroke="${resolvedCross}" stroke-width="1.25"/>
    </svg>`
  );

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {/* Consistent architectural grid lines + "+" crosshairs */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url("data:image/svg+xml,${encodedCross}")`,
          backgroundSize: `${cellSize}px ${cellSize}px`,
          backgroundPosition: 'top left',
        }}
      />

      {/* Tighter, brighter spotlight glow tracking the cursor */}
      <div
        ref={spotRef}
        className="absolute inset-0 transition-opacity duration-200 ease-out"
        style={{ opacity: 0 }}
      />
    </div>
  );
};
