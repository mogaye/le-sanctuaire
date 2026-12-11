import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Film,
  Image as ImageIcon,
  MessageSquareQuote,
  Music,
  Plus,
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
  AMBIENT_SOUND_PRESETS,
  AmbientSoundPresetId,
  StudioExtraAudioTrack,
  generateAmbientTrackWaveformPeaks,
  getAmbientPresetLabel,
} from '../../utils/studioAmbientAudio';

export interface StudioOptionalTimelineTracks {
  textOverlay: boolean;
  logo: boolean;
  fx: boolean;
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
  // Multi-track additions (background sound + optional visual/FX lanes)
  extraAudioTracks: StudioExtraAudioTrack[];
  onAddExtraAudioTrack: (presetId?: AmbientSoundPresetId) => void;
  onUpdateExtraAudioTrack: (
    trackId: string,
    patch: Partial<StudioExtraAudioTrack>
  ) => void;
  onRemoveExtraAudioTrack: (trackId: string) => void;
  onImportAudioForTrack: (trackId: string) => void;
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
  onAddExtraAudioTrack,
  onUpdateExtraAudioTrack,
  onRemoveExtraAudioTrack,
  onImportAudioForTrack,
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

  const seekFromClientX = (clientX: number) => {
    const el = tracksContainerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    onSeek(ratio * totalDur);
  };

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

        <div className="flex items-center gap-1.5">
          {extraAudioTracks.length === 0 && (
            <button
              type="button"
              data-testid="studio-quick-add-ambient-btn"
              onClick={() => {
                setTimelineCollapsed(false);
                onAddExtraAudioTrack('rain_soft');
              }}
              className="h-6 px-2.5 rounded-full bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#1D4ED8] text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Music className="w-3 h-3 shrink-0" />
              <span>+ Son de fond</span>
            </button>
          )}

          <div className="relative">
            <button
              type="button"
              data-testid="studio-timeline-add-track-btn"
              aria-expanded={addTrackMenuOpen}
              onClick={() => {
                setTimelineCollapsed(false);
                setAddTrackMenuOpen((v) => !v);
              }}
              className="h-6 px-2.5 rounded-full studio-pill-mint text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3 h-3 shrink-0" />
              <span>Ajouter piste</span>
            </button>

