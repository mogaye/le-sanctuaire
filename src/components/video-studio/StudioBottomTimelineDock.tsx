import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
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
  computeTrackKindSummary,
  isAudioTimelineElementKind,
  isVisualTimelineElementKind,
  packElementsIntoSubLanes,
} from '../../utils/studioTimelineTracks';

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
  onDropPoolItemOnTrack?: (
    trackId: string,
    item: StudioDraggedPoolItem,
    startSec: number
  ) => void;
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
  onDropPoolItemOnTrack,
}) => {
  const [timelineCollapsed, setTimelineCollapsed] = useState(false);
  const [timelineZoom, setTimelineZoom] = useState<number>(1);
  const clampZoom = (z: number) => Math.max(0.1, Math.min(16, Number(z.toFixed(2))));
  const [addTrackMenuOpen, setAddTrackMenuOpen] = useState(false);
  const [showAdvancedInspector, setShowAdvancedInspector] = useState(false);
  const [showUniversalAdvanced, setShowUniversalAdvanced] = useState(false);
  const [openAddElementMenuAnchor, setOpenAddElementMenuAnchor] = useState<{
    trackId: string;
    left: number;
    bottom: number;
  } | null>(null);
  const [editingTrackId, setEditingTrackId] = useState<string | null>(null);
  const [editingTrackName, setEditingTrackName] = useState<string>('');
  const [dragOverTrackId, setDragOverTrackId] = useState<string | null>(null);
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
  // Free zoom-out expands displayDur cleanly while filling 100% width; zoom-in widens the scrollable track canvas
  const displayDur = timelineZoom < 1 ? totalDur / timelineZoom : totalDur;
  const trackCanvasWidthPct = timelineZoom >= 1 ? timelineZoom * 100 : 100;
  const playheadPct = Math.max(0, Math.min(100, (simTimeSec / displayDur) * 100));

  const rulerTicks = useMemo(() => {
    const count = Math.max(4, Math.min(24, Math.round(6 * Math.max(1, Math.min(4, timelineZoom)))));
    const list: Array<{ pct: number; label: string }> = [];
    for (let i = 0; i <= count; i++) {
      const ratio = i / count;
      list.push({
        pct: ratio * 100,
        label: formatTimeMMSS(ratio * displayDur),
      });
    }
    return list;
  }, [timelineZoom, displayDur]);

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
      const dx = ev.clientX - drag.startClientX;
      if (Math.abs(dx) > 2) {
        drag.moved = true;
      }
      const deltaSec = (dx / Math.max(120, drag.containerWidthPx)) * displayDur;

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
          setDragOverTrackId(
            hoveredTrackId && hoveredTrackId !== drag.currentTrackId ? hoveredTrackId : null
          );
          if (
            hoveredTrackId &&
            hoveredTrackId !== drag.currentTrackId &&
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
          const maxStart = Math.max(0, totalDur - drag.initialDurationSec);
          const nextStart = Math.max(0, Math.min(maxStart, drag.initialStartSec + deltaSec));
          onUpdateTextOverlay(drag.clipId, {
            startSec: Number(nextStart.toFixed(2)),
          });
        } else if (drag.mode === 'resize_right') {
          const maxDur = Math.max(0.2, totalDur - drag.initialStartSec);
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
          const maxStart = Math.max(0, totalDur - drag.initialDurationSec);
          const nextStart = Math.max(0, Math.min(maxStart, drag.initialStartSec + deltaSec));
          onUpdateImageOverlay(drag.clipId, {
            startSec: Number(nextStart.toFixed(2)),
          });
        } else if (drag.mode === 'resize_right') {
          const maxDur = Math.max(0.2, totalDur - drag.initialStartSec);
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
        const maxStart = Math.max(0, totalDur - drag.initialDurationSec);
        const nextStart = Math.max(0, Math.min(maxStart, drag.initialStartSec + deltaSec));
        onUpdateAudioClip(drag.trackId, drag.clipId, {
          startSec: Number(nextStart.toFixed(2)),
        });
      } else if (drag.mode === 'resize_right') {
        const maxDur = Math.max(0.15, totalDur - drag.initialStartSec);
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
    totalDur,
    displayDur,
    onUpdateAudioClip,
    onUpdateImageOverlay,
    onUpdateTextOverlay,
    onUpdateUniversalElement,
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
    ev.stopPropagation();
    if (track.locked) return;
    const containerW = tracksContainerRef.current?.getBoundingClientRect().width || 600;
    onSelectAudioClip(null);
    onSelectImageOverlay?.(null);
    onSelectTextOverlay?.(null);
    onSelectTargetTrack?.(track.id);
    onSelectUniversalElement?.({ trackId: track.id, elementId: element.id });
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

  const makePoolDropHandlers = (
    trackId: string,
    trackKind: 'v1' | 'a1' | 'extra_audio' | 'universal'
  ) => ({
    onDragOver: (ev: React.DragEvent) => {
      const dragged = getActiveDraggedPoolItem();
      const hasCustomMime = ev.dataTransfer?.types?.includes('application/x-sanctuaire-timeline-item');
      if (!dragged && !hasCustomMime) return;
      const allowed = canDropPoolItemOnTrack(dragged, trackKind);
      ev.preventDefault();
      ev.stopPropagation();
      if (ev.dataTransfer) {
        ev.dataTransfer.dropEffect = allowed ? 'copy' : 'none';
      }
      const dropSec = computeDropSecFromClientX(ev.clientX);
      const hint = allowed
        ? `${formatTimeMMSS(dropSec)}`
        : trackKind === 'v1'
        ? 'Vidéo/Image uniquement'
        : 'Audio uniquement';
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
      if (!item) return;
      ev.preventDefault();
      ev.stopPropagation();
      if (!canDropPoolItemOnTrack(item, trackKind)) return;
      const dropSec = computeDropSecFromClientX(ev.clientX);
      onDropPoolItemOnTrack?.(trackId, item, dropSec);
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
        (tr.elements || []).length === 0 ? 38 : Math.max(38, packed.laneCount * 28 + 8);
      map.set(tr.id, { ...packed, rowHeightPx });
    }
    return map;
  }, [universalTracks]);

  const v1Layout = v1BuiltinTrack ? universalTrackLayouts.get(BUILTIN_TRACK_V1_ID) : undefined;
  const v1RowHeightPx =
    v1BuiltinTrack && v1BuiltinTrack.elements.length > 0
      ? Math.max(36, (v1Layout?.laneCount || 1) * 28 + 8)
      : 36;
  const a1Layout = a1BuiltinTrack ? universalTrackLayouts.get(BUILTIN_TRACK_A1_ID) : undefined;
  const a1RowHeightPx =
    a1BuiltinTrack && a1BuiltinTrack.elements.length > 0
      ? Math.max(32, (a1Layout?.laneCount || 1) * 28 + 8)
      : 32;

  const renderPoolDropIndicator = (trackId: string) => {
    if (!poolDragHover || poolDragHover.trackId !== trackId) return null;
    const leftPct = Math.max(0, Math.min(99.5, (poolDragHover.dropSec / displayDur) * 100));
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 z-30 w-[2px] ${
          poolDragHover.allowed ? 'bg-[#e04f3e]' : 'bg-[#f59e0b]'
        }`}
        style={{ left: `${leftPct}%` }}
      >
        <span
          className={`absolute top-0.5 left-1 px-1 py-0.5 rounded-[2px] text-[8px] font-mono font-bold whitespace-nowrap text-white shadow ${
            poolDragHover.allowed ? 'bg-[#e04f3e]' : 'bg-[#b45309]'
          }`}
        >
          {poolDragHover.hint}
        </span>
      </div>
    );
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
    const meta = TIMELINE_ELEMENT_KIND_META[element.kind];
    const topPx = 4 + laneIndex * 28;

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
        title={`${meta.label} · ${element.label} (${element.startSec.toFixed(1)}s → ${(element.startSec + element.durationSec).toFixed(1)}s) · Glisser pour déplacer ou changer de piste`}
        style={{
          left: `${leftPct}%`,
          width: `${widthPct}%`,
          top: `${topPx}px`,
          height: '24px',
        }}
        className={`group absolute rounded-[3px] border flex items-center overflow-hidden select-none transition-shadow ${
          track.locked ? 'cursor-not-allowed opacity-75' : 'cursor-grab active:cursor-grabbing'
        } ${
          isSelected
            ? `${meta.selectedBgClass} border-[#e04f3e] ring-1 ring-[#e04f3e] z-20 shadow-md`
            : `${meta.bgClass} ${meta.borderClass} z-10 hover:brightness-110`
        } ${element.muted ? 'opacity-45' : ''}`}
      >
        <div
          onPointerDown={(ev) => startUniversalElementDrag(ev, 'resize_left', track, element)}
          title="Ajuster le début"
          className="w-1.5 h-full shrink-0 cursor-ew-resize bg-black/25 hover:bg-[#e04f3e]/80"
        />
        <div className="relative flex-1 min-w-0 h-full flex items-center gap-1 px-1 overflow-hidden">
          <span
            className={`px-1 rounded-[2px] text-[7.5px] font-mono font-bold text-white shrink-0 ${meta.badgeBgClass}`}
          >
            {meta.shortLabel}
          </span>
          <span className={`text-[9px] font-semibold truncate ${meta.textClass}`}>
            {element.kind === 'text' && element.text ? element.text : element.label}
          </span>
          <span className="ml-auto pl-1 text-[8px] font-mono tabular-nums opacity-75 shrink-0 hidden sm:inline text-white/80">
            {element.durationSec.toFixed(1)}s
          </span>
        </div>
        <div
          onPointerDown={(ev) => startUniversalElementDrag(ev, 'resize_right', track, element)}
          title="Modifier la durée"
          className="w-1.5 h-full shrink-0 cursor-ew-resize bg-black/25 hover:bg-[#e04f3e]/80"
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
      className="relative shrink-0 border-t border-[#141518] bg-[#1e1f24] flex flex-col overflow-visible"
    >
      {/* Timeline header: Timeline + + Piste + placement mode + Coller + 1x 2x 4x zoom */}
      <div className="flex items-center justify-between gap-2 px-3 py-1 border-b border-[#16171b] bg-[#24252a] h-[32px]">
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
              <Plus className="w-3 h-3 text-[#e04f3e]" />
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
              className="w-16 sm:w-20 accent-[#e04f3e] cursor-pointer"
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
              onClick={() => setTimelineZoom(1)}
              title="Réinitialiser à 100%"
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
          <div className="flex max-h-[260px] overflow-y-auto overflow-x-auto no-scrollbar bg-[#141518]">
            {/* Track Labels Column */}
            <div className="w-[126px] sm:w-[148px] shrink-0 border-r border-[#0d0e10] bg-[#1e1f24] flex flex-col text-[10px] font-semibold text-[#b8bec9]">
              <div className="h-5 px-2 flex items-center border-b border-[#252830] bg-[#18191d] text-[9px] text-[#7a808d] font-mono shrink-0">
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

              <div
                style={{ height: `${v1RowHeightPx}px` }}
                className="px-2 flex items-center justify-between border-b border-[#252830] shrink-0 bg-[#1e1f24]"
              >
                <span className="truncate text-[#d3e4f5]">V1 Scènes</span>
                <span className="text-[9px] font-mono text-[#8d96a6] tabular-nums">
                  {timeline.segments.length + (v1BuiltinTrack?.elements.length || 0)}
                </span>
              </div>

              <div
                style={{ height: `${a1RowHeightPx}px` }}
                className="px-2 flex items-center justify-between border-b border-[#252830] shrink-0 bg-[#1e1f24]"
              >
                <span className="truncate text-[#9be7ad]">A1 Audio principal</span>
                {a1BuiltinTrack && a1BuiltinTrack.elements.length > 0 && (
                  <span className="text-[9px] font-mono text-[#8d96a6] tabular-nums">
                    {1 + a1BuiltinTrack.elements.length}
                  </span>
                )}
              </div>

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
                        ? 'bg-[#262b36] ring-1 ring-inset ring-[#e04f3e]/65'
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
                            className="w-full h-4 px-1 rounded bg-[#141518] border border-[#e04f3e] text-[9.5px] text-white outline-none"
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
                          title="Ajouter un élément (Vidéo, Image, Musique, Voix, Effet sonore, Texte)"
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
                          className="w-4 h-4 rounded bg-[#2c313d] hover:bg-[#e04f3e] text-[#e5e7eb] flex items-center justify-center cursor-pointer"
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
                className="relative cursor-pointer select-none"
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
                              ? 'bg-[#dcd2ad] text-[#17150f] border-[#e04f3e] ring-1 ring-[#e04f3e] z-10'
                              : 'bg-[#cfc5a1] text-[#1a1812] border-[#b7ad88] hover:border-[#efe6c6]'
                          }`}
                        >
                          <div
                            onPointerDown={(ev) => startTextOverlayDrag(ev, 'resize_left', txt)}
                            title="Ajuster le début"
                            className="w-1.5 h-full shrink-0 cursor-ew-resize bg-black/15 hover:bg-[#e04f3e]"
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
                            className="w-1.5 h-full shrink-0 cursor-ew-resize bg-black/15 hover:bg-[#e04f3e]"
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
                              ? 'bg-[#4f6e27] text-white border-[#e04f3e] ring-1 ring-[#e04f3e] z-10'
                              : 'bg-[#31421d] text-[#d9f2b3] border-[#92c938]/80 hover:border-[#92c938]'
                          }`}
                        >
                          <div
                            onPointerDown={(ev) => startImageOverlayDrag(ev, 'resize_left', ov)}
                            title="Ajuster le début"
                            className="w-1.5 h-full shrink-0 cursor-ew-resize bg-black/20 hover:bg-[#e04f3e]"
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
                            className="w-1.5 h-full shrink-0 cursor-ew-resize bg-black/20 hover:bg-[#e04f3e]"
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
                              ? 'bg-[#8155a3] border-[#e04f3e] text-white z-10'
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

                {/* Track V1: Scenes / Verses + unlimited dropped Videos & Images */}
                <div
                  data-testid="studio-v1-scenes-lane"
                  data-universal-track-id={BUILTIN_TRACK_V1_ID}
                  style={{ height: `${v1RowHeightPx}px` }}
                  {...makePoolDropHandlers(BUILTIN_TRACK_V1_ID, 'v1')}
                  className={`relative border-b border-[#252830] transition-colors ${
                    poolDragHover?.trackId === BUILTIN_TRACK_V1_ID
                      ? poolDragHover.allowed
                        ? 'bg-[#2a2220] ring-2 ring-inset ring-[#e04f3e]'
                        : 'bg-[#2b2416] ring-2 ring-inset ring-[#f59e0b]'
                      : dragOverTrackId === BUILTIN_TRACK_V1_ID
                      ? 'bg-[#232b36] ring-1 ring-inset ring-[#e04f3e]'
                      : 'bg-[#141518]'
                  }`}
                >
                  {timeline.segments.map((seg, idx) => {
                    const leftPct = (seg.startSec / displayDur) * 100;
                    const widthPct = Math.max(
                      1.2,
                      ((seg.endSec - seg.startSec) / displayDur) * 100
                    );
                    const active =
                      simTimeSec >= seg.startSec && simTimeSec < seg.endSec;
                    return (
                      <button
                        key={`${seg.index}-${idx}`}
                        type="button"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          onSeek(seg.startSec + 0.05);
                        }}
                        title={`Scène ${idx + 1} (${formatTimeMMSS(seg.startSec)}) • Déposez des vidéos ou images ici`}
                        className={`absolute top-0.5 bottom-0.5 rounded-[2px] px-1.5 text-[9.5px] font-mono font-semibold truncate text-left cursor-pointer border transition-colors ${
                          active
                            ? 'bg-[#2a4563] border-[#e04f3e] text-white'
                            : 'bg-[#202d3d] border-[#4c88c4] text-[#d3e4f5] hover:border-[#7fb2e5]'
                        }`}
                        style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                      >
                        {isQuizMode
                          ? `Q${idx + 1}`
                          : isVoiceNoteMode
                          ? `Note ${idx + 1}`
                          : `V${idx + 1}`}
                      </button>
                    );
                  })}
                  {v1BuiltinTrack &&
                    (v1Layout?.lanes || []).map(({ element, laneIndex }) =>
                      renderUniversalElementClip(v1BuiltinTrack, element, laneIndex)
                    )}
                  {renderPoolDropIndicator(BUILTIN_TRACK_V1_ID)}
                </div>

                {/* Track A1: Main Audio Waveform + unlimited dropped Audio clips */}
                <div
                  data-testid="studio-a1-audio-lane"
                  data-universal-track-id={BUILTIN_TRACK_A1_ID}
                  style={{ height: `${a1RowHeightPx}px` }}
                  {...makePoolDropHandlers(BUILTIN_TRACK_A1_ID, 'a1')}
                  className={`relative border-b border-[#252830] overflow-hidden transition-colors ${
                    poolDragHover?.trackId === BUILTIN_TRACK_A1_ID
                      ? poolDragHover.allowed
                        ? 'bg-[#19281d] ring-2 ring-inset ring-[#e04f3e]'
                        : 'bg-[#2b2416] ring-2 ring-inset ring-[#f59e0b]'
                      : dragOverTrackId === BUILTIN_TRACK_A1_ID
                      ? 'bg-[#19261d] ring-1 ring-inset ring-[#e04f3e]'
                      : 'bg-[#131917]'
                  }`}
                >
                  <div
                    className="h-full flex items-center px-0.5 gap-[1.5px]"
                    style={{ width: `${Math.min(100, (totalDur / displayDur) * 100)}%` }}
                  >
                    {effectivePeaks.map((amp, i) => {
                      const barPct = ((i + 0.5) / effectivePeaks.length) * (totalDur / displayDur) * 100;
                      const passed = barPct <= playheadPct;
                      return (
                        <span
                          key={i}
                          aria-hidden="true"
                          className={`flex-1 rounded-[1px] transition-colors ${
                            passed ? 'bg-[#4fd16e]' : 'bg-[#3b8f50]/80'
                          }`}
                          style={{
                            height: `${Math.max(14, Math.min(92, Math.round(amp * 92)))}%`,
                          }}
                        />
                      );
                    })}
                  </div>
                  {a1BuiltinTrack &&
                    (a1Layout?.lanes || []).map(({ element, laneIndex }) =>
                      renderUniversalElementClip(a1BuiltinTrack, element, laneIndex)
                    )}
                  {renderPoolDropIndicator(BUILTIN_TRACK_A1_ID)}
                </div>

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
                            ? 'bg-[#dbeafe] ring-2 ring-inset ring-[#e04f3e]'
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
                              className={`group absolute top-1 bottom-1 rounded-md border flex items-center overflow-hidden cursor-grab active:cursor-grabbing select-none transition-shadow ${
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
                        isPoolHover || isDragOver
                          ? 'bg-[#2a2220] ring-2 ring-inset ring-[#e04f3e]'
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
                          {universalElementKindOptions.map(({ kind, label, Icon }) => (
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
                      {renderPoolDropIndicator(track.id)}
                    </div>
                  );
                })}

                {/* Red DaVinci Playhead */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 z-20 w-[1.5px] bg-[#e04f3e] dv-gpu"
                  style={{ left: `${playheadPct}%` }}
                >
                  <span className="absolute top-0 -left-[4.5px] w-[10px] h-[8px] bg-[#e04f3e] [clip-path:polygon(0_0,100%_0,50%_100%)]" />
                </div>
              </div>
            </div>
          </div>

          {/* Selected Universal Element Inspector Bar (DaVinci Dark Graphite) */}
          {activeUniversalInfo && onUpdateUniversalElement && (
            <div
              data-testid="studio-selected-universal-inspector"
              className="px-3 py-1.5 border-t border-[#141518] bg-[#1e2026] text-[#d6dae3] space-y-1.5 text-[10.5px]"
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`px-1.5 py-0.5 rounded-[2px] text-[9px] font-mono font-bold text-white shrink-0 ${
                    TIMELINE_ELEMENT_KIND_META[activeUniversalInfo.element.kind].badgeBgClass
                  }`}
                >
                  {TIMELINE_ELEMENT_KIND_META[activeUniversalInfo.element.kind].label}
                </span>

                <input
                  type="text"
                  value={activeUniversalInfo.element.label}
                  onChange={(ev) =>
                    onUpdateUniversalElement(
                      activeUniversalInfo.track.id,
                      activeUniversalInfo.element.id,
                      { label: ev.target.value }
                    )
                  }
                  className="w-32 h-6 px-1.5 rounded bg-[#141518] border border-[#323642] text-[10.5px] font-semibold text-white outline-none focus:border-[#e04f3e]"
                />

                {/* Move to ANY track */}
                {universalTracks.length > 1 && onMoveUniversalElementToTrack && (
                  <label className="inline-flex items-center gap-1 text-[10px] text-[#9ea4b2]">
                    <span>Piste</span>
                    <select
                      data-testid="studio-universal-move-track-select"
                      value={activeUniversalInfo.track.id}
                      onChange={(ev) => {
                        const destId = ev.target.value;
                        if (destId && destId !== activeUniversalInfo.track.id) {
                          onMoveUniversalElementToTrack(
                            activeUniversalInfo.track.id,
                            destId,
                            activeUniversalInfo.element.id
                          );
                          onSelectUniversalElement?.({
                            trackId: destId,
                            elementId: activeUniversalInfo.element.id,
                          });
                          onSelectTargetTrack?.(destId);
                        }
                      }}
                      className="h-6 px-1.5 rounded bg-[#141518] border border-[#323642] text-[10px] text-[#e5e7eb] cursor-pointer"
                    >
                      {universalTracks.map((tr) => (
                        <option key={tr.id} value={tr.id}>
                          {tr.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                {/* Timing: Start, Snap, Duration, End */}
                <label className="inline-flex items-center gap-1 text-[#9ea4b2]">
                  <span>Début</span>
                  <input
                    type="number"
                    step={0.1}
                    min={0}
                    value={Number(activeUniversalInfo.element.startSec.toFixed(2))}
                    onChange={(ev) => {
                      const v = Number(ev.target.value);
                      if (!Number.isFinite(v)) return;
                      onUpdateUniversalElement(
                        activeUniversalInfo.track.id,
                        activeUniversalInfo.element.id,
                        { startSec: Math.max(0, Number(v.toFixed(2))) }
                      );
                    }}
                    className="w-14 h-6 px-1 rounded bg-[#141518] border border-[#323642] text-[10.5px] font-mono tabular-nums text-white"
                  />
                  <span className="text-[9px]">s</span>
                </label>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateUniversalElement(
                      activeUniversalInfo.track.id,
                      activeUniversalInfo.element.id,
                      { startSec: Math.max(0, Number(simTimeSec.toFixed(2))) }
                    )
                  }
                  className="h-6 px-2 rounded bg-[#2b303c] hover:bg-[#383e4d] text-[9.5px] font-semibold text-[#dbeafe] cursor-pointer"
                >
                  Caler ici
                </button>

                <label className="inline-flex items-center gap-1 text-[#9ea4b2]">
                  <span>Durée</span>
                  <input
                    type="number"
                    step={0.1}
                    min={0.15}
                    value={Number(activeUniversalInfo.element.durationSec.toFixed(2))}
                    onChange={(ev) => {
                      const v = Number(ev.target.value);
                      if (!Number.isFinite(v)) return;
                      onUpdateUniversalElement(
                        activeUniversalInfo.track.id,
                        activeUniversalInfo.element.id,
                        { durationSec: Math.max(0.15, Number(v.toFixed(2))) }
                      );
                    }}
                    className="w-14 h-6 px-1 rounded bg-[#141518] border border-[#323642] text-[10.5px] font-mono tabular-nums text-white"
                  />
                  <span className="text-[9px]">s</span>
                </label>

                <label className="inline-flex items-center gap-1 text-[#9ea4b2]">
                  <span>Fin</span>
                  <input
                    type="number"
                    step={0.1}
                    min={Number((activeUniversalInfo.element.startSec + 0.15).toFixed(2))}
                    value={Number(
                      (
                        activeUniversalInfo.element.startSec +
                        activeUniversalInfo.element.durationSec
                      ).toFixed(2)
                    )}
                    onChange={(ev) => {
                      const v = Number(ev.target.value);
                      if (!Number.isFinite(v)) return;
                      const nextDur = Math.max(
                        0.15,
                        v - activeUniversalInfo.element.startSec
                      );
                      onUpdateUniversalElement(
                        activeUniversalInfo.track.id,
                        activeUniversalInfo.element.id,
                        { durationSec: Number(nextDur.toFixed(2)) }
                      );
                    }}
                    className="w-14 h-6 px-1 rounded bg-[#141518] border border-[#323642] text-[10.5px] font-mono tabular-nums text-white"
                  />
                  <span className="text-[9px]">s</span>
                </label>

                {(isAudioTimelineElementKind(activeUniversalInfo.element.kind) ||
                  activeUniversalInfo.element.kind === 'video') && (
                  <>
                    <label className="inline-flex items-center gap-1 text-[#9ea4b2] font-mono">
                      <span className="font-sans text-[9.5px]">Vol</span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={1}
                        value={
                          activeUniversalInfo.element.muted
                            ? 0
                            : activeUniversalInfo.element.volumePct
                        }
                        onChange={(ev) => {
                          const v = Number(ev.target.value);
                          onUpdateUniversalElement(
                            activeUniversalInfo.track.id,
                            activeUniversalInfo.element.id,
                            { volumePct: v, muted: v === 0 }
                          );
                        }}
                        className="w-14 accent-[#e04f3e] cursor-pointer"
                      />
                      <span className="w-7 text-right text-[9.5px] text-white tabular-nums">
                        {activeUniversalInfo.element.muted
                          ? '0%'
                          : `${activeUniversalInfo.element.volumePct}%`}
                      </span>
                    </label>
                    <button
                      type="button"
                      title={activeUniversalInfo.element.loop ? 'Boucle activée' : 'Boucle désactivée'}
                      onClick={() =>
                        onUpdateUniversalElement(
                          activeUniversalInfo.track.id,
                          activeUniversalInfo.element.id,
                          { loop: !activeUniversalInfo.element.loop }
                        )
                      }
                      className={`h-6 px-1.5 rounded flex items-center gap-1 text-[9.5px] cursor-pointer ${
                        activeUniversalInfo.element.loop
                          ? 'bg-[#28485a] text-[#7dd3fc] border border-[#38bdf8]/50'
                          : 'bg-[#282b34] text-[#9ea4b2] hover:text-white'
                      }`}
                    >
                      <Repeat className="w-3 h-3" />
                    </button>
                  </>
                )}

                <div className="flex items-center gap-1 ml-auto">
                  {onSplitUniversalElement &&
                    simTimeSec > activeUniversalInfo.element.startSec + 0.15 &&
                    simTimeSec <
                      activeUniversalInfo.element.startSec +
                        activeUniversalInfo.element.durationSec -
                        0.15 && (
                      <button
                        type="button"
                        data-testid="studio-universal-split-btn"
                        title="Scinder au curseur (S)"
                        onClick={() =>
                          onSplitUniversalElement(
                            activeUniversalInfo.track.id,
                            activeUniversalInfo.element.id,
                            simTimeSec
                          )
                        }
                        className="h-6 px-2 rounded bg-[#2b303c] hover:bg-[#383e4d] text-[#dbeafe] text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Scissors className="w-3 h-3" />
                        <span>Scinder</span>
                      </button>
                    )}
                  {onDuplicateUniversalElement && (
                    <button
                      type="button"
                      data-testid="studio-universal-duplicate-btn"
                      title="Dupliquer (Ctrl+D)"
                      onClick={() =>
                        onDuplicateUniversalElement(
                          activeUniversalInfo.track.id,
                          activeUniversalInfo.element.id
                        )
                      }
                      className="h-6 px-1.5 rounded bg-[#2b303c] hover:bg-[#383e4d] text-[#e5e7eb] cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  )}
                  {onCopyUniversalElement && (
                    <button
                      type="button"
                      data-testid="studio-universal-copy-btn"
                      title="Copier (Ctrl+C)"
                      onClick={() =>
                        onCopyUniversalElement(
                          activeUniversalInfo.track.id,
                          activeUniversalInfo.element.id
                        )
                      }
                      className="h-6 px-2 rounded bg-[#2b303c] hover:bg-[#383e4d] text-[#e5e7eb] text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <ClipboardCopy className="w-3 h-3" />
                      <span className="hidden sm:inline">Copier</span>
                    </button>
                  )}
                  {hasClipboard && onPasteUniversalElement && (
                    <button
                      type="button"
                      data-testid="studio-universal-paste-btn"
                      title="Coller au curseur (Ctrl+V)"
                      onClick={() =>
                        onPasteUniversalElement(activeUniversalInfo.track.id, simTimeSec)
                      }
                      className="h-6 px-2 rounded bg-[#223247] hover:bg-[#2b405a] text-[#93c5fd] text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <ClipboardPaste className="w-3 h-3" />
                      <span className="hidden sm:inline">Coller</span>
                    </button>
                  )}
                  {onRemoveUniversalElement && (
                    <button
                      type="button"
                      data-testid="studio-universal-delete-btn"
                      title="Supprimer cet élément (Suppr)"
                      onClick={() =>
                        onRemoveUniversalElement(
                          activeUniversalInfo.track.id,
                          activeUniversalInfo.element.id
                        )
                      }
                      className="h-6 px-1.5 rounded bg-[#4a2020] hover:bg-[#632929] text-[#fca5a5] cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    type="button"
                    aria-expanded={showUniversalAdvanced}
                    onClick={() => setShowUniversalAdvanced((v) => !v)}
                    className={`h-6 px-2 rounded text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                      showUniversalAdvanced
                        ? 'bg-[#e04f3e] text-white'
                        : 'bg-[#2b303c] hover:bg-[#383e4d] text-[#d6dae3]'
                    }`}
                  >
                    <SlidersHorizontal className="w-3 h-3" />
                    <span>{showUniversalAdvanced ? 'Moins' : '+ Réglages'}</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Fermer l'inspecteur d'élément"
                    onClick={() => onSelectUniversalElement?.(null)}
                    className="w-6 h-6 rounded bg-[#2b303c] hover:bg-[#383e4d] text-[#9ea4b2] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {showUniversalAdvanced && (
                <div className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-[#2c303a]">
                  {isVisualTimelineElementKind(activeUniversalInfo.element.kind) && (
                    <>
                      <label className="inline-flex items-center gap-1 text-[#9ea4b2]">
                        <span>X</span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={activeUniversalInfo.element.xPct}
                          onChange={(ev) =>
                            onUpdateUniversalElement(
                              activeUniversalInfo.track.id,
                              activeUniversalInfo.element.id,
                              { xPct: Number(ev.target.value) }
                            )
                          }
                          className="w-14 accent-[#e04f3e] cursor-pointer"
                        />
                        <span className="font-mono text-[9.5px] text-white w-7">
                          {Math.round(activeUniversalInfo.element.xPct)}%
                        </span>
                      </label>
                      <label className="inline-flex items-center gap-1 text-[#9ea4b2]">
                        <span>Y</span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={activeUniversalInfo.element.yPct}
                          onChange={(ev) =>
                            onUpdateUniversalElement(
                              activeUniversalInfo.track.id,
                              activeUniversalInfo.element.id,
                              { yPct: Number(ev.target.value) }
                            )
                          }
                          className="w-14 accent-[#e04f3e] cursor-pointer"
                        />
                        <span className="font-mono text-[9.5px] text-white w-7">
                          {Math.round(activeUniversalInfo.element.yPct)}%
                        </span>
                      </label>
                      <label className="inline-flex items-center gap-1 text-[#9ea4b2]">
                        <span>Taille</span>
                        <input
                          type="range"
                          min={8}
                          max={100}
                          step={1}
                          value={activeUniversalInfo.element.widthPct}
                          onChange={(ev) =>
                            onUpdateUniversalElement(
                              activeUniversalInfo.track.id,
                              activeUniversalInfo.element.id,
                              { widthPct: Number(ev.target.value) }
                            )
                          }
                          className="w-14 accent-[#e04f3e] cursor-pointer"
                        />
                        <span className="font-mono text-[9.5px] text-white w-8">
                          {Math.round(activeUniversalInfo.element.widthPct)}%
                        </span>
                      </label>
                      <label className="inline-flex items-center gap-1 text-[#9ea4b2]">
                        <span>Opacité</span>
                        <input
                          type="range"
                          min={5}
                          max={100}
                          step={5}
                          value={activeUniversalInfo.element.opacityPct}
                          onChange={(ev) =>
                            onUpdateUniversalElement(
                              activeUniversalInfo.track.id,
                              activeUniversalInfo.element.id,
                              { opacityPct: Number(ev.target.value) }
                            )
                          }
                          className="w-14 accent-[#e04f3e] cursor-pointer"
                        />
                        <span className="font-mono text-[9.5px] text-white w-8">
                          {activeUniversalInfo.element.opacityPct}%
                        </span>
                      </label>
                      {(activeUniversalInfo.element.kind === 'image' ||
                        activeUniversalInfo.element.kind === 'video') && (
                        <>
                          <select
                            value={activeUniversalInfo.element.fitMode}
                            onChange={(ev) =>
                              onUpdateUniversalElement(
                                activeUniversalInfo.track.id,
                                activeUniversalInfo.element.id,
                                { fitMode: ev.target.value as StudioImageOverlayFitMode }
                              )
                            }
                            className="h-6 px-1.5 rounded bg-[#141518] border border-[#323642] text-[10px] text-white cursor-pointer"
                          >
                            <option value="contain">Image entière</option>
                            <option value="cover">Remplir</option>
                          </select>
                          <select
                            value={activeUniversalInfo.element.transition}
                            onChange={(ev) =>
                              onUpdateUniversalElement(
                                activeUniversalInfo.track.id,
                                activeUniversalInfo.element.id,
                                { transition: ev.target.value as StudioImageOverlayTransition }
                              )
                            }
                            className="h-6 px-1.5 rounded bg-[#141518] border border-[#323642] text-[10px] text-white cursor-pointer"
                          >
                            <option value="none">Direct</option>
                            <option value="fade">Fondu</option>
                            <option value="zoom">Zoom</option>
                            <option value="slide_up">Glisser haut</option>
                          </select>
                        </>
                      )}
                      {activeUniversalInfo.element.kind === 'text' && (
                        <>
                          <input
                            type="text"
                            placeholder="Texte affiché..."
                            value={activeUniversalInfo.element.text || ''}
                            onChange={(ev) =>
                              onUpdateUniversalElement(
                                activeUniversalInfo.track.id,
                                activeUniversalInfo.element.id,
                                { text: ev.target.value }
                              )
                            }
                            className="w-44 h-6 px-2 rounded bg-[#141518] border border-[#323642] text-[10.5px] text-white"
                          />
                          <input
                            type="color"
                            value={activeUniversalInfo.element.color || '#FFFFFF'}
                            onChange={(ev) =>
                              onUpdateUniversalElement(
                                activeUniversalInfo.track.id,
                                activeUniversalInfo.element.id,
                                { color: ev.target.value }
                              )
                            }
                            className="w-6 h-6 rounded border border-[#323642] bg-transparent cursor-pointer"
                          />
                          <select
                            value={activeUniversalInfo.element.bgStyle || 'dark_pill'}
                            onChange={(ev) =>
                              onUpdateUniversalElement(
                                activeUniversalInfo.track.id,
                                activeUniversalInfo.element.id,
                                { bgStyle: ev.target.value as TextOverlayBgStyleId }
                              )
                            }
                            className="h-6 px-1.5 rounded bg-[#141518] border border-[#323642] text-[10px] text-white cursor-pointer"
                          >
                            <option value="dark_pill">Fond sombre</option>
                            <option value="light_pill">Fond clair</option>
                            <option value="accent_pill">Fond bleu</option>
                            <option value="none">Sans fond</option>
                          </select>
                          <select
                            value={activeUniversalInfo.element.align || 'center'}
                            onChange={(ev) =>
                              onUpdateUniversalElement(
                                activeUniversalInfo.track.id,
                                activeUniversalInfo.element.id,
                                { align: ev.target.value as TextOverlayAlignId }
                              )
                            }
                            className="h-6 px-1.5 rounded bg-[#141518] border border-[#323642] text-[10px] text-white cursor-pointer"
                          >
                            <option value="left">Gauche</option>
                            <option value="center">Centre</option>
                            <option value="right">Droite</option>
                          </select>
                        </>
                      )}
                    </>
                  )}
                  {isAudioTimelineElementKind(activeUniversalInfo.element.kind) && (
                    <label className="inline-flex items-center gap-1 text-[#9ea4b2]">
                      <span>Effet voix</span>
                      <select
                        value={activeUniversalInfo.element.voiceEffectId || 'original'}
                        onChange={(ev) =>
                          onUpdateUniversalElement(
                            activeUniversalInfo.track.id,
                            activeUniversalInfo.element.id,
                            {
                              voiceEffectId: ev.target.value as VoiceEffectPresetId,
                              voicePitchSemitones: null,
                            }
                          )
                        }
                        className="h-6 px-1.5 rounded bg-[#141518] border border-[#323642] text-[10px] text-white cursor-pointer"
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
                    </label>
                  )}
                </div>
              )}
            </div>
          )}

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
            {universalElementKindOptions.map(({ kind, label, Icon }) => (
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
