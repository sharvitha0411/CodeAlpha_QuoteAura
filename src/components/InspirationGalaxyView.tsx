import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Sparkles, Star } from 'lucide-react';
import {
  AchievementProgressSnapshot,
  ViewMode,
} from '../types/quote';

interface CelestialNode {
  id: string;
  label: string;
  kind: 'planet' | 'star' | 'nebula';
  x: number;
  y: number;
  baseRadius: number;
  color: string;
  glowColor: string;
  current: number;
  target: number;
  unit: string;
  story: string;
  targetView: ViewMode;
}

interface InspirationGalaxyViewProps {
  snapshot: AchievementProgressSnapshot;
  goalsCount: number;
  goalsCompletedCount: number;
  capsulesCount: number;
  journeyCompletedDays: number;
  puzzleGamesPlayed: number;
  unlockedAchievementsCount: number;
  totalAchievementsCount: number;
  onNavigate: (view: ViewMode) => void;
}

const CONSTELLATION_LINKS: Array<[string, string]> = [
  ['curation', 'discovery'],
  ['discovery', 'consistency'],
  ['consistency', 'challenges'],
  ['discovery', 'reflection'],
  ['reflection', 'capsules'],
  ['reflection', 'goals'],
  ['goals', 'journey'],
  ['curation', 'creativity'],
  ['creativity', 'puzzle'],
  ['journey', 'achievements'],
];

const BACKGROUND_STARS = Array.from({ length: 46 }, (_, i) => {
  const px = ((i * 73 + 19) % 96) + 2;
  const py = ((i * 47 + 13) % 92) + 4;
  const r = i % 5 === 0 ? 1.8 : i % 3 === 0 ? 1.3 : 0.85;
  return { id: i, x: px, y: py, r, delay: (i % 7) * 0.45 };
});

