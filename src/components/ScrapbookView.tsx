import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlignLeft,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  CopyPlus,
  Download,
  Eye,
  ImagePlus,
  LayoutGrid,
  Palette,
  PenLine,
  Plus,
  Quote as QuoteIcon,
  RotateCcw,
  RotateCw,
  Search,
  Sparkles,
  StickyNote,
  Trash2,
} from 'lucide-react';
import {
  Quote,
  ScrapbookElement,
  ScrapbookPage,
  ScrapbookPaperTexture,
  ScrapbookStickerKind,
  ScrapbookTextStyle,
} from '../types/quote';
import {
  SCRAPBOOK_NOTE_TONES,
  SCRAPBOOK_PAPERS,
  SCRAPBOOK_STICKERS,
  SCRAPBOOK_STICKER_COLORS,
  SCRAPBOOK_TEXT_STYLES,
  clampCoord,
  exportScrapbookPagePng,
  findOpenSlot,
  getPaperMeta,
  tidyScrapbookLayout,
} from '../utils/scrapbook';
import {
  compressUploadedImage,
  loadAllScrapbookImages,
  saveScrapbookImage,
} from '../utils/scrapbookMedia';
import { ScrapbookStickerSvg } from './ScrapbookStickerSvg';

interface ScrapbookViewProps {
  pages: ScrapbookPage[];
  allQuotes: Quote[];
  currentHomeQuote: Quote;
  onCreatePage: () => void;
  onUpdatePage: (page: ScrapbookPage) => void;
  onDuplicatePage: (pageId: string) => void;
  onDeletePage: (pageId: string) => void;
  onNotify: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

type ToolboxTab = 'quotes' | 'notes-photos' | 'paper-stickers';

function getPaperCssStyle(bg: ScrapbookPaperTexture): React.CSSProperties {
  const meta = getPaperMeta(bg);
  const base = `linear-gradient(135deg, ${meta.bgColor} 0%, ${meta.bgSecondary} 100%)`;

  switch (meta.pattern) {
    case 'dots':
      return {
        backgroundColor: meta.bgColor,
        backgroundImage: `radial-gradient(rgba(216, 138, 122, 0.28) 2px, transparent 2px), ${base}`,
        backgroundSize: '28px 28px, 100% 100%',
      };
    case 'grid':
      return {
        backgroundColor: meta.bgColor,
        backgroundImage: `linear-gradient(to right, rgba(116, 98, 196, 0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(116, 98, 196, 0.12) 1px, transparent 1px), ${base}`,
        backgroundSize: '24px 24px, 24px 24px, 100% 100%',
      };
    case 'linen':
      return {
        backgroundColor: meta.bgColor,
        backgroundImage: `repeating-linear-gradient(0deg, rgba(145, 128, 108, 0.06) 0px, rgba(145, 128, 108, 0.06) 1px, transparent 1px, transparent 10px), ${base}`,
      };
    case 'kraft':
      return {
        backgroundColor: meta.bgColor,
        backgroundImage: `repeating-linear-gradient(0deg, rgba(72, 118, 86, 0.07) 0px, rgba(72, 118, 86, 0.07) 1px, transparent 1px, transparent 12px), ${base}`,
      };
    case 'stars':
      return {
        backgroundColor: meta.bgColor,
        backgroundImage: `radial-gradient(rgba(196, 181, 253, 0.35) 1.5px, transparent 1.5px), ${base}`,
        backgroundSize: '48px 48px, 100% 100%',
      };
    case 'clouds':
    default:
      return {
        backgroundColor: meta.bgColor,
        backgroundImage: `radial-gradient(circle at 20% 22%, rgba(255,255,255,0.65) 0%, transparent 32%), radial-gradient(circle at 82% 78%, rgba(255,255,255,0.55) 0%, transparent 36%), ${base}`,
      };
  }
}

function getTextStyleClass(style?: ScrapbookTextStyle): string {
  switch (style) {
    case 'handwritten':
      return 'font-serif italic';
    case 'clean':
      return 'font-sans';
    case 'typewriter':
      return 'font-mono';
    case 'editorial':
    default:
      return 'font-serif';
  }
}

export const ScrapbookView: React.FC<ScrapbookViewProps> = ({
  pages,
  allQuotes,
  currentHomeQuote,
  onCreatePage,
  onUpdatePage,
  onDuplicatePage,
  onDeletePage,
  onNotify,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const boardRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [activePageId, setActivePageId] = useState<string>(
    () => pages[0]?.id ?? ''
  );
  const [selectedElementId, setSelectedElementId] = useState<string | null>(
    null
  );
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [toolboxTab, setToolboxTab] = useState<ToolboxTab>('quotes');
  const [confirmDeletePageId, setConfirmDeletePageId] = useState<string | null>(
    null
  );
  const [isDownloading, setIsDownloading] = useState(false);

  // Quotes Toolbox State
  const [quoteSearch, setQuoteSearch] = useState('');
  const [customQuoteText, setCustomQuoteText] = useState('');
  const [customQuoteAuthor, setCustomQuoteAuthor] = useState('');

  // Notes & Photos Toolbox State
  const [noteInput, setNoteInput] = useState('');
  const [noteTone, setNoteTone] = useState<
    'butter' | 'blush' | 'lavender' | 'sage'
  >('butter');
  const [defaultTextStyle, setDefaultTextStyle] =
    useState<ScrapbookTextStyle>('editorial');
  const [photoCaption, setPhotoCaption] = useState('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Stickers Toolbox State
  const [stickerColor, setStickerColor] = useState<string>(
    SCRAPBOOK_STICKER_COLORS[0]
  );

  // Image Data URL cache loaded from IndexedDB
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});

  // Pointer drag tracking
  const dragStateRef = useRef<{
    elementId: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const prevPagesLengthRef = useRef(pages.length);

  // Keep activePageId synced if pages list changes (e.g. deletion/creation/duplication)
  useEffect(() => {
    if (pages.length > prevPagesLengthRef.current && pages[0]) {
      setActivePageId(pages[0].id);
      setSelectedElementId(null);
      setConfirmDeletePageId(null);
    } else if (pages.length > 0 && !pages.some((p) => p.id === activePageId)) {
      setActivePageId(pages[0].id);
      setSelectedElementId(null);
    }
    prevPagesLengthRef.current = pages.length;
  }, [pages, activePageId]);

  const activePage = useMemo(
    () => pages.find((p) => p.id === activePageId) ?? pages[0] ?? null,
    [pages, activePageId]
  );

  // Load any persisted images for elements across the active page
  useEffect(() => {
    if (!activePage) return;
    const neededIds = activePage.elements
      .filter((e) => e.type === 'image' && e.imageId)
      .map((e) => e.imageId as string)
      .filter((id) => !imageUrls[id]);

    if (neededIds.length === 0) return;

    let cancelled = false;
    loadAllScrapbookImages(neededIds).then((loaded) => {
      if (!cancelled && Object.keys(loaded).length > 0) {
        setImageUrls((prev) => ({ ...prev, ...loaded }));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activePage, imageUrls]);

  const selectedElement = useMemo(
    () =>
      activePage?.elements.find((e) => e.id === selectedElementId) ?? null,
    [activePage, selectedElementId]
  );

  const filteredQuotes = useMemo(() => {
    const q = quoteSearch.trim().toLowerCase();
    const list = q
      ? allQuotes.filter(
          (item) =>
            item.text.toLowerCase().includes(q) ||
            item.author.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q)
        )
      : allQuotes;
    return list.slice(0, 14);
  }, [allQuotes, quoteSearch]);

  const updateActivePageElements = (
    updater: (prev: ScrapbookElement[]) => ScrapbookElement[]
  ) => {
    if (!activePage) return;
    const nextElements = updater(activePage.elements);
    onUpdatePage({
      ...activePage,
      elements: nextElements,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleTitleChange = (newTitle: string) => {
    if (!activePage) return;
    onUpdatePage({
      ...activePage,
      title: newTitle,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleBackgroundChange = (bg: ScrapbookPaperTexture) => {
    if (!activePage) return;
    onUpdatePage({
      ...activePage,
      background: bg,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleAddQuoteElement = (text: string, author: string) => {
    if (!activePage) return;
    const trimmedText = text.trim();
    const trimmedAuthor = author.trim() || 'Unknown';
    if (!trimmedText) {
      onNotify('Please enter quote text before adding.', 'error');
      return;
    }
    const slot = findOpenSlot(activePage.elements, 'quote');
    const newEl: ScrapbookElement = {
      id: `el-q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'quote',
      x: slot.x,
      y: slot.y,
      rotation: slot.rotation,
      textStyle: defaultTextStyle,
      quoteText: trimmedText,
      quoteAuthor: trimmedAuthor,
    };
    updateActivePageElements((prev) => [...prev, newEl]);
    setSelectedElementId(newEl.id);
    onNotify('Quote added to your scrapbook page!', 'success');
  };

  const handleAddCustomQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQuoteText.trim()) {
      onNotify('Please enter your custom quote text.', 'error');
      return;
    }
    handleAddQuoteElement(
      customQuoteText.trim(),
      customQuoteAuthor.trim() || 'Personal Quote'
    );
    setCustomQuoteText('');
    setCustomQuoteAuthor('');
  };

  const handleAddNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePage) return;
    const trimmed = noteInput.trim();
    if (!trimmed) {
      onNotify('Write a quick note or memory first.', 'error');
      return;
    }
    const slot = findOpenSlot(activePage.elements, 'note');
    const newEl: ScrapbookElement = {
      id: `el-n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'note',
      x: slot.x,
      y: slot.y,
      rotation: slot.rotation,
      textStyle: defaultTextStyle === 'editorial' ? 'handwritten' : defaultTextStyle,
      noteTone,
      noteText: trimmed,
    };
    updateActivePageElements((prev) => [...prev, newEl]);
    setSelectedElementId(newEl.id);
    setNoteInput('');
    onNotify('Note pinned to your scrapbook!', 'success');
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !activePage) return;

    setIsUploadingImage(true);
    try {
      const { dataUrl } = await compressUploadedImage(file);
      const imageId = `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const result = await saveScrapbookImage(imageId, dataUrl);

      setImageUrls((prev) => ({ ...prev, [imageId]: dataUrl }));

      const slot = findOpenSlot(activePage.elements, 'image');
      const newEl: ScrapbookElement = {
        id: `el-img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: 'image',
        x: slot.x,
        y: slot.y,
        rotation: slot.rotation,
        textStyle: 'handwritten',
        imageId,
        imageCaption: photoCaption.trim(),
      };
      updateActivePageElements((prev) => [...prev, newEl]);
      setSelectedElementId(newEl.id);
      setPhotoCaption('');

      if (!result.persisted) {
        onNotify(
          result.reason === 'quota'
            ? 'Browser media storage is full — photo added for this session.'
            : 'Offline photo persistence unavailable — photo added for this session.',
          'info'
        );
      } else {
        onNotify('Photo added and saved locally!', 'success');
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Could not load that image.';
      onNotify(msg, 'error');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleAddSticker = (kind: ScrapbookStickerKind) => {
    if (!activePage) return;
    const slot = findOpenSlot(activePage.elements, 'sticker');
    const newEl: ScrapbookElement = {
      id: `el-st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'sticker',
      x: slot.x,
      y: slot.y,
      rotation: slot.rotation,
      stickerKind: kind,
      stickerColor,
      stickerSize: 'md',
    };
    updateActivePageElements((prev) => [...prev, newEl]);
    setSelectedElementId(newEl.id);
  };

  const handleUpdateElement = (
    id: string,
    patch: Partial<ScrapbookElement>
  ) => {
    updateActivePageElements((prev) =>
      prev.map((el) => (el.id === id ? { ...el, ...patch } : el))
    );
  };

  const handleDeleteElement = (id: string) => {
    updateActivePageElements((prev) => prev.filter((el) => el.id !== id));
    if (selectedElementId === id) {
      setSelectedElementId(null);
    }
    onNotify('Removed item from scrapbook page.', 'info');
  };

  const handleBringToFront = (id: string) => {
    updateActivePageElements((prev) => {
      const target = prev.find((e) => e.id === id);
      if (!target) return prev;
      return [...prev.filter((e) => e.id !== id), target];
    });
  };

  const handleTidyLayout = () => {
    if (!activePage || activePage.elements.length === 0) return;
    updateActivePageElements((prev) => tidyScrapbookLayout(prev));
    onNotify('Arranged elements cleanly on the page.', 'info');
  };

  // Dragging handlers using Pointer Events
  const handleElementPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    el: ScrapbookElement
  ) => {
    if (isPreviewMode || !boardRef.current) return;
    // Do not intercept clicks on nested interactive controls
    if ((e.target as HTMLElement).closest('button, input, textarea')) {
      return;
    }
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);

    const rect = boardRef.current.getBoundingClientRect();
    const pointerXPct = ((e.clientX - rect.left) / rect.width) * 100;
    const pointerYPct = ((e.clientY - rect.top) / rect.height) * 100;

    dragStateRef.current = {
      elementId: el.id,
      offsetX: el.x - pointerXPct,
      offsetY: el.y - pointerYPct,
    };
    setDraggingId(el.id);
    setSelectedElementId(el.id);
  };

  const handleElementPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || !boardRef.current || isPreviewMode) return;

    const rect = boardRef.current.getBoundingClientRect();
    const pointerXPct = ((e.clientX - rect.left) / rect.width) * 100;
    const pointerYPct = ((e.clientY - rect.top) / rect.height) * 100;

    const nextX = clampCoord(pointerXPct + drag.offsetX, 10, 90);
    const nextY = clampCoord(pointerYPct + drag.offsetY, 12, 88);

    handleUpdateElement(drag.elementId, { x: nextX, y: nextY });
  };

  const handleElementPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if not captured
      }
      dragStateRef.current = null;
      setDraggingId(null);
    }
  };

  const handleDownloadPage = async () => {
    if (!activePage || isDownloading) return;
    setIsDownloading(true);
    try {
      const ok = await exportScrapbookPagePng(activePage, imageUrls);
      if (ok) {
        onNotify('Scrapbook page downloaded as PNG!', 'success');
      } else {
        onNotify('Could not export scrapbook image.', 'error');
      }
    } finally {
      setIsDownloading(false);
    }
  };

  if (!activePage) {
    return (
      <div className="mx-auto max-w-4xl rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] p-10 text-center space-y-4">
        <BookOpen
          className="mx-auto h-10 w-10 text-[#6d5bd0] dark:text-[#a798f5]"
          aria-hidden="true"
        />
        <h1 className="font-serif text-2xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
          Inspiration Scrapbook
        </h1>
        <p className="mx-auto max-w-md text-sm text-[#5a5861] dark:text-[#b5b2bf]">
          Create personal scrapbook pages with quotes, handwritten notes,
          uploaded photos, and aesthetic stickers.
        </p>
        <button
          type="button"
          onClick={onCreatePage}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#6d5bd0] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5b49be] transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Create First Scrapbook Page</span>
        </button>
      </div>
    );
  }

  const paperMeta = getPaperMeta(activePage.background);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Top Studio Header + Multi-Page Switcher */}
      <section
        aria-labelledby="scrapbook-heading"
        className="rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/92 p-5 sm:p-7 shadow-[0_24px_60px_-28px_rgba(31,32,36,0.12)] dark:shadow-[0_24px_60px_-28px_rgba(0,0,0,0.68)] space-y-5"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#5b49be] dark:text-[#b9acff]">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Inspiration Scrapbook</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#6b6873] dark:text-[#a6a3b0] tabular-nums">
                {pages.length} {pages.length === 1 ? 'page' : 'pages'}
              </span>
            </div>
            <h1
              id="scrapbook-heading"
              className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0]"
            >
              Craft your personal keepsake pages.
            </h1>
          </div>

          {/* Primary Page & Studio Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onCreatePage}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-3.5 py-2 text-xs font-medium text-[#2c2b30] dark:text-[#ece9e2] hover:bg-[#f2ebe0] dark:hover:bg-[#2e2c39] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New Page</span>
            </button>

            <button
              type="button"
              onClick={() => onDuplicatePage(activePage.id)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-3.5 py-2 text-xs font-medium text-[#2c2b30] dark:text-[#ece9e2] hover:bg-[#f2ebe0] dark:hover:bg-[#2e2c39] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CopyPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Duplicate</span>
            </button>

            {confirmDeletePageId === activePage.id ? (
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 dark:border-rose-700/70 bg-rose-50 dark:bg-rose-950/40 px-2.5 py-1">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDeletePageId(null);
                    onDeletePage(activePage.id);
                  }}
                  className="px-2 py-1 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:underline cursor-pointer"
                >
                  Confirm Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeletePageId(null)}
                  className="px-2 py-1 text-xs text-[#5a5861] dark:text-[#b5b2bf] hover:underline cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDeletePageId(activePage.id)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-3.5 py-2 text-xs font-medium text-[#8b3e2f] dark:text-[#f4a98e] hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete Page</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setIsPreviewMode((prev) => !prev);
                setSelectedElementId(null);
              }}
              aria-pressed={isPreviewMode}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isPreviewMode
                  ? 'border-[#6d5bd0] bg-[#efeafd] text-[#43339e] dark:border-[#8d7fe0] dark:bg-[#2a2346] dark:text-[#d5cbff]'
                  : 'border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] text-[#2c2b30] dark:text-[#ece9e2] hover:bg-[#f2ebe0]'
              }`}
            >
              {isPreviewMode ? (
                <>
                  <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Back to Editor</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Preview Mode</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadPage}
              disabled={isDownloading}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] dark:bg-[#7c6be6] dark:hover:bg-[#6d5bd0] px-4 py-2 text-xs font-semibold text-white shadow-xs disabled:opacity-60 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isDownloading ? 'Exporting…' : 'Download Image'}</span>
            </button>
          </div>
        </div>

        {/* Saved Pages Strip */}
        <div
          role="tablist"
          aria-label="Scrapbook pages"
          className="flex items-center gap-2 overflow-x-auto pb-1"
        >
          {pages.map((p) => {
            const isActive = p.id === activePage.id;
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActivePageId(p.id);
                  setSelectedElementId(null);
                  setConfirmDeletePageId(null);
                }}
                className={`min-h-[38px] rounded-xl border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  isActive
                    ? 'border-[#6d5bd0] bg-[#6d5bd0] text-white dark:border-[#7c6be6] dark:bg-[#7c6be6]'
                    : 'border-[#e6dfd4] bg-[#faf6f0] text-[#45434c] hover:bg-[#f2ebe0] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#ccc9d6] dark:hover:bg-[#2d2b38]'
                }`}
              >
                <span>{p.title || 'Untitled Page'}</span>
                <span
                  className={`ml-1.5 text-[11px] tabular-nums ${
                    isActive ? 'text-white/80' : 'text-[#8a8691]'
                  }`}
                >
                  ({p.elements.length})
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Editor + Canvas Grid */}
      <div
        className={`grid grid-cols-1 gap-6 ${
          isPreviewMode ? '' : 'lg:grid-cols-12 items-start'
        }`}
      >
        {/* Left Creation & Editing Panel (Hidden in Preview Mode) */}
        {!isPreviewMode && (
          <aside
            aria-label="Scrapbook studio tools"
            className="lg:col-span-4 space-y-5 rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/92 p-5 shadow-[0_18px_46px_-26px_rgba(31,32,36,0.14)]"
          >
            {/* Custom Page Title Input */}
            <div className="space-y-1.5">
              <label
                htmlFor="scrapbook-page-title"
                className="block text-xs font-semibold text-[#5a5861] dark:text-[#b5b2bf]"
              >
                Page Title
              </label>
              <input
                id="scrapbook-page-title"
                type="text"
                maxLength={64}
                value={activePage.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Give this page a title..."
                className="w-full min-h-[42px] rounded-xl border border-[#dfd6c9] dark:border-[#32303e] bg-[#faf6f0]/80 dark:bg-[#141318]/80 px-3.5 py-2 text-sm font-medium text-[#1f2024] dark:text-[#f6f4f0] focus:outline-none focus:border-[#6d5bd0]"
              />
            </div>

            {/* Tool Tabs */}
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#f3ede3] dark:bg-[#24222d] p-1">
              {[
                { id: 'quotes' as ToolboxTab, label: 'Quotes', icon: QuoteIcon },
                { id: 'notes-photos' as ToolboxTab, label: 'Notes & Art', icon: StickyNote },
                { id: 'paper-stickers' as ToolboxTab, label: 'Decor', icon: Sparkles },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = toolboxTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setToolboxTab(tab.id)}
                    className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#fffdf9] dark:bg-[#1c1b23] text-[#5b49be] dark:text-[#b9acff] shadow-xs'
                        : 'text-[#5a5861] dark:text-[#a6a3b0] hover:text-[#1f2024] dark:hover:text-[#f6f4f0]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Text Style Preference Selector */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#6b6873] dark:text-[#a6a3b0]">
                <AlignLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Text Style</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {SCRAPBOOK_TEXT_STYLES.map((style) => {
                  const active =
                    (selectedElement?.textStyle ?? defaultTextStyle) === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => {
                        setDefaultTextStyle(style.id);
                        if (
                          selectedElement &&
                          (selectedElement.type === 'quote' ||
                            selectedElement.type === 'note' ||
                            selectedElement.type === 'image')
                        ) {
                          handleUpdateElement(selectedElement.id, {
                            textStyle: style.id,
                          });
                        }
                      }}
                      className={`min-h-[36px] rounded-lg border px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                        style.previewClass
                      } ${
                        active
                          ? 'border-[#6d5bd0] bg-[#f4f0fc] text-[#43339e] dark:border-[#8d7fe0] dark:bg-[#282342] dark:text-[#ece8ff]'
                          : 'border-[#e6dfd4] bg-[#faf6f0] text-[#3a3840] hover:bg-[#f2ebe0] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#d5d2df]'
                      }`}
                    >
                      {style.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* TAB 1: QUOTES */}
            {toolboxTab === 'quotes' && (
              <div className="space-y-5">
                {/* Quick add current home quote */}
                <button
                  type="button"
                  onClick={() =>
                    handleAddQuoteElement(
                      currentHomeQuote.text,
                      currentHomeQuote.author
                    )
                  }
                  className="w-full rounded-xl border border-[#dcd2ea] dark:border-[#3d3854] bg-[#f4f0fc]/75 dark:bg-[#252236] px-3.5 py-2.5 text-left transition-colors hover:bg-[#eae3fa] dark:hover:bg-[#2f2b45] cursor-pointer"
                >
                  <div className="text-[11px] font-semibold text-[#5b49be] dark:text-[#b9acff]">
                    + Pin Current Home Quote
                  </div>
                  <div className="mt-0.5 truncate text-xs text-[#3a3840] dark:text-[#dcd8e6]">
                    “{currentHomeQuote.text}”
                  </div>
                </button>

                {/* Browse Collection */}
                <div className="space-y-2">
                  <label
                    htmlFor="scrapbook-quote-search"
                    className="block text-xs font-semibold text-[#5a5861] dark:text-[#b5b2bf]"
                  >
                    Add Quote from Collection
                  </label>
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8a8691]"
                      aria-hidden="true"
                    />
                    <input
                      id="scrapbook-quote-search"
                      type="search"
                      value={quoteSearch}
                      onChange={(e) => setQuoteSearch(e.target.value)}
                      placeholder="Search quotes, authors, themes..."
                      className="w-full min-h-[38px] rounded-xl border border-[#dfd6c9] dark:border-[#32303e] bg-[#faf6f0]/80 dark:bg-[#141318]/80 pl-8 pr-3 py-1.5 text-xs text-[#1f2024] dark:text-[#f6f4f0] focus:outline-none focus:border-[#6d5bd0]"
                    />
                  </div>
                  <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
                    {filteredQuotes.map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => handleAddQuoteElement(q.text, q.author)}
                        className="w-full rounded-xl border border-[#eae2d6] dark:border-[#2d2b36] bg-[#faf6f0]/80 dark:bg-[#18171f] p-2.5 text-left hover:border-[#6d5bd0] hover:bg-[#f4f0fc]/50 dark:hover:bg-[#242038] transition-colors cursor-pointer"
                      >
                        <p className="line-clamp-2 text-xs text-[#1f2024] dark:text-[#f6f4f0]">
                          “{q.text}”
                        </p>
                        <p className="mt-1 text-[11px] font-medium text-[#6b6873] dark:text-[#a6a3b0]">
                          — {q.author}
                        </p>
                      </button>
                    ))}
                    {filteredQuotes.length === 0 && (
                      <p className="py-3 text-center text-xs text-[#8a8691]">
                        No matching quotes found.
                      </p>
                    )}
                  </div>
                </div>

                {/* Add Custom Quote */}
                <form
                  onSubmit={handleAddCustomQuoteSubmit}
                  className="space-y-2.5 border-t border-[#eae2d6] dark:border-[#2d2b36] pt-4"
                >
                  <div className="text-xs font-semibold text-[#5a5861] dark:text-[#b5b2bf]">
                    Or Write Your Own Quote
                  </div>
                  <textarea
                    rows={2}
                    value={customQuoteText}
                    onChange={(e) => setCustomQuoteText(e.target.value)}
                    placeholder="Write an inspiring line..."
                    className="w-full rounded-xl border border-[#dfd6c9] dark:border-[#32303e] bg-[#faf6f0]/80 dark:bg-[#141318]/80 px-3 py-2 text-xs text-[#1f2024] dark:text-[#f6f4f0] focus:outline-none focus:border-[#6d5bd0]"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={customQuoteAuthor}
                      onChange={(e) => setCustomQuoteAuthor(e.target.value)}
                      placeholder="Author (optional)"
                      className="flex-1 min-h-[38px] rounded-xl border border-[#dfd6c9] dark:border-[#32303e] bg-[#faf6f0]/80 dark:bg-[#141318]/80 px-3 py-1.5 text-xs text-[#1f2024] dark:text-[#f6f4f0] focus:outline-none focus:border-[#6d5bd0]"
                    />
                    <button
                      type="submit"
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[#6d5bd0] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#5b49be] transition-colors shrink-0 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB 2: NOTES & PHOTOS */}
            {toolboxTab === 'notes-photos' && (
              <div className="space-y-5">
                {/* Personal Note Form */}
                <form onSubmit={handleAddNoteSubmit} className="space-y-3">
                  <label
                    htmlFor="scrapbook-note-input"
                    className="block text-xs font-semibold text-[#5a5861] dark:text-[#b5b2bf]"
                  >
                    Personal Note or Memory
                  </label>
                  <textarea
                    id="scrapbook-note-input"
                    rows={3}
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Write a personal thought, gratitude, or memory..."
                    className="w-full rounded-xl border border-[#dfd6c9] dark:border-[#32303e] bg-[#faf6f0]/80 dark:bg-[#141318]/80 px-3 py-2 text-xs text-[#1f2024] dark:text-[#f6f4f0] focus:outline-none focus:border-[#6d5bd0]"
                  />

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {SCRAPBOOK_NOTE_TONES.map((tone) => (
                        <button
                          key={tone.id}
                          type="button"
                          onClick={() => setNoteTone(tone.id)}
                          aria-label={`Note color ${tone.label}`}
                          className={`h-6 w-6 rounded-full border transition-transform cursor-pointer ${
                            noteTone === tone.id
                              ? 'scale-110 ring-2 ring-[#6d5bd0]'
                              : ''
                          }`}
                          style={{
                            backgroundColor: tone.bg,
                            borderColor: tone.border,
                          }}
                        />
                      ))}
                    </div>

                    <button
                      type="submit"
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#6d5bd0] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#5b49be] transition-colors cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add Note</span>
                    </button>
                  </div>
                </form>

                {/* Photo Upload */}
                <div className="space-y-3 border-t border-[#eae2d6] dark:border-[#2d2b36] pt-4">
                  <div className="text-xs font-semibold text-[#5a5861] dark:text-[#b5b2bf]">
                    Upload Image
                  </div>
                  <input
                    type="text"
                    maxLength={40}
                    value={photoCaption}
                    onChange={(e) => setPhotoCaption(e.target.value)}
                    placeholder="Optional photo caption..."
                    className="w-full min-h-[38px] rounded-xl border border-[#dfd6c9] dark:border-[#32303e] bg-[#faf6f0]/80 dark:bg-[#141318]/80 px-3 py-1.5 text-xs text-[#1f2024] dark:text-[#f6f4f0] focus:outline-none focus:border-[#6d5bd0]"
                  />

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />

                  <button
                    type="button"
                    disabled={isUploadingImage}
                    onClick={() => fileInputRef.current?.click()}
                    className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl border border-dashed border-[#c9bedd] dark:border-[#423b62] bg-[#f7f4fe]/70 dark:bg-[#232033] px-4 py-2.5 text-xs font-semibold text-[#5342b8] dark:text-[#c7bcff] hover:bg-[#efeafd] dark:hover:bg-[#2b2742] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {isUploadingImage
                        ? 'Preparing Photo…'
                        : 'Choose Image to Upload'}
                    </span>
                  </button>
                  <p className="text-[11px] text-[#7c7886] dark:text-[#9c99a8]">
                    Images are compressed automatically and saved locally in your
                    browser.
                  </p>
                </div>
              </div>
            )}

            {/* TAB 3: PAPER BACKGROUNDS & STICKERS */}
            {toolboxTab === 'paper-stickers' && (
              <div className="space-y-5">
                {/* Paper Textures */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5a5861] dark:text-[#b5b2bf]">
                    <Palette className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Paper Background</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {SCRAPBOOK_PAPERS.map((paper) => {
                      const active = activePage.background === paper.id;
                      return (
                        <button
                          key={paper.id}
                          type="button"
                          onClick={() => handleBackgroundChange(paper.id)}
                          className={`flex items-center gap-2 rounded-xl border p-2 text-left text-xs transition-all cursor-pointer ${
                            active
                              ? 'border-[#6d5bd0] ring-1 ring-[#6d5bd0] bg-[#f4f0fc]/50 dark:bg-[#26213d]'
                              : 'border-[#e6dfd4] dark:border-[#2d2b36] hover:bg-[#faf6f0] dark:hover:bg-[#24222d]'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="h-6 w-6 shrink-0 rounded-md border border-black/10"
                            style={{
                              background: `linear-gradient(135deg, ${paper.bgColor}, ${paper.bgSecondary})`,
                            }}
                          />
                          <span className="truncate font-medium text-[#2c2b30] dark:text-[#ece9e2]">
                            {paper.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sticker Color & Palette */}
                <div className="space-y-2.5 border-t border-[#eae2d6] dark:border-[#2d2b36] pt-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#5a5861] dark:text-[#b5b2bf]">
                      Stickers
                    </span>
                    <div className="flex items-center gap-1">
                      {SCRAPBOOK_STICKER_COLORS.map((col) => (
                        <button
                          key={col}
                          type="button"
                          onClick={() => {
                            setStickerColor(col);
                            if (selectedElement?.type === 'sticker') {
                              handleUpdateElement(selectedElement.id, {
                                stickerColor: col,
                              });
                            }
                          }}
                          aria-label={`Sticker color ${col}`}
                          className={`h-4 w-4 rounded-full border border-white/60 transition-transform cursor-pointer ${
                            stickerColor === col
                              ? 'scale-125 ring-2 ring-[#6d5bd0]'
                              : ''
                          }`}
                          style={{ backgroundColor: col }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    {SCRAPBOOK_STICKERS.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => handleAddSticker(st.id)}
                        className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0]/80 dark:bg-[#24222d] p-2 hover:bg-[#f2ebe0] dark:hover:bg-[#2e2c39] transition-colors cursor-pointer"
                      >
                        <ScrapbookStickerSvg
                          kind={st.id}
                          color={stickerColor}
                          className="h-7 w-7"
                        />
                        <span className="text-[10px] font-medium text-[#45434c] dark:text-[#ccc9d6]">
                          {st.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Selected Element Inspector */}
            {selectedElement && (
              <div className="space-y-3 border-t border-[#e5ddd2] dark:border-[#2d2b36] pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#5b49be] dark:text-[#b9acff] capitalize">
                    Selected {selectedElement.type}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteElement(selectedElement.id)}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-950/40 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>

                {/* Inline Content Edit for Selected Item */}
                {selectedElement.type === 'quote' && (
                  <div className="space-y-2">
                    <textarea
                      rows={2}
                      value={selectedElement.quoteText ?? ''}
                      onChange={(e) =>
                        handleUpdateElement(selectedElement.id, {
                          quoteText: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#dfd6c9] dark:border-[#32303e] bg-[#faf6f0]/80 dark:bg-[#141318]/80 px-3 py-1.5 text-xs text-[#1f2024] dark:text-[#f6f4f0]"
                    />
                    <input
                      type="text"
                      value={selectedElement.quoteAuthor ?? ''}
                      onChange={(e) =>
                        handleUpdateElement(selectedElement.id, {
                          quoteAuthor: e.target.value,
                        })
                      }
                      placeholder="Author"
                      className="w-full min-h-[34px] rounded-xl border border-[#dfd6c9] dark:border-[#32303e] bg-[#faf6f0]/80 dark:bg-[#141318]/80 px-3 py-1 text-xs text-[#1f2024] dark:text-[#f6f4f0]"
                    />
                  </div>
                )}

                {selectedElement.type === 'note' && (
                  <textarea
                    rows={3}
                    value={selectedElement.noteText ?? ''}
                    onChange={(e) =>
                      handleUpdateElement(selectedElement.id, {
                        noteText: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#dfd6c9] dark:border-[#32303e] bg-[#faf6f0]/80 dark:bg-[#141318]/80 px-3 py-1.5 text-xs text-[#1f2024] dark:text-[#f6f4f0]"
                  />
                )}

                {selectedElement.type === 'image' && (
                  <input
                    type="text"
                    maxLength={40}
                    value={selectedElement.imageCaption ?? ''}
                    onChange={(e) =>
                      handleUpdateElement(selectedElement.id, {
                        imageCaption: e.target.value,
                      })
                    }
                    placeholder="Photo caption..."
                    className="w-full min-h-[36px] rounded-xl border border-[#dfd6c9] dark:border-[#32303e] bg-[#faf6f0]/80 dark:bg-[#141318]/80 px-3 py-1.5 text-xs text-[#1f2024] dark:text-[#f6f4f0]"
                  />
                )}

                {selectedElement.type === 'sticker' && (
                  <div className="flex items-center gap-1.5">
                    {(['sm', 'md', 'lg'] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() =>
                          handleUpdateElement(selectedElement.id, {
                            stickerSize: sz,
                          })
                        }
                        className={`flex-1 rounded-lg border py-1 text-xs font-medium uppercase cursor-pointer ${
                          (selectedElement.stickerSize ?? 'md') === sz
                            ? 'border-[#6d5bd0] bg-[#f4f0fc] text-[#43339e]'
                            : 'border-[#e6dfd4] text-[#45434c] dark:border-[#2d2b36] dark:text-[#ccc9d6]'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                )}

                {/* Nudge, Tilt, Layering */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Move left"
                      onClick={() =>
                        handleUpdateElement(selectedElement.id, {
                          x: clampCoord(selectedElement.x - 4, 10, 90),
                        })
                      }
                      className="rounded-lg border border-[#e6dfd4] dark:border-[#2d2b36] p-1.5 hover:bg-[#f2ebe0] dark:hover:bg-[#2d2b38] cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label="Move up"
                      onClick={() =>
                        handleUpdateElement(selectedElement.id, {
                          y: clampCoord(selectedElement.y - 4, 12, 88),
                        })
                      }
                      className="rounded-lg border border-[#e6dfd4] dark:border-[#2d2b36] p-1.5 hover:bg-[#f2ebe0] dark:hover:bg-[#2d2b38] cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label="Move down"
                      onClick={() =>
                        handleUpdateElement(selectedElement.id, {
                          y: clampCoord(selectedElement.y + 4, 12, 88),
                        })
                      }
                      className="rounded-lg border border-[#e6dfd4] dark:border-[#2d2b36] p-1.5 hover:bg-[#f2ebe0] dark:hover:bg-[#2d2b38] cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label="Move right"
                      onClick={() =>
                        handleUpdateElement(selectedElement.id, {
                          x: clampCoord(selectedElement.x + 4, 10, 90),
                        })
                      }
                      className="rounded-lg border border-[#e6dfd4] dark:border-[#2d2b36] p-1.5 hover:bg-[#f2ebe0] dark:hover:bg-[#2d2b38] cursor-pointer"
                    >
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Rotate left"
                      onClick={() =>
                        handleUpdateElement(selectedElement.id, {
                          rotation: Math.max(-12, selectedElement.rotation - 3),
                        })
                      }
                      className="rounded-lg border border-[#e6dfd4] dark:border-[#2d2b36] p-1.5 hover:bg-[#f2ebe0] dark:hover:bg-[#2d2b38] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label="Rotate right"
                      onClick={() =>
                        handleUpdateElement(selectedElement.id, {
                          rotation: Math.min(12, selectedElement.rotation + 3),
                        })
                      }
                      className="rounded-lg border border-[#e6dfd4] dark:border-[#2d2b36] p-1.5 hover:bg-[#f2ebe0] dark:hover:bg-[#2d2b38] cursor-pointer"
                    >
                      <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBringToFront(selectedElement.id)}
                      className="rounded-lg border border-[#e6dfd4] dark:border-[#2d2b36] px-2 py-1 text-[11px] font-medium hover:bg-[#f2ebe0] dark:hover:bg-[#2d2b38] cursor-pointer"
                    >
                      Front
                    </button>
                  </div>
                </div>
              </div>
            )}
          </aside>
        )}

        {/* Right / Full-Stage Interactive Scrapbook Spread */}
        <div
          className={
            isPreviewMode ? 'mx-auto w-full max-w-4xl space-y-3' : 'lg:col-span-8 space-y-3'
          }
        >
          {!isPreviewMode && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#6b6873] dark:text-[#a6a3b0]">
              <span>
                Drag any quote, note, photo, or sticker to reposition it on your
                page.
              </span>
              <button
                type="button"
                onClick={handleTidyLayout}
                className="inline-flex items-center gap-1.5 font-medium text-[#5b49be] dark:text-[#b9acff] hover:underline cursor-pointer"
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tidy Layout</span>
              </button>
            </div>
          )}

          {/* Scrapbook 4:3 Canvas Board */}
          <div
            ref={boardRef}
            onClick={() => setSelectedElementId(null)}
            style={getPaperCssStyle(activePage.background)}
            className="relative aspect-[4/3] w-full min-h-[360px] overflow-hidden rounded-3xl border shadow-[0_28px_70px_-30px_rgba(31,32,36,0.22)] dark:shadow-[0_28px_70px_-30px_rgba(0,0,0,0.78)] select-none"
          >
            {/* Inner subtle scrapbook frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 sm:inset-5 rounded-2xl border"
              style={{ borderColor: paperMeta.borderColor }}
            />

            {/* Page Title & Date on Canvas */}
            <div className="pointer-events-none relative z-10 flex items-baseline justify-between gap-4 px-6 pt-5 sm:px-10 sm:pt-8">
              <h2
                className="font-serif text-base sm:text-xl md:text-2xl font-semibold truncate"
                style={{ color: paperMeta.titleColor }}
              >
                {activePage.title || 'Inspiration Scrapbook'}
              </h2>
              <span
                className="text-[10px] sm:text-xs font-medium shrink-0"
                style={{ color: paperMeta.subtleColor }}
              >
                {new Intl.DateTimeFormat('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                }).format(new Date(activePage.updatedAt || activePage.createdAt))}
              </span>
            </div>

            {/* Empty Canvas Helper */}
            {activePage.elements.length === 0 && (
              <div
                className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center"
                style={{ color: paperMeta.subtleColor }}
              >
                <p className="font-serif text-base sm:text-lg font-medium">
                  Blank scrapbook page
                </p>
                <p className="mt-1 max-w-xs text-xs sm:text-sm">
                  Add quotes, notes, photos, or stickers from the studio tools to
                  begin designing.
                </p>
              </div>
            )}

            {/* Scrapbook Elements */}
            <AnimatePresence>
              {activePage.elements.map((el) => {
                const isSelected = !isPreviewMode && selectedElementId === el.id;
                const isDragging = draggingId === el.id;
                const textStyleClass = getTextStyleClass(el.textStyle);

                return (
                  <motion.div
                    key={el.id}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.92 }
                    }
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.18 }}
                    onPointerDown={(e) => handleElementPointerDown(e, el)}
                    onPointerMove={handleElementPointerMove}
                    onPointerUp={handleElementPointerUp}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!isPreviewMode) setSelectedElementId(el.id);
                    }}
                    style={{
                      left: `${el.x}%`,
                      top: `${el.y}%`,
                      transform: `translate(-50%, -50%) rotate(${el.rotation}deg)`,
                      zIndex: isDragging
                        ? 40
                        : isSelected
                          ? 35
                          : el.type === 'sticker'
                            ? 25
                            : 15,
                    }}
                    className={`absolute touch-none ${
                      isPreviewMode
                        ? 'cursor-default'
                        : isDragging
                          ? 'cursor-grabbing'
                          : 'cursor-grab'
                    } ${
                      isSelected
                        ? 'ring-2 ring-[#6d5bd0] ring-offset-2 ring-offset-transparent rounded-xl'
                        : ''
                    }`}
                  >
                    {/* Quick Delete X on Selected Item */}
                    {isSelected && (
                      <button
                        type="button"
                        aria-label="Delete selected item"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteElement(el.id);
                        }}
                        className="absolute -right-2.5 -top-2.5 z-50 flex h-6 w-6 items-center justify-center rounded-full bg-[#1f2024] text-white shadow-md hover:bg-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    )}

                    {/* QUOTE CARD */}
                    {el.type === 'quote' && (
                      <div className="relative w-44 sm:w-56 md:w-64 rounded-2xl border border-[#e5ddd2] bg-[#fffdf9] p-3.5 sm:p-5 shadow-[0_14px_30px_-14px_rgba(20,18,28,0.22)]">
                        {/* Subtle top tape accent */}
                        <div
                          aria-hidden="true"
                          className="absolute -top-2 left-1/2 h-3.5 w-14 -translate-x-1/2 rounded-xs bg-[#6d5bd0]/22"
                        />
                        <p
                          className={`text-xs sm:text-sm md:text-[15px] leading-relaxed text-[#1f2024] ${textStyleClass}`}
                        >
                          “{el.quoteText}”
                        </p>
                        <p className="mt-2 text-[10px] sm:text-xs font-semibold text-[#5b49be]">
                          — {el.quoteAuthor}
                        </p>
                      </div>
                    )}

                    {/* PERSONAL NOTE */}
                    {el.type === 'note' &&
                      (() => {
                        const tone =
                          SCRAPBOOK_NOTE_TONES.find(
                            (t) => t.id === el.noteTone
                          ) ?? SCRAPBOOK_NOTE_TONES[0];
                        return (
                          <div
                            className="relative w-36 sm:w-48 md:w-52 rounded-xl border p-3.5 sm:p-4 shadow-[0_12px_24px_-12px_rgba(20,18,28,0.2)]"
                            style={{
                              backgroundColor: tone.bg,
                              borderColor: tone.border,
                              color: tone.text,
                            }}
                          >
                            <span
                              aria-hidden="true"
                              className="mx-auto mb-1.5 block h-2 w-2 rounded-full bg-[#d97757]"
                            />
                            <p
                              className={`text-[11px] sm:text-xs md:text-sm leading-relaxed whitespace-pre-wrap ${textStyleClass}`}
                            >
                              {el.noteText}
                            </p>
                          </div>
                        );
                      })()}

                    {/* UPLOADED IMAGE (POLAROID FRAME) */}
                    {el.type === 'image' && (
                      <div className="relative w-36 sm:w-44 md:w-52 rounded-lg border border-[#e5ddd2] bg-white p-2 sm:p-2.5 pb-3 shadow-[0_16px_32px_-14px_rgba(20,18,28,0.26)]">
                        <div
                          aria-hidden="true"
                          className="absolute -top-2 left-1/2 h-3.5 w-12 -translate-x-1/2 rounded-xs bg-[#e4a68e]/55"
                        />
                        {el.imageId && imageUrls[el.imageId] ? (
                          <img
                            src={imageUrls[el.imageId]}
                            alt={el.imageCaption || 'Scrapbook memory photo'}
                            draggable={false}
                            className="aspect-[4/3] w-full rounded-sm object-cover"
                          />
                        ) : (
                          <div className="flex aspect-[4/3] w-full items-center justify-center rounded-sm bg-[#f2ebe0] text-[11px] text-[#7c7886]">
                            Loading photo…
                          </div>
                        )}
                        {el.imageCaption && (
                          <p
                            className={`mt-2 truncate text-center text-[10px] sm:text-xs text-[#3a3840] ${textStyleClass}`}
                          >
                            {el.imageCaption}
                          </p>
                        )}
                      </div>
                    )}

                    {/* STICKER */}
                    {el.type === 'sticker' && (
                      <ScrapbookStickerSvg
                        kind={el.stickerKind ?? 'star'}
                        color={el.stickerColor ?? '#e8a838'}
                        className={
                          el.stickerSize === 'sm'
                            ? 'h-8 w-8 sm:h-10 sm:w-10 drop-shadow-sm'
                            : el.stickerSize === 'lg'
                              ? 'h-14 w-14 sm:h-16 sm:w-16 drop-shadow-sm'
                              : 'h-10 w-10 sm:h-12 sm:w-12 drop-shadow-sm'
                        }
                      />
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Subtle Footer Mark */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-3.5 sm:bottom-5 text-center font-serif text-[10px] sm:text-xs font-semibold"
              style={{ color: paperMeta.subtleColor }}
            >
              QuoteAura Scrapbook
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
