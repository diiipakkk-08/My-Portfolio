import React, { useMemo, useState } from 'react';
import { BlueprintGridBg } from './BlueprintGridBg';

export interface JourneyNode {
  id: string;
  label: string;
  title: string;
  story: string;
  /** Value between 0 (lowest dip) and 100 (highest peak) */
  level: number;
}

const DEFAULT_JOURNEY: JourneyNode[] = [
  {
    id: 'sem-1',
    label: 'Sem 1',
    title: 'Sem 1 — Fresh start',
    story: 'Made close friends early and became Class Representative.',
    level: 34,
  },
  {
    id: 'sem-2',
    label: 'Sem 2',
    title: 'Sem 2 — Building momentum',
    story: 'Found my rhythm with web fundamentals and shipped early mini-projects.',
    level: 62,
  },
  {
    id: 'sem-3',
    label: 'Sem 3',
    title: 'Sem 3 — Rough patch',
    story: 'Skipped lectures and lost momentum for a while — learned what drains me.',
    level: 40,
  },
  {
    id: 'sem-4',
    label: 'Sem 4',
    title: 'Sem 4 — Reset & focus',
    story: 'Rebuilt habits, doubled down on full-stack engineering and clean UI craft.',
    level: 52,
  },
  {
    id: 'intern',
    label: 'Internship',
    title: 'Internship — Real-world shipping',
    story: 'Collaborated on production systems and moved way faster with real feedback.',
    level: 82,
  },
  {
    id: 'present',
    label: 'Present',
    title: 'Present — Engineering for impact',
    story: 'Shipping Kavach 2.0, Campus Marketplace, and LearnOpia while gearing up for placements.',
    level: 92,
  },
];

const DITHER_BG =
  'conic-gradient(#0b0b0c 25%, transparent 0 50%, #0b0b0c 0 75%, transparent 0) 0 0 / 4px 4px';

export interface JourneyGraphProps {
  nodes?: JourneyNode[];
  id?: string;
}

/**
 * Interactive "My Journey" stroke graph placed right below the All Work section.
 * - Upward strokes render in cobalt blue (#0047FF).
 * - Downward strokes render in muted coral (#E14D43).
 * - Hovering (desktop) or tapping (mobile) any segment/dot highlights it and reveals
 *   a warm-paper dithered-shadow speech bubble tooltip above the point.
 */
