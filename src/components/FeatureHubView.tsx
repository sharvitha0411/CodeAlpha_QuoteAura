import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Compass,
  Dna,
  EyeOff,
  Flame,
  Gem,
  Gift,
  Globe,
  Headphones,
  History,
  Layers,
  Lock,
  Palette,
  Search,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { ViewMode } from '../types/quote';

interface HubFeatureCard {
  id: ViewMode;
  title: string;
  tagline: string;
  group: 'Experiences' | 'Reflection' | 'Growth' | 'Creativity';
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
  washClass: string;
}

const HUB_FEATURES: HubFeatureCard[] = [
  {
    id: 'galaxy',
    title: 'Inspiration Galaxy',
    tagline:
      'Explore an evolving constellation of stars and planets mapped to your real QuoteAura milestones.',
    group: 'Experiences',
    icon: Sparkles,
    accentClass: 'bg-[#f1ebfd] text-[#5c3eb4] dark:bg-[#2c2447] dark:text-[#c4b5fd]',
    washClass: 'from-[#efe7fb]/75 via-transparent to-transparent dark:from-[#30264c]/35',
  },
  {
    id: 'fortune-box',
    title: 'Quote Fortune Box',
    tagline:
      'Open an animated fortune vessel for a surprise quote, reflection question, and tiny daily action.',
    group: 'Experiences',
    icon: Gift,
    accentClass: 'bg-[#fceee9] text-[#be594c] dark:bg-[#3a2320] dark:text-[#f2a89c]',
    washClass: 'from-[#fbeae4]/75 via-transparent to-transparent dark:from-[#3d2321]/30',
  },
  {
    id: 'swipe-discovery',
    title: 'Quote Swipe Discovery',
    tagline:
      'Tactile card stack—swipe right to save to favorites, left to skip, or undo your last move.',
    group: 'Experiences',
    icon: Layers,
    accentClass: 'bg-[#e9f5ef] text-[#2b7a52] dark:bg-[#1e3328] dark:text-[#7ad1a3]',
    washClass: 'from-[#e7f4ed]/70 via-transparent to-transparent dark:from-[#1f3429]/30',
  },
  {
    id: 'choose-story',
    title: 'Choose Your Story',
    tagline:
      'Navigate everyday crossroads in branching scenarios paired with grounded quotes and action steps.',
    group: 'Experiences',
    icon: Compass,
    accentClass: 'bg-[#edf2fc] text-[#3a62a8] dark:bg-[#1f293b] dark:text-[#98bcf5]',
    washClass: 'from-[#ebf1fc]/75 via-transparent to-transparent dark:from-[#212c42]/30',
  },
  {
    id: 'blind-reveal',
    title: 'Blind Quote Reveal',
    tagline:
      'Pick what your mind needs today and lift the veil on a tailored quote when you feel ready.',
    group: 'Experiences',
    icon: EyeOff,
    accentClass: 'bg-[#f5edfb] text-[#7748b8] dark:bg-[#2f2340] dark:text-[#d0b4f8]',
    washClass: 'from-[#f4ebfa]/75 via-transparent to-transparent dark:from-[#322447]/30',
  },
  {
    id: 'cultures',
    title: 'Quotes Across Cultures',
    tagline:
      'Read proverbs & poetry in Tamil, Hindi, Japanese, French, Spanish, Arabic, Greek, and English.',
    group: 'Experiences',
    icon: Globe,
    accentClass: 'bg-[#fcf3e2] text-[#a36b22] dark:bg-[#342a18] dark:text-[#edc478]',
    washClass: 'from-[#fbf1de]/75 via-transparent to-transparent dark:from-[#382d1a]/30',
  },
  {
    id: 'soundscape',
    title: 'Inspiration Soundscape',
    tagline:
      'Synthesized rain, forest breeze, ocean tide, night pad, and calm keys paired with gentle quotes.',
    group: 'Reflection',
    icon: Headphones,
    accentClass: 'bg-[#e8f4f6] text-[#2a6e7a] dark:bg-[#1b3136] dark:text-[#7ecdda]',
    washClass: 'from-[#e7f3f5]/75 via-transparent to-transparent dark:from-[#1d3338]/30',
  },
  {
    id: 'then-vs-now',
    title: 'Then vs. Now Reflection',
    tagline:
      'Revisit past journal entries side-by-side with how your perspective and mood feel today.',
    group: 'Reflection',
    icon: History,
    accentClass: 'bg-[#f1ebfd] text-[#5c3eb4] dark:bg-[#2c2447] dark:text-[#c4b5fd]',
    washClass: 'from-[#efe7fb]/75 via-transparent to-transparent dark:from-[#30264c]/35',
  },
  {
    id: 'inspiration-dna',
    title: 'Your Inspiration DNA',
    tagline:
      'Interactive radar profile across Courage, Curiosity, Resilience, Peace, Ambition, Creativity & Compassion.',
    group: 'Reflection',
    icon: Dna,
    accentClass: 'bg-[#fbecef] text-[#b44566] dark:bg-[#381e28] dark:text-[#f2a0b8]',
    washClass: 'from-[#fae9ed]/75 via-transparent to-transparent dark:from-[#3d202b]/30',
  },
  {
    id: 'time-travel',
    title: 'Time Travel Quotes',
    tagline:
      'Step through your recorded history, journal entries, mood logs, and capsules across past dates.',
    group: 'Reflection',
    icon: Clock,
    accentClass: 'bg-[#edf2fc] text-[#3a62a8] dark:bg-[#1f293b] dark:text-[#98bcf5]',
    washClass: 'from-[#ebf1fc]/75 via-transparent to-transparent dark:from-[#212c42]/30',
  },
  {
    id: 'journey-30',
    title: '30-Day Inspiration Journey',
    tagline:
      'Follow a structured 30-day path of daily quotes, reflective prompts, notes, and small habits.',
    group: 'Growth',
    icon: Flame,
    accentClass: 'bg-[#fceee9] text-[#be594c] dark:bg-[#3a2320] dark:text-[#f2a89c]',
    washClass: 'from-[#fbeae4]/75 via-transparent to-transparent dark:from-[#3d2321]/30',
  },
  {
    id: 'collectibles',
    title: 'Quote Collectibles',
    tagline:
      'Unlock Common, Rare, Epic, and Legendary keepsakes naturally through your QuoteAura activity.',
    group: 'Growth',
    icon: Gem,
    accentClass: 'bg-[#fcf3e2] text-[#a36b22] dark:bg-[#342a18] dark:text-[#edc478]',
    washClass: 'from-[#fbf1de]/75 via-transparent to-transparent dark:from-[#382d1a]/30',
  },
  {
    id: 'color-emotion',
    title: 'Quote Color Emotion',
    tagline:
      'Turn any quote and emotion into generative abstract SVG/Canvas artwork you can save or download.',
    group: 'Creativity',
    icon: Palette,
    accentClass: 'bg-[#f5edfb] text-[#7748b8] dark:bg-[#2f2340] dark:text-[#d0b4f8]',
    washClass: 'from-[#f4ebfa]/75 via-transparent to-transparent dark:from-[#322447]/30',
  },
  {
    id: 'secret-message',
    title: 'Secret Quote Message',
    tagline:
      'Seal a quote and personal note into a shareable URL link, QR code, and keepsake PNG card.',
    group: 'Creativity',
    icon: Lock,
    accentClass: 'bg-[#fbecef] text-[#b44566] dark:bg-[#381e28] dark:text-[#f2a0b8]',
    washClass: 'from-[#fae9ed]/75 via-transparent to-transparent dark:from-[#3d202b]/30',
  },
  {
    id: 'quote-remix',
    title: 'Quote Remix Studio',
    tagline:
      'Mix and reorder poetic phrase blocks with your own words to craft and export an original quote.',
    group: 'Creativity',
    icon: Wand2,
    accentClass: 'bg-[#e9f5ef] text-[#2b7a52] dark:bg-[#1e3328] dark:text-[#7ad1a3]',
    washClass: 'from-[#e7f4ed]/70 via-transparent to-transparent dark:from-[#1f3429]/30',
  },
];