export const InspirationGalaxyView: React.FC<InspirationGalaxyViewProps> = ({
  snapshot,
  goalsCount,
  goalsCompletedCount,
  capsulesCount,
  journeyCompletedDays,
  puzzleGamesPlayed,
  unlockedAchievementsCount,
  totalAchievementsCount,
  onNavigate,
}) => {
  const prefersReducedMotion = useReducedMotion();

  const nodes: CelestialNode[] = useMemo(
    () => [
      {
        id: 'discovery',
        label: 'Beacon of Discovery',
        kind: 'planet',
        x: 50,
        y: 44,
        baseRadius: 24,
        color: '#a798f5',
        glowColor: 'rgba(167, 152, 245, 0.5)',
        current: snapshot.quotesViewedCount,
        target: 25,
        unit: 'quotes explored',
        story: 'Your central star grows brighter every time you open and read a reflection.',
        targetView: 'discover',
      },
      {
        id: 'curation',
        label: 'Collector’s Nebula',
        kind: 'planet',
        x: 24,
        y: 30,
        baseRadius: 19,
        color: '#f4a98e',
        glowColor: 'rgba(244, 169, 142, 0.48)',
        current: snapshot.favoritesCount,
        target: 15,
        unit: 'favorites saved',
        story: 'Each quote you bookmark adds warmth to this amber orbital planet.',
        targetView: 'favorites',
      },
      {
        id: 'consistency',
        label: 'Flame Meridian',
        kind: 'star',
        x: 74,
        y: 26,
        baseRadius: 17,
        color: '#f7ca74',
        glowColor: 'rgba(247, 202, 116, 0.5)',
        current: snapshot.bestStreak,
        target: 7,
        unit: 'best day streak',
        story: 'Consecutive days of inspiration forge an unbroken golden arc across your sky.',
        targetView: 'streak',
      },
      {
        id: 'reflection',
        label: 'Journal Moon',
        kind: 'planet',
        x: 34,
        y: 68,
        baseRadius: 18,
        color: '#88c9e8',
        glowColor: 'rgba(136, 201, 232, 0.46)',
        current: snapshot.journalCount,
        target: 10,
        unit: 'journal entries',
        story: 'Quiet personal writing turns passing quotes into lasting inner clarity.',
        targetView: 'journal',
      },
      {
        id: 'challenges',
        label: 'Action Nova',
        kind: 'star',
        x: 80,
        y: 56,
        baseRadius: 15,
        color: '#7cd4a6',
        glowColor: 'rgba(124, 212, 166, 0.45)',
        current: snapshot.challengesCompletedCount,
        target: 10,
        unit: 'daily challenges',
        story: 'Completed daily challenges ignite bright emerald bursts in your outer ring.',
        targetView: 'daily-challenge',
      },
      {
        id: 'goals',
        label: 'Summit Orbit',
        kind: 'planet',
        x: 56,
        y: 78,
        baseRadius: 18,
        color: '#e698b8',
        glowColor: 'rgba(230, 152, 184, 0.48)',
        current: goalsCompletedCount > 0 ? goalsCompletedCount : goalsCount,
        target: Math.max(goalsCount, 3),
        unit:
          goalsCompletedCount > 0
            ? 'goals completed'
            : 'active goals started',
        story: 'Goals linked to favorite quotes chart clear constellations toward who you want to be.',
        targetView: 'goals',
      },
      {
        id: 'journey',
        label: '30-Day Horizon',
        kind: 'nebula',
        x: 78,
        y: 80,
        baseRadius: 17,
        color: '#c9a6ff',
        glowColor: 'rgba(201, 166, 255, 0.45)',
        current: journeyCompletedDays,
        target: 30,
        unit: 'journey days completed',
        story: 'A 30-day trail illuminating one mindful reflection and habit per day.',
        targetView: 'journey-30',
      },
      {
        id: 'capsules',
        label: 'Future Capsule Comet',
        kind: 'star',
        x: 16,
        y: 74,
        baseRadius: 14,
        color: '#b7c7ff',
        glowColor: 'rgba(183, 199, 255, 0.45)',
        current: capsulesCount,
        target: 3,
        unit: 'time capsules sealed',
        story: 'Letters sealed for your future self drift patiently along this outer arc.',
        targetView: 'capsules',
      },
      {
        id: 'creativity',
        label: 'Studio Prism',
        kind: 'star',
        x: 19,
        y: 50,
        baseRadius: 15,
        color: '#f2b8d8',
        glowColor: 'rgba(242, 184, 216, 0.45)',
        current: snapshot.postersCreatedCount,
        target: 3,
        unit: 'posters created',
        story: 'Visual quote posters and color emotions brighten your creative quadrant.',
        targetView: 'poster-studio',
      },
      {
        id: 'puzzle',
        label: 'Mindplay Asterism',
        kind: 'star',
        x: 44,
        y: 18,
        baseRadius: 14,
        color: '#8ee0d4',
        glowColor: 'rgba(142, 224, 212, 0.45)',
        current: puzzleGamesPlayed,
        target: 5,
        unit: 'puzzle rounds played',
        story: 'Word puzzles and author trivia anchor memorable quotes in cosmic memory.',
        targetView: 'puzzle',
      },
      {
        id: 'achievements',
        label: 'Crown Cluster',
        kind: 'nebula',
        x: 64,
        y: 50,
        baseRadius: 16,
        color: '#fde08d',
        glowColor: 'rgba(253, 224, 141, 0.5)',
        current: unlockedAchievementsCount,
        target: totalAchievementsCount,
        unit: 'achievements unlocked',
        story: 'Your overall achievement constellations shining across the QuoteAura sky.',
        targetView: 'achievements',
      },
    ],
    [
      snapshot,
      goalsCount,
      goalsCompletedCount,
      capsulesCount,
      journeyCompletedDays,
      puzzleGamesPlayed,
      unlockedAchievementsCount,
      totalAchievementsCount,
    ]
  );

  const [selectedId, setSelectedId] = useState<string>('discovery');

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedId) ?? nodes[0],
    [nodes, selectedId]
  );

  const galaxyExpansion = useMemo(() => {
    const sum = nodes.reduce(
      (acc, node) => acc + Math.min(1, node.current / Math.max(1, node.target)),
      0
    );
    return Math.round((sum / nodes.length) * 100);
  }, [nodes]);

  const stageLabel =
    galaxyExpansion >= 80
      ? 'Radiant Cosmos'
      : galaxyExpansion >= 50
        ? 'Expanding Constellation'
        : galaxyExpansion >= 25
          ? 'Awakening Nebula'
          : 'First Starlight';

  const nodeMap = useMemo(() => {
    const map = new Map<string, CelestialNode>();
    nodes.forEach((n) => map.set(n.id, n));
    return map;
  }, [nodes]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
          Inspiration Galaxy
        </h1>
        <p className="mx-auto max-w-2xl text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
          Every favorite quote, journal note, streak, and completed milestone
          illuminates a celestial body in your personal cosmos. Click any star or
          planet to inspect your progress.
        </p>
      </div>

      {/* Galaxy Evolution Progress Header */}
      <div className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#5b49be] dark:text-[#b9acff]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Galaxy Stage: {stageLabel}</span>
          </div>
          <p className="text-xs text-[#6c6876] dark:text-[#9c98a8]">
            Your constellation expands automatically as you explore QuoteAura.
          </p>
        </div>

        <div className="sm:w-64 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium text-[#1f2024] dark:text-[#f6f4f0]">
            <span>Cosmos Illumination</span>
            <span className="tabular-nums font-semibold text-[#5b49be] dark:text-[#b9acff]">
              {galaxyExpansion}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#eee6da] dark:bg-[#2a2835]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#6d5bd0] via-[#a798f5] to-[#f4a98e] transition-all duration-500"
              style={{ width: `${galaxyExpansion}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Interactive Cosmic Sky Canvas */}
        <div className="lg:col-span-8 relative overflow-hidden rounded-3xl border border-[#2d2747] bg-[#12101f] shadow-xl aspect-[4/3] sm:aspect-[16/11]">
          {/* Subtle Nebula Glows */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -left-16 h-72 w-72 rounded-full bg-[#6d5bd0]/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -right-12 h-80 w-80 rounded-full bg-[#f4a98e]/18 blur-3xl"
          />

          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="xMidYMid meet"
            className="relative z-10 h-full w-full select-none"
            role="img"
            aria-label="Interactive Inspiration Galaxy constellation map"
          >
            <defs>
              <radialGradient id="galaxyCore" cx="50%" cy="46%" r="50%">
                <stop offset="0%" stopColor="rgba(167, 152, 245, 0.22)" />
                <stop offset="60%" stopColor="rgba(109, 91, 208, 0.06)" />
                <stop offset="100%" stopColor="rgba(18, 16, 31, 0)" />
              </radialGradient>
            </defs>

            <rect width="100" height="100" fill="url(#galaxyCore)" />

            {/* Twinkling Background Stars */}
            {BACKGROUND_STARS.map((star) => (
              <motion.circle
                key={star.id}
                cx={star.x}
                cy={star.y}
                r={star.r * 0.25}
                fill="#f6f1ff"
                initial={{ opacity: 0.25 }}
                animate={
                  prefersReducedMotion
                    ? { opacity: 0.45 }
                    : { opacity: [0.2, 0.78, 0.2] }
                }
                transition={{
                  duration: 3.2 + (star.id % 4),
                  repeat: Infinity,
                  delay: star.delay,
                }}
              />
            ))}

            {/* Constellation Lines */}
            {CONSTELLATION_LINKS.map(([fromId, toId]) => {
              const a = nodeMap.get(fromId);
              const b = nodeMap.get(toId);
              if (!a || !b) return null;
              const active = a.current > 0 && b.current > 0;
              const highlighted = selectedId === fromId || selectedId === toId;
              return (
                <line
                  key={`${fromId}-${toId}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={
                    highlighted
                      ? 'rgba(244, 169, 142, 0.68)'
                      : active
                        ? 'rgba(185, 172, 255, 0.36)'
                        : 'rgba(185, 172, 255, 0.14)'
                  }
                  strokeWidth={highlighted ? 0.45 : 0.25}
                  strokeDasharray={active ? undefined : '1 1.2'}
                />
              );
            })}

            {/* Interactive Celestial Nodes */}
            {nodes.map((node) => {
              const ratio = Math.min(1, node.current / Math.max(1, node.target));
              const isSelected = node.id === selectedId;
              const radius =
                (node.baseRadius / 8) * (0.85 + ratio * 0.45);
              const unlocked = node.current > 0;

              return (
                <g
                  key={node.id}
                  onClick={() => setSelectedId(node.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(node.id);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`${node.label}: ${node.current} of ${node.target} ${node.unit}`}
                  className="cursor-pointer focus:outline-none"
                >
                  {/* Soft Outer Glow */}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={radius * (isSelected ? 2.4 : 1.9)}
                    fill={node.glowColor}
                    opacity={unlocked ? (isSelected ? 0.55 : 0.32) : 0.12}
                  />

                  {/* Orbital Ring for Planets */}
                  {node.kind === 'planet' && (
                    <ellipse
                      cx={node.x}
                      cy={node.y}
                      rx={radius * 1.6}
                      ry={radius * 0.52}
                      fill="none"
                      stroke={node.color}
                      strokeWidth={0.28}
                      opacity={unlocked ? 0.55 : 0.22}
                      transform={`rotate(-18 ${node.x} ${node.y})`}
                    />
                  )}

                  {/* Selected Halo */}
                  {isSelected && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={radius * 1.45}
                      fill="none"
                      stroke="#fff7ea"
                      strokeWidth={0.35}
                      strokeDasharray="1 0.8"
                    />
                  )}

                  {/* Core Body */}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={radius}
                    fill={node.color}
                    opacity={unlocked ? 0.96 : 0.38}
                  />

                  {/* Compact Label */}
                  <text
                    x={node.x}
                    y={node.y + radius + 3.6}
                    textAnchor="middle"
                    fill={isSelected ? '#ffffff' : 'rgba(237, 232, 250, 0.84)'}
                    fontSize={isSelected ? '2.5' : '2.15'}
                    fontWeight={isSelected ? '600' : '500'}
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="pointer-events-none absolute bottom-3 left-4 z-10 text-[11px] text-[#cfc8e8]/80">
            Click any star or planet to inspect milestone
          </div>
        </div>

        {/* Selected Celestial Body Detail Card */}
        <div className="lg:col-span-4 rounded-3xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm"
                style={{ backgroundColor: selectedNode.color }}
              >
                <Star className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="rounded-lg bg-[#f4eee5] dark:bg-[#262430] px-2.5 py-1 text-[11px] font-medium capitalize text-[#5a5861] dark:text-[#b5b2bf]">
                {selectedNode.kind}
              </span>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-serif text-2xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                {selectedNode.label}
              </h2>
              <p className="text-sm leading-relaxed text-[#5a5861] dark:text-[#b5b2bf]">
                {selectedNode.story}
              </p>
            </div>

            <div className="rounded-2xl border border-[#ece4d8] dark:border-[#2c2a36] bg-[#faf6f0] dark:bg-[#22202b] p-4 space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-medium text-[#6c6876] dark:text-[#9c98a8]">
                  Current Activity
                </span>
                <span className="text-sm font-semibold tabular-nums text-[#1f2024] dark:text-[#f6f4f0]">
                  {selectedNode.current} / {selectedNode.target}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#e6ddd0] dark:bg-[#312f3d]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round(
                        (selectedNode.current / Math.max(1, selectedNode.target)) *
                          100
                      )
                    )}%`,
                    backgroundColor: selectedNode.color,
                  }}
                />
              </div>
              <p className="text-xs text-[#6c6876] dark:text-[#9c98a8]">
                {selectedNode.current} {selectedNode.unit}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => onNavigate(selectedNode.targetView)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] px-4 py-2.5 text-sm font-medium text-white transition-colors cursor-pointer"
            >
              <span>Grow This Star</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {nodes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setSelectedId(n.id)}
                  className={`rounded-lg px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    n.id === selectedId
                      ? 'bg-[#efeafd] text-[#4e3db2] dark:bg-[#2a2444] dark:text-[#cfc5ff]'
                      : 'text-[#6c6876] hover:bg-[#f4eee5] dark:text-[#9c98a8] dark:hover:bg-[#262430]'
                  }`}
                >
                  {n.label.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
