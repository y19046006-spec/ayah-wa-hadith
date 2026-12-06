import { Settings } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ThemeMode, ViewMode } from '../types';
import { SettingsPopover } from './SettingsPopover';

interface HeaderProps {
  mode: ViewMode;
  onChangeMode: (mode: ViewMode) => void;
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  onOpenAbout: () => void;
}

const MODE_OPTIONS: Array<{ value: ViewMode; label: string }> = [
  { value: 'ayah', label: 'آية' },
  { value: 'hadith', label: 'حديث' },
  { value: 'random', label: 'عشوائي' },
];

export function Header({
  mode,
  onChangeMode,
  theme,
  onChangeTheme,
  onOpenAbout,
}: HeaderProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const popoverContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!settingsOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (
        popoverContainerRef.current &&
        !popoverContainerRef.current.contains(event.target as Node)
      ) {
        setSettingsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setSettingsOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [settingsOpen]);

  return (
    <header className="w-full max-w-5xl mx-auto px-5 sm:px-8 pt-6 pb-4 flex items-center justify-between gap-4 relative z-30">
      {/* Right side in RTL: App Title */}
      <h1 className="font-amiri text-xl sm:text-2xl font-bold text-[var(--accent)] whitespace-nowrap shrink-0 select-none">
        آية وحديث
      </h1>

      {/* Left side in RTL: Segmented Switch + Settings Gear */}
      <div
        ref={popoverContainerRef}
        className="flex items-center gap-2.5 sm:gap-3 relative shrink-0"
      >
        <nav
          aria-label="نوع المحتوى"
          className="flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-pill-track)] p-1"
        >
          {MODE_OPTIONS.map((option) => {
            const isActive = mode === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onChangeMode(option.value)}
                aria-pressed={isActive}
                className={`rounded-full px-3.5 sm:px-5 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setSettingsOpen((prev) => !prev)}
          aria-label="الإعدادات"
          aria-expanded={settingsOpen}
          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
            settingsOpen
              ? 'border-[var(--accent)] bg-[var(--accent-soft-bg)] text-[var(--accent)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-pill-track)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
          }`}
        >
          <Settings className="w-4 h-4" />
        </button>

        {settingsOpen && (
          <SettingsPopover
            theme={theme}
            onSelectTheme={(nextTheme) => {
              onChangeTheme(nextTheme);
            }}
            onOpenAbout={() => {
              setSettingsOpen(false);
              onOpenAbout();
            }}
          />
        )}
      </div>
    </header>
  );
}
