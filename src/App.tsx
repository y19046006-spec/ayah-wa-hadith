import { useEffect, useState } from 'react';
import { AboutModal } from './components/AboutModal';
import { ContentDisplay } from './components/ContentDisplay';
import { Header } from './components/Header';
import { ShareModal } from './components/ShareModal';
import { getInitialItem, getNextItem } from './services/contentService';
import { ContentItem, ThemeMode, ViewMode } from './types';

const THEME_STORAGE_KEY = 'ayah_hadith_theme';

function getStoredTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => getStoredTheme());
  const [mode, setMode] = useState<ViewMode>('ayah');
  const [currentItem, setCurrentItem] = useState<ContentItem>(() =>
    getInitialItem('ayah')
  );
  const [shareOpen, setShareOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage failures silently
    }
  }, [theme]);

  function handleModeChange(nextMode: ViewMode) {
    setMode(nextMode);
    setCurrentItem((prev) => getNextItem(nextMode, prev));
  }

  function handleNext() {
    setCurrentItem((prev) => getNextItem(mode, prev));
  }

  return (
    <div
      dir="rtl"
      className="min-h-screen flex flex-col bg-[var(--bg-page)] text-[var(--text-main)] transition-colors duration-200"
    >
      <Header
        mode={mode}
        onChangeMode={handleModeChange}
        theme={theme}
        onChangeTheme={setTheme}
        onOpenAbout={() => setAboutOpen(true)}
      />

      <ContentDisplay
        item={currentItem}
        mode={mode}
        onNext={handleNext}
        onOpenShare={() => setShareOpen(true)}
      />

      <ShareModal
        isOpen={shareOpen}
        item={currentItem}
        onClose={() => setShareOpen(false)}
      />

      <AboutModal
        isOpen={aboutOpen}
        onClose={() => setAboutOpen(false)}
      />
    </div>
  );
}
