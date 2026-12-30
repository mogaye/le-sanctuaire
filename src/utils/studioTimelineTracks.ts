import type {
  AmbientSoundPresetId,
  SerializedExtraAudioTrack,
  StudioAudioClip,
} from './studioAmbientAudio.ts';
import type { StudioSfxId } from './studioSoundEffects.ts';
import type {
  StudioImageOverlayFitMode,
  StudioImageOverlayTransition,
} from './studioImageOverlays.ts';
import { resolveImageOverlayFrameState } from './studioImageOverlays.ts';
import type {
  TextOverlayAlignId,
  TextOverlayBgStyleId,
  TextOverlayTransitionId,
} from './studioTextOverlays.ts';
import {
  type VoiceEffectPresetId,
  type VoiceEffectSegment,
  normalizeVoiceEffectSegments,
} from './studioVoiceEffects.ts';
import {
  type QuranImageTransitionId,
  isValidQuranTransitionId,
  renderQuranImageTransition,
} from './quranImageTransitions.ts';

export type TimelineElementKind =
  | 'video'
  | 'image'
  | 'music'
  | 'voice'
  | 'sfx'
  | 'text';

export interface TimelineTrackElement {
  id: string;
  kind: TimelineElementKind;
  label: string;
  startSec: number;
  durationSec: number;
  sourceDurationSec?: number;
  trimStartSec: number;
  muted: boolean;
  volumePct: number;
  loop: boolean;
  // Media source (independent per element)
  url?: string;
  thumbUrl?: string;
  presetId?: AmbientSoundPresetId;
  sfxId?: StudioSfxId;
  voiceAudioId?: string;
  channels?: Float32Array[];
  sampleRate?: number;
  peaks?: number[];
  // Visual transform / overlay properties (for video, image, text)
  xPct: number;
  yPct: number;
  widthPct: number;
  opacityPct: number;
  fitMode: StudioImageOverlayFitMode;
  cornerRadiusPx: number;
  borderWidthPx: number;
  borderColor: string;
  shadowEnabled: boolean;
  rotationDeg: number;
  transition: StudioImageOverlayTransition;
  zIndex: number;
  // Text-specific properties
  text?: string;
  fontSizePx?: number;
  color?: string;
  bgStyle?: TextOverlayBgStyleId;
  align?: TextOverlayAlignId;
  textTransition?: TextOverlayTransitionId;
  // Audio modulation (for music, voice, sfx)
  voiceEffectId?: VoiceEffectPresetId;
  voicePitchSemitones?: number | null;
  voiceEffectSegments?: VoiceEffectSegment[];
  // Per-cut outgoing transition toward the next adjacent visual clip on the same track
  outTransitionId?: QuranImageTransitionId | 'none';
  outTransitionDurationSec?: number;
  // Continuity placement on built-in V1 Scènes / A1 Audio principal rows (never overlaps base clip)
  continuitySlot?: 'before' | 'after';
  continuityOrder?: number;
}

export interface StudioUniversalTrack {
  id: string;
  name: string;
  muted: boolean;
  hidden: boolean;
  locked: boolean;
  volumePct: number;
  elements: TimelineTrackElement[];
}

export interface TimelineClipboardPayload {
  element: TimelineTrackElement;
  copiedFromTrackId: string;
  copiedAt: number;
}

export interface SerializedDraftTimelineElement
  extends Omit<TimelineTrackElement, 'channels' | 'sampleRate'> {
  peaks?: number[];
}

export interface SerializedDraftUniversalTrack {
  id: string;
  name: string;
  muted: boolean;
  hidden: boolean;
  locked: boolean;
  volumePct: number;
  elements: SerializedDraftTimelineElement[];
}

export interface TimelineElementVisualStyleMeta {
  label: string;
  shortLabel: string;
  bgClass: string;
  selectedBgClass: string;
  borderClass: string;
  textClass: string;
  badgeBgClass: string;
  overviewColor: string;
}

export const TIMELINE_ELEMENT_KIND_META: Record<
  TimelineElementKind,
  TimelineElementVisualStyleMeta
> = {
  video: {
    label: 'Vidéo',
    shortLabel: 'VID',
    bgClass: 'bg-[#1f344d]',
    selectedBgClass: 'bg-[#2a4a6e]',
    borderClass: 'border-[#5495d1]/85',
    textClass: 'text-[#dbeafe]',
    badgeBgClass: 'bg-[#3b82f6]',
    overviewColor: '#4f8fd0',
  },
  image: {
    label: 'Image',
    shortLabel: 'IMG',
    bgClass: 'bg-[#2b3f1d]',
    selectedBgClass: 'bg-[#3d5c28]',
    borderClass: 'border-[#8cc742]/85',
    textClass: 'text-[#e2f5c5]',
    badgeBgClass: 'bg-[#65a30d]',
    overviewColor: '#8ec93c',
  },
  music: {
    label: 'Musique',
    shortLabel: 'MUS',
    bgClass: 'bg-[#133b3b]',
    selectedBgClass: 'bg-[#1c5757]',
    borderClass: 'border-[#2dd4bf]/80',
    textClass: 'text-[#ccfbf1]',
    badgeBgClass: 'bg-[#0d9488]',
    overviewColor: '#2dd4bf',
  },
  voice: {
    label: 'Voix',
    shortLabel: 'VOX',
    bgClass: 'bg-[#2e244d]',
    selectedBgClass: 'bg-[#433370]',
    borderClass: 'border-[#a78bfa]/85',
    textClass: 'text-[#ede9fe]',
    badgeBgClass: 'bg-[#7c3aed]',
    overviewColor: '#a78bfa',
  },
  sfx: {
    label: 'Effet sonore',
    shortLabel: 'SFX',
    bgClass: 'bg-[#4a2e16]',
    selectedBgClass: 'bg-[#6b411c]',
    borderClass: 'border-[#f59e0b]/85',
    textClass: 'text-[#fef3c7]',
    badgeBgClass: 'bg-[#d97706]',
    overviewColor: '#f59e0b',
  },
  text: {
    label: 'Texte',
    shortLabel: 'TXT',
    bgClass: 'bg-[#47412b]',
    selectedBgClass: 'bg-[#635a38]',
    borderClass: 'border-[#cfc5a1]/90',
    textClass: 'text-[#f8f3e3]',
    badgeBgClass: 'bg-[#a89a67]',
    overviewColor: '#cfc5a1',
  },
};

export function createUniversalTrackId(): string {
  return `utrk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createTimelineElementId(kind: TimelineElementKind = 'video'): string {
  return `uel_${kind}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function clampNum(
  val: number | undefined,
  min: number,
  max: number,
  fallback: number
): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, val));
}

