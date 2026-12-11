import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Film,
  Grid3x3,
  Image as ImageIcon,
  Layers,
  List,
  Loader2,
  Plus,
  Search,
  Shuffle,
  Sparkles,
  Star,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import {
  ContinuousTimeline,
  formatTimeMMSS,
} from '../../utils/mobileVideoStudioUtils';
import { SubtitleCue } from '../../utils/subtitleUtils';
import {
  QURAN_BACKGROUND_ANIMATIONS,
  QURAN_IMAGE_TRANSITIONS,
  QURAN_TRANSITION_CATEGORIES,
  QuranBackgroundAnimationId,
  QuranSlideshowTimingMode,
  QuranTransitionCategory,
  QuranTransitionSelectionMode,
  clampSlideshowIntervalSec,
  clampSlideshowTransitionDurationSec,
  getQuranTransitionLabel,
} from '../../utils/quranImageTransitions';
import { STUDIO_SOLID_BACKGROUNDS } from '../../data/mobileCinematicBackgrounds';
import { QuizAnimatedBgPicker } from './QuizAnimatedBgPicker';
import {
  STUDIO_COLOR_PRESETS,
  StudioColorGradingConfig,
  StudioColorPreset,
  buildPresetThumbnailCssFilter,
} from '../../utils/studioColorGrading';

export type StudioBottomBrowserTab = 'media' | 'effects' | 'transitions';

export type StudioMediaFilterId =
  | 'all'
  | 'custom'
  | 'images'
  | 'videos'
  | 'favorites'
  | 'recent'
  | 'noir'
  | 'blanc'
  | '4k';

export interface StudioBackgroundCardItem {
  id: string;
  name: string;
  url: string;
  thumbUrl: string;
  kind: 'image' | 'video';
  category?: string;
  durationSec?: number;
  isCustom: boolean;
}

interface StudioBottomTimelineDockProps {
  browserTab: StudioBottomBrowserTab;
  onChangeBrowserTab: (tab: StudioBottomBrowserTab) => void;
  timeline: ContinuousTimeline;
  simTimeSec: number;
  onSeek: (sec: number) => void;
  audioWaveformPeaks: number[];
  subtitleCues: SubtitleCue[];
  onOpenSubtitleDrawer: () => void;
  isQuizMode: boolean;
  quizBgId: string;
  onChangeQuizBgId: (id: string) => void;
  quizBgName: string;
  isVoiceNoteMode: boolean;
  bgId: string;
  onSelectSingleBg: (id: string, kind: 'image' | 'video' | 'solid') => void;
  bgSlideshowEnabled: boolean;
  onToggleSlideshowEnabled: (enabled: boolean) => void;
  bgSlideshowIds: string[];
  onChangeSlideshowIds: React.Dispatch<React.SetStateAction<string[]>>;
  resolvedSlideshowItems: Array<{
    id: string;
    name: string;
    url: string;
    thumbUrl: string;
  }>;
  bgSlideshowTimingMode: QuranSlideshowTimingMode;
  onChangeSlideshowTimingMode: (mode: QuranSlideshowTimingMode) => void;
  bgSlideshowIntervalSec: number;
  onChangeSlideshowIntervalSec: (sec: number) => void;
  bgSlideshowTransitionMode: QuranTransitionSelectionMode;
  onChangeSlideshowTransitionMode: (mode: QuranTransitionSelectionMode) => void;
  bgSlideshowTransitionDurationSec: number;
  onChangeSlideshowTransitionDurationSec: (sec: number) => void;
  transitionCategoryFilter: 'all' | QuranTransitionCategory;
  onChangeTransitionCategoryFilter: (cat: 'all' | QuranTransitionCategory) => void;
  bgImageMotion: boolean;
  onToggleBgImageMotion: () => void;
  bgMotionStyle: QuranBackgroundAnimationId;
  onSelectBgMotionStyle: (id: QuranBackgroundAnimationId) => void;
  mediaFilter: StudioMediaFilterId;
  onChangeMediaFilter: (filter: StudioMediaFilterId) => void;
  mediaSearchQuery: string;
  onChangeMediaSearchQuery: (q: string) => void;
  mediaViewMode: 'grid' | 'list';
  onChangeMediaViewMode: (mode: 'grid' | 'list') => void;
  visibleBackgroundCards: StudioBackgroundCardItem[];
  mediaCounts: {
    all: number;
    custom: number;
    images: number;
    videos: number;
    favorites: number;
    recent: number;
  };
  favoriteBgIds: string[];
  onToggleFavoriteBgId: (id: string) => void;
  onRemoveCustomMedia: (id: string) => void;
  onTriggerUploadMedia: () => void;
  isSavingMedia: boolean;
  isLoadingLibrary: boolean;
  activeCustomVideoDurationSec?: number;
  durationMode: 'verses' | 'match_video';
  onChangeDurationMode: (mode: 'verses' | 'match_video') => void;
  baseTimelineDurationSec: number;
  activeMediaKind: 'video' | 'image' | 'solid';
  colorGrading: StudioColorGradingConfig;
  customPresets: StudioColorPreset[];
  onApplyColorPreset: (preset: StudioColorPreset) => void;
  simStatus: 'idle' | 'loading' | 'playing' | 'paused' | 'ended';
}

