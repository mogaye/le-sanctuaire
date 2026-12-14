import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  ChevronUp,
  Copy,
  Film,
  Image as ImageIcon,
  MessageSquareQuote,
  Music,
  Plus,
  Repeat,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ContinuousTimeline,
  formatTimeMMSS,
} from '../../utils/mobileVideoStudioUtils';
import { SubtitleCue } from '../../utils/subtitleUtils';
import {
  AmbientSoundPresetId,
  StudioAudioClip,
  StudioExtraAudioTrack,
  generateAmbientTrackWaveformPeaks,
} from '../../utils/studioAmbientAudio';
import {
  VOICE_EFFECT_CATEGORIES,
  VOICE_EFFECT_PRESETS,
  VoiceEffectPresetId,
  getVoiceEffectPreset,
} from '../../utils/studioVoiceEffects';

export interface StudioOptionalTimelineTracks {
  textOverlay: boolean;
  logo: boolean;
  fx: boolean;
}

export interface SelectedAudioClipRef {
  trackId: string;
  clipId: string;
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
  onRemoveAudioClip: (trackId: string, clipId: string) => void;
  onOpenAudioLibrary: (targetTrackId?: string) => void;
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
}

interface ClipDragState {
  mode: 'move' | 'resize_left' | 'resize_right';
  trackId: string;
  clipId: string;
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
  onRemoveAudioClip,
  onOpenAudioLibrary,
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
}) => {
  const [timelineCollapsed, setTimelineCollapsed] = useState(false);
  const [timelineZoom, setTimelineZoom] = useState<1 | 2 | 4>(1);
  const [addTrackMenuOpen, setAddTrackMenuOpen] = useState(false);
  const tracksContainerRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<ClipDragState | null>(null);
  const suppressNextTrackSeekRef = useRef<boolean>(false);

  const totalDur = Math.max(1, timeline.totalDurationSec || 1);
  const playheadPct = Math.max(0, Math.min(100, (simTimeSec / totalDur) * 100));

  const rulerTicks = useMemo(() => {
    const count = timelineZoom === 1 ? 6 : timelineZoom === 2 ? 10 : 16;
    const list: Array<{ pct: number; label: string }> = [];
    for (let i = 0; i <= count; i++) {
      const ratio = i / count;
      list.push({
        pct: ratio * 100,
        label: formatTimeMMSS(ratio * totalDur),
      });
    }
    return list;
  }, [timelineZoom, totalDur]);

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
      const deltaSec = (dx / Math.max(120, drag.containerWidthPx)) * totalDur;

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
  }, [totalDur, onUpdateAudioClip]);

  const startClipDrag = (
    ev: React.PointerEvent,
    mode: ClipDragState['mode'],
    trackId: string,
    clip: StudioAudioClip
  ) => {
    ev.stopPropagation();
    const containerW = tracksContainerRef.current?.getBoundingClientRect().width || 600;
    onSelectAudioClip({ trackId, clipId: clip.id });
    dragStateRef.current = {
      mode,
      trackId,
      clipId: clip.id,
      startClientX: ev.clientX,
      initialStartSec: clip.startSec,
      initialDurationSec: clip.durationSec,
      initialTrimStartSec: clip.trimStartSec || 0,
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
    onSeek(ratio * totalDur);
  };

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

  const activeTrackCount =
    3 +
    extraAudioTracks.length +
    (optionalTracks.textOverlay ? 1 : 0) +
    (optionalTracks.logo ? 1 : 0) +
    (optionalTracks.fx ? 1 : 0);

  return (
    <section
      data-testid="studio-bottom-dock"
      aria-label="Timeline multipiste"
      className="relative shrink-0 border-t border-[#CECBC2] bg-[#E5E2DA]/95 flex flex-col overflow-visible"
    >
      {/* Timeline Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 border-b border-[#D8D5CD] bg-[#EAE8E1]">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold text-[#1D4ED8] inline-flex items-center gap-1">
            <Film className="w-3.5 h-3.5" />
            <span>Timeline</span>
          </span>
          <span className="text-[10.5px] font-mono text-[#565C58] tabular-nums">
            {formatTimeMMSS(simTimeSec)} / {formatTimeMMSS(totalDur)}
          </span>
          <span className="hidden sm:inline text-[10px] font-semibold text-[#6D736E] tabular-nums">
            • {timeline.segments.length} scène{timeline.segments.length > 1 ? 's' : ''} •{' '}
            {activeTrackCount} pistes
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            data-testid="studio-quick-open-sfx-btn"
            onClick={() => {
              setTimelineCollapsed(false);
              onOpenAudioLibrary(
                activeClipInfo?.track.id || extraAudioTracks[0]?.id || undefined
              );
            }}
            className="h-6 px-2.5 rounded-full bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#F59E0B]/45 text-[#92400E] text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
          >
            <Bell className="w-3 h-3 shrink-0" />
            <span>40 Bruits &amp; SFX</span>
          </button>

          <button
            type="button"
            data-testid="studio-quick-add-audio-track-btn"
            onClick={() => {
              setTimelineCollapsed(false);
              onAddExtraAudioTrack('rain_soft', { empty: true });
            }}
            className="h-6 px-2.5 rounded-full bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#1D4ED8] text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
          >
            <Music className="w-3 h-3 shrink-0" />
            <span>+ Piste audio</span>
          </button>

          <div className="relative">
            <button
              type="button"
              data-testid="studio-timeline-add-track-btn"
              aria-expanded={addTrackMenuOpen}
              onClick={() => {
                setTimelineCollapsed(false);
                setAddTrackMenuOpen((v) => !v);
              }}
              className="h-6 px-2.5 rounded-full studio-pill-mint text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3 h-3 shrink-0" />
              <span>Ajouter piste</span>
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

          <div className="flex items-center gap-0.5 p-0.5 rounded-lg studio-well-inset text-[10px] font-mono font-bold">
            {([1, 2, 4] as const).map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => setTimelineZoom(z)}
                className={`h-5 px-1.5 rounded cursor-pointer tabular-nums ${
                  timelineZoom === z
                    ? 'studio-pill-mint'
                    : 'text-[#565C58] hover:text-[#1F2421]'
                }`}
              >
                {z}×
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setTimelineCollapsed((v) => !v)}
            aria-label={timelineCollapsed ? 'Déplier la timeline' : 'Replier la timeline'}
            className="w-6 h-6 rounded-md studio-pill-raised flex items-center justify-center text-[#4F5551] cursor-pointer"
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
          <div className="flex max-h-[240px] overflow-y-auto overflow-x-auto no-scrollbar">
            {/* Track Labels Column */}
            <div className="w-[136px] sm:w-[164px] shrink-0 border-r border-[#D4D1C8] bg-[#EAE8E1] flex flex-col text-[10px] font-bold text-[#4F5551]">
              <div className="h-5 px-2 flex items-center border-b border-[#DCD9D0] text-[9.5px] text-[#6D736E] font-mono shrink-0">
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

              <div className="h-7 px-2 flex items-center justify-between border-b border-[#DCD9D0] shrink-0">
                <span className="truncate">V2 Sous-titres</span>
                <span className="text-[9px] font-mono text-[#1D4ED8] tabular-nums">
                  {subtitleCues.length}
                </span>
              </div>

              <div className="h-8 px-2 flex items-center justify-between border-b border-[#DCD9D0] shrink-0">
                <span className="truncate">V1 Scènes</span>
                <span className="text-[9px] font-mono text-[#565C58] tabular-nums">
                  {timeline.segments.length}
                </span>
              </div>

              <div className="h-8 px-2 flex items-center justify-between border-b border-[#DCD9D0] shrink-0">
                <span className="truncate">A1 Audio principal</span>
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
                      data-testid={`studio-audio-import-btn-${track.id}`}
                      title="Importer un son (MP3, WAV, M4A, MP4) sur cette piste"
                      aria-label={`Importer un son sur A${idx + 2}`}
                      onClick={() => onImportAudioForTrack(track.id, simTimeSec)}
                      className="w-5 h-5 rounded hover:bg-white text-[#1D4ED8] flex items-center justify-center cursor-pointer"
                    >
                      <Upload className="w-3 h-3" />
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
            </div>

            {/* Scrollable Multi-Track Canvas */}
            <div className="flex-1 min-w-0 overflow-x-auto no-scrollbar">
              <div
                ref={tracksContainerRef}
                data-testid="studio-timeline-tracks"
                onClick={(e) => seekFromClientX(e.clientX)}
                className="relative cursor-pointer select-none"
                style={{ width: `${timelineZoom * 100}%`, minWidth: '100%' }}
              >
                {/* Ruler Row */}
                <div className="relative h-5 border-b border-[#DCD9D0] bg-[#EFECE5] text-[9px] font-mono text-[#6D736E] tabular-nums">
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

                {/* Track V2: Subtitles */}
                <div className="relative h-7 border-b border-[#DCD9D0] bg-[#F5F3EE]">
                  {subtitleCues.length === 0 ? (
                    <button
                      type="button"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        onOpenSubtitleDrawer();
                      }}
                      className="absolute inset-y-0.5 left-1.5 px-2 rounded bg-[#EFF6FF] border border-[#BFDBFE] text-[9.5px] font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE] cursor-pointer"
                    >
                      + Ajouter des sous-titres
                    </button>
                  ) : (
                    subtitleCues.map((cue) => {
                      const leftPct = (cue.startSec / totalDur) * 100;
                      const widthPct = Math.max(
                        1.4,
                        ((cue.endSec - cue.startSec) / totalDur) * 100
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
                          className={`absolute top-0.5 bottom-0.5 rounded px-1 text-[9px] font-semibold truncate text-left cursor-pointer border ${
                            active
                              ? 'bg-[#2563EB] border-[#1D4ED8] text-white z-10'
                              : 'bg-[#DBEAFE] border-[#93C5FD] text-[#1E3A8A]'
                          }`}
                          style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                        >
                          {cue.text}
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Track V1: Scenes / Verses */}
                <div className="relative h-8 border-b border-[#DCD9D0] bg-[#EEECE4]">
                  {timeline.segments.map((seg, idx) => {
                    const leftPct = (seg.startSec / totalDur) * 100;
                    const widthPct = Math.max(
                      1.8,
                      ((seg.endSec - seg.startSec) / totalDur) * 100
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
                        title={`Scène ${idx + 1} (${formatTimeMMSS(seg.startSec)})`}
                        className={`absolute top-0.5 bottom-0.5 rounded-md px-1.5 text-[10px] font-bold truncate text-left cursor-pointer border transition-colors ${
                          active
                            ? 'bg-[#2563EB] border-[#1D4ED8] text-white shadow-sm'
                            : 'bg-white/90 border-[#C8C5BC] text-[#1F2421] hover:border-[#3B82F6]'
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
                </div>

                {/* Track A1: Main Audio Waveform */}
                <div className="relative h-8 border-b border-[#DCD9D0] bg-[#F3F1EB] flex items-center px-0.5 gap-[1.5px]">
                  {effectivePeaks.map((amp, i) => {
                    const barPct = ((i + 0.5) / effectivePeaks.length) * 100;
                    const passed = barPct <= playheadPct;
                    return (
                      <span
                        key={i}
                        aria-hidden="true"
                        className={`flex-1 rounded-full transition-colors ${
                          passed ? 'bg-[#2563EB]' : 'bg-[#93C5FD]/80'
                        }`}
                        style={{
                          height: `${Math.max(16, Math.min(92, Math.round(amp * 92)))}%`,
                        }}
                      />
                    );
                  })}
                </div>

                {/* Extra Unlimited Multi-Clip Audio Tracks (A2, A3, A4, ...) */}
                {extraAudioTracks.map((track) => {
                  const clips = track.clips || [];
                  return (
                    <div
                      key={track.id}
                      data-testid={`studio-extra-audio-lane-${track.id}`}
                      className={`relative h-10 border-b border-[#DCD9D0] ${
                        track.muted ? 'bg-[#ECEAE2]/85 opacity-60' : 'bg-[#EFF6FF]/55'
                      }`}
                    >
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
                            <span>+ Ajouter un bruit (40 SFX)</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onImportAudioForTrack(track.id, simTimeSec)}
                            className="h-7 px-2.5 rounded-lg bg-white hover:bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-[9.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Upload className="w-3 h-3" />
                            <span>+ Importer fichier audio</span>
                          </button>
                        </div>
                      ) : (
                        clips.map((clip) => {
                          const leftPct = Math.max(
                            0,
                            Math.min(98, (clip.startSec / totalDur) * 100)
                          );
                          const widthPct = Math.max(
                            2.4,
                            Math.min(100 - leftPct, (clip.durationSec / totalDur) * 100)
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
                                {isCustom &&
                                  clip.voiceEffectId &&
                                  clip.voiceEffectId !== 'original' && (
                                    <span className="relative z-10 ml-1 px-1 rounded bg-[#1D4ED8] text-white text-[7.5px] font-bold shrink-0">
                                      {getVoiceEffectPreset(clip.voiceEffectId).shortLabel}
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

                {/* Blue Playhead */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 z-20 w-[2px] bg-[#2563EB]"
                  style={{ left: `${playheadPct}%` }}
                >
                  <span className="absolute -top-0.5 -left-[4px] w-2.5 h-2.5 rounded-full bg-[#2563EB] ring-2 ring-white shadow" />
                </div>
              </div>
            </div>
          </div>

          {/* Selected Clip Interval & Length Editor Bar */}
          {activeClipInfo && (
            <div
              data-testid="studio-selected-clip-inspector"
              className="px-3 py-2 border-t border-[#D4D1C8] bg-[#EFECE5] flex flex-wrap items-center gap-2 text-[10.5px]"
            >
              <div className="flex items-center gap-1.5 min-w-0 max-w-[200px]">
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
                  className="w-16 h-6 px-1.5 rounded-md studio-input-inset text-[10.5px] font-mono tabular-nums text-[#1F2421]"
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
                <span>Longueur</span>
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
                  className="w-16 h-6 px-1.5 rounded-md studio-input-inset text-[10.5px] font-mono tabular-nums text-[#1F2421]"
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
                  className="w-16 h-6 px-1.5 rounded-md studio-input-inset text-[10.5px] font-mono tabular-nums text-[#1F2421]"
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
                  className="w-16 studio-range-mint cursor-pointer"
                />
                <span className="tabular-nums w-7 text-right">
                  {activeClipInfo.clip.muted ? '0%' : `${activeClipInfo.clip.volumePct}%`}
                </span>
              </label>

              {/* Voice Model Selector for Imported Audio Clips */}
              {activeClipInfo.clip.kind === 'custom' && (
                <label className="inline-flex items-center gap-1 font-semibold text-[#4F5551]">
                  <span>Voix</span>
                  <select
                    data-testid="studio-clip-voice-effect-select"
                    aria-label="Modèle de voix du clip importé"
                    value={activeClipInfo.clip.voiceEffectId || 'original'}
                    onChange={(ev) =>
                      onUpdateAudioClip(activeClipInfo.track.id, activeClipInfo.clip.id, {
                        voiceEffectId: ev.target.value as VoiceEffectPresetId,
                        voicePitchSemitones: null,
                      })
                    }
                    className="h-6 px-1.5 rounded-md studio-input-inset text-[10px] font-bold text-[#1D4ED8] cursor-pointer"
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
              )}

              {/* Loop Toggle */}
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

              <div className="flex items-center gap-1 ml-auto">
                <button
                  type="button"
                  title="Ajouter un autre son sur cette même piste"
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
                  <span className="hidden md:inline">Dupliquer</span>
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
                  aria-label="Fermer l'éditeur de clip"
                  onClick={() => onSelectAudioClip(null)}
                  className="w-6 h-6 rounded-md studio-pill-raised text-[#565C58] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
};
