import { useEffect, useState } from 'react';
import { ArrowUp, ChevronRight } from 'lucide-react';
import { SUGGESTED_QUESTIONS } from '../data/panelists';

const ROTATION_INTERVAL_MS = 5500;

export default function QuestionComposer({
  activeChar,
  activeCharId,
  inputText,
  onInputChange,
  onSubmit,
  onAskPrompt,
  isLoading,
}) {
  const [promptIndex, setPromptIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || isLoading || inputText.trim().length > 0) return undefined;

    const mediaQuery =
      typeof window !== 'undefined' && window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    if (mediaQuery?.matches) return undefined;

    const timer = window.setInterval(() => {
      setPromptIndex((prev) => (prev + 1) % SUGGESTED_QUESTIONS.length);
    }, ROTATION_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isPaused, isLoading, inputText]);

  const currentPrompt = SUGGESTED_QUESTIONS[promptIndex];
  const firstName = activeChar.name.split(' ')[0];
  const submitLabel = activeCharId === 'all' ? 'Ask panel' : `Ask ${firstName}`;
  const inputPlaceholder =
    activeCharId === 'all' ? 'Ask the panel...' : `Ask ${firstName}...`;

  const handleNextPrompt = () => {
    setPromptIndex((prev) => (prev + 1) % SUGGESTED_QUESTIONS.length);
  };

  return (
    <div
      id="question-composer"
      className="shrink-0 border-t border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-4 sm:px-6 pt-3 pb-4"
    >
      <div className="max-w-[560px] mx-auto w-full">
        {/* Single rotating example question */}
        <div
          className="flex items-center justify-between gap-2 mb-2 min-h-[40px] pl-1"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
        >
          <button
            type="button"
            disabled={isLoading}
            onClick={() => onAskPrompt(currentPrompt)}
            className="group flex-1 min-w-0 text-left rounded-lg px-2 py-1 text-[13px] leading-[1.4] transition-colors duration-150 hover:bg-[var(--accent-gold-tint)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8962E]/40 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="font-semibold text-[var(--accent-gold-ink)] mr-1.5">
              Try asking:
            </span>
            <span
              key={promptIndex}
              className="prompt-reveal inline text-[var(--ink-primary)] group-hover:text-[var(--accent-gold-ink)] transition-colors duration-150"
            >
              {currentPrompt}
            </span>
          </button>

          <div className="flex items-center gap-1 shrink-0">
            <span
              className="text-[13px] text-[var(--ink-secondary)] tabular-nums select-none"
              aria-live="off"
            >
              {promptIndex + 1}/{SUGGESTED_QUESTIONS.length}
            </span>
            <button
              type="button"
              onClick={handleNextPrompt}
              disabled={isLoading}
              aria-label="Show next example question"
              title="Next example question"
              className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8962E]/40 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Compact unified question input */}
        <form
          onSubmit={onSubmit}
          className="flex items-center gap-2 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-strong)] p-1.5 pl-4 shadow-[0_2px_10px_rgba(17,21,28,0.05)] focus-within:border-[var(--accent-gold)] focus-within:ring-2 focus-within:ring-[#C8962E]/20 transition-[border-color,box-shadow] duration-200"
        >
          <label htmlFor="chatInput" className="sr-only">
            {inputPlaceholder}
          </label>
          <input
            id="chatInput"
            name="chatInput"
            type="text"
            value={inputText}
            onChange={(e) => onInputChange(e.target.value)}
            placeholder={inputPlaceholder}
            disabled={isLoading}
            className="flex-1 min-w-0 bg-transparent py-2 text-[15px] leading-snug text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)] focus:outline-none disabled:opacity-60"
          />
          <button
            id="askSubmitButton"
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[15px] font-medium transition-[background-color,color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8962E]/50 ${
              inputText.trim() && !isLoading
                ? 'bg-[#11151C] text-white hover:bg-[#1E2634] active:scale-[0.98]'
                : 'bg-[var(--surface-subtle)] text-[var(--ink-secondary)] cursor-not-allowed'
            }`}
          >
            <span>{submitLabel}</span>
            <ArrowUp className="w-4 h-4" />
          </button>
        </form>

        <p className="mt-2 text-center text-[13px] leading-snug text-[var(--ink-secondary)]">
          AI-generated perspectives grounded in each panelist&apos;s public work.
        </p>
      </div>
    </div>
  );
}
