import { CURATED_AYAHS, CURATED_HADITHS } from '../data/ayahHadithData';
import { AyahItem, ContentItem, HadithItem, ViewMode } from '../types';

const SEEN_STORAGE_KEY = 'ayah_hadith_seen_v1';
const CACHE_STORAGE_KEY = 'ayah_hadith_expanded_cache_v1';

interface SeenState {
  ayah: string[];
  hadith: string[];
  lastId?: string;
}

interface ExpandedCache {
  ayahs: AyahItem[];
  hadiths: HadithItem[];
  updatedAt: number;
}

const SURAH_NAMES: Record<number, string> = {
  1: 'سورة الفاتحة',
  2: 'سورة البقرة',
  3: 'سورة آل عمران',
  13: 'سورة الرعد',
  14: 'سورة إبراهيم',
  16: 'سورة النحل',
  17: 'سورة الإسراء',
  18: 'سورة الكهف',
  24: 'سورة النور',
  25: 'سورة الفرقان',
  31: 'سورة لقمان',
  39: 'سورة الزمر',
  49: 'سورة الحجرات',
  55: 'سورة الرحمن',
  57: 'سورة الحديد',
  67: 'سورة الملك',
  87: 'سورة الأعلى',
  93: 'سورة الضحى',
  94: 'سورة الشرح',
  103: 'سورة العصر',
};

const ENRICHMENT_SURAHS = [2, 3, 13, 14, 16, 17, 18, 24, 25, 31, 39, 49, 55, 57, 67, 93, 94];
const BUKHARI_SECTIONS = [2, 3, 8, 10, 24, 78, 81];

let cachedAyahs: AyahItem[] = [];
let cachedHadiths: HadithItem[] = [];
let enrichmentStarted = false;

function readExpandedCache(): ExpandedCache {
  try {
    const raw = localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return { ayahs: [], hadiths: [], updatedAt: 0 };
    const parsed = JSON.parse(raw) as ExpandedCache;
    return {
      ayahs: Array.isArray(parsed.ayahs) ? parsed.ayahs : [],
      hadiths: Array.isArray(parsed.hadiths) ? parsed.hadiths : [],
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : 0,
    };
  } catch {
    return { ayahs: [], hadiths: [], updatedAt: 0 };
  }
}

function saveExpandedCache(ayahs: AyahItem[], hadiths: HadithItem[]): void {
  try {
    const payload: ExpandedCache = {
      ayahs: ayahs.slice(0, 120),
      hadiths: hadiths.slice(0, 60),
      updatedAt: Date.now(),
    };
    localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors silently
  }
}

function readSeenState(): SeenState {
  try {
    const raw = localStorage.getItem(SEEN_STORAGE_KEY);
    if (!raw) return { ayah: [], hadith: [] };
    const parsed = JSON.parse(raw) as SeenState;
    return {
      ayah: Array.isArray(parsed.ayah) ? parsed.ayah : [],
      hadith: Array.isArray(parsed.hadith) ? parsed.hadith : [],
      lastId: typeof parsed.lastId === 'string' ? parsed.lastId : undefined,
    };
  } catch {
    return { ayah: [], hadith: [] };
  }
}

function saveSeenState(state: SeenState): void {
  try {
    localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors silently
  }
}

export function initializeContentPool(): void {
  const cached = readExpandedCache();
  cachedAyahs = cached.ayahs;
  cachedHadiths = cached.hadiths;

  if (!enrichmentStarted) {
    enrichmentStarted = true;
    // Refresh cache in background if stale (> 12 hours) or empty
    const isStale = Date.now() - cached.updatedAt > 12 * 60 * 60 * 1000;
    if (isStale || cached.ayahs.length < 15) {
      void expandPoolInBackground();
    }
  }
}

async function fetchWithTimeout(url: string, timeoutMs = 4500): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