export const JourneyGraph: React.FC<JourneyGraphProps> = ({
  nodes = DEFAULT_JOURNEY,
  id = 'journey',
}) => {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  // Coordinate space for responsive SVG viewBox
  const W = 960;
  const H = 320;
  const PAD_X = 68;
  const PAD_TOP = 54;
  const PAD_BOTTOM = 48;
  const plotW = W - PAD_X * 2;
  const plotH = H - PAD_TOP - PAD_BOTTOM;

  const { points, segments } = useMemo(() => {
    const pts = nodes.map((node, i) => {
      const ratio = nodes.length > 1 ? i / (nodes.length - 1) : 0.5;
      const x = PAD_X + ratio * plotW;
      const y = PAD_TOP + (1 - node.level / 100) * plotH;
      return { ...node, x, y, index: i };
    });

    const segs = pts.slice(0, -1).map((p1, i) => {
      const p2 = pts[i + 1];
      const isUp = p2.level >= p1.level;
      const cx1 = p1.x + (p2.x - p1.x) * 0.48;
      const cy1 = p1.y;
      const cx2 = p1.x + (p2.x - p1.x) * 0.52;
      const cy2 = p2.y;
      const d = `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
      return {
        index: i,
        d,
        isUp,
        color: isUp ? '#0047FF' : '#E14D43',
        targetNodeIndex: i + 1,
        midX: (p1.x + p2.x) * 0.5,
        midY: (p1.y + p2.y) * 0.5,
      };
    });

    return { points: pts, segments: segs };
  }, [nodes, plotW, plotH]);

  const activePoint = points[activeIndex] ?? points[0];
  const prevPoint = activeIndex > 0 ? points[activeIndex - 1] : null;
  const isDip = prevPoint ? activePoint.level < prevPoint.level : false;
  const accentColor = isDip ? '#E14D43' : '#0047FF';

  // Keep tooltip safely inside left/right bounds
  const tooltipPctX = Math.min(Math.max((activePoint.x / W) * 100, 16), 84);
  const tooltipPctY = Math.max((activePoint.y / H) * 100, 18);

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="relative w-full overflow-hidden bg-[#f6f6f2] text-[#0b0b0c] border-t border-black/10 py-20 md:py-28 px-5 sm:px-8 md:px-16"
    >
      {/* Subtle matching dark-ink blueprint grid + crosshairs + soft light cursor glow */}
      <BlueprintGridBg
        lineColor="rgba(11, 11, 12, 0.06)"
        crosshairColor="rgba(11, 11, 12, 0.22)"
        spotlightColor="rgba(0, 71, 255, 0.08)"
        spotlightRadius={300}
        cellSize={72}
      />

      <div className="relative z-10 w-full max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 md:mb-14">
          <div>
            <h2
              id={`${id}-heading`}
              className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-none"
            >
              My Journey
            </h2>
            <p className="mt-3 text-sm sm:text-base text-black/60 font-medium">
              Hover or tap any climb or dip to read the story behind it.
            </p>
          </div>
          <div className="inline-flex items-center gap-4 text-xs font-mono uppercase tracking-wider text-black/65">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#0047FF]" />
              Highs
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#E14D43]" />
              Dips
            </span>
          </div>
        </div>

        {/* Graph container */}
        <div className="relative rounded-3xl border border-black/10 bg-white/75 backdrop-blur-sm px-3 pt-28 pb-6 sm:px-6 sm:pt-28 sm:pb-8 shadow-[0_18px_50px_rgba(11,11,12,0.06)]">
          {/* Active warm-paper dithered-shadow speech bubble tooltip */}
          <div
            className="pointer-events-none absolute z-20 transition-all duration-300 ease-out"
            style={{
              left: `${tooltipPctX}%`,
              top: `calc(${tooltipPctY}% + 22px)`,
              transform: 'translate(-50%, -100%)',
              width: 'min(290px, 84%)',
            }}
            aria-live="polite"
          >
            <div className="relative isolate">
              <div
                aria-hidden="true"
                style={{ background: DITHER_BG, transform: 'translate(5px, 5px)' }}
                className="absolute inset-0 -z-20 rounded-2xl"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 rounded-2xl bg-[#fbfbf8] border border-black/10"
              />
              <div className="px-4 py-3 text-left">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: accentColor }}
                  />
                  <span className="text-xs sm:text-sm font-bold text-[#0b0b0c] tracking-tight">
                    {activePoint.title}
                  </span>
                </div>
                <p className="mt-1 text-xs sm:text-[13px] leading-snug text-black/70">
                  {activePoint.story}
                </p>
              </div>
              {/* Tail pointing straight down toward the node */}
              <span
                aria-hidden="true"
                style={{
                  left: '50%',
                  top: 'calc(100% - 1px)',
                  width: '18px',
                  height: '11px',
                  backgroundColor: '#fbfbf8',
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  transform: 'translateX(-50%)',
                }}
                className="absolute -z-10"
              />
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="w-full min-w-[540px] h-auto select-none"
              role="img"
              aria-label="Interactive timeline graph showing highs and dips across college semesters and work"
            >
              {/* Subtle vertical guide dashes */}
              {points.map((pt) => (
                <line
                  key={`guide-${pt.id}`}
                  x1={pt.x}
                  y1={PAD_TOP - 8}
                  x2={pt.x}
                  y2={H - PAD_BOTTOM + 6}
                  stroke="rgba(11,11,12,0.10)"
                  strokeWidth={1}
                  strokeDasharray="4 5"
                />
              ))}

              {/* Baseline */}
              <line
                x1={PAD_X - 18}
                y1={H - PAD_BOTTOM + 6}
                x2={W - PAD_X + 18}
                y2={H - PAD_BOTTOM + 6}
                stroke="rgba(11,11,12,0.22)"
                strokeWidth={1.25}
              />

              {/* Curve segments — highlight on hover/focus */}
              {segments.map((seg) => {
                const isHighlighted =
                  activeIndex === seg.targetNodeIndex || activeIndex === seg.index;
                return (
                  <g key={`seg-${seg.index}`}>
                    {/* Soft glow stroke when highlighted */}
                    <path
                      d={seg.d}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={isHighlighted ? 14 : 0}
                      strokeLinecap="round"
                      strokeOpacity={0.18}
                      style={{ transition: 'stroke-width 0.25s ease' }}
                    />
                    {/* Visible crisp marker curve */}
                    <path
                      d={seg.d}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={isHighlighted ? 5.5 : 3.5}
                      strokeLinecap="round"
                      strokeOpacity={isHighlighted ? 1 : 0.72}
                      style={{ transition: 'stroke-width 0.25s ease, stroke-opacity 0.25s ease' }}
                    />
                    {/* Wide invisible hit target for easy hover/tap */}
                    <path
                      d={seg.d}
                      fill="none"
                      stroke="transparent"
                      strokeWidth={30}
                      className="cursor-pointer"
                      onMouseEnter={() => setActiveIndex(seg.targetNodeIndex)}
                      onClick={() => setActiveIndex(seg.targetNodeIndex)}
                    />
                  </g>
                );
              })}

              {/* Interactive milestone dots + x-axis labels */}
              {points.map((pt, i) => {
                const isActive = i === activeIndex;
                const prev = i > 0 ? points[i - 1] : null;
                const dotColor = prev && pt.level < prev.level ? '#E14D43' : '#0047FF';
                return (
                  <g
                    key={`pt-${pt.id}`}
                    className="cursor-pointer focus:outline-none"
                    tabIndex={0}
                    role="button"
                    aria-label={`${pt.title}: ${pt.story}`}
                    onMouseEnter={() => setActiveIndex(i)}
                    onFocus={() => setActiveIndex(i)}
                    onClick={() => setActiveIndex(i)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveIndex(i);
                      }
                    }}
                  >
                    {/* Invisible tap target */}
                    <circle cx={pt.x} cy={pt.y} r={22} fill="transparent" />
                    {/* Outer halo when active */}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 13 : 0}
                      fill={dotColor}
                      fillOpacity={0.18}
                      style={{ transition: 'r 0.2s ease' }}
                    />
                    {/* Crisp dot */}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 7.5 : 5.5}
                      fill={dotColor}
                      stroke="#ffffff"
                      strokeWidth={2.5}
                      style={{ transition: 'r 0.2s ease' }}
                    />
                    {/* X-axis label */}
                    <text
                      x={pt.x}
                      y={H - 16}
                      textAnchor="middle"
                      fill={isActive ? '#0b0b0c' : 'rgba(11,11,12,0.58)'}
                      fontSize="13"
                      fontWeight={isActive ? '700' : '500'}
                      fontFamily="ui-sans-serif, system-ui, sans-serif"
                    >
                      {pt.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
};