export function isAudioTimelineElementKind(kind: TimelineElementKind): boolean {
  return kind === 'music' || kind === 'voice' || kind === 'sfx';
}

export function isVisualTimelineElementKind(kind: TimelineElementKind): boolean {
  return kind === 'video' || kind === 'image' || kind === 'text';
}

export type TimelineTrackCategory = 'empty' | 'media' | 'audio' | 'sfx' | 'text';

/**
 * Strict track separation rules:
 * - 'media': images and videos go together (never mixed with audio, SFX, or text)
 * - 'audio': voice & music audio only (never mixed with images/videos or SFX)
 * - 'sfx': sound effects / noises on their own dedicated track
 * - 'text': text/subtitle elements on their own track
 */
export function getElementTrackCategory(
  kind: TimelineElementKind
): Exclude<TimelineTrackCategory, 'empty'> {
  if (kind === 'video' || kind === 'image') return 'media';
  if (kind === 'sfx') return 'sfx';
  if (kind === 'text') return 'text';
  return 'audio';
}

export function getTrackCategory(
  track: Pick<StudioUniversalTrack, 'id' | 'elements'> | null | undefined
): TimelineTrackCategory {
  if (!track) return 'empty';
  if (track.id === '__builtin_v1_scenes__') return 'media';
  if (track.id === '__builtin_a1_audio__') return 'audio';
  const els = track.elements || [];
  if (els.length === 0) return 'empty';
  return getElementTrackCategory(els[0].kind);
}

export function getTrackCategoryLabel(category: TimelineTrackCategory): string {
  if (category === 'media') return 'Médias (images / vidéos)';
  if (category === 'audio') return 'Audio';
  if (category === 'sfx') return 'Bruits & SFX';
  if (category === 'text') return 'Textes';
  return 'Piste libre';
}

export function canAddKindToTrack(
  track: Pick<StudioUniversalTrack, 'id' | 'elements'> | null | undefined,
  kind: TimelineElementKind
): boolean {
  const cat = getTrackCategory(track);
  if (cat === 'empty') return true;
  return cat === getElementTrackCategory(kind);
}

function cloneChannels(channels?: Float32Array[]): Float32Array[] | undefined {
  if (!Array.isArray(channels) || channels.length === 0) return undefined;
  return channels.map((ch) => new Float32Array(ch));
}

function cloneVoiceEffectSegments(
  segs?: VoiceEffectSegment[]
): VoiceEffectSegment[] | undefined {
  if (!Array.isArray(segs) || segs.length === 0) return undefined;
  return segs.map((s) => ({ ...s }));
}

export function cloneTimelineElement(
  el: TimelineTrackElement,
  overrides?: Partial<TimelineTrackElement>
): TimelineTrackElement {
  return {
    ...el,
    channels: cloneChannels(overrides?.channels ?? el.channels),
    peaks: Array.isArray(overrides?.peaks ?? el.peaks)
      ? [...(overrides?.peaks ?? el.peaks)!]
      : undefined,
    voiceEffectSegments: cloneVoiceEffectSegments(
      overrides?.voiceEffectSegments ?? el.voiceEffectSegments
    ),
    ...overrides,
  };
}

export function normalizeTimelineElement(
  raw: Partial<TimelineTrackElement> & { kind: TimelineElementKind }
): TimelineTrackElement {
  const minDur = 0.15;
  const startSec = Number(clampNum(raw.startSec, 0, 86400, 0).toFixed(3));
  const durationSec = Number(clampNum(raw.durationSec, minDur, 86400, 4).toFixed(3));
  const trimStartSec = Number(clampNum(raw.trimStartSec, 0, 86400, 0).toFixed(3));
  const defaultMeta = TIMELINE_ELEMENT_KIND_META[raw.kind] || TIMELINE_ELEMENT_KIND_META.video;
  const isFullFrameDefault = raw.kind === 'video';

  return {
    id: raw.id || createTimelineElementId(raw.kind),
    kind: raw.kind,
    label: (raw.label || defaultMeta.label).trim() || defaultMeta.label,
    startSec,
    durationSec,
    sourceDurationSec:
      typeof raw.sourceDurationSec === 'number' &&
      Number.isFinite(raw.sourceDurationSec) &&
      raw.sourceDurationSec > 0
        ? Number(raw.sourceDurationSec.toFixed(3))
        : undefined,
    trimStartSec,
    muted: Boolean(raw.muted),
    volumePct: Math.round(clampNum(raw.volumePct, 0, 100, raw.kind === 'music' ? 40 : 100)),
    loop: Boolean(raw.loop),
    url: raw.url,
    thumbUrl: raw.thumbUrl,
    presetId: raw.presetId,
    sfxId: raw.sfxId,
    voiceAudioId: raw.voiceAudioId,
    channels: raw.channels,
    sampleRate: raw.sampleRate,
    peaks: Array.isArray(raw.peaks) ? raw.peaks : undefined,
    xPct: Number(clampNum(raw.xPct, 0, 100, 50).toFixed(1)),
    yPct: Number(clampNum(raw.yPct, 0, 100, 50).toFixed(1)),
    widthPct: Number(
      clampNum(raw.widthPct, 8, 100, isFullFrameDefault ? 100 : raw.kind === 'image' ? 56 : 80).toFixed(1)
    ),
    opacityPct: Math.round(clampNum(raw.opacityPct, 5, 100, 100)),
    fitMode: raw.fitMode === 'cover' ? 'cover' : raw.fitMode === 'contain' ? 'contain' : isFullFrameDefault ? 'cover' : 'contain',
    cornerRadiusPx: Math.round(
      clampNum(raw.cornerRadiusPx, 0, 120, isFullFrameDefault ? 0 : 14)
    ),
    borderWidthPx: Math.round(clampNum(raw.borderWidthPx, 0, 20, 0)),
    borderColor:
      typeof raw.borderColor === 'string' && raw.borderColor.trim()
        ? raw.borderColor
        : '#FFFFFF',
    shadowEnabled: raw.shadowEnabled ?? !isFullFrameDefault,
    rotationDeg: Math.round(clampNum(raw.rotationDeg, -45, 45, 0)),
    transition:
      raw.transition === 'none' ||
      raw.transition === 'zoom' ||
      raw.transition === 'slide_up' ||
      raw.transition === 'fade'
        ? raw.transition
        : raw.kind === 'video'
        ? 'none'
        : 'fade',
    zIndex: Math.round(clampNum(raw.zIndex, 1, 9999, 1)),
    text: raw.text,
    fontSizePx:
      typeof raw.fontSizePx === 'number' && Number.isFinite(raw.fontSizePx)
        ? Math.round(clampNum(raw.fontSizePx, 12, 160, 42))
        : raw.kind === 'text'
        ? 42
        : undefined,
    color: raw.color || (raw.kind === 'text' ? '#FFFFFF' : undefined),
    bgStyle: raw.bgStyle || (raw.kind === 'text' ? 'dark_pill' : undefined),
    align: raw.align || (raw.kind === 'text' ? 'center' : undefined),
    textTransition: raw.textTransition || (raw.kind === 'text' ? 'fade' : undefined),
    voiceEffectId: raw.voiceEffectId,
    voicePitchSemitones: raw.voicePitchSemitones,
    voiceEffectSegments: raw.voiceEffectSegments
      ? normalizeVoiceEffectSegments(raw.voiceEffectSegments)
      : undefined,
    outTransitionId:
      raw.outTransitionId === 'none'
        ? 'none'
        : isValidQuranTransitionId(raw.outTransitionId)
        ? raw.outTransitionId
        : undefined,
    outTransitionDurationSec:
      typeof raw.outTransitionDurationSec === 'number' &&
      Number.isFinite(raw.outTransitionDurationSec)
        ? Number(clampNum(raw.outTransitionDurationSec, 0.2, 3.0, 0.8).toFixed(2))
        : undefined,
    continuitySlot:
      raw.continuitySlot === 'before' || raw.continuitySlot === 'after'
        ? raw.continuitySlot
        : undefined,
    continuityOrder:
      typeof raw.continuityOrder === 'number' && Number.isFinite(raw.continuityOrder)
        ? raw.continuityOrder
        : undefined,
  };
}

