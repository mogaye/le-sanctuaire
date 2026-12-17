import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bell,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Grid3x3,
  Image as ImageIcon,
  Layers,
  List,
  Loader2,
  Music,
  Palette,
  Plus,
  Search,
  Shuffle,
  Sparkles,
  Square,
  Star,
  Trash2,
  Upload,
  Video,
  Volume2,
  Wand2,
  X,
} from 'lucide-react';
import { StudioCategoryBar } from './StudioCategoryAccordion';
import {
  ContinuousTimeline,
  formatTimeMMSS,
} from '../../utils/mobileVideoStudioUtils';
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
import {
  AMBIENT_SOUND_CATEGORIES,
  AMBIENT_SOUND_PRESETS,
  AmbientSoundCategory,
  AmbientSoundPresetId,
  StudioExtraAudioTrack,
  previewAmbientSound,
  stopPreviewAmbientSound,
} from '../../utils/studioAmbientAudio';
import {
  STUDIO_SFX_CATEGORIES,
  STUDIO_SFX_PRESETS,
  StudioSfxCategory,
  StudioSfxId,
  generateSfxWaveformPeaks,
  previewSfxSound,
  stopPreviewSfxSound,
} from '../../utils/studioSoundEffects';
import {
  VOICE_EFFECT_CATEGORIES,
  VOICE_EFFECT_PRESETS,
  VoiceEffectPresetId,
} from '../../utils/studioVoiceEffects';
import type { ImportedVoiceAudioItem } from '../../utils/voiceNoteUtils';

const cachedSfxPeaks = new Map<StudioSfxId, number[]>();
function getCachedSfxPeaks(id: StudioSfxId): number[] {
  let peaks = cachedSfxPeaks.get(id);
  if (!peaks) {
    peaks = generateSfxWaveformPeaks(id, 18);
    cachedSfxPeaks.set(id, peaks);
  }
  return peaks;
}

export type StudioBottomBrowserTab = 'media' | 'audio' | 'effects' | 'transitions';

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

export interface StudioMediaBrowserPanelProps {
  browserTab: StudioBottomBrowserTab;
  onChangeBrowserTab: (tab: StudioBottomBrowserTab) => void;
  timeline: ContinuousTimeline;
  onSeek: (sec: number) => void;
  isQuizMode: boolean;
  quizBgId: string;
  onChangeQuizBgId: (id: string) => void;
  quizBgName: string;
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
  // Multi-track Audio / 40 SFX Library
  simTimeSec: number;
  extraAudioTracks: StudioExtraAudioTrack[];
  targetAudioTrackId: string | null;
  onChangeTargetAudioTrackId: (id: string | null) => void;
  onCreateNewAudioTrack: () => string;
  onInsertSfxClip: (
    trackId: string | null,
    sfxId: StudioSfxId,
    startSec: number,
    durationSec?: number,
    voiceEffectId?: VoiceEffectPresetId
  ) => void;
  onInsertAmbientClip: (
    trackId: string | null,
    presetId: AmbientSoundPresetId,
    startSec: number,
    durationSec?: number,
    voiceEffectId?: VoiceEffectPresetId
  ) => void;
  onTriggerImportAudio: (
    trackId: string | null,
    startSec: number,
    voiceEffectId?: VoiceEffectPresetId
  ) => void;
  voiceAudioLibrary?: ImportedVoiceAudioItem[];
  onInsertVoiceLibraryClip?: (
    trackId: string | null,
    item: ImportedVoiceAudioItem,
    startSec: number,
    durationSec?: number,
    voiceEffectId?: VoiceEffectPresetId
  ) => void;
  extraAudioImportError?: string | null;
  onClearExtraAudioImportError?: () => void;
  onTriggerImportImageOverlay?: () => void;
  onInsertImageOverlay?: (url: string, label: string, startSec?: number) => void;
  imageOverlaysCount?: number;
}

