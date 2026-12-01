import React, { useMemo } from 'react';
import { ArrowRight, Dna, Sparkles } from 'lucide-react';
import { InspirationDnaProfile } from '../utils/inspirationDna';
import { ViewMode } from '../types/quote';

interface InspirationDnaViewProps {
  profile: InspirationDnaProfile;
  onNavigate: (view: ViewMode) => void;
}

export const InspirationDnaView: React.FC<InspirationDnaViewProps> = ({
  profile,
  onNavigate,
}) => {
  const radarGeometry = useMemo(() => {
    const cx = 160;
    const cy = 160;
    const maxR = 112;
    const count = profile.dimensions.length;

    const getPoint = (index: number, ratio: number) => {
      const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
      return {
        x: cx + Math.cos(angle) * maxR * ratio,
        y: cy + Math.sin(angle) * maxR * ratio,
      };
    };

    const rings = [0.25, 0.5, 0.75, 1].map((r) =>
      profile.dimensions
        .map((_, idx) => {
          const p = getPoint(idx, r);
          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        })
        .join(' ')
    );

    const axes = profile.dimensions.map((d, idx) => {
      const end = getPoint(idx, 1);
      const labelPos = getPoint(idx, 1.2);
      const valuePos = getPoint(idx, d.score / 100);
      return { dimension: d, end, labelPos, valuePos };
    });

    const dataPolygon = axes
      .map((a) => `${a.valuePos.x.toFixed(1)},${a.valuePos.y.toFixed(1)}`)
      .join(' ');

    return { cx, cy, rings, axes, dataPolygon };
  }, [profile.dimensions]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
          Your Inspiration DNA
        </h1>
        <p className="mx-auto max-w-2xl text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
          A living portrait computed directly from the quotes you save, journal
          moods you log, goals you pursue, and creative studios you explore.
        </p>
      </div>

      {/* Archetype Hero Summary */}
      <div className="rounded-3xl border border-[#e7dfd3] dark:border-[#2a2834] bg-gradient-to-br from-[#fffdf9] via-[#f5f0fd] to-[#fdf1ea] dark:from-[#1d1b26] dark:via-[#221e36] dark:to-[#291f28] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#efeafd] dark:bg-[#2a2444] px-2.5 py-1 text-xs font-semibold text-[#5b49be] dark:text-[#b9acff]">
            <Dna className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {profile.hasEnoughData
                ? 'Active Personality Profile'
                : 'Getting Started'}
            </span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
            {profile.archetypeTitle}
          </h2>
          <p className="text-sm leading-relaxed text-[#484650] dark:text-[#c7c3d1]">
            {profile.archetypeSummary}
          </p>
        </div>

        <div className="shrink-0 rounded-2xl border border-[#e5ddd2] dark:border-[#312d42] bg-[#fffdf9]/90 dark:bg-[#191822]/90 px-5 py-4 text-center">
          <p className="text-[11px] font-medium text-[#6c6876] dark:text-[#9c98a8]">
            Recorded Activity Signals
          </p>
          <p className="font-serif text-3xl font-semibold tabular-nums text-[#5b49be] dark:text-[#b9acff]">
            {profile.totalSignals}
          </p>
        </div>
      </div>

      {!profile.hasEnoughData && (
        <div className="rounded-2xl border border-[#e6dcf5] dark:border-[#3b335c] bg-[#faf7ff] dark:bg-[#211d33] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Sparkles
              className="h-5 w-5 shrink-0 text-[#5b49be] dark:text-[#b9acff] mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                Record 3+ activities to personalize your DNA signature
              </p>
              <p className="text-xs text-[#5a5861] dark:text-[#b5b2bf]">
                Save a favorite quote, write a journal entry, or swipe through a
                few cards—your radar chart updates live.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('swipe-discovery')}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] px-4 py-2 text-xs font-medium text-white cursor-pointer"
          >
            <span>Try Quote Swipe</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Interactive SVG Radar Chart */}
        <div className="lg:col-span-5 rounded-3xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-5 flex flex-col items-center">
          <svg
            viewBox="0 0 320 320"
            className="w-full max-w-[320px] h-auto select-none"
            role="img"
            aria-label="Inspiration DNA seven-dimension radar chart"
          >
            {/* Concentric Rings */}
            {radarGeometry.rings.map((pts, idx) => (
              <polygon
                key={idx}
                points={pts}
                fill="none"
                stroke="currentColor"
                className="text-[#e3dacd] dark:text-[#2e2b3a]"
                strokeWidth={1}
              />
            ))}

            {/* Axes */}
            {radarGeometry.axes.map((a) => (
              <line
                key={a.dimension.key}
                x1={radarGeometry.cx}
                y1={radarGeometry.cy}
                x2={a.end.x}
                y2={a.end.y}
                stroke="currentColor"
                className="text-[#e3dacd] dark:text-[#2e2b3a]"
                strokeWidth={1}
              />
            ))}

            {/* Filled DNA Polygon */}
            <polygon
              points={radarGeometry.dataPolygon}
              fill="rgba(109, 91, 208, 0.24)"
              stroke="#6d5bd0"
              strokeWidth={2.2}
            />

            {/* Vertices & Labels */}
            {radarGeometry.axes.map((a) => (
              <g key={`pt-${a.dimension.key}`}>
                <circle
                  cx={a.valuePos.x}
                  cy={a.valuePos.y}
                  r={4.5}
                  fill={a.dimension.accentHex}
                  stroke="#fffdf9"
                  strokeWidth={1.5}
                />
                <text
                  x={a.labelPos.x}
                  y={a.labelPos.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="fill-[#3a3842] dark:fill-[#dcd8e4] text-[10px] font-semibold"
                >
                  {a.dimension.key}
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* Trait Breakdown Meters */}
        <div className="lg:col-span-7 space-y-3">
          {profile.dimensions.map((dim) => (
            <div
              key={dim.key}
              className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: dim.accentHex }}
                  />
                  <span className="font-serif text-base font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                    {dim.key}
                  </span>
                </div>
                <span className="text-sm font-semibold tabular-nums text-[#5b49be] dark:text-[#b9acff]">
                  {dim.score}%
                </span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-[#eee6da] dark:bg-[#2a2835]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${dim.score}%`,
                    backgroundColor: dim.accentHex,
                  }}
                />
              </div>

              <p className="text-xs text-[#6c6876] dark:text-[#9c98a8]">
                {dim.reason}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