export function createUniversalTrack(
  name?: string,
  existingCount = 0
): StudioUniversalTrack {
  return {
    id: createUniversalTrackId(),
    name: (name && name.trim()) || `Piste ${existingCount + 1}`,
    muted: false,
    hidden: false,
    locked: false,
    volumePct: 100,
    elements: [],
  };
}

export function createTimelineElement(
  input: Partial<TimelineTrackElement> & { kind: TimelineElementKind }
): TimelineTrackElement {
  return normalizeTimelineElement({
    ...input,
    id: input.id || createTimelineElementId(input.kind),
  });
}

/**
 * Computes the end time (in seconds) of the last element on a track.
 * Useful when appending multiple elements sequentially without replacing existing ones.
 */
export function computeSequentialStartSec(track: StudioUniversalTrack): number {
  if (!track.elements || track.elements.length === 0) return 0;
  let maxEnd = 0;
  for (const el of track.elements) {
    const end = Math.max(0, el.startSec) + Math.max(0.15, el.durationSec);
    if (end > maxEnd) maxEnd = end;
  }
  return Number(maxEnd.toFixed(3));
}

/**
 * Computes total duration needed to fit every element across all universal tracks.
 * Never truncates or deletes elements placed beyond base sequence duration.
 */
export interface ContinuityReflowResult {
  elements: TimelineTrackElement[];
  beforeTotalSec: number;
  afterTotalSec: number;
  totalSec: number;
}

/**
 * Packs elements on built-in V1 Scènes / A1 Audio principal into strict contiguous continuity:
 * - 'before' elements sit sequentially at [0, beforeTotalSec)
 * - Base scene/audio sits at [beforeTotalSec, beforeTotalSec + baseDur)
 * - 'after' elements sit sequentially at [beforeTotalSec + baseDur, totalSec)
 */
export function reflowBuiltinContinuityElements(
  elements: TimelineTrackElement[],
  baseDur: number
): ContinuityReflowResult {
  const safeBase =
    Number.isFinite(baseDur) && baseDur > 0.05 ? baseDur : 0;
  const sortFn = (a: TimelineTrackElement, b: TimelineTrackElement) => {
    const oa = typeof a.continuityOrder === 'number' ? a.continuityOrder : a.startSec;
    const ob = typeof b.continuityOrder === 'number' ? b.continuityOrder : b.startSec;
    if (oa !== ob) return oa - ob;
    return a.id.localeCompare(b.id);
  };
  // When baseDur is 0 (blank project with no surah/base sequence), pack every clip contiguously from 0s
  if (safeBase === 0) {
    const sorted = [...elements].sort(sortFn);
    let cursor = 0;
    const packed = sorted.map((el, idx) => {
      const startSec = Number(cursor.toFixed(3));
      cursor += Math.max(0.15, el.durationSec);
      return {
        ...el,
        continuitySlot: 'after' as const,
        continuityOrder: idx,
        startSec,
      };
    });
    const totalSec = Number(cursor.toFixed(3));
    return {
      elements: packed,
      beforeTotalSec: 0,
      afterTotalSec: totalSec,
      totalSec,
    };
  }

  const beforeEls = elements.filter((e) => e.continuitySlot === 'before').sort(sortFn);
  const afterEls = elements.filter((e) => e.continuitySlot !== 'before').sort(sortFn);

  let beforeCursor = 0;
  const packedBefore = beforeEls.map((el, idx) => {
    const startSec = Number(beforeCursor.toFixed(3));
    beforeCursor += Math.max(0.15, el.durationSec);
    return {
      ...el,
      continuitySlot: 'before' as const,
      continuityOrder: idx,
      startSec,
    };
  });

  const beforeTotalSec = Number(beforeCursor.toFixed(3));
  let afterCursor = beforeTotalSec + safeBase;
  const packedAfter = afterEls.map((el, idx) => {
    const startSec = Number(afterCursor.toFixed(3));
    afterCursor += Math.max(0.15, el.durationSec);
    return {
      ...el,
      continuitySlot: 'after' as const,
      continuityOrder: idx,
      startSec,
    };
  });

  const afterTotalSec = Number(Math.max(0, afterCursor - (beforeTotalSec + safeBase)).toFixed(3));
  return {
    elements: [...packedBefore, ...packedAfter],
    beforeTotalSec,
    afterTotalSec,
    totalSec: Number((beforeTotalSec + safeBase + afterTotalSec).toFixed(3)),
  };
}

/**
 * Reorders an element inside a contiguous built-in track based on a dragged center timestamp.
 * Allows smooth slide-to-reorder between multiple images/videos on the same track.
 */
