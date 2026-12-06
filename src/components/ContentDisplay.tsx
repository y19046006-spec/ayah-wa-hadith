import { ChevronDown, ChevronUp, Share2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ContentItem, ViewMode } from '../types';

interface ContentDisplayProps {
  item: ContentItem;
  mode: ViewMode;
  onNext: () => void;
  onOpenShare: () => void;
}

export function ContentDisplay({
  item,
  mode,
  onNext,
  onOpenShare,
}: ContentDisplayProps) {
  const [expanded, setExpanded] = useState(false);

  // Reset collapsible section whenever content item changes
  useEffect(() => {
    setExpanded(false);
  }, [item.id]);

  const isAyah = item.type === 'ayah';
  const categoryLabel = isAyah ? 'القرآن الكريم' : 'الحديث الشريف';
  const primaryButtonLabel =
    mode === 'ayah'
      ? 'آية جديدة'
      : mode === 'hadith'
        ? 'حديث جديد'
        : 'اعرض غيرها';

  return (
    <main className="flex-1 w-full max-w-4xl mx-auto px-5 sm:px-8 pt-6 sm:pt-10 pb-14 flex flex-col items-center justify-center relative">
      {/* Subtle 4-pointed star background ornament */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <svg
          viewBox="0 0 240 240"
          className="w-[340px] h-[340px] sm:w-[440px] sm:h-[440px] -mt-12"
          fill="currentColor"
          style={{ color: 'var(--star-color)' }}
        >
          <path d="M120 8 C126 88, 152 114, 232 120 C152 126, 126 152, 120 232 C114 152, 88 126, 8 120 C88 114, 114 88, 120 8 Z" />
        </svg>
      </div>

      {/* Primary Text */}
      <section className="relative z-10 w-full flex flex-col items-center">
        <blockquote className="max-w-3xl mx-auto text-center font-amiri text-[1.75rem] sm:text-[2.35rem] md:text-[2.65rem] leading-[2.05] sm:leading-[2.15] text-[var(--text-main)] [text-wrap:balance] px-1">
          {item.text}
        </blockquote>

        {/* Category Divider */}
        <div className="mt-7 sm:mt-9 flex items-center justify-center gap-3.5 w-full max-w-xs">
          <span className="h-px flex-1 bg-[var(--border-subtle)]" />
          <span className="text-xs sm:text-sm font-medium text-[var(--text-muted)] whitespace-nowrap">
            {categoryLabel}
          </span>
          <span className="h-px flex-1 bg-[var(--border-subtle)]" />
        </div>

        {/* Reference */}
        <p className="mt-3 text-sm sm:text-base font-medium text-[var(--accent)] text-center">
          {item.reference}
        </p>

        {/* Explanation / Tafsir Card */}
        <div className="w-full max-w-2xl mt-7 sm:mt-8 rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] px-6 py-5 sm:px-7 sm:py-6 text-right transition-colors">
          <div className="flex items-center gap-2.5 mb-3">
            <span className="w-5 h-px bg-[var(--accent)] opacity-75" />
            <h2 className="text-xs sm:text-sm font-semibold text-[var(--accent)]">
              {isAyah ? 'التفسير الميسر' : 'شرح الحديث'}
            </h2>
          </div>

          <p className="text-sm sm:text-[15.5px] leading-[1.9] text-[var(--text-secondary)]">
            {isAyah ? item.tafsirMuyassar : item.explanation}
          </p>

          {isAyah && (
            <div className="mt-5 pt-3.5 border-t border-[var(--border-card)]">
              {expanded && (
                <div className="mb-4 text-right">
                  <div className="flex items-center gap-2.5 mb-2.5">
                    <span className="w-5 h-px bg-[var(--accent)] opacity-75" />
                    <h3 className="text-xs sm:text-sm font-semibold text-[var(--accent)]">
                      دلالات الآية وفوائدها
                    </h3>
                  </div>
                  <p className="text-sm sm:text-[15px] leading-[1.85] text-[var(--text-secondary)]">
                    {item.benefits}
                  </p>
                </div>
              )}

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  aria-expanded={expanded}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors py-1 px-3 rounded-lg cursor-pointer"
                >
                  <span>{expanded ? 'إخفاء' : 'عرض المزيد'}</span>
                  {expanded ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Action Row */}
        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onNext}
            className="rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] px-8 sm:px-10 py-3 text-sm sm:text-base font-semibold transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
          >
            {primaryButtonLabel}
          </button>

          <button
            type="button"
            onClick={onOpenShare}
            aria-label="مشاركة الصورة"
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] hover:border-[var(--accent)] text-[var(--text-muted)] hover:text-[var(--accent)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <Share2 className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
          </button>
        </div>
      </section>
    </main>
  );
}
