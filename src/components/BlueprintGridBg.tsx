import React from 'react';

export interface BlueprintGridBgProps {
  /** 'dark' for blue/navy/purple/black sections, 'light' for white/yellow/gray sections */
  variant?: 'dark' | 'light';
  /** Base line color (overrides variant default) */
  lineColor?: string;
  /** Crosshair (+) color (overrides variant default) */
  crosshairColor?: string;
  /** Grid cell size in px */
  cellSize?: number;
  /** Optional legacy prop (spotlight glow removed) */
  spotlightColor?: string;
  /** Optional legacy prop (spotlight glow removed) */
  spotlightRadius?: number;
  /** Optional extra classes */
  className?: string;
}

const VARIANT_DEFAULTS = {
  dark: {
    lineColor: 'rgba(255, 255, 255, 0.11)',
    crosshairColor: 'rgba(255, 255, 255, 0.34)',
  },
  light: {
    lineColor: 'rgba(11, 11, 12, 0.08)',
    crosshairColor: 'rgba(11, 11, 12, 0.24)',
  },
};

/**
 * Clean static Technical Blueprint Grid + Crosshair background texture.
 * Drop inside every section with `variant="dark"` or `variant="light"`.
 */
export const BlueprintGridBg: React.FC<BlueprintGridBgProps> = ({
  variant = 'dark',
  lineColor,
  crosshairColor,
  cellSize = 72,
  className = '',
}) => {
  const palette = VARIANT_DEFAULTS[variant];
  const resolvedLine = lineColor ?? palette.lineColor;
  const resolvedCross = crosshairColor ?? palette.crosshairColor;

  const encodedCross = encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${cellSize}" height="${cellSize}" viewBox="0 0 ${cellSize} ${cellSize}">
      <path d="M ${cellSize} 0 L 0 0 0 ${cellSize}" fill="none" stroke="${resolvedLine}" stroke-width="1"/>
      <path d="M 0 -5 L 0 5 M -5 0 L 5 0" fill="none" stroke="${resolvedCross}" stroke-width="1.25"/>
    </svg>`
  );

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url("data:image/svg+xml,${encodedCross}")`,
          backgroundSize: `${cellSize}px ${cellSize}px`,
          backgroundPosition: 'top left',
        }}
      />
    </div>
  );
};