export function reorderBuiltinElementsByCenterSec(
  elements: TimelineTrackElement[],
  draggedId: string,
  targetCenterSec: number,
  baseDur: number
): TimelineTrackElement[] {
  const safeBase = Number.isFinite(baseDur) && baseDur > 0.05 ? baseDur : 0;
  const packed = reflowBuiltinContinuityElements(elements, safeBase);
  const dragged = packed.elements.find((e) => e.id === draggedId);
  if (!dragged) return elements;

  if (safeBase === 0) {
    const others = packed.elements.filter((e) => e.id !== draggedId);
    let insertIdx = others.length;
    for (let i = 0; i < others.length; i++) {
      const mid = others[i].startSec + others[i].durationSec / 2;
      if (targetCenterSec < mid) {
        insertIdx = i;
        break;
      }
    }
    const nextOrdered = [
      ...others.slice(0, insertIdx),
      dragged,
      ...others.slice(insertIdx),
    ].map((el, idx) => ({
      ...el,
      continuitySlot: 'after' as const,
      continuityOrder: idx,
    }));
    return reflowBuiltinContinuityElements(nextOrdered, 0).elements;
  }

  const midpoint = packed.beforeTotalSec + safeBase / 2;
  const nextSlot: 'before' | 'after' = targetCenterSec < midpoint ? 'before' : 'after';
  const sameSlotOthers = packed.elements.filter(
    (e) => e.id !== draggedId && e.continuitySlot === nextSlot
  );
  const otherSlotEls = packed.elements.filter(
    (e) => e.id !== draggedId && e.continuitySlot !== nextSlot
  );
  let insertIdx = sameSlotOthers.length;
  for (let i = 0; i < sameSlotOthers.length; i++) {
    const mid = sameSlotOthers[i].startSec + sameSlotOthers[i].durationSec / 2;
    if (targetCenterSec < mid) {
      insertIdx = i;
      break;
    }
  }
  const reorderedSlot = [
    ...sameSlotOthers.slice(0, insertIdx),
    { ...dragged, continuitySlot: nextSlot },
    ...sameSlotOthers.slice(insertIdx),
  ].map((el, idx) => ({ ...el, continuityOrder: idx }));
  return reflowBuiltinContinuityElements([...otherSlotEls, ...reorderedSlot], safeBase).elements;
}

export interface VisualClipCut {
  fromElement: TimelineTrackElement;
  toElement: TimelineTrackElement;
  cutSec: number;
  gapSec: number;
  transitionId: QuranImageTransitionId | 'none';
  durationSec: number;
}

/**
 * Finds adjacent visual clips (video/image) on a track whose boundary forms a cut
 * eligible for a between-clip transition.
 */
export function findAdjacentVisualCuts(
  elements: TimelineTrackElement[],
  maxGapSec = 0.45
): VisualClipCut[] {
  const visuals = (elements || [])
    .filter((el) => el.kind === 'video' || el.kind === 'image')
    .sort((a, b) => a.startSec - b.startSec || a.id.localeCompare(b.id));
  if (visuals.length < 2) return [];
  const cuts: VisualClipCut[] = [];
  for (let i = 0; i < visuals.length - 1; i++) {
    const fromEl = visuals[i];
    const toEl = visuals[i + 1];
    const fromEnd = fromEl.startSec + fromEl.durationSec;
    const gapSec = toEl.startSec - fromEnd;
    if (gapSec <= maxGapSec && toEl.startSec >= fromEl.startSec + 0.05) {
      const cutSec = Number(((fromEnd + toEl.startSec) / 2).toFixed(3));
      const transitionId: QuranImageTransitionId | 'none' =
        fromEl.outTransitionId && fromEl.outTransitionId !== 'none'
          ? fromEl.outTransitionId
          : 'none';
      const maxDur = Math.max(
        0.2,
        Math.min(3.0, Math.min(fromEl.durationSec, toEl.durationSec) * 0.85)
      );
      const rawDur =
        typeof fromEl.outTransitionDurationSec === 'number' &&
        Number.isFinite(fromEl.outTransitionDurationSec)
          ? fromEl.outTransitionDurationSec
          : 0.8;
      cuts.push({
        fromElement: fromEl,
        toElement: toEl,
        cutSec,
        gapSec: Number(gapSec.toFixed(3)),
        transitionId,
        durationSec: Number(Math.min(maxDur, Math.max(0.2, rawDur)).toFixed(2)),
      });
    }
  }
  return cuts;
}

export function reflowBuiltinTrackInList(
  tracks: StudioUniversalTrack[],
  trackId: string,
  baseDur: number
): StudioUniversalTrack[] {
  return tracks.map((tr) => {
    if (tr.id !== trackId) return tr;
    const packed = reflowBuiltinContinuityElements(tr.elements || [], baseDur);
    return { ...tr, elements: packed.elements };
  });
}

export function computeMaxUniversalTimelineDuration(
  tracks: StudioUniversalTrack[]
): number {
  let maxEnd = 0;
  for (const tr of tracks) {
    for (const el of tr.elements || []) {
      const end = Math.max(0, el.startSec) + Math.max(0.15, el.durationSec);
      if (end > maxEnd) maxEnd = end;
    }
  }
  return Number(maxEnd.toFixed(3));
}

/**
 * Appends ANY element (video, image, music, voice, sfx, text) to ANY track.
 * - Never restricts by the type of existing elements.
 * - Never replaces any existing element.
 * - No artificial element count limit.
 * - Never creates a new track automatically.
 */
export function addElementToTrack(
  tracks: StudioUniversalTrack[],
  trackId: string,
  element: TimelineTrackElement
): StudioUniversalTrack[] {
  const normalized = normalizeTimelineElement(element);
  return tracks.map((t) => {
    if (t.id !== trackId) return t;
    return {
      ...t,
      elements: [...t.elements, normalized],
    };
  });
}

/**
 * Updates a single element on a track without affecting any other element.
 */
export function updateElementInTrack(
  tracks: StudioUniversalTrack[],
  trackId: string,
  elementId: string,
  patch: Partial<TimelineTrackElement>
): StudioUniversalTrack[] {
  return tracks.map((t) => {
    if (t.id !== trackId) return t;
    return {
      ...t,
      elements: t.elements.map((el) => {
        if (el.id !== elementId) return el;
        return normalizeTimelineElement({
          ...el,
          ...patch,
          id: el.id,
        });
      }),
    };
  });
}

/**
 * Moves an element independently within the same track or across ANY other track.
 * Preserves all element properties (independent clone).
 */
