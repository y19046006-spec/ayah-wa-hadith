import { Info, Moon, Sun } from 'lucide-react';
import { ThemeMode } from '../types';

interface SettingsPopoverProps {
  theme: ThemeMode;
  onSelectTheme: (theme: ThemeMode) => void;
  onOpenAbout: () => void;
}

export function SettingsPopover({
  theme,
  onSelectTheme,
  onOpenAbout,
}: SettingsPopoverProps) {
  return (
    <div
      role="dialog"
      aria-label="إعدادات التطبيق"
      className="absolute left-0 top-full mt-3 w-64 rounded-2xl border border-[var(--border-modal)] bg-[var(--bg-popover)] p-4 shadow-2xl z-40"
    >
      <p className="text-xs font-medium text-[var(--text-muted)] mb-2.5 text-right">
        المظهر
      </p>

      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => onSelectTheme('light')}
          className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border py-3 px-2 text-xs font-medium transition-colors cursor-pointer ${
            theme === 'light'
              ? 'border-[var(--accent)] bg-[var(--accent-soft-bg)] text-[var(--accent)]'
              : 'border-[var(--border-card)] bg-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
          }`}
        >
          <Sun className="w-4 h-4" />
          <span>فاتح</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTheme('dark')}
          className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border py-3 px-2 text-xs font-medium transition-colors cursor-pointer ${
            theme === 'dark'
              ? 'border-[var(--accent)] bg-[var(--accent-soft-bg)] text-[var(--accent)]'
              : 'border-[var(--border-card)] bg-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
          }`}
        >
          <Moon className="w-4 h-4" />
          <span>داكن</span>
        </button>
      </div>

      <div className="my-3.5 border-t border-[var(--border-card)]" />

      <button
        type="button"
        onClick={onOpenAbout}
        className="w-full flex items-center justify-center gap-2 rounded-xl py-2 px-3 text-xs sm:text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--accent)] hover:bg-[var(--accent-soft-bg)] transition-colors cursor-pointer whitespace-nowrap"
      >
        <Info className="w-4 h-4 shrink-0" />
        <span>حول التطبيق والحقوق</span>
      </button>
    </div>
  );
}
