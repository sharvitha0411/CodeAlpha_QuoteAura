import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Copy,
  Download,
  Mail,
  MessageCircle,
  Palette,
  Share2,
  X,
} from 'lucide-react';
import { Quote, ThemeMode } from '../types/quote';
import {
  QUOTE_CARD_THEMES,
  QuoteCardThemeId,
  downloadQuoteCardPng,
  formatQuoteForShare,
  getSocialShareUrls,
  renderQuoteCardBlob,
  renderQuoteCardDataUrl,
} from '../utils/share';
import { isNativePlatform, nativeShareQuote } from '../utils/nativeAndroid';

interface ShareModalProps {
  quote: Quote | null;
  theme: ThemeMode;
  onClose: () => void;
  onCopy: (quote: Quote) => void;
  onNotify: (message: string, tone: 'success' | 'info' | 'error') => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  quote,
  theme,
  onClose,
  onCopy,
  onNotify,
}) => {
  const [cardTheme, setCardTheme] = useState<QuoteCardThemeId>(() =>
    theme === 'dark' ? 'twilight-lavender' : 'warm-cream'
  );
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [isGeneratingPreview, setIsGeneratingPreview] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  // Sync default card theme when app theme changes before opening
  useEffect(() => {
    if (quote) {
      setCardTheme(theme === 'dark' ? 'twilight-lavender' : 'warm-cream');
    }
  }, [quote, theme]);

  useEffect(() => {
    if (!quote) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [quote, onClose]);

  useEffect(() => {
    if (!quote) {
      setPreviewDataUrl(null);
      setIsGeneratingPreview(false);
      return;
    }

    let cancelled = false;
    setIsGeneratingPreview(true);
    const frameId = window.requestAnimationFrame(() => {
      if (cancelled) return;
      const nextUrl = renderQuoteCardDataUrl(quote, cardTheme);
      setPreviewDataUrl(nextUrl);
      setIsGeneratingPreview(false);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frameId);
    };
  }, [quote, cardTheme]);

  const activeThemeConfig = useMemo(
    () =>
      QUOTE_CARD_THEMES.find((t) => t.id === cardTheme) ?? QUOTE_CARD_THEMES[0],
    [cardTheme]
  );

  const handleNativeShare = async () => {
    if (!quote || isSharing) return;

    setIsSharing(true);
    try {
      if (isNativePlatform()) {
        const sharedNative = await nativeShareQuote(quote);
        if (sharedNative) {
          onNotify('Quote shared!', 'success');
          onClose();
          return;
        }
      }

      if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
        onCopy(quote);
        return;
      }

      const shareText = formatQuoteForShare(quote);
      const blob = await renderQuoteCardBlob(quote, cardTheme);

      if (blob && typeof File !== 'undefined') {
        const file = new File([blob], `quoteaura-${quote.id}.png`, {
          type: 'image/png',
        });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({
            title: `Quote by ${quote.author}`,
            text: shareText,
            files: [file],
          });
          onNotify('Quote card shared!', 'success');
          onClose();
          return;
        }
      }

      await navigator.share({
        title: `Quote by ${quote.author}`,
        text: shareText,
      });
      onNotify('Quote shared successfully.', 'success');
      onClose();
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        onNotify('Native share unavailable here. Try saving the PNG or copying.', 'info');
      }
    } finally {
      setIsSharing(false);
    }
  };

  const handleDownloadImage = () => {
    if (!quote) return;
    const ok = downloadQuoteCardPng(quote, cardTheme);
    if (ok) {
      onNotify('Quote image card saved!', 'success');
    } else {
      onNotify('Unable to generate quote image.', 'error');
    }
  };

  const shareUrls = quote ? getSocialShareUrls(quote) : null;
  const supportsNativeShare =
    isNativePlatform() ||
    (typeof navigator !== 'undefined' && typeof navigator.share === 'function');

  return (
    <AnimatePresence>
      {quote && shareUrls && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 pt-[calc(1rem+var(--app-safe-top,0px))] pb-[calc(1rem+var(--app-safe-bottom,0px))] overflow-y-auto"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#141318]/60 backdrop-blur-xs"
          />

          {/* Modal Panel */}
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 my-auto w-full max-w-xl rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] p-5 sm:p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2
                  id="share-dialog-title"
                  className="font-serif text-xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]"
                >
                  Create & Share Quote Card
                </h2>
                <p className="text-xs text-[#6b6873] dark:text-[#a6a3b0]">
                  Pick a visual theme, save as an image, or share directly.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close share dialog"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#6b6873] hover:bg-[#f4eee5] hover:text-[#1f2024] dark:text-[#a6a3b0] dark:hover:bg-[#24222d] dark:hover:text-[#f6f4f0] active:scale-[0.95] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Live Card Preview */}
            <div className="relative mt-4 overflow-hidden rounded-2xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#141318]">
              {isGeneratingPreview && !previewDataUrl ? (
                <div className="flex aspect-[4/3] w-full animate-pulse items-center justify-center bg-[#f4eee5] dark:bg-[#211f2a]">
                  <span className="text-xs font-medium text-[#6b6873] dark:text-[#a6a3b0]">
                    Rendering quote card...
                  </span>
                </div>
              ) : previewDataUrl ? (
                <motion.img
                  key={`${quote.id}-${cardTheme}`}
                  initial={{ opacity: 0.65 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.18 }}
                  src={previewDataUrl}
                  alt={`Preview of quote card for ${quote.author} in ${activeThemeConfig.name} theme`}
                  className="block w-full aspect-[4/3] object-cover"
                />
              ) : (
                <div
                  className="flex aspect-[4/3] flex-col justify-between p-6"
                  style={{
                    background: `linear-gradient(135deg, ${activeThemeConfig.bgStart}, ${activeThemeConfig.bgEnd})`,
                    color: activeThemeConfig.textColor,
                  }}
                >
                  <span
                    className="text-xs font-semibold"
                    style={{ color: activeThemeConfig.categoryColor }}
                  >
                    {quote.category}
                  </span>
                  <p className="font-serif text-lg leading-relaxed">
                    “{quote.text}”
                  </p>
                  <div className="flex items-center justify-between text-xs">
                    <span style={{ color: activeThemeConfig.authorColor }}>
                      — {quote.author}
                    </span>
                    <span style={{ color: activeThemeConfig.footerColor }}>
                      QuoteAura
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Card Theme Selector */}
            <div className="mt-4">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#5a5861] dark:text-[#b5b2bf]">
                <Palette className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Card Theme</span>
              </div>
              <div
                role="radiogroup"
                aria-label="Quote card theme"
                className="mt-2 flex items-center gap-2 overflow-x-auto pb-1"
              >
                {QUOTE_CARD_THEMES.map((item) => {
                  const selected = cardTheme === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setCardTheme(item.id)}
                      className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] active:scale-[0.97] ${
                        selected
                          ? 'border-[#6d5bd0] bg-[#efeafd] text-[#3a2d88] dark:border-[#8f7ee8] dark:bg-[#2a2444] dark:text-[#efeafd]'
                          : 'border-[#e6dfd4] bg-[#faf6f0] text-[#3a3840] hover:border-[#cfc4b6] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#d2ceda]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="h-4 w-4 rounded-full border border-black/15 dark:border-white/20 shrink-0"
                        style={{
                          background: `linear-gradient(135deg, ${item.swatchStart}, ${item.swatchEnd})`,
                        }}
                      />
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary Card Save / Native Share Actions */}
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleDownloadImage}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] dark:bg-[#7c6be6] dark:hover:bg-[#6d5bd0] px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:-translate-y-[1px] active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Save Quote Image</span>
              </button>

              {supportsNativeShare ? (
                <button
                  type="button"
                  onClick={handleNativeShare}
                  disabled={isSharing}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-4 py-2.5 text-sm font-medium text-[#2c2b30] dark:text-[#ece9e2] hover:bg-[#f2ebe0] dark:hover:bg-[#2e2c39] hover:-translate-y-[1px] active:scale-[0.98] transition-all duration-150 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                >
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  <span>{isSharing ? 'Preparing...' : 'Share via Device'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onCopy(quote);
                    onClose();
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-4 py-2.5 text-sm font-medium text-[#2c2b30] dark:text-[#ece9e2] hover:bg-[#f2ebe0] dark:hover:bg-[#2e2c39] hover:-translate-y-[1px] active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy Quote Text</span>
                </button>
              )}
            </div>

            {/* Secondary Copy & Social Share Fallbacks */}
            <div
              className={`mt-2.5 grid grid-cols-2 gap-2 ${
                supportsNativeShare ? 'sm:grid-cols-5' : 'sm:grid-cols-4'
              }`}
            >
              {supportsNativeShare && (
                <button
                  type="button"
                  onClick={() => {
                    onCopy(quote);
                    onClose();
                  }}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-3 py-2 text-xs font-medium text-[#2c2b30] dark:text-[#ece9e2] hover:bg-[#f2ebe0] dark:hover:bg-[#2e2c39] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy</span>
                </button>
              )}

              <a
                href={shareUrls.x}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-3 py-2 text-xs font-medium text-[#2c2b30] dark:text-[#ece9e2] hover:bg-[#f2ebe0] dark:hover:bg-[#2e2c39] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>X</span>
              </a>

              <a
                href={shareUrls.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-3 py-2 text-xs font-medium text-[#2c2b30] dark:text-[#ece9e2] hover:bg-[#f2ebe0] dark:hover:bg-[#2e2c39] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>

              <a
                href={shareUrls.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-3 py-2 text-xs font-medium text-[#2c2b30] dark:text-[#ece9e2] hover:bg-[#f2ebe0] dark:hover:bg-[#2e2c39] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>LinkedIn</span>
              </a>

              <a
                href={shareUrls.email}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-3 py-2 text-xs font-medium text-[#2c2b30] dark:text-[#ece9e2] hover:bg-[#f2ebe0] dark:hover:bg-[#2e2c39] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Email</span>
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