interface FeatureHubViewProps {
  onNavigate: (view: ViewMode) => void;
}

export const FeatureHubView: React.FC<FeatureHubViewProps> = ({
  onNavigate,
}) => {
  const [groupFilter, setGroupFilter] = useState<
    'All' | 'Experiences' | 'Reflection' | 'Growth' | 'Creativity'
  >('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HUB_FEATURES.filter((item) => {
      if (groupFilter !== 'All' && item.group !== groupFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
      );
    });
  }, [groupFilter, query]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-2.5 text-center">
        <div className="flex items-center justify-center gap-2.5 text-[#8a6cd8] dark:text-[#cbb8f8]">
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#c99442]/60" />
          <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3 w-3 text-[#c99442] dark:text-[#e2b86d]">
            <path d="M8 0.5L9.7 6.3L15.5 8L9.7 9.7L8 15.5L6.3 9.7L0.5 8L6.3 6.3L8 0.5Z" fill="currentColor" />
          </svg>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#c99442]/60" />
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#241934] dark:text-[#f6f4f0] text-balance">
          QuoteAura Feature Hub
        </h1>
        <p className="mx-auto max-w-2xl text-sm sm:text-base text-[#5c4f6c] dark:text-[#b7afc9]">
          Explore all 15 interactive experiences, reflection rituals, and creative
          studios—unified in one inspiring sanctuary.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#e6dae2] dark:border-[#2e293d] bg-[#fffcf7]/92 dark:bg-[#1b1826]/92 p-3.5 shadow-[0_12px_32px_-20px_rgba(74,52,118,0.14)] backdrop-blur-md">
        <div className="flex flex-wrap gap-1.5">
          {(['All', 'Experiences', 'Reflection', 'Growth', 'Creativity'] as const).map(
            (group) => (
              <button
                key={group}
                type="button"
                onClick={() => setGroupFilter(group)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-150 cursor-pointer ${
                  groupFilter === group
                    ? 'text-white shadow-[0_6px_16px_-6px_rgba(88,55,170,0.5)]'
                    : 'bg-[#faf4ee] text-[#4c3e5e] border border-[#e6dae6] hover:bg-[#f3ecfa] dark:bg-[#231f31] dark:text-[#c7c0d8] dark:border-[#302b40] dark:hover:bg-[#2c263f]'
                }`}
                style={
                  groupFilter === group
                    ? {
                        background:
                          'linear-gradient(135deg, #7454c7 0%, #5637aa 100%)',
                      }
                    : undefined
                }
              >
                {group}
              </button>
            )
          )}
        </div>

        <div className="relative sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8d7e9e]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter experiences..."
            aria-label="Filter feature hub"
            className="w-full rounded-full border border-[#e5dae3] dark:border-[#2e293d] bg-[#faf4ee] dark:bg-[#221e2f] py-1.5 pl-8.5 pr-3 text-xs text-[#241934] dark:text-[#f6f4f0] placeholder:text-[#8d7e9e] focus:border-[#b9a3f7] focus:outline-none focus:ring-2 focus:ring-[#6d4ec4]/25"
          />
        </div>
      </div>

      {/* Feature Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-[#e6dae2] dark:border-[#2e293d] bg-[#fffcf7]/92 dark:bg-[#1b1826]/92 p-10 text-center space-y-2">
          <p className="text-sm text-[#5c4f6c] dark:text-[#b7afc9]">
            No experiences match your filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setGroupFilter('All');
              setQuery('');
            }}
            className="text-xs font-medium text-[#5e41b3] dark:text-[#c4b5fd] hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[22px] border border-[#e6dae2] dark:border-[#2e293d] bg-[#fffcf7]/94 dark:bg-[#1b1826]/92 p-5 text-left shadow-[0_14px_34px_-24px_rgba(74,52,118,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#cbb8e6] hover:shadow-[0_22px_46px_-22px_rgba(88,55,170,0.22)] dark:hover:border-[#4b406b] dark:hover:shadow-[0_22px_46px_-22px_rgba(0,0,0,0.65)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d4ec4]"
              >
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-br ${item.washClass}`}
                />

                <div className="relative z-10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl shadow-xs ${item.accentClass}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-[11px] font-medium uppercase tracking-[0.07em] text-[#837494] dark:text-[#968eab]">
                      {item.group}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h2 className="font-serif text-lg font-semibold text-[#241934] dark:text-[#f6f4f0] group-hover:text-[#5c3eb4] dark:group-hover:text-[#c4b5fd] transition-colors">
                      {item.title}
                    </h2>
                    <p className="text-xs leading-relaxed text-[#5c4f6c] dark:text-[#b7afc9]">
                      {item.tagline}
                    </p>
                  </div>
                </div>

                <div className="relative z-10 mt-4 pt-3 border-t border-[#efe5e0] dark:border-[#2a2538] flex items-center justify-between text-xs font-medium text-[#5c3eb4] dark:text-[#c4b5fd]">
                  <span>Open experience</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
