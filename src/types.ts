export type ContentType = 'ayah' | 'hadith';
export type ViewMode = 'ayah' | 'hadith' | 'random';
export type ThemeMode = 'dark' | 'light';

export interface AyahItem {
  id: string;
  type: 'ayah';
  text: string;
  surah: string;
  ayahNumber: number;
  reference: string;
  tafsirMuyassar: string;
  benefits: string;
}

export interface HadithItem {
  id: string;
  type: 'hadith';
  text: string;
  reference: string;
  explanation: string;
}

export type ContentItem = AyahItem | HadithItem;