            {addTrackMenuOpen && (
              <div
                data-testid="studio-timeline-add-track-menu"
                className="absolute right-0 bottom-8 z-40 w-60 rounded-2xl studio-surface-stacked border border-[#CECBC2] p-1.5 shadow-xl space-y-1"
              >
                <div className="flex items-center justify-between px-2 py-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6D736E]">
                    Nouvelle ligne / piste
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
                  data-testid="studio-add-track-ambient"
                  onClick={() => {
                    onAddExtraAudioTrack('rain_soft');
                    setAddTrackMenuOpen(false);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl hover:bg-[#EFF6FF] text-left flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Music className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold text-[#1F2421]">
                      Son de fond (Ambiance)
                    </div>
                    <div className="text-[9.5px] text-[#565C58] truncate">
                      Pluie, brise, ruisseau ou audio MP3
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
        <div className="flex max-h-[218px] overflow-y-auto overflow-x-auto no-scrollbar">
          {/* Track Labels Column */}
          <div className="w-[116px] sm:w-[138px] shrink-0 border-r border-[#D4D1C8] bg-[#EAE8E1] flex flex-col text-[10px] font-bold text-[#4F5551]">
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
              <span className="text-[9px] font-mono text-[#1D4ED8]">{subtitleCues.length}</span>
            </div>

            <div className="h-8 px-2 flex items-center justify-between border-b border-[#DCD9D0] shrink-0">
              <span className="truncate">V1 Scènes</span>
              <span className="text-[9px] font-mono text-[#565C58]">{timeline.segments.length}</span>
            </div>

            <div className="h-8 px-2 flex items-center justify-between border-b border-[#DCD9D0] shrink-0">
              <span className="truncate">A1 Audio</span>
            </div>

            {extraAudioTracks.map((track, idx) => (
              <div
                key={track.id}
                data-testid={`studio-extra-audio-label-${track.id}`}
                className="h-9 px-2 flex items-center justify-between gap-1 border-b border-[#DCD9D0] bg-[#EFF6FF]/65 shrink-0"
              >
                <span className="truncate text-[#1E3A8A] text-[10px]">
                  A{idx + 2} {track.label}
                </span>
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    aria-label={track.muted ? 'Activer le son de fond' : 'Couper le son de fond'}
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

              {/* Extra Background Sound Tracks (A2, A3, ...) */}
              {extraAudioTracks.map((track) => {
                const trackPeaks =
                  track.customPeaks && track.customPeaks.length >= 12
                    ? track.customPeaks
                    : generateAmbientTrackWaveformPeaks(track.presetId, 72);
                return (
                  <div
                    key={track.id}
                    data-testid={`studio-extra-audio-lane-${track.id}`}
                    className={`relative h-9 border-b border-[#DCD9D0] flex items-center px-1 gap-2 ${
                      track.muted ? 'bg-[#ECEAE2]/80 opacity-65' : 'bg-[#EFF6FF]/75'
                    }`}
                  >
                    {/* Subtle full-duration ambient waveform behind controls */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 flex items-center px-1 gap-[2px] opacity-40"
                    >
                      {trackPeaks.map((amp, i) => {
                        const barPct = ((i + 0.5) / trackPeaks.length) * 100;
                        const passed = !track.muted && barPct <= playheadPct;
                        return (
                          <span
                            key={i}
                            className={`flex-1 rounded-full ${
                              passed ? 'bg-[#1D4ED8]' : 'bg-[#60A5FA]'
                            }`}
                            style={{
                              height: `${Math.max(14, Math.min(82, Math.round(amp * 82)))}%`,
                            }}
                          />
                        );
                      })}
                    </div>

                    {/* Interactive Track Clip Controls (Sound Selector + Import + Volume) */}
                    <div
                      onClick={(ev) => ev.stopPropagation()}
                      className="relative z-10 flex items-center gap-1.5 flex-wrap"
                    >
                      <select
                        aria-label={`Son de fond pour ${track.label}`}
                        data-testid={`studio-audio-preset-select-${track.id}`}
                        value={track.presetId}
                        onChange={(ev) => {
                          const val = ev.target.value as AmbientSoundPresetId | 'custom';
                          if (val === 'custom') {
                            onImportAudioForTrack(track.id);
                            return;
                          }
                          onUpdateExtraAudioTrack(track.id, {
                            presetId: val,
                            label: getAmbientPresetLabel(val),
                          });
                        }}
                        className="h-6 px-2 rounded-lg bg-white/95 border border-[#BFDBFE] text-[10px] font-bold text-[#1E3A8A] cursor-pointer shadow-sm"
                      >
                        {AMBIENT_SOUND_PRESETS.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label}
                          </option>
                        ))}
                        {track.customAudioName && (
                          <option value="custom">{track.customAudioName}</option>
                        )}
                      </select>

                      <button
                        type="button"
                        data-testid={`studio-audio-import-btn-${track.id}`}
                        onClick={() => onImportAudioForTrack(track.id)}
                        title="Importer un fichier audio (MP3, WAV, M4A)"
                        className="h-6 px-2 rounded-lg bg-white/90 hover:bg-white border border-[#C6C3BA] text-[10px] font-semibold text-[#1F2421] inline-flex items-center gap-1 cursor-pointer shadow-sm"
                      >
                        <Upload className="w-2.5 h-2.5 text-[#1D4ED8]" />
                        <span className="hidden sm:inline">Importer</span>
                      </button>

                      <label className="h-6 px-2 rounded-lg bg-white/90 border border-[#C6C3BA] inline-flex items-center gap-1.5 text-[9.5px] font-mono font-bold text-[#1F2421] cursor-pointer shadow-sm">
                        <span className="text-[#565C58]">Vol</span>
                        <input
                          type="range"
                          aria-label={`Volume ${track.label}`}
                          data-testid={`studio-audio-volume-slider-${track.id}`}
                          min={0}
                          max={100}
                          step={1}
                          value={track.muted ? 0 : track.volumePct}
                          onChange={(ev) =>
                            onUpdateExtraAudioTrack(track.id, {
                              volumePct: Number(ev.target.value),
                              muted: Number(ev.target.value) === 0,
                            })
                          }
                          className="w-16 sm:w-20 studio-range-mint cursor-pointer"
                        />
                        <span className="tabular-nums w-7 text-right">
                          {track.muted ? '0%' : `${track.volumePct}%`}
                        </span>
                      </label>
                    </div>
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
      )}
    </section>
  );
};
