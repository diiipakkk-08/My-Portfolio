import React, { useEffect, useRef, useState } from 'react';

export interface BlueprintGridBgProps {
  /** Base line/crosshair color (defaults to crisp translucent white for dark/blue sections) */
  lineColor?: string;
  /** Crosshair (+) color */
  crosshairColor?: string;
  /** Grid cell size in px */
  cellSize?: number;
  /** Subtle radial spotlight color revealed beneath the cursor */
  spotlightColor?: string;
  /** Radius of the cursor spotlight in px */
  spotlightRadius?: number;
  /** Optional className for extra positioning or z-index tweaks */
  className?: string;
}

/**
 * Clean Technical Blueprint Grid + Crosshair background texture
 * with a subtle lighter-shade radial spotlight that follows the user's cursor.
 * Zero clutter — pure architectural grid lines, tiny "+" intersections, and smooth light follow.
 */
export const BlueprintGridBg: React.FC<BlueprintGridBgProps> = ({
  lineColor = 'rgba(255, 255, 255, 0.11)',
  crosshairColor = 'rgba(255, 255, 255, 0.34)',
  cellSize = 72,
  spotlightColor = 'rgba(130, 178, 255, 0.24)',
  spotlightRadius = 320,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const spotRef = useRef<HTMLDivElement | null>(null);
  const [hasFinePointer, setHasFinePointer] = useState(false);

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
      currX += (targetX - currX) * 0.16;
      currY += (targetY - currY) * 0.16;
      spot.style.background = `radial-gradient(${spotlightRadius}px circle at ${currX.toFixed(1)}px ${currY.toFixed(1)}px, ${spotlightColor}, transparent 70%)`;

      if (Math.abs(targetX - currX) > 0.4 || Math.abs(targetY - currY) > 0.4) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const inside = x >= -40 && x <= rect.width + 40 && y >= -40 && y <= rect.height + 40;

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
  }, [hasFinePointer, spotlightColor, spotlightRadius]);

  const encodedCross = encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${cellSize}" height="${cellSize}" viewBox="0 0 ${cellSize} ${cellSize}">
      <path d="M ${cellSize} 0 L 0 0 0 ${cellSize}" fill="none" stroke="${lineColor}" stroke-width="1"/>
      <path d="M 0 -5 L 0 5 M -5 0 L 5 0" fill="none" stroke="${crosshairColor}" stroke-width="1.2"/>
    </svg>`
  );

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {/* Subtle blueprint grid lines + "+" crosshairs */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url("data:image/svg+xml,${encodedCross}")`,
          backgroundSize: `${cellSize}px ${cellSize}px`,
          backgroundPosition: 'top left',
        }}
      />

      {/* Smooth lighter-shade spotlight glow following the cursor */}
      <div
        ref={spotRef}
        className="absolute inset-0 transition-opacity duration-300 ease-out"
        style={{ opacity: 0 }}
      />
    </div>
  );
};