export function moveElementBetweenTracks(
  tracks: StudioUniversalTrack[],
  fromTrackId: string,
  toTrackId: string,
  elementId: string,
  newStartSec?: number
): StudioUniversalTrack[] {
  if (fromTrackId === toTrackId) {
    if (typeof newStartSec !== 'number') return tracks;
    return updateElementInTrack(tracks, fromTrackId, elementId, {
      startSec: Math.max(0, newStartSec),
    });
  }
  const sourceTrack = tracks.find((t) => t.id === fromTrackId);
  const targetTrackExists = tracks.some((t) => t.id === toTrackId);
  if (!sourceTrack || !targetTrackExists) return tracks;

  const moving = sourceTrack.elements.find((el) => el.id === elementId);
  if (!moving) return tracks;

  const movedElement = normalizeTimelineElement({
    ...moving,
    startSec:
      typeof newStartSec === 'number' ? Math.max(0, newStartSec) : moving.startSec,
  });

  return tracks.map((t) => {
    if (t.id === fromTrackId) {
      return {
        ...t,
        elements: t.elements.filter((el) => el.id !== elementId),
      };
    }
    if (t.id === toTrackId) {
      return {
        ...t,
        elements: [...t.elements, movedElement],
      };
    }
    return t;
  });
}

/**
 * Duplicates a single element independently on the same track.
 * Places the copy right after the original (never replaces existing elements).
 */
export function duplicateElementInTrack(
  tracks: StudioUniversalTrack[],
  trackId: string,
  elementId: string
): { tracks: StudioUniversalTrack[]; createdElementId: string | null } {
  let createdElementId: string | null = null;
  const nextTracks = tracks.map((t) => {
    if (t.id !== trackId) return t;
    const orig = t.elements.find((el) => el.id === elementId);
    if (!orig) return t;
    const nextStart = Number(
      (Math.max(0, orig.startSec) + Math.max(0.15, orig.durationSec)).toFixed(3)
    );
    const dupId = createTimelineElementId(orig.kind);
    createdElementId = dupId;
    const dup = cloneTimelineElement(orig, {
      id: dupId,
      startSec: nextStart,
      zIndex: t.elements.length + 1,
    });
    return {
      ...t,
      elements: [...t.elements, normalizeTimelineElement(dup)],
    };
  });
  return { tracks: nextTracks, createdElementId };
}

/**
 * Splits a single element into two independent elements at `atSec`.
 * Preserves exact trimStartSec synchronization for video, music, and voice elements.
 */
export function splitElementInTrack(
  tracks: StudioUniversalTrack[],
  trackId: string,
  elementId: string,
  atSec: number
): { tracks: StudioUniversalTrack[]; rightElementId: string | null } {
  let rightElementId: string | null = null;
  const nextTracks = tracks.map((t) => {
    if (t.id !== trackId) return t;
    const orig = t.elements.find((el) => el.id === elementId);
    if (!orig) return t;
    const splitAt = Number(atSec.toFixed(3));
    const origEnd = orig.startSec + orig.durationSec;
    if (splitAt <= orig.startSec + 0.15 || splitAt >= origEnd - 0.15) {
      return t;
    }
    const leftDur = Number((splitAt - orig.startSec).toFixed(3));
    const rightDur = Number((origEnd - splitAt).toFixed(3));

    const leftSegs = orig.voiceEffectSegments
      ? normalizeVoiceEffectSegments(
          orig.voiceEffectSegments
            .filter((s) => s.startSec < splitAt)
            .map((s) => ({ ...s, endSec: Math.min(splitAt, s.endSec) }))
        )
      : undefined;
    const rightSegs = orig.voiceEffectSegments
      ? normalizeVoiceEffectSegments(
          orig.voiceEffectSegments
            .filter((s) => s.endSec > splitAt)
            .map((s) => ({ ...s, startSec: Math.max(splitAt, s.startSec) }))
        )
      : undefined;

    const leftEl = normalizeTimelineElement(
      cloneTimelineElement(orig, {
        durationSec: leftDur,
        voiceEffectSegments: leftSegs,
      })
    );

    const newRightId = createTimelineElementId(orig.kind);
    rightElementId = newRightId;
    const advanceTrim =
      orig.kind === 'video' || orig.kind === 'voice' || orig.kind === 'music';
    const rightEl = normalizeTimelineElement(
      cloneTimelineElement(orig, {
        id: newRightId,
        startSec: splitAt,
        durationSec: rightDur,
        trimStartSec: advanceTrim
          ? Number(((orig.trimStartSec || 0) + leftDur).toFixed(3))
          : orig.trimStartSec || 0,
        voiceEffectSegments: rightSegs,
      })
    );

    return {
      ...t,
      elements: t.elements.flatMap((el) =>
        el.id === elementId ? [leftEl, rightEl] : [el]
      ),
    };
  });
  return { tracks: nextTracks, rightElementId };
}

/**
 * Removes only the specified element from the specified track.
 */
export function removeElementFromTrack(
  tracks: StudioUniversalTrack[],
  trackId: string,
  elementId: string
): StudioUniversalTrack[] {
  return tracks.map((t) => {
    if (t.id !== trackId) return t;
    return {
      ...t,
      elements: t.elements.filter((el) => el.id !== elementId),
    };
  });
}

/**
 * Copies an element into an independent clipboard payload.
 */
export function copyElementToClipboard(
  trackId: string,
  element: TimelineTrackElement
): TimelineClipboardPayload {
  return {
    element: cloneTimelineElement(element),
    copiedFromTrackId: trackId,
    copiedAt: Date.now(),
  };
}

/**
 * Pastes a copied element onto ANY target track at `startSec`.
 * Preserves all properties and assigns a fresh independent ID.
 */
export function pasteElementFromClipboard(
  tracks: StudioUniversalTrack[],
  targetTrackId: string,
  clipboard: TimelineClipboardPayload,
  startSec: number
): { tracks: StudioUniversalTrack[]; createdElementId: string | null } {
  const targetTrack = tracks.find((t) => t.id === targetTrackId);
  if (!targetTrack) return { tracks, createdElementId: null };
  const newId = createTimelineElementId(clipboard.element.kind);
  const pasted = normalizeTimelineElement(
    cloneTimelineElement(clipboard.element, {
      id: newId,
      startSec: Math.max(0, Number(startSec.toFixed(3))),
      zIndex: targetTrack.elements.length + 1,
    })
  );
  return {
    tracks: addElementToTrack(tracks, targetTrackId, pasted),
    createdElementId: newId,
  };
}

/**
 * Packs overlapping elements inside a single track into sub-lanes strictly for clear visual display.
 * Does NOT alter element timing or block overlaps.
 */
