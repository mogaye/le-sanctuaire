import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Bell,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardCopy,
  ClipboardPaste,
  Copy,
  Eye,
  EyeOff,
  Film,
  Flag,
  Image as ImageIcon,
  Lock,
  MessageSquareQuote,
  Mic,
  Music,
  Pencil,
  Plus,
  Repeat,
  Scissors,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Type,
  Unlock,
  Upload,
  Video,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ContinuousTimeline,
  formatTimeMMSS,
} from '../../utils/mobileVideoStudioUtils';
import {
  BUILTIN_TRACK_A1_ID,
  BUILTIN_TRACK_V1_ID,
  canDropPoolItemOnTrack,
  getActiveDraggedPoolItem,
  isBuiltinTrackId,
  readDraggedPoolItemFromDataTransfer,
  setActiveDraggedPoolItem,
  type StudioDraggedPoolItem,
} from '../../utils/studioTimelineDrag';
import { SubtitleCue } from '../../utils/subtitleUtils';
import {
  AmbientSoundPresetId,
  StudioAudioClip,
  StudioExtraAudioTrack,
  generateAmbientTrackWaveformPeaks,
} from '../../utils/studioAmbientAudio';
import {
  StudioImageOverlayFitMode,
  StudioImageOverlayItem,
  StudioImageOverlayTransition,
} from '../../utils/studioImageOverlays';
import {
  StudioTextOverlayItem,
  TextOverlayAlignId,
  TextOverlayBgStyleId,
  TextOverlayTransitionId,
} from '../../utils/studioTextOverlays';
import {
  VOICE_EFFECT_CATEGORIES,
  VOICE_EFFECT_PRESETS,
  VoiceEffectPresetId,
  VoiceEffectSegment,
  clampVoicePitchSemitones,
  createVoiceEffectSegmentId,
  getVoiceEffectPreset,
  normalizeVoiceEffectSegments,
  resolveEffectiveVoicePitchSemitones,
} from '../../utils/studioVoiceEffects';
import {
  StudioDaVinciOverviewTimeline,
  type TimelineMarkerItem,
} from './StudioDaVinciOverviewTimeline';
import {
  type StudioUniversalTrack,
  TIMELINE_ELEMENT_KIND_META,
  type TimelineElementKind,
  type TimelineTrackElement,
  canAddKindToTrack,
  computeTrackKindSummary,
  findAdjacentVisualCuts,
  getElementTrackCategory,
  getTrackCategory,
  getTrackCategoryLabel,
  isAudioTimelineElementKind,
  isVisualTimelineElementKind,
  packElementsIntoSubLanes,
  reflowBuiltinContinuityElements,
} from '../../utils/studioTimelineTracks';
import { getQuranTransitionLabel } from '../../utils/quranImageTransitions';
import {
  TimelineAudioWaveformStrip,
  TimelineMediaFilmstripStrip,
  TimelineVisualFilmstrip,
} from './TimelineClipFilmstrip';

export interface StudioOptionalTimelineTracks {
  textOverlay: boolean;
  logo: boolean;
  fx: boolean;
}

export interface SelectedAudioClipRef {
  trackId: string;
  clipId: string;
}

export interface SelectedUniversalElementRef {
  trackId: string;
  elementId: string;
}

interface StudioBottomTimelineDockProps {
  timeline: ContinuousTimeline;
  simTimeSec: number;
  onSeek: (sec: number) => void;
  audioWaveformPeaks: number[];
  subtitleCues: SubtitleCue[];
  onOpenSubtitleDrawer: () => void;
  isQuizMode: boolean;
  isVoiceNoteMode: boolean;
  // Multi-track additions (unlimited extra audio tracks + multi-clip intervals)
  extraAudioTracks: StudioExtraAudioTrack[];
  selectedAudioClip: SelectedAudioClipRef | null;
  onSelectAudioClip: (sel: SelectedAudioClipRef | null) => void;
  onAddExtraAudioTrack: (
    presetId?: AmbientSoundPresetId,
    options?: { empty?: boolean }
  ) => string;
  onUpdateExtraAudioTrack: (
    trackId: string,
    patch: Partial<StudioExtraAudioTrack>
  ) => void;
  onRemoveExtraAudioTrack: (trackId: string) => void;
  onImportAudioForTrack: (trackId?: string, startSec?: number) => void;
  onUpdateAudioClip: (
    trackId: string,
    clipId: string,
    patch: Partial<StudioAudioClip>
  ) => void;
  onDuplicateAudioClip: (trackId: string, clipId: string) => void;
  onSplitAudioClip?: (trackId: string, clipId: string, atSec: number) => void;
  onRemoveAudioClip: (trackId: string, clipId: string) => void;
  onOpenAudioLibrary: (targetTrackId?: string) => void;
  // Free Image Overlays
  imageOverlays?: StudioImageOverlayItem[];
  selectedImageOverlayId?: string | null;
  onSelectImageOverlay?: (id: string | null) => void;
  onUpdateImageOverlay?: (id: string, patch: Partial<StudioImageOverlayItem>) => void;
  onDuplicateImageOverlay?: (id: string) => void;
  onSplitImageOverlay?: (id: string, atSec: number) => void;
  onRemoveImageOverlay?: (id: string) => void;
  onTriggerImportImageOverlay?: () => void;
  onOpenImageOverlayLibrary?: () => void;
  // Timed Text Overlays
  textOverlays?: StudioTextOverlayItem[];
  selectedTextOverlayId?: string | null;
  onSelectTextOverlay?: (id: string | null) => void;
  onAddTextOverlay?: (
    initialText?: string,
    opts?: { startInlineEdit?: boolean }
  ) => string | null;
  onUpdateTextOverlay?: (id: string, patch: Partial<StudioTextOverlayItem>) => void;
  onDuplicateTextOverlay?: (id: string) => void;
  onSplitTextOverlay?: (id: string, atSec: number) => void;
  onRemoveTextOverlay?: (id: string) => void;
  optionalTracks: StudioOptionalTimelineTracks;
  onToggleOptionalTrack: (
    key: keyof StudioOptionalTimelineTracks,
    visible?: boolean
  ) => void;
  customOverlayText: string;
  onJumpToTextOverlay: () => void;
  customLogoLabel: string | null;
  hasWatermark: boolean;
  onJumpToLogo: () => void;
  activeColorPresetLabel: string;
  activeBgAnimationLabel: string | null;
  onJumpToFx: () => void;
  markers?: TimelineMarkerItem[];
  onAddMarker?: (timeSec: number) => void;
  onRemoveMarker?: (id: string) => void;
  // Universal Multi-Track / Multi-Element Timeline
  universalTracks?: StudioUniversalTrack[];
  activeTargetTrackId?: string | null;
  selectedUniversalElement?: SelectedUniversalElementRef | null;
  hasClipboard?: boolean;
  placementMode?: 'sequential' | 'playhead';
  onChangePlacementMode?: (mode: 'sequential' | 'playhead') => void;
  onSelectTargetTrack?: (trackId: string) => void;
  onAddUniversalTrack?: () => string;
  onRenameUniversalTrack?: (trackId: string, name: string) => void;
  onUpdateUniversalTrack?: (
    trackId: string,
    patch: Partial<StudioUniversalTrack>
  ) => void;
  onRemoveUniversalTrack?: (trackId: string) => void;
  onSelectUniversalElement?: (sel: SelectedUniversalElementRef | null) => void;
  onAddElementToTrackRequest?: (
    trackId: string,
    kind: TimelineElementKind
  ) => void;
  onUpdateUniversalElement?: (
    trackId: string,
    elementId: string,
    patch: Partial<TimelineTrackElement>
  ) => void;
  onMoveUniversalElementToTrack?: (
    fromTrackId: string,
    toTrackId: string,
    elementId: string,
    newStartSec?: number
  ) => void;
  onDuplicateUniversalElement?: (trackId: string, elementId: string) => void;
  onSplitUniversalElement?: (
    trackId: string,
    elementId: string,
    atSec: number
  ) => void;
  onCopyUniversalElement?: (trackId: string, elementId: string) => void;
  onPasteUniversalElement?: (targetTrackId?: string, startSec?: number) => void;
  onRemoveUniversalElement?: (trackId: string, elementId: string) => void;
  baseDurationSec?: number;
  activeBgMedia?: {
    url: string;
    thumbUrl?: string;
    kind: 'video' | 'image';
  } | null;
  activeBgSlideshowUrls?: string[];
  activeBgColor?: string;
  onDropPoolItemOnTrack?: (
    trackId: string,
    item: StudioDraggedPoolItem,
    startSec: number
  ) => void;
  onSmartDropPoolItem?: (
    item: StudioDraggedPoolItem,
    startSec: number
  ) => void;
  onReorderBuiltinElement?: (
    trackId: string,
    elementId: string,
    targetCenterSec: number
  ) => void;
  selectedVisualCut?: { trackId: string; fromElementId: string } | null;
  onSelectVisualCut?: (ref: { trackId: string; fromElementId: string }) => void;
  onRemoveBaseContent?: () => void;
  onConvertBaseVoiceToTrack?: () => void;
}

interface ClipDragState {
  targetType: 'audio' | 'image' | 'text' | 'universal';
  mode: 'move' | 'resize_left' | 'resize_right';
  trackId: string;
  currentTrackId: string;
  clipId: string;
  elementKind?: TimelineElementKind;
  startClientX: number;
  initialStartSec: number;
  initialDurationSec: number;
  initialTrimStartSec: number;
  containerWidthPx: number;
  moved: boolean;
}