function buildVerseBenefits(surahName: string, ayahNum: number, tafsir: string): string {
  const snippet = tafsir.split('.')[0]?.trim();
  if (snippet && snippet.length > 20) {
    return `تبرز هذه الآية الكريمة من ${surahName} (الآية ${ayahNum}) هدايةً ربانيةً واضحة: ${snippet}؛ مما يرسخ الإيمان والعمل الصالح وتدبّر معاني القرآن الكريم.`;
  }
  return `تُعد هذه الآية من ${surahName} توجيهاً قرآنياً كريماً يدعو إلى التدبّر والعمل بمقتضى كتاب الله.`;
}

function cleanHadithMatn(rawText: string): string | null {
  const trimmed = rawText.replace(/\s+/g, ' ').trim();
  if (!trimmed || trimmed.length < 40 || trimmed.length > 340) return null;
  // Prefer clear prophetic narrations containing 'قال' or clean matn
  if (!trimmed.includes('قال') && !trimmed.includes('النبي') && !trimmed.includes('رسول الله')) {
    return null;
  }
  return trimmed;
}

async function expandPoolInBackground(): Promise<void> {
  try {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;

    const existingAyahIds = new Set([...CURATED_AYAHS, ...cachedAyahs].map((a) => a.id));
    const existingHadithIds = new Set([...CURATED_HADITHS, ...cachedHadiths].map((h) => h.id));

    const randomSurah =
      ENRICHMENT_SURAHS[Math.floor(Math.random() * ENRICHMENT_SURAHS.length)];
    const randomSection =
      BUKHARI_SECTIONS[Math.floor(Math.random() * BUKHARI_SECTIONS.length)];

    const [quranRes, tafsirRes, hadithRes] = await Promise.allSettled([
      fetchWithTimeout(
        `https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/ara-quranuthmani/${randomSurah}.json`
      ),
      fetchWithTimeout(
        `https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/ar-tafsir-muyassar/${randomSurah}.json`
      ),
      fetchWithTimeout(
        `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-bukhari/sections/${randomSection}.json`
      ),
    ]);

    const newAyahs: AyahItem[] = [...cachedAyahs];
    if (quranRes.status === 'fulfilled' && quranRes.value.ok && tafsirRes.status === 'fulfilled' && tafsirRes.value.ok) {
      const qData = (await quranRes.value.json()) as {
        chapter?: Array<{ chapter: number; verse: number; text: string }>;
      };
      const tData = (await tafsirRes.value.json()) as {
        ayahs?: Array<{ ayah: number; surah: number; text: string }>;
      };

      const tafsirMap = new Map<number, string>();
      if (Array.isArray(tData.ayahs)) {
        for (const t of tData.ayahs) {
          if (t.ayah && t.text) {
            tafsirMap.set(t.ayah, t.text.trim());
          }
        }
      }

      const surahName = SURAH_NAMES[randomSurah] ?? `سورة ${randomSurah}`;
      if (Array.isArray(qData.chapter)) {
        for (const v of qData.chapter) {
          const text = (v.text || '').trim();
          const tafsir = tafsirMap.get(v.verse);
          const id = `ayah-${randomSurah}-${v.verse}`;
          if (
            !existingAyahIds.has(id) &&
            tafsir &&
            tafsir.length > 20 &&
            text.length >= 25 &&
            text.length <= 240
          ) {
            existingAyahIds.add(id);
            newAyahs.push({
              id,
              type: 'ayah',
              text,
              surah: surahName,
              ayahNumber: v.verse,
              reference: `${surahName}، الآية ${v.verse}`,
              tafsirMuyassar: tafsir,
              benefits: buildVerseBenefits(surahName, v.verse, tafsir),
            });
          }
        }
      }
    }

    const newHadiths: HadithItem[] = [...cachedHadiths];
    if (hadithRes.status === 'fulfilled' && hadithRes.value.ok) {
      const hData = (await hadithRes.value.json()) as {
        metadata?: { section?: Record<string, string> };
        hadiths?: Array<{ hadithnumber?: number; text?: string }>;
      };
      const sectionName = hData.metadata?.section?.[String(randomSection)] || 'الأدب والأخلاق';
      if (Array.isArray(hData.hadiths)) {
        let addedFromSection = 0;
        for (const h of hData.hadiths) {
          if (addedFromSection >= 10) break;
          if (!h.hadithnumber || !h.text) continue;
          const id = `hadith-bukhari-${h.hadithnumber}`;
          if (existingHadithIds.has(id)) continue;
          const cleaned = cleanHadithMatn(h.text);
          if (!cleaned) continue;

          existingHadithIds.add(id);
          newHadiths.push({
            id,
            type: 'hadith',
            text: cleaned,
            reference: `رواه البخاري (${h.hadithnumber})`,
            explanation: `حديث صحيح ثابت في صحيح الإمام البخاري (كتاب ${sectionName})، يتضمن توجيهاً نبوياً كريماً يرشد المسلم إلى تهذيب السلوك وإخلاص العمل لله عز وجل.`,
          });
          addedFromSection += 1;
        }
      }
    }

    cachedAyahs = newAyahs;
    cachedHadiths = newHadiths;
    saveExpandedCache(cachedAyahs, cachedHadiths);
  } catch {
    // Silent fallback to curated dataset
  }
}