export function packElementsIntoSubLanes(
  elements: TimelineTrackElement[]
): { lanes: Array<{ element: TimelineTrackElement; laneIndex: number }>; laneCount: number } {
  if (!elements || elements.length === 0) {
    return { lanes: [], laneCount: 1 };
  }
  const sorted = [...elements].sort((a, b) => a.startSec - b.startSec);
  const laneEnds: number[] = [];
  const assignments: Array<{ element: TimelineTrackElement; laneIndex: number }> = [];

  for (const el of sorted) {
    const start = el.startSec;
    const end = el.startSec + el.durationSec;
    let chosen = -1;
    for (let i = 0; i < laneEnds.length; i++) {
      if (start >= laneEnds[i] - 0.01) {
        chosen = i;
        break;
      }
    }
    if (chosen === -1) {
      chosen = laneEnds.length;
      laneEnds.push(end);
    } else {
      laneEnds[chosen] = Math.max(laneEnds[chosen], end);
    }
    assignments.push({ element: el, laneIndex: chosen });
  }

  return { lanes: assignments, laneCount: Math.max(1, laneEnds.length) };
}

/**
 * Returns a human-readable summary of element kinds inside a track (informational only).
 */
export function computeTrackKindSummary(track: StudioUniversalTrack): string {
  const els = track.elements || [];
  if (els.length === 0) return 'Vide · Tous médias';
  const kinds = new Set<TimelineElementKind>(els.map((e) => e.kind));
  if (kinds.size > 1) return `Mixte · ${els.length} élém.`;
  const only = els[0].kind;
  const label = TIMELINE_ELEMENT_KIND_META[only].label;
  return `${label} · ${els.length}`;
}

/**
 * Resolves all active visual elements (video, image, text) at timestamp `atSec`,
 * preserving track stacking order (lower index = behind, higher index = in front).
 */
export function resolveActiveVisualElements(
  tracks: StudioUniversalTrack[],
  atSec: number
): Array<{ track: StudioUniversalTrack; element: TimelineTrackElement }> {
  const out: Array<{ track: StudioUniversalTrack; element: TimelineTrackElement }> = [];
  for (const track of tracks) {
    if (track.hidden) continue;
    for (const el of track.elements || []) {
      if (!isVisualTimelineElementKind(el.kind)) continue;
      const end = el.startSec + el.durationSec;
      if (atSec >= el.startSec && atSec < end) {
        out.push({ track, element: el });
      }
    }
  }
  return out;
}

/**
 * Converts all audio elements (`music`, `voice`, `sfx`) inside universal tracks
 * into SerializedExtraAudioTrack[] for seamless playback and MP4 export.
 */
export interface UniversalAudioFallbackItem {
  id: string;
  name: string;
  buffer: AudioBuffer;
  durationSec?: number;
}

