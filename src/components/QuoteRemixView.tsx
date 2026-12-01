import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Copy,
  Download,
  Heart,
  Plus,
  Shuffle,
  Trash2,
  Wand2,
} from 'lucide-react';
import { REMIX_PHRASE_BLOCKS } from '../data/experiencesData';
import { Quote, QuoteRemixItem } from '../types/quote';
import { downloadRemixCardPng } from '../utils/creativeCanvas';
import { copyTextToClipboard } from '../utils/share';

interface BlockChip {
  id: string;
  text: string;
}

interface QuoteRemixViewProps {
  allQuotes: Quote[];
  remixes: QuoteRemixItem[];
  onSaveRemixToFavorites: (remix: QuoteRemixItem) => void;
  onDeleteRemix: (id: string) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'error') => void;
}

const BLOCK_CATEGORIES = [
  { key: 'beginnings', label: 'Beginnings' },
  { key: 'motivational', label: 'Motivational' },
  { key: 'emotional', label: 'Emotional' },
  { key: 'action', label: 'Action' },
  { key: 'endings', label: 'Endings' },
] as const;

export const QuoteRemixView: React.FC<QuoteRemixViewProps> = ({
  allQuotes,
  remixes,
  onSaveRemixToFavorites,
  onDeleteRemix,
  onNotify,
}) => {
  const [blocks, setBlocks] = useState<BlockChip[]>([
    { id: 'b-init-1', text: 'Even on quiet mornings,' },
    { id: 'b-init-2', text: 'steady curiosity' },
    { id: 'b-init-3', text: 'turns doubt into wonder' },
    { id: 'b-init-4', text: '— one honest moment at a time.' },
  ]);
  const [customPhrase, setCustomPhrase] = useState('');
  const [cardTheme, setCardTheme] = useState<'cream' | 'peach' | 'midnight'>(
    'cream'
  );
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const composedText = useMemo(() => {
    const joined = blocks
      .map((b) => b.text.trim())
      .filter(Boolean)
      .join(' ')
      .replace(/\s+([,.;!?—])/g, '$1');
    return joined.trim();
  }, [blocks]);

  const quoteFragments = useMemo(
    () =>
      allQuotes.slice(0, 14).map((q) => {
        const firstClause = q.text.split(/[,.—;]/)[0]?.trim() ?? q.text;
        return firstClause;
      }),
    [allQuotes]
  );

  const addBlock = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setBlocks((prev) => [
      ...prev,
      {
        id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text: clean,
      },
    ]);
  };

  const moveBlock = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    setBlocks((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const removeBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  };

  const handleRandomize = () => {
    const pick = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
    setBlocks([
      { id: `r1-${Date.now()}`, text: pick(REMIX_PHRASE_BLOCKS.beginnings) },
      { id: `r2-${Date.now()}`, text: pick(REMIX_PHRASE_BLOCKS.motivational) },
      { id: `r3-${Date.now()}`, text: pick(REMIX_PHRASE_BLOCKS.emotional) },
      { id: `r4-${Date.now()}`, text: pick(REMIX_PHRASE_BLOCKS.endings) },
    ]);
  };

  const handleCopy = async () => {
    if (!composedText) return;
    const ok = await copyTextToClipboard(
      `“${composedText}” — Original Remix by You`
    );
    onNotify(
      ok ? 'Original remix copied!' : 'Clipboard failed.',
      ok ? 'success' : 'error'
    );
  };

  const handleSaveRemix = () => {
    if (!composedText) return;
    const item: QuoteRemixItem = {
      id: `remix-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: composedText,
      authorLabel: 'Original Remix by You',
      themeId: cardTheme,
      createdAt: new Date().toISOString(),
    };
    onSaveRemixToFavorites(item);
  };

  const handleDownload = () => {
    if (!composedText) return;
    const ok = downloadRemixCardPng({
      text: composedText,
      authorLabel: 'Original Remix by You',
      themeId: cardTheme,
    });
    onNotify(
      ok ? 'Remix card downloaded as PNG!' : 'Could not export remix card.',
      ok ? 'success' : 'error'
    );
  };

  const previewClasses =
    cardTheme === 'midnight'
      ? 'bg-gradient-to-br from-[#161421] to-[#292046] text-[#f8f5ff] border-[#443970]'
      : cardTheme === 'peach'
        ? 'bg-gradient-to-br from-[#fff3ec] to-[#fbe0d6] text-[#291d1a] border-[#e8beb0]'
        : 'bg-gradient-to-br from-[#faf6f0] to-[#efe8fa] text-[#1f2024] border-[#dfd5e6]';

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
          Quote Remix Studio
        </h1>
        <p className="mx-auto max-w-2xl text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
          Combine poetic phrase blocks, quote fragments, and your own words—drag
          or nudge blocks into place to craft an original remix.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Phrase Blocks Palette */}
        <div className="lg:col-span-6 rounded-3xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-5 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
              Phrase Library
            </h2>
            <button
              type="button"
              onClick={handleRandomize}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#efeafd] dark:bg-[#2a2444] px-3 py-1.5 text-xs font-medium text-[#4e3db2] dark:text-[#cfc5ff] hover:opacity-90 cursor-pointer"
            >
              <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Random Remix</span>
            </button>
          </div>

          {/* Custom Text Adder */}
          <div className="flex gap-2">
            <input
              type="text"
              value={customPhrase}
              onChange={(e) => setCustomPhrase(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addBlock(customPhrase);
                  setCustomPhrase('');
                }
              }}
              placeholder="Add your own phrase or word..."
              className="flex-1 rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#22202b] px-3 py-2 text-xs text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691]"
            />
            <button
              type="button"
              onClick={() => {
                addBlock(customPhrase);
                setCustomPhrase('');
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] px-3.5 py-2 text-xs font-medium text-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add</span>
            </button>
          </div>

          <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1 [scrollbar-width:thin]">
            {BLOCK_CATEGORIES.map((cat) => (
              <div key={cat.key} className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7a7585] dark:text-[#9c98a8]">
                  {cat.label}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {REMIX_PHRASE_BLOCKS[cat.key].map((phrase) => (
                    <button
                      key={phrase}
                      type="button"
                      onClick={() => addBlock(phrase)}
                      className="rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#22202b] px-2.5 py-1.5 text-xs text-[#2c2b30] dark:text-[#ece9e2] hover:border-[#6d5bd0] hover:bg-[#efeafd]/50 dark:hover:bg-[#2a2444] transition-colors cursor-pointer"
                    >
                      + {phrase}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7a7585] dark:text-[#9c98a8]">
                Quote Spark Fragments
              </p>
              <div className="flex flex-wrap gap-1.5">
                {quoteFragments.map((frag, idx) => (
                  <button
                    key={`${frag}-${idx}`}
                    type="button"
                    onClick={() => addBlock(frag)}
                    className="rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#22202b] px-2.5 py-1.5 text-xs text-[#2c2b30] dark:text-[#ece9e2] hover:border-[#6d5bd0] text-left cursor-pointer"
                  >
                    + {frag}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Live Assembly Canvas + Card Preview */}
        <div className="lg:col-span-6 space-y-5">
          {/* Interactive Reorderable Sequence */}
          <div className="rounded-3xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[#6c6876] dark:text-[#9c98a8]">
                Remix Sequence (Drag or Arrow to Reorder)
              </span>
              {blocks.length > 0 && (
                <button
                  type="button"
                  onClick={() => setBlocks([])}
                  className="text-xs text-[#8a8691] hover:text-[#c94a4a] cursor-pointer"
                >
                  Clear all
                </button>
              )}
            </div>

            {blocks.length === 0 ? (
              <p className="py-4 text-center text-xs text-[#8a8691]">
                Tap phrase blocks on the left or click Random Remix to start.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {blocks.map((block, idx) => (
                  <div
                    key={block.id}
                    draggable
                    onDragStart={() => setDraggedIndex(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (draggedIndex === null || draggedIndex === idx) return;
                      setBlocks((prev) => {
                        const next = [...prev];
                        const [moved] = next.splice(draggedIndex, 1);
                        next.splice(idx, 0, moved);
                        return next;
                      });
                      setDraggedIndex(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#d6c9f4] dark:border-[#413766] bg-[#f7f4fe] dark:bg-[#26213b] px-2.5 py-1.5 text-xs font-medium text-[#2b2447] dark:text-[#ece7ff] cursor-grab"
                  >
                    <span>{block.text}</span>
                    <button
                      type="button"
                      onClick={() => moveBlock(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move phrase left"
                      className="rounded p-0.5 hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveBlock(idx, 1)}
                      disabled={idx === blocks.length - 1}
                      aria-label="Move phrase right"
                      className="rounded p-0.5 hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeBlock(block.id)}
                      aria-label="Remove phrase"
                      className="rounded p-0.5 text-[#8a8691] hover:text-[#c94a4a] cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Live Styled Remix Card */}
          <div
            className={`rounded-3xl border p-7 sm:p-9 space-y-5 shadow-sm transition-colors ${previewClasses}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] opacity-75">
                <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Original Quote Remix</span>
              </span>

              <div className="flex gap-1.5">
                {(['cream', 'peach', 'midnight'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setCardTheme(t)}
                    aria-label={`${t} remix card theme`}
                    className={`h-5 w-5 rounded-full border cursor-pointer ${
                      cardTheme === t ? 'ring-2 ring-[#6d5bd0] ring-offset-1' : ''
                    } ${
                      t === 'cream'
                        ? 'bg-[#faf6f0] border-[#d4c8b8]'
                        : t === 'peach'
                          ? 'bg-[#f8d7cb] border-[#e0a894]'
                          : 'bg-[#1f1a33] border-[#6b5cb5]'
                    }`}
                  />
                ))}
              </div>
            </div>

            <blockquote className="font-serif text-xl sm:text-2xl leading-relaxed min-h-[84px]">
              {composedText
                ? `“${composedText}”`
                : 'Your original quote remix will appear here...'}
            </blockquote>

            <p className="text-xs font-semibold opacity-75">
              — Original Remix by You
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={!composedText}
              onClick={handleSaveRemix}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] px-4 py-2.5 text-xs font-medium text-white cursor-pointer disabled:opacity-50"
            >
              <Heart className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save Remix to Favorites</span>
            </button>

            <button
              type="button"
              disabled={!composedText}
              onClick={() => void handleCopy()}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] px-4 py-2.5 text-xs font-medium text-[#4a4752] dark:text-[#c7c3d1] hover:bg-[#f4eee5] cursor-pointer disabled:opacity-50"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy</span>
            </button>

            <button
              type="button"
              disabled={!composedText}
              onClick={handleDownload}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] px-4 py-2.5 text-xs font-medium text-[#4a4752] dark:text-[#c7c3d1] hover:bg-[#f4eee5] cursor-pointer disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download PNG</span>
            </button>
          </div>

          {/* Saved Remixes List */}
          {remixes.length > 0 && (
            <div className="space-y-2.5">
              <h2 className="font-serif text-lg font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                Saved Remixes ({remixes.length})
              </h2>
              <div className="space-y-2">
                {remixes.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9] dark:bg-[#1c1b23] p-3.5 flex items-center justify-between gap-3"
                  >
                    <p className="text-xs font-medium text-[#1f2024] dark:text-[#f6f4f0]">
                      “{r.text}”{' '}
                      <span className="text-[#7a7585]">— {r.authorLabel}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => onDeleteRemix(r.id)}
                      aria-label="Delete saved remix"
                      className="rounded-lg p-1 text-[#8a8691] hover:text-[#c94a4a] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
