import React, { useMemo, useState } from 'react';
import { BookOpen, Copy, Globe, Heart, Info } from 'lucide-react';
import { CULTURAL_QUOTES, CulturalQuote } from '../data/experiencesData';
import { Quote } from '../types/quote';

interface CulturesQuotesViewProps {
  favoriteIds: Set<string>;
  onSaveCulturalQuote: (quote: Quote) => void;
  onCopyText: (formatted: string) => void;
}

const LANGUAGES = [
  'All',
  'Tamil',
  'Hindi',
  'Japanese',
  'French',
  'Spanish',
  'Arabic',
  'Greek',
  'English',
] as const;

const REGIONS = [
  'All',
  'South Asia',
  'East Asia',
  'Europe',
  'Middle East',
  'Global',
] as const;

export const CulturesQuotesView: React.FC<CulturesQuotesViewProps> = ({
  favoriteIds,
  onSaveCulturalQuote,
  onCopyText,
}) => {
  const [selectedLanguage, setSelectedLanguage] =
    useState<(typeof LANGUAGES)[number]>('All');
  const [selectedRegion, setSelectedRegion] =
    useState<(typeof REGIONS)[number]>('All');
  const [openContextIds, setOpenContextIds] = useState<Record<string, boolean>>(
    {}
  );

  const filtered = useMemo(() => {
    return CULTURAL_QUOTES.filter((item) => {
      if (selectedLanguage !== 'All' && item.language !== selectedLanguage) {
        return false;
      }
      if (selectedRegion !== 'All' && item.region !== selectedRegion) {
        return false;
      }
      return true;
    });
  }, [selectedLanguage, selectedRegion]);

  const toAppQuote = (cq: CulturalQuote): Quote => ({
    id: cq.id,
    text:
      cq.originalText === cq.translation
        ? cq.translation
        : `${cq.translation} (${cq.language}: "${cq.originalText}")`,
    author: cq.author,
    category: cq.category,
    isCustom: true,
  });

  const toggleContext = (id: string) => {
    setOpenContextIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
          Quotes Across Cultures
        </h1>
        <p className="mx-auto max-w-2xl text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
          Explore proverbs and classical reflections from around the world in
          their original script alongside translations and cultural context.
        </p>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-4 space-y-3">
        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6c6876] dark:text-[#9c98a8]">
            Language
          </span>
          <div className="flex flex-wrap gap-1.5">
            {LANGUAGES.map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setSelectedLanguage(lang)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  selectedLanguage === lang
                    ? 'bg-[#6d5bd0] text-white'
                    : 'bg-[#f4eee5] text-[#4a4752] hover:bg-[#eae1d3] dark:bg-[#262430] dark:text-[#c7c3d1]'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6c6876] dark:text-[#9c98a8]">
            Region
          </span>
          <div className="flex flex-wrap gap-1.5">
            {REGIONS.map((reg) => (
              <button
                key={reg}
                type="button"
                onClick={() => setSelectedRegion(reg)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  selectedRegion === reg
                    ? 'bg-[#e98b6b] text-white'
                    : 'bg-[#faf6f0] border border-[#e5ddd2] dark:border-[#2d2b36] text-[#4a4752] dark:bg-[#22202b] dark:text-[#c7c3d1]'
                }`}
              >
                {reg}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Cultural Quotes Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9] dark:bg-[#1c1b23] p-8 text-center space-y-2">
          <p className="text-sm text-[#5a5861] dark:text-[#b5b2bf]">
            No cultural quotes match both {selectedLanguage} and {selectedRegion}.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedLanguage('All');
              setSelectedRegion('All');
            }}
            className="text-xs font-medium text-[#5b49be] dark:text-[#b9acff] hover:underline cursor-pointer"
          >
            Show all cultures
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const isSaved = favoriteIds.has(item.id);
            const showContext = Boolean(openContextIds[item.id]);
            return (
              <article
                key={item.id}
                className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#efeafd] dark:bg-[#2a2444] px-2.5 py-1 text-xs font-semibold text-[#5b49be] dark:text-[#b9acff]">
                      <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {item.language} · {item.region}
                      </span>
                    </span>
                    <span className="text-xs text-[#7a7585] dark:text-[#9c98a8]">
                      {item.category}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <p className="font-serif text-xl sm:text-2xl leading-relaxed text-[#1f2024] dark:text-[#f6f4f0]">
                      {item.originalText}
                    </p>
                    {item.transliteration && (
                      <p className="text-xs italic text-[#7a7585] dark:text-[#9c98a8]">
                        {item.transliteration}
                      </p>
                    )}
                  </div>

                  {item.originalText !== item.translation && (
                    <div className="rounded-xl bg-[#faf6f0] dark:bg-[#22202b] px-4 py-3 space-y-1">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7a7585]">
                        English Translation
                      </p>
                      <p className="text-sm leading-relaxed text-[#2c2b30] dark:text-[#e6e3ec]">
                        “{item.translation}”
                      </p>
                    </div>
                  )}

                  <p className="text-xs font-medium text-[#5a5861] dark:text-[#b5b2bf]">
                    — {item.author}
                  </p>

                  {showContext && (
                    <div className="rounded-xl border border-[#ece3d5] dark:border-[#2e2c3a] bg-[#fdfaf4] dark:bg-[#191821] p-3.5 flex gap-2.5 text-xs leading-relaxed text-[#484650] dark:text-[#c7c3d1]">
                      <BookOpen
                        className="h-4 w-4 shrink-0 text-[#5b49be] dark:text-[#b9acff] mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{item.culturalContext}</span>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[#efe9df] dark:border-[#282633] flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleContext(item.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#5b49be] dark:text-[#b9acff] hover:bg-[#efeafd]/60 dark:hover:bg-[#2a2444]/60 cursor-pointer"
                  >
                    <Info className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{showContext ? 'Hide Context' : 'Cultural Meaning'}</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onCopyText(
                          `"${item.originalText}" — "${item.translation}" (${item.author})`
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] px-3 py-1.5 text-xs font-medium text-[#4a4752] dark:text-[#c7c3d1] hover:bg-[#f4eee5] dark:hover:bg-[#262430] cursor-pointer"
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSaveCulturalQuote(toAppQuote(item))}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                        isSaved
                          ? 'border-[#e98b6b] bg-[#fdeee7] text-[#b44b2d] dark:bg-[#38231d] dark:text-[#f4a98e]'
                          : 'border-[#e5ddd2] dark:border-[#2d2b36] text-[#4a4752] dark:text-[#c7c3d1] hover:bg-[#f4eee5] dark:hover:bg-[#262430]'
                      }`}
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                      <span>{isSaved ? 'Saved' : 'Save'}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
