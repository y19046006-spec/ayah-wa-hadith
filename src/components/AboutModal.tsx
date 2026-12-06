import { Moon, X } from 'lucide-react';
import { useEffect } from 'react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AboutModal({ isOpen, onClose }: AboutModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-[var(--border-modal)] bg-[var(--bg-modal)] px-6 py-8 sm:px-8 shadow-2xl text-center relative"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="absolute left-4 top-4 w-8 h-8 rounded-lg border border-[var(--accent)]/50 text-[var(--accent)] hover:bg-[var(--accent-soft-bg)] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-14 h-14 mx-auto rounded-full border border-[var(--border-modal)] bg-[var(--accent-soft-bg)] flex items-center justify-center text-[var(--accent)] mb-4">
          <Moon className="w-6 h-6" />
        </div>

        <h2
          id="about-modal-title"
          className="font-amiri text-2xl font-bold text-[var(--text-main)] mb-3"
        >
          آية وحديث
        </h2>

        <p className="text-sm leading-[1.85] text-[var(--text-secondary)] max-w-xs mx-auto">
          تطبيق يعرض آيات قرآنية كريمة وأحاديث نبوية شريفة مع تفسيرها وشرحها، بهدف نشر العلم الشرعي النافع.
        </p>

        <div className="my-5 border-t border-[var(--border-card)]" />

        <p className="text-xs sm:text-sm font-medium text-[var(--accent)]">
          © 2026 جميع الحقوق محفوظة
        </p>

        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1.5">
          يوسف — <span dir="ltr">y19046006@gmail.com</span>
        </p>

        <div className="mt-4 text-[11px] sm:text-xs leading-[1.8] text-[var(--text-muted)] space-y-0.5">
          <p>المحتوى مستمد من القرآن الكريم والسنة النبوية الصحيحة.</p>
          <p>يُحظر إعادة نشر التطبيق أو استخدامه تجارياً دون إذن مسبق.</p>
        </div>
      </div>
    </div>
  );
}