function getAyahPool(): AyahItem[] {
  const map = new Map<string, AyahItem>();
  for (const item of CURATED_AYAHS) map.set(item.id, item);
  for (const item of cachedAyahs) {
    if (!map.has(item.id)) map.set(item.id, item);
  }
  return Array.from(map.values());
}

function getHadithPool(): HadithItem[] {
  const map = new Map<string, HadithItem>();
  for (const item of CURATED_HADITHS) map.set(item.id, item);
  for (const item of cachedHadiths) {
    if (!map.has(item.id)) map.set(item.id, item);
  }
  return Array.from(map.values());
}

function pickFromPool<T extends ContentItem>(
  pool: T[],
  seenIds: string[],
  avoidId?: string
): { item: T; updatedSeen: string[] } {
  const seenSet = new Set(seenIds);
  let candidates = pool.filter((entry) => !seenSet.has(entry.id) && entry.id !== avoidId);

  let nextSeen = [...seenIds];
  if (candidates.length === 0) {
    // Reset cycle while still avoiding immediate repeat
    nextSeen = [];
    candidates = pool.filter((entry) => entry.id !== avoidId);
    if (candidates.length === 0) {
      candidates = pool;
    }
  }

  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  nextSeen.push(chosen.id);
  return { item: chosen, updatedSeen: nextSeen };
}

export function getInitialItem(mode: ViewMode): ContentItem {
  initializeContentPool();
  const seen = readSeenState();

  if (mode === 'ayah') {
    const firstCurated = CURATED_AYAHS[0];
    if (!seen.ayah.includes(firstCurated.id)) {
      seen.ayah.push(firstCurated.id);
      seen.lastId = firstCurated.id;
      saveSeenState(seen);
      return firstCurated;
    }
    return getNextItem('ayah');
  }

  if (mode === 'hadith') {
    return getNextItem('hadith');
  }

  return getNextItem('random');
}

export function getNextItem(mode: ViewMode, currentItem?: ContentItem): ContentItem {
  initializeContentPool();
  const seen = readSeenState();
  const avoidId = currentItem?.id || seen.lastId;

  let targetType: 'ayah' | 'hadith';
  if (mode === 'ayah') {
    targetType = 'ayah';
  } else if (mode === 'hadith') {
    targetType = 'hadith';
  } else {
    // Alternate tendency or balanced random between ayah and hadith
    if (currentItem?.type === 'ayah') {
      targetType = Math.random() < 0.7 ? 'hadith' : 'ayah';
    } else if (currentItem?.type === 'hadith') {
      targetType = Math.random() < 0.7 ? 'ayah' : 'hadith';
    } else {
      targetType = Math.random() < 0.5 ? 'ayah' : 'hadith';
    }
  }

  if (targetType === 'ayah') {
    const pool = getAyahPool();
    const { item, updatedSeen } = pickFromPool(pool, seen.ayah, avoidId);
    seen.ayah = updatedSeen;
    seen.lastId = item.id;
    saveSeenState(seen);
    return item;
  } else {
    const pool = getHadithPool();
    const { item, updatedSeen } = pickFromPool(pool, seen.hadith, avoidId);
    seen.hadith = updatedSeen;
    seen.lastId = item.id;
    saveSeenState(seen);
    return item;
  }
}