export const StudioBottomTimelineDock: React.FC<StudioBottomTimelineDockProps> = ({
  timeline,
  simTimeSec,
  onSeek,
  audioWaveformPeaks,
  subtitleCues,
  onOpenSubtitleDrawer,
  isQuizMode,
  isVoiceNoteMode,
  extraAudioTracks,
  selectedAudioClip,
  onSelectAudioClip,
  onAddExtraAudioTrack,
  onUpdateExtraAudioTrack,
  onRemoveExtraAudioTrack,
  onImportAudioForTrack,
  onUpdateAudioClip,
  onDuplicateAudioClip,
  onSplitAudioClip,
  onRemoveAudioClip,
  onOpenAudioLibrary,
  imageOverlays = [],
  selectedImageOverlayId = null,
  onSelectImageOverlay,
  onUpdateImageOverlay,
  onDuplicateImageOverlay,
  onSplitImageOverlay,
  onRemoveImageOverlay,
  onTriggerImportImageOverlay,
  onOpenImageOverlayLibrary,
  textOverlays = [],
  selectedTextOverlayId = null,
  onSelectTextOverlay,
  onAddTextOverlay,
  onUpdateTextOverlay,
  onDuplicateTextOverlay,
  onSplitTextOverlay,
  onRemoveTextOverlay,
  optionalTracks,
  onToggleOptionalTrack,
  customOverlayText,
  onJumpToTextOverlay,
  customLogoLabel,
  hasWatermark,
  onJumpToLogo,
  activeColorPresetLabel,
  activeBgAnimationLabel,
  onJumpToFx,
  markers = [],
  onAddMarker,
  onRemoveMarker,
  universalTracks = [],
  activeTargetTrackId = null,
  selectedUniversalElement = null,
  hasClipboard = false,
  placementMode = 'sequential',
  onChangePlacementMode,
  onSelectTargetTrack,
  onAddUniversalTrack,
  onRenameUniversalTrack,
  onUpdateUniversalTrack,
  onRemoveUniversalTrack,
  onSelectUniversalElement,
  onAddElementToTrackRequest,
  onUpdateUniversalElement,
  onMoveUniversalElementToTrack,
  onDuplicateUniversalElement,
  onSplitUniversalElement,
  onCopyUniversalElement,
  onPasteUniversalElement,
  onRemoveUniversalElement,
  baseDurationSec,
  activeBgMedia = null,
  activeBgSlideshowUrls,
  activeBgColor,
  onDropPoolItemOnTrack,
  onSmartDropPoolItem,
  onReorderBuiltinElement,
  selectedVisualCut = null,
  onSelectVisualCut,
  onRemoveBaseContent,
  onConvertBaseVoiceToTrack,
}) => {
  const [selectedBaseBlock, setSelectedBaseBlock] = useState<'v1' | 'a1' | null>(null);
  const [timelineCollapsed, setTimelineCollapsed] = useState(false);
  const [timelineZoom, setTimelineZoom] = useState<number>(1);
  const clampZoom = (z: number) => Math.max(0.1, Math.min(16, Number(z.toFixed(2))));
  const [addTrackMenuOpen, setAddTrackMenuOpen] = useState(false);
  const [showAdvancedInspector, setShowAdvancedInspector] = useState(false);
  const [openAddElementMenuAnchor, setOpenAddElementMenuAnchor] = useState<{
    trackId: string;
    left: number;
    bottom: number;
  } | null>(null);
  const [editingTrackId, setEditingTrackId] = useState<string | null>(null);
  const [editingTrackName, setEditingTrackName] = useState<string>('');
  const [dragOverTrackId, setDragOverTrackId] = useState<string | null>(null);
  const [smartDropActive, setSmartDropActive] = useState<{
    dropSec: number;
    hint: string;
  } | null>(null);
  const [poolDragHover, setPoolDragHover] = useState<{
    trackId: string;
    dropSec: number;
    allowed: boolean;
    hint: string;
  } | null>(null);
  const tracksContainerRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<ClipDragState | null>(null);
  const suppressNextTrackSeekRef = useRef<boolean>(false);

  const totalDur = Math.max(1, timeline.totalDurationSec || 1);
  const hasTimelineContent =
    totalDur > 1.05 || universalTracks.some((t) => (t.elements || []).length > 0);
  // Keep horizontal px/sec anchored once content exists so adding new clips NEVER shrinks existing clips.
  const [anchorDurSec, setAnchorDurSec] = useState<number>(() => Math.max(1, totalDur));
  const hadContentRef = useRef<boolean>(hasTimelineContent);
  useEffect(() => {
    if (!hadContentRef.current && hasTimelineContent) {
      setAnchorDurSec(Math.max(1, totalDur));
      hadContentRef.current = true;
    } else if (!hasTimelineContent) {
      hadContentRef.current = false;
      setAnchorDurSec(Math.max(1, totalDur));
    }
  }, [hasTimelineContent, totalDur]);

  const visibleDur = Math.max(1, anchorDurSec / timelineZoom);
  const displayDur = Math.max(totalDur, visibleDur);
  const trackCanvasWidthPct = Math.max(100, (displayDur / visibleDur) * 100);
  const playheadPct = Math.max(0, Math.min(100, (simTimeSec / displayDur) * 100));

  const universalTracksRef = useRef(universalTracks);
  universalTracksRef.current = universalTracks;
  const totalDurRef = useRef(totalDur);
  totalDurRef.current = totalDur;
  const displayDurRef = useRef(displayDur);
  displayDurRef.current = displayDur;

  const rulerTicks = useMemo(() => {
    const spanRatio = Math.max(1, displayDur / Math.max(1, visibleDur));
    const count = Math.max(4, Math.min(64, Math.round(6 * spanRatio)));
    const list: Array<{ pct: number; label: string }> = [];
    for (let i = 0; i <= count; i++) {
      const ratio = i / count;
      list.push({
        pct: ratio * 100,
        label: formatTimeMMSS(ratio * displayDur),
      });
    }
    return list;
  }, [visibleDur, displayDur]);

  const effectivePeaks = useMemo(() => {
    if (audioWaveformPeaks.length >= 12) return audioWaveformPeaks;
    const barCount = 84;
    const segs = timeline.segments;
    return Array.from({ length: barCount }, (_, idx) => {
      const t = ((idx + 0.5) / barCount) * totalDur;
      const inside = segs.some((s) => t >= s.startSec && t <= s.endSec);
      const wave =
        0.28 +
        0.48 * Math.abs(Math.sin(idx * 0.42 + 0.7)) * Math.abs(Math.cos(idx * 0.17));
      return inside ? Math.min(1, wave) : 0.14;
    });
  }, [audioWaveformPeaks, timeline.segments, totalDur]);

  useEffect(() => {
    const handlePointerMove = (ev: PointerEvent) => {
      const drag = dragStateRef.current;
      if (!drag) return;
      const curTotalDur = totalDurRef.current;
      const curDisplayDur = displayDurRef.current;
      const curUniversalTracks = universalTracksRef.current;
      const dx = ev.clientX - drag.startClientX;
      if (Math.abs(dx) > 2) {
        drag.moved = true;
      }
      const deltaSec = (dx / Math.max(120, drag.containerWidthPx)) * curDisplayDur;

      if (drag.targetType === 'universal') {
        if (drag.mode === 'move') {
          const nextStart = Math.max(0, drag.initialStartSec + deltaSec);
          // Detect cross-track vertical drag via row bounding rects
          let hoveredTrackId: string | null = null;
          const rows = tracksContainerRef.current?.querySelectorAll<HTMLElement>(
            '[data-universal-track-id]'
          );
          if (rows && rows.length > 0) {
            for (const row of Array.from(rows) as HTMLElement[]) {
              const r = row.getBoundingClientRect();
              if (ev.clientY >= r.top && ev.clientY <= r.bottom) {
                hoveredTrackId = row.dataset.universalTrackId || null;
                break;
              }
            }
          }
          const hoveredTrackObj = hoveredTrackId
            ? curUniversalTracks.find((t) => t.id === hoveredTrackId) ||
              (hoveredTrackId === BUILTIN_TRACK_V1_ID
                ? { id: BUILTIN_TRACK_V1_ID, elements: [] }
                : hoveredTrackId === BUILTIN_TRACK_A1_ID
                ? { id: BUILTIN_TRACK_A1_ID, elements: [] }
                : null)
            : null;
          const canMoveToHoveredTrack =
            !hoveredTrackId ||
            hoveredTrackId === drag.currentTrackId ||
            !drag.elementKind ||
            canAddKindToTrack(hoveredTrackObj, drag.elementKind);
          setDragOverTrackId(
            hoveredTrackId &&
              hoveredTrackId !== drag.currentTrackId &&
              canMoveToHoveredTrack
              ? hoveredTrackId
              : null
          );
          if (
            hoveredTrackId &&
            hoveredTrackId !== drag.currentTrackId &&
            canMoveToHoveredTrack &&
            onMoveUniversalElementToTrack
          ) {
            onMoveUniversalElementToTrack(
              drag.currentTrackId,
              hoveredTrackId,
              drag.clipId,
              Number(nextStart.toFixed(2))
            );
            drag.currentTrackId = hoveredTrackId;
            setDragOverTrackId(null);
            onSelectUniversalElement?.({
              trackId: hoveredTrackId,
              elementId: drag.clipId,
            });
            onSelectTargetTrack?.(hoveredTrackId);
          } else if (isBuiltinTrackId(drag.currentTrackId)) {
            if (onReorderBuiltinElement) {
              const targetCenterSec = nextStart + drag.initialDurationSec / 2;
              onReorderBuiltinElement(drag.currentTrackId, drag.clipId, targetCenterSec);
            } else {
              const meta =
                drag.currentTrackId === BUILTIN_TRACK_V1_ID ? v1Continuity : a1Continuity;
              const midpoint = meta.beforeTotalSec + effectiveBaseDur / 2;
              const nextSlot: 'before' | 'after' = nextStart < midpoint ? 'before' : 'after';
              onUpdateUniversalElement?.(drag.currentTrackId, drag.clipId, {
                continuitySlot: nextSlot,
              });
            }
          } else {
            onUpdateUniversalElement?.(drag.currentTrackId, drag.clipId, {
              startSec: Number(nextStart.toFixed(2)),
            });
          }
        } else if (drag.mode === 'resize_right') {
          const nextDur = Math.max(0.15, drag.initialDurationSec + deltaSec);
          onUpdateUniversalElement?.(drag.currentTrackId, drag.clipId, {
            durationSec: Number(nextDur.toFixed(2)),
          });
        } else if (drag.mode === 'resize_left') {
          const origEnd = drag.initialStartSec + drag.initialDurationSec;
          const clampedStart = Math.max(
            0,
            Math.min(origEnd - 0.15, drag.initialStartSec + deltaSec)
          );
          const nextDur = Math.max(0.15, origEnd - clampedStart);
          const deltaTrim = clampedStart - drag.initialStartSec;
          const advanceTrim =
            drag.elementKind === 'video' ||
            drag.elementKind === 'music' ||
            drag.elementKind === 'voice';
          onUpdateUniversalElement?.(drag.currentTrackId, drag.clipId, {
            startSec: Number(clampedStart.toFixed(2)),
            durationSec: Number(nextDur.toFixed(2)),
            ...(advanceTrim
              ? { trimStartSec: Number(Math.max(0, drag.initialTrimStartSec + deltaTrim).toFixed(2)) }
              : {}),
          });
        }
        return;
      }

      if (drag.targetType === 'text') {
        if (!onUpdateTextOverlay) return;
        if (drag.mode === 'move') {
          const maxStart = Math.max(0, curTotalDur - drag.initialDurationSec);
          const nextStart = Math.max(0, Math.min(maxStart, drag.initialStartSec + deltaSec));
          onUpdateTextOverlay(drag.clipId, {
            startSec: Number(nextStart.toFixed(2)),
          });
        } else if (drag.mode === 'resize_right') {
          const maxDur = Math.max(0.2, curTotalDur - drag.initialStartSec);
          const nextDur = Math.max(0.2, Math.min(maxDur, drag.initialDurationSec + deltaSec));
          onUpdateTextOverlay(drag.clipId, {
            durationSec: Number(nextDur.toFixed(2)),
          });
        } else if (drag.mode === 'resize_left') {
          const origEnd = drag.initialStartSec + drag.initialDurationSec;
          const clampedStart = Math.max(
            0,
            Math.min(origEnd - 0.2, drag.initialStartSec + deltaSec)
          );
          const nextDur = Math.max(0.2, origEnd - clampedStart);
          onUpdateTextOverlay(drag.clipId, {
            startSec: Number(clampedStart.toFixed(2)),
            durationSec: Number(nextDur.toFixed(2)),
          });
        }
        return;
      }

      if (drag.targetType === 'image') {
        if (!onUpdateImageOverlay) return;
        if (drag.mode === 'move') {
          const maxStart = Math.max(0, curTotalDur - drag.initialDurationSec);
          const nextStart = Math.max(0, Math.min(maxStart, drag.initialStartSec + deltaSec));
          onUpdateImageOverlay(drag.clipId, {
            startSec: Number(nextStart.toFixed(2)),
          });
        } else if (drag.mode === 'resize_right') {
          const maxDur = Math.max(0.2, curTotalDur - drag.initialStartSec);
          const nextDur = Math.max(0.2, Math.min(maxDur, drag.initialDurationSec + deltaSec));
          onUpdateImageOverlay(drag.clipId, {
            durationSec: Number(nextDur.toFixed(2)),
          });
        } else if (drag.mode === 'resize_left') {
          const origEnd = drag.initialStartSec + drag.initialDurationSec;
          const clampedStart = Math.max(
            0,
            Math.min(origEnd - 0.2, drag.initialStartSec + deltaSec)
          );
          const nextDur = Math.max(0.2, origEnd - clampedStart);
          onUpdateImageOverlay(drag.clipId, {
            startSec: Number(clampedStart.toFixed(2)),
            durationSec: Number(nextDur.toFixed(2)),
          });
        }
        return;
      }

      if (drag.mode === 'move') {
        const maxStart = Math.max(0, curTotalDur - drag.initialDurationSec);
        const nextStart = Math.max(0, Math.min(maxStart, drag.initialStartSec + deltaSec));
        onUpdateAudioClip(drag.trackId, drag.clipId, {
          startSec: Number(nextStart.toFixed(2)),
        });
      } else if (drag.mode === 'resize_right') {
        const maxDur = Math.max(0.15, curTotalDur - drag.initialStartSec);
        const nextDur = Math.max(0.15, Math.min(maxDur, drag.initialDurationSec + deltaSec));
        onUpdateAudioClip(drag.trackId, drag.clipId, {
          durationSec: Number(nextDur.toFixed(2)),
        });
      } else if (drag.mode === 'resize_left') {
        const origEnd = drag.initialStartSec + drag.initialDurationSec;
        const clampedStart = Math.max(
          0,
          Math.min(origEnd - 0.15, drag.initialStartSec + deltaSec)
        );
        const nextDur = Math.max(0.15, origEnd - clampedStart);
        const deltaTrim = clampedStart - drag.initialStartSec;
        const nextTrim = Math.max(0, drag.initialTrimStartSec + deltaTrim);
        onUpdateAudioClip(drag.trackId, drag.clipId, {
          startSec: Number(clampedStart.toFixed(2)),
          durationSec: Number(nextDur.toFixed(2)),
          trimStartSec: Number(nextTrim.toFixed(2)),
        });
      }
    };

    const handlePointerUp = () => {
      const drag = dragStateRef.current;
      if (!drag) return;
      if (drag.moved) {
        suppressNextTrackSeekRef.current = true;
        setTimeout(() => {
          suppressNextTrackSeekRef.current = false;
        }, 60);
      }
      setDragOverTrackId(null);
      dragStateRef.current = null;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [
    onUpdateAudioClip,
    onUpdateImageOverlay,
    onUpdateTextOverlay,
    onUpdateUniversalElement,
    onReorderBuiltinElement,
    onMoveUniversalElementToTrack,
    onSelectUniversalElement,
    onSelectTargetTrack,
  ]);

  const startClipDrag = (
    ev: React.PointerEvent,
    mode: ClipDragState['mode'],
    trackId: string,
    clip: StudioAudioClip
  ) => {
    ev.stopPropagation();
    const containerW = tracksContainerRef.current?.getBoundingClientRect().width || 600;
    onSelectImageOverlay?.(null);
    onSelectTextOverlay?.(null);
    onSelectAudioClip({ trackId, clipId: clip.id });
    dragStateRef.current = {
      targetType: 'audio',
      mode,
      trackId,
      currentTrackId: trackId,
      clipId: clip.id,
      startClientX: ev.clientX,
      initialStartSec: clip.startSec,
      initialDurationSec: clip.durationSec,
      initialTrimStartSec: clip.trimStartSec || 0,
      containerWidthPx: containerW,
      moved: false,
    };
  };

  const startImageOverlayDrag = (
    ev: React.PointerEvent,
    mode: ClipDragState['mode'],
    item: StudioImageOverlayItem
  ) => {
    ev.stopPropagation();
    const containerW = tracksContainerRef.current?.getBoundingClientRect().width || 600;
    onSelectAudioClip(null);
    onSelectTextOverlay?.(null);
    onSelectUniversalElement?.(null);
    onSelectImageOverlay?.(item.id);
    dragStateRef.current = {
      targetType: 'image',
      mode,
      trackId: 'image_overlays',
      currentTrackId: 'image_overlays',
      clipId: item.id,
      startClientX: ev.clientX,
      initialStartSec: item.startSec,
      initialDurationSec: item.durationSec,
      initialTrimStartSec: 0,
      containerWidthPx: containerW,
      moved: false,
    };
  };

  const startTextOverlayDrag = (
    ev: React.PointerEvent,
    mode: ClipDragState['mode'],
    item: StudioTextOverlayItem
  ) => {
    ev.stopPropagation();
    const containerW = tracksContainerRef.current?.getBoundingClientRect().width || 600;
    onSelectAudioClip(null);
    onSelectImageOverlay?.(null);
    onSelectUniversalElement?.(null);
    onSelectTextOverlay?.(item.id);
    dragStateRef.current = {
      targetType: 'text',
      mode,
      trackId: 'text_overlays',
      currentTrackId: 'text_overlays',
      clipId: item.id,
      startClientX: ev.clientX,
      initialStartSec: item.startSec,
      initialDurationSec: item.durationSec,
      initialTrimStartSec: 0,
      containerWidthPx: containerW,
      moved: false,
    };
  };

  const startUniversalElementDrag = (
    ev: React.PointerEvent,
    mode: ClipDragState['mode'],
    track: StudioUniversalTrack,
    element: TimelineTrackElement
  ) => {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    ev.stopPropagation();
    if (ev.pointerType === 'mouse') {
      ev.preventDefault();
    }
    const containerW = tracksContainerRef.current?.getBoundingClientRect().width || 600;
    onSelectAudioClip(null);
    onSelectImageOverlay?.(null);
    onSelectTextOverlay?.(null);
    setSelectedBaseBlock(null);
    onSelectTargetTrack?.(track.id);
    onSelectUniversalElement?.({ trackId: track.id, elementId: element.id });
    if (track.locked) return;
    dragStateRef.current = {
      targetType: 'universal',
      mode,
      trackId: track.id,
      currentTrackId: track.id,
      clipId: element.id,
      elementKind: element.kind,
      startClientX: ev.clientX,
      initialStartSec: element.startSec,
      initialDurationSec: element.durationSec,
      initialTrimStartSec: element.trimStartSec || 0,
      containerWidthPx: containerW,
      moved: false,
    };
  };

  const seekFromClientX = (clientX: number) => {
    if (suppressNextTrackSeekRef.current) return;
    const el = tracksContainerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    onSeek(Math.min(totalDur, ratio * displayDur));
  };

  const computeDropSecFromClientX = (clientX: number): number => {
    const el = tracksContainerRef.current;
    if (!el) return Math.max(0, simTimeSec || 0);
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return Math.max(0, simTimeSec || 0);
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return Number((ratio * displayDur).toFixed(2));
  };

  const mapPoolItemToElementKind = (
    item: StudioDraggedPoolItem | null
  ): TimelineElementKind | null => {
    if (!item) return null;
    if (item.kind === 'video') return 'video';
    if (item.kind === 'image' || item.kind === 'overlay' || item.kind === 'logo') return 'image';
    if (item.kind === 'audio') return 'voice';
    if (item.kind === 'subtitle') return 'text';
    return null;
  };

  const makePoolDropHandlers = (
    trackId: string,
    trackKind: 'v1' | 'a1' | 'extra_audio' | 'universal'
  ) => ({
    onDragOver: (ev: React.DragEvent) => {
      const dragged = getActiveDraggedPoolItem();
      const hasCustomMime = ev.dataTransfer?.types?.includes('application/x-sanctuaire-timeline-item');
      if (!dragged && !hasCustomMime) return;
      const mappedKind = mapPoolItemToElementKind(dragged);
      const targetUniversalTrack =
        trackKind === 'universal'
          ? universalTracks.find((t) => t.id === trackId) || null
          : null;
      const allowed =
        trackKind === 'universal'
          ? !mappedKind || canAddKindToTrack(targetUniversalTrack, mappedKind)
          : canDropPoolItemOnTrack(dragged, trackKind);
      ev.preventDefault();
      ev.stopPropagation();
      if (ev.dataTransfer) {
        ev.dataTransfer.dropEffect = allowed || Boolean(onSmartDropPoolItem) ? 'copy' : 'none';
      }
      const rawDropSec = computeDropSecFromClientX(ev.clientX);
      let dropSec = rawDropSec;
      let hint = `${formatTimeMMSS(rawDropSec)}`;
      if (!allowed) {
        if (onSmartDropPoolItem && dragged) {
          const autoHint =
            dragged.kind === 'audio'
              ? '+ Piste Audio'
              : dragged.kind === 'subtitle'
              ? '+ Piste Textes'
              : '→ Piste Médias';
          setPoolDragHover({
            trackId,
            dropSec: rawDropSec,
            allowed: false,
            hint: autoHint,
          });
          return;
        }
        const trackCat =
          trackKind === 'v1'
            ? 'media'
            : trackKind === 'a1' || trackKind === 'extra_audio'
            ? 'audio'
            : getTrackCategory(targetUniversalTrack);
        hint = `${getTrackCategoryLabel(trackCat)} uniquement`;
      } else if (trackKind === 'v1') {
        if (effectiveBaseDur <= 0.05) {
          hint = 'Ajouter à V1 Médias';
        } else {
          const midpoint = v1Continuity.beforeTotalSec + effectiveBaseDur / 2;
          if (rawDropSec < midpoint) {
            dropSec = 0;
            hint = 'Avant';
          } else {
            dropSec = v1Continuity.totalSec;
            hint = 'Après';
          }
        }
      } else if (trackKind === 'a1') {
        if (effectiveBaseDur <= 0.05) {
          hint = '+ Piste Audio';
        } else {
          const midpoint = a1Continuity.beforeTotalSec + effectiveBaseDur / 2;
          if (rawDropSec < midpoint) {
            dropSec = 0;
            hint = 'Avant';
          } else {
            dropSec = a1Continuity.totalSec;
            hint = 'Après';
          }
        }
      } else if (trackKind === 'universal' && dragged && targetUniversalTrack) {
        const trackCat = getTrackCategory(targetUniversalTrack);
        if (trackCat === 'empty' && mappedKind) {
          hint = `Créer piste ${getTrackCategoryLabel(getElementTrackCategory(mappedKind))}`;
        }
      }
      setPoolDragHover({ trackId, dropSec, allowed, hint });
    },
    onDragLeave: (ev: React.DragEvent) => {
      if (ev.currentTarget.contains(ev.relatedTarget as Node | null)) return;
      setPoolDragHover((cur) => (cur?.trackId === trackId ? null : cur));
    },
    onDrop: (ev: React.DragEvent) => {
      const item = readDraggedPoolItemFromDataTransfer(ev.dataTransfer);
      setActiveDraggedPoolItem(null);
      setPoolDragHover(null);
      setSmartDropActive(null);
      if (!item) return;
      ev.preventDefault();
      ev.stopPropagation();
      const rawDropSec = computeDropSecFromClientX(ev.clientX);
      const mappedKind = mapPoolItemToElementKind(item);
      const targetUniversalTrack =
        trackKind === 'universal'
          ? universalTracks.find((t) => t.id === trackId) || null
          : null;
      const allowed =
        trackKind === 'universal'
          ? !mappedKind || canAddKindToTrack(targetUniversalTrack, mappedKind)
          : canDropPoolItemOnTrack(item, trackKind);
      if (!allowed) {
        // Strict separation: incompatible drops never mix types; auto-route to a matching track instead.
        if (onSmartDropPoolItem) {
          onSmartDropPoolItem(item, rawDropSec);
        }
        return;
      }
      let targetStartSec = rawDropSec;
      if (trackKind === 'v1' && effectiveBaseDur > 0.05) {
        const midpoint = v1Continuity.beforeTotalSec + effectiveBaseDur / 2;
        targetStartSec = rawDropSec < midpoint ? 0 : v1Continuity.totalSec;
      } else if (trackKind === 'a1' && effectiveBaseDur > 0.05) {
        const midpoint = a1Continuity.beforeTotalSec + effectiveBaseDur / 2;
        targetStartSec = rawDropSec < midpoint ? 0 : a1Continuity.totalSec;
      }
      onDropPoolItemOnTrack?.(trackId, item, targetStartSec);
    },
  });

  const activeClipInfo = useMemo(() => {
    if (!selectedAudioClip) return null;
    const trackIndex = extraAudioTracks.findIndex(
      (t) => t.id === selectedAudioClip.trackId
    );
    if (trackIndex === -1) return null;
    const track = extraAudioTracks[trackIndex];
    const clip = (track.clips || []).find((c) => c.id === selectedAudioClip.clipId);
    if (!clip) return null;
    return { track, trackIndex, clip };
  }, [extraAudioTracks, selectedAudioClip]);

  const activeImageOverlay = useMemo(() => {
    if (!selectedImageOverlayId) return null;
    return imageOverlays.find((o) => o.id === selectedImageOverlayId) || null;
  }, [imageOverlays, selectedImageOverlayId]);

  const activeTextOverlay = useMemo(() => {
    if (!selectedTextOverlayId) return null;
    return textOverlays.find((t) => t.id === selectedTextOverlayId) || null;
  }, [textOverlays, selectedTextOverlayId]);

  const activeUniversalInfo = useMemo(() => {
    if (!selectedUniversalElement) return null;
    const trackIndex = universalTracks.findIndex(
      (t) => t.id === selectedUniversalElement.trackId
    );
    if (trackIndex === -1) return null;
    const track = universalTracks[trackIndex];
    const element = (track.elements || []).find(
      (el) => el.id === selectedUniversalElement.elementId
    );
    if (!element) return null;
    return { track, trackIndex, element };
  }, [universalTracks, selectedUniversalElement]);

  const v1BuiltinTrack = useMemo(
    () => universalTracks.find((t) => t.id === BUILTIN_TRACK_V1_ID) || null,
    [universalTracks]
  );
  const a1BuiltinTrack = useMemo(
    () => universalTracks.find((t) => t.id === BUILTIN_TRACK_A1_ID) || null,
    [universalTracks]
  );
  const customUniversalTracks = useMemo(
    () => universalTracks.filter((t) => !isBuiltinTrackId(t.id)),
    [universalTracks]
  );

  const universalTrackLayouts = useMemo(() => {
    const map = new Map<
      string,
      { lanes: Array<{ element: TimelineTrackElement; laneIndex: number }>; laneCount: number; rowHeightPx: number }
    >();
    for (const tr of universalTracks) {
      const packed = packElementsIntoSubLanes(tr.elements || []);
      const rowHeightPx =
        (tr.elements || []).length === 0 ? 40 : Math.max(40, packed.laneCount * 36 + 6);
      map.set(tr.id, { ...packed, rowHeightPx });
    }
    return map;
  }, [universalTracks]);

  const effectiveBaseDur = useMemo(() => {
    if (typeof baseDurationSec === 'number' && Number.isFinite(baseDurationSec)) {
      return baseDurationSec > 0.05 ? baseDurationSec : 0;
    }
    const maxSegEnd = timeline.segments.reduce((m, s) => Math.max(m, s.endSec), 0);
    return maxSegEnd > 0.05 ? maxSegEnd : 0;
  }, [baseDurationSec, timeline.segments]);

  const hasAnyBaseAudio = timeline.segments.length > 0;
  const hasAnyV1 =
    timeline.segments.length > 0 || (v1BuiltinTrack?.elements.length || 0) > 0;
  const isBlankProject =
    !hasAnyV1 &&
    (a1BuiltinTrack?.elements.length || 0) === 0 &&
    customUniversalTracks.length === 0 &&
    extraAudioTracks.length === 0;

  const v1Continuity = useMemo(
    () => reflowBuiltinContinuityElements(v1BuiltinTrack?.elements || [], effectiveBaseDur),
    [v1BuiltinTrack, effectiveBaseDur]
  );
  const a1Continuity = useMemo(
    () => reflowBuiltinContinuityElements(a1BuiltinTrack?.elements || [], effectiveBaseDur),
    [a1BuiltinTrack, effectiveBaseDur]
  );

  // V1 Scènes and A1 Audio principal are ALWAYS single contiguous continuity rows (never stacked overlays)
  const v1RowHeightPx = 40;
  const a1RowHeightPx = 36;

  const resolvedActiveUniversalInfo = useMemo(() => {
    if (!activeUniversalInfo) return null;
    if (activeUniversalInfo.track.id === BUILTIN_TRACK_V1_ID) {
      const reflowed = v1Continuity.elements.find(
        (e) => e.id === activeUniversalInfo.element.id
      );
      if (reflowed) {
        return {
          ...activeUniversalInfo,
          element: reflowed,
          orderedSiblings: v1Continuity.elements,
        };
      }
    }
    if (activeUniversalInfo.track.id === BUILTIN_TRACK_A1_ID) {
      const reflowed = a1Continuity.elements.find(
        (e) => e.id === activeUniversalInfo.element.id
      );
      if (reflowed) {
        return {
          ...activeUniversalInfo,
          element: reflowed,
          orderedSiblings: a1Continuity.elements,
        };
      }
    }
    return {
      ...activeUniversalInfo,
      orderedSiblings: activeUniversalInfo.track.elements || [],
    };
  }, [activeUniversalInfo, v1Continuity, a1Continuity]);

  const renderPoolDropIndicator = (trackId: string) => {
    if (!poolDragHover || poolDragHover.trackId !== trackId) return null;
    const leftPct = Math.max(0, Math.min(99.5, (poolDragHover.dropSec / displayDur) * 100));
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 z-30 w-[2px] ${
          poolDragHover.allowed ? 'bg-[#c8a45d]' : 'bg-[#f59e0b]'
        }`}
        style={{ left: `${leftPct}%` }}
      >
        <span
          className={`absolute top-0.5 left-1 px-1 py-0.5 rounded-[2px] text-[8px] font-mono font-bold whitespace-nowrap text-white shadow ${
            poolDragHover.allowed ? 'bg-[#c8a45d]' : 'bg-[#b45309]'
          }`}
        >
          {poolDragHover.hint}
        </span>
      </div>
    );
  };

  const renderVisualCutTransitionButtons = (
    trackId: string,
    elements: TimelineTrackElement[],
    topPx = 11
  ) => {
    const cuts = findAdjacentVisualCuts(elements);
    if (cuts.length === 0) return null;
    return cuts.map((cut) => {
      const leftPct = Math.max(1, Math.min(99, (cut.cutSec / displayDur) * 100));
      const isSelected =
        selectedVisualCut?.trackId === trackId &&
        selectedVisualCut?.fromElementId === cut.fromElement.id;
      const hasTransition = cut.transitionId !== 'none';
      const label =
        cut.transitionId !== 'none'
          ? `${getQuranTransitionLabel(cut.transitionId)} (${cut.durationSec.toFixed(1)}s)`
          : 'Ajouter une transition';
      return (
        <button
          key={`cut-${trackId}-${cut.fromElement.id}`}
          type="button"
          data-testid={`studio-cut-transition-btn-${cut.fromElement.id}`}
          title={`${label} — cliquer pour ouvrir les transitions`}
          aria-label={label}
          onPointerDown={(ev) => ev.stopPropagation()}
          onClick={(ev) => {
            ev.stopPropagation();
            onSelectVisualCut?.({ trackId, fromElementId: cut.fromElement.id });
          }}
          style={{ left: `${leftPct}%`, top: `${topPx}px` }}
          className={`absolute -translate-x-1/2 z-30 w-[18px] h-[18px] rounded-[4px] flex items-center justify-center border shadow-md cursor-pointer transition-transform hover:scale-110 ${
            isSelected
              ? 'bg-[#c8a45d] border-white text-white scale-110'
              : hasTransition
              ? 'bg-[#c8a45d] border-[#ffd4cd] text-white'
              : 'bg-[#202229]/95 border-[#8f97a8] text-[#e5e9f2] hover:bg-[#c8a45d] hover:border-white hover:text-white'
          }`}
        >
          <ArrowLeftRight className="w-2.5 h-2.5" />
        </button>
      );
    });
  };

  const renderUniversalElementClip = (
    track: StudioUniversalTrack,
    element: TimelineTrackElement,
    laneIndex: number
  ) => {
    const leftPct = Math.max(0, Math.min(99, (element.startSec / displayDur) * 100));
    const widthPct = Math.max(
      1.2,
      Math.min(100 - leftPct, (element.durationSec / displayDur) * 100)
    );
    const isSelected =
      selectedUniversalElement?.trackId === track.id &&
      selectedUniversalElement?.elementId === element.id;
    const isVisual = isVisualTimelineElementKind(element.kind) && element.kind !== 'text';
    const isAudio = isAudioTimelineElementKind(element.kind);
    const isBuiltin = isBuiltinTrackId(track.id);
    const isBuiltinA1 = track.id === BUILTIN_TRACK_A1_ID;
    const isSeamlessA1Audio = isBuiltinA1 && isAudio;
    const meta = TIMELINE_ELEMENT_KIND_META[element.kind];
    const clipHeightPx = isSeamlessA1Audio
      ? a1RowHeightPx
      : isBuiltin
      ? track.id === BUILTIN_TRACK_V1_ID
        ? v1RowHeightPx - 4
        : 30
      : 32;
    const topPx = isSeamlessA1Audio
      ? 0
      : isBuiltin
      ? track.id === BUILTIN_TRACK_V1_ID
        ? 2
        : 3
      : 3 + laneIndex * 36;

    return (
      <div
        key={element.id}
        data-testid={`studio-universal-el-${element.id}`}
        onPointerDown={(ev) => startUniversalElementDrag(ev, 'move', track, element)}
        onClick={(ev) => {
          ev.stopPropagation();
          onSelectAudioClip(null);
          onSelectImageOverlay?.(null);
          onSelectTextOverlay?.(null);
          onSelectTargetTrack?.(track.id);
          onSelectUniversalElement?.({
            trackId: track.id,
            elementId: element.id,
          });
        }}
        title={`${meta.label} · ${element.label} (${element.startSec.toFixed(1)}s → ${(element.startSec + element.durationSec).toFixed(1)}s) · Glisser pour déplacer · S scinder · Suppr supprimer`}
        style={{
          left: `${leftPct}%`,
          width: `${widthPct}%`,
          top: `${topPx}px`,
          height: `${clipHeightPx}px`,
        }}
        className={`group absolute touch-none ${
          isSeamlessA1Audio ? 'rounded-none' : 'rounded-[2px]'
        } border flex items-center overflow-hidden select-none transition-shadow ${
          track.locked ? 'cursor-not-allowed opacity-75' : 'cursor-grab active:cursor-grabbing'
        } ${
          isAudio
            ? isSelected
              ? 'bg-[#131917] border-[#c8a45d] ring-1 ring-[#c8a45d] z-20 shadow-md'
              : isSeamlessA1Audio
              ? 'bg-[#131917] border-transparent hover:border-[#4fd16e]/60 z-10'
              : 'bg-[#131917] border-[#2e6b3f]/80 hover:border-[#4fd16e] z-10'
            : isVisual
            ? isSelected
              ? 'bg-[#141518] border-[#c8a45d] ring-1 ring-[#c8a45d] z-20 shadow-md'
              : 'bg-[#141518] border-[#4c88c4]/70 hover:border-[#7fb2e5] z-10'
            : isSelected
            ? `${meta.selectedBgClass} border-[#c8a45d] ring-1 ring-[#c8a45d] z-20 shadow-md`
            : `${meta.bgClass} ${meta.borderClass} z-10 hover:brightness-110`
        } ${element.muted ? 'opacity-45' : ''}`}
      >
        {isVisual && <TimelineVisualFilmstrip element={element} />}
        {isAudio && (
          <TimelineAudioWaveformStrip
            element={element}
            playheadPct={playheadPct}
            displayDur={displayDur}
            baseBarCount={effectivePeaks.length}
            baseDurationSec={effectiveBaseDur}
          />
        )}

        {/* Left Resize Handle */}
        <div
          onPointerDown={(ev) => startUniversalElementDrag(ev, 'resize_left', track, element)}
          title="Ajuster le début"
          className={`relative z-20 w-2 h-full shrink-0 touch-none cursor-ew-resize hover:bg-[#c8a45d]/90 ${
            isSeamlessA1Audio ? 'bg-transparent group-hover:bg-black/25' : 'bg-black/30'
          }`}
        />

        {/* Subtle label overlay (hidden on unselected A1 audio so it looks identical to main waveform) */}
        <div
          className={`relative z-10 flex-1 min-w-0 h-full flex items-end pb-0.5 px-1 overflow-hidden pointer-events-none transition-opacity ${
            isSeamlessA1Audio
              ? isSelected
                ? 'opacity-100'
                : 'opacity-0 group-hover:opacity-100'
              : isAudio
              ? isSelected
                ? 'opacity-100'
                : 'opacity-70 group-hover:opacity-100'
              : 'opacity-100'
          }`}
        >
          <div className="w-full flex items-center gap-1 min-w-0">
            <span
              className={`text-[8.5px] font-mono font-semibold truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] ${
                isAudio ? 'text-[#d8f7df]' : 'text-white'
              }`}
            >
              {element.kind === 'text' && element.text ? element.text : element.label}
            </span>
            <span className="ml-auto text-[7.5px] font-mono tabular-nums text-white/85 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] shrink-0 hidden sm:inline">
              {element.durationSec.toFixed(1)}s
            </span>
          </div>
        </div>

        {/* Compact inline quick-actions shown only when selected */}
        {isSelected && (
          <div
            onPointerDown={(ev) => ev.stopPropagation()}
            onClick={(ev) => ev.stopPropagation()}
            className="relative z-20 flex items-center gap-0.5 pr-0.5 shrink-0"
          >
            {isBuiltin && onUpdateUniversalElement && (
              <button
                type="button"
                title={
                  element.continuitySlot === 'before'
                    ? 'Placer après'
                    : 'Placer avant'
                }
                onClick={() =>
                  onUpdateUniversalElement(track.id, element.id, {
                    continuitySlot:
                      element.continuitySlot === 'before' ? 'after' : 'before',
                    continuityOrder:
                      element.continuitySlot === 'before' ? 999 : -1,
                  })
                }
                className="w-4 h-4 rounded-[2px] bg-black/75 hover:bg-[#c8a45d] text-white text-[9px] font-bold flex items-center justify-center cursor-pointer"
              >
                {element.continuitySlot === 'before' ? '→' : '←'}
              </button>
            )}
            {onSplitUniversalElement && (
              <button
                type="button"
                title="Scinder (S)"
                onClick={() => onSplitUniversalElement(track.id, element.id, simTimeSec)}
                className="w-4 h-4 rounded-[2px] bg-black/75 hover:bg-[#c8a45d] text-white flex items-center justify-center cursor-pointer"
              >
                <Scissors className="w-2.5 h-2.5" />
              </button>
            )}
            {onRemoveUniversalElement && (
              <button
                type="button"
                title="Supprimer (Suppr)"
                onClick={() => onRemoveUniversalElement(track.id, element.id)}
                className="w-4 h-4 rounded-[2px] bg-black/75 hover:bg-[#dc2626] text-white flex items-center justify-center cursor-pointer"
              >
                <Trash2 className="w-2.5 h-2.5" />
              </button>
            )}
          </div>
        )}

        {/* Right Resize Handle */}
        <div
          onPointerDown={(ev) => startUniversalElementDrag(ev, 'resize_right', track, element)}
          title="Modifier la durée"
          className={`relative z-20 w-2 h-full shrink-0 touch-none cursor-ew-resize hover:bg-[#c8a45d]/90 ${
            isSeamlessA1Audio ? 'bg-transparent group-hover:bg-black/25' : 'bg-black/30'
          }`}
        />
      </div>
    );
  };

  const universalElementKindOptions: Array<{
    kind: TimelineElementKind;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }> = [
    { kind: 'video', label: 'Vidéo', Icon: Video },
    { kind: 'image', label: 'Image', Icon: ImageIcon },
    { kind: 'music', label: 'Musique', Icon: Music },
    { kind: 'voice', label: 'Voix', Icon: Mic },
    { kind: 'sfx', label: 'Effet sonore', Icon: Bell },
    { kind: 'text', label: 'Texte', Icon: Type },
  ];

  const activeTrackCount =
    5 +
    extraAudioTracks.length +
    (optionalTracks.textOverlay ? 1 : 0) +
    (optionalTracks.logo ? 1 : 0) +
    (optionalTracks.fx ? 1 : 0);

  return (
    <section
      data-testid="studio-bottom-dock"
      aria-label="Timeline multipiste"
      className="relative shrink-0 h-full min-h-0 border-t border-[#23252d] bg-[#101115] flex flex-col overflow-hidden"
    >
      {/* Timeline header: Timeline + + Piste + placement mode + Coller + 1x 2x 4x zoom */}
      <div className="flex items-center justify-between gap-2 px-3 py-1 shrink-0 border-b border-[#23252d] bg-[#14151a] h-[32px]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[11px] font-medium text-[#d8dce3] shrink-0">Timeline</span>
          <span className="text-[10.5px] font-mono text-[#8f95a2] tabular-nums shrink-0">
            {formatTimeMMSS(simTimeSec)} / {formatTimeMMSS(totalDur)}
          </span>
          {onAddUniversalTrack && (
            <button
              type="button"
              data-testid="studio-add-universal-track-btn"
              onClick={() => {
                setTimelineCollapsed(false);
                onAddUniversalTrack();
              }}
              title="Créer une nouvelle piste libre (accepte un nombre illimité de vidéos, images, musiques, voix, SFX et textes)"
              className="h-5 px-2 rounded bg-[#2e323c] hover:bg-[#3a3f4b] border border-[#434857] text-[10px] font-semibold text-[#e6e9f0] inline-flex items-center gap-1 cursor-pointer transition-colors shrink-0"
            >
              <Plus className="w-3 h-3 text-[#c8a45d]" />
              <span>Piste</span>
            </button>
          )}
          {universalTracks.length > 0 && onChangePlacementMode && (
            <div className="hidden sm:flex items-center bg-[#18191e] border border-[#2c303a] rounded p-[1px] text-[9.5px]">
              <button
                type="button"
                onClick={() => onChangePlacementMode('sequential')}
                title="Ajouter chaque nouvel élément à la suite du dernier sur la piste"
                className={`h-4 px-1.5 rounded-[2px] cursor-pointer transition-colors ${
                  placementMode === 'sequential'
                    ? 'bg-[#343946] text-white font-semibold'
                    : 'text-[#848a98] hover:text-[#d0d5df]'
                }`}
              >
                À la suite
              </button>
              <button
                type="button"
                onClick={() => onChangePlacementMode('playhead')}
                title="Ajouter chaque nouvel élément à la position du curseur (superposition libre)"
                className={`h-4 px-1.5 rounded-[2px] cursor-pointer transition-colors ${
                  placementMode === 'playhead'
                    ? 'bg-[#343946] text-white font-semibold'
                    : 'text-[#848a98] hover:text-[#d0d5df]'
                }`}
              >
                Au curseur
              </button>
            </div>
          )}
          {hasClipboard && onPasteUniversalElement && universalTracks.length > 0 && (
            <button
              type="button"
              data-testid="studio-universal-paste-header-btn"
              onClick={() =>
                onPasteUniversalElement(activeTargetTrackId || universalTracks[0].id, simTimeSec)
              }
              title="Coller l’élément copié au curseur sur la piste active (Ctrl+V)"
              className="h-5 px-2 rounded bg-[#233246] hover:bg-[#2d415c] border border-[#4f8fd0]/60 text-[9.5px] font-semibold text-[#dbeafe] inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <ClipboardPaste className="w-3 h-3" />
              <span>Coller</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              type="button"
              data-testid="studio-timeline-add-track-btn"
              aria-label="Ajouter une piste"
              title="Options de pistes"
              aria-expanded={addTrackMenuOpen}
              onClick={() => {
                setTimelineCollapsed(false);
                setAddTrackMenuOpen((v) => !v);
              }}
              className="w-6 h-6 rounded text-[#c8ccd6] hover:text-white hover:bg-[#31333b] flex items-center justify-center cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>

            {addTrackMenuOpen && (
              <div
                data-testid="studio-timeline-add-track-menu"
                className="absolute right-0 bottom-8 z-40 w-64 rounded-2xl studio-surface-stacked border border-[#CECBC2] p-1.5 shadow-xl space-y-1"
              >
                <div className="flex items-center justify-between px-2 py-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6D736E]">
                    Nouvelle piste (illimité)
                  </span>
                  <button
                    type="button"
                    aria-label="Fermer le menu"
                    onClick={() => setAddTrackMenuOpen(false)}
                    className="w-5 h-5 rounded-full hover:bg-black/5 flex items-center justify-center cursor-pointer text-[#565C58]"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>

                <button
                  type="button"
                  data-testid="studio-add-track-empty-audio"
                  onClick={() => {
                    const newId = onAddExtraAudioTrack('rain_soft', { empty: true });
                    setAddTrackMenuOpen(false);
                    onOpenAudioLibrary(newId);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl hover:bg-[#EFF6FF] text-left flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Bell className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold text-[#1F2421]">
                      Piste Audio Multi-Clips (SFX / Import)
                    </div>
                    <div className="text-[9.5px] text-[#565C58] truncate">
                      Placez plusieurs bruits &amp; sons aux intervalles voulus
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  data-testid="studio-add-track-ambient"
                  onClick={() => {
                    onAddExtraAudioTrack('rain_soft', { empty: false });
                    setAddTrackMenuOpen(false);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl hover:bg-[#EFF6FF] text-left flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Music className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold text-[#1F2421]">
                      Piste Ambiance continue
                    </div>
                    <div className="text-[9.5px] text-[#565C58] truncate">
                      Pluie, brise, ruisseau en boucle modifiable
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  data-testid="studio-add-track-text"
                  onClick={() => {
                    onToggleOptionalTrack('textOverlay', true);
                    setAddTrackMenuOpen(false);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl hover:bg-[#EFF6FF] text-left flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <MessageSquareQuote className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold text-[#1F2421]">
                      V3 • Texte libre / Rappel
                    </div>
                    <div className="text-[9.5px] text-[#565C58] truncate">
                      {optionalTracks.textOverlay ? 'Déjà affichée' : 'Ajouter à la timeline'}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  data-testid="studio-add-track-logo"
                  onClick={() => {
                    onToggleOptionalTrack('logo', true);
                    setAddTrackMenuOpen(false);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl hover:bg-[#EFF6FF] text-left flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold text-[#1F2421]">
                      V4 • Logo &amp; Filigrane
                    </div>
                    <div className="text-[9.5px] text-[#565C58] truncate">
                      {optionalTracks.logo ? 'Déjà affichée' : 'Ajouter à la timeline'}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  data-testid="studio-add-track-fx"
                  onClick={() => {
                    onToggleOptionalTrack('fx', true);
                    setAddTrackMenuOpen(false);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl hover:bg-[#EFF6FF] text-left flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold text-[#1F2421]">
                      FX • Couleur &amp; Mouvement
                    </div>
                    <div className="text-[9.5px] text-[#565C58] truncate">
                      {optionalTracks.fx ? 'Déjà affichée' : 'Ajouter à la timeline'}
                    </div>
                  </div>
                </button>
              </div>
            )}
          </div>

          <div
            data-testid="studio-timeline-zoom-controls"
            className="flex items-center gap-1 pl-2 border-l border-[#343740] text-[10px] font-mono"
          >
            <button
              type="button"
              data-testid="studio-timeline-zoom-out"
              aria-label="Dézoomer la timeline"
              title="Dézoomer librement (Ctrl + molette)"
              onClick={() => setTimelineZoom((z) => clampZoom(z / 1.35))}
              className="w-5 h-5 rounded text-[#a6acb9] hover:text-white hover:bg-[#343740] flex items-center justify-center cursor-pointer"
            >
              −
            </button>
            <input
              type="range"
              data-testid="studio-timeline-zoom-slider"
              aria-label="Zoom de la timeline"
              min={0.1}
              max={8}
              step={0.05}
              value={Math.min(8, timelineZoom)}
              onChange={(e) => setTimelineZoom(clampZoom(Number(e.target.value)))}
              className="w-16 sm:w-20 accent-[#c8a45d] cursor-pointer"
            />
            <button
              type="button"
              data-testid="studio-timeline-zoom-in"
              aria-label="Zoomer la timeline"
              title="Zoomer librement (Ctrl + molette)"
              onClick={() => setTimelineZoom((z) => clampZoom(z * 1.35))}
              className="w-5 h-5 rounded text-[#a6acb9] hover:text-white hover:bg-[#343740] flex items-center justify-center cursor-pointer"
            >
              +
            </button>
            <button
              type="button"
              data-testid="studio-timeline-zoom-reset"
              onClick={() => {
                setAnchorDurSec(Math.max(1, totalDur));
                setTimelineZoom(1);
              }}
              title="Ajuster toute la timeline à l’écran (100%)"
              className="h-5 px-1 rounded text-[9.5px] text-[#cfd3dc] hover:text-white hover:bg-[#343740] tabular-nums cursor-pointer min-w-[34px]"
            >
              {Math.round(timelineZoom * 100)}%
            </button>
          </div>

          <button
            type="button"
            onClick={() => setTimelineCollapsed((v) => !v)}
            aria-label={timelineCollapsed ? 'Déplier la timeline' : 'Replier la timeline'}
            className="w-6 h-6 rounded flex items-center justify-center text-[#8e94a1] hover:text-white cursor-pointer transition-colors"
          >
            {timelineCollapsed ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Multi-Track Body */}
      {!timelineCollapsed && (
        <>
          <div className="flex flex-1 min-h-0 overflow-y-auto overflow-x-auto no-scrollbar bg-[#0f1014]">
            {/* Track Labels Column */}
            <div className="w-[126px] sm:w-[148px] shrink-0 border-r border-[#1f2129] bg-[#14151a] flex flex-col text-[10px] font-semibold text-[#b8bec9]">
              <div className="h-5 px-2 flex items-center border-b border-[#23252d] bg-[#101115] text-[9px] text-[#7a808d] font-mono shrink-0">
                TIMECODE
              </div>

              {optionalTracks.fx && (
                <div className="h-7 px-2 flex items-center justify-between gap-1 border-b border-[#DCD9D0] shrink-0">
                  <span className="truncate text-[#1D4ED8]">FX Effets</span>
                  <button
                    type="button"
                    aria-label="Retirer la piste FX"
                    onClick={() => onToggleOptionalTrack('fx', false)}
                    className="w-4 h-4 rounded hover:bg-black/5 flex items-center justify-center text-[#787E7A] hover:text-[#9B3431] cursor-pointer"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
              )}

              {optionalTracks.logo && (
                <div className="h-7 px-2 flex items-center justify-between gap-1 border-b border-[#DCD9D0] shrink-0">
                  <span className="truncate text-[#1D4ED8]">V4 Logo</span>
                  <button
                    type="button"
                    aria-label="Retirer la piste Logo"
                    onClick={() => onToggleOptionalTrack('logo', false)}
                    className="w-4 h-4 rounded hover:bg-black/5 flex items-center justify-center text-[#787E7A] hover:text-[#9B3431] cursor-pointer"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
              )}

              {optionalTracks.textOverlay && (
                <div className="h-7 px-2 flex items-center justify-between gap-1 border-b border-[#DCD9D0] shrink-0">
                  <span className="truncate text-[#1D4ED8]">V3 Texte</span>
                  <button
                    type="button"
                    aria-label="Retirer la piste Texte"
                    onClick={() => onToggleOptionalTrack('textOverlay', false)}
                    className="w-4 h-4 rounded hover:bg-black/5 flex items-center justify-center text-[#787E7A] hover:text-[#9B3431] cursor-pointer"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
              )}

              {textOverlays.length > 0 && (
                <div
                  data-testid="studio-text-overlays-label"
                  className="h-8 px-2 flex items-center justify-between gap-1 border-b border-[#252830] bg-[#1f2228] shrink-0"
                >
                  <span className="truncate text-[#cfc5a1]">Textes</span>
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="text-[9px] font-mono text-[#a8aeb9] tabular-nums">
                      {textOverlays.length}
                    </span>
                    {onAddTextOverlay && (
                      <button
                        type="button"
                        title="Ajouter un texte"
                        aria-label="Ajouter un texte"
                        onClick={() => onAddTextOverlay('Votre texte ici', { startInlineEdit: true })}
                        className="w-5 h-5 rounded hover:bg-[#2d3038] text-[#cfc5a1] flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {imageOverlays.length > 0 && (
                <div
                  data-testid="studio-image-overlays-label"
                  className="h-8 px-2 flex items-center justify-between gap-1 border-b border-[#252830] bg-[#1f2228] shrink-0"
                >
                  <span className="truncate text-[#92c938]">Images</span>
                  <span className="text-[9px] font-mono text-[#a8aeb9] tabular-nums shrink-0">
                    {imageOverlays.length}
                  </span>
                </div>
              )}

              {subtitleCues.length > 0 && (
                <div className="h-7 px-2 flex items-center justify-between border-b border-[#252830] shrink-0">
                  <span className="truncate text-[#c084fc]">Sous-titres</span>
                  <span className="text-[9px] font-mono text-[#a8aeb9] tabular-nums">
                    {subtitleCues.length}
                  </span>
                </div>
              )}

              {hasAnyV1 && (
                <div
                  style={{ height: `${v1RowHeightPx}px` }}
                  className="px-2 flex items-center justify-between border-b border-[#252830] shrink-0 bg-[#1e1f24]"
                >
                  <span className="truncate text-[#d3e4f5]">V1 Médias</span>
                  <span className="text-[9px] font-mono text-[#8d96a6] tabular-nums">
                    {timeline.segments.length + (v1BuiltinTrack?.elements.length || 0)}
                  </span>
                </div>
              )}

              {(hasAnyBaseAudio || (a1BuiltinTrack && a1BuiltinTrack.elements.length > 0)) && (
                <div
                  style={{ height: `${a1RowHeightPx}px` }}
                  className="px-2 flex items-center justify-between gap-1 border-b border-[#252830] shrink-0 bg-[#1e1f24]"
                >
                  <span className="truncate text-[#9be7ad]">A1 Audio principal</span>
                  <div className="flex items-center gap-1 shrink-0">
                    {a1BuiltinTrack && a1BuiltinTrack.elements.length > 0 && (
                      <span className="text-[9px] font-mono text-[#8d96a6] tabular-nums">
                        {(hasAnyBaseAudio ? 1 : 0) + a1BuiltinTrack.elements.length}
                      </span>
                    )}
                    {hasAnyBaseAudio && onRemoveBaseContent && (
                      <button
                        type="button"
                        title="Supprimer cet audio de base"
                        onClick={() => {
                          setSelectedBaseBlock(null);
                          onRemoveBaseContent();
                        }}
                        className="w-4 h-4 rounded hover:bg-[#4a2020] text-[#8d93a1] hover:text-[#fca5a5] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-2.5 h-2.5" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {extraAudioTracks.map((track, idx) => (
                <div
                  key={track.id}
                  data-testid={`studio-extra-audio-label-${track.id}`}
                  className="h-10 px-1.5 flex items-center justify-between gap-1 border-b border-[#DCD9D0] bg-[#EFF6FF]/65 shrink-0"
                >
                  <div className="min-w-0 flex-1 leading-tight">
                    <div className="truncate text-[#1E3A8A] text-[10px]">
                      A{idx + 2} · {track.label}
                    </div>
                    <div className="text-[8.5px] font-mono text-[#565C58] tabular-nums">
                      {(track.clips || []).length} son{(track.clips || []).length > 1 ? 's' : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      data-testid={`studio-track-add-sfx-${track.id}`}
                      title="Ajouter un bruit ou son SFX sur cette piste"
                      aria-label={`Ajouter un son sur A${idx + 2}`}
                      onClick={() => onOpenAudioLibrary(track.id)}
                      className="w-5 h-5 rounded hover:bg-white text-[#D97706] flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      aria-label={track.muted ? 'Activer la piste' : 'Couper la piste'}
                      onClick={() =>
                        onUpdateExtraAudioTrack(track.id, { muted: !track.muted })
                      }
                      className={`w-5 h-5 rounded flex items-center justify-center cursor-pointer ${
                        track.muted
                          ? 'bg-[#FEE2E2] text-[#B91C1C]'
                          : 'hover:bg-white text-[#1D4ED8]'
                      }`}
                    >
                      {track.muted ? (
                        <VolumeX className="w-3 h-3" />
                      ) : (
                        <Volume2 className="w-3 h-3" />
                      )}
                    </button>
                    <button
                      type="button"
                      data-testid={`studio-remove-audio-track-${track.id}`}
                      aria-label={`Supprimer ${track.label}`}
                      onClick={() => onRemoveExtraAudioTrack(track.id)}
                      className="w-5 h-5 rounded hover:bg-[#FEE2E2] text-[#787E7A] hover:text-[#9B3431] flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                    </button>
                  </div>
                </div>
              ))}

              {/* Universal Mixed-Media Tracks Headers */}
              {customUniversalTracks.map((track) => {
                const layoutInfo = universalTrackLayouts.get(track.id);
                const rowHeightPx = layoutInfo?.rowHeightPx || 38;
                const isTarget = activeTargetTrackId === track.id;
                const isEditing = editingTrackId === track.id;
                const isAddOpen = openAddElementMenuAnchor?.trackId === track.id;
                return (
                  <div
                    key={track.id}
                    data-testid={`studio-universal-track-header-${track.id}`}
                    onClick={() => onSelectTargetTrack?.(track.id)}
                    style={{ height: `${rowHeightPx}px` }}
                    className={`relative px-1.5 flex items-center justify-between gap-1 border-b border-[#252830] shrink-0 cursor-pointer transition-colors ${
                      isTarget
                        ? 'bg-[#262b36] ring-1 ring-inset ring-[#c8a45d]/65'
                        : 'bg-[#1e1f24] hover:bg-[#23252c]'
                    }`}
                  >
                    <div className="min-w-0 flex-1 leading-tight">
                      {isEditing ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const trimmed = editingTrackName.trim();
                            if (trimmed) onRenameUniversalTrack?.(track.id, trimmed);
                            setEditingTrackId(null);
                          }}
                          className="flex items-center gap-0.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="text"
                            autoFocus
                            value={editingTrackName}
                            onChange={(e) => setEditingTrackName(e.target.value)}
                            onBlur={() => {
                              const trimmed = editingTrackName.trim();
                              if (trimmed) onRenameUniversalTrack?.(track.id, trimmed);
                              setEditingTrackId(null);
                            }}
                            className="w-full h-4 px-1 rounded bg-[#141518] border border-[#c8a45d] text-[9.5px] text-white outline-none"
                          />
                        </form>
                      ) : (
                        <div
                          onDoubleClick={(e) => {
                            e.stopPropagation();
                            setEditingTrackId(track.id);
                            setEditingTrackName(track.name);
                          }}
                          className="flex items-center gap-1 min-w-0"
                        >
                          <span
                            className={`truncate text-[10px] font-semibold ${
                              isTarget ? 'text-white' : 'text-[#d3d7e0]'
                            }`}
                          >
                            {track.name}
                          </span>
                        </div>
                      )}
                      <div className="text-[8px] font-mono text-[#7c8291] truncate">
                        {computeTrackKindSummary(track)}
                      </div>
                    </div>

                    <div
                      className="flex items-center gap-0.5 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="relative">
                        <button
                          type="button"
                          data-testid={`studio-universal-track-add-btn-${track.id}`}
                          title={
                            getTrackCategory(track) === 'empty'
                              ? 'Ajouter un élément sur cette piste'
                              : `Ajouter (${getTrackCategoryLabel(getTrackCategory(track))})`
                          }
                          onClick={(e) => {
                            if (isAddOpen) {
                              setOpenAddElementMenuAnchor(null);
                              return;
                            }
                            const rect = e.currentTarget.getBoundingClientRect();
                            setOpenAddElementMenuAnchor({
                              trackId: track.id,
                              left: Math.max(8, Math.min(window.innerWidth - 190, rect.left)),
                              bottom: Math.max(8, window.innerHeight - rect.top + 6),
                            });
                          }}
                          className="w-4 h-4 rounded bg-[#2c313d] hover:bg-[#c8a45d] text-[#e5e7eb] flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-2.5 h-2.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        title="Renommer la piste"
                        onClick={() => {
                          setEditingTrackId(track.id);
                          setEditingTrackName(track.name);
                        }}
                        className="w-4 h-4 rounded hover:bg-[#2f333e] text-[#8d93a1] hover:text-white flex items-center justify-center cursor-pointer"
                      >
                        <Pencil className="w-2.5 h-2.5" />
                      </button>
                      <button
                        type="button"
                        title={track.hidden ? 'Afficher les visuels' : 'Masquer les visuels'}
                        onClick={() =>
                          onUpdateUniversalTrack?.(track.id, { hidden: !track.hidden })
                        }
                        className={`w-4 h-4 rounded flex items-center justify-center cursor-pointer ${
                          track.hidden
                            ? 'text-[#f59e0b]'
                            : 'text-[#8d93a1] hover:text-white'
                        }`}
                      >
                        {track.hidden ? (
                          <EyeOff className="w-2.5 h-2.5" />
                        ) : (
                          <Eye className="w-2.5 h-2.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        title={track.muted ? 'Activer le son' : 'Couper le son'}
                        onClick={() =>
                          onUpdateUniversalTrack?.(track.id, { muted: !track.muted })
                        }
                        className={`w-4 h-4 rounded flex items-center justify-center cursor-pointer ${
                          track.muted
                            ? 'text-[#ef4444]'
                            : 'text-[#8d93a1] hover:text-white'
                        }`}
                      >
                        {track.muted ? (
                          <VolumeX className="w-2.5 h-2.5" />
                        ) : (
                          <Volume2 className="w-2.5 h-2.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        title={track.locked ? 'Déverrouiller la piste' : 'Verrouiller la piste'}
                        onClick={() =>
                          onUpdateUniversalTrack?.(track.id, { locked: !track.locked })
                        }
                        className={`w-4 h-4 rounded flex items-center justify-center cursor-pointer ${
                          track.locked
                            ? 'text-[#facc15]'
                            : 'text-[#8d93a1] hover:text-white'
                        }`}
                      >
                        {track.locked ? (
                          <Lock className="w-2.5 h-2.5" />
                        ) : (
                          <Unlock className="w-2.5 h-2.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        data-testid={`studio-remove-universal-track-${track.id}`}
                        title="Supprimer cette piste"
                        onClick={() => onRemoveUniversalTrack?.(track.id)}
                        className="w-4 h-4 rounded hover:bg-[#4a2020] text-[#8d93a1] hover:text-[#fca5a5] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Scrollable Multi-Track Canvas */}
            <div
              className="flex-1 min-w-0 overflow-x-auto no-scrollbar"
              onWheel={(e) => {
                if (e.ctrlKey || e.metaKey) {
                  e.preventDefault();
                  const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
                  setTimelineZoom((z) => clampZoom(z * factor));
                }
              }}
            >
              <div
                ref={tracksContainerRef}
                data-testid="studio-timeline-tracks"
                onClick={(e) => seekFromClientX(e.clientX)}
                onDragOver={(ev) => {
                  const dragged = getActiveDraggedPoolItem();
                  const hasCustomMime = ev.dataTransfer?.types?.includes(
                    'application/x-sanctuaire-timeline-item'
                  );
                  if (!dragged && !hasCustomMime) return;
                  ev.preventDefault();
                  if (ev.dataTransfer) ev.dataTransfer.dropEffect = 'copy';
                  const dropSec = computeDropSecFromClientX(ev.clientX);
                  const hint =
                    dragged?.kind === 'audio'
                      ? '+ Piste Audio'
                      : dragged?.kind === 'subtitle'
                      ? '+ Piste Textes'
                      : dragged?.kind === 'image' ||
                        dragged?.kind === 'video' ||
                        dragged?.kind === 'overlay' ||
                        dragged?.kind === 'logo'
                      ? hasAnyV1
                        ? '→ Piste Médias'
                        : '+ Piste Médias'
                      : 'Déposer sur la timeline';
                  setSmartDropActive({ dropSec, hint });
                }}
                onDragLeave={(ev) => {
                  if (ev.currentTarget.contains(ev.relatedTarget as Node | null)) return;
                  setSmartDropActive(null);
                }}
                onDrop={(ev) => {
                  const item = readDraggedPoolItemFromDataTransfer(ev.dataTransfer);
                  setActiveDraggedPoolItem(null);
                  setPoolDragHover(null);
                  setSmartDropActive(null);
                  if (!item) return;
                  ev.preventDefault();
                  const dropSec = computeDropSecFromClientX(ev.clientX);
                  if (onSmartDropPoolItem) {
                    onSmartDropPoolItem(item, dropSec);
                  } else {
                    onDropPoolItemOnTrack?.(
                      item.kind === 'audio' ? BUILTIN_TRACK_A1_ID : BUILTIN_TRACK_V1_ID,
                      item,
                      dropSec
                    );
                  }
                }}
                className={`relative cursor-pointer select-none min-h-[96px] ${
                  smartDropActive && !poolDragHover ? 'ring-1 ring-inset ring-[#c8a45d]/60' : ''
                }`}
                style={{ width: `${trackCanvasWidthPct}%`, minWidth: '100%' }}
              >
                {/* Ruler Row */}
                <div className="relative h-5 border-b border-[#252830] bg-[#18191d] text-[9px] font-mono text-[#7a808d] tabular-nums">
                  {rulerTicks.map((tick, idx) => (
                    <span
                      key={idx}
                      className="absolute top-0.5 -translate-x-1/2 whitespace-nowrap pointer-events-none"
                      style={{
                        left: `${
                          idx === 0 ? 2 : idx === rulerTicks.length - 1 ? 97 : tick.pct
                        }%`,
                      }}
                    >
                      {tick.label}
                    </span>
                  ))}
                </div>

                {/* Optional Track FX */}
                {optionalTracks.fx && (
                  <div className="relative h-7 border-b border-[#DCD9D0] bg-[#F5F3EE] px-1 flex items-center">
                    <button
                      type="button"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        onJumpToFx();
                      }}
                      className="w-full h-5 px-2 rounded bg-[#EFF6FF] border border-[#BFDBFE] text-[9.5px] font-semibold text-[#1E3A8A] flex items-center justify-between gap-2 cursor-pointer hover:bg-[#DBEAFE]"
                    >
                      <span className="truncate">Look : {activeColorPresetLabel}</span>
                      {activeBgAnimationLabel && (
                        <span className="text-[9px] font-mono opacity-80 shrink-0">
                          Anim : {activeBgAnimationLabel}
                        </span>
                      )}
                    </button>
                  </div>
                )}

                {/* Optional Track V4: Logo / Watermark */}
                {optionalTracks.logo && (
                  <div className="relative h-7 border-b border-[#DCD9D0] bg-[#F5F3EE] px-1 flex items-center">
                    <button
                      type="button"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        onJumpToLogo();
                      }}
                      className="w-full h-5 px-2 rounded bg-[#EFF6FF] border border-[#BFDBFE] text-[9.5px] font-semibold text-[#1E3A8A] flex items-center justify-between gap-2 cursor-pointer hover:bg-[#DBEAFE]"
                    >
                      <span className="truncate">
                        {customLogoLabel
                          ? `Logo : ${customLogoLabel}`
                          : hasWatermark
                          ? 'Filigrane Le Sanctuaire actif'
                          : '+ Importer un logo'}
                      </span>
                    </button>
                  </div>
                )}

                {/* Optional Track V3: Free Text Overlay */}
                {optionalTracks.textOverlay && (
                  <div className="relative h-7 border-b border-[#DCD9D0] bg-[#F5F3EE] px-1 flex items-center">
                    <button
                      type="button"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        onJumpToTextOverlay();
                      }}
                      className="w-full h-5 px-2 rounded bg-[#EFF6FF] border border-[#BFDBFE] text-[9.5px] font-semibold text-[#1E3A8A] text-left truncate cursor-pointer hover:bg-[#DBEAFE]"
                    >
                      {customOverlayText.trim()
                        ? customOverlayText.trim()
                        : '+ Ajouter un texte libre / rappel'}
                    </button>
                  </div>
                )}

                {/* Track: Multi-Clip Timed Text Overlays (only shown once at least one text clip exists) */}
                {textOverlays.length > 0 && (
                <div
                  data-testid="studio-text-overlays-lane"
                  className="relative h-8 border-b border-[#252830] bg-[#17181c]"
                >
                  {textOverlays.length === 0 ? (
                    <div
                      onClick={(ev) => ev.stopPropagation()}
                      className="absolute inset-y-0.5 left-1.5 flex items-center gap-1.5"
                    >
                      {onAddTextOverlay && (
                        <button
                          type="button"
                          onClick={() => onAddTextOverlay('Votre texte ici', { startInlineEdit: true })}
                          className="h-6 px-2 rounded bg-[#EFF6FF] border border-[#BFDBFE] text-[9.5px] font-bold text-[#1D4ED8] hover:bg-[#DBEAFE] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Type className="w-3 h-3" />
                          <span>+ Ajouter texte sur la vidéo</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    textOverlays.map((txt) => {
                      const leftPct = Math.max(0, Math.min(98, (txt.startSec / displayDur) * 100));
                      const widthPct = Math.max(
                        1.2,
                        Math.min(100 - leftPct, (txt.durationSec / displayDur) * 100)
                      );
                      const isSel = selectedTextOverlayId === txt.id;
                      const previewText = txt.text.replace(/\s+/g, ' ').trim() || 'Texte';
                      return (
                        <div
                          key={txt.id}
                          data-testid={`studio-text-overlay-clip-${txt.id}`}
                          onPointerDown={(ev) => startTextOverlayDrag(ev, 'move', txt)}
                          onClick={(ev) => {
                            ev.stopPropagation();
                            onSelectAudioClip(null);
                            onSelectImageOverlay?.(null);
                            onSelectTextOverlay?.(txt.id);
                          }}
                          title={`${previewText} (${txt.startSec.toFixed(1)}s → ${(
                            txt.startSec + txt.durationSec
                          ).toFixed(1)}s) • Glisser pour déplacer`}
                          style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                          className={`group absolute top-0.5 bottom-0.5 rounded-[2px] border flex items-center overflow-hidden cursor-grab active:cursor-grabbing select-none ${
                            isSel
                              ? 'bg-[#dcd2ad] text-[#17150f] border-[#c8a45d] ring-1 ring-[#c8a45d] z-10'
                              : 'bg-[#cfc5a1] text-[#1a1812] border-[#b7ad88] hover:border-[#efe6c6]'
                          }`}
                        >
                          <div
                            onPointerDown={(ev) => startTextOverlayDrag(ev, 'resize_left', txt)}
                            title="Ajuster le début"
                            className="w-1.5 h-full shrink-0 cursor-ew-resize bg-black/15 hover:bg-[#c8a45d]"
                          />
                          <div className="flex-1 min-w-0 h-full flex items-center gap-1 px-1 overflow-hidden">
                            <span className="px-1 py-0.5 rounded-[1.5px] bg-[#1b1a16]/85 text-[#f3ebd0] text-[7.5px] font-bold leading-none shrink-0">
                              T
                            </span>
                            <span className="text-[9.5px] font-bold truncate">{previewText}</span>
                            <span className="ml-auto text-[8px] font-mono tabular-nums opacity-75 shrink-0 hidden sm:inline">
                              {txt.durationSec.toFixed(1)}s
                            </span>
                          </div>
                          <div
                            onPointerDown={(ev) => startTextOverlayDrag(ev, 'resize_right', txt)}
                            title="Modifier la durée"
                            className="w-1.5 h-full shrink-0 cursor-ew-resize bg-black/15 hover:bg-[#c8a45d]"
                          />
                        </div>
                      );
                    })
                  )}
                </div>
                )}

                {/* Track: Free Image Overlays (only shown once at least one image overlay exists) */}
                {imageOverlays.length > 0 && (
                <div
                  data-testid="studio-image-overlays-lane"
                  className="relative h-8 border-b border-[#252830] bg-[#17181c]"
                >
                  {imageOverlays.length === 0 ? (
                    <div
                      onClick={(ev) => ev.stopPropagation()}
                      className="absolute inset-y-0.5 left-1.5 flex items-center gap-1.5"
                    >
                      {onTriggerImportImageOverlay && (
                        <button
                          type="button"
                          onClick={onTriggerImportImageOverlay}
                          className="h-6 px-2 rounded bg-[#EFF6FF] border border-[#BFDBFE] text-[9.5px] font-bold text-[#1D4ED8] hover:bg-[#DBEAFE] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <ImageIcon className="w-3 h-3" />
                          <span>+ Importer image sur vidéo</span>
                        </button>
                      )}
                      {onOpenImageOverlayLibrary && (
                        <button
                          type="button"
                          onClick={onOpenImageOverlayLibrary}
                          className="h-6 px-2 rounded bg-white border border-[#C6C3BA] text-[9.5px] font-semibold text-[#4F5551] hover:border-[#3B82F6] cursor-pointer"
                        >
                          Depuis Médias
                        </button>
                      )}
                    </div>
                  ) : (
                    imageOverlays.map((ov) => {
                      const leftPct = Math.max(0, Math.min(98, (ov.startSec / displayDur) * 100));
                      const widthPct = Math.max(
                        1.2,
                        Math.min(100 - leftPct, (ov.durationSec / displayDur) * 100)
                      );
                      const isSel = selectedImageOverlayId === ov.id;
                      return (
                        <div
                          key={ov.id}
                          data-testid={`studio-image-overlay-clip-${ov.id}`}
                          onPointerDown={(ev) => startImageOverlayDrag(ev, 'move', ov)}
                          onClick={(ev) => {
                            ev.stopPropagation();
                            onSelectAudioClip(null);
                            onSelectTextOverlay?.(null);
                            onSelectImageOverlay?.(ov.id);
                          }}
                          title={`${ov.label} (${ov.startSec.toFixed(1)}s → ${(
                            ov.startSec + ov.durationSec
                          ).toFixed(1)}s) • Glisser pour déplacer`}
                          style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                          className={`group absolute top-0.5 bottom-0.5 rounded-[2px] border flex items-center overflow-hidden cursor-grab active:cursor-grabbing select-none ${
                            isSel
                              ? 'bg-[#4f6e27] text-white border-[#c8a45d] ring-1 ring-[#c8a45d] z-10'
                              : 'bg-[#31421d] text-[#d9f2b3] border-[#92c938]/80 hover:border-[#92c938]'
                          }`}
                        >
                          <div
                            onPointerDown={(ev) => startImageOverlayDrag(ev, 'resize_left', ov)}
                            title="Ajuster le début"
                            className="w-1.5 h-full shrink-0 cursor-ew-resize bg-black/20 hover:bg-[#c8a45d]"
                          />
                          <div className="flex-1 min-w-0 h-full flex items-center gap-1 px-1 overflow-hidden">
                            <img
                              src={ov.url}
                              alt=""
                              className="w-4 h-4 rounded-[1px] object-cover shrink-0 bg-black/30"
                            />
                            <span className="text-[9px] font-semibold truncate">{ov.label}</span>
                            <span className="ml-auto text-[8px] font-mono tabular-nums opacity-75 shrink-0 hidden sm:inline">
                              {ov.durationSec.toFixed(1)}s
                            </span>
                          </div>
                          <div
                            onPointerDown={(ev) => startImageOverlayDrag(ev, 'resize_right', ov)}
                            title="Modifier la durée"
                            className="w-1.5 h-full shrink-0 cursor-ew-resize bg-black/20 hover:bg-[#c8a45d]"
                          />
                        </div>
                      );
                    })
                  )}
                </div>
                )}

                {/* Track V2: Subtitles (only shown once subtitles exist) */}
                {subtitleCues.length > 0 && (
                <div className="relative h-7 border-b border-[#252830] bg-[#16171b]">
                  {subtitleCues.length === 0 ? (
                    <button
                      type="button"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        onOpenSubtitleDrawer();
                      }}
                      className="absolute inset-y-0.5 left-1.5 px-2 rounded-[2px] bg-[#26232e] border border-[#6e5285] text-[9.5px] font-semibold text-[#d8c4eb] hover:bg-[#322c3d] cursor-pointer"
                    >
                      + Ajouter des sous-titres
                    </button>
                  ) : (
                    subtitleCues.map((cue) => {
                      const leftPct = (cue.startSec / displayDur) * 100;
                      const widthPct = Math.max(
                        1.0,
                        ((cue.endSec - cue.startSec) / displayDur) * 100
                      );
                      const active =
                        simTimeSec >= cue.startSec && simTimeSec <= cue.endSec;
                      return (
                        <button
                          key={cue.id}
                          type="button"
                          onClick={(ev) => {
                            ev.stopPropagation();
                            onSeek(cue.startSec + 0.02);
                          }}
                          title={cue.text}
                          className={`absolute top-0.5 bottom-0.5 rounded-[2px] px-1 text-[9px] font-semibold truncate text-left cursor-pointer border ${
                            active
                              ? 'bg-[#8155a3] border-[#c8a45d] text-white z-10'
                              : 'bg-[#362842] border-[#a976c3]/80 text-[#e7d6f5]'
                          }`}
                          style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                        >
                          {cue.text}
                        </button>
                      );
                    })
                  )}
                </div>
                )}

                {/* Track V1: Scenes / Verses + contiguous Videos & Images (hidden when blank project has no visual media) */}
                {hasAnyV1 && (
                <div
                  data-testid="studio-v1-scenes-lane"
                  data-universal-track-id={BUILTIN_TRACK_V1_ID}
                  style={{ height: `${v1RowHeightPx}px` }}
                  {...makePoolDropHandlers(BUILTIN_TRACK_V1_ID, 'v1')}
                  className={`relative border-b border-[#252830] transition-colors ${
                    poolDragHover?.trackId === BUILTIN_TRACK_V1_ID
                      ? poolDragHover.allowed
                        ? 'bg-[#2a2220] ring-2 ring-inset ring-[#c8a45d]'
                        : 'bg-[#2b2416] ring-2 ring-inset ring-[#f59e0b]'
                      : dragOverTrackId === BUILTIN_TRACK_V1_ID
                      ? 'bg-[#232b36] ring-1 ring-inset ring-[#c8a45d]'
                      : 'bg-[#141518]'
                  }`}
                >
                  {timeline.segments.map((seg, idx) => {
                    const shiftedStart = seg.startSec + v1Continuity.beforeTotalSec;
                    const shiftedEnd = seg.endSec + v1Continuity.beforeTotalSec;
                    const leftPct = (shiftedStart / displayDur) * 100;
                    const widthPct = Math.max(
                      1.2,
                      ((shiftedEnd - shiftedStart) / displayDur) * 100
                    );
                    const active =
                      simTimeSec >= shiftedStart && simTimeSec < shiftedEnd;
                    return (
                      <div
                        key={`${seg.index}-${idx}`}
                        role="button"
                        tabIndex={0}
                        onClick={(ev) => {
                          ev.stopPropagation();
                          onSelectAudioClip(null);
                          onSelectImageOverlay?.(null);
                          onSelectTextOverlay?.(null);
                          onSelectUniversalElement?.(null);
                          setSelectedBaseBlock('v1');
                          onSeek(shiftedStart + 0.05);
                        }}
                        title={`Scène ${idx + 1} (${formatTimeMMSS(shiftedStart)}) • Cliquer pour supprimer ou déplacer`}
                        className={`group absolute top-0.5 bottom-0.5 rounded-[2px] overflow-hidden text-left cursor-pointer border transition-colors bg-[#141518] ${
                          selectedBaseBlock === 'v1'
                            ? 'border-[#c8a45d] ring-1 ring-[#c8a45d] text-white z-20'
                            : active
                            ? 'border-[#c8a45d] text-white z-10'
                            : 'border-[#4c88c4] text-[#f0f6fc] hover:border-[#7fb2e5]'
                        }`}
                        style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                      >
                        <TimelineMediaFilmstripStrip
                          url={activeBgMedia?.url || null}
                          thumbUrl={activeBgMedia?.thumbUrl || null}
                          kind={activeBgMedia ? activeBgMedia.kind : 'solid'}
                          trimStartSec={seg.startSec}
                          durationSec={Math.max(0.5, seg.endSec - seg.startSec)}
                          slideshowUrls={activeBgSlideshowUrls}
                          fallbackColor={activeBgColor}
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-4 bg-gradient-to-t from-black/75 via-black/35 to-transparent"
                        />
                        <span className="relative z-10 flex h-full w-full items-end px-1.5 pb-0.5 text-[9px] font-mono font-semibold truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                          {isQuizMode
                            ? `Q${idx + 1}`
                            : isVoiceNoteMode
                            ? `Note ${idx + 1}`
                            : `V${idx + 1}`}
                        </span>
                        {onRemoveBaseContent && (
                          <button
                            type="button"
                            title="Supprimer cet élément"
                            onClick={(ev) => {
                              ev.stopPropagation();
                              setSelectedBaseBlock(null);
                              onRemoveBaseContent();
                            }}
                            className={`absolute top-1 right-1 z-30 w-4 h-4 rounded-[2px] bg-black/80 hover:bg-[#dc2626] text-white flex items-center justify-center cursor-pointer transition-opacity ${
                              selectedBaseBlock === 'v1'
                                ? 'opacity-100'
                                : 'opacity-0 group-hover:opacity-100'
                            }`}
                          >
                            <Trash2 className="w-2.5 h-2.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                  {v1BuiltinTrack &&
                    v1Continuity.elements.map((element) =>
                      renderUniversalElementClip(v1BuiltinTrack, element, 0)
                    )}
                  {v1BuiltinTrack &&
                    renderVisualCutTransitionButtons(
                      BUILTIN_TRACK_V1_ID,
                      v1Continuity.elements,
                      11
                    )}
                  {renderPoolDropIndicator(BUILTIN_TRACK_V1_ID)}
                </div>
                )}

                {/* Track A1: Main Audio Waveform + contiguous Before/After Audio clips (hidden when blank project has no base audio) */}
                {(hasAnyBaseAudio || (a1BuiltinTrack && a1BuiltinTrack.elements.length > 0)) && (
                <div
                  data-testid="studio-a1-audio-lane"
                  data-universal-track-id={BUILTIN_TRACK_A1_ID}
                  style={{ height: `${a1RowHeightPx}px` }}
                  {...makePoolDropHandlers(BUILTIN_TRACK_A1_ID, 'a1')}
                  className={`relative border-b border-[#252830] overflow-hidden transition-colors ${
                    poolDragHover?.trackId === BUILTIN_TRACK_A1_ID
                      ? poolDragHover.allowed
                        ? 'bg-[#19281d] ring-2 ring-inset ring-[#c8a45d]'
                        : 'bg-[#2b2416] ring-2 ring-inset ring-[#f59e0b]'
                      : dragOverTrackId === BUILTIN_TRACK_A1_ID
                      ? 'bg-[#19261d] ring-1 ring-inset ring-[#c8a45d]'
                      : 'bg-[#131917]'
                  }`}
                >
                  {hasAnyBaseAudio && (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={(ev) => {
                      ev.stopPropagation();
                      onSelectAudioClip(null);
                      onSelectImageOverlay?.(null);
                      onSelectTextOverlay?.(null);
                      onSelectUniversalElement?.(null);
                      setSelectedBaseBlock('a1');
                    }}
                    title="Audio principal • Cliquer pour supprimer ou déplacer vers une piste libre"
                    className={`group relative h-full flex items-center px-0.5 gap-[1.5px] rounded-[2px] border overflow-hidden cursor-pointer transition-colors ${
                      selectedBaseBlock === 'a1'
                        ? 'border-[#c8a45d] ring-1 ring-inset ring-[#c8a45d] bg-[#1a241f]'
                        : 'border-[#2e6b3f]/80 hover:border-[#4fd16e] hover:bg-[#19231d]'
                    }`}
                    style={{
                      marginLeft: `${Math.min(99, (a1Continuity.beforeTotalSec / displayDur) * 100)}%`,
                      width: `${Math.max(1, Math.min(100, (effectiveBaseDur / displayDur) * 100))}%`,
                    }}
                  >
                    {effectivePeaks.map((amp, i) => {
                      const barPct =
                        ((a1Continuity.beforeTotalSec +
                          ((i + 0.5) / effectivePeaks.length) * effectiveBaseDur) /
                          displayDur) *
                        100;
                      const passed = barPct <= playheadPct;
                      return (
                        <span
                          key={i}
                          aria-hidden="true"
                          className={`flex-1 max-w-[2.5px] rounded-[1px] transition-colors ${
                            passed ? 'bg-[#4fd16e]' : 'bg-[#3b8f50]/80'
                          }`}
                          style={{
                            height: `${Math.max(14, Math.min(92, Math.round(amp * 92)))}%`,
                          }}
                        />
                      );
                    })}
                    <span className="pointer-events-none absolute bottom-0.5 left-1 text-[8.5px] font-mono font-semibold text-[#d8f7df] drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] truncate max-w-[85%] opacity-75 group-hover:opacity-100">
                      {isVoiceNoteMode ? 'Note vocale' : isQuizMode ? 'Audio quiz' : 'Audio principal'}
                    </span>
                    {onRemoveBaseContent && (
                      <button
                        type="button"
                        title="Supprimer cet audio"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          setSelectedBaseBlock(null);
                          onRemoveBaseContent();
                        }}
                        className={`absolute top-1 right-1 z-30 w-4 h-4 rounded-[2px] bg-black/80 hover:bg-[#dc2626] text-white flex items-center justify-center cursor-pointer transition-opacity ${
                          selectedBaseBlock === 'a1'
                            ? 'opacity-100'
                            : 'opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        <Trash2 className="w-2.5 h-2.5" />
                      </button>
                    )}
                  </div>
                  )}
                  {a1BuiltinTrack &&
                    a1Continuity.elements.map((element) =>
                      renderUniversalElementClip(a1BuiltinTrack, element, 0)
                    )}
                  {renderPoolDropIndicator(BUILTIN_TRACK_A1_ID)}
                </div>
                )}

                {/* Extra Unlimited Multi-Clip Audio Tracks (A2, A3, A4, ...) */}
                {extraAudioTracks.map((track) => {
                  const clips = track.clips || [];
                  return (
                    <div
                      key={track.id}
                      data-testid={`studio-extra-audio-lane-${track.id}`}
                      {...makePoolDropHandlers(track.id, 'extra_audio')}
                      className={`relative h-10 border-b border-[#DCD9D0] transition-colors ${
                        poolDragHover?.trackId === track.id
                          ? poolDragHover.allowed
                            ? 'bg-[#dbeafe] ring-2 ring-inset ring-[#c8a45d]'
                            : 'bg-[#fef3c7] ring-2 ring-inset ring-[#f59e0b]'
                          : track.muted
                          ? 'bg-[#ECEAE2]/85 opacity-60'
                          : 'bg-[#EFF6FF]/55'
                      }`}
                    >
                      {renderPoolDropIndicator(track.id)}
                      {clips.length === 0 ? (
                        <div
                          onClick={(ev) => ev.stopPropagation()}
                          className="absolute inset-y-1 left-2 flex items-center gap-1.5"
                        >
                          <button
                            type="button"
                            onClick={() => onOpenAudioLibrary(track.id)}
                            className="h-7 px-2.5 rounded-lg bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#F59E0B]/40 text-[#92400E] text-[9.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Bell className="w-3 h-3" />
                            <span>+ Bibliothèque Audio &amp; SFX</span>
                          </button>
                        </div>
                      ) : (
                        clips.map((clip) => {
                          const leftPct = Math.max(
                            0,
                            Math.min(98, (clip.startSec / displayDur) * 100)
                          );
                          const widthPct = Math.max(
                            1.2,
                            Math.min(100 - leftPct, (clip.durationSec / displayDur) * 100)
                          );
                          const isSelected =
                            selectedAudioClip?.trackId === track.id &&
                            selectedAudioClip?.clipId === clip.id;
                          const isSfx = clip.kind === 'sfx';
                          const isCustom = clip.kind === 'custom';
                          const clipPeaks =
                            clip.peaks && clip.peaks.length >= 6
                              ? clip.peaks
                              : generateAmbientTrackWaveformPeaks(
                                  clip.presetId || 'rain_soft',
                                  24
                                );

                          return (
                            <div
                              key={clip.id}
                              data-testid={`studio-audio-clip-${clip.id}`}
                              onPointerDown={(ev) =>
                                startClipDrag(ev, 'move', track.id, clip)
                              }
                              onClick={(ev) => {
                                ev.stopPropagation();
                                onSelectImageOverlay?.(null);
                                onSelectTextOverlay?.(null);
                                onSelectAudioClip({ trackId: track.id, clipId: clip.id });
                              }}
                              title={`${clip.label} (${clip.startSec.toFixed(1)}s → ${(
                                clip.startSec + clip.durationSec
                              ).toFixed(1)}s) • Glisser pour déplacer`}
                              style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                              className={`group absolute top-1 bottom-1 touch-none rounded-md border flex items-center overflow-hidden cursor-grab active:cursor-grabbing select-none transition-shadow ${
                                isSelected
                                  ? 'ring-2 ring-[#1D4ED8] border-[#1D4ED8] shadow-md z-10'
                                  : 'border-black/15 hover:border-[#2563EB]'
                              } ${
                                clip.muted
                                  ? 'bg-[#E5E2DA] text-[#6D736E]'
                                  : isSfx
                                  ? 'bg-[#FEF3C7] text-[#78350F]'
                                  : isCustom
                                  ? 'bg-[#DBEAFE] text-[#1E3A8A]'
                                  : 'bg-[#E0F2FE] text-[#0C4A6E]'
                              }`}
                            >
                              {/* Left Resize Handle (trim start / length) */}
                              <div
                                data-testid={`studio-clip-resize-left-${clip.id}`}
                                onPointerDown={(ev) =>
                                  startClipDrag(ev, 'resize_left', track.id, clip)
                                }
                                title="Ajuster le début"
                                className="w-1.5 h-full shrink-0 cursor-ew-resize bg-black/10 hover:bg-[#1D4ED8]/70"
                              />

                              {/* Waveform + Label */}
                              <div className="relative flex-1 min-w-0 h-full flex items-center px-1 overflow-hidden">
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-0 flex items-center gap-[1px] px-1 opacity-30"
                                >
                                  {clipPeaks.slice(0, 28).map((p, idx) => (
                                    <span
                                      key={idx}
                                      className="flex-1 rounded-full bg-current"
                                      style={{
                                        height: `${Math.max(16, Math.round(p * 86))}%`,
                                      }}
                                    />
                                  ))}
                                </div>
                                <span className="relative z-10 text-[9px] font-bold truncate">
                                  {clip.label}
                                </span>
                                {((clip.voiceEffectId && clip.voiceEffectId !== 'original') ||
                                  (clip.voiceEffectSegments && clip.voiceEffectSegments.length > 0) ||
                                  (typeof clip.voicePitchSemitones === 'number' &&
                                    Math.abs(clip.voicePitchSemitones) >= 0.1)) && (
                                  <span className="relative z-10 ml-1 px-1 rounded bg-[#1D4ED8] text-white text-[7.5px] font-bold shrink-0">
                                    {clip.voiceEffectSegments && clip.voiceEffectSegments.length > 0
                                      ? `${clip.voiceEffectSegments.length}p`
                                      : getVoiceEffectPreset(clip.voiceEffectId).shortLabel}
                                  </span>
                                )}
                                <span className="relative z-10 ml-auto pl-1 text-[8px] font-mono tabular-nums opacity-75 shrink-0 hidden sm:inline">
                                  {clip.durationSec.toFixed(1)}s
                                </span>
                              </div>

                              {/* Right Resize Handle (change length) */}
                              <div
                                data-testid={`studio-clip-resize-right-${clip.id}`}
                                onPointerDown={(ev) =>
                                  startClipDrag(ev, 'resize_right', track.id, clip)
                                }
                                title="Modifier la longueur"
                                className="w-1.5 h-full shrink-0 cursor-ew-resize bg-black/10 hover:bg-[#1D4ED8]/70"
                              />
                            </div>
                          );
                        })
                      )}
                    </div>
                  );
                })}

                {/* Universal Mixed-Media Tracks Lanes */}
                {customUniversalTracks.map((track) => {
                  const layoutInfo = universalTrackLayouts.get(track.id);
                  const lanes = layoutInfo?.lanes || [];
                  const rowHeightPx = layoutInfo?.rowHeightPx || 38;
                  const isTarget = activeTargetTrackId === track.id;
                  const isDragOver = dragOverTrackId === track.id;
                  const isPoolHover = poolDragHover?.trackId === track.id;

                  return (
                    <div
                      key={track.id}
                      data-testid={`studio-universal-track-lane-${track.id}`}
                      data-universal-track-id={track.id}
                      {...makePoolDropHandlers(track.id, 'universal')}
                      onClick={() => onSelectTargetTrack?.(track.id)}
                      style={{ height: `${rowHeightPx}px` }}
                      className={`relative border-b border-[#252830] transition-colors ${
                        isPoolHover
                          ? poolDragHover?.allowed
                            ? 'bg-[#2a2220] ring-2 ring-inset ring-[#c8a45d]'
                            : 'bg-[#2b2416] ring-2 ring-inset ring-[#f59e0b]'
                          : isDragOver
                          ? 'bg-[#2a2220] ring-2 ring-inset ring-[#c8a45d]'
                          : isTarget
                          ? 'bg-[#1b1e25]'
                          : 'bg-[#141518]'
                      } ${track.hidden ? 'opacity-55' : ''}`}
                    >
                      {lanes.length === 0 ? (
                        <div
                          onClick={(ev) => ev.stopPropagation()}
                          className="absolute inset-y-1 left-2 flex items-center gap-1 overflow-x-auto no-scrollbar max-w-[96%]"
                        >
                          {universalElementKindOptions
                            .filter(({ kind }) => canAddKindToTrack(track, kind))
                            .map(({ kind, label, Icon }) => (
                            <button
                              key={kind}
                              type="button"
                              onClick={() => onAddElementToTrackRequest?.(track.id, kind)}
                              className="h-6 px-1.5 rounded bg-[#23262f] hover:bg-[#2f3441] border border-[#323642] text-[9px] text-[#c8cdd8] inline-flex items-center gap-1 cursor-pointer shrink-0"
                            >
                              <Icon className="w-2.5 h-2.5 text-[#8c93a3]" />
                              <span>{label}</span>
                            </button>
                          ))}
                          {hasClipboard && onPasteUniversalElement && (
                            <button
                              type="button"
                              onClick={() => onPasteUniversalElement(track.id, simTimeSec)}
                              className="h-6 px-1.5 rounded bg-[#223247] hover:bg-[#2b405a] border border-[#4f8fd0]/60 text-[9px] text-[#dbeafe] inline-flex items-center gap-1 cursor-pointer shrink-0"
                            >
                              <ClipboardPaste className="w-2.5 h-2.5" />
                              <span>Coller</span>
                            </button>
                          )}
                        </div>
                      ) : (
                        lanes.map(({ element, laneIndex }) =>
                          renderUniversalElementClip(track, element, laneIndex)
                        )
                      )}
                      {renderVisualCutTransitionButtons(track.id, track.elements || [], 10)}
                      {renderPoolDropIndicator(track.id)}
                    </div>
                  );
                })}

                {/* Smart Auto-Detect Empty Drop Zone below tracks (or sole area on a blank new project) */}
                <div
                  data-testid="studio-timeline-smart-dropzone"
                  className={`relative flex items-center justify-center px-3 text-[10px] transition-colors ${
                    isBlankProject ? 'min-h-[84px]' : 'min-h-[38px]'
                  } ${
                    smartDropActive && !poolDragHover
                      ? 'bg-[#2a2220] text-[#ffd4cd] border-t border-dashed border-[#c8a45d]'
                      : isBlankProject
                      ? 'text-[#7c8494]'
                      : 'text-[#636b7a]'
                  }`}
                >
                  {smartDropActive && !poolDragHover ? (
                    <span className="px-2 py-0.5 rounded bg-[#c8a45d] text-white font-semibold shadow text-[9.5px]">
                      {smartDropActive.hint}
                    </span>
                  ) : isBlankProject ? (
                    <span className="pointer-events-none text-center">
                      Aucune piste · Glissez une image, une vidéo ou un audio depuis le banc Importer
                    </span>
                  ) : null}
                </div>

                {/* Red DaVinci Playhead */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 z-20 w-[1.5px] bg-[#c8a45d] dv-gpu"
                  style={{ left: `${playheadPct}%` }}
                >
                  <span className="absolute top-0 -left-[4.5px] w-[10px] h-[8px] bg-[#c8a45d] [clip-path:polygon(0_0,100%_0,50%_100%)]" />
                </div>
              </div>
            </div>
          </div>


          {/* Selected Base Block (Note 1 / V1 / A1 waveform) Inspector Bar */}
          {selectedBaseBlock && hasAnyBaseAudio && !resolvedActiveUniversalInfo && (
            <div
              data-testid="studio-selected-base-inspector"
              className="px-3 py-1.5 border-t border-[#2d3039] bg-[#212329] text-[#dce1ea] flex flex-wrap items-center gap-2 text-[10.5px]"
            >
              <span className="px-1.5 py-0.5 rounded bg-[#3b8f50] text-white font-mono font-bold text-[8.5px]">
                {selectedBaseBlock === 'a1' ? 'AUDIO' : 'BASE'}
              </span>
              <span className="font-semibold text-white">
                {isVoiceNoteMode
                  ? 'Note vocale de base'
                  : isQuizMode
                  ? 'Quiz de base'
                  : 'Contenu principal'}
              </span>
              <span className="text-[9.5px] font-mono tabular-nums text-[#7f8797]">
                {effectiveBaseDur.toFixed(1)}s
              </span>
              <div className="flex items-center gap-1.5 ml-auto">
                {onConvertBaseVoiceToTrack && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedBaseBlock(null);
                      onConvertBaseVoiceToTrack();
                    }}
                    className="h-6 px-2 rounded bg-[#2b2f39] hover:bg-[#373d4a] border border-[#3d4352] text-[9.5px] font-semibold text-[#9be7ad] cursor-pointer"
                  >
                    Déplacer sur une piste Audio libre
                  </button>
                )}
                {onRemoveBaseContent && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedBaseBlock(null);
                      onRemoveBaseContent();
                    }}
                    className="h-6 px-2 rounded bg-[#3f2023] hover:bg-[#7f1d1d] border border-[#ef4444]/40 text-[9.5px] font-semibold text-[#fca5a5] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Supprimer</span>
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Fermer"
                  onClick={() => setSelectedBaseBlock(null)}
                  className="w-6 h-6 rounded bg-[#2b2f39] hover:bg-[#373d4a] border border-[#3d4352] text-[#9ca3af] hover:text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}

          {/* Selected Universal Element (Video / Image / Audio / Voice / SFX / Text) Compact Dark Inspector Bar */}
          {resolvedActiveUniversalInfo && (() => {
            const { track, element, orderedSiblings } = resolvedActiveUniversalInfo;
            const meta = TIMELINE_ELEMENT_KIND_META[element.kind];
            const isBuiltin = isBuiltinTrackId(track.id);
            const isAudioEl = isAudioTimelineElementKind(element.kind);
            const isVisualEl = isVisualTimelineElementKind(element.kind) && element.kind !== 'text';
            const isTextEl = element.kind === 'text';
            const sibIdx = orderedSiblings.findIndex((e) => e.id === element.id);
            const compatibleTracks = universalTracks.filter(
              (t) => t.id !== track.id && canAddKindToTrack(t, element.kind)
            );
            const updateEl = (patch: Partial<TimelineTrackElement>) => {
              onUpdateUniversalElement?.(track.id, element.id, patch);
            };
            const reorderSibling = (dir: -1 | 1) => {
              const targetIdx = sibIdx + dir;
              if (targetIdx < 0 || targetIdx >= orderedSiblings.length) return;
              const neighbor = orderedSiblings[targetIdx];
              const targetCenter =
                dir < 0
                  ? Math.max(0, neighbor.startSec + 0.01)
                  : neighbor.startSec + neighbor.durationSec + 0.01;
              onReorderBuiltinElement?.(track.id, element.id, targetCenter);
            };
            return (
              <div
                data-testid="studio-selected-universal-inspector"
                className="px-3 py-1.5 border-t border-[#2d3039] bg-[#212329] text-[#dce1ea] space-y-1.5 text-[10.5px]"
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="flex items-center gap-1.5 min-w-0 max-w-[180px]">
                    <span
                      className={`px-1.5 py-0.5 rounded ${meta.badgeBgClass} text-white font-mono font-bold text-[8.5px] shrink-0`}
                    >
                      {meta.shortLabel}
                    </span>
                    <span className="font-semibold text-white truncate" title={element.label}>
                      {element.label}
                    </span>
                  </div>

                  {isTextEl && onUpdateUniversalElement && (
                    <input
                      type="text"
                      aria-label="Texte de l'élément"
                      value={element.text || ''}
                      onChange={(ev) => updateEl({ text: ev.target.value, label: ev.target.value || 'Texte' })}
                      placeholder="Votre texte..."
                      className="h-6 px-2 rounded bg-[#14161a] border border-[#353a46] text-[10.5px] text-white min-w-[130px] max-w-[210px] flex-1 outline-none focus:border-[#c8a45d]"
                    />
                  )}

                  {!isBuiltin ? (
                    <>
                      <label className="inline-flex items-center gap-1 text-[#aeb5c3]">
                        <span>Début</span>
                        <input
                          type="number"
                          data-testid="studio-universal-start-input"
                          step={0.1}
                          min={0}
                          value={Number(element.startSec.toFixed(2))}
                          onChange={(ev) => {
                            const val = Number(ev.target.value);
                            if (!Number.isFinite(val)) return;
                            updateEl({ startSec: Number(Math.max(0, val).toFixed(2)) });
                          }}
                          className="w-14 h-6 px-1 rounded bg-[#14161a] border border-[#353a46] text-[10.5px] font-mono tabular-nums text-white outline-none focus:border-[#c8a45d]"
                        />
                        <span className="text-[9px] text-[#7c8494]">s</span>
                      </label>
                      <button
                        type="button"
                        title="Placer le début au curseur de lecture"
                        onClick={() => updateEl({ startSec: Number(Math.max(0, simTimeSec).toFixed(2)) })}
                        className="h-6 px-2 rounded bg-[#2b2f39] hover:bg-[#373d4a] border border-[#3d4352] text-[9.5px] font-semibold text-[#e5e9f2] cursor-pointer"
                      >
                        Caler ici
                      </button>
                    </>
                  ) : (
                    orderedSiblings.length > 1 && onReorderBuiltinElement && (
                      <div className="inline-flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={sibIdx <= 0}
                          title="Déplacer avant"
                          onClick={() => reorderSibling(-1)}
                          className="h-6 w-6 rounded bg-[#2b2f39] hover:bg-[#373d4a] disabled:opacity-35 border border-[#3d4352] text-white text-[11px] font-bold flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          disabled={sibIdx < 0 || sibIdx >= orderedSiblings.length - 1}
                          title="Déplacer après"
                          onClick={() => reorderSibling(1)}
                          className="h-6 w-6 rounded bg-[#2b2f39] hover:bg-[#373d4a] disabled:opacity-35 border border-[#3d4352] text-white text-[11px] font-bold flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                        >
                          →
                        </button>
                      </div>
                    )
                  )}

                  <label className="inline-flex items-center gap-1 text-[#aeb5c3]">
                    <span>Durée</span>
                    <input
                      type="number"
                      data-testid="studio-universal-duration-input"
                      step={0.1}
                      min={0.15}
                      value={Number(element.durationSec.toFixed(2))}
                      onChange={(ev) => {
                        const val = Number(ev.target.value);
                        if (!Number.isFinite(val)) return;
                        updateEl({ durationSec: Number(Math.max(0.15, val).toFixed(2)) });
                      }}
                      className="w-14 h-6 px-1 rounded bg-[#14161a] border border-[#353a46] text-[10.5px] font-mono tabular-nums text-white outline-none focus:border-[#c8a45d]"
                    />
                    <span className="text-[9px] text-[#7c8494]">s</span>
                  </label>

                  <span className="hidden sm:inline text-[9.5px] font-mono tabular-nums text-[#7f8797]">
                    {element.startSec.toFixed(1)}s → {(element.startSec + element.durationSec).toFixed(1)}s
                  </span>

                  {isAudioEl && (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        title={element.muted ? 'Réactiver le son' : 'Couper ce clip'}
                        onClick={() => updateEl({ muted: !element.muted })}
                        className={`w-6 h-6 rounded border flex items-center justify-center cursor-pointer ${
                          element.muted
                            ? 'bg-[#3f2023] border-[#ef4444]/60 text-[#fca5a5]'
                            : 'bg-[#2b2f39] border-[#3d4352] text-[#9be7ad]'
                        }`}
                      >
                        {element.muted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                      </button>
                      <input
                        type="range"
                        aria-label="Volume de l'élément"
                        min={0}
                        max={100}
                        step={1}
                        value={element.muted ? 0 : element.volumePct}
                        onChange={(ev) => {
                          const v = Number(ev.target.value);
                          updateEl({ volumePct: v, muted: v === 0 });
                        }}
                        className="w-16 accent-[#4fd16e] cursor-pointer"
                      />
                      <span className="font-mono text-[9.5px] tabular-nums w-7 text-right text-[#d8dce3]">
                        {element.muted ? '0%' : `${Math.round(element.volumePct)}%`}
                      </span>
                    </div>
                  )}

                  {isVisualEl && (
                    <label className="inline-flex items-center gap-1 text-[#aeb5c3]">
                      <span>Taille</span>
                      <input
                        type="range"
                        aria-label="Taille de l'élément"
                        min={10}
                        max={100}
                        step={1}
                        value={element.widthPct}
                        onChange={(ev) => updateEl({ widthPct: Number(ev.target.value) })}
                        className="w-14 accent-[#c8a45d] cursor-pointer"
                      />
                      <span className="font-mono text-[9.5px] tabular-nums w-7 text-right text-[#d8dce3]">
                        {Math.round(element.widthPct)}%
                      </span>
                    </label>
                  )}

                  {compatibleTracks.length > 0 && onMoveUniversalElementToTrack && (
                    <select
                      aria-label="Déplacer vers une autre piste"
                      value={track.id}
                      onChange={(ev) => {
                        const destId = ev.target.value;
                        if (destId === track.id) return;
                        onMoveUniversalElementToTrack(track.id, destId, element.id, element.startSec);
                        onSelectUniversalElement?.({ trackId: destId, elementId: element.id });
                        onSelectTargetTrack?.(destId);
                      }}
                      className="h-6 px-1.5 rounded bg-[#14161a] border border-[#353a46] text-[9.5px] text-[#d8dce3] cursor-pointer max-w-[118px]"
                    >
                      <option value={track.id}>{track.name}</option>
                      {compatibleTracks.map((ct) => (
                        <option key={ct.id} value={ct.id}>
                          → {ct.name}
                        </option>
                      ))}
                    </select>
                  )}

                  <div className="flex items-center gap-1 ml-auto">
                    {onSplitUniversalElement &&
                      simTimeSec > element.startSec + 0.15 &&
                      simTimeSec < element.startSec + element.durationSec - 0.15 && (
                        <button
                          type="button"
                          title="Scinder au curseur (S)"
                          onClick={() => onSplitUniversalElement(track.id, element.id, simTimeSec)}
                          className="h-6 px-2 rounded bg-[#2b2f39] hover:bg-[#373d4a] border border-[#3d4352] text-[9.5px] font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Scissors className="w-3 h-3 text-[#c8a45d]" />
                          <span>Scinder</span>
                        </button>
                      )}
                    {onDuplicateUniversalElement && (
                      <button
                        type="button"
                        title="Dupliquer"
                        onClick={() => onDuplicateUniversalElement(track.id, element.id)}
                        className="w-6 h-6 rounded bg-[#2b2f39] hover:bg-[#373d4a] border border-[#3d4352] text-[#d8dce3] flex items-center justify-center cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    )}
                    {onRemoveUniversalElement && (
                      <button
                        type="button"
                        data-testid="studio-universal-delete-btn"
                        title="Supprimer (Suppr)"
                        onClick={() => onRemoveUniversalElement(track.id, element.id)}
                        className="w-6 h-6 rounded bg-[#3f2023] hover:bg-[#7f1d1d] border border-[#ef4444]/40 text-[#fca5a5] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                    {(isVisualEl || isTextEl) && (
                      <button
                        type="button"
                        aria-expanded={showAdvancedInspector}
                        onClick={() => setShowAdvancedInspector((v) => !v)}
                        className={`h-6 px-2 rounded border text-[9.5px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                          showAdvancedInspector
                            ? 'bg-[#c8a45d] border-[#c8a45d] text-white'
                            : 'bg-[#2b2f39] hover:bg-[#373d4a] border-[#3d4352] text-[#d8dce3]'
                        }`}
                      >
                        <SlidersHorizontal className="w-3 h-3" />
                        <span>{showAdvancedInspector ? 'Moins' : '+ Réglages'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label="Fermer les réglages de l'élément"
                      onClick={() => onSelectUniversalElement?.(null)}
                      className="w-6 h-6 rounded bg-[#2b2f39] hover:bg-[#373d4a] border border-[#3d4352] text-[#9ca3af] hover:text-white flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {showAdvancedInspector && (isVisualEl || isTextEl) && (
                  <div className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-[#2f333e]">
                    {isVisualEl && (
                      <>
                        <label className="inline-flex items-center gap-1 text-[#aeb5c3]">
                          <span>X</span>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            step={1}
                            value={element.xPct}
                            onChange={(ev) => updateEl({ xPct: Number(ev.target.value) })}
                            className="w-14 accent-[#c8a45d] cursor-pointer"
                          />
                          <span className="font-mono text-[9px] w-7 text-right tabular-nums text-[#d8dce3]">
                            {Math.round(element.xPct)}%
                          </span>
                        </label>
                        <label className="inline-flex items-center gap-1 text-[#aeb5c3]">
                          <span>Y</span>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            step={1}
                            value={element.yPct}
                            onChange={(ev) => updateEl({ yPct: Number(ev.target.value) })}
                            className="w-14 accent-[#c8a45d] cursor-pointer"
                          />
                          <span className="font-mono text-[9px] w-7 text-right tabular-nums text-[#d8dce3]">
                            {Math.round(element.yPct)}%
                          </span>
                        </label>
                        <label className="inline-flex items-center gap-1 text-[#aeb5c3]">
                          <span>Opacité</span>
                          <input
                            type="range"
                            min={10}
                            max={100}
                            step={5}
                            value={element.opacityPct}
                            onChange={(ev) => updateEl({ opacityPct: Number(ev.target.value) })}
                            className="w-14 accent-[#c8a45d] cursor-pointer"
                          />
                          <span className="font-mono text-[9px] w-8 text-right tabular-nums text-[#d8dce3]">
                            {Math.round(element.opacityPct)}%
                          </span>
                        </label>
                        <select
                          aria-label="Mode d'ajustement"
                          value={element.fitMode}
                          onChange={(ev) =>
                            updateEl({ fitMode: ev.target.value as StudioImageOverlayFitMode })
                          }
                          className="h-6 px-1.5 rounded bg-[#14161a] border border-[#353a46] text-[9.5px] text-[#d8dce3] cursor-pointer"
                        >
                          <option value="cover">Remplir cadre</option>
                          <option value="contain">Image entière</option>
                        </select>
                      </>
                    )}
                    {isTextEl && (
                      <>
                        <label className="inline-flex items-center gap-1 text-[#aeb5c3]">
                          <span>Taille</span>
                          <input
                            type="range"
                            min={18}
                            max={96}
                            step={2}
                            value={element.fontSizePx || 44}
                            onChange={(ev) => updateEl({ fontSizePx: Number(ev.target.value) })}
                            className="w-14 accent-[#c8a45d] cursor-pointer"
                          />
                          <span className="font-mono text-[9px] w-7 text-right tabular-nums text-[#d8dce3]">
                            {element.fontSizePx || 44}
                          </span>
                        </label>
                        <label className="inline-flex items-center gap-1 text-[#aeb5c3]">
                          <span>Y</span>
                          <input
                            type="range"
                            min={5}
                            max={95}
                            step={1}
                            value={element.yPct}
                            onChange={(ev) => updateEl({ yPct: Number(ev.target.value) })}
                            className="w-14 accent-[#c8a45d] cursor-pointer"
                          />
                        </label>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Selected Audio Clip Compact Editor Bar */}
          {activeClipInfo && (
            <div
              data-testid="studio-selected-clip-inspector"
              className="px-3 py-1.5 border-t border-[#D4D1C8] bg-[#EFECE5] space-y-1.5 text-[10.5px]"
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <div className="flex items-center gap-1.5 min-w-0 max-w-[150px]">
                  <span className="px-1.5 py-0.5 rounded bg-[#DBEAFE] text-[#1D4ED8] font-mono font-bold text-[9.5px] shrink-0">
                    A{activeClipInfo.trackIndex + 2}
                  </span>
                  <span className="font-bold text-[#1F2421] truncate">
                    {activeClipInfo.clip.label}
                  </span>
                </div>

                {/* Start Time */}
                <label className="inline-flex items-center gap-1 font-semibold text-[#4F5551]">
                  <span>Début</span>
                  <input
                    type="number"
                    data-testid="studio-clip-start-input"
                    step={0.1}
                    min={0}
                    max={Math.max(0, Number((totalDur - 0.15).toFixed(2)))}
                    value={Number(activeClipInfo.clip.startSec.toFixed(2))}
                    onChange={(ev) => {
                      const val = Number(ev.target.value);
                      if (!Number.isFinite(val)) return;
                      const maxStart = Math.max(0, totalDur - 0.15);
                      const nextStart = Math.max(0, Math.min(maxStart, val));
                      const nextDur = Math.min(
                        activeClipInfo.clip.durationSec,
                        Math.max(0.15, totalDur - nextStart)
                      );
                      onUpdateAudioClip(activeClipInfo.track.id, activeClipInfo.clip.id, {
                        startSec: Number(nextStart.toFixed(2)),
                        durationSec: Number(nextDur.toFixed(2)),
                      });
                    }}
                    className="w-14 h-6 px-1 rounded-md studio-input-inset text-[10.5px] font-mono tabular-nums text-[#1F2421]"
                  />
                  <span className="text-[9.5px] text-[#6D736E]">s</span>
                </label>

                <button
                  type="button"
                  data-testid="studio-clip-snap-playhead-btn"
                  title="Positionner le début exactement sur le curseur de lecture"
                  onClick={() => {
                    const maxStart = Math.max(0, totalDur - 0.15);
                    const nextStart = Math.max(0, Math.min(maxStart, simTimeSec));
                    const nextDur = Math.min(
                      activeClipInfo.clip.durationSec,
                      Math.max(0.15, totalDur - nextStart)
                    );
                    onUpdateAudioClip(activeClipInfo.track.id, activeClipInfo.clip.id, {
                      startSec: Number(nextStart.toFixed(2)),
                      durationSec: Number(nextDur.toFixed(2)),
                    });
                  }}
                  className="h-6 px-2 rounded-md studio-pill-raised text-[9.5px] font-bold text-[#1D4ED8] cursor-pointer"
                >
                  Caler ici
                </button>

                {/* Clip Duration / Length */}
                <label className="inline-flex items-center gap-1 font-semibold text-[#4F5551]">
                  <span>Durée</span>
                  <input
                    type="number"
                    data-testid="studio-clip-duration-input"
                    step={0.1}
                    min={0.15}
                    max={Math.max(
                      0.15,
                      Number((totalDur - activeClipInfo.clip.startSec).toFixed(2))
                    )}
                    value={Number(activeClipInfo.clip.durationSec.toFixed(2))}
                    onChange={(ev) => {
                      const val = Number(ev.target.value);
                      if (!Number.isFinite(val)) return;
                      const maxDur = Math.max(0.15, totalDur - activeClipInfo.clip.startSec);
                      const nextDur = Math.max(0.15, Math.min(maxDur, val));
                      onUpdateAudioClip(activeClipInfo.track.id, activeClipInfo.clip.id, {
                        durationSec: Number(nextDur.toFixed(2)),
                      });
                    }}
                    className="w-14 h-6 px-1 rounded-md studio-input-inset text-[10.5px] font-mono tabular-nums text-[#1F2421]"
                  />
                  <span className="text-[9.5px] text-[#6D736E]">s</span>
                </label>

                {/* End Time */}
                <label className="inline-flex items-center gap-1 font-semibold text-[#4F5551]">
                  <span>Fin</span>
                  <input
                    type="number"
                    data-testid="studio-clip-end-input"
                    step={0.1}
                    min={Number((activeClipInfo.clip.startSec + 0.15).toFixed(2))}
                    max={Number(totalDur.toFixed(2))}
                    value={Number(
                      (activeClipInfo.clip.startSec + activeClipInfo.clip.durationSec).toFixed(2)
                    )}
                    onChange={(ev) => {
                      const val = Number(ev.target.value);
                      if (!Number.isFinite(val)) return;
                      const clampedEnd = Math.max(
                        activeClipInfo.clip.startSec + 0.15,
                        Math.min(totalDur, val)
                      );
                      const nextDur = clampedEnd - activeClipInfo.clip.startSec;
                      onUpdateAudioClip(activeClipInfo.track.id, activeClipInfo.clip.id, {
                        durationSec: Number(nextDur.toFixed(2)),
                      });
                    }}
                    className="w-14 h-6 px-1 rounded-md studio-input-inset text-[10.5px] font-mono tabular-nums text-[#1F2421]"
                  />
                  <span className="text-[9.5px] text-[#6D736E]">s</span>
                </label>

                {/* Volume */}
                <label className="inline-flex items-center gap-1.5 font-mono font-bold text-[#1F2421]">
                  <span className="text-[9.5px] text-[#565C58] font-sans">Vol</span>
                  <input
                    type="range"
                    aria-label="Volume du clip"
                    min={0}
                    max={100}
                    step={1}
                    value={activeClipInfo.clip.muted ? 0 : activeClipInfo.clip.volumePct}
                    onChange={(ev) => {
                      const v = Number(ev.target.value);
                      onUpdateAudioClip(activeClipInfo.track.id, activeClipInfo.clip.id, {
                        volumePct: v,
                        muted: v === 0,
                      });
                    }}
                    className="w-14 studio-range-mint cursor-pointer"
                  />
                  <span className="tabular-nums w-7 text-right">
                    {activeClipInfo.clip.muted ? '0%' : `${activeClipInfo.clip.volumePct}%`}
                  </span>
                </label>

                <div className="flex items-center gap-1 ml-auto">
                  {onSplitAudioClip &&
                    simTimeSec > activeClipInfo.clip.startSec + 0.15 &&
                    simTimeSec < activeClipInfo.clip.startSec + activeClipInfo.clip.durationSec - 0.15 && (
                      <button
                        type="button"
                        data-testid="studio-clip-split-btn"
                        title="Couper ce clip en 2 au curseur de lecture"
                        onClick={() =>
                          onSplitAudioClip(
                            activeClipInfo.track.id,
                            activeClipInfo.clip.id,
                            simTimeSec
                          )
                        }
                        className="h-6 px-2 rounded-md studio-pill-raised text-[#1D4ED8] text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Scissors className="w-3 h-3" />
                        <span>Scinder</span>
                      </button>
                    )}
                  <button
                    type="button"
                    title="Ajouter un autre audio ou SFX sur cette piste"
                    onClick={() => onOpenAudioLibrary(activeClipInfo.track.id)}
                    className="h-6 px-2 rounded-md bg-[#FFFBEB] border border-[#F59E0B]/40 text-[#92400E] text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>+ Son</span>
                  </button>
                  <button
                    type="button"
                    data-testid="studio-clip-duplicate-btn"
                    title="Dupliquer cet élément sur la piste"
                    onClick={() =>
                      onDuplicateAudioClip(activeClipInfo.track.id, activeClipInfo.clip.id)
                    }
                    className="h-6 px-2 rounded-md studio-pill-raised text-[#1F2421] text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    data-testid="studio-clip-delete-btn"
                    title="Retirer cet élément de la piste"
                    onClick={() =>
                      onRemoveAudioClip(activeClipInfo.track.id, activeClipInfo.clip.id)
                    }
                    className="h-6 px-2 rounded-md bg-[#FEE2E2] text-[#991B1B] text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    data-testid="studio-inspector-more-btn"
                    aria-expanded={showAdvancedInspector}
                    onClick={() => setShowAdvancedInspector((v) => !v)}
                    className={`h-6 px-2 rounded-md text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                      showAdvancedInspector
                        ? 'studio-pill-mint'
                        : 'studio-pill-raised text-[#1D4ED8]'
                    }`}
                  >
                    <SlidersHorizontal className="w-3 h-3" />
                    <span>{showAdvancedInspector ? 'Moins' : '+ Réglages'}</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Fermer l'éditeur de clip"
                    onClick={() => onSelectAudioClip(null)}
                    className="w-6 h-6 rounded-md studio-pill-raised text-[#565C58] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {showAdvancedInspector && (
                <div className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-[#D4D1C8]/80">
                  <label className="inline-flex items-center gap-1 font-semibold text-[#4F5551]">
                    <span>Voix / Ton</span>
                    <select
                      data-testid="studio-clip-voice-effect-select"
                      aria-label="Modèle de modulation du son"
                      value={activeClipInfo.clip.voiceEffectId || 'original'}
                      onChange={(ev) =>
                        onUpdateAudioClip(activeClipInfo.track.id, activeClipInfo.clip.id, {
                          voiceEffectId: ev.target.value as VoiceEffectPresetId,
                          voicePitchSemitones: null,
                        })
                      }
                      className="h-6 px-1.5 rounded-md studio-input-inset text-[10px] font-bold text-[#1D4ED8] cursor-pointer max-w-[148px]"
                    >
                      {VOICE_EFFECT_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                        <optgroup key={cat.id} label={cat.groupLabel}>
                          {VOICE_EFFECT_PRESETS.filter((p) => p.category === cat.id).map(
                            (preset) => (
                              <option key={preset.id} value={preset.id}>
                                {preset.label}
                                {preset.defaultPitchSemitones !== 0
                                  ? ` (${preset.defaultPitchSemitones > 0 ? '+' : ''}${preset.defaultPitchSemitones} st)`
                                  : ''}
                              </option>
                            )
                          )}
                        </optgroup>
                      ))}
                    </select>
                  </label>

                  <label className="inline-flex items-center gap-1 font-mono font-bold text-[#1D4ED8]">
                    <span className="text-[9.5px] text-[#565C58] font-sans">Ton</span>
                    <input
                      type="range"
                      aria-label="Hauteur tonale du clip"
                      min={-10}
                      max={10}
                      step={0.5}
                      value={resolveEffectiveVoicePitchSemitones(
                        activeClipInfo.clip.voiceEffectId,
                        activeClipInfo.clip.voicePitchSemitones
                      )}
                      onChange={(ev) =>
                        onUpdateAudioClip(activeClipInfo.track.id, activeClipInfo.clip.id, {
                          voicePitchSemitones: clampVoicePitchSemitones(Number(ev.target.value)),
                        })
                      }
                      className="w-16 studio-range-mint cursor-pointer"
                    />
                    <span className="tabular-nums text-[9.5px] w-8">
                      {resolveEffectiveVoicePitchSemitones(
                        activeClipInfo.clip.voiceEffectId,
                        activeClipInfo.clip.voicePitchSemitones
                      )}
                      st
                    </span>
                  </label>

                  <button
                    type="button"
                    aria-pressed={activeClipInfo.clip.loop}
                    title="Répéter le son en boucle sur toute la longueur choisie"
                    onClick={() =>
                      onUpdateAudioClip(activeClipInfo.track.id, activeClipInfo.clip.id, {
                        loop: !activeClipInfo.clip.loop,
                      })
                    }
                    className={`h-6 px-2 rounded-md text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                      activeClipInfo.clip.loop
                        ? 'studio-pill-mint'
                        : 'studio-pill-raised text-[#4F5551]'
                    }`}
                  >
                    <Repeat className="w-3 h-3" />
                    <span>Boucle</span>
                  </button>

                  <button
                    type="button"
                    data-testid="studio-clip-add-fx-period-btn"
                    title="Rendre ce son grave ou modulé uniquement entre deux instants précis"
                    onClick={() => {
                      const clip = activeClipInfo.clip;
                      const existing = clip.voiceEffectSegments || [];
                      const clipEnd = clip.startSec + clip.durationSec;
                      const s = Number(
                        Math.max(
                          clip.startSec,
                          Math.min(clipEnd - 0.3, simTimeSec >= clip.startSec && simTimeSec < clipEnd - 0.3 ? simTimeSec : clip.startSec)
                        ).toFixed(2)
                      );
                      const e = Number(Math.min(clipEnd, s + Math.min(4, Math.max(0.5, clip.durationSec / 2))).toFixed(2));
                      const nextSeg: VoiceEffectSegment = {
                        id: createVoiceEffectSegmentId(),
                        startSec: s,
                        endSec: e,
                        voiceEffectId:
                          clip.voiceEffectId && clip.voiceEffectId !== 'original'
                            ? clip.voiceEffectId
                            : 'gentle_grave_2',
                        voicePitchSemitones: null,
                      };
                      onUpdateAudioClip(activeClipInfo.track.id, clip.id, {
                        voiceEffectSegments: normalizeVoiceEffectSegments([...existing, nextSeg]),
                      });
                    }}
                    className="h-6 px-2 rounded-md studio-pill-raised text-[#1D4ED8] text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3 h-3" />
                    <span>+ Période grave</span>
                  </button>
                </div>
              )}

              {/* Timed Modulation Periods for this Audio Clip */}
              {(activeClipInfo.clip.voiceEffectSegments || []).length > 0 && (
                <div
                  data-testid="studio-clip-fx-segments-list"
                  className="pt-1.5 border-t border-[#D4D1C8]/80 flex flex-wrap gap-1.5"
                >
                  {(activeClipInfo.clip.voiceEffectSegments || []).map((seg, idx) => {
                    const clipStart = activeClipInfo.clip.startSec;
                    const clipEnd = clipStart + activeClipInfo.clip.durationSec;
                    const updateSeg = (patch: Partial<VoiceEffectSegment>) => {
                      const next = (activeClipInfo.clip.voiceEffectSegments || []).map((it) =>
                        it.id === seg.id ? { ...it, ...patch } : it
                      );
                      onUpdateAudioClip(activeClipInfo.track.id, activeClipInfo.clip.id, {
                        voiceEffectSegments: normalizeVoiceEffectSegments(next),
                      });
                    };
                    return (
                      <div
                        key={seg.id}
                        className="rounded-lg bg-white/85 ring-1 ring-[#C6C3BA] px-2 py-1 flex flex-wrap items-center gap-1.5 text-[10px]"
                      >
                        <span className="font-mono font-bold text-[#1D4ED8]">
                          Période #{idx + 1}
                        </span>
                        <input
                          type="number"
                          step={0.1}
                          min={Number(clipStart.toFixed(2))}
                          max={Number(Math.max(clipStart, seg.endSec - 0.1).toFixed(2))}
                          value={Number(seg.startSec.toFixed(2))}
                          aria-label={`Début période ${idx + 1}`}
                          onChange={(ev) => {
                            const v = Number(ev.target.value);
                            if (Number.isFinite(v)) updateSeg({ startSec: Math.max(0, v) });
                          }}
                          className="w-14 h-5 px-1 rounded studio-input-inset font-mono text-center tabular-nums"
                        />
                        <span>→</span>
                        <input
                          type="number"
                          step={0.1}
                          min={Number((seg.startSec + 0.1).toFixed(2))}
                          max={Number(clipEnd.toFixed(2))}
                          value={Number(seg.endSec.toFixed(2))}
                          aria-label={`Fin période ${idx + 1}`}
                          onChange={(ev) => {
                            const v = Number(ev.target.value);
                            if (Number.isFinite(v)) updateSeg({ endSec: Math.max(seg.startSec + 0.1, v) });
                          }}
                          className="w-14 h-5 px-1 rounded studio-input-inset font-mono text-center tabular-nums"
                        />
                        <span className="text-[#565C58]">s</span>
                        <select
                          value={seg.voiceEffectId}
                          aria-label={`Modèle période ${idx + 1}`}
                          onChange={(ev) =>
                            updateSeg({
                              voiceEffectId: ev.target.value as VoiceEffectPresetId,
                              voicePitchSemitones: null,
                            })
                          }
                          className="h-5 px-1 rounded bg-white ring-1 ring-[#C6C3BA] text-[10px] font-bold text-[#1D4ED8] cursor-pointer max-w-[130px]"
                        >
                          {VOICE_EFFECT_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                            <optgroup key={cat.id} label={cat.groupLabel}>
                              {VOICE_EFFECT_PRESETS.filter((p) => p.category === cat.id).map(
                                (preset) => (
                                  <option key={preset.id} value={preset.id}>
                                    {preset.label}
                                  </option>
                                )
                              )}
                            </optgroup>
                          ))}
                        </select>
                        <button
                          type="button"
                          aria-label={`Retirer période ${idx + 1}`}
                          onClick={() =>
                            onUpdateAudioClip(activeClipInfo.track.id, activeClipInfo.clip.id, {
                              voiceEffectSegments: (
                                activeClipInfo.clip.voiceEffectSegments || []
                              ).filter((it) => it.id !== seg.id),
                            })
                          }
                          className="w-5 h-5 rounded hover:bg-[#FEE2E2] text-[#991B1B] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Selected Timed Text Overlay Compact Editor Bar */}
          {activeTextOverlay && onUpdateTextOverlay && (
            <div
              data-testid="studio-selected-text-inspector"
              className="px-3 py-1.5 border-t border-[#D4D1C8] bg-[#EFF6FF]/90 space-y-1.5 text-[10.5px]"
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="px-1.5 py-0.5 rounded bg-[#DBEAFE] text-[#1D4ED8] font-bold text-[9.5px] inline-flex items-center gap-1 shrink-0">
                  <Type className="w-3 h-3" />
                  <span>Texte</span>
                </span>

                <input
                  type="text"
                  data-testid="studio-text-content-input"
                  value={activeTextOverlay.text}
                  onChange={(ev) =>
                    onUpdateTextOverlay(activeTextOverlay.id, { text: ev.target.value })
                  }
                  placeholder="Écrire ou coller le texte..."
                  className="h-6 px-2 rounded-md studio-input-inset text-[10.5px] text-[#1F2421] min-w-[140px] max-w-[240px] flex-1"
                />

                <button
                  type="button"
                  title="Coller du texte depuis le presse-papiers"
                  onClick={async () => {
                    try {
                      const pasted = await navigator.clipboard?.readText?.();
                      if (pasted && pasted.trim()) {
                        onUpdateTextOverlay(activeTextOverlay.id, { text: pasted.trim() });
                      }
                    } catch {}
                  }}
                  className="h-6 px-2 rounded-md studio-pill-raised text-[9.5px] font-bold text-[#1D4ED8] inline-flex items-center gap-1 cursor-pointer"
                >
                  <ClipboardPaste className="w-3 h-3" />
                  <span className="hidden sm:inline">Coller</span>
                </button>

                <label className="inline-flex items-center gap-1 font-semibold text-[#4F5551]">
                  <span>Début</span>
                  <input
                    type="number"
                    data-testid="studio-text-start-input"
                    step={0.1}
                    min={0}
                    max={Math.max(0, Number((totalDur - 0.2).toFixed(2)))}
                    value={Number(activeTextOverlay.startSec.toFixed(2))}
                    onChange={(ev) => {
                      const val = Number(ev.target.value);
                      if (!Number.isFinite(val)) return;
                      const maxStart = Math.max(0, totalDur - 0.2);
                      const nextStart = Math.max(0, Math.min(maxStart, val));
                      const nextDur = Math.min(
                        activeTextOverlay.durationSec,
                        Math.max(0.2, totalDur - nextStart)
                      );
                      onUpdateTextOverlay(activeTextOverlay.id, {
                        startSec: Number(nextStart.toFixed(2)),
                        durationSec: Number(nextDur.toFixed(2)),
                      });
                    }}
                    className="w-14 h-6 px-1 rounded-md studio-input-inset text-[10.5px] font-mono tabular-nums text-[#1F2421]"
                  />
                  <span className="text-[9.5px] text-[#6D736E]">s</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    const maxStart = Math.max(0, totalDur - 0.2);
                    const nextStart = Math.max(0, Math.min(maxStart, simTimeSec));
                    const nextDur = Math.min(
                      activeTextOverlay.durationSec,
                      Math.max(0.2, totalDur - nextStart)
                    );
                    onUpdateTextOverlay(activeTextOverlay.id, {
                      startSec: Number(nextStart.toFixed(2)),
                      durationSec: Number(nextDur.toFixed(2)),
                    });
                  }}
                  className="h-6 px-2 rounded-md studio-pill-raised text-[9.5px] font-bold text-[#1D4ED8] cursor-pointer"
                >
                  Caler ici
                </button>

                <label className="inline-flex items-center gap-1 font-semibold text-[#4F5551]">
                  <span>Durée</span>
                  <input
                    type="number"
                    data-testid="studio-text-duration-input"
                    step={0.1}
                    min={0.2}
                    max={Math.max(0.2, Number((totalDur - activeTextOverlay.startSec).toFixed(2)))}
                    value={Number(activeTextOverlay.durationSec.toFixed(2))}
                    onChange={(ev) => {
                      const val = Number(ev.target.value);
                      if (!Number.isFinite(val)) return;
                      const maxDur = Math.max(0.2, totalDur - activeTextOverlay.startSec);
                      onUpdateTextOverlay(activeTextOverlay.id, {
                        durationSec: Number(Math.max(0.2, Math.min(maxDur, val)).toFixed(2)),
                      });
                    }}
                    className="w-14 h-6 px-1 rounded-md studio-input-inset text-[10.5px] font-mono tabular-nums text-[#1F2421]"
                  />
                  <span className="text-[9.5px] text-[#6D736E]">s</span>
                </label>

                <div className="flex items-center gap-1 ml-auto">
                  {onSplitTextOverlay &&
                    simTimeSec > activeTextOverlay.startSec + 0.2 &&
                    simTimeSec < activeTextOverlay.startSec + activeTextOverlay.durationSec - 0.2 && (
                      <button
                        type="button"
                        onClick={() => onSplitTextOverlay(activeTextOverlay.id, simTimeSec)}
                        className="h-6 px-2 rounded-md studio-pill-raised text-[#1D4ED8] text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Scissors className="w-3 h-3" />
                        <span>Scinder</span>
                      </button>
                    )}
                  {onDuplicateTextOverlay && (
                    <button
                      type="button"
                      onClick={() => onDuplicateTextOverlay(activeTextOverlay.id)}
                      className="h-6 px-2 rounded-md studio-pill-raised text-[#1F2421] text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  )}
                  {onRemoveTextOverlay && (
                    <button
                      type="button"
                      data-testid="studio-text-delete-btn"
                      onClick={() => onRemoveTextOverlay(activeTextOverlay.id)}
                      className="h-6 px-2 rounded-md bg-[#FEE2E2] text-[#991B1B] text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    type="button"
                    aria-expanded={showAdvancedInspector}
                    onClick={() => setShowAdvancedInspector((v) => !v)}
                    className={`h-6 px-2 rounded-md text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                      showAdvancedInspector
                        ? 'studio-pill-mint'
                        : 'studio-pill-raised text-[#1D4ED8]'
                    }`}
                  >
                    <SlidersHorizontal className="w-3 h-3" />
                    <span>{showAdvancedInspector ? 'Moins' : '+ Réglages'}</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Fermer l'éditeur de texte"
                    onClick={() => onSelectTextOverlay?.(null)}
                    className="w-6 h-6 rounded-md studio-pill-raised text-[#565C58] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {showAdvancedInspector && (
                <div className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-[#BFDBFE]/60">
                  <label className="inline-flex items-center gap-1 font-mono font-bold text-[#1E3A8A]">
                    <span className="font-sans text-[#4F5551] text-[9.5px]">Taille</span>
                    <input
                      type="range"
                      min={18}
                      max={96}
                      step={1}
                      value={activeTextOverlay.fontSizePx}
                      onChange={(ev) =>
                        onUpdateTextOverlay(activeTextOverlay.id, {
                          fontSizePx: Number(ev.target.value),
                        })
                      }
                      className="w-16 studio-range-mint cursor-pointer"
                    />
                    <span className="w-7 text-right tabular-nums">{Math.round(activeTextOverlay.fontSizePx)}</span>
                  </label>

                  <label className="inline-flex items-center gap-1 font-semibold text-[#4F5551]">
                    <span>Couleur</span>
                    <input
                      type="color"
                      value={activeTextOverlay.color}
                      onChange={(ev) =>
                        onUpdateTextOverlay(activeTextOverlay.id, { color: ev.target.value })
                      }
                      className="w-6 h-5 rounded border border-[#C6C3BA] cursor-pointer p-0 bg-transparent"
                    />
                  </label>

                  <select
                    aria-label="Style du fond du texte"
                    value={activeTextOverlay.bgStyle}
                    onChange={(ev) =>
                      onUpdateTextOverlay(activeTextOverlay.id, {
                        bgStyle: ev.target.value as TextOverlayBgStyleId,
                      })
                    }
                    className="h-6 px-1.5 rounded-md bg-white ring-1 ring-[#C6C3BA] text-[10px] font-bold text-[#1D4ED8] cursor-pointer"
                  >
                    <option value="dark_pill">Fond sombre</option>
                    <option value="light_pill">Fond clair</option>
                    <option value="accent_pill">Fond bleu</option>
                    <option value="none">Sans fond</option>
                  </select>

                  <select
                    aria-label="Alignement du texte"
                    value={activeTextOverlay.align}
                    onChange={(ev) =>
                      onUpdateTextOverlay(activeTextOverlay.id, {
                        align: ev.target.value as TextOverlayAlignId,
                      })
                    }
                    className="h-6 px-1.5 rounded-md bg-white ring-1 ring-[#C6C3BA] text-[10px] font-bold text-[#1D4ED8] cursor-pointer"
                  >
                    <option value="center">Centré</option>
                    <option value="left">Gauche</option>
                    <option value="right">Droite</option>
                  </select>

                  <select
                    aria-label="Animation du texte"
                    value={activeTextOverlay.transition}
                    onChange={(ev) =>
                      onUpdateTextOverlay(activeTextOverlay.id, {
                        transition: ev.target.value as TextOverlayTransitionId,
                      })
                    }
                    className="h-6 px-1.5 rounded-md bg-white ring-1 ring-[#C6C3BA] text-[10px] font-bold text-[#1D4ED8] cursor-pointer"
                  >
                    <option value="fade">Fondu</option>
                    <option value="zoom">Zoom doux</option>
                    <option value="slide_up">Glisser haut</option>
                    <option value="none">Direct</option>
                  </select>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateTextOverlay(activeTextOverlay.id, { xPct: 50, yPct: 50 })
                    }
                    className="h-5 px-2 rounded bg-white ring-1 ring-[#BFDBFE] text-[9.5px] font-bold text-[#1D4ED8] hover:bg-[#DBEAFE] cursor-pointer"
                  >
                    Centrer
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Selected Image Overlay Compact Editor Bar */}
          {activeImageOverlay && onUpdateImageOverlay && (
            <div
              data-testid="studio-selected-image-inspector"
              className="px-3 py-1.5 border-t border-[#D4D1C8] bg-[#EFF6FF]/90 space-y-1.5 text-[10.5px]"
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <div className="flex items-center gap-1.5 min-w-0 max-w-[150px]">
                  <img
                    src={activeImageOverlay.url}
                    alt=""
                    className="w-5 h-5 rounded object-cover ring-1 ring-[#93C5FD] shrink-0"
                  />
                  <span className="font-bold text-[#1E3A8A] truncate">
                    {activeImageOverlay.label}
                  </span>
                </div>

                <label className="inline-flex items-center gap-1 font-semibold text-[#4F5551]">
                  <span>Début</span>
                  <input
                    type="number"
                    data-testid="studio-image-start-input"
                    step={0.1}
                    min={0}
                    max={Math.max(0, Number((totalDur - 0.2).toFixed(2)))}
                    value={Number(activeImageOverlay.startSec.toFixed(2))}
                    onChange={(ev) => {
                      const val = Number(ev.target.value);
                      if (!Number.isFinite(val)) return;
                      const maxStart = Math.max(0, totalDur - 0.2);
                      const nextStart = Math.max(0, Math.min(maxStart, val));
                      const nextDur = Math.min(
                        activeImageOverlay.durationSec,
                        Math.max(0.2, totalDur - nextStart)
                      );
                      onUpdateImageOverlay(activeImageOverlay.id, {
                        startSec: Number(nextStart.toFixed(2)),
                        durationSec: Number(nextDur.toFixed(2)),
                      });
                    }}
                    className="w-14 h-6 px-1 rounded-md studio-input-inset text-[10.5px] font-mono tabular-nums text-[#1F2421]"
                  />
                  <span className="text-[9.5px] text-[#6D736E]">s</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    const maxStart = Math.max(0, totalDur - 0.2);
                    const nextStart = Math.max(0, Math.min(maxStart, simTimeSec));
                    const nextDur = Math.min(
                      activeImageOverlay.durationSec,
                      Math.max(0.2, totalDur - nextStart)
                    );
                    onUpdateImageOverlay(activeImageOverlay.id, {
                      startSec: Number(nextStart.toFixed(2)),
                      durationSec: Number(nextDur.toFixed(2)),
                    });
                  }}
                  className="h-6 px-2 rounded-md studio-pill-raised text-[9.5px] font-bold text-[#1D4ED8] cursor-pointer"
                >
                  Caler ici
                </button>

                <label className="inline-flex items-center gap-1 font-semibold text-[#4F5551]">
                  <span>Durée</span>
                  <input
                    type="number"
                    data-testid="studio-image-duration-input"
                    step={0.1}
                    min={0.2}
                    max={Math.max(0.2, Number((totalDur - activeImageOverlay.startSec).toFixed(2)))}
                    value={Number(activeImageOverlay.durationSec.toFixed(2))}
                    onChange={(ev) => {
                      const val = Number(ev.target.value);
                      if (!Number.isFinite(val)) return;
                      const maxDur = Math.max(0.2, totalDur - activeImageOverlay.startSec);
                      onUpdateImageOverlay(activeImageOverlay.id, {
                        durationSec: Number(Math.max(0.2, Math.min(maxDur, val)).toFixed(2)),
                      });
                    }}
                    className="w-14 h-6 px-1 rounded-md studio-input-inset text-[10.5px] font-mono tabular-nums text-[#1F2421]"
                  />
                  <span className="text-[9.5px] text-[#6D736E]">s</span>
                </label>

                <label className="inline-flex items-center gap-1 font-mono font-bold text-[#1E3A8A]">
                  <span className="font-sans text-[#4F5551] text-[9.5px]">Taille</span>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    step={1}
                    value={activeImageOverlay.widthPct}
                    onChange={(ev) =>
                      onUpdateImageOverlay(activeImageOverlay.id, {
                        widthPct: Number(ev.target.value),
                      })
                    }
                    className="w-14 studio-range-mint cursor-pointer"
                  />
                  <span className="w-7 text-right tabular-nums">{Math.round(activeImageOverlay.widthPct)}%</span>
                </label>

                <div className="flex items-center gap-1 ml-auto">
                  {onSplitImageOverlay &&
                    simTimeSec > activeImageOverlay.startSec + 0.2 &&
                    simTimeSec < activeImageOverlay.startSec + activeImageOverlay.durationSec - 0.2 && (
                      <button
                        type="button"
                        onClick={() => onSplitImageOverlay(activeImageOverlay.id, simTimeSec)}
                        className="h-6 px-2 rounded-md studio-pill-raised text-[#1D4ED8] text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Scissors className="w-3 h-3" />
                        <span>Scinder</span>
                      </button>
                    )}
                  {onDuplicateImageOverlay && (
                    <button
                      type="button"
                      onClick={() => onDuplicateImageOverlay(activeImageOverlay.id)}
                      className="h-6 px-2 rounded-md studio-pill-raised text-[#1F2421] text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  )}
                  {onRemoveImageOverlay && (
                    <button
                      type="button"
                      data-testid="studio-image-delete-btn"
                      onClick={() => onRemoveImageOverlay(activeImageOverlay.id)}
                      className="h-6 px-2 rounded-md bg-[#FEE2E2] text-[#991B1B] text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    type="button"
                    aria-expanded={showAdvancedInspector}
                    onClick={() => setShowAdvancedInspector((v) => !v)}
                    className={`h-6 px-2 rounded-md text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                      showAdvancedInspector
                        ? 'studio-pill-mint'
                        : 'studio-pill-raised text-[#1D4ED8]'
                    }`}
                  >
                    <SlidersHorizontal className="w-3 h-3" />
                    <span>{showAdvancedInspector ? 'Moins' : '+ Réglages'}</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Fermer l'éditeur d'image"
                    onClick={() => onSelectImageOverlay?.(null)}
                    className="w-6 h-6 rounded-md studio-pill-raised text-[#565C58] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {showAdvancedInspector && (
                <div className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-[#BFDBFE]/60">
                  <label className="inline-flex items-center gap-1 font-mono font-bold text-[#1E3A8A]">
                    <span className="font-sans text-[#4F5551] text-[9.5px]">X</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={activeImageOverlay.xPct}
                      onChange={(ev) =>
                        onUpdateImageOverlay(activeImageOverlay.id, {
                          xPct: Number(ev.target.value),
                        })
                      }
                      className="w-14 studio-range-mint cursor-pointer"
                    />
                    <span className="w-7 text-right tabular-nums">{Math.round(activeImageOverlay.xPct)}%</span>
                  </label>

                  <label className="inline-flex items-center gap-1 font-mono font-bold text-[#1E3A8A]">
                    <span className="font-sans text-[#4F5551] text-[9.5px]">Y</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={activeImageOverlay.yPct}
                      onChange={(ev) =>
                        onUpdateImageOverlay(activeImageOverlay.id, {
                          yPct: Number(ev.target.value),
                        })
                      }
                      className="w-14 studio-range-mint cursor-pointer"
                    />
                    <span className="w-7 text-right tabular-nums">{Math.round(activeImageOverlay.yPct)}%</span>
                  </label>

                  <label className="inline-flex items-center gap-1 font-mono font-bold text-[#1E3A8A]">
                    <span className="font-sans text-[#4F5551] text-[9.5px]">Opacité</span>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      step={5}
                      value={activeImageOverlay.opacityPct}
                      onChange={(ev) =>
                        onUpdateImageOverlay(activeImageOverlay.id, {
                          opacityPct: Number(ev.target.value),
                        })
                      }
                      className="w-14 studio-range-mint cursor-pointer"
                    />
                    <span className="w-8 text-right tabular-nums">{activeImageOverlay.opacityPct}%</span>
                  </label>

                  <label className="inline-flex items-center gap-1 font-mono font-bold text-[#1E3A8A]">
                    <span className="font-sans text-[#4F5551] text-[9.5px]">Arrondi</span>
                    <input
                      type="range"
                      min={0}
                      max={60}
                      step={2}
                      value={activeImageOverlay.cornerRadiusPx}
                      onChange={(ev) =>
                        onUpdateImageOverlay(activeImageOverlay.id, {
                          cornerRadiusPx: Number(ev.target.value),
                        })
                      }
                      className="w-12 studio-range-mint cursor-pointer"
                    />
                  </label>

                  <select
                    aria-label="Mode d'ajustement de l'image"
                    value={activeImageOverlay.fitMode}
                    onChange={(ev) =>
                      onUpdateImageOverlay(activeImageOverlay.id, {
                        fitMode: ev.target.value as StudioImageOverlayFitMode,
                      })
                    }
                    className="h-6 px-1.5 rounded-md bg-white ring-1 ring-[#C6C3BA] text-[10px] font-bold text-[#1D4ED8] cursor-pointer"
                  >
                    <option value="contain">Image entière</option>
                    <option value="cover">Remplir cadre</option>
                  </select>

                  <select
                    aria-label="Animation de l'image"
                    value={activeImageOverlay.transition}
                    onChange={(ev) =>
                      onUpdateImageOverlay(activeImageOverlay.id, {
                        transition: ev.target.value as StudioImageOverlayTransition,
                      })
                    }
                    className="h-6 px-1.5 rounded-md bg-white ring-1 ring-[#C6C3BA] text-[10px] font-bold text-[#1D4ED8] cursor-pointer"
                  >
                    <option value="fade">Fondu</option>
                    <option value="zoom">Zoom doux</option>
                    <option value="slide_up">Glisser haut</option>
                    <option value="none">Direct</option>
                  </select>

                  <div className="flex items-center gap-1 flex-wrap">
                    {[
                      { label: 'Centre', patch: { xPct: 50, yPct: 50, widthPct: 56, fitMode: 'contain' as const } },
                      { label: 'Haut', patch: { xPct: 50, yPct: 24, widthPct: 48, fitMode: 'contain' as const } },
                      { label: 'Bas', patch: { xPct: 50, yPct: 76, widthPct: 48, fitMode: 'contain' as const } },
                      { label: 'Vignette', patch: { xPct: 78, yPct: 20, widthPct: 28, fitMode: 'cover' as const, cornerRadiusPx: 18 } },
                      { label: 'Plein écran', patch: { xPct: 50, yPct: 50, widthPct: 100, fitMode: 'cover' as const, cornerRadiusPx: 0 } },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => onUpdateImageOverlay(activeImageOverlay.id, preset.patch)}
                        className="h-5 px-1.5 rounded bg-white ring-1 ring-[#BFDBFE] text-[9.5px] font-bold text-[#1D4ED8] hover:bg-[#DBEAFE] cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
      {openAddElementMenuAnchor && (
        <>
          <div
            className="fixed inset-0 z-[10085]"
            onClick={() => setOpenAddElementMenuAnchor(null)}
          />
          <div
            data-testid={`studio-universal-track-add-menu-${openAddElementMenuAnchor.trackId}`}
            style={{
              left: `${openAddElementMenuAnchor.left}px`,
              bottom: `${openAddElementMenuAnchor.bottom}px`,
            }}
            className="fixed z-[10090] w-44 rounded-lg bg-[#202229] border border-[#3a3f4d] shadow-2xl p-1 space-y-0.5"
          >
            {universalElementKindOptions
              .filter(({ kind }) =>
                canAddKindToTrack(
                  universalTracks.find((t) => t.id === openAddElementMenuAnchor.trackId) || null,
                  kind
                )
              )
              .map(({ kind, label, Icon }) => (
              <button
                key={kind}
                type="button"
                data-testid={`studio-universal-add-${kind}-${openAddElementMenuAnchor.trackId}`}
                onClick={() => {
                  const targetId = openAddElementMenuAnchor.trackId;
                  setOpenAddElementMenuAnchor(null);
                  onAddElementToTrackRequest?.(targetId, kind);
                }}
                className="w-full px-2 py-1 rounded hover:bg-[#2f3441] text-left flex items-center gap-2 text-[10.5px] text-[#e5e7eb] cursor-pointer"
              >
                <Icon className="w-3 h-3 text-[#9ca3af] shrink-0" />
                <span>{label}</span>
              </button>
            ))}
            {hasClipboard && onPasteUniversalElement && (
              <button
                type="button"
                onClick={() => {
                  const targetId = openAddElementMenuAnchor.trackId;
                  setOpenAddElementMenuAnchor(null);
                  onPasteUniversalElement(targetId, simTimeSec);
                }}
                className="w-full px-2 py-1 rounded hover:bg-[#283a50] border-t border-[#323642] text-left flex items-center gap-2 text-[10.5px] text-[#93c5fd] cursor-pointer"
              >
                <ClipboardPaste className="w-3 h-3 shrink-0" />
                <span>Coller ici</span>
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
};