export const StudioBottomTimelineDock: React.FC<StudioBottomTimelineDockProps> = ({
  browserTab,
  onChangeBrowserTab,
  timeline,
  simTimeSec,
  onSeek,
  audioWaveformPeaks,
  subtitleCues,
  onOpenSubtitleDrawer,
  isQuizMode,
  quizBgId,
  onChangeQuizBgId,
  quizBgName,
  isVoiceNoteMode,
  bgId,
  onSelectSingleBg,
  bgSlideshowEnabled,
  onToggleSlideshowEnabled,
  bgSlideshowIds,
  onChangeSlideshowIds,
  resolvedSlideshowItems,
  bgSlideshowTimingMode,
  onChangeSlideshowTimingMode,
  bgSlideshowIntervalSec,
  onChangeSlideshowIntervalSec,
  bgSlideshowTransitionMode,
  onChangeSlideshowTransitionMode,
  bgSlideshowTransitionDurationSec,
  onChangeSlideshowTransitionDurationSec,
  transitionCategoryFilter,
  onChangeTransitionCategoryFilter,
  bgImageMotion,
  onToggleBgImageMotion,
  bgMotionStyle,
  onSelectBgMotionStyle,
  mediaFilter,
  onChangeMediaFilter,
  mediaSearchQuery,
  onChangeMediaSearchQuery,
  mediaViewMode,
  onChangeMediaViewMode,
  visibleBackgroundCards,
  mediaCounts,
  favoriteBgIds,
  onToggleFavoriteBgId,
  onRemoveCustomMedia,
  onTriggerUploadMedia,
  isSavingMedia,
  isLoadingLibrary,
  activeCustomVideoDurationSec,
  durationMode,
  onChangeDurationMode,
  baseTimelineDurationSec,
  activeMediaKind,
  colorGrading,
  customPresets,
  onApplyColorPreset,
  simStatus,
}) => {
  const [timelineCollapsed, setTimelineCollapsed] = useState(false);
  const [timelineZoom, setTimelineZoom] = useState<1 | 2 | 4>(1);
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

  const allPresets = useMemo(
    () => [...STUDIO_COLOR_PRESETS, ...customPresets],
    [customPresets]
  );

  return (
    <section
      data-testid="studio-bottom-dock"
      aria-label="Timeline et bibliothèque multimédia"
      className="shrink-0 border-t border-[#CECBC2] bg-[#EAE8E1]/95 flex flex-col overflow-hidden"
    >
      {/* Part 1: Compact NLE Multi-Track Timeline */}
      <div className="border-b border-[#D4D1C8] bg-[#E5E2DA]/90">
        <div className="flex items-center justify-between gap-2 px-3 py-1 border-b border-[#D8D5CD]">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-[#1D4ED8] inline-flex items-center gap-1">
              <Film className="w-3.5 h-3.5" />
              <span>Timeline</span>
            </span>
            <span className="text-[10.5px] font-mono text-[#565C58] tabular-nums">
              {formatTimeMMSS(simTimeSec)} / {formatTimeMMSS(totalDur)}
            </span>
            <span className="hidden sm:inline text-[10px] font-semibold text-[#6D736E] tabular-nums">
              • {timeline.segments.length} scène{timeline.segments.length > 1 ? 's' : ''}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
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

        {!timelineCollapsed && (
          <div className="flex min-h-[96px] overflow-x-auto no-scrollbar">
            {/* Track Labels Column */}
            <div className="w-[92px] sm:w-[106px] shrink-0 border-r border-[#D4D1C8] bg-[#EAE8E1] flex flex-col text-[10px] font-bold text-[#4F5551]">
              <div className="h-5 px-2 flex items-center border-b border-[#DCD9D0] text-[9.5px] text-[#6D736E] font-mono">
                TIMECODE
              </div>
              <div className="h-6 px-2 flex items-center justify-between border-b border-[#DCD9D0]">
                <span className="truncate">V2 Sous-titres</span>
                <span className="text-[9px] font-mono text-[#1D4ED8]">{subtitleCues.length}</span>
              </div>
              <div className="h-7 px-2 flex items-center justify-between border-b border-[#DCD9D0]">
                <span className="truncate">V1 Scènes</span>
                <span className="text-[9px] font-mono text-[#565C58]">{timeline.segments.length}</span>
              </div>
              <div className="h-7 px-2 flex items-center justify-between">
                <span className="truncate">A1 Audio</span>
              </div>
            </div>

            {/* Scrollable Multi-Track Canvas */}
            <div className="flex-1 min-w-0 overflow-x-auto no-scrollbar">
              <div
                ref={tracksContainerRef}
                data-testid="studio-timeline-tracks"
                onClick={(e) => seekFromClientX(e.clientX)}
                className="relative h-full cursor-pointer select-none"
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

                {/* Track V2: Subtitles */}
                <div className="relative h-6 border-b border-[#DCD9D0] bg-[#F5F3EE]">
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
                <div className="relative h-7 border-b border-[#DCD9D0] bg-[#EEECE4]">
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

                {/* Track A1: Audio Waveform */}
                <div className="relative h-7 bg-[#F3F1EB] flex items-center px-0.5 gap-[1.5px]">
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
      </div>

      {/* Part 2: Screenshot 1 Bottom Asset / Effects / Transitions Browser */}
      <div
        data-testid="studio-bg-section"
        className="flex flex-col min-h-0"
      >
        {/* Browser Tab Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 border-b border-[#D8D5CD] bg-[#EAE8E1]">
          <div className="flex items-center gap-1">
            {[
              { id: 'media' as const, label: 'Médias' },
              { id: 'effects' as const, label: 'Effets & Animations' },
              { id: 'transitions' as const, label: 'Transitions' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                data-testid={`studio-bottom-tab-${t.id}`}
                onClick={() => onChangeBrowserTab(t.id)}
                className={`h-7 px-3 rounded-full text-[11px] font-bold cursor-pointer transition-all ${
                  browserTab === t.id
                    ? 'studio-pill-mint'
                    : 'studio-pill-raised text-[#4F5551] hover:text-[#1F2421]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {browserTab === 'media' && !isQuizMode && (
            <div className="flex items-center gap-2 flex-wrap">
              {/* Single vs Multi-image */}
              <div
                role="group"
                aria-label="Mode de fond"
                className="grid grid-cols-2 gap-1 p-0.5 rounded-full studio-well-inset text-[10.5px] font-bold"
              >
                <button
                  type="button"
                  data-testid="studio-bg-mode-single"
                  aria-pressed={!bgSlideshowEnabled}
                  onClick={() => onToggleSlideshowEnabled(false)}
                  className={`h-6 px-2.5 rounded-full cursor-pointer transition-all whitespace-nowrap ${
                    !bgSlideshowEnabled
                      ? 'studio-pill-mint'
                      : 'text-[#4F5551] hover:text-[#1F2421]'
                  }`}
                >
                  Fond unique
                </button>
                <button
                  type="button"
                  data-testid="studio-bg-mode-slideshow"
                  aria-pressed={bgSlideshowEnabled}
                  onClick={() => onToggleSlideshowEnabled(true)}
                  className={`h-6 px-2.5 rounded-full cursor-pointer transition-all whitespace-nowrap inline-flex items-center justify-center gap-1 ${
                    bgSlideshowEnabled
                      ? 'studio-pill-mint'
                      : 'text-[#4F5551] hover:text-[#1F2421]'
                  }`}
                >
                  <Layers className="w-3 h-3 shrink-0" />
                  <span>Multi-images</span>
                </button>
              </div>

              {/* Search Media */}
              <div className="relative hidden sm:block">
                <Search className="w-3 h-3 text-[#6D736E] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={mediaSearchQuery}
                  onChange={(e) => onChangeMediaSearchQuery(e.target.value)}
                  placeholder="Rechercher un fond…"
                  className="h-7 w-40 pl-7 pr-2.5 rounded-full studio-input-inset text-[11px] text-[#1F2421] placeholder:text-[#787E7A]"
                />
              </div>

              {/* Grid / List toggle */}
              <div className="hidden md:flex items-center gap-0.5 p-0.5 rounded-lg studio-well-inset">
                <button
                  type="button"
                  onClick={() => onChangeMediaViewMode('grid')}
                  aria-label="Vue grille"
                  className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${
                    mediaViewMode === 'grid'
                      ? 'studio-pill-mint'
                      : 'text-[#565C58]'
                  }`}
                >
                  <Grid3x3 className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onChangeMediaViewMode('list')}
                  aria-label="Vue liste"
                  className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${
                    mediaViewMode === 'list'
                      ? 'studio-pill-mint'
                      : 'text-[#565C58]'
                  }`}
                >
                  <List className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}

          {isQuizMode && browserTab === 'media' && (
            <span className="text-[11px] font-semibold text-[#1D4ED8] truncate">
              {quizBgName}
            </span>
          )}
        </div>

        {/* Browser Body */}
        <div className="max-h-[215px] lg:max-h-[198px] overflow-y-auto no-scrollbar p-2.5">
          {browserTab === 'media' && (
            isQuizMode ? (
              <QuizAnimatedBgPicker
                selectedBgId={quizBgId}
                onSelectBgId={onChangeQuizBgId}
              />
            ) : (
              <div className="flex flex-col md:flex-row gap-2.5">
                {/* Left Sidebar Categories (Screenshot 1 style) */}
                <div className="md:w-[156px] shrink-0 space-y-1">
                  <button
                    type="button"
                    data-testid="studio-upload-media-btn"
                    disabled={isSavingMedia}
                    onClick={onTriggerUploadMedia}
                    className="w-full h-7 px-2.5 rounded-xl studio-pill-mint text-[11px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {isSavingMedia ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>+ Importer</span>
                  </button>

                  <div className="flex md:flex-col gap-1 overflow-x-auto no-scrollbar pt-0.5">
                    {(
                      [
                        { id: 'all', label: 'Tous', count: mediaCounts.all },
                        {
                          id: 'custom',
                          label: 'Mes médias',
                          count: mediaCounts.custom,
                          testId: 'studio-bg-filter-custom',
                        },
                        { id: 'images', label: 'Images', count: mediaCounts.images },
                        { id: 'videos', label: 'Vidéos', count: mediaCounts.videos },
                        { id: 'favorites', label: 'Favoris', count: mediaCounts.favorites },
                        { id: 'recent', label: 'Récents', count: mediaCounts.recent },
                        { id: 'noir', label: 'Noir' },
                        { id: 'blanc', label: 'Blanc' },
                        { id: '4k', label: '4K Ultra' },
                      ] as Array<{
                        id: StudioMediaFilterId;
                        label: string;
                        count?: number;
                        testId?: string;
                      }>
                    ).map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        data-testid={cat.testId}
                        onClick={() => onChangeMediaFilter(cat.id)}
                        className={`h-6 px-2 rounded-lg flex items-center justify-between gap-1.5 text-[10.5px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-all ${
                          mediaFilter === cat.id
                            ? 'bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-[#3B82F6]/45'
                            : 'text-[#4F5551] hover:bg-white/60'
                        }`}
                      >
                        <span>{cat.label}</span>
                        {typeof cat.count === 'number' && (
                          <span className="text-[9.5px] font-mono tabular-nums opacity-75">
                            {cat.count}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Right Media Grid + Solid Swatches + Slideshow Sequence */}
                <div className="flex-1 min-w-0 space-y-2">
                  {/* Solid swatches + video duration toggle */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {!bgSlideshowEnabled && (
                      <div className="flex items-center gap-2">
                        {STUDIO_SOLID_BACKGROUNDS.map((swatch) => {
                          const active = bgId === swatch.id;
                          return (
                            <button
                              key={swatch.id}
                              type="button"
                              aria-label={swatch.name}
                              title={swatch.name}
                              onClick={() => onSelectSingleBg(swatch.id, 'solid')}
                              className={`w-6 h-6 rounded-full cursor-pointer transition-transform shadow-sm ${
                                active
                                  ? 'ring-2 ring-[#2563EB] ring-offset-2 ring-offset-[#EAE8E1] scale-110'
                                  : 'ring-1 ring-[#C2BFB6] hover:scale-105'
                              }`}
                              style={{ backgroundColor: swatch.color }}
                            />
                          );
                        })}
                        {isLoadingLibrary && (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#565C58]" />
                        )}
                      </div>
                    )}

                    {bgSlideshowEnabled && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          data-testid="studio-slideshow-import-btn"
                          disabled={isSavingMedia}
                          onClick={onTriggerUploadMedia}
                          className="h-6 px-2.5 rounded-full studio-pill-mint text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                        >
                          <Upload className="w-3 h-3" />
                          <span>Importer</span>
                        </button>
                        <button
                          type="button"
                          data-testid="studio-slideshow-add-visible-btn"
                          onClick={() => {
                            const visibleImageIds = visibleBackgroundCards
                              .filter((c) => c.kind === 'image')
                              .map((c) => c.id);
                            if (visibleImageIds.length === 0) return;
                            onChangeSlideshowIds((prev) => {
                              const next = [...prev];
                              for (const id of visibleImageIds) {
                                if (!next.includes(id)) next.push(id);
                              }
                              return next;
                            });
                          }}
                          className="h-6 px-2.5 rounded-full studio-pill-raised text-[10.5px] font-semibold text-[#1D4ED8] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Tout sélectionner</span>
                        </button>
                      </div>
                    )}

                    {!bgSlideshowEnabled &&
                      typeof activeCustomVideoDurationSec === 'number' && (
                        <div
                          data-testid="studio-video-duration-mode-panel"
                          className="grid grid-cols-2 gap-1 p-0.5 rounded-full studio-well-inset text-[10.5px] font-semibold"
                        >
                          <button
                            type="button"
                            data-testid="studio-duration-mode-match-video"
                            onClick={() => onChangeDurationMode('match_video')}
                            className={`h-6 px-2 rounded-full cursor-pointer tabular-nums truncate ${
                              durationMode === 'match_video'
                                ? 'studio-pill-mint'
                                : 'text-[#4F5551]'
                            }`}
                          >
                            Vidéo (
                            {activeCustomVideoDurationSec > 0
                              ? formatTimeMMSS(activeCustomVideoDurationSec)
                              : 'auto'}
                            )
                          </button>
                          <button
                            type="button"
                            data-testid="studio-duration-mode-verses"
                            onClick={() => onChangeDurationMode('verses')}
                            className={`h-6 px-2 rounded-full cursor-pointer tabular-nums truncate ${
                              durationMode === 'verses'
                                ? 'studio-pill-mint'
                                : 'text-[#4F5551]'
                            }`}
                          >
                            Versets ({formatTimeMMSS(baseTimelineDurationSec)})
                          </button>
                        </div>
                      )}
                  </div>

                  {/* Cards Strip */}
                  {mediaFilter === 'custom' && mediaCounts.custom === 0 ? (
                    <button
                      type="button"
                      onClick={onTriggerUploadMedia}
                      className="w-full py-6 rounded-2xl studio-input-inset border-dashed border-2 border-[#CFCBC2] hover:border-[#3B82F6] text-center space-y-1 cursor-pointer"
                    >
                      <Upload className="w-4 h-4 text-[#1D4ED8] mx-auto" />
                      <div className="text-xs font-semibold text-[#1F2421]">
                        Importer photo ou vidéo
                      </div>
                    </button>
                  ) : (
                    <div
                      data-testid="studio-backgrounds-strip"
                      className={
                        mediaViewMode === 'list'
                          ? 'grid grid-cols-1 sm:grid-cols-2 gap-1.5'
                          : 'grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 xl:grid-cols-8 gap-2'
                      }
                    >
                      {visibleBackgroundCards.map((bg) => {
                        const slidePos = bgSlideshowEnabled
                          ? bgSlideshowIds.indexOf(bg.id)
                          : -1;
                        const active = bgSlideshowEnabled
                          ? slidePos >= 0
                          : bgId === bg.id;
                        const isFav = favoriteBgIds.includes(bg.id);

                        const handleSelect = () => {
                          if (bgSlideshowEnabled) {
                            if (bg.kind === 'video') {
                              onToggleSlideshowEnabled(false);
                              onSelectSingleBg(bg.id, 'video');
                              return;
                            }
                            onChangeSlideshowIds((prev) =>
                              prev.includes(bg.id)
                                ? prev.filter((id) => id !== bg.id)
                                : [...prev, bg.id]
                            );
                            return;
                          }
                          onSelectSingleBg(bg.id, bg.kind);
                        };

                        if (mediaViewMode === 'list') {
                          return (
                            <div
                              key={bg.id}
                              data-testid={`studio-bg-card-${bg.id}`}
                              onClick={handleSelect}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  handleSelect();
                                }
                              }}
                              className={`flex items-center gap-2 p-1.5 rounded-xl cursor-pointer transition-all ${
                                active
                                  ? 'bg-[#EFF6FF] ring-2 ring-[#2563EB]'
                                  : 'bg-white/80 ring-1 ring-[#D4D1C8] hover:ring-[#3B82F6]/60'
                              }`}
                            >
                              <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-black/10">
                                {bg.kind === 'video' ? (
                                  <video
                                    src={bg.url}
                                    muted
                                    playsInline
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <img
                                    src={bg.thumbUrl || bg.url}
                                    alt={bg.name}
                                    loading="lazy"
                                    className="w-full h-full object-cover"
                                  />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="text-[11px] font-bold text-[#1F2421] truncate">
                                  {bg.name}
                                </div>
                                <div className="text-[9.5px] text-[#565C58] flex items-center gap-1">
                                  <span>{bg.kind === 'video' ? 'Vidéo' : 'Image'}</span>
                                  {bg.durationSec ? (
                                    <span className="font-mono tabular-nums">
                                      • {formatTimeMMSS(bg.durationSec)}
                                    </span>
                                  ) : null}
                                </div>
                              </div>
                              <button
                                type="button"
                                aria-label={
                                  isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'
                                }
                                onClick={(ev) => {
                                  ev.stopPropagation();
                                  onToggleFavoriteBgId(bg.id);
                                }}
                                className="w-6 h-6 rounded-full hover:bg-black/5 flex items-center justify-center cursor-pointer"
                              >
                                <Star
                                  className={`w-3.5 h-3.5 ${
                                    isFav
                                      ? 'fill-[#F59E0B] text-[#F59E0B]'
                                      : 'text-[#787E7A]'
                                  }`}
                                />
                              </button>
                            </div>
                          );
                        }

                        return (
                          <div
                            key={bg.id}
                            onClick={handleSelect}
                            role="button"
                            tabIndex={0}
                            aria-label={bg.name}
                            aria-pressed={active}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleSelect();
                              }
                            }}
                            data-testid={`studio-bg-card-${bg.id}`}
                            className={`group relative aspect-[16/10] rounded-xl overflow-hidden cursor-pointer transition-all ${
                              active
                                ? 'ring-[2.5px] ring-[#2563EB] shadow-[0_4px_12px_rgba(37,99,235,0.3)]'
                                : 'ring-1 ring-[#C6C3BA] hover:ring-[#3B82F6]'
                            }`}
                          >
                            {bg.kind === 'video' ? (
                              <video
                                src={bg.url}
                                muted
                                loop
                                playsInline
                                autoPlay
                                className="absolute inset-0 w-full h-full object-cover"
                              />
                            ) : (
                              <img
                                src={bg.thumbUrl || bg.url}
                                alt={bg.name}
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                className="absolute inset-0 w-full h-full object-cover"
                              />
                            )}

                            <div className="relative z-10 p-1 flex items-start justify-between gap-1">
                              {bg.kind === 'video' ? (
                                <span className="px-1.5 py-0.5 rounded-full bg-white/90 text-[#1E3A8A] text-[9px] font-bold inline-flex items-center gap-0.5 tabular-nums shadow-sm">
                                  <Video className="w-2.5 h-2.5" />
                                  {bg.durationSec ? formatTimeMMSS(bg.durationSec) : ''}
                                </span>
                              ) : bgSlideshowEnabled ? (
                                <span
                                  className={`w-5 h-5 rounded-full flex items-center justify-center shadow-sm ${
                                    slidePos >= 0
                                      ? 'bg-[#2563EB] text-white'
                                      : 'bg-white/85 text-[#4F5551]'
                                  }`}
                                >
                                  {slidePos >= 0 ? (
                                    <Check className="w-3 h-3 stroke-[2.75]" />
                                  ) : (
                                    <Plus className="w-3 h-3" />
                                  )}
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  data-testid={`studio-bg-multi-toggle-${bg.id}`}
                                  aria-label={`Ajouter ${bg.name} en sélection multiple`}
                                  title="Sélectionner plusieurs images"
                                  onClick={(ev) => {
                                    ev.stopPropagation();
                                    onToggleSlideshowEnabled(true);
                                    onChangeSlideshowIds((prev) =>
                                      prev.includes(bg.id) ? prev : [...prev, bg.id]
                                    );
                                  }}
                                  className="w-5 h-5 rounded-full bg-white/85 hover:bg-[#2563EB] hover:text-white text-[#1E3A8A] flex items-center justify-center cursor-pointer shadow-sm transition-colors"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              )}

                              <div className="flex items-center gap-0.5">
                                <button
                                  type="button"
                                  aria-label={
                                    isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'
                                  }
                                  onClick={(ev) => {
                                    ev.stopPropagation();
                                    onToggleFavoriteBgId(bg.id);
                                  }}
                                  className={`w-5 h-5 rounded-full bg-white/85 flex items-center justify-center cursor-pointer shadow-sm transition-opacity ${
                                    isFav
                                      ? 'opacity-100'
                                      : 'opacity-0 group-hover:opacity-100'
                                  }`}
                                >
                                  <Star
                                    className={`w-2.5 h-2.5 ${
                                      isFav
                                        ? 'fill-[#F59E0B] text-[#F59E0B]'
                                        : 'text-[#4F5551]'
                                    }`}
                                  />
                                </button>

                                {bg.isCustom && (
                                  <button
                                    type="button"
                                    aria-label={`Supprimer ${bg.name}`}
                                    onClick={(ev) => {
                                      ev.stopPropagation();
                                      onRemoveCustomMedia(bg.id);
                                    }}
                                    className="w-5 h-5 rounded-full bg-white/90 text-[#9B3431] hover:bg-[#FEE2E2] flex items-center justify-center cursor-pointer shadow-sm"
                                  >
                                    <Trash2 className="w-2.5 h-2.5" />
                                  </button>
                                )}
                              </div>
                            </div>

                            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent px-1.5 py-1">
                              <div className="text-[9.5px] font-semibold text-white truncate">
                                {bg.name}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Multi-Image Sequence Strip */}
                  {bgSlideshowEnabled && (
                    <div
                      data-testid="studio-slideshow-panel"
                      className="rounded-xl studio-input-inset p-2.5 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#1F2421]">
                          Séquence Multi-images ({resolvedSlideshowItems.length})
                        </span>
                        <div className="flex items-center gap-1">
                          {resolvedSlideshowItems.length >= 2 && (
                            <button
                              type="button"
                              data-testid="studio-slideshow-shuffle-btn"
                              aria-label="Mélanger l'ordre des images"
                              onClick={() => {
                                onChangeSlideshowIds((prev) => {
                                  const copy = [...prev];
                                  for (let i = copy.length - 1; i > 0; i--) {
                                    const j = Math.floor(Math.random() * (i + 1));
                                    [copy[i], copy[j]] = [copy[j], copy[i]];
                                  }
                                  return copy;
                                });
                              }}
                              className="w-6 h-6 rounded-full studio-pill-raised text-[#4F5551] flex items-center justify-center cursor-pointer"
                            >
                              <Shuffle className="w-3 h-3" />
                            </button>
                          )}
                          {resolvedSlideshowItems.length > 0 && (
                            <button
                              type="button"
                              data-testid="studio-slideshow-clear-btn"
                              aria-label="Vider la séquence d'images"
                              onClick={() => onChangeSlideshowIds([])}
                              className="w-6 h-6 rounded-full studio-pill-raised text-[#9B3431] flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>

                      {resolvedSlideshowItems.length === 0 ? (
                        <div className="text-[10.5px] text-[#565C58] text-center py-2">
                          Cliquez sur plusieurs images ci-dessus pour créer un diaporama.
                        </div>
                      ) : (
                        <div
                          data-testid="studio-slideshow-sequence"
                          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
                        >
                          {resolvedSlideshowItems.map((item, idx) => (
                            <div
                              key={`${item.id}-${idx}`}
                              className="shrink-0 w-[62px] rounded-lg bg-white/90 ring-1 ring-[#C6C3BA] p-1 space-y-1"
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  if (simStatus === 'playing') return;
                                  const n = resolvedSlideshowItems.length;
                                  const targetSec =
                                    bgSlideshowTimingMode === 'interval'
                                      ? Math.min(totalDur - 0.1, idx * bgSlideshowIntervalSec + 0.1)
                                      : Math.min(
                                          totalDur - 0.1,
                                          (idx / Math.max(1, n)) * totalDur + 0.05
                                        );
                                  onSeek(Math.max(0, targetSec));
                                }}
                                className="w-full aspect-[4/3] rounded overflow-hidden block cursor-pointer"
                              >
                                <img
                                  src={item.thumbUrl || item.url}
                                  alt={item.name}
                                  className="w-full h-full object-cover"
                                />
                              </button>
                              <div className="flex items-center justify-between">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  aria-label="Déplacer à gauche"
                                  onClick={() => {
                                    onChangeSlideshowIds((prev) => {
                                      if (idx <= 0 || idx >= prev.length) return prev;
                                      const copy = [...prev];
                                      [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                                      return copy;
                                    });
                                  }}
                                  className="w-4 h-4 rounded-full hover:bg-[#EAE8E1] disabled:opacity-30 flex items-center justify-center cursor-pointer"
                                >
                                  <ChevronLeft className="w-2.5 h-2.5" />
                                </button>
                                <button
                                  type="button"
                                  aria-label="Retirer"
                                  onClick={() =>
                                    onChangeSlideshowIds((prev) =>
                                      prev.filter((_, i) => i !== idx)
                                    )
                                  }
                                  className="w-4 h-4 rounded-full hover:bg-[#FEE2E2] text-[#9B3431] flex items-center justify-center cursor-pointer"
                                >
                                  <X className="w-2.5 h-2.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === resolvedSlideshowItems.length - 1}
                                  aria-label="Déplacer à droite"
                                  onClick={() => {
                                    onChangeSlideshowIds((prev) => {
                                      if (idx < 0 || idx >= prev.length - 1) return prev;
                                      const copy = [...prev];
                                      [copy[idx], copy[idx + 1]] = [copy[idx + 1], copy[idx]];
                                      return copy;
                                    });
                                  }}
                                  className="w-4 h-4 rounded-full hover:bg-[#EAE8E1] disabled:opacity-30 flex items-center justify-center cursor-pointer"
                                >
                                  <ChevronRight className="w-2.5 h-2.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )
          )}

          {browserTab === 'effects' && (
            <div className="space-y-3">
              {/* Quick LUT Preset Chips */}
              <div className="space-y-1.5">
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#565C58]">
                  Looks &amp; LUTs rapides
                </div>
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                  {allPresets.map((preset) => {
                    const active = colorGrading.presetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onApplyColorPreset(preset)}
                        className={`shrink-0 px-2.5 py-1.5 rounded-xl flex items-center gap-2 text-left cursor-pointer transition-all ${
                          active
                            ? 'studio-pill-mint'
                            : 'bg-white/85 ring-1 ring-[#D4D1C8] text-[#1F2421] hover:ring-[#3B82F6]'
                        }`}
                      >
                        <span
                          className="w-5 h-5 rounded-md ring-1 ring-black/15 shrink-0"
                          style={{
                            background: preset.swatchGradient,
                            filter: buildPresetThumbnailCssFilter(preset),
                          }}
                        />
                        <span className="text-[11px] font-bold whitespace-nowrap">
                          {preset.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Background Motion Animations */}
              {activeMediaKind === 'image' && (
                <div
                  data-testid="studio-bg-animations-panel"
                  className="pt-2 border-t border-[#D4D1C8] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#1F2421] inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#1D4ED8]" />
                      <span>Animations du fond ({QURAN_BACKGROUND_ANIMATIONS.length})</span>
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={bgImageMotion}
                      data-testid="studio-bg-motion-checkbox"
                      onClick={onToggleBgImageMotion}
                      className={`h-6 px-2.5 rounded-full text-[10.5px] font-bold cursor-pointer inline-flex items-center gap-1 ${
                        bgImageMotion
                          ? 'studio-pill-mint'
                          : 'studio-pill-raised text-[#4F5551]'
                      }`}
                    >
                      {bgImageMotion && <Check className="w-3 h-3" />}
                      <span>{bgImageMotion ? 'Activée' : 'Désactivée'}</span>
                    </button>
                  </div>

                  <div
                    data-testid="studio-bg-animations-grid"
                    className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-1.5"
                  >
                    {QURAN_BACKGROUND_ANIMATIONS.map((anim) => {
                      const isCurrent = bgMotionStyle === anim.id;
                      const isHighlighted = bgImageMotion && isCurrent;
                      return (
                        <button
                          key={anim.id}
                          type="button"
                          data-testid={`studio-bg-anim-${anim.id}`}
                          aria-pressed={isHighlighted}
                          onClick={() => onSelectBgMotionStyle(anim.id)}
                          className={`p-2 rounded-xl text-left cursor-pointer transition-all ${
                            isHighlighted
                              ? 'studio-pill-mint'
                              : isCurrent
                              ? 'bg-white ring-2 ring-[#3B82F6]/65 text-[#1F2421]'
                              : 'bg-white/80 hover:bg-white ring-1 ring-[#D4D1C8] text-[#1F2421]'
                          }`}
                        >
                          <div className="text-[11px] font-bold truncate">
                            {anim.label}
                          </div>
                          <div className="text-[9.5px] opacity-75 truncate mt-0.5">
                            {anim.description}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {browserTab === 'transitions' && (
            <div className="space-y-2.5">
              {/* Slideshow Timing + Mode Row */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-bold text-[#1F2421] inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#1D4ED8]" />
                    <span>Rythme:</span>
                  </span>
                  <div className="grid grid-cols-3 gap-1 p-0.5 rounded-full studio-well-inset text-[10.5px] font-semibold">
                    {[
                      { id: 'even' as const, label: 'Uniforme' },
                      { id: 'per_verse' as const, label: 'Par verset' },
                      { id: 'interval' as const, label: 'Intervalle' },
                    ].map((modeOpt) => (
                      <button
                        key={modeOpt.id}
                        type="button"
                        data-testid={`studio-slideshow-timing-${modeOpt.id}`}
                        onClick={() => onChangeSlideshowTimingMode(modeOpt.id)}
                        className={`h-6 px-2.5 rounded-full cursor-pointer ${
                          bgSlideshowTimingMode === modeOpt.id
                            ? 'studio-pill-mint'
                            : 'text-[#4F5551]'
                        }`}
                      >
                        {modeOpt.label}
                      </button>
                    ))}
                  </div>

                  {bgSlideshowTimingMode === 'interval' && (
                    <label className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold">
                      <input
                        type="range"
                        data-testid="studio-slideshow-interval-slider"
                        min={2}
                        max={30}
                        step={0.5}
                        value={bgSlideshowIntervalSec}
                        onChange={(e) =>
                          onChangeSlideshowIntervalSec(
                            clampSlideshowIntervalSec(Number(e.target.value))
                          )
                        }
                        className="w-20 studio-range-mint cursor-pointer"
                      />
                      <span className="font-mono font-bold tabular-nums">
                        {bgSlideshowIntervalSec}s
                      </span>
                    </label>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <div className="grid grid-cols-3 gap-1 p-0.5 rounded-full studio-well-inset text-[10.5px] font-semibold">
                    <button
                      type="button"
                      data-testid="studio-transition-mode-auto-cycle"
                      onClick={() => onChangeSlideshowTransitionMode('auto_cycle')}
                      className={`h-6 px-2 rounded-full cursor-pointer ${
                        bgSlideshowTransitionMode === 'auto_cycle'
                          ? 'studio-pill-mint'
                          : 'text-[#4F5551]'
                      }`}
                    >
                      Cycle fluide
                    </button>
                    <button
                      type="button"
                      data-testid="studio-transition-mode-auto-random"
                      onClick={() => onChangeSlideshowTransitionMode('auto_random')}
                      className={`h-6 px-2 rounded-full cursor-pointer ${
                        bgSlideshowTransitionMode === 'auto_random'
                          ? 'studio-pill-mint'
                          : 'text-[#4F5551]'
                      }`}
                    >
                      Aléatoire
                    </button>
                    <button
                      type="button"
                      data-testid="studio-transition-mode-fixed"
                      onClick={() => {
                        if (
                          bgSlideshowTransitionMode === 'auto_cycle' ||
                          bgSlideshowTransitionMode === 'auto_random'
                        ) {
                          onChangeSlideshowTransitionMode('silk_crossfade');
                        }
                      }}
                      className={`h-6 px-2 rounded-full cursor-pointer ${
                        bgSlideshowTransitionMode !== 'auto_cycle' &&
                        bgSlideshowTransitionMode !== 'auto_random'
                          ? 'studio-pill-mint'
                          : 'text-[#4F5551]'
                      }`}
                    >
                      Au choix
                    </button>
                  </div>

                  <label className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold">
                    <span className="text-[#565C58]">Douceur</span>
                    <input
                      type="range"
                      data-testid="studio-slideshow-transition-duration-slider"
                      min={0.4}
                      max={4.0}
                      step={0.1}
                      value={bgSlideshowTransitionDurationSec}
                      onChange={(e) =>
                        onChangeSlideshowTransitionDurationSec(
                          clampSlideshowTransitionDurationSec(Number(e.target.value))
                        )
                      }
                      className="w-20 studio-range-mint cursor-pointer"
                    />
                    <span className="font-mono font-bold tabular-nums">
                      {bgSlideshowTransitionDurationSec.toFixed(1)}s
                    </span>
                  </label>
                </div>
              </div>

              {/* Category Chips + Active Label */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1 text-[10px] font-semibold">
                  {QURAN_TRANSITION_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => onChangeTransitionCategoryFilter(cat.id)}
                      className={`h-6 px-2.5 rounded-full cursor-pointer ${
                        transitionCategoryFilter === cat.id
                          ? 'studio-pill-mint'
                          : 'studio-pill-raised text-[#4F5551]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
                <span className="text-[10.5px] font-semibold text-[#1D4ED8]">
                  {getQuranTransitionLabel(bgSlideshowTransitionMode)}
                </span>
              </div>

              {/* Transitions Grid */}
              <div
                data-testid="studio-transitions-grid"
                className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-1.5"
              >
                {QURAN_IMAGE_TRANSITIONS.filter(
                  (tr) =>
                    transitionCategoryFilter === 'all' ||
                    tr.category === transitionCategoryFilter
                ).map((tr) => {
                  const selected = bgSlideshowTransitionMode === tr.id;
                  return (
                    <button
                      key={tr.id}
                      type="button"
                      data-testid={`studio-transition-item-${tr.id}`}
                      aria-pressed={selected}
                      onClick={() => {
                        onChangeSlideshowTransitionMode(tr.id);
                        if (
                          simStatus !== 'playing' &&
                          resolvedSlideshowItems.length >= 2
                        ) {
                          const cutEnd =
                            bgSlideshowTimingMode === 'per_verse' &&
                            timeline.segments.length >= 2
                              ? timeline.segments[0].endSec
                              : bgSlideshowTimingMode === 'interval'
                              ? Math.min(totalDur, bgSlideshowIntervalSec)
                              : totalDur / resolvedSlideshowItems.length;
                          const effDur = Math.min(
                            bgSlideshowTransitionDurationSec,
                            cutEnd * 0.45
                          );
                          const previewMidSec = Math.max(0, cutEnd - effDur * 0.5);
                          onSeek(previewMidSec);
                        }
                      }}
                      className={`px-2 py-1.5 rounded-xl text-left cursor-pointer transition-all ${
                        selected
                          ? 'studio-pill-mint'
                          : 'bg-white/85 hover:bg-white ring-1 ring-[#D4D1C8] text-[#1F2421]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10.5px] font-bold truncate">
                          {tr.label}
                        </span>
                        {selected && <Check className="w-3 h-3 shrink-0" />}
                      </div>
                      <div className="text-[9px] opacity-75 truncate mt-0.5">
                        {tr.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
