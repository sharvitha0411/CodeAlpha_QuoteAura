import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { PenLine, Plus, Trash2, X } from 'lucide-react';
import { QUOTE_CATEGORIES } from '../data/quotes';
import { Quote, QuoteCategory } from '../types/quote';

interface CustomQuoteSectionProps {
  customQuotes: Quote[];
  existingQuotes: Quote[];
  onAddCustomQuote: (input: {
    text: string;
    author: string;
    category: QuoteCategory;
  }) => void;
  onDeleteCustomQuote: (id: string) => void;
  onSelectQuote: (quote: Quote) => void;
}

interface FormErrors {
  text?: string;
  author?: string;
  category?: string;
}

const MAX_QUOTE_LENGTH = 360;
const MAX_AUTHOR_LENGTH = 80;

export const CustomQuoteSection: React.FC<CustomQuoteSectionProps> = ({
  customQuotes,
  existingQuotes,
  onAddCustomQuote,
  onDeleteCustomQuote,
  onSelectQuote,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [quoteText, setQuoteText] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [category, setCategory] = useState<QuoteCategory>('Motivation');
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    const trimmedText = quoteText.trim();
    const trimmedAuthor = authorName.trim();

    if (!trimmedText) {
      nextErrors.text = 'Please enter the quote text.';
    } else if (trimmedText.length < 6) {
      nextErrors.text = 'Quote text should be at least 6 characters long.';
    } else if (trimmedText.length > MAX_QUOTE_LENGTH) {
      nextErrors.text = `Quote text cannot exceed ${MAX_QUOTE_LENGTH} characters.`;
    }

    if (!trimmedAuthor) {
      nextErrors.author = 'Please enter the author name.';
    } else if (trimmedAuthor.length < 2) {
      nextErrors.author = 'Author name should be at least 2 characters.';
    } else if (trimmedAuthor.length > MAX_AUTHOR_LENGTH) {
      nextErrors.author = `Author name cannot exceed ${MAX_AUTHOR_LENGTH} characters.`;
    }

    if (!QUOTE_CATEGORIES.includes(category)) {
      nextErrors.category = 'Please choose a valid category.';
    }

    if (!nextErrors.text && !nextErrors.author) {
      const normalizedText = trimmedText.toLowerCase();
      const normalizedAuthor = trimmedAuthor.toLowerCase();
      const duplicate = existingQuotes.some(
        (q) =>
          q.text.trim().toLowerCase() === normalizedText &&
          q.author.trim().toLowerCase() === normalizedAuthor
      );
      if (duplicate) {
        nextErrors.text = 'This quote by the same author is already in your collection.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    onAddCustomQuote({
      text: quoteText.trim(),
      author: authorName.trim(),
      category,
    });

    setQuoteText('');
    setAuthorName('');
    setCategory('Motivation');
    setErrors({});
    setIsFormOpen(false);
  };

  const handleCancel = () => {
    setErrors({});
    setIsFormOpen(false);
  };

  return (
    <section
      aria-labelledby="custom-quote-heading"
      className="rounded-[26px] border border-[#e6dae2] dark:border-[#2e293d] bg-[#fffcf7]/90 dark:bg-[#1b1826]/88 p-6 sm:p-8 backdrop-blur-md shadow-[0_18px_48px_-26px_rgba(74,52,118,0.14)] dark:shadow-[0_18px_48px_-26px_rgba(0,0,0,0.65)]"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#5e41b3] dark:text-[#c4b5fd]">
            <PenLine className="h-3.5 w-3.5 text-[#c99442] dark:text-[#e2b86d]" aria-hidden="true" />
            <span>Personal Collection</span>
            {customQuotes.length > 0 && (
              <span className="font-normal text-[#736583] dark:text-[#a69eb9] tabular-nums">
                · {customQuotes.length} saved
              </span>
            )}
          </div>
          <h2
            id="custom-quote-heading"
            className="font-serif text-2xl sm:text-[1.7rem] font-semibold tracking-tight text-[#241934] dark:text-[#f6f4f0] text-balance"
          >
            Add Your Own Quote
          </h2>
          <p className="text-sm text-[#5c4f6c] dark:text-[#b7afc9]">
            Save meaningful lines from your reading or thoughts directly into your
            QuoteAura collection.
          </p>
        </div>

        <button
          type="button"
          onClick={() => (isFormOpen ? handleCancel() : setIsFormOpen(true))}
          aria-expanded={isFormOpen}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d4ec4] dark:focus-visible:ring-[#b7a3f5] hover:-translate-y-[1px] active:scale-[0.98] ${
            isFormOpen
              ? 'border border-[#e5dad4] bg-[#faf4ee] text-[#3e324f] hover:bg-[#f2e8df] dark:border-[#2f2a3e] dark:bg-[#242032] dark:text-[#e2dceb] dark:hover:bg-[#2d283f]'
              : 'text-white shadow-[0_10px_22px_-8px_rgba(88,55,170,0.48)] hover:shadow-[0_14px_26px_-8px_rgba(88,55,170,0.62)]'
          }`}
          style={
            isFormOpen
              ? undefined
              : {
                  background:
                    'linear-gradient(135deg, #7454c7 0%, #5637aa 100%)',
                }
          }
        >
          {isFormOpen ? (
            <>
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Close Form</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Custom Quote</span>
            </>
          )}
        </button>
      </div>

      {/* Collapsible Validated Form */}
      <AnimatePresence initial={false}>
        {isFormOpen && (
          <motion.form
            key="custom-quote-form"
            onSubmit={handleSubmit}
            noValidate
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -8 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -6 }
            }
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 space-y-4 rounded-2xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0]/85 dark:bg-[#141318]/65 p-5 sm:p-6"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="custom-quote-text"
                  className="block text-xs font-semibold text-[#2c2b30] dark:text-[#ece9e2]"
                >
                  Quote Text
                </label>
                <span className="text-[11px] tabular-nums text-[#6b6873] dark:text-[#9c98a8]">
                  {quoteText.trim().length} / {MAX_QUOTE_LENGTH}
                </span>
              </div>
              <textarea
                id="custom-quote-text"
                rows={3}
                value={quoteText}
                onChange={(e) => {
                  setQuoteText(e.target.value);
                  if (errors.text) setErrors((prev) => ({ ...prev, text: undefined }));
                }}
                placeholder="Write a quote that inspires you..."
                aria-invalid={Boolean(errors.text)}
                aria-describedby={errors.text ? 'custom-quote-text-error' : undefined}
                className="mt-1.5 w-full rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] px-3.5 py-2.5 text-sm text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691] focus:border-[#6d5bd0] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]/20 dark:focus:border-[#a798f5]"
              />
              {errors.text && (
                <p
                  id="custom-quote-text-error"
                  className="mt-1.5 text-xs font-medium text-[#b45338] dark:text-[#f4a98e]"
                >
                  {errors.text}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="custom-quote-author"
                  className="block text-xs font-semibold text-[#2c2b30] dark:text-[#ece9e2]"
                >
                  Author Name
                </label>
                <input
                  id="custom-quote-author"
                  type="text"
                  value={authorName}
                  onChange={(e) => {
                    setAuthorName(e.target.value);
                    if (errors.author)
                      setErrors((prev) => ({ ...prev, author: undefined }));
                  }}
                  placeholder="e.g. Maya Angelou or Yourself"
                  aria-invalid={Boolean(errors.author)}
                  aria-describedby={
                    errors.author ? 'custom-quote-author-error' : undefined
                  }
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] px-3.5 text-sm text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691] focus:border-[#6d5bd0] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]/20 dark:focus:border-[#a798f5]"
                />
                {errors.author && (
                  <p
                    id="custom-quote-author-error"
                    className="mt-1.5 text-xs font-medium text-[#b45338] dark:text-[#f4a98e]"
                  >
                    {errors.author}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="custom-quote-category"
                  className="block text-xs font-semibold text-[#2c2b30] dark:text-[#ece9e2]"
                >
                  Category
                </label>
                <select
                  id="custom-quote-category"
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value as QuoteCategory);
                    if (errors.category)
                      setErrors((prev) => ({ ...prev, category: undefined }));
                  }}
                  aria-invalid={Boolean(errors.category)}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] px-3.5 text-sm text-[#1f2024] dark:text-[#f6f4f0] focus:border-[#6d5bd0] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]/20 cursor-pointer"
                >
                  {QUOTE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="mt-1.5 text-xs font-medium text-[#b45338] dark:text-[#f4a98e]">
                    {errors.category}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleCancel}
                className="inline-flex min-h-[42px] items-center rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] px-4 py-2 text-xs sm:text-sm font-medium text-[#3a3840] dark:text-[#e3e0ea] hover:bg-[#f2ebe0] dark:hover:bg-[#24222d] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] dark:bg-[#7c6be6] dark:hover:bg-[#6d5bd0] px-5 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
              >
                Save Quote
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Saved Custom Quotes List */}
      {customQuotes.length > 0 && (
        <div className="mt-6 space-y-3 border-t border-[#eae3d9] dark:border-[#2d2b36] pt-5">
          <p className="text-xs font-medium text-[#6b6873] dark:text-[#a6a3b0]">
            Your Saved Custom Quotes
          </p>

          <div className="space-y-2.5">
            {customQuotes.map((quote) => (
              <div
                key={quote.id}
                className="flex flex-col gap-3 rounded-2xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0]/75 dark:bg-[#16151c]/70 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#6b6873] dark:text-[#a6a3b0]">
                    <span className="font-semibold text-[#5b49be] dark:text-[#b9acff]">
                      {quote.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[#b45338] dark:text-[#f4a98e]">
                      Your Quote
                    </span>
                  </div>

                  <p className="font-serif text-base sm:text-lg leading-snug text-[#1f2024] dark:text-[#f6f4f0]">
                    “{quote.text}”
                  </p>
                  <p className="text-xs font-medium text-[#5a5861] dark:text-[#b5b2bf]">
                    — {quote.author}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectQuote(quote)}
                    className="inline-flex min-h-[38px] items-center rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] px-3 py-1.5 text-xs font-medium text-[#5b49be] dark:text-[#b9acff] hover:bg-[#efeafd] dark:hover:bg-[#292440] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Display
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteCustomQuote(quote.id)}
                    aria-label={`Delete custom quote by ${quote.author}`}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-medium text-[#a5482e] hover:bg-[#fdf0ea] dark:text-[#f6b8a2] dark:hover:bg-[#32221e] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
