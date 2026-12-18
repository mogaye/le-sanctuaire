import type { QuizQuestionItem } from '../data/islamicQuizBank';
import type { QuizVisualDesign } from './quizDesignPresets';
import type { StudioContentMode } from './quizVideoUtils';
import type { QuizNarratorSettings } from './quizNarration';
import type {
  StudioSurahSelection,
  VideoFormatId,
  VideoQualityId,
  VideoTemplateId,
} from './mobileVideoStudioUtils';
import type {
  QuranBackgroundAnimationId,
  QuranSlideshowTimingMode,
  QuranTransitionSelectionMode,
} from './quranImageTransitions';
import type { StudioColorGradingConfig } from './studioColorGrading';
import type {
  SubtitleCue,
  SubtitleStyleConfig,
} from './subtitleUtils';
import type {
  VoiceAudioInterval,
  VoiceNoteConfig,
  VoiceNoteLongTextMode,
  VoiceNoteTextDiscretion,
} from './voiceNoteUtils';
import type {
  AmbientSoundPresetId,
  StudioAudioClip,
  StudioAudioClipKind,
  StudioExtraAudioTrack,
} from './studioAmbientAudio';
import type { StudioSfxId } from './studioSoundEffects';
import type { VoiceEffectPresetId, VoiceEffectSegment } from './studioVoiceEffects';

import type { StudioTextOverlayItem } from './studioTextOverlays';
import type { StudioImageOverlayItem } from './studioImageOverlays';
import type { SerializedDraftUniversalTrack } from './studioTimelineTracks';

export type StudioDraftSaveKind = 'auto' | 'manual';

export interface DraftSerializedAudioClip {
  id: string;
  label: string;
  kind: StudioAudioClipKind;
  presetId?: AmbientSoundPresetId;
  sfxId?: StudioSfxId;
  voiceAudioId?: string;
  startSec: number;
  durationSec: number;
  sourceDurationSec: number;
  trimStartSec: number;
  volumePct: number;
  muted: boolean;
  loop: boolean;
  peaks?: number[];
  voiceEffectId?: VoiceEffectPresetId;
  voicePitchSemitones?: number | null;
  voiceEffectSegments?: VoiceEffectSegment[];
}

export interface DraftSerializedAudioTrack {
  id: string;
  label: string;
  presetId: AmbientSoundPresetId | 'custom';
  volumePct: number;
  muted: boolean;
  clips: DraftSerializedAudioClip[];
  customAudioName?: string;
  customPeaks?: number[];
}

export interface StudioDraftData {
  mode: StudioContentMode;
  formatId: VideoFormatId;
  qualityId: VideoQualityId;
  templateId: VideoTemplateId;
  paceMultiplier: number;
  durationMode: 'verses' | 'match_video';
  selectedSurahs: StudioSurahSelection[];
  reciterId: string;
  bgId: string;
  quizBgId: string;
  bgSlideshowEnabled: boolean;
  bgSlideshowIds: string[];
  bgSlideshowTimingMode: QuranSlideshowTimingMode;
  bgSlideshowIntervalSec: number;
  bgSlideshowTransitionMode: QuranTransitionSelectionMode;
  bgSlideshowTransitionDurationSec: number;
  bgImageMotion: boolean;
  bgMotionStyle: QuranBackgroundAnimationId;
  bgVeilOpacity: number;
  bgBlackBackdrop: boolean;
  bgBrightness: number;
  bgSharpness: number;
  bgContrast: number;
  textColorOverride: 'auto' | 'light' | 'dark';
  textShadowBoost: boolean;
  arabicTextColor: string | null;
  phoneticsTextColor: string | null;
  frenchTextColor: string | null;
  textOutlineGlowEnabled: boolean;
  textOutlineColor: string | null;
  textOutlineWidth: number;
  textGlowIntensity: number;
  colorGrading: StudioColorGradingConfig;
  showArabic: boolean;
  useTajweed: boolean;
  showPhonetics: boolean;
  showFrench: boolean;
  showSurahHeader: boolean;
  textScale: 'compact' | 'standard' | 'grand';
  customOverlayText: string;
  customOverlayMode: VoiceNoteLongTextMode;
  customOverlayPosition: 'top' | 'bottom';
  customOverlayDiscretion: VoiceNoteTextDiscretion;
  quizTitle: string;
  quizQuestions: QuizQuestionItem[];
  quizThinkSec: number;
  quizRevealSec: number;
  quizShowExplanation: boolean;
  quizSoundEnabled: boolean;
  quizNarrator: QuizNarratorSettings;
  activeQuizDesign: QuizVisualDesign;
  voiceNoteConfig: VoiceNoteConfig;
  activeVoiceAudioId: string | null;
  voiceIntervalsByKey: Record<string, VoiceAudioInterval[]>;
  extraAudioTracks: DraftSerializedAudioTrack[];
  subtitleStyle: SubtitleStyleConfig;
  subtitleCuesByKey: Record<string, SubtitleCue[]>;
  audioMuted: boolean;
  audioVolumePct: number;
  textOverlays?: StudioTextOverlayItem[];
  imageOverlays?: StudioImageOverlayItem[];
  universalTracks?: SerializedDraftUniversalTrack[];
  projectSelectionActive?: boolean;
  selectedMediaIds?: string[];
  selectedAudioIds?: string[];
}

