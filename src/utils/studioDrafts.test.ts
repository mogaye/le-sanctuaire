import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDraftId,
  deleteStudioDraft,
  deserializeExtraAudioTracksFromDraft,
  duplicateStudioDraft,
  formatRelativeDraftTime,
  getStudioDraftById,
  listStudioDrafts,
  renameStudioDraft,
  saveStudioDraft,
  serializeExtraAudioTracksForDraft,
  subscribeStudioDraftsUpdated,
  type StudioDraftData,
} from './studioDrafts';
import { DEFAULT_STUDIO_COLOR_GRADING } from './studioColorGrading';
import { DEFAULT_QUIZ_DESIGN } from './quizDesignPresets';
import { DEFAULT_QUIZ_NARRATOR_SETTINGS } from './quizNarration';
import { DEFAULT_SUBTITLE_STYLE } from './subtitleUtils';
import { DEFAULT_VOICE_NOTE_CONFIG } from './voiceNoteUtils';

function installMemoryStorage() {
  const store = new Map<string, string>();
  const localStorageMock = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => {
      store.set(k, String(v));
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => store.clear(),
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    get length() {
      return store.size;
    },
  };
  Object.defineProperty(globalThis, 'localStorage', {
    value: localStorageMock,
    configurable: true,
    writable: true,
  });
  return store;
}

function makeDraftData(): StudioDraftData {
  return {
    mode: 'quran',
    formatId: 'youtube_1080p',
    qualityId: '1080p',
    templateId: 'teleprompter',
    paceMultiplier: 1,
    durationMode: 'verses',
    selectedSurahs: [{ id: 's1', surahNumber: 1, startAyah: 1, endAyah: 7 }],
    reciterId: 'mishary',
    bgId: 'mobile_noir_minimal',
    quizBgId: 'quiz_bg_1',
    bgSlideshowEnabled: false,
    bgSlideshowIds: [],
    bgSlideshowTimingMode: 'even',
    bgSlideshowIntervalSec: 6,
    bgSlideshowTransitionMode: 'auto_cycle',
    bgSlideshowTransitionDurationSec: 0.8,
    bgImageMotion: true,
    bgMotionStyle: 'ken_burns_slow_in',
    bgVeilOpacity: 0.25,
    bgBlackBackdrop: false,
    bgBrightness: 50,
    bgSharpness: 50,
    bgContrast: 50,
    textColorOverride: 'auto',
    textShadowBoost: true,
    arabicTextColor: null,
    phoneticsTextColor: null,
    frenchTextColor: null,
    textOutlineGlowEnabled: false,
    textOutlineColor: null,
    textOutlineWidth: 3,
    textGlowIntensity: 60,
    colorGrading: DEFAULT_STUDIO_COLOR_GRADING,
    showArabic: true,
    useTajweed: true,
    showPhonetics: true,
    showFrench: true,
    showSurahHeader: true,
    textScale: 'standard',
    customOverlayText: '',
    customOverlayMode: 'auto_pages',
    customOverlayPosition: 'bottom',
    customOverlayDiscretion: 'discreet',
    quizTitle: 'Quiz Islam',
    quizQuestions: [],
    quizThinkSec: 5,
    quizRevealSec: 3,
    quizShowExplanation: true,
    quizSoundEnabled: true,
    quizNarrator: DEFAULT_QUIZ_NARRATOR_SETTINGS,
    activeQuizDesign: DEFAULT_QUIZ_DESIGN,
    voiceNoteConfig: DEFAULT_VOICE_NOTE_CONFIG,
    activeVoiceAudioId: null,
    voiceIntervalsByKey: {},
    extraAudioTracks: [],
    subtitleStyle: DEFAULT_SUBTITLE_STYLE,
    subtitleCuesByKey: {},
    audioMuted: false,
    audioVolumePct: 100,
  };
}

