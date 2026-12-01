import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Copy,
  Download,
  Lock,
  MailOpen,
  QrCode,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  Quote,
  SecretMessagePayload,
  SecretMessageThemeId,
} from '../types/quote';
import {
  SECRET_MESSAGE_THEMES,
  decodeSecretMessagePayload,
  downloadSecretMessageCardPng,
  encodeSecretMessagePayload,
  generateSecretQrDataUrl,
} from '../utils/creativeCanvas';
import { copyTextToClipboard } from '../utils/share';

interface SecretMessageViewProps {
  allQuotes: Quote[];
  currentHomeQuote: Quote;
  savedMessages: SecretMessagePayload[];
  incomingSecret: SecretMessagePayload | null;
  onClearIncomingSecret: () => void;
  onSaveSecretMessage: (payload: SecretMessagePayload) => void;
  onDeleteSecretMessage: (id: string) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'error') => void;
}

export const SecretMessageView: React.FC<SecretMessageViewProps> = ({
  allQuotes,
  currentHomeQuote,
  savedMessages,
  incomingSecret,
  onClearIncomingSecret,
  onSaveSecretMessage,
  onDeleteSecretMessage,
  onNotify,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [selectedQuoteId, setSelectedQuoteId] = useState(currentHomeQuote.id);
  const [personalMessage, setPersonalMessage] = useState('');
  const [senderName, setSenderName] = useState('');
  const [themeId, setThemeId] =
    useState<SecretMessageThemeId>('velvet-lavender');

  const [activeCreated, setActiveCreated] =
    useState<SecretMessagePayload | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
  const [pasteEncodedInput, setPasteEncodedInput] = useState('');

  const selectedQuote = useMemo(
    () => allQuotes.find((q) => q.id === selectedQuoteId) ?? currentHomeQuote,
    [allQuotes, selectedQuoteId, currentHomeQuote]
  );

  const shareUrlFor = (payload: SecretMessagePayload) => {
    const encoded = encodeSecretMessagePayload(payload);
    if (typeof window === 'undefined') return `#secret=${encoded}`;
    return `${window.location.origin}${window.location.pathname}#secret=${encoded}`;
  };

  useEffect(() => {
    if (!activeCreated) {
      setQrDataUrl(null);
      return;
    }
    const url = shareUrlFor(activeCreated);
    let cancelled = false;
    void generateSecretQrDataUrl(url).then((dataUrl) => {
      if (!cancelled) {
        setQrDataUrl(dataUrl);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeCreated]);

  useEffect(() => {
    if (incomingSecret) {
      setIsEnvelopeOpen(false);
    }
  }, [incomingSecret]);

  const handleSealSecret = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personalMessage.trim()) return;
    const payload: SecretMessagePayload = {
      id: `sec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      quoteText: selectedQuote.text,
      quoteAuthor: selectedQuote.author,
      quoteCategory: selectedQuote.category,
      personalMessage: personalMessage.trim(),
      senderName: senderName.trim() || 'A thoughtful friend',
      themeId,
      createdAt: new Date().toISOString(),
    };
    onSaveSecretMessage(payload);
    setActiveCreated(payload);
    setPersonalMessage('');
    onNotify('Secret quote sealed with QR code & shareable link!', 'success');
  };

  const handleCopyShareLink = async (payload: SecretMessagePayload) => {
    const url = shareUrlFor(payload);
    const ok = await copyTextToClipboard(url);
    if (ok) {
      onNotify('Secret message link copied to clipboard!', 'success');
    } else {
      onNotify('Could not copy link automatically.', 'error');
    }
  };

  const handleOpenPastedSecret = () => {
    const decoded = decodeSecretMessagePayload(pasteEncodedInput);
    if (!decoded) {
      onNotify('That code or link did not contain a valid secret quote.', 'error');
      return;
    }
    setActiveCreated(null);
    onSaveSecretMessage(decoded);
    setPasteEncodedInput('');
    if (typeof window !== 'undefined') {
      window.location.hash = `secret=${encodeSecretMessagePayload(decoded)}`;
    }
    onNotify('Secret envelope loaded—tap to unseal!', 'success');
  };

  // Sealed Envelope Reveal Mode (when visiting #secret=... link)
  if (incomingSecret) {
    const theme = SECRET_MESSAGE_THEMES[incomingSecret.themeId];
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
            A Secret Quote Arrived
          </h1>
          <button
            type="button"
            onClick={onClearIncomingSecret}
            className="rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] px-3 py-1.5 text-xs font-medium text-[#4a4752] dark:text-[#c7c3d1] hover:bg-[#f4eee5] dark:hover:bg-[#262430] cursor-pointer"
          >
            Create Your Own
          </button>
        </div>

        <div
          className="rounded-3xl border p-8 sm:p-12 text-center space-y-6 shadow-md"
          style={{
            background: `linear-gradient(135deg, ${theme.bgStart}, ${theme.bgEnd})`,
            borderColor: `${theme.accent}44`,
          }}
        >
          {!isEnvelopeOpen ? (
            <div className="space-y-5 py-6">
              <motion.button
                type="button"
                onClick={() => setIsEnvelopeOpen(true)}
                whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                className="mx-auto flex h-28 w-28 items-center justify-center rounded-full shadow-lg cursor-pointer"
                style={{ backgroundColor: theme.accent, color: '#ffffff' }}
                aria-label="Open sealed secret quote message"
              >
                <Lock className="h-11 w-11" aria-hidden="true" />
              </motion.button>
              <div className="space-y-1.5">
                <p
                  className="font-serif text-2xl font-semibold"
                  style={{ color: theme.text }}
                >
                  From {incomingSecret.senderName}
                </p>
                <p className="text-sm" style={{ color: theme.muted }}>
                  Tap to break the seal and read your private quote & note.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEnvelopeOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium text-white cursor-pointer"
                style={{ backgroundColor: theme.accent }}
              >
                <MailOpen className="h-4 w-4" aria-hidden="true" />
                <span>Unseal Message</span>
              </button>
            </div>
          ) : (
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl p-6 sm:p-8 text-left space-y-5"
              style={{ backgroundColor: theme.cardFill }}
            >
              <span
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em]"
                style={{ color: theme.accent }}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Secret Quote Message</span>
              </span>

              <blockquote
                className="font-serif text-2xl leading-relaxed"
                style={{ color: theme.text }}
              >
                “{incomingSecret.quoteText}”
              </blockquote>
              <p className="text-sm font-medium" style={{ color: theme.muted }}>
                — {incomingSecret.quoteAuthor}
              </p>

              <div
                className="rounded-xl p-4 space-y-1"
                style={{ backgroundColor: `${theme.accent}14` }}
              >
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.06em]"
                  style={{ color: theme.accent }}
                >
                  Personal Note from {incomingSecret.senderName}
                </p>
                <p
                  className="text-sm leading-relaxed whitespace-pre-wrap"
                  style={{ color: theme.text }}
                >
                  {incomingSecret.personalMessage}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const ok = downloadSecretMessageCardPng(incomingSecret);
                    onNotify(
                      ok ? 'Secret card downloaded!' : 'Export failed.',
                      ok ? 'success' : 'error'
                    );
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium text-white cursor-pointer"
                  style={{ backgroundColor: theme.accent }}
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download Card PNG</span>
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
          Secret Quote Message
        </h1>
        <p className="mx-auto max-w-2xl text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
          Pair a meaningful quote with a personal note sealed inside a shareable
          URL link, scannable QR code, and keepsake card.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Composer */}
        <form
          onSubmit={handleSealSecret}
          className="lg:col-span-6 rounded-3xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-6 space-y-4"
        >
          <div className="space-y-1.5">
            <label
              htmlFor="secret-quote-select"
              className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6c6876] dark:text-[#9c98a8]"
            >
              1. Pick a Quote
            </label>
            <select
              id="secret-quote-select"
              value={selectedQuote.id}
              onChange={(e) => setSelectedQuoteId(e.target.value)}
              className="w-full rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#22202b] px-3 py-2.5 text-xs text-[#1f2024] dark:text-[#f6f4f0]"
            >
              {allQuotes.slice(0, 65).map((q) => (
                <option key={q.id} value={q.id}>
                  “{q.text.slice(0, 56)}...” — {q.author}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="secret-note-input"
              className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6c6876] dark:text-[#9c98a8]"
            >
              2. Personal Message
            </label>
            <textarea
              id="secret-note-input"
              rows={3}
              required
              value={personalMessage}
              onChange={(e) => setPersonalMessage(e.target.value)}
              placeholder="Write encouragement, a thank-you, or a note for whoever opens this seal..."
              className="w-full rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#22202b] px-3.5 py-2.5 text-sm text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="secret-sender-input"
              className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6c6876] dark:text-[#9c98a8]"
            >
              3. Signed From (Optional)
            </label>
            <input
              id="secret-sender-input"
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="Your name or nickname"
              className="w-full rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#22202b] px-3.5 py-2 text-sm text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691]"
            />
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6c6876] dark:text-[#9c98a8]">
              4. Envelope Theme
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(SECRET_MESSAGE_THEMES) as SecretMessageThemeId[]).map(
                (tId) => {
                  const t = SECRET_MESSAGE_THEMES[tId];
                  return (
                    <button
                      key={tId}
                      type="button"
                      onClick={() => setThemeId(tId)}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium cursor-pointer ${
                        themeId === tId
                          ? 'border-[#6d5bd0] bg-[#efeafd] text-[#4e3db2] dark:bg-[#2a2444] dark:text-[#cfc5ff]'
                          : 'border-[#e5ddd2] dark:border-[#2d2b36] text-[#4a4752] dark:text-[#c7c3d1]'
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full shrink-0"
                        style={{ backgroundColor: t.accent }}
                      />
                      <span className="truncate">{t.name}</span>
                    </button>
                  );
                }
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={!personalMessage.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] px-5 py-2.5 text-sm font-medium text-white transition-colors cursor-pointer disabled:opacity-50"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Seal Secret Quote & Generate QR</span>
          </button>

          <p className="text-[11px] leading-relaxed text-[#7a7585] dark:text-[#9c98a8]">
            Messages are encoded directly inside the generated URL fragment
            (#secret=...)—no external server stores your private notes.
          </p>
        </form>

        {/* Shareable Result + QR Panel */}
        <div className="lg:col-span-6 space-y-5">
          {activeCreated ? (
            <div className="rounded-3xl border border-[#d9ccf4] dark:border-[#3f3566] bg-[#fffdf9]/95 dark:bg-[#1c1b25]/95 p-6 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#efeafd] dark:bg-[#2a2444] px-2.5 py-1 text-xs font-semibold text-[#5b49be] dark:text-[#b9acff]">
                  <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sealed & Ready to Share</span>
                </span>
                <span className="text-xs text-[#6c6876] dark:text-[#9c98a8]">
                  From {activeCreated.senderName}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-5">
                {qrDataUrl && (
                  <div className="shrink-0 rounded-2xl border border-[#e5ddd2] bg-[#fffdf9] p-3">
                    <img
                      src={qrDataUrl}
                      alt="Scannable QR code for this secret quote message"
                      className="h-36 w-36"
                    />
                  </div>
                )}

                <div className="space-y-3 flex-1 min-w-0">
                  <p className="font-serif text-base italic text-[#1f2024] dark:text-[#f6f4f0]">
                    “{activeCreated.quoteText}”
                  </p>
                  <p className="text-xs text-[#5a5861] dark:text-[#b5b2bf]">
                    Note: {activeCreated.personalMessage}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyShareLink(activeCreated)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] px-4 py-2 text-xs font-medium text-white cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Secret Link</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const ok = downloadSecretMessageCardPng(activeCreated);
                    onNotify(
                      ok ? 'Secret card downloaded as PNG!' : 'Export failed.',
                      ok ? 'success' : 'error'
                    );
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] px-4 py-2 text-xs font-medium text-[#4a4752] dark:text-[#c7c3d1] hover:bg-[#f4eee5] dark:hover:bg-[#262430] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download Card PNG</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-6 text-center space-y-2">
              <Lock
                className="mx-auto h-8 w-8 text-[#6d5bd0] dark:text-[#b9acff]"
                aria-hidden="true"
              />
              <p className="font-serif text-lg font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                Preview & QR Code Appear Here
              </p>
              <p className="text-xs text-[#6c6876] dark:text-[#9c98a8]">
                Write a personal note on the left to seal your quote with a
                custom link and QR code.
              </p>
            </div>
          )}

          {/* Open a Received Secret Link */}
          <div className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-4 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#6c6876] dark:text-[#9c98a8]">
              Received a Secret Code or Hash?
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={pasteEncodedInput}
                onChange={(e) => setPasteEncodedInput(e.target.value)}
                placeholder="Paste #secret=... fragment or link"
                className="flex-1 rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#22202b] px-3 py-2 text-xs text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691]"
              />
              <button
                type="button"
                onClick={handleOpenPastedSecret}
                className="rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] px-3.5 py-2 text-xs font-medium text-white cursor-pointer"
              >
                Open
              </button>
            </div>
          </div>

          {/* Saved History */}
          {savedMessages.length > 0 && (
            <div className="space-y-2.5">
              <h2 className="font-serif text-lg font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                Recently Sealed ({savedMessages.length})
              </h2>
              <div className="space-y-2">
                {savedMessages.slice(0, 6).map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9] dark:bg-[#1c1b23] p-3.5 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveCreated(msg)}
                      className="min-w-0 text-left flex-1 cursor-pointer"
                    >
                      <p className="truncate text-xs font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                        “{msg.quoteText}”
                      </p>
                      <p className="truncate text-[11px] text-[#6c6876] dark:text-[#9c98a8]">
                        Note: {msg.personalMessage}
                      </p>
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleCopyShareLink(msg)}
                        aria-label="Copy link"
                        className="rounded-lg p-1.5 text-[#5b49be] hover:bg-[#efeafd] dark:text-[#b9acff] dark:hover:bg-[#2a2444] cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSecretMessage(msg.id)}
                        aria-label="Delete sealed message"
                        className="rounded-lg p-1.5 text-[#8a8691] hover:text-[#c94a4a] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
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