export const StudioMediaBrowserPanel: React.FC<StudioMediaBrowserPanelProps> = ({
  browserTab,
  onChangeBrowserTab,
  timeline,
  onSeek,
  isQuizMode,
  quizBgId,
  onChangeQuizBgId,
  quizBgName,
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
  simTimeSec,
  extraAudioTracks,
  targetAudioTrackId,
  onChangeTargetAudioTrackId,
  onCreateNewAudioTrack,
  onInsertSfxClip,
  onInsertAmbientClip,
  onTriggerImportAudio,
  voiceAudioLibrary = [],
  onInsertVoiceLibraryClip,
  extraAudioImportError,
  onClearExtraAudioImportError,
  onTriggerImportImageOverlay,
  onInsertImageOverlay,
  imageOverlaysCount = 0,
}) => {
  const totalDur = Math.max(1, timeline.totalDurationSec || 1);
  const [openCategory, setOpenCategory] = useState<string | null>(null);
  const toggleCategory = (id: string) =>
    setOpenCategory((prev) => (prev === id ? null : id));

  const [sfxCategoryFilter, setSfxCategoryFilter] = useState<'all' | StudioSfxCategory>('all');
  const [sfxSearchQuery, setSfxSearchQuery] = useState<string>('');
  const [visibleSfxLimit, setVisibleSfxLimit] = useState<number>(36);
  const [previewingSfxId, setPreviewingSfxId] = useState<StudioSfxId | null>(null);
  const [ambientCategoryFilter, setAmbientCategoryFilter] = useState<'all' | AmbientSoundCategory>('all');
  const [ambientSearchQuery, setAmbientSearchQuery] = useState<string>('');
  const [previewingAmbientId, setPreviewingAmbientId] = useState<AmbientSoundPresetId | null>(null);
  const [insertStartSecInput, setInsertStartSecInput] = useState<string>('0');
  const [syncInsertWithCursor, setSyncInsertWithCursor] = useState<boolean>(true);
  const [customSfxDurationInput, setCustomSfxDurationInput] = useState<string>('');
  const [importVoiceEffectId, setImportVoiceEffectId] = useState<VoiceEffectPresetId>('original');

  useEffect(() => {
    if (syncInsertWithCursor) {
      setInsertStartSecInput(String(Number((simTimeSec || 0).toFixed(2))));
    }
  }, [simTimeSec, syncInsertWithCursor]);

  useEffect(() => {
    setOpenCategory(null);
  }, [browserTab, isQuizMode]);

  useEffect(() => {
    setVisibleSfxLimit(36);
  }, [sfxCategoryFilter, sfxSearchQuery]);

  useEffect(() => {
    return () => {
      stopPreviewSfxSound();
      stopPreviewAmbientSound();
    };
  }, []);

  const filteredSfxPresets = useMemo(() => {
    const q = sfxSearchQuery.trim().toLowerCase();
    return STUDIO_SFX_PRESETS.filter((item) => {
      if (sfxCategoryFilter !== 'all' && item.category !== sfxCategoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [sfxCategoryFilter, sfxSearchQuery]);

  const visibleSfxPresets = useMemo(
    () => filteredSfxPresets.slice(0, visibleSfxLimit),
    [filteredSfxPresets, visibleSfxLimit]
  );

  const filteredAmbientPresets = useMemo(() => {
    const q = ambientSearchQuery.trim().toLowerCase();
    return AMBIENT_SOUND_PRESETS.filter((item) => {
      if (ambientCategoryFilter !== 'all' && item.category !== ambientCategoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tone.toLowerCase().includes(q)
      );
    });
  }, [ambientCategoryFilter, ambientSearchQuery]);

  const resolvedInsertStartSec = useMemo(() => {
    const n = Number(insertStartSecInput.replace(',', '.'));
    if (!Number.isFinite(n) || n < 0) return 0;
    return Math.min(Math.max(0, totalDur - 0.15), Number(n.toFixed(2)));
  }, [insertStartSecInput, totalDur]);

  const resolvedCustomDurationSec = useMemo(() => {
    const trimmed = customSfxDurationInput.trim();
    if (!trimmed) return undefined;
    const n = Number(trimmed.replace(',', '.'));
    if (!Number.isFinite(n) || n < 0.15) return undefined;
    return Number(n.toFixed(2));
  }, [customSfxDurationInput]);

  const allPresets = useMemo(
    () => [...STUDIO_COLOR_PRESETS, ...customPresets],
    [customPresets]
  );

  const activePresetName =
    allPresets.find((p) => p.id === colorGrading.presetId)?.name || 'Personnalisé';
  const activeMotionLabel =
    QURAN_BACKGROUND_ANIMATIONS.find((a) => a.id === bgMotionStyle)?.label || bgMotionStyle;
  const activeSolidSwatch = STUDIO_SOLID_BACKGROUNDS.find((s) => s.id === bgId);
  const timingSummary =
    bgSlideshowTimingMode === 'even'
      ? 'Uniforme'
      : bgSlideshowTimingMode === 'per_verse'
      ? 'Par verset'
      : `Toutes les ${bgSlideshowIntervalSec}s`;

  return (
    <div data-testid="studio-bg-section" className="space-y-3">
      {/* Sub-Tabs Header: Médias / Sons & SFX / Animations / Transitions */}
      <div className="grid grid-cols-4 gap-1 p-0.5 rounded-full studio-well-inset text-[10px] font-bold">
        {[
          { id: 'media' as const, label: 'Médias' },
          { id: 'audio' as const, label: 'Sons & SFX' },
          { id: 'effects' as const, label: 'Anim.' },
          { id: 'transitions' as const, label: 'Transit.' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            data-testid={`studio-bottom-tab-${t.id}`}
            onClick={() => onChangeBrowserTab(t.id)}
            className={`h-7 px-1.5 rounded-full cursor-pointer transition-all truncate ${
              browserTab === t.id
                ? 'studio-pill-mint'
                : 'text-[#4F5551] hover:text-[#1F2421]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ==================== SUB-TAB: MEDIA ==================== */}
      {browserTab === 'media' &&
        (isQuizMode ? (
          <div className="space-y-2.5">
            {onTriggerImportImageOverlay && (
              <div className="rounded-2xl studio-input-inset p-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-[#1F2421]">
                    Images libres sur la vidéo ({imageOverlaysCount})
                  </div>
                  <div className="text-[9.5px] text-[#565C58] truncate">
                    Placez n’importe quelle image à n’importe quel moment et durée.
                  </div>
                </div>
                <button
                  type="button"
                  data-testid="studio-import-image-overlay-btn"
                  onClick={onTriggerImportImageOverlay}
                  className="h-7 px-2.5 rounded-full studio-pill-mint text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>+ Image</span>
                </button>
              </div>
            )}
            <StudioCategoryBar
              id="quiz_bg_picker"
              title="Choisir le fond animé du quiz"
              summary={`Fond actif : ${quizBgName}`}
              icon={Sparkles}
              isOpen={openCategory === 'quiz_bg_picker'}
              onToggle={() => toggleCategory('quiz_bg_picker')}
            >
              <div className="text-[11px] font-bold text-[#1D4ED8] truncate">
                Fond actif : {quizBgName}
              </div>
              <QuizAnimatedBgPicker
                selectedBgId={quizBgId}
                onSelectBgId={onChangeQuizBgId}
              />
            </StudioCategoryBar>
          </div>
        ) : (
          <div className="space-y-2.5">
            <StudioCategoryBar
              id="media_mode_import"
              title="Importer un média ou gérer le diaporama"
              summary={`${
                bgSlideshowEnabled
                  ? `Diaporama multi-images (${resolvedSlideshowItems.length})`
                  : 'Fond unique'
              }${
                typeof activeCustomVideoDurationSec === 'number'
                  ? ` • Durée ${durationMode === 'match_video' ? 'vidéo' : 'versets'}`
                  : ''
              }`}
              icon={Upload}
              isOpen={openCategory === 'media_mode_import'}
              onToggle={() => toggleCategory('media_mode_import')}
            >
              {/* Import + Single / Multi-image Switch + Free Image Overlay */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  data-testid="studio-upload-media-btn"
                  disabled={isSavingMedia}
                  onClick={onTriggerUploadMedia}
                  className="h-7 px-2.5 rounded-full studio-pill-mint text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-60 shrink-0"
                >
                  {isSavingMedia ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>+ Fond</span>
                </button>

                {onTriggerImportImageOverlay && (
                  <button
                    type="button"
                    data-testid="studio-import-image-overlay-btn"
                    onClick={onTriggerImportImageOverlay}
                    title="Ajouter une image libre n'importe où sur la vidéo et à n'importe quelle durée"
                    className="h-7 px-2.5 rounded-full studio-pill-raised text-[11px] font-bold text-[#1D4ED8] inline-flex items-center justify-center gap-1 cursor-pointer shrink-0"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>+ Image libre{imageOverlaysCount > 0 ? ` (${imageOverlaysCount})` : ''}</span>
                  </button>
                )}

                <div
                  role="group"
                  aria-label="Mode de fond"
                  className="flex-1 min-w-0 grid grid-cols-2 gap-0.5 p-0.5 rounded-full studio-well-inset text-[10px] font-bold"
                >
                  <button
                    type="button"
                    data-testid="studio-bg-mode-single"
                    aria-pressed={!bgSlideshowEnabled}
                    onClick={() => onToggleSlideshowEnabled(false)}
                    className={`h-6 px-1.5 rounded-full cursor-pointer transition-all truncate ${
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
                    className={`h-6 px-1.5 rounded-full cursor-pointer transition-all truncate inline-flex items-center justify-center gap-1 ${
                      bgSlideshowEnabled
                        ? 'studio-pill-mint'
                        : 'text-[#4F5551] hover:text-[#1F2421]'
                    }`}
                  >
                    <Layers className="w-3 h-3 shrink-0" />
                    <span>Multi</span>
                  </button>
                </div>
              </div>

              {!bgSlideshowEnabled && typeof activeCustomVideoDurationSec === 'number' && (
                <div
                  data-testid="studio-video-duration-mode-panel"
                  className="grid grid-cols-2 gap-1 p-0.5 rounded-full studio-well-inset text-[10px] font-semibold w-full"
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

              {bgSlideshowEnabled && (
                <div className="space-y-2">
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

                  <div
                    data-testid="studio-slideshow-panel"
                    className="rounded-xl studio-input-inset p-2 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10.5px] font-bold text-[#1F2421]">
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
                      <div className="text-[10px] text-[#565C58] text-center py-1.5">
                        Cliquez sur plusieurs images dans la bibliothèque pour créer un diaporama.
                      </div>
                    ) : (
                      <div
                        data-testid="studio-slideshow-sequence"
                        className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
                      >
                        {resolvedSlideshowItems.map((item, idx) => (
                          <div
                            key={`${item.id}-${idx}`}
                            className="shrink-0 w-[60px] rounded-lg bg-white/90 ring-1 ring-[#C6C3BA] p-1 space-y-1"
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
                </div>
              )}
            </StudioCategoryBar>

            {!bgSlideshowEnabled && (
              <StudioCategoryBar
                id="media_solid_colors"
                title="Mettre une couleur unie en fond"
                summary={
                  activeSolidSwatch
                    ? `Couleur active : ${activeSolidSwatch.name}`
                    : `${STUDIO_SOLID_BACKGROUNDS.length} couleurs unies disponibles`
                }
                icon={Palette}
                isOpen={openCategory === 'media_solid_colors'}
                onToggle={() => toggleCategory('media_solid_colors')}
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  {STUDIO_SOLID_BACKGROUNDS.map((swatch) => {
                    const active = bgId === swatch.id;
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        aria-label={swatch.name}
                        title={swatch.name}
                        onClick={() => onSelectSingleBg(swatch.id, 'solid')}
                        className={`w-7 h-7 rounded-full cursor-pointer transition-transform shadow-sm ${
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
              </StudioCategoryBar>
            )}

            <StudioCategoryBar
              id="media_library"
              title="Choisir une image ou vidéo dans la bibliothèque"
              summary={`${visibleBackgroundCards.length} média(s) affiché(s) • ${mediaCounts.custom} importé(s)`}
              icon={Video}
              isOpen={openCategory === 'media_library'}
              onToggle={() => toggleCategory('media_library')}
            >
              {/* Search + Grid/List */}
              <div className="flex items-center gap-1.5">
              <div className="relative flex-1 min-w-0">
                <Search className="w-3 h-3 text-[#6D736E] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={mediaSearchQuery}
                  onChange={(e) => onChangeMediaSearchQuery(e.target.value)}
                  placeholder="Rechercher un fond…"
                  className="w-full h-7 pl-7 pr-2.5 rounded-full studio-input-inset text-[11px] text-[#1F2421] placeholder:text-[#787E7A]"
                />
              </div>

              <div className="flex items-center gap-0.5 p-0.5 rounded-lg studio-well-inset shrink-0">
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

            {/* Category Filter Chips */}
            <div className="flex flex-wrap gap-1">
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
                  className={`h-6 px-2 rounded-full inline-flex items-center gap-1 text-[10px] font-semibold cursor-pointer whitespace-nowrap transition-all ${
                    mediaFilter === cat.id
                      ? 'bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-[#3B82F6]/60'
                      : 'bg-white/70 text-[#4F5551] ring-1 ring-[#D4D1C8] hover:bg-white'
                  }`}
                >
                  <span>{cat.label}</span>
                  {typeof cat.count === 'number' && (
                    <span className="text-[9px] font-mono tabular-nums opacity-75">
                      {cat.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Media Cards Grid / List */}
            {mediaFilter === 'custom' && mediaCounts.custom === 0 ? (
              <button
                type="button"
                onClick={onTriggerUploadMedia}
                className="w-full py-6 rounded-2xl studio-input-inset border-dashed border-2 border-[#CFCBC2] hover:border-[#3B82F6] text-center space-y-1 cursor-pointer"
              >
                <Upload className="w-4 h-4 text-[#1D4ED8] mx-auto" />
                <div className="text-xs font-semibold text-[#1F2421]">
                  Aucun média choisi pour cette vidéo
                </div>
                <div className="text-[10.5px] text-[#565C58]">
                  Sélectionnez-en dans le Hub (ou cliquez ici pour importer)
                </div>
              </button>
            ) : visibleBackgroundCards.length === 0 ? (
              <div className="py-6 rounded-2xl studio-input-inset text-center text-[11px] text-[#565C58]">
                Aucun média trouvé pour ce filtre.
              </div>
            ) : (
              <div
                data-testid="studio-backgrounds-strip"
                className={
                  mediaViewMode === 'list'
                    ? 'grid grid-cols-1 gap-1.5'
                    : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2'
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
                        <div className="flex items-center gap-1 shrink-0">
                          {bg.kind === 'image' && onInsertImageOverlay && (
                            <button
                              type="button"
                              title="Incruster sur la vidéo au curseur"
                              onClick={(ev) => {
                                ev.stopPropagation();
                                onInsertImageOverlay(bg.url, bg.name, simTimeSec);
                              }}
                              className="h-6 px-1.5 rounded-full studio-pill-raised text-[9.5px] font-bold text-[#1D4ED8] inline-flex items-center gap-0.5 cursor-pointer"
                            >
                              <ImageIcon className="w-3 h-3" />
                              <span>Incruster</span>
                            </button>
                          )}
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
                          {bg.kind === 'image' && onInsertImageOverlay && (
                            <button
                              type="button"
                              data-testid={`studio-bg-overlay-add-${bg.id}`}
                              title="Incruster cette image sur la vidéo (position et durée libres)"
                              aria-label={`Incruster ${bg.name} sur la vidéo`}
                              onClick={(ev) => {
                                ev.stopPropagation();
                                onInsertImageOverlay(bg.url, bg.name, simTimeSec);
                              }}
                              className="w-5 h-5 rounded-full bg-white/90 hover:bg-[#2563EB] hover:text-white text-[#1D4ED8] flex items-center justify-center cursor-pointer shadow-sm opacity-0 group-hover:opacity-100 transition-all"
                            >
                              <ImageIcon className="w-2.5 h-2.5" />
                            </button>
                          )}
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

                      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-1.5 py-1">
                        <div className="text-[9.5px] font-semibold text-white truncate">
                          {bg.name}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            </StudioCategoryBar>
          </div>
        ))}

      {/* ==================== SUB-TAB: AUDIO / 180 SFX / 61 AMBIENTS ==================== */}
      {browserTab === 'audio' && (
        <div data-testid="studio-audio-browser-panel" className="space-y-3">
          {/* Destination Track & Time Interval Placement Bar */}
          <div className="rounded-2xl studio-input-inset p-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <Bell className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                <span className="text-[11px] font-bold text-[#1F2421] truncate">
                  Placement sur la timeline
                </span>
              </div>
              <button
                type="button"
                data-testid="studio-audio-create-track-btn"
                onClick={() => {
                  const id = onCreateNewAudioTrack();
                  onChangeTargetAudioTrackId(id);
                }}
                className="h-6 px-2 rounded-full studio-pill-raised text-[10px] font-bold text-[#1D4ED8] inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-3 h-3" />
                <span>+ Piste</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              <label className="flex items-center justify-between gap-2 text-[10.5px]">
                <span className="font-semibold text-[#4F5551] shrink-0">Piste cible</span>
                <select
                  data-testid="studio-audio-target-track-select"
                  value={targetAudioTrackId || ''}
                  onChange={(e) => onChangeTargetAudioTrackId(e.target.value || null)}
                  className="flex-1 min-w-0 h-7 px-2 rounded-xl bg-white/90 ring-1 ring-[#C6C3BA] text-[10.5px] font-bold text-[#1F2421] cursor-pointer"
                >
                  <option value="">Nouvelle piste automatique</option>
                  {extraAudioTracks.map((trk, idx) => (
                    <option key={trk.id} value={trk.id}>
                      A{idx + 2} • {trk.label} ({trk.clips.length} élém.)
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-1.5">
                <label className="space-y-0.5 text-[10px]">
                  <span className="font-semibold text-[#565C58] block">Début (s)</span>
                  <input
                    type="number"
                    min={0}
                    max={Math.max(0, Number((totalDur - 0.15).toFixed(2)))}
                    step={0.1}
                    data-testid="studio-audio-insert-start-input"
                    value={insertStartSecInput}
                    onChange={(e) => {
                      setSyncInsertWithCursor(false);
                      setInsertStartSecInput(e.target.value);
                    }}
                    className="w-full h-7 px-2 rounded-xl bg-white/90 ring-1 ring-[#C6C3BA] text-[11px] font-mono font-bold tabular-nums text-[#1F2421]"
                  />
                </label>

                <button
                  type="button"
                  data-testid="studio-audio-snap-cursor-btn"
                  onClick={() => {
                    setSyncInsertWithCursor(true);
                    setInsertStartSecInput(String(Number((simTimeSec || 0).toFixed(2))));
                  }}
                  title="Caler sur la position actuelle de lecture"
                  className={`h-7 px-2 rounded-xl text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer tabular-nums ${
                    syncInsertWithCursor
                      ? 'bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-[#3B82F6]/60'
                      : 'studio-pill-raised text-[#4F5551]'
                  }`}
                >
                  <Clock className="w-3 h-3" />
                  <span>{formatTimeMMSS(simTimeSec)}</span>
                </button>

                <label className="space-y-0.5 text-[10px]">
                  <span className="font-semibold text-[#565C58] block">Durée (s, opt.)</span>
                  <input
                    type="number"
                    min={0.15}
                    max={3600}
                    step={0.1}
                    placeholder="Auto"
                    data-testid="studio-audio-insert-dur-input"
                    value={customSfxDurationInput}
                    onChange={(e) => setCustomSfxDurationInput(e.target.value)}
                    className="w-full h-7 px-2 rounded-xl bg-white/90 ring-1 ring-[#C6C3BA] text-[11px] font-mono font-bold tabular-nums text-[#1F2421] placeholder:text-[#888E89]"
                  />
                </label>
              </div>
              <label className="flex items-center justify-between gap-2 text-[10.5px]">
                <span className="font-semibold text-[#4F5551] shrink-0">Modèle voix</span>
                <select
                  data-testid="studio-audio-import-voice-effect-select"
                  value={importVoiceEffectId}
                  onChange={(e) => setImportVoiceEffectId(e.target.value as VoiceEffectPresetId)}
                  className="flex-1 min-w-0 h-7 px-2 rounded-xl bg-white/90 ring-1 ring-[#C6C3BA] text-[10.5px] font-bold text-[#1D4ED8] cursor-pointer"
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
            </div>

            <button
              type="button"
              data-testid="studio-audio-import-device-btn"
              onClick={() =>
                onTriggerImportAudio(
                  targetAudioTrackId,
                  resolvedInsertStartSec,
                  importVoiceEffectId
                )
              }
              className="w-full h-8 px-3 rounded-full studio-pill-mint text-[11px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Importer un son (PC / Téléphone : MP3, WAV, M4A, MP4…)</span>
            </button>

            {extraAudioImportError && (
              <div className="rounded-xl bg-[#FEF2F2] border border-[#EF4444]/35 px-2.5 py-1.5 flex items-center justify-between gap-2 text-[10.5px] text-[#991B1B]">
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{extraAudioImportError}</span>
                </span>
                {onClearExtraAudioImportError && (
                  <button
                    type="button"
                    onClick={onClearExtraAudioImportError}
                    aria-label="Fermer l’erreur audio"
                    className="w-5 h-5 rounded-full hover:bg-black/10 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Hub & Imported Audios for Multi-Audio Placement on Same Track / Video */}
          {voiceAudioLibrary.length > 0 && onInsertVoiceLibraryClip && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[11px] font-bold text-[#1F2421]">
                  Mes audios importés ({voiceAudioLibrary.length})
                </div>
                <span className="text-[9.5px] font-semibold text-[#565C58]">
                  Multi-audio sur la même vidéo
                </span>
              </div>
              <div
                data-testid="studio-imported-audio-library-list"
                className="space-y-1.5 max-h-[210px] overflow-y-auto no-scrollbar pr-0.5"
              >
                {voiceAudioLibrary.map((audioItem) => (
                  <div
                    key={audioItem.id}
                    data-testid={`studio-voice-lib-item-${audioItem.id}`}
                    className="rounded-xl p-2 bg-white/85 ring-1 ring-[#D4D1C8] hover:ring-[#3B82F6]/60 flex items-center gap-2 transition-all"
                  >
                    <div className="w-7 h-7 rounded-full studio-pill-raised text-[#1D4ED8] flex items-center justify-center shrink-0">
                      <Music className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-[11px] font-bold text-[#1F2421] truncate">
                          {audioItem.name}
                        </span>
                        <span className="text-[9.5px] font-mono font-bold text-[#1D4ED8] tabular-nums shrink-0">
                          {formatTimeMMSS(audioItem.durationSec)}
                        </span>
                      </div>
                      <div className="mt-1 h-2 flex items-end gap-[2px] opacity-75" aria-hidden="true">
                        {(audioItem.peaks || []).slice(0, 20).map((pk, idx) => (
                          <span
                            key={idx}
                            className="flex-1 rounded-full bg-[#3B82F6]/70"
                            style={{ height: `${Math.max(18, Math.round(pk * 100))}%` }}
                          />
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      data-testid={`studio-voice-lib-add-${audioItem.id}`}
                      onClick={() =>
                        onInsertVoiceLibraryClip(
                          targetAudioTrackId,
                          audioItem,
                          resolvedInsertStartSec,
                          resolvedCustomDurationSec,
                          importVoiceEffectId
                        )
                      }
                      className="h-7 px-2.5 rounded-full studio-pill-mint text-[10px] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Sur piste</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 180 Diverse Procedural Sound Effects */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[11px] font-bold text-[#1F2421]">
                {STUDIO_SFX_PRESETS.length} bruits & effets sonores
              </div>
              <span className="text-[10px] font-mono font-bold text-[#1D4ED8] tabular-nums">
                {filteredSfxPresets.length} / {STUDIO_SFX_PRESETS.length}
              </span>
            </div>

            <div className="relative">
              <Search className="w-3 h-3 text-[#6D736E] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                data-testid="studio-sfx-search-input"
                value={sfxSearchQuery}
                onChange={(e) => setSfxSearchQuery(e.target.value)}
                placeholder="Impact, pluie, daf, oud, souffle, pas, cloche, whoosh…"
                className="w-full h-7 pl-7 pr-2.5 rounded-full studio-input-inset text-[11px] text-[#1F2421] placeholder:text-[#787E7A]"
              />
            </div>

            <div className="flex flex-wrap gap-1">
              {STUDIO_SFX_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  data-testid={`studio-sfx-cat-${cat.id}`}
                  onClick={() => setSfxCategoryFilter(cat.id)}
                  className={`h-6 px-2 rounded-full text-[10px] font-semibold cursor-pointer whitespace-nowrap transition-all ${
                    sfxCategoryFilter === cat.id
                      ? 'bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-[#3B82F6]/60'
                      : 'bg-white/75 text-[#4F5551] ring-1 ring-[#D4D1C8] hover:bg-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div
              data-testid="studio-sfx-list"
              className="space-y-1.5 max-h-[340px] overflow-y-auto no-scrollbar pr-0.5"
            >
              {filteredSfxPresets.length === 0 ? (
                <div className="py-5 rounded-2xl studio-input-inset text-center text-[11px] text-[#565C58]">
                  Aucun bruit trouvé pour cette recherche.
                </div>
              ) : (
                <>
                  {visibleSfxPresets.map((sfx) => {
                    const isPlayingPreview = previewingSfxId === sfx.id;
                    const peaks = getCachedSfxPeaks(sfx.id);
                    return (
                      <div
                        key={sfx.id}
                        data-testid={`studio-sfx-item-${sfx.id}`}
                        className={`rounded-xl p-2 flex items-center gap-2 transition-all ${
                          isPlayingPreview
                            ? 'bg-[#EFF6FF] ring-1 ring-[#3B82F6]'
                            : 'bg-white/85 ring-1 ring-[#D4D1C8] hover:ring-[#3B82F6]/60'
                        }`}
                      >
                        <button
                          type="button"
                          data-testid={`studio-sfx-preview-${sfx.id}`}
                          aria-label={isPlayingPreview ? `Arrêter ${sfx.label}` : `Écouter ${sfx.label}`}
                          onClick={() => {
                            if (isPlayingPreview) {
                              stopPreviewSfxSound();
                              setPreviewingSfxId(null);
                              return;
                            }
                            stopPreviewAmbientSound();
                            setPreviewingAmbientId(null);
                            setPreviewingSfxId(sfx.id);
                            previewSfxSound(sfx.id, null, () => {
                              setPreviewingSfxId((cur) => (cur === sfx.id ? null : cur));
                            }).catch(() => setPreviewingSfxId(null));
                          }}
                          className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 cursor-pointer ${
                            isPlayingPreview
                              ? 'bg-[#2563EB] text-white'
                              : 'studio-pill-raised text-[#1D4ED8]'
                          }`}
                        >
                          {isPlayingPreview ? (
                            <Square className="w-2.5 h-2.5 fill-current" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                        </button>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-[11px] font-bold text-[#1F2421] truncate">
                              {sfx.label}
                            </span>
                            <span className="text-[9.5px] font-mono font-bold text-[#1D4ED8] tabular-nums shrink-0">
                              {sfx.durationSec.toFixed(2)}s
                            </span>
                          </div>
                          <div className="text-[9.5px] text-[#565C58] truncate">
                            {sfx.description}
                          </div>
                          <div
                            aria-hidden="true"
                            className="mt-1 h-2.5 flex items-end gap-[2px] opacity-80"
                          >
                            {peaks.map((pk, idx) => (
                              <span
                                key={idx}
                                className="flex-1 rounded-full bg-[#3B82F6]/70"
                                style={{ height: `${Math.max(18, Math.round(pk * 100))}%` }}
                              />
                            ))}
                          </div>
                        </div>

                        <button
                          type="button"
                          data-testid={`studio-sfx-add-${sfx.id}`}
                          onClick={() =>
                            onInsertSfxClip(
                              targetAudioTrackId,
                              sfx.id,
                              resolvedInsertStartSec,
                              resolvedCustomDurationSec,
                              importVoiceEffectId
                            )
                          }
                          className="h-7 px-2.5 rounded-full studio-pill-mint text-[10px] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Ajouter</span>
                        </button>
                      </div>
                    );
                  })}

                  {filteredSfxPresets.length > visibleSfxLimit && (
                    <button
                      type="button"
                      onClick={() => setVisibleSfxLimit((v) => v + 40)}
                      className="w-full h-7 rounded-full studio-pill-raised text-[10.5px] font-bold text-[#1D4ED8] cursor-pointer"
                    >
                      Afficher plus ({filteredSfxPresets.length - visibleSfxLimit} restants)
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* 61 Diverse Ambient Continuous Soundscapes */}
          <div className="space-y-2 pt-2 border-t border-[#D4D1C8]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#1F2421]">
                <Music className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <span>Ambiances de fond ({AMBIENT_SOUND_PRESETS.length})</span>
              </div>
              <span className="text-[10px] font-mono font-bold text-[#1D4ED8] tabular-nums">
                {filteredAmbientPresets.length} / {AMBIENT_SOUND_PRESETS.length}
              </span>
            </div>

            <div className="relative">
              <Search className="w-3 h-3 text-[#6D736E] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                data-testid="studio-ambient-search-input"
                value={ambientSearchQuery}
                onChange={(e) => setAmbientSearchQuery(e.target.value)}
                placeholder="Pluie, hijaz, nappe, bol, cheminée, océan, grave…"
                className="w-full h-7 pl-7 pr-2.5 rounded-full studio-input-inset text-[11px] text-[#1F2421] placeholder:text-[#787E7A]"
              />
            </div>

            <div className="flex flex-wrap gap-1">
              {AMBIENT_SOUND_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  data-testid={`studio-ambient-cat-${cat.id}`}
                  onClick={() => setAmbientCategoryFilter(cat.id)}
                  className={`h-6 px-2 rounded-full text-[10px] font-semibold cursor-pointer whitespace-nowrap transition-all ${
                    ambientCategoryFilter === cat.id
                      ? 'bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-[#3B82F6]/60'
                      : 'bg-white/75 text-[#4F5551] ring-1 ring-[#D4D1C8] hover:bg-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div
              data-testid="studio-ambient-list"
              className="grid grid-cols-1 gap-1.5 max-h-[320px] overflow-y-auto no-scrollbar pr-0.5"
            >
              {filteredAmbientPresets.length === 0 ? (
                <div className="py-4 rounded-2xl studio-input-inset text-center text-[11px] text-[#565C58]">
                  Aucune ambiance trouvée pour cette recherche.
                </div>
              ) : (
                filteredAmbientPresets.map((amb) => {
                  const isPrevAmb = previewingAmbientId === amb.id;
                  return (
                    <div
                      key={amb.id}
                      data-testid={`studio-ambient-item-${amb.id}`}
                      className={`rounded-xl px-2 py-1.5 flex items-center gap-2 transition-all ${
                        isPrevAmb
                          ? 'bg-[#EFF6FF] ring-1 ring-[#3B82F6]'
                          : 'bg-white/85 ring-1 ring-[#D4D1C8] hover:ring-[#3B82F6]/60'
                      }`}
                    >
                      <button
                        type="button"
                        data-testid={`studio-ambient-preview-${amb.id}`}
                        aria-label={isPrevAmb ? `Arrêter ${amb.label}` : `Écouter ${amb.label}`}
                        onClick={() => {
                          if (isPrevAmb) {
                            stopPreviewAmbientSound();
                            setPreviewingAmbientId(null);
                            return;
                          }
                          stopPreviewSfxSound();
                          setPreviewingSfxId(null);
                          setPreviewingAmbientId(amb.id);
                          previewAmbientSound(amb.id, null, () => {
                            setPreviewingAmbientId((cur) => (cur === amb.id ? null : cur));
                          }).catch(() => setPreviewingAmbientId(null));
                        }}
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 cursor-pointer ${
                          isPrevAmb
                            ? 'bg-[#2563EB] text-white'
                            : 'studio-pill-raised text-[#1D4ED8]'
                        }`}
                      >
                        {isPrevAmb ? (
                          <Square className="w-2.5 h-2.5 fill-current" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-[11px] font-bold text-[#1F2421] truncate">
                            {amb.label}
                          </span>
                          <span className="text-[9px] font-bold text-[#1D4ED8] bg-[#EFF6FF] px-1.5 py-0.5 rounded-full shrink-0">
                            {amb.tone}
                          </span>
                        </div>
                        <div className="text-[9.5px] text-[#565C58] truncate">
                          {amb.description}
                        </div>
                      </div>

                      <button
                        type="button"
                        data-testid={`studio-ambient-add-${amb.id}`}
                        onClick={() =>
                          onInsertAmbientClip(
                            targetAudioTrackId,
                            amb.id,
                            resolvedInsertStartSec,
                            resolvedCustomDurationSec,
                            importVoiceEffectId
                          )
                        }
                        className="h-6 px-2.5 rounded-full studio-pill-raised text-[10px] font-bold text-[#1D4ED8] inline-flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Ajouter</span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== SUB-TAB: ANIMATIONS & QUICK LOOKS ==================== */}
      {browserTab === 'effects' && (
        <div className="space-y-2.5">
          <StudioCategoryBar
            id="anim_quick_looks"
            title="Appliquer un style couleur rapide au fond"
            summary={`Style actif : ${activePresetName} (${allPresets.length} choix)`}
            icon={Wand2}
            isOpen={openCategory === 'anim_quick_looks'}
            onToggle={() => toggleCategory('anim_quick_looks')}
          >
            <div className="grid grid-cols-2 gap-1.5">
              {allPresets.map((preset) => {
                const active = colorGrading.presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onApplyColorPreset(preset)}
                    className={`px-2 py-1.5 rounded-xl flex items-center gap-2 text-left cursor-pointer transition-all ${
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
                    <span className="text-[10.5px] font-bold truncate">
                      {preset.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </StudioCategoryBar>

          <StudioCategoryBar
            id="anim_bg_motion"
            title="Animer l’image de fond (zoom et mouvement)"
            summary={
              activeMediaKind === 'image'
                ? bgImageMotion
                  ? `Activée • ${activeMotionLabel}`
                  : 'Désactivée'
                : 'Disponible uniquement avec une image de fond'
            }
            icon={Sparkles}
            isOpen={openCategory === 'anim_bg_motion'}
            onToggle={() => toggleCategory('anim_bg_motion')}
          >
            {activeMediaKind === 'image' ? (
              <div data-testid="studio-bg-animations-panel" className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#1F2421]">
                    Mouvement continu ({QURAN_BACKGROUND_ANIMATIONS.length})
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
                  className="grid grid-cols-2 gap-1.5"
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
            ) : (
              <div className="p-3 rounded-xl studio-input-inset text-[11px] text-[#565C58]">
                Sélectionnez une image de fond dans « Médias » pour activer les animations Ken Burns / mouvement.
              </div>
            )}
          </StudioCategoryBar>
        </div>
      )}

      {/* ==================== SUB-TAB: TRANSITIONS ==================== */}
      {browserTab === 'transitions' && (
        <div className="space-y-2.5">
          <StudioCategoryBar
            id="trans_timing"
            title="Régler quand et comment les images changent"
            summary={`${timingSummary} • Douceur ${bgSlideshowTransitionDurationSec.toFixed(1)}s`}
            icon={Clock}
            isOpen={openCategory === 'trans_timing'}
            onToggle={() => toggleCategory('trans_timing')}
          >
            <div className="space-y-2">
              <div className="grid grid-cols-3 gap-1 p-0.5 rounded-full studio-well-inset text-[10px] font-semibold">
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
                    className={`h-6 px-1.5 rounded-full cursor-pointer truncate ${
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
                <label className="grid grid-cols-[64px_1fr_36px] items-center gap-2 text-[10.5px] font-semibold">
                  <span className="text-[#565C58]">Durée</span>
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
                    className="w-full studio-range-mint cursor-pointer"
                  />
                  <span className="font-mono font-bold tabular-nums text-right">
                    {bgSlideshowIntervalSec}s
                  </span>
                </label>
              )}

              <div className="space-y-1.5 pt-2 border-t border-[#D4D1C8]">
                <div className="grid grid-cols-3 gap-1 p-0.5 rounded-full studio-well-inset text-[10px] font-semibold">
                  <button
                    type="button"
                    data-testid="studio-transition-mode-auto-cycle"
                    onClick={() => onChangeSlideshowTransitionMode('auto_cycle')}
                    className={`h-6 px-1.5 rounded-full cursor-pointer truncate ${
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
                    className={`h-6 px-1.5 rounded-full cursor-pointer truncate ${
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
                    className={`h-6 px-1.5 rounded-full cursor-pointer truncate ${
                      bgSlideshowTransitionMode !== 'auto_cycle' &&
                      bgSlideshowTransitionMode !== 'auto_random'
                        ? 'studio-pill-mint'
                        : 'text-[#4F5551]'
                    }`}
                  >
                    Au choix
                  </button>
                </div>

                <label className="grid grid-cols-[64px_1fr_36px] items-center gap-2 text-[10.5px] font-semibold">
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
                    className="w-full studio-range-mint cursor-pointer"
                  />
                  <span className="font-mono font-bold tabular-nums text-right">
                    {bgSlideshowTransitionDurationSec.toFixed(1)}s
                  </span>
                </label>
              </div>
            </div>
          </StudioCategoryBar>

          <StudioCategoryBar
            id="trans_style"
            title="Choisir l’effet de passage entre deux images"
            summary={`Effet actif : ${getQuranTransitionLabel(bgSlideshowTransitionMode)}`}
            icon={Shuffle}
            isOpen={openCategory === 'trans_style'}
            onToggle={() => toggleCategory('trans_style')}
          >
            {/* Category Chips */}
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

            {/* Transitions Grid */}
            <div
              data-testid="studio-transitions-grid"
              className="grid grid-cols-2 gap-1.5"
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
          </StudioCategoryBar>
        </div>
      )}
    </div>
  );
};