test('studioDrafts CRUD: save, upsert, rename, duplicate, delete', () => {
  installMemoryStorage();
  const idA = createDraftId();
  const idB = createDraftId();

  const savedA = saveStudioDraft({
    id: idA,
    title: 'Al-Fatiha · Matin',
    mode: 'quran',
    formatId: 'shorts_916',
    qualityId: '1080p',
    aspectLabel: '9:16',
    summary: 'Al-Fatiha (1-7)',
    savedKind: 'auto',
    data: makeDraftData(),
  });
  assert.ok(savedA);
  assert.equal(savedA.savedKind, 'auto');

  const savedB = saveStudioDraft({
    id: idB,
    title: 'Quiz Ramadan',
    mode: 'quiz',
    formatId: 'youtube_1080p',
    qualityId: '1080p',
    aspectLabel: '16:9',
    summary: 'Quiz Ramadan',
    savedKind: 'manual',
    data: { ...makeDraftData(), mode: 'quiz', quizTitle: 'Quiz Ramadan' },
  });
  assert.ok(savedB);

  // Upsert A as manual — should keep manual kind and keep createdAt
  const updatedA = saveStudioDraft({
    id: idA,
    title: 'Al-Fatiha · Final',
    mode: 'quran',
    formatId: 'shorts_916',
    qualityId: '1080p',
    aspectLabel: '9:16',
    summary: 'Al-Fatiha (1-7)',
    savedKind: 'manual',
    data: makeDraftData(),
  });
  assert.ok(updatedA);
  assert.equal(updatedA.savedKind, 'manual');
  assert.equal(updatedA.createdAt, savedA.createdAt);

  // Auto-save after manual should preserve savedKind: 'manual'
  const autoAgainA = saveStudioDraft({
    id: idA,
    title: 'Al-Fatiha · Final',
    mode: 'quran',
    formatId: 'shorts_916',
    qualityId: '1080p',
    aspectLabel: '9:16',
    summary: 'Al-Fatiha (1-7)',
    savedKind: 'auto',
    data: makeDraftData(),
  });
  assert.equal(autoAgainA?.savedKind, 'manual');

  assert.equal(listStudioDrafts().length, 2);

  // Rename
  const renamed = renameStudioDraft(idB, 'Quiz Ramadan Édition 2');
  assert.equal(renamed?.title, 'Quiz Ramadan Édition 2');
  assert.equal(getStudioDraftById(idB)?.title, 'Quiz Ramadan Édition 2');

  // Duplicate
  const dup = duplicateStudioDraft(idB);
  assert.ok(dup);
  assert.notEqual(dup.id, idB);
  assert.match(dup.title, /\(copie\)$/);
  assert.equal(listStudioDrafts().length, 3);

  // Permanent delete
  assert.equal(deleteStudioDraft(idA), true);
  assert.equal(getStudioDraftById(idA), null);
  assert.equal(listStudioDrafts().length, 2);
  assert.equal(deleteStudioDraft('non-existent'), false);
});

test('studioDrafts serializes audio tracks without Float32Array PCM buffers', () => {
  const tracks = [
    {
      id: 'trk_1',
      label: 'Pluie douce',
      presetId: 'rain_soft' as const,
      volumePct: 40,
      muted: false,
      clips: [
        {
          id: 'clip_1',
          label: 'Pluie douce',
          kind: 'ambient' as const,
          presetId: 'rain_soft' as const,
          startSec: 0,
          durationSec: 12,
          sourceDurationSec: 12,
          trimStartSec: 0,
          volumePct: 40,
          muted: false,
          loop: true,
          channels: [new Float32Array(256)],
          sampleRate: 44100,
          peaks: [0.1, 0.5, 0.9],
        },
      ],
    },
    {
      id: 'trk_custom',
      label: 'Voix locale',
      presetId: 'custom' as const,
      volumePct: 80,
      muted: false,
      customAudioName: 'test.mp3',
      customChannels: [new Float32Array(128)],
      clips: [],
    },
    {
      id: 'trk_multi_voice',
      label: 'Audios Hub',
      presetId: 'custom' as const,
      volumePct: 100,
      muted: false,
      clips: [
        {
          id: 'clip_voice_1',
          label: 'Intro voix',
          kind: 'custom' as const,
          voiceAudioId: 'va_123',
          startSec: 1.5,
          durationSec: 4,
          sourceDurationSec: 8,
          trimStartSec: 0,
          volumePct: 90,
          muted: false,
          loop: false,
          channels: [new Float32Array(128)],
          sampleRate: 44100,
          peaks: [0.2, 0.7],
        },
      ],
    },
  ];

  const serialized = serializeExtraAudioTracksForDraft(tracks);
  const raw = JSON.stringify(serialized);
  assert.ok(raw.length < 1500);

  const restored = deserializeExtraAudioTracksFromDraft(JSON.parse(raw));
  assert.equal(restored.length, 2);
  assert.equal(restored[0].id, 'trk_1');
  assert.equal(restored[0].clips.length, 1);
  assert.equal(restored[0].clips[0].presetId, 'rain_soft');
  assert.equal(restored[0].clips[0].channels, undefined);
  assert.equal(restored[1].id, 'trk_multi_voice');
  assert.equal(restored[1].clips[0].voiceAudioId, 'va_123');
  assert.equal(restored[1].clips[0].channels, undefined);
});

test('studioDrafts helpers are safe without window', () => {
  const unsub = subscribeStudioDraftsUpdated(() => {});
  unsub();
  assert.equal(formatRelativeDraftTime(1000, 10_000), 'À l’instant');
  assert.equal(formatRelativeDraftTime(0, 5 * 60_000), 'Il y a 5 min');
  assert.equal(formatRelativeDraftTime(0, 3 * 3600_000), 'Il y a 3 h');
});