export function universalTracksToSerializedAudioTracks(
  tracks: StudioUniversalTrack[],
  fallbackVoiceItems?: UniversalAudioFallbackItem[]
): SerializedExtraAudioTrack[] {
  const result: SerializedExtraAudioTrack[] = [];
  for (const track of tracks) {
    const audioEls = (track.elements || []).filter((el) =>
      isAudioTimelineElementKind(el.kind)
    );
    if (audioEls.length === 0) continue;

    const clips = audioEls
      .map((el): StudioAudioClip | null => {
        if (el.kind === 'sfx' && el.sfxId) {
          return {
            id: el.id,
            label: el.label,
            kind: 'sfx',
            sfxId: el.sfxId,
            startSec: el.startSec,
            durationSec: el.durationSec,
            sourceDurationSec: el.sourceDurationSec || el.durationSec,
            trimStartSec: el.trimStartSec || 0,
            volumePct: el.volumePct,
            muted: el.muted,
            loop: el.loop,
            peaks: el.peaks,
            voiceEffectId: el.voiceEffectId,
            voicePitchSemitones: el.voicePitchSemitones,
            voiceEffectSegments: el.voiceEffectSegments,
          };
        }
        if (el.kind === 'music' && el.presetId) {
          return {
            id: el.id,
            label: el.label,
            kind: 'ambient',
            presetId: el.presetId,
            startSec: el.startSec,
            durationSec: el.durationSec,
            sourceDurationSec: el.sourceDurationSec || 6,
            trimStartSec: el.trimStartSec || 0,
            volumePct: el.volumePct,
            muted: el.muted,
            loop: el.loop,
            peaks: el.peaks,
            voiceEffectId: el.voiceEffectId,
            voicePitchSemitones: el.voicePitchSemitones,
            voiceEffectSegments: el.voiceEffectSegments,
          };
        }
        if (el.channels && el.channels.length > 0) {
          return {
            id: el.id,
            label: el.label,
            kind: 'custom',
            startSec: el.startSec,
            durationSec: el.durationSec,
            sourceDurationSec: el.sourceDurationSec || el.durationSec,
            trimStartSec: el.trimStartSec || 0,
            volumePct: el.volumePct,
            muted: el.muted,
            loop: el.loop,
            channels: el.channels,
            sampleRate: el.sampleRate,
            peaks: el.peaks,
            voiceAudioId: el.voiceAudioId,
            voiceEffectId: el.voiceEffectId,
            voicePitchSemitones: el.voicePitchSemitones,
            voiceEffectSegments: el.voiceEffectSegments,
          };
        }
        if (fallbackVoiceItems && fallbackVoiceItems.length > 0) {
          const normLabel = (el.label || '').trim().toLowerCase();
          const matched =
            (el.voiceAudioId
              ? fallbackVoiceItems.find((a) => a.id === el.voiceAudioId)
              : undefined) ||
            (normLabel
              ? fallbackVoiceItems.find(
                  (a) => (a.name || '').trim().toLowerCase() === normLabel
                )
              : undefined);
          if (matched && matched.buffer && matched.buffer.numberOfChannels > 0) {
            const channels: Float32Array[] = [];
            for (let ch = 0; ch < Math.min(2, matched.buffer.numberOfChannels); ch++) {
              channels.push(matched.buffer.getChannelData(ch));
            }
            return {
              id: el.id,
              label: el.label,
              kind: 'custom',
              startSec: el.startSec,
              durationSec: el.durationSec,
              sourceDurationSec: el.sourceDurationSec || matched.durationSec || el.durationSec,
              trimStartSec: el.trimStartSec || 0,
              volumePct: el.volumePct,
              muted: el.muted,
              loop: el.loop,
              channels,
              sampleRate: matched.buffer.sampleRate,
              peaks: el.peaks,
              voiceAudioId: el.voiceAudioId || matched.id,
              voiceEffectId: el.voiceEffectId,
              voicePitchSemitones: el.voicePitchSemitones,
              voiceEffectSegments: el.voiceEffectSegments,
            };
          }
        }
        return null;
      })
      .filter((c): c is StudioAudioClip => c !== null);

    if (clips.length === 0) continue;

    result.push({
      id: `uni_${track.id}`,
      label: track.name,
      presetId: 'custom',
      volumePct: track.volumePct,
      muted: track.muted,
      clips: clips.map((c) => ({
        id: c.id,
        label: c.label,
        kind: c.kind,
        presetId: c.presetId,
        sfxId: c.sfxId,
        startSec: c.startSec,
        durationSec: c.durationSec,
        sourceDurationSec: c.sourceDurationSec,
        trimStartSec: c.trimStartSec,
        volumePct: c.volumePct,
        muted: c.muted,
        loop: c.loop,
        channels: c.channels,
        sampleRate: c.sampleRate,
        voiceEffectId: c.voiceEffectId,
        voicePitchSemitones: c.voicePitchSemitones,
        voiceEffectSegments: c.voiceEffectSegments,
      })),
    });
  }
  return result;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

/**
 * Renders active visual elements (video, image, text) from universal tracks onto a 2D canvas.
 * Preserves track stacking order and independent transform/opacity/transition properties.
 */
export function renderUniversalTracksVisualsOnCanvas(
  ctx: CanvasRenderingContext2D,
  tracks: StudioUniversalTrack[],
  mediaCache: {
    images: Map<string, HTMLImageElement>;
    videos: Map<string, HTMLVideoElement>;
  },
  currentSec: number,
  canvasWidth: number,
  canvasHeight: number
): void {
  const resolveMediaSource = (
    el: TimelineTrackElement
  ): { source: HTMLImageElement | HTMLVideoElement; w: number; h: number } | null => {
    if (!el.url) return null;
    if (el.kind === 'video') {
      const vid = mediaCache.videos.get(el.url);
      if (vid && vid.readyState >= 2 && vid.videoWidth > 0 && vid.videoHeight > 0) {
        return { source: vid, w: vid.videoWidth, h: vid.videoHeight };
      }
      return null;
    }
    const img = mediaCache.images.get(el.url);
    if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
      return { source: img, w: img.naturalWidth, h: img.naturalHeight };
    }
    return null;
  };

  // Detect any active between-clip transition windows across visible tracks
  const transitionRenderedIds = new Set<string>();
  const activeTransitionRenders: Array<{
    fromEl: TimelineTrackElement;
    toEl: TimelineTrackElement;
    transitionId: QuranImageTransitionId;
    progress: number;
    zIndex: number;
  }> = [];

  for (const track of tracks) {
    if (track.hidden) continue;
    const cuts = findAdjacentVisualCuts(track.elements || []);
    for (const cut of cuts) {
      if (cut.transitionId === 'none') continue;
      const half = cut.durationSec / 2;
      const winStart = cut.cutSec - half;
      const winEnd = cut.cutSec + half;
      if (currentSec >= winStart && currentSec <= winEnd) {
        const fromSrc = resolveMediaSource(cut.fromElement);
        const toSrc = resolveMediaSource(cut.toElement);
        if (fromSrc && toSrc) {
          const progress = Math.max(
            0,
            Math.min(1, (currentSec - winStart) / Math.max(0.05, cut.durationSec))
          );
          activeTransitionRenders.push({
            fromEl: cut.fromElement,
            toEl: cut.toElement,
            transitionId: cut.transitionId,
            progress,
            zIndex: Math.max(cut.fromElement.zIndex, cut.toElement.zIndex),
          });
          transitionRenderedIds.add(cut.fromElement.id);
          transitionRenderedIds.add(cut.toElement.id);
        }
      }
    }
  }

  for (const trRender of activeTransitionRenders.sort((a, b) => a.zIndex - b.zIndex)) {
    const fromSrc = resolveMediaSource(trRender.fromEl);
    const toSrc = resolveMediaSource(trRender.toEl);
    if (!fromSrc || !toSrc) continue;
    ctx.save();
    renderQuranImageTransition({
      ctx,
      width: canvasWidth,
      height: canvasHeight,
      fromSource: fromSrc.source,
      fromNaturalWidth: fromSrc.w,
      fromNaturalHeight: fromSrc.h,
      toSource: toSrc.source,
      toNaturalWidth: toSrc.w,
      toNaturalHeight: toSrc.h,
      fromScale: 1,
      toScale: 1,
      baseFilter: 'none',
      progress: trRender.progress,
      transitionId: trRender.transitionId,
    });
    ctx.restore();
  }

  const activeItems = resolveActiveVisualElements(tracks, currentSec).filter(
    ({ element }) => !transitionRenderedIds.has(element.id)
  );
  if (activeItems.length === 0) return;

  const scaleFactor = Math.max(0.5, canvasWidth / 1080);

  for (const { element } of activeItems) {
    if (element.kind === 'text') {
      const content = (element.text || element.label || '').trim();
      if (!content) continue;
      const frame = resolveImageOverlayFrameState(
        {
          id: element.id,
          label: element.label,
          url: '',
          startSec: element.startSec,
          durationSec: element.durationSec,
          xPct: element.xPct,
          yPct: element.yPct,
          widthPct: element.widthPct,
          opacityPct: element.opacityPct,
          fitMode: 'contain',
          cornerRadiusPx: 0,
          borderWidthPx: 0,
          borderColor: '#FFFFFF',
          shadowEnabled: true,
          rotationDeg: element.rotationDeg,
          transition:
            element.textTransition === 'zoom' ||
            element.textTransition === 'slide_up' ||
            element.textTransition === 'none'
              ? element.textTransition
              : 'fade',
          zIndex: element.zIndex,
        },
        currentSec
      );
      if (!frame) continue;

      const cx = (element.xPct / 100) * canvasWidth;
      const cy =
        (element.yPct / 100) * canvasHeight + frame.translateYRatio * canvasHeight;
      const fontSize = Math.round((element.fontSizePx || 42) * scaleFactor);
      ctx.save();
      ctx.globalAlpha = frame.alpha;
      ctx.translate(cx, cy);
      if (element.rotationDeg) {
        ctx.rotate((element.rotationDeg * Math.PI) / 180);
      }
      ctx.scale(frame.scaleMultiplier, frame.scaleMultiplier);
      ctx.font = `700 ${fontSize}px 'Plus Jakarta Sans', system-ui, sans-serif`;
      ctx.textAlign = element.align || 'center';
      ctx.textBaseline = 'middle';
      const maxTextW = Math.max(80, (element.widthPct / 100) * canvasWidth);
      const metrics = ctx.measureText(content);
      const drawW = Math.min(maxTextW, metrics.width);
      const padX = 20 * scaleFactor;
      const padY = 12 * scaleFactor;
      if (element.bgStyle !== 'none') {
        const boxX =
          element.align === 'left'
            ? -padX
            : element.align === 'right'
            ? -drawW - padX
            : -drawW / 2 - padX;
        const boxY = -fontSize / 2 - padY;
        ctx.fillStyle =
          element.bgStyle === 'light_pill'
            ? 'rgba(255,255,255,0.9)'
            : element.bgStyle === 'accent_pill'
            ? 'rgba(29,78,216,0.9)'
            : 'rgba(15,17,22,0.78)';
        drawRoundedRectPath(
          ctx,
          boxX,
          boxY,
          drawW + padX * 2,
          fontSize + padY * 2,
          14 * scaleFactor
        );
        ctx.fill();
      }
      ctx.fillStyle =
        element.color || (element.bgStyle === 'light_pill' ? '#111827' : '#FFFFFF');
      ctx.fillText(content, 0, 0, maxTextW);
      ctx.restore();
      continue;
    }

    if (!element.url) continue;
    const frame = resolveImageOverlayFrameState(
      {
        id: element.id,
        label: element.label,
        url: element.url,
        startSec: element.startSec,
        durationSec: element.durationSec,
        xPct: element.xPct,
        yPct: element.yPct,
        widthPct: element.widthPct,
        opacityPct: element.opacityPct,
        fitMode: element.fitMode,
        cornerRadiusPx: element.cornerRadiusPx,
        borderWidthPx: element.borderWidthPx,
        borderColor: element.borderColor,
        shadowEnabled: element.shadowEnabled,
        rotationDeg: element.rotationDeg,
        transition: element.transition,
        zIndex: element.zIndex,
      },
      currentSec
    );
    if (!frame) continue;

    let sourceEl: HTMLImageElement | HTMLVideoElement | null = null;
    let srcW = 0;
    let srcH = 0;

    if (element.kind === 'video') {
      const vid = mediaCache.videos.get(element.url);
      if (vid && vid.readyState >= 2 && vid.videoWidth > 0 && vid.videoHeight > 0) {
        sourceEl = vid;
        srcW = vid.videoWidth;
        srcH = vid.videoHeight;
      }
    } else {
      const img = mediaCache.images.get(element.url);
      if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
        sourceEl = img;
        srcW = img.naturalWidth;
        srcH = img.naturalHeight;
      }
    }

    if (!sourceEl || srcW <= 0 || srcH <= 0) continue;

    const isFullCover =
      element.fitMode === 'cover' &&
      element.widthPct >= 99 &&
      Math.abs(element.xPct - 50) <= 1 &&
      Math.abs(element.yPct - 50) <= 1 &&
      element.cornerRadiusPx === 0;

    ctx.save();
    ctx.globalAlpha = frame.alpha;

    if (isFullCover) {
      const imgAspect = srcW / srcH;
      const canvasAspect = canvasWidth / canvasHeight;
      let drawW = canvasWidth;
      let drawH = canvasHeight;
      if (imgAspect > canvasAspect) {
        drawH = canvasHeight;
        drawW = drawH * imgAspect;
      } else {
        drawW = canvasWidth;
        drawH = drawW / imgAspect;
      }
      ctx.translate(canvasWidth / 2, canvasHeight / 2 + frame.translateYRatio * canvasHeight);
      if (element.rotationDeg) ctx.rotate((element.rotationDeg * Math.PI) / 180);
      ctx.scale(frame.scaleMultiplier, frame.scaleMultiplier);
      ctx.drawImage(sourceEl, -drawW / 2, -drawH / 2, drawW, drawH);
    } else {
      const targetW = (element.widthPct / 100) * canvasWidth;
      const aspect = srcW / srcH;
      const targetH = targetW / Math.max(0.15, aspect);
      const cx = (element.xPct / 100) * canvasWidth;
      const cy =
        (element.yPct / 100) * canvasHeight + frame.translateYRatio * canvasHeight;
      const radius = Math.min(element.cornerRadiusPx * scaleFactor, targetW / 2, targetH / 2);

      ctx.translate(cx, cy);
      if (element.rotationDeg) ctx.rotate((element.rotationDeg * Math.PI) / 180);
      ctx.scale(frame.scaleMultiplier, frame.scaleMultiplier);

      if (element.shadowEnabled) {
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 24 * scaleFactor;
        ctx.shadowOffsetY = 8 * scaleFactor;
      }

      drawRoundedRectPath(ctx, -targetW / 2, -targetH / 2, targetW, targetH, radius);
      ctx.save();
      ctx.clip();
      ctx.drawImage(sourceEl, -targetW / 2, -targetH / 2, targetW, targetH);
      ctx.restore();

      if (element.borderWidthPx > 0) {
        ctx.shadowColor = 'transparent';
        ctx.lineWidth = element.borderWidthPx * scaleFactor;
        ctx.strokeStyle = element.borderColor || '#FFFFFF';
        drawRoundedRectPath(ctx, -targetW / 2, -targetH / 2, targetW, targetH, radius);
        ctx.stroke();
      }
    }

    ctx.restore();
  }
}