export interface StudioDraftSnapshot {
  id: string;
  title: string;
  mode: StudioContentMode;
  formatId: VideoFormatId;
  qualityId: VideoQualityId;
  aspectLabel: string;
  summary: string;
  thumbnailUrl?: string;
  savedKind: StudioDraftSaveKind;
  createdAt: number;
  updatedAt: number;
  data: StudioDraftData;
}

const STORAGE_KEY = 'sanctuaire_studio_drafts_v1';
const MAX_DRAFTS = 25;
const EVENT_NAME = 'sanctuaire-studio-drafts-updated';
const MAX_PEAKS_LEN = 180;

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

function emitDraftsUpdated(): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new Event(EVENT_NAME));
  } catch {
    // ignore
  }
}

export function subscribeStudioDraftsUpdated(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => cb();
  window.addEventListener(EVENT_NAME, handler);
  return () => window.removeEventListener(EVENT_NAME, handler);
}

export function createDraftId(): string {
  return `draft_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function compactPeaks(peaks?: number[]): number[] | undefined {
  if (!Array.isArray(peaks) || peaks.length === 0) return undefined;
  if (peaks.length <= MAX_PEAKS_LEN) {
    return peaks.map((p) => (Number.isFinite(p) ? Math.round(p * 100) / 100 : 0));
  }
  const step = peaks.length / MAX_PEAKS_LEN;
  const out: number[] = [];
  for (let i = 0; i < MAX_PEAKS_LEN; i++) {
    const val = peaks[Math.min(peaks.length - 1, Math.floor(i * step))];
    out.push(Number.isFinite(val) ? Math.round(val * 100) / 100 : 0);
  }
  return out;
}

export function serializeExtraAudioTracksForDraft(
  tracks: StudioExtraAudioTrack[]
): DraftSerializedAudioTrack[] {
  return tracks.map((track) => ({
    id: track.id,
    label: track.label,
    presetId: track.presetId,
    volumePct: track.volumePct,
    muted: track.muted,
    customAudioName: track.customAudioName,
    customPeaks: compactPeaks(track.customPeaks),
    clips: (track.clips || [])
      .filter(
        (clip) =>
          clip.kind === 'ambient' ||
          clip.kind === 'sfx' ||
          (clip.kind === 'custom' && Boolean(clip.voiceAudioId))
      )
      .map((clip) => ({
        id: clip.id,
        label: clip.label,
        kind: clip.kind,
        presetId: clip.presetId,
        sfxId: clip.sfxId,
        voiceAudioId: clip.voiceAudioId,
        startSec: clip.startSec,
        durationSec: clip.durationSec,
        sourceDurationSec: clip.sourceDurationSec,
        trimStartSec: clip.trimStartSec,
        volumePct: clip.volumePct,
        muted: clip.muted,
        loop: clip.loop,
        peaks: compactPeaks(clip.peaks),
        voiceEffectId: clip.voiceEffectId,
        voicePitchSemitones: clip.voicePitchSemitones ?? null,
        voiceEffectSegments: clip.voiceEffectSegments,
      })),
  }));
}

export function deserializeExtraAudioTracksFromDraft(
  serialized?: DraftSerializedAudioTrack[]
): StudioExtraAudioTrack[] {
  if (!Array.isArray(serialized)) return [];
  return serialized
    .filter((t) => t && typeof t.id === 'string')
    .map((track) => {
      const clips: StudioAudioClip[] = Array.isArray(track.clips)
        ? track.clips
            .filter(
              (clip) =>
                clip &&
                typeof clip.id === 'string' &&
                ((clip.kind === 'ambient' && Boolean(clip.presetId)) ||
                  (clip.kind === 'sfx' && Boolean(clip.sfxId)) ||
                  (clip.kind === 'custom' && Boolean(clip.voiceAudioId)))
            )
            .map((clip) => ({
              id: clip.id,
              label: clip.label || 'Audio',
              kind: clip.kind,
              presetId: clip.presetId,
              sfxId: clip.sfxId,
              voiceAudioId: clip.voiceAudioId,
              startSec: Number.isFinite(clip.startSec) ? Math.max(0, clip.startSec) : 0,
              durationSec: Number.isFinite(clip.durationSec)
                ? Math.max(0.15, clip.durationSec)
                : 1,
              sourceDurationSec: Number.isFinite(clip.sourceDurationSec)
                ? Math.max(0.15, clip.sourceDurationSec)
                : 1,
              trimStartSec: Number.isFinite(clip.trimStartSec)
                ? Math.max(0, clip.trimStartSec)
                : 0,
              volumePct: Number.isFinite(clip.volumePct)
                ? Math.max(0, Math.min(100, Math.round(clip.volumePct)))
                : 25,
              muted: Boolean(clip.muted),
              loop: Boolean(clip.loop),
              peaks: Array.isArray(clip.peaks) ? clip.peaks : undefined,
              voiceEffectId: clip.voiceEffectId,
              voicePitchSemitones: clip.voicePitchSemitones ?? null,
              voiceEffectSegments: clip.voiceEffectSegments,
            }))
        : [];
      return {
        id: track.id,
        label: track.label || 'Ambiance',
        presetId: track.presetId,
        volumePct: Number.isFinite(track.volumePct)
          ? Math.max(0, Math.min(100, Math.round(track.volumePct)))
          : 25,
        muted: Boolean(track.muted),
        clips,
      };
    })
    .filter((track) => track.presetId !== 'custom' || track.clips.length > 0);
}

function sanitizeThumbnailUrl(url?: string): string | undefined {
  if (!url || typeof url !== 'string') return undefined;
  if (url.startsWith('blob:')) return undefined;
  if (url.startsWith('data:') && url.length > 48000) return undefined;
  return url;
}

function readAllDrafts(): StudioDraftSnapshot[] {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (d): d is StudioDraftSnapshot =>
          Boolean(d && typeof d.id === 'string' && d.data && typeof d.data === 'object')
      )
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  } catch {
    return [];
  }
}

function writeAllDrafts(drafts: StudioDraftSnapshot[]): boolean {
  const storage = getStorage();
  if (!storage) return false;
  const trimmed = [...drafts]
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
    .slice(0, MAX_DRAFTS);

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    return true;
  } catch {
    // Quota fallback: strip thumbnails and keep fewer drafts
    try {
      const compact = trimmed.slice(0, 12).map((d) => ({
        ...d,
        thumbnailUrl: undefined,
      }));
      storage.setItem(STORAGE_KEY, JSON.stringify(compact));
      return true;
    } catch {
      try {
        const minimal = trimmed.slice(0, 5).map((d) => ({
          ...d,
          thumbnailUrl: undefined,
          data: {
            ...d.data,
            subtitleCuesByKey: {},
          },
        }));
        storage.setItem(STORAGE_KEY, JSON.stringify(minimal));
        return true;
      } catch {
        return false;
      }
    }
  }
}

export function listStudioDrafts(): StudioDraftSnapshot[] {
  return readAllDrafts();
}

export function getStudioDraftById(id: string): StudioDraftSnapshot | null {
  if (!id) return null;
  return readAllDrafts().find((d) => d.id === id) || null;
}

export interface SaveStudioDraftInput {
  id: string;
  title: string;
  mode: StudioContentMode;
  formatId: VideoFormatId;
  qualityId: VideoQualityId;
  aspectLabel: string;
  summary: string;
  thumbnailUrl?: string;
  savedKind: StudioDraftSaveKind;
  data: StudioDraftData;
}

export function saveStudioDraft(
  input: SaveStudioDraftInput
): StudioDraftSnapshot | null {
  if (!input?.id) return null;
  const now = Date.now();
  const drafts = readAllDrafts();
  const existing = drafts.find((d) => d.id === input.id);
  const cleanTitle = (input.title || '').trim() || input.summary || 'Projet sans titre';
  const savedKind: StudioDraftSaveKind =
    input.savedKind === 'manual' ? 'manual' : existing?.savedKind === 'manual' ? 'manual' : 'auto';

  const snapshot: StudioDraftSnapshot = {
    id: input.id,
    title: cleanTitle,
    mode: input.mode,
    formatId: input.formatId,
    qualityId: input.qualityId,
    aspectLabel: input.aspectLabel,
    summary: input.summary || cleanTitle,
    thumbnailUrl: sanitizeThumbnailUrl(input.thumbnailUrl),
    savedKind,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
    data: input.data,
  };

  const next = [snapshot, ...drafts.filter((d) => d.id !== input.id)];
  const ok = writeAllDrafts(next);
  if (!ok) return null;
  emitDraftsUpdated();
  return snapshot;
}

export function renameStudioDraft(
  id: string,
  nextTitle: string
): StudioDraftSnapshot | null {
  const cleaned = nextTitle.trim();
  if (!id || !cleaned) return null;
  const drafts = readAllDrafts();
  const target = drafts.find((d) => d.id === id);
  if (!target) return null;
  const updated: StudioDraftSnapshot = {
    ...target,
    title: cleaned.slice(0, 90),
    savedKind: 'manual',
    updatedAt: Date.now(),
  };
  const next = [updated, ...drafts.filter((d) => d.id !== id)];
  if (!writeAllDrafts(next)) return null;
  emitDraftsUpdated();
  return updated;
}

export function duplicateStudioDraft(id: string): StudioDraftSnapshot | null {
  const drafts = readAllDrafts();
  const source = drafts.find((d) => d.id === id);
  if (!source) return null;
  const now = Date.now();
  const clonedData: StudioDraftData = JSON.parse(JSON.stringify(source.data));
  const duplicate: StudioDraftSnapshot = {
    ...source,
    id: createDraftId(),
    title: `${source.title} (copie)`.slice(0, 90),
    savedKind: 'manual',
    createdAt: now,
    updatedAt: now,
    data: clonedData,
  };
  const next = [duplicate, ...drafts];
  if (!writeAllDrafts(next)) return null;
  emitDraftsUpdated();
  return duplicate;
}

export function deleteStudioDraft(id: string): boolean {
  if (!id) return false;
  const drafts = readAllDrafts();
  const next = drafts.filter((d) => d.id !== id);
  if (next.length === drafts.length) return false;
  const ok = writeAllDrafts(next);
  if (ok) emitDraftsUpdated();
  return ok;
}

export function formatDraftClockTime(ts: number): string {
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  } catch {
    return '';
  }
}

export function formatRelativeDraftTime(ts: number, now = Date.now()): string {
  const diffSec = Math.max(0, Math.round((now - ts) / 1000));
  if (diffSec < 45) return 'À l’instant';
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `Il y a ${diffMin} min`;
  const diffH = Math.round(diffMin / 60);
  if (diffH < 24) return `Il y a ${diffH} h`;
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  } catch {
    return '';
  }
}
