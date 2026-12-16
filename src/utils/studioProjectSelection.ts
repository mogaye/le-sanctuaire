import type { QuizQuestionItem } from '../data/islamicQuizBank';
import type { StudioContentMode } from './quizVideoUtils';

export interface HubQuranSelection {
  surahNumber: number;
  startAyah: number;
  endAyah: number;
  reciterId: string;
}

export interface HubQuizDraft {
  title: string;
  questions: QuizQuestionItem[];
}

export interface StudioProjectBundle {
  projectSelectionActive: boolean;
  preferredMode?: StudioContentMode;
  selectedMediaIds: string[];
  selectedAudioIds: string[];
  quranSelection?: HubQuranSelection | null;
  quizDraft?: HubQuizDraft | null;
}

export interface HubStagingState {
  selectedMediaIds: string[];
  selectedAudioIds: string[];
  quranSelection: HubQuranSelection;
  quizDraft: HubQuizDraft;
  preferredMode: StudioContentMode;
}

const STAGING_STORAGE_KEY = 'sanctuaire_studio_hub_staging_v1';

export const DEFAULT_HUB_QURAN_SELECTION: HubQuranSelection = {
  surahNumber: 1,
  startAyah: 1,
  endAyah: 7,
  reciterId: 'mishary',
};

export function createEmptyHubStagingState(): HubStagingState {
  return {
    selectedMediaIds: [],
    selectedAudioIds: [],
    quranSelection: { ...DEFAULT_HUB_QURAN_SELECTION },
    quizDraft: {
      title: 'Quiz Islam',
      questions: [],
    },
    preferredMode: 'quran',
  };
}

function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
      const ls = (globalThis as { localStorage?: Storage }).localStorage;
      if (ls) return ls;
    }
  } catch {
    // ignore
  }
  return null;
}

export function loadHubStagingState(): HubStagingState {
  const fallback = createEmptyHubStagingState();
  const storage = getStorage();
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(STAGING_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;
    const q = parsed.quranSelection;
    const quiz = parsed.quizDraft;
    return {
      selectedMediaIds: Array.isArray(parsed.selectedMediaIds)
        ? parsed.selectedMediaIds.filter((id: unknown): id is string => typeof id === 'string')
        : [],
      selectedAudioIds: Array.isArray(parsed.selectedAudioIds)
        ? parsed.selectedAudioIds.filter((id: unknown): id is string => typeof id === 'string')
        : [],
      quranSelection:
        q && typeof q.surahNumber === 'number'
          ? {
              surahNumber: Math.max(1, Math.min(114, Math.round(q.surahNumber))),
              startAyah: Math.max(1, Math.round(Number(q.startAyah) || 1)),
              endAyah: Math.max(1, Math.round(Number(q.endAyah) || 7)),
              reciterId: typeof q.reciterId === 'string' && q.reciterId ? q.reciterId : 'mishary',
            }
          : { ...DEFAULT_HUB_QURAN_SELECTION },
      quizDraft:
        quiz && typeof quiz === 'object'
          ? {
              title: typeof quiz.title === 'string' && quiz.title.trim() ? quiz.title : 'Quiz Islam',
              questions: Array.isArray(quiz.questions) ? quiz.questions : [],
            }
          : { title: 'Quiz Islam', questions: [] },
      preferredMode:
        parsed.preferredMode === 'quiz' || parsed.preferredMode === 'voice_note'
          ? parsed.preferredMode
          : 'quran',
    };
  } catch {
    return fallback;
  }
}

export function saveHubStagingState(state: HubStagingState): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STAGING_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function toggleSelectedId(ids: string[], targetId: string): string[] {
  if (!targetId) return ids;
  return ids.includes(targetId)
    ? ids.filter((id) => id !== targetId)
    : [...ids, targetId];
}

export function pruneSelectedIds(ids: string[], validIds: Set<string>): string[] {
  return ids.filter((id) => validIds.has(id));
}

export function filterItemsBySelectedIds<T extends { id: string }>(
  items: T[],
  selectedIds: string[] | undefined,
  selectionActive: boolean
): T[] {
  if (!selectionActive) return items;
  if (!Array.isArray(selectedIds) || selectedIds.length === 0) return [];
  const wanted = new Set(selectedIds);
  return items.filter((item) => wanted.has(item.id));
}