export function serializeUniversalTracksForDraft(
  tracks: StudioUniversalTrack[]
): SerializedDraftUniversalTrack[] {
  return tracks.map((t) => ({
    id: t.id,
    name: t.name,
    muted: t.muted,
    hidden: t.hidden,
    locked: t.locked,
    volumePct: t.volumePct,
    elements: (t.elements || []).map(({ channels: _c, sampleRate: _sr, ...rest }) => ({
      ...rest,
      peaks: Array.isArray(rest.peaks) ? rest.peaks.slice(0, 120) : undefined,
      // Omit volatile blob: URLs only if needed? Keep for current session drafts
    })),
  }));
}

export function deserializeUniversalTracksFromDraft(
  raw: unknown
): StudioUniversalTrack[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((t) => t && typeof t === 'object' && typeof t.id === 'string')
    .map((t: any, idx: number) => ({
      id: t.id,
      name: typeof t.name === 'string' && t.name.trim() ? t.name : `Piste ${idx + 1}`,
      muted: Boolean(t.muted),
      hidden: Boolean(t.hidden),
      locked: Boolean(t.locked),
      volumePct: Math.round(clampNum(t.volumePct, 0, 100, 100)),
      elements: Array.isArray(t.elements)
        ? t.elements
            .filter((el: any) => el && typeof el === 'object' && typeof el.kind === 'string')
            .map((el: any) => normalizeTimelineElement(el))
        : [],
    }));
}
