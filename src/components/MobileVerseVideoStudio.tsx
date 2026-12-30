import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  X,
  Check,
  Search,
} from 'lucide-react';
import {
  QuizQuestionItem,
  getQuestionsByPackId,
  QuizCategoryId,
} from '../data/islamicQuizBank';
import {
  StudioContentMode,
  buildQuizTimeline,
  normalizeQuizQuestion,
  resolveSimulationStartOffset,
  synthesizeQuizQuestionAudioBuffer,
} from '../utils/quizVideoUtils';
import {
  QuizCanvasRenderConfig,
  renderQuizCanvasFrame,
} from '../utils/quizCanvasRenderer';
import {
  QuizNarrationBlock,
  QuizNarratorSettings,
  QuizNarratorVoiceId,
  buildOrderedQuizSteps,
  createQuizNarrationBlock,
  getLastQuizTtsError,
  loadInitialQuizNarratorSettings,
  prepareNarratedQuizAudioAndTimeline,
  previewSingleNarrationAudio,
  stopNarrationPreviewAudio,
} from '../utils/quizNarration';
import { ParsedQuizTextResult } from '../utils/quizTextParser';
import {
  BUILT_IN_QUIZ_DESIGNS,
  DEFAULT_QUIZ_DESIGN,
  QuizVisualDesign,
  createCustomQuizDesign,
  loadSavedCustomQuizDesigns,
  saveCustomQuizDesigns,
} from '../utils/quizDesignPresets';
import {
  getQuizAnimatedBgPreset,
  resolveValidQuizBgId,
} from '../utils/quizAnimatedBackgrounds';
import {
  autoFillSingleQuestion,
  fillBlankQuizQuestions,
  generateAutoFillQuestions,
  getSuggestedQuizTitleForCategory,
} from '../utils/quizAutoFill';
import { ALL_114_SURAHS, CompleteSurahItem } from '../data/quranSurahs';
import { RECITERS } from '../data/islamicData';
import { Reciter, UserProfile } from '../types';
import { SubscriptionStatusDTO, fetchMySubscription } from '../lib/supabase';
import {
  clampQualityForPlan,
  enforceVerseRangeForPlan,
  evaluateVideoCreationAccess,
  getPlanRules,
  getRemainingVideos,
} from '../utils/subscriptionPlans';
import {
  MOBILE_VERTICAL_BACKGROUNDS,
  STUDIO_4K_BACKGROUNDS,
  STUDIO_SOLID_BACKGROUNDS,
} from '../data/mobileCinematicBackgrounds';
import {
  StudioAyahItem,
  StudioSurahSelection,
  VIDEO_FORMAT_PRESETS,
  VIDEO_QUALITY_PRESETS,
  VIDEO_TEMPLATE_PRESETS,
  VideoFormatId,
  VideoQualityId,
  VideoTemplateId,
  buildContinuousTimeline,
  buildMultiSurahVideoSequence,
  extendSequenceToTargetDuration,
  getVideoFormatPreset,
  normalizeVerseRange,
  resolveFormatDimensionsForQuality,
} from '../utils/mobileVideoStudioUtils';
import {
  DecodedVerseBuffer,
  LoadedStudioSurah,
  ScheduledPlaybackHandle,
  decodeVerseAudioSequence,
  fetchSurahVersesForStudio,
  scheduleContinuousAudioSequence,
} from '../utils/continuousAudioEngine';
import {
  VideoCanvasRenderOptions,
  precomputeVideoCanvasLayout,
  renderVideoCanvasFrame,
} from '../utils/canvasVideoRenderer';
import {
  QURAN_BACKGROUND_ANIMATIONS,
  QuranBackgroundAnimationId,
  QuranImageTransitionId,
  QuranSlideshowTimingMode,
  QuranTransitionCategory,
  QuranTransitionSelectionMode,
  clampSlideshowIntervalSec,
  clampSlideshowTransitionDurationSec,
  normalizeQuranBackgroundAnimationId,
  normalizeQuranTransitionSelection,
} from '../utils/quranImageTransitions';
import {
  cancelBackgroundVideoExport,
  invalidateReadyBackgroundExportIfMatches,
  markBackgroundVideoDownloaded,
  setBackgroundExportStudioOpen,
  sharePreparedBackgroundVideo,
  startBackgroundVideoExport,
  useBackgroundVideoExport,
} from '../utils/backgroundVideoExportManager';
import { useWakeLock } from '../hooks/useWakeLock';
import { useMobileDevice } from '../hooks/useMobileDevice';
import {
  deleteStudioMediaItem,
  loadStudioBgPreferences,
  loadStudioMediaLibrary,
  optimizeStudioLogoFile,
  saveStudioBgPreferences,
  saveStudioMediaFile,
  StudioTextColorTarget,
  clampBackgroundAdjustment,
} from '../utils/studioMediaLibrary';
import {
  CanvasElementTransform,
  StudioCanvasElementId,
  StudioCanvasElementsConfig,
  normalizeCanvasElementsConfig,
  resetCanvasElementsConfig,
  serializeCanvasElementsConfig,
} from '../utils/studioCanvasElements';
import {
  StudioDirectDownloadState,
  StudioLiveMonitor,
} from './video-studio/StudioLiveMonitor';
import {
  VoiceNoteCanvasRenderConfig,
  renderVoiceNoteCanvasFrame,
} from '../utils/voiceNoteCanvasRenderer';
import {
  DEFAULT_VOICE_NOTE_CONFIG,
  ImportedVoiceAudioItem,
  VoiceAudioInterval,
  VoiceNoteConfig,
  VoiceNoteLiveAudioEnvelope,
  VoiceNoteLongTextMode,
  VoiceNoteTextDiscretion,
  buildVoiceNoteTimeline,
  cloneAudioBufferChannels,
  deleteSavedVoiceAudio,
  extractLiveAudioEnvelopeFromAudioBuffer,
  extractLiveAudioEnvelopeFromVerseBuffers,
  extractWaveformPeaksFromAudioBuffer,
  extractWaveformPeaksFromVerseBuffers,
  importAndSaveVoiceAudioFile,
  isSupportedVoiceAudioFile,
  isVoiceNotePhotoTheme,
  loadSavedVoiceAudioByIds,
  loadSavedVoiceAudioLibrary,
  normalizeVoiceNoteConfig,
  sliceDecodedSequenceByTimeIntervals,
} from '../utils/voiceNoteUtils';
import {
  ScriptSubtitleSyncStatus,
  SubtitleStudioDrawer,
  VadAudioSourceInfo,
} from './video-studio/SubtitleStudioDrawer';
import {
  DEFAULT_SUBTITLE_STYLE,
  SubtitleCue,
  SubtitleStyleConfig,
  SubtitleWordToken,
  VadAnalysisOptions,
  alignScriptToRecognizedWords,
  alignScriptToSpeechSegments,
  sanitizeSubtitleScriptText,
  decodeAudioBufferFromMediaUrl,
  detectEnergyValleysFromAudioBuffer,
  detectEnergyValleysFromDecodedSequence,
  detectSpeechSegmentsFromAudioBuffer,
  detectSpeechSegmentsFromDecodedSequence,
  extract16kSliceFromAudioBuffer,
  extract16kSlicesFromDecodedSequence,
  extractRecognizedWordsFromCues,
  normalizeSubtitleStyle,
  parseSubtitleFileContent,
  sortAndNormalizeSubtitleCues,
} from '../utils/subtitleUtils';
import {
  WhisperQualityPreset,
  transcribeTimelineAudioSlices,
} from '../utils/whisperSubtitleTranscriber';
import {
  DEFAULT_STUDIO_COLOR_GRADING,
  STUDIO_COLOR_PRESETS,
  StudioColorGradingConfig,
  StudioColorPreset,
  applyColorPresetToGrading,
  createCustomColorPreset,
  isColorGradingModified,
  loadCustomColorPresets,
  normalizeStudioColorGrading,
  saveCustomColorPresets,
  serializeColorGradingSignature,
} from '../utils/studioColorGrading';
import {
  AmbientSoundPresetId,
  ExtraAudioPlaybackController,
  StudioAudioClip,
  StudioExtraAudioTrack,
  computeExtraAudioSignature,
  createClipFromAmbientPreset,
  createClipFromCustomAudio,
  createClipFromSfx,
  getAmbientPresetLabel,
  normalizeClipTiming,
  scheduleExtraAudioTracks,
  serializeExtraAudioTrack,
  stopPreviewAmbientSound,
} from '../utils/studioAmbientAudio';
import { StudioSfxId, stopPreviewSfxSound } from '../utils/studioSoundEffects';
import {
  VoiceEffectPresetId,
  applyVoiceEffectTimelineToAudioBufferAsync,
  getVoiceEffectPreset,
  isVoiceEffectNeutral,
  normalizeVoiceEffectSegments,
  serializeVoiceEffectSegments,
  stopPreviewVoiceEffectSnippet,
} from '../utils/studioVoiceEffects';
import {
  StudioImageOverlayItem,
  computeImageOverlaySignature,
  createImageOverlayItem,
  normalizeImageOverlayItem,
  renderImageOverlaysOnCanvas,
} from '../utils/studioImageOverlays';
import {
  StudioTextOverlayItem,
  computeTextOverlaySignature,
  createTextOverlayItem,
  normalizeTextOverlayItem,
  renderTextOverlaysOnCanvas,
} from '../utils/studioTextOverlays';
import { StudioTopBar, type StudioLayoutPresetId } from './video-studio/StudioTopBar';
import {
  StudioLeftToolId,
  StudioLeftToolRail,
} from './video-studio/StudioLeftToolRail';
import { StudioLibraryPanel } from './video-studio/StudioLibraryPanel';
import {
  SelectedAudioClipRef,
  SelectedUniversalElementRef,
  StudioBottomTimelineDock,
  StudioOptionalTimelineTracks,
} from './video-studio/StudioBottomTimelineDock';
import {
  type StudioUniversalTrack,
  type TimelineClipboardPayload,
  type TimelineElementKind,
  type TimelineTrackElement,
  addElementToTrack,
  canAddKindToTrack,
  computeMaxUniversalTimelineDuration,
  computeSequentialStartSec,
  copyElementToClipboard,
  createTimelineElement,
  createUniversalTrack,
  deserializeUniversalTracksFromDraft,
  duplicateElementInTrack,
  findAdjacentVisualCuts,
  getElementTrackCategory,
  getTrackCategory,
  getTrackCategoryLabel,
  moveElementBetweenTracks,
  pasteElementFromClipboard,
  reflowBuiltinContinuityElements,
  reflowBuiltinTrackInList,
  removeElementFromTrack,
  renderUniversalTracksVisualsOnCanvas,
  reorderBuiltinElementsByCenterSec,
  serializeUniversalTracksForDraft,
  splitElementInTrack,
  universalTracksToSerializedAudioTracks,
  updateElementInTrack,
} from '../utils/studioTimelineTracks';
import {
  BUILTIN_TRACK_A1_ID,
  BUILTIN_TRACK_V1_ID,
  isBuiltinTrackId,
  type StudioDraggedPoolItem,
} from '../utils/studioTimelineDrag';
import {
  StudioBackgroundCardItem,
  StudioBottomBrowserTab,
  StudioMediaFilterId,
} from './video-studio/StudioMediaBrowserPanel';
import {
  StudioInspectorTier,
  StudioRightInspector,
  StudioRightInspectorTab,
} from './video-studio/StudioRightInspector';
import {
  StudioDraftSaveKind,
  createDraftId,
  deserializeExtraAudioTracksFromDraft,
  formatDraftClockTime,
  getStudioDraftById,
  saveStudioDraft,
  serializeExtraAudioTracksForDraft,
} from '../utils/studioDrafts';
import {
  StudioProjectBundle,
  filterItemsBySelectedIds,
} from '../utils/studioProjectSelection';
import { StudioDaVinciAudioMeter } from './video-studio/StudioDaVinciAudioMeter';
import {
  StudioDaVinciBottomNav,
  type StudioWorkspacePage,
} from './video-studio/StudioDaVinciBottomNav';
import { StudioDaVinciShortcutsModal } from './video-studio/StudioDaVinciShortcutsModal';
import { StudioDaVinciExportPanel } from './video-studio/StudioDaVinciExportPanel';
import { StudioDaVinciTextEditorPanel } from './video-studio/StudioDaVinciTextEditorPanel';
import { StudioDaVinciMediaPool } from './video-studio/StudioDaVinciMediaPool';
import {
  StudioTransitionsPanel,
  type SelectedVisualCutRef,
} from './video-studio/StudioTransitionsPanel';
import type { TimelineMarkerItem } from './video-studio/StudioDaVinciOverviewTimeline';

export interface StudioDraftOpenRequest {
  mode: 'new' | 'resume';
  draftId?: string;
  bundle?: StudioProjectBundle;
  nonce: number;
}

interface MobileVerseVideoStudioProps {
  isOpen: boolean;
  onClose: () => void;
  initialSurahNum: number;
  initialStartAyah?: number;
  initialReciter: Reciter;
  initialBgId?: string;
  onSyncReciter?: (reciter: Reciter) => void;
  currentUser?: UserProfile | null;
  subscriptionStatus?: SubscriptionStatusDTO | null;
  onOpenAuth?: () => void;
  onOpenPlansModal?: () => void;
  onRefreshSubscription?: () => void;
  draftRequest?: StudioDraftOpenRequest | null;
}

interface CustomBackgroundMedia {
  id: string;
  name: string;
  kind: 'image' | 'video';
  url: string;
  thumbUrl?: string;
  sizeBytes?: number;
  durationSec?: number;
  syncedToServer?: boolean;
}

type StudioTab = 'verses_audio' | 'style_bg';

function makeSelectionId(surahNumber: number): string {
  return `s-${surahNumber}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function getSurahMeta(surahNumber: number): CompleteSurahItem {
  return ALL_114_SURAHS.find((s) => s.number === surahNumber) || ALL_114_SURAHS[0];
}

export const MobileVerseVideoStudio: React.FC<MobileVerseVideoStudioProps> = ({
  isOpen,
  onClose,
  initialSurahNum,
  initialStartAyah = 1,
  initialReciter,
  initialBgId = '',
  onSyncReciter,
  currentUser = null,
  subscriptionStatus = null,
  onOpenAuth,
  onOpenPlansModal,
  onRefreshSubscription,
  draftRequest = null,
}) => {
  const { isMobile, width: viewportWidth } = useMobileDevice();
  const isPcMode = !isMobile && viewportWidth >= 768;

  const [localSubStatus, setLocalSubStatus] = useState<SubscriptionStatusDTO | null>(subscriptionStatus);
  const [planRestrictionNotice, setPlanRestrictionNotice] = useState<string | null>(null);

  useEffect(() => {
    setLocalSubStatus(subscriptionStatus);
  }, [subscriptionStatus]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    fetchMySubscription(currentUser?.email)
      .then((st) => {
        if (active) setLocalSubStatus(st);
      })
      .catch(() => {});

    const onUpdated = (ev: Event) => {
      const detail = (ev as CustomEvent)?.detail;
      if (detail && active) {
        setLocalSubStatus(detail);
      } else if (active) {
        fetchMySubscription(currentUser?.email)
          .then((st) => {
            if (active) setLocalSubStatus(st);
          })
          .catch(() => {});
      }
      onRefreshSubscription?.();
    };
    window.addEventListener('sanctuaire-subscription-updated', onUpdated);
    return () => {
      active = false;
      window.removeEventListener('sanctuaire-subscription-updated', onUpdated);
    };
  }, [isOpen, currentUser?.email, onRefreshSubscription]);

  const userEmail = currentUser?.email || null;
  const requiresAuth = !userEmail;
  const planRules = useMemo(
    () => getPlanRules(localSubStatus?.plan || currentUser?.plan, userEmail),
    [localSubStatus?.plan, currentUser?.plan, userEmail]
  );
  const effectiveVideosUsed = localSubStatus?.videosUsedThisMonth ?? 0;
  const effectiveRemaining = useMemo(
    () => getRemainingVideos(planRules.id, effectiveVideosUsed, userEmail),
    [planRules.id, effectiveVideosUsed, userEmail]
  );
  const remainingCountOrNull = Number.isFinite(effectiveRemaining) ? effectiveRemaining : null;
  const monthlyLimitOrNull = Number.isFinite(planRules.monthlyLimit) ? planRules.monthlyLimit : null;

  // Format (PC-only aspect selectable; Mobile locked to 9:16) & Quality (4K..480p)
  const [videoFormatId, setVideoFormatId] = useState<VideoFormatId>(() => {
    const prefs = loadStudioBgPreferences();
    if (
      prefs.videoFormatId &&
      VIDEO_FORMAT_PRESETS.some((f) => f.id === prefs.videoFormatId)
    ) {
      return prefs.videoFormatId === 'youtube_720p'
        ? 'youtube_1080p'
        : (prefs.videoFormatId as VideoFormatId);
    }
    return 'youtube_1080p';
  });

  const [videoQualityId, setVideoQualityId] = useState<VideoQualityId>(() => {
    const prefs = loadStudioBgPreferences();
    const initialQ: VideoQualityId =
      prefs.videoQualityId && VIDEO_QUALITY_PRESETS.some((q) => q.id === prefs.videoQualityId)
        ? (prefs.videoQualityId as VideoQualityId)
        : prefs.videoFormatId === 'youtube_720p'
        ? '720p'
        : '1080p';
    return clampQualityForPlan(initialQ, planRules.id, userEmail);
  });

  useEffect(() => {
    setVideoQualityId((prev) => clampQualityForPlan(prev, planRules.id, userEmail));
  }, [planRules.id, userEmail]);

  const baseAspectFormat = useMemo(
    () => getVideoFormatPreset(videoFormatId, false),
    [videoFormatId]
  );

  const activeFormat = useMemo(
    () => resolveFormatDimensionsForQuality(baseAspectFormat, videoQualityId),
    [baseAspectFormat, videoQualityId]
  );

  const [activeTab, setActiveTab] = useState<StudioTab>('verses_audio');
  const [contentMode, setContentMode] = useState<StudioContentMode>('quran');
  const isQuizMode = contentMode === 'quiz';
  const isVoiceNoteMode = contentMode === 'voice_note';

  const [voiceNoteConfig, setVoiceNoteConfig] = useState<VoiceNoteConfig>(() => {
    const prefs = loadStudioBgPreferences();
    if (prefs.voiceNoteConfig && typeof prefs.voiceNoteConfig === 'object') {
      return normalizeVoiceNoteConfig(prefs.voiceNoteConfig as Partial<VoiceNoteConfig>);
    }
    return DEFAULT_VOICE_NOTE_CONFIG;
  });
  const isVoiceNoteQuranSource =
    isVoiceNoteMode && voiceNoteConfig.audioSource === 'quran';
  const isVoiceNotePhotoBackdrop = isVoiceNotePhotoTheme(voiceNoteConfig.themeId);
  const [voiceAudioLibrary, setVoiceAudioLibrary] = useState<ImportedVoiceAudioItem[]>([]);
  const deletedVoiceAudioIdsRef = useRef<Set<string>>(new Set());
  const [activeVoiceAudioId, setActiveVoiceAudioId] = useState<string | null>(null);
  const [isImportingVoiceAudio, setIsImportingVoiceAudio] = useState<boolean>(false);
  const [voiceAudioImportError, setVoiceAudioImportError] = useState<string | null>(null);
  const [voiceQuranPeaks, setVoiceQuranPeaks] = useState<number[]>([]);
  const [isDecodingVoiceQuranPeaks, setIsDecodingVoiceQuranPeaks] = useState<boolean>(false);
  const [voiceIntervalsByKey, setVoiceIntervalsByKey] = useState<
    Record<string, VoiceAudioInterval[]>
  >({});
  const voiceQuranDecodedRef = useRef<DecodedVerseBuffer[]>([]);
  const voiceQuranDecodedKeyRef = useRef<string>('');
  const [voiceQuranRawDurationSec, setVoiceQuranRawDurationSec] = useState<number>(0);

  // Client-side Subtitling State (Manual, Auto VAD, Live Web Speech, SRT/VTT)
  const [subtitleCuesByKey, setSubtitleCuesByKey] = useState<Record<string, SubtitleCue[]>>(() => {
    try {
      const raw = localStorage.getItem('sanctuaire_studio_subtitles_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && parsed.cuesByKey) {
          return parsed.cuesByKey as Record<string, SubtitleCue[]>;
        }
      }
    } catch {}
    return {};
  });
  const [subtitleStyle, setSubtitleStyle] = useState<SubtitleStyleConfig>(() => {
    try {
      const raw = localStorage.getItem('sanctuaire_studio_subtitles_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && parsed.style) {
          return normalizeSubtitleStyle({
            ...DEFAULT_SUBTITLE_STYLE,
            ...parsed.style,
            burnIntoExport: true,
          });
        }
      }
    } catch {}
    return DEFAULT_SUBTITLE_STYLE;
  });
  const [isSubtitleDrawerOpen, setIsSubtitleDrawerOpen] = useState<boolean>(false);
  const [liveSubtitleInterimText, setLiveSubtitleInterimText] = useState<string>('');

  const [quizTitle, setQuizTitle] = useState<string>('Quiz Islam');
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestionItem[]>(() =>
    getQuestionsByPackId('pack_decouverte')
  );
  const [quizThinkSec, setQuizThinkSec] = useState<number>(5);
  const [quizRevealSec, setQuizRevealSec] = useState<number>(3);
  const [quizShowExplanation, setQuizShowExplanation] = useState<boolean>(true);
  const [quizSoundEnabled, setQuizSoundEnabled] = useState<boolean>(true);
  const [quizNarrator, setQuizNarrator] = useState<QuizNarratorSettings>(() =>
    loadInitialQuizNarratorSettings(loadStudioBgPreferences())
  );
  const [quizMeasuredSpeechDurations, setQuizMeasuredSpeechDurations] = useState<
    Record<string, number>
  >({});
  const [previewingNarrationId, setPreviewingNarrationId] = useState<string | null>(
    null
  );
  const [voicePreviewError, setVoicePreviewError] = useState<string | null>(null);
  const [customQuizDesigns, setCustomQuizDesigns] = useState<QuizVisualDesign[]>(() =>
    loadSavedCustomQuizDesigns()
  );
  const [activeQuizDesign, setActiveQuizDesign] = useState<QuizVisualDesign>(
    () => DEFAULT_QUIZ_DESIGN
  );

  const allQuizDesigns = useMemo(
    () => [...BUILT_IN_QUIZ_DESIGNS, ...customQuizDesigns],
    [customQuizDesigns]
  );

  // Multi-Surah Playlist State — starts blank for new videos (user adds content themselves)
  const [selectedSurahs, setSelectedSurahs] = useState<StudioSurahSelection[]>([]);
  const [loadedSurahs, setLoadedSurahs] = useState<Record<number, LoadedStudioSurah>>({});
  const [loadingSurahNums, setLoadingSurahNums] = useState<number[]>([]);
  const [reciterId, setReciterId] = useState<string>(initialReciter?.id || 'mishary');

  // Background Selection + Persistent Media Library
  const [customMedia, setCustomMedia] = useState<CustomBackgroundMedia[]>([]);
  const [isLoadingLibrary, setIsLoadingLibrary] = useState<boolean>(false);
  const [isSavingMedia, setIsSavingMedia] = useState<boolean>(false);
  const customMediaRef = useRef<CustomBackgroundMedia[]>([]);
  customMediaRef.current = customMedia;

  const [leftTool, setLeftTool] = useState<StudioLeftToolId>('media');
  const [rightTab, setRightTab] = useState<StudioRightInspectorTab>('content');
  const [inspectorTier, setInspectorTier] = useState<StudioInspectorTier>('basic');
  const [bottomBrowserTab, setBottomBrowserTab] = useState<StudioBottomBrowserTab>('media');
  const [isInspectorCollapsed, setIsInspectorCollapsed] = useState<boolean>(false);

  const [colorGrading, setColorGrading] = useState<StudioColorGradingConfig>(() =>
    normalizeStudioColorGrading(loadStudioBgPreferences().colorGrading)
  );
  const [colorUndoStack, setColorUndoStack] = useState<StudioColorGradingConfig[]>([]);
  const [colorRedoStack, setColorRedoStack] = useState<StudioColorGradingConfig[]>([]);
  const [customColorPresets, setCustomColorPresets] = useState<StudioColorPreset[]>(() =>
    loadCustomColorPresets()
  );
  const [bypassColorGrading, setBypassColorGrading] = useState<boolean>(false);
  const [showGridOverlay, setShowGridOverlay] = useState<boolean>(false);
  const [showSafeZones, setShowSafeZones] = useState<boolean>(false);
  const [canvasZoomPct, setCanvasZoomPct] = useState<number | null>(null);
  const [audioMuted, setAudioMuted] = useState<boolean>(false);
  const [audioVolumePct, setAudioVolumePct] = useState<number>(100);
  const [quranTimelinePeaks, setQuranTimelinePeaks] = useState<number[]>([]);
  const [extraAudioTracks, setExtraAudioTracks] = useState<StudioExtraAudioTrack[]>([]);
  const [selectedAudioClip, setSelectedAudioClip] = useState<SelectedAudioClipRef | null>(null);
  const [targetAudioTrackId, setTargetAudioTrackId] = useState<string | null>(null);
  const [extraAudioImportError, setExtraAudioImportError] = useState<string | null>(null);
  const [imageOverlays, setImageOverlays] = useState<StudioImageOverlayItem[]>([]);
  const [selectedImageOverlayId, setSelectedImageOverlayId] = useState<string | null>(null);
  const [textOverlays, setTextOverlays] = useState<StudioTextOverlayItem[]>([]);
  const [selectedTextOverlayId, setSelectedTextOverlayId] = useState<string | null>(null);
  const [optionalTimelineTracks, setOptionalTimelineTracks] =
    useState<StudioOptionalTimelineTracks>({
      textOverlay: false,
      logo: false,
      fx: false,
    });
  const [universalTracks, setUniversalTracks] = useState<StudioUniversalTrack[]>([]);
  const [activeTargetTrackId, setActiveTargetTrackId] = useState<string | null>(null);
  const [selectedUniversalElement, setSelectedUniversalElement] =
    useState<SelectedUniversalElementRef | null>(null);
  const [selectedVisualCut, setSelectedVisualCut] =
    useState<SelectedVisualCutRef | null>(null);
  const [timelineClipboard, setTimelineClipboard] =
    useState<TimelineClipboardPayload | null>(null);
  const [universalPlacementMode, setUniversalPlacementMode] = useState<
    'sequential' | 'playhead'
  >('sequential');

  const [favoriteBgIds, setFavoriteBgIds] = useState<string[]>(() => {
    const prefs = loadStudioBgPreferences();
    return Array.isArray(prefs.favoriteBgIds)
      ? prefs.favoriteBgIds.filter((id): id is string => typeof id === 'string')
      : [];
  });
  const [recentBgIds, setRecentBgIds] = useState<string[]>(() => {
    const prefs = loadStudioBgPreferences();
    return Array.isArray(prefs.recentBgIds)
      ? prefs.recentBgIds.filter((id): id is string => typeof id === 'string')
      : [];
  });
  const [mediaSearchQuery, setMediaSearchQuery] = useState<string>('');
  const [mediaViewMode, setMediaViewMode] = useState<'grid' | 'list'>('grid');

  // Blank background on new videos — user adds images/videos themselves from the Importer bank
  const [bgId, setBgId] = useState<string>(() => {
    if (
      initialBgId &&
      (STUDIO_SOLID_BACKGROUNDS.some((s) => s.id === initialBgId) ||
        MOBILE_VERTICAL_BACKGROUNDS.some((b) => b.id === initialBgId) ||
        STUDIO_4K_BACKGROUNDS.some((b) => b.id === initialBgId))
    ) {
      return initialBgId;
    }
    return '';
  });
  const [quizBgId, setQuizBgId] = useState<string>(() => {
    const prefs = loadStudioBgPreferences();
    return resolveValidQuizBgId(prefs.quizBgId);
  });
  const [quizUseCustomBackdrop, setQuizUseCustomBackdrop] = useState<boolean>(false);
  const [bgFilter, setBgFilter] = useState<StudioMediaFilterId>('all');
  const [textColorOverride, setTextColorOverride] = useState<'auto' | 'light' | 'dark'>(() => {
    const prefs = loadStudioBgPreferences();
    return prefs.textColorOverride || 'auto';
  });
  const [bgVeilOpacity, setBgVeilOpacity] = useState<number>(() => {
    const prefs = loadStudioBgPreferences();
    return typeof prefs.bgVeilOpacity === 'number' ? prefs.bgVeilOpacity : 0.25;
  });
  const [bgBlackBackdrop, setBgBlackBackdrop] = useState<boolean>(() => {
    const prefs = loadStudioBgPreferences();
    return Boolean(prefs.bgBlackBackdrop);
  });
  const [textShadowBoost, setTextShadowBoost] = useState<boolean>(() => {
    const prefs = loadStudioBgPreferences();
    return typeof prefs.textShadowBoost === 'boolean' ? prefs.textShadowBoost : true;
  });
  const [colorTarget, setColorTarget] = useState<StudioTextColorTarget>(() => {
    const prefs = loadStudioBgPreferences();
    return prefs.colorTarget || 'all';
  });
  const [arabicTextColor, setArabicTextColor] = useState<string | null>(() => {
    const prefs = loadStudioBgPreferences();
    return typeof prefs.arabicTextColor === 'string' ? prefs.arabicTextColor : null;
  });
  const [phoneticsTextColor, setPhoneticsTextColor] = useState<string | null>(() => {
    const prefs = loadStudioBgPreferences();
    return typeof prefs.phoneticsTextColor === 'string' ? prefs.phoneticsTextColor : null;
  });
  const [frenchTextColor, setFrenchTextColor] = useState<string | null>(() => {
    const prefs = loadStudioBgPreferences();
    return typeof prefs.frenchTextColor === 'string' ? prefs.frenchTextColor : null;
  });
  const [textOutlineGlowEnabled, setTextOutlineGlowEnabled] = useState<boolean>(() => {
    const prefs = loadStudioBgPreferences();
    return Boolean(prefs.textOutlineGlowEnabled);
  });
  const [textOutlineColor, setTextOutlineColor] = useState<string | null>(() => {
    const prefs = loadStudioBgPreferences();
    return typeof prefs.textOutlineColor === 'string' ? prefs.textOutlineColor : null;
  });
  const [textOutlineWidth, setTextOutlineWidth] = useState<number>(() => {
    const prefs = loadStudioBgPreferences();
    return typeof prefs.textOutlineWidth === 'number' && Number.isFinite(prefs.textOutlineWidth)
      ? Math.max(1, Math.min(8, Math.round(prefs.textOutlineWidth)))
      : 3;
  });
  const [textGlowIntensity, setTextGlowIntensity] = useState<number>(() => {
    const prefs = loadStudioBgPreferences();
    return typeof prefs.textGlowIntensity === 'number' && Number.isFinite(prefs.textGlowIntensity)
      ? Math.max(10, Math.min(100, Math.round(prefs.textGlowIntensity)))
      : 60;
  });
  const [bgBrightness, setBgBrightness] = useState<number>(() =>
    clampBackgroundAdjustment(loadStudioBgPreferences().bgBrightness, 50)
  );
  const [bgSharpness, setBgSharpness] = useState<number>(() =>
    clampBackgroundAdjustment(loadStudioBgPreferences().bgSharpness, 50)
  );
  const [bgContrast, setBgContrast] = useState<number>(() =>
    clampBackgroundAdjustment(loadStudioBgPreferences().bgContrast, 50)
  );
  const [bgImageMotion, setBgImageMotion] = useState<boolean>(() => {
    const prefs = loadStudioBgPreferences();
    return Boolean(prefs.bgImageMotion);
  });
  const [bgMotionStyle, setBgMotionStyle] = useState<QuranBackgroundAnimationId>(() =>
    normalizeQuranBackgroundAnimationId(loadStudioBgPreferences().bgMotionStyle)
  );
  const [bgSlideshowEnabled, setBgSlideshowEnabled] = useState<boolean>(() => {
    const prefs = loadStudioBgPreferences();
    return Boolean(prefs.bgSlideshowEnabled);
  });
  const [bgSlideshowIds, setBgSlideshowIds] = useState<string[]>(() => {
    const prefs = loadStudioBgPreferences();
    return Array.isArray(prefs.bgSlideshowIds)
      ? prefs.bgSlideshowIds.filter((id): id is string => typeof id === 'string' && id.length > 0)
      : [];
  });
  const [bgSlideshowTimingMode, setBgSlideshowTimingMode] = useState<QuranSlideshowTimingMode>(() => {
    const prefs = loadStudioBgPreferences();
    return prefs.bgSlideshowTimingMode === 'per_verse' ||
      prefs.bgSlideshowTimingMode === 'interval'
      ? prefs.bgSlideshowTimingMode
      : 'even';
  });
  const [bgSlideshowIntervalSec, setBgSlideshowIntervalSec] = useState<number>(() =>
    clampSlideshowIntervalSec(loadStudioBgPreferences().bgSlideshowIntervalSec)
  );
  const [bgSlideshowTransitionMode, setBgSlideshowTransitionMode] =
    useState<QuranTransitionSelectionMode>(() =>
      normalizeQuranTransitionSelection(loadStudioBgPreferences().bgSlideshowTransitionMode)
    );
  const [bgSlideshowTransitionDurationSec, setBgSlideshowTransitionDurationSec] =
    useState<number>(() =>
      clampSlideshowTransitionDurationSec(
        loadStudioBgPreferences().bgSlideshowTransitionDurationSec
      )
    );
  const [transitionCategoryFilter, setTransitionCategoryFilter] = useState<
    'all' | QuranTransitionCategory
  >('all');
  const [customLogoUrl, setCustomLogoUrl] = useState<string | null>(() => {
    const prefs = loadStudioBgPreferences();
    return typeof prefs.customLogoDataUrl === 'string' && prefs.customLogoDataUrl
      ? prefs.customLogoDataUrl
      : null;
  });
  const [customLogoName, setCustomLogoName] = useState<string | null>(() => {
    const prefs = loadStudioBgPreferences();
    return typeof prefs.customLogoName === 'string' && prefs.customLogoName
      ? prefs.customLogoName
      : null;
  });
  const [isSavingLogo, setIsSavingLogo] = useState<boolean>(false);

  const [showArabic, setShowArabic] = useState<boolean>(true);
  const [useTajweed, setUseTajweed] = useState<boolean>(true);
  const [showPhonetics, setShowPhonetics] = useState<boolean>(true);
  const [showFrench, setShowFrench] = useState<boolean>(true);
  const [showSurahHeader, setShowSurahHeader] = useState<boolean>(true);
  const [textScale, setTextScale] = useState<'compact' | 'standard' | 'grand'>('standard');
  const [flowMode, setFlowMode] = useState<VideoTemplateId>(() => {
    const prefs = loadStudioBgPreferences();
    if (
      prefs.flowMode &&
      VIDEO_TEMPLATE_PRESETS.some((t) => t.id === prefs.flowMode)
    ) {
      return prefs.flowMode as VideoTemplateId;
    }
    return 'teleprompter';
  });
  const [paceMultiplier, setPaceMultiplier] = useState<number>(1.0);
  const [durationMode, setDurationMode] = useState<'verses' | 'match_video'>('verses');
  const [customOverlayText, setCustomOverlayText] = useState<string>(() => {
    const prefs = loadStudioBgPreferences();
    return typeof prefs.customOverlayText === 'string' ? prefs.customOverlayText : '';
  });
  const [customOverlayMode, setCustomOverlayMode] = useState<VoiceNoteLongTextMode>(() => {
    const prefs = loadStudioBgPreferences();
    return prefs.customOverlayMode === 'scroll' || prefs.customOverlayMode === 'static'
      ? prefs.customOverlayMode
      : 'auto_pages';
  });
  const [customOverlayPosition, setCustomOverlayPosition] = useState<'top' | 'bottom'>(() => {
    const prefs = loadStudioBgPreferences();
    return prefs.customOverlayPosition === 'top' ? 'top' : 'bottom';
  });
  const [customOverlayDiscretion, setCustomOverlayDiscretion] = useState<VoiceNoteTextDiscretion>(() => {
    const prefs = loadStudioBgPreferences();
    return prefs.customOverlayDiscretion === 'normal' || prefs.customOverlayDiscretion === 'large'
      ? prefs.customOverlayDiscretion
      : 'discreet';
  });
  const [isCustomOverlayOpen, setIsCustomOverlayOpen] = useState<boolean>(() => {
    const prefs = loadStudioBgPreferences();
    return Boolean(prefs.customOverlayText && prefs.customOverlayText.trim());
  });
  const [canvasElements, setCanvasElements] = useState<StudioCanvasElementsConfig>(() => {
    const prefs = loadStudioBgPreferences();
    return normalizeCanvasElementsConfig(prefs.canvasElements);
  });
  const [isCanvasEditMode, setIsCanvasEditMode] = useState<boolean>(false);
  const [selectedCanvasElementId, setSelectedCanvasElementId] = useState<
    StudioCanvasElementId | 'subtitles' | null
  >(null);

  // Surah Picker Overlay
  const [isSurahPickerOpen, setIsSurahPickerOpen] = useState<boolean>(false);
  const [surahQuery, setSurahQuery] = useState<string>('');
  const [draftPickerSurahNums, setDraftPickerSurahNums] = useState<number[]>([]);

  // Inline Simulation Playback State
  const [simStatus, setSimStatus] = useState<
    'idle' | 'loading' | 'playing' | 'paused' | 'ended'
  >('idle');
  const [simTimeSec, setSimTimeSec] = useState<number>(0);
  const [measuredDurations, setMeasuredDurations] = useState<Array<number | undefined>>([]);

  // Persistent site-wide background download state
  const bgExport = useBackgroundVideoExport();
  const downloadStatus = bgExport.status;
  const downloadProgressPct = bgExport.progressPct;
  const downloadStatusLabel = bgExport.statusLabel;
  const downloadErrorMsg = bgExport.errorMsg;

  // Refs
  const wasOpenRef = useRef<boolean>(false);
  const loadedSurahsRef = useRef<Record<number, LoadedStudioSurah>>({});
  loadedSurahsRef.current = loadedSurahs;
  const prevConfigSignatureRef = useRef<string | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioGainNodeRef = useRef<GainNode | null>(null);
  const extraAudioControllerRef = useRef<ExtraAudioPlaybackController | null>(null);
  const extraAudioTracksRef = useRef<StudioExtraAudioTrack[]>([]);
  extraAudioTracksRef.current = extraAudioTracks;
  const universalTracksRef = useRef<StudioUniversalTrack[]>([]);
  universalTracksRef.current = universalTracks;
  const voiceAudioLibraryRef = useRef<ImportedVoiceAudioItem[]>([]);
  voiceAudioLibraryRef.current = voiceAudioLibrary;
  const audioMutedRef = useRef<boolean>(audioMuted);
  audioMutedRef.current = audioMuted;
  const audioVolumePctRef = useRef<number>(audioVolumePct);
  audioVolumePctRef.current = audioVolumePct;
  const simStatusRef = useRef(simStatus);
  simStatusRef.current = simStatus;
  const simTimeSecRef = useRef<number>(simTimeSec);
  simTimeSecRef.current = simTimeSec;
  const skipNextExtraAudioRescheduleRef = useRef<boolean>(false);
  const [universalMediaReadyTick, setUniversalMediaReadyTick] = useState<number>(0);
  const selectedUniversalElementRef = useRef<SelectedUniversalElementRef | null>(null);
  selectedUniversalElementRef.current = selectedUniversalElement;
  const timelineClipboardRef = useRef<TimelineClipboardPayload | null>(null);
  timelineClipboardRef.current = timelineClipboard;
  const universalPlacementModeRef = useRef<'sequential' | 'playhead'>('sequential');
  universalPlacementModeRef.current = universalPlacementMode;
  const universalMediaCacheRef = useRef<{
    images: Map<string, HTMLImageElement>;
    videos: Map<string, HTMLVideoElement>;
  }>({ images: new Map(), videos: new Map() });
  const universalImportTargetRef = useRef<{
    trackId: string;
    kind: TimelineElementKind;
  } | null>(null);
  const universalVideoFileInputRef = useRef<HTMLInputElement | null>(null);
  const universalImageFileInputRef = useRef<HTMLInputElement | null>(null);
  const universalAudioFileInputRef = useRef<HTMLInputElement | null>(null);
  const extraAudioFileInputRef = useRef<HTMLInputElement | null>(null);
  const imageOverlaysRef = useRef<StudioImageOverlayItem[]>([]);
  imageOverlaysRef.current = imageOverlays;
  const textOverlaysRef = useRef<StudioTextOverlayItem[]>([]);
  textOverlaysRef.current = textOverlays;
  const overlayImagesMapRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const imageOverlayFileInputRef = useRef<HTMLInputElement | null>(null);
  const createdOverlayBlobUrlsRef = useRef<string[]>([]);
  const extraAudioTargetTrackIdRef = useRef<string | null>(null);
  const extraAudioStoreOnlyRef = useRef<boolean>(false);
  const pendingAudioImportStartSecRef = useRef<number | null>(null);
  const pendingAudioImportVoiceEffectRef = useRef<VoiceEffectPresetId>('original');
  const decodedBuffersRef = useRef<DecodedVerseBuffer[]>([]);
  const decodedSimKeyRef = useRef<string>('');
  const playbackHandleRef = useRef<ScheduledPlaybackHandle | null>(null);
  const simCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const simLayoutRef = useRef<ReturnType<typeof precomputeVideoCanvasLayout> | null>(null);
  const simRenderOptsRef = useRef<VideoCanvasRenderOptions | null>(null);
  const simMediaRef = useRef<{
    bgImage: HTMLImageElement | null;
    bgSlideshowImages: HTMLImageElement[];
    bgVideo: HTMLVideoElement | null;
  }>({ bgImage: null, bgSlideshowImages: [], bgVideo: null });
  const simTimelineRef = useRef<ReturnType<typeof buildContinuousTimeline> | null>(null);
  const hasExplicitPlaybackSeekRef = useRef<boolean>(false);
  const playbackStartCtxTimeRef = useRef<number>(0);
  const playbackStartOffsetRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const simAbortRef = useRef<AbortController | null>(null);
  const mediaFileInputRef = useRef<HTMLInputElement | null>(null);
  const videoFileInputRef = useRef<HTMLInputElement | null>(null);
  const imageFileInputRef = useRef<HTMLInputElement | null>(null);
  const subtitleFileInputRef = useRef<HTMLInputElement | null>(null);
  const logoFileInputRef = useRef<HTMLInputElement | null>(null);
  const [mediaPoolImportNotice, setMediaPoolImportNotice] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Auto-save & persistent draft tracking
  const activeDraftIdRef = useRef<string>(createDraftId());
  const draftCustomTitleRef = useRef<string>('');
  const lastAppliedDraftNonceRef = useRef<number | null>(null);
  const skipNextAutoSaveRef = useRef<boolean>(true);
  const hasUserEditedDraftRef = useRef<boolean>(false);
  const draftJustSavedTimerRef = useRef<number | null>(null);
  const [lastDraftSavedAt, setLastDraftSavedAt] = useState<number | null>(null);
  const [draftJustSaved, setDraftJustSaved] = useState<boolean>(false);
  const [draftSaveKind, setDraftSaveKind] = useState<StudioDraftSaveKind>('auto');

  // Per-video asset selection scope (from Studio Hub)
  const [projectSelectionActive, setProjectSelectionActive] = useState<boolean>(false);
  const [projectSelectedMediaIds, setProjectSelectedMediaIds] = useState<string[]>([]);
  const [projectSelectedAudioIds, setProjectSelectedAudioIds] = useState<string[]>([]);

  useWakeLock(isOpen && (simStatus === 'playing' || downloadStatus === 'preparing'));

  useEffect(() => {
    setBackgroundExportStudioOpen(isOpen);
    return () => {
      setBackgroundExportStudioOpen(false);
    };
  }, [isOpen]);

  // Load persistent media library when studio opens
  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setIsLoadingLibrary(true);
    loadStudioMediaLibrary()
      .then((items) => {
        if (!active) {
          for (const it of items) {
            try {
              URL.revokeObjectURL(it.url);
              if (it.thumbUrl) URL.revokeObjectURL(it.thumbUrl);
            } catch {}
          }
          return;
        }
        const previousCustomItems = customMediaRef.current;
        setCustomMedia(items);
        // Re-link any draft-restored universal track image/video elements whose blob: URLs expired after reload
        if (items.length > 0) {
          setUniversalTracks((prev) => {
            let changed = false;
            const next = prev.map((tr) => {
              let trChanged = false;
              const nextEls = (tr.elements || []).map((el) => {
                if (
                  (el.kind !== 'image' && el.kind !== 'video') ||
                  !el.url ||
                  !el.url.startsWith('blob:')
                ) {
                  return el;
                }
                const normLabel = (el.label || '').trim().toLowerCase();
                const matched = items.find(
                  (m) => m.kind === el.kind && (m.name || '').trim().toLowerCase() === normLabel
                );
                if (matched && matched.url && matched.url !== el.url) {
                  trChanged = true;
                  return {
                    ...el,
                    url: matched.url,
                    thumbUrl: matched.thumbUrl || el.thumbUrl,
                  };
                }
                return el;
              });
              if (trChanged) {
                changed = true;
                return { ...tr, elements: nextEls };
              }
              return tr;
            });
            return changed ? next : prev;
          });
        }
        if (previousCustomItems.length > 0) {
          setTimeout(() => {
            for (const prev of previousCustomItems) {
              try {
                URL.revokeObjectURL(prev.url);
                if (prev.thumbUrl) URL.revokeObjectURL(prev.thumbUrl);
              } catch {}
            }
          }, 1500);
        }
        const hasExplicitProjectBg =
          draftRequest?.mode === 'resume' ||
          Boolean(draftRequest?.bundle?.selectedMediaIds.length);
        // Keep new projects blank — only resume drafts / explicit bundles set a default background
        void hasExplicitProjectBg;
      })
      .finally(() => {
        if (active) setIsLoadingLibrary(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen]);

  // Load saved imported voice audios when studio opens (scoped to selected IDs when active!)
  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const loader = projectSelectionActive
      ? loadSavedVoiceAudioByIds(projectSelectedAudioIds)
      : loadSavedVoiceAudioLibrary();
    loader
      .then((rawItems) => {
        if (!active) return;
        const items = rawItems.filter((a) => !deletedVoiceAudioIdsRef.current.has(a.id));
        setVoiceAudioLibrary(items);
        setActiveVoiceAudioId((prev) =>
          prev && items.some((a) => a.id === prev) ? prev : null
        );
        // Hydrate any draft-restored custom audio clips with PCM channels from saved audio library
        if (items.length > 0) {
          setExtraAudioTracks((prev) => {
            let changed = false;
            const next = prev.map((t) => {
              let trackChanged = false;
              const nextClips = (t.clips || []).map((c) => {
                if (
                  c.kind === 'custom' &&
                  c.voiceAudioId &&
                  (!c.channels || c.channels.length === 0)
                ) {
                  const matched = items.find((a) => a.id === c.voiceAudioId);
                  if (matched) {
                    trackChanged = true;
                    const cloned = cloneAudioBufferChannels(matched.buffer);
                    const peaks =
                      c.peaks && c.peaks.length >= 6
                        ? c.peaks
                        : extractWaveformPeaksFromAudioBuffer(matched.buffer, 48);
                    return {
                      ...c,
                      channels: cloned.channels,
                      sampleRate: cloned.sampleRate,
                      peaks,
                    };
                  }
                }
                return c;
              });
              if (trackChanged) {
                changed = true;
                return { ...t, clips: nextClips };
              }
              return t;
            });
            return changed ? next : prev;
          });
          // Hydrate draft-restored voice/custom audio elements inside universalTracks (channels are stripped on draft save)
          setUniversalTracks((prev) => {
            let changed = false;
            const next = prev.map((tr) => {
              let trChanged = false;
              const nextEls = (tr.elements || []).map((el) => {
                if (
                  (el.kind !== 'voice' && el.kind !== 'music') ||
                  (el.kind === 'music' && el.presetId) ||
                  (el.channels && el.channels.length > 0)
                ) {
                  return el;
                }
                const normLabel = (el.label || '').trim().toLowerCase();
                const matched =
                  (el.voiceAudioId
                    ? items.find((a) => a.id === el.voiceAudioId)
                    : undefined) ||
                  (normLabel
                    ? items.find((a) => (a.name || '').trim().toLowerCase() === normLabel)
                    : undefined);
                if (matched && matched.buffer && matched.buffer.numberOfChannels > 0) {
                  trChanged = true;
                  const cloned = cloneAudioBufferChannels(matched.buffer);
                  const peaks =
                    el.peaks && el.peaks.length >= 6
                      ? el.peaks
                      : extractWaveformPeaksFromAudioBuffer(matched.buffer, 48);
                  return {
                    ...el,
                    voiceAudioId: el.voiceAudioId || matched.id,
                    channels: cloned.channels,
                    sampleRate: cloned.sampleRate,
                    peaks,
                  };
                }
                return el;
              });
              if (trChanged) {
                changed = true;
                return { ...tr, elements: nextEls };
              }
              return tr;
            });
            return changed ? next : prev;
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isOpen, projectSelectionActive, projectSelectedAudioIds]);

  // Persist user preferences
  useEffect(() => {
    saveStudioBgPreferences({
      bgId,
      bgSlideshowEnabled,
      bgSlideshowIds,
      bgSlideshowTimingMode,
      bgSlideshowIntervalSec,
      bgSlideshowTransitionMode,
      bgSlideshowTransitionDurationSec,
      quizBgId,
      quizNarrator,
      quizFemmeDefaultApplied: true,
      textColorOverride,
      bgVeilOpacity,
      bgBlackBackdrop,
      textShadowBoost,
      arabicTextColor,
      phoneticsTextColor,
      frenchTextColor,
      colorTarget,
      textOutlineGlowEnabled,
      textOutlineColor,
      textOutlineWidth,
      textGlowIntensity,
      bgBrightness,
      bgSharpness,
      bgContrast,
      colorGrading,
      subtitleStyle,
      favoriteBgIds,
      recentBgIds,
      bgImageMotion,
      bgMotionStyle,
      videoFormatId,
      videoQualityId,
      flowMode,
      customLogoDataUrl: customLogoUrl,
      customLogoName,
      voiceNoteConfig,
      customOverlayText,
      customOverlayMode,
      customOverlayPosition,
      customOverlayDiscretion,
      canvasElements,
    });
  }, [
    bgId,
    bgSlideshowEnabled,
    bgSlideshowIds,
    bgSlideshowTimingMode,
    bgSlideshowIntervalSec,
    bgSlideshowTransitionMode,
    bgSlideshowTransitionDurationSec,
    quizBgId,
    quizNarrator,
    textColorOverride,
    bgVeilOpacity,
    bgBlackBackdrop,
    textShadowBoost,
    arabicTextColor,
    phoneticsTextColor,
    frenchTextColor,
    colorTarget,
    textOutlineGlowEnabled,
    textOutlineColor,
    textOutlineWidth,
    textGlowIntensity,
    bgBrightness,
    bgSharpness,
    bgContrast,
    colorGrading,
    subtitleStyle,
    favoriteBgIds,
    recentBgIds,
    bgImageMotion,
    bgMotionStyle,
    videoFormatId,
    videoQualityId,
    flowMode,
    customLogoUrl,
    customLogoName,
    voiceNoteConfig,
    customOverlayText,
    customOverlayMode,
    customOverlayPosition,
    customOverlayDiscretion,
    canvasElements,
  ]);

  // Initialize selection strictly on closed -> open transition (starts blank for new videos)
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      setReciterId(initialReciter?.id || 'mishary');
      setPlanRestrictionNotice(null);
      if (draftRequest?.mode !== 'resume' && !draftRequest?.bundle?.quranSelection) {
        setSelectedSurahs([]);
        setBgId('');
      }
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, initialReciter?.id, draftRequest?.mode, draftRequest?.bundle?.quranSelection]);

  // Re-clamp existing verse selections if user drops to a tier with a stricter verse limit (e.g. Test = 3 verses max)
  useEffect(() => {
    if (!Number.isFinite(planRules.maxVerses)) return;
    setSelectedSurahs((prev) => {
      let budget = planRules.maxVerses;
      let changed = false;
      const next: StudioSurahSelection[] = [];
      for (const item of prev) {
        if (budget <= 0) {
          changed = true;
          continue;
        }
        const meta = getSurahMeta(item.surahNumber);
        const norm = normalizeVerseRange(item.startAyah, item.endAyah, meta.numberOfAyahs);
        const count = norm.endAyah - norm.startAyah + 1;
        if (count > budget) {
          changed = true;
          next.push({
            ...item,
            startAyah: norm.startAyah,
            endAyah: norm.startAyah + budget - 1,
          });
          budget = 0;
        } else {
          next.push(item);
          budget -= count;
        }
      }
      return changed ? next : prev;
    });

    setQuizQuestions((prev) => {
      if (prev.length <= planRules.maxVerses) return prev;
      return prev.slice(0, Math.max(1, planRules.maxVerses));
    });
  }, [planRules.maxVerses]);

  // Non-destructive Surah verse loader
  const selectedSurahNumbersKey = useMemo(
    () =>
      Array.from(new Set<number>(selectedSurahs.map((s) => s.surahNumber)))
        .sort((a, b) => a - b)
        .join(','),
    [selectedSurahs]
  );

  useEffect(() => {
    if (!isOpen || !selectedSurahNumbersKey) return;
    let active = true;
    const nums = selectedSurahNumbersKey
      .split(',')
      .map(Number)
      .filter((n) => n > 0 && !loadedSurahsRef.current[n]);

    if (nums.length === 0) return;
    setLoadingSurahNums((prev) => Array.from(new Set([...prev, ...nums])));

    Promise.all(
      nums.map(async (num) => {
        const meta = getSurahMeta(num);
        const loaded = await fetchSurahVersesForStudio(meta);
        return { num, loaded };
      })
    )
      .then((results) => {
        if (!active) return;
        setLoadedSurahs((prev) => {
          const next = { ...prev };
          for (const item of results) {
            next[item.num] = item.loaded;
          }
          return next;
        });
      })
      .finally(() => {
        if (!active) return;
        setLoadingSurahNums((prev) => prev.filter((n) => !nums.includes(n)));
      });

    return () => {
      active = false;
    };
  }, [isOpen, selectedSurahNumbersKey]);

  const isLoadingVerses = loadingSurahNums.length > 0;

  const loadedVersesMap = useMemo(() => {
    const map: Record<number, StudioAyahItem[]> = {};
    for (const [key, val] of Object.entries(loadedSurahs) as Array<[string, LoadedStudioSurah]>) {
      map[Number(key)] = val.ayahs;
    }
    return map;
  }, [loadedSurahs]);

  const primarySelection = selectedSurahs[0] || {
    id: 'fallback',
    surahNumber: initialSurahNum || 1,
    startAyah: 1,
    endAyah: 5,
  };
  const primarySurahMeta = useMemo(
    () => getSurahMeta(primarySelection.surahNumber),
    [primarySelection.surahNumber]
  );
  const primaryNormalizedRange = useMemo(
    () =>
      normalizeVerseRange(
        primarySelection.startAyah,
        primarySelection.endAyah,
        primarySurahMeta.numberOfAyahs
      ),
    [primarySelection.startAyah, primarySelection.endAyah, primarySurahMeta.numberOfAyahs]
  );

  const selectedReciter: Reciter = useMemo(
    () => RECITERS.find((r) => r.id === reciterId) || RECITERS[0],
    [reciterId]
  );

  const baseVideoSequence = useMemo(
    () => buildMultiSurahVideoSequence(selectedSurahs, loadedVersesMap, ALL_114_SURAHS),
    [selectedSurahs, loadedVersesMap]
  );

  const totalSelectedVerses = useMemo(
    () => baseVideoSequence.filter((v) => !v.isBismillah).length,
    [baseVideoSequence]
  );

  const playlistSummaryLabel = useMemo(() => {
    if (selectedSurahs.length === 0) {
      return 'Nouveau projet';
    }
    if (selectedSurahs.length === 1) {
      const meta = getSurahMeta(selectedSurahs[0].surahNumber);
      const norm = normalizeVerseRange(
        selectedSurahs[0].startAyah,
        selectedSurahs[0].endAyah,
        meta.numberOfAyahs
      );
      const isFull = norm.startAyah === 1 && norm.endAyah === meta.numberOfAyahs;
      return isFull
        ? `${meta.name} (complète)`
        : `${meta.name} (${norm.startAyah}–${norm.endAyah})`;
    }
    const first = getSurahMeta(selectedSurahs[0].surahNumber).name;
    const last = getSurahMeta(selectedSurahs[selectedSurahs.length - 1].surahNumber).name;
    return `${selectedSurahs.length} sourates (${first} → ${last})`;
  }, [selectedSurahs]);

  const sequenceSignature = useMemo(
    () =>
      selectedSurahs
        .map((s) => `${s.surahNumber}:${s.startAyah}-${s.endAyah}`)
        .join('|'),
    [selectedSurahs]
  );

  // Playlist mutation helpers
  const updateSurahRange = useCallback(
    (selectionId: string, startAyah: number, endAyah: number) => {
      let hitLimit = false;
      setSelectedSurahs((prev) => {
        const otherVersesCount = prev.reduce((sum, item) => {
          if (item.id === selectionId) return sum;
          const m = getSurahMeta(item.surahNumber);
          const n = normalizeVerseRange(item.startAyah, item.endAyah, m.numberOfAyahs);
          return sum + (n.endAyah - n.startAyah + 1);
        }, 0);

        return prev.map((item) => {
          if (item.id !== selectionId) return item;
          const meta = getSurahMeta(item.surahNumber);
          const enforced = enforceVerseRangeForPlan(
            startAyah,
            endAyah,
            meta.numberOfAyahs,
            planRules.id,
            userEmail,
            otherVersesCount
          );
          if (enforced.wasCapped) hitLimit = true;
          return { ...item, startAyah: enforced.startAyah, endAyah: enforced.endAyah };
        });
      });

      if (hitLimit) {
        setPlanRestrictionNotice(
          `Le forfait ${planRules.name} est limité à ${planRules.maxVerses} versets de suite maximum. Passez à Basique, Pro ou MAX pour des versets illimités.`
        );
      } else {
        setPlanRestrictionNotice(null);
      }
    },
    [planRules.id, planRules.name, planRules.maxVerses, userEmail]
  );

  const moveSurahItem = useCallback((index: number, delta: -1 | 1) => {
    setSelectedSurahs((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  }, []);

  const removeSurahItem = useCallback((selectionId: string) => {
    setSelectedSurahs((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((item) => item.id !== selectionId);
    });
  }, []);

  const applySurahCompilation = useCallback(
    (surahNumbers: number[]) => {
      const uniqueNums = Array.from(new Set(surahNumbers)).filter((n) => n >= 1 && n <= 114);
      if (uniqueNums.length === 0) return;

      if (Number.isFinite(planRules.maxVerses)) {
        const cappedNums = uniqueNums.slice(0, planRules.maxVerses);
        setSelectedSurahs(
          cappedNums.map((num, idx) => ({
            id: makeSelectionId(num),
            surahNumber: num,
            startAyah: 1,
            endAyah:
              cappedNums.length === 1
                ? Math.min(getSurahMeta(num).numberOfAyahs, planRules.maxVerses)
                : idx === 0 && cappedNums.length === 2
                ? Math.min(getSurahMeta(num).numberOfAyahs, 2)
                : 1,
          }))
        );
        setPlanRestrictionNotice(
          `Forfait ${planRules.name} : maximum ${planRules.maxVerses} versets de suite autorisés. Passez à un forfait supérieur pour des sourates complètes.`
        );
        return;
      }

      setPlanRestrictionNotice(null);
      setSelectedSurahs((prev) =>
        uniqueNums.map((num) => {
          const existing = prev.find((p) => p.surahNumber === num);
          if (existing) return existing;
          const meta = getSurahMeta(num);
          return {
            id: makeSelectionId(num),
            surahNumber: num,
            startAyah: 1,
            endAyah: meta.numberOfAyahs,
          };
        })
      );
    },
    [planRules.maxVerses, planRules.name]
  );

  const openSurahPicker = () => {
    setDraftPickerSurahNums(selectedSurahs.map((s) => s.surahNumber));
    setIsSurahPickerOpen(true);
  };

  const toggleDraftSurah = (surahNumber: number) => {
    setDraftPickerSurahNums((prev) => {
      if (prev.includes(surahNumber)) {
        return prev.length > 1 ? prev.filter((n) => n !== surahNumber) : prev;
      }
      return [...prev, surahNumber];
    });
  };

  const confirmSurahPicker = () => {
    applySurahCompilation(draftPickerSurahNums);
    setIsSurahPickerOpen(false);
  };

  // Quiz mutation helpers (unlimited questions allowed)
  const applyQuizPack = useCallback((packId: string) => {
    const packQuestions = getQuestionsByPackId(packId).map((q, idx) =>
      normalizeQuizQuestion(q, idx)
    );
    setQuizQuestions(packQuestions);
    setPlanRestrictionNotice(null);
  }, []);

  const addQuizBankQuestion = useCallback((item: QuizQuestionItem) => {
    setQuizQuestions((prev) => {
      if (prev.some((q) => q.id === item.id)) return prev;
      return [
        ...prev,
        { ...item, options: [...item.options] as [string, string, string, string] },
      ];
    });
    setPlanRestrictionNotice(null);
  }, []);

  const addBlankQuizQuestion = useCallback(() => {
    setQuizQuestions((prev) => {
      const nextNum = prev.length + 1;
      const blank = normalizeQuizQuestion(
        {
          id: `custom_${Date.now().toString(36)}_${nextNum}`,
          category: 'coran',
          question: `Question islamique ${nextNum} ?`,
          options: ['Réponse A', 'Réponse B', 'Réponse C', 'Réponse D'],
          correctIndex: 0,
        },
        prev.length
      );
      return [...prev, blank];
    });
    setPlanRestrictionNotice(null);
  }, []);

  const handleAutoFillQuiz = useCallback(
    (opts: {
      mode: 'replace' | 'append' | 'fill_blanks';
      category: QuizCategoryId | 'all';
      count: number;
    }): number => {
      if (opts.mode === 'replace') {
        const generated = generateAutoFillQuestions({
          count: opts.count,
          category: opts.category,
        });
        if (generated.length === 0) return 0;
        setQuizQuestions(generated);
        setQuizTitle((prev) => {
          const clean = prev.trim();
          if (
            !clean ||
            clean === 'Quiz Islam' ||
            clean.startsWith('Quiz ')
          ) {
            return getSuggestedQuizTitleForCategory(opts.category);
          }
          return prev;
        });
        setPlanRestrictionNotice(null);
        return generated.length;
      }

      if (opts.mode === 'append') {
        const generated = generateAutoFillQuestions({
          count: opts.count,
          category: opts.category,
          excludeQuestions: quizQuestions,
        });
        if (generated.length === 0) return 0;
        setQuizQuestions((prev) => [...prev, ...generated]);
        setPlanRestrictionNotice(null);
        return generated.length;
      }

      // fill_blanks
      const result = fillBlankQuizQuestions(quizQuestions, {
        category: opts.category,
      });
      if (result.filledCount > 0) {
        setQuizQuestions(result.questions);
      }
      setPlanRestrictionNotice(null);
      return result.filledCount;
    },
    [quizQuestions]
  );

  const handleAutoFillSingleQuestion = useCallback(
    (id: string, category?: QuizCategoryId | 'all') => {
      setQuizQuestions((prev) => {
        const result = autoFillSingleQuestion(prev, id, {
          category: category || 'all',
        });
        return result.questions;
      });
      setPlanRestrictionNotice(null);
    },
    []
  );

  const handleApplyParsedQuizQuestions = useCallback(
    (parsedQuestions: QuizQuestionItem[], mode: 'replace' | 'append'): number => {
      if (!Array.isArray(parsedQuestions) || parsedQuestions.length === 0) {
        return 0;
      }
      if (mode === 'replace') {
        const normalized = parsedQuestions.map((q, idx) =>
          normalizeQuizQuestion(q, idx)
        );
        setQuizQuestions(normalized);
        setPlanRestrictionNotice(null);
        return normalized.length;
      }
      const baseLen = quizQuestions.length;
      const normalized = parsedQuestions.map((q, idx) =>
        normalizeQuizQuestion(q, baseLen + idx)
      );
      setQuizQuestions((prev) => [...prev, ...normalized]);
      setPlanRestrictionNotice(null);
      return normalized.length;
    },
    [quizQuestions.length]
  );

  const handleApplyParsedQuizScript = useCallback(
    (
      parsed: ParsedQuizTextResult,
      mode: 'replace' | 'append'
    ): { questionsCount: number; narrationCount: number } => {
      const sourceItems: ParsedQuizTextResult['questionBlocks'] =
        parsed.questionBlocks && parsed.questionBlocks.length > 0
          ? parsed.questionBlocks
          : parsed.questions.map((q) => ({ question: q }));

      if (sourceItems.length === 0) {
        return { questionsCount: 0, narrationCount: 0 };
      }

      const baseIdx = mode === 'append' ? quizQuestions.length : 0;
      const normalizedQuestions = sourceItems.map((item, idx) =>
        normalizeQuizQuestion(item.question, baseIdx + idx)
      );

      if (mode === 'replace') {
        setQuizQuestions(normalizedQuestions);
      } else {
        setQuizQuestions((prev) => [...prev, ...normalizedQuestions]);
      }

      if (parsed.quizTitle && parsed.quizTitle.trim()) {
        setQuizTitle((prev) => {
          const cleanPrev = prev.trim();
          if (
            mode === 'replace' ||
            !cleanPrev ||
            cleanPrev === 'Quiz Islam' ||
            cleanPrev.startsWith('Quiz ')
          ) {
            return parsed.quizTitle!.trim().slice(0, 44);
          }
          return prev;
        });
      }

      const generatedBlocks: QuizNarrationBlock[] = [];
      if (parsed.openingText && parsed.openingText.trim()) {
        generatedBlocks.push(
          createQuizNarrationBlock('video_opening', {
            text: parsed.openingText.trim(),
            showOnScreen: parsed.openingShowOnScreen ?? true,
          })
        );
      }

      sourceItems.forEach((item, idx) => {
        const targetQ = normalizedQuestions[idx];
        const qIndex = baseIdx + idx;
        if (item.beforeText && item.beforeText.trim()) {
          generatedBlocks.push(
            createQuizNarrationBlock('before_question', {
              targetQuestionId: targetQ.id,
              questionIndex: qIndex,
              text: item.beforeText.trim(),
              showOnScreen: item.beforeShowOnScreen ?? true,
            })
          );
        }
        if (item.afterText && item.afterText.trim()) {
          generatedBlocks.push(
            createQuizNarrationBlock('after_question', {
              targetQuestionId: targetQ.id,
              questionIndex: qIndex,
              text: item.afterText.trim(),
              showOnScreen: item.afterShowOnScreen ?? true,
            })
          );
        }
      });

      if (parsed.closingText && parsed.closingText.trim()) {
        generatedBlocks.push(
          createQuizNarrationBlock('video_closing', {
            text: parsed.closingText.trim(),
            showOnScreen: parsed.closingShowOnScreen ?? true,
          })
        );
      }

      if (generatedBlocks.length > 0) {
        setQuizNarrator((prev) => ({
          ...prev,
          enabled: true,
          blocks:
            mode === 'replace'
              ? generatedBlocks
              : [...prev.blocks, ...generatedBlocks],
        }));
      }

      setPlanRestrictionNotice(null);
      return {
        questionsCount: normalizedQuestions.length,
        narrationCount: generatedBlocks.length,
      };
    },
    [quizQuestions.length]
  );

  const handleSelectQuizDesign = useCallback((design: QuizVisualDesign) => {
    setActiveQuizDesign(design);
    setFrenchTextColor(null);
  }, []);

  const handleChangeActiveQuizDesign = useCallback(
    (patch: Partial<QuizVisualDesign>) => {
      setActiveQuizDesign((prev) => {
        const next = { ...prev, ...patch };
        if (next.isCustom) {
          setCustomQuizDesigns((list) => {
            const updated = list.map((d) => (d.id === next.id ? next : d));
            saveCustomQuizDesigns(updated);
            return updated;
          });
        }
        return next;
      });
      if (patch.questionTextColor) {
        setFrenchTextColor(null);
      }
    },
    []
  );

  const handleSaveAsNewQuizDesign = useCallback(
    (name: string) => {
      const created = createCustomQuizDesign(activeQuizDesign, name);
      setCustomQuizDesigns((prev) => {
        const next = [...prev, created];
        saveCustomQuizDesigns(next);
        return next;
      });
      setActiveQuizDesign(created);
    },
    [activeQuizDesign]
  );

  const handleDeleteCustomQuizDesign = useCallback(
    (id: string) => {
      setCustomQuizDesigns((prev) => {
        const next = prev.filter((d) => d.id !== id);
        saveCustomQuizDesigns(next);
        return next;
      });
      setActiveQuizDesign((prev) =>
        prev.id === id ? DEFAULT_QUIZ_DESIGN : prev
      );
    },
    []
  );

  const updateQuizQuestionItem = useCallback(
    (id: string, patch: Partial<QuizQuestionItem>) => {
      setQuizQuestions((prev) =>
        prev.map((q) => (q.id === id ? { ...q, ...patch } : q))
      );
    },
    []
  );

  const moveQuizQuestionItem = useCallback((index: number, delta: -1 | 1) => {
    setQuizQuestions((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  }, []);

  const removeQuizQuestionItem = useCallback((id: string) => {
    setQuizQuestions((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((q) => q.id !== id);
    });
  }, []);

  // Resolve Active Background
  const activeCustomMedia = useMemo(
    () => customMedia.find((m) => m.id === bgId) || null,
    [customMedia, bgId]
  );
  const activeVerticalBg = useMemo(
    () => MOBILE_VERTICAL_BACKGROUNDS.find((b) => b.id === bgId) || null,
    [bgId]
  );
  const active4kBg = useMemo(
    () => STUDIO_4K_BACKGROUNDS.find((b) => b.id === bgId) || null,
    [bgId]
  );
  const activeSolidBg = useMemo(
    () => STUDIO_SOLID_BACKGROUNDS.find((s) => s.id === bgId) || null,
    [bgId]
  );

  const activeQuizAnimatedBg = useMemo(
    () => getQuizAnimatedBgPreset(quizBgId),
    [quizBgId]
  );

  const imageBackgroundLookup = useMemo(() => {
    const map = new Map<
      string,
      { id: string; name: string; url: string; thumbUrl: string; polarity: 'dark' | 'light' }
    >();
    for (const m of customMedia) {
      if (m.kind === 'image') {
        map.set(m.id, {
          id: m.id,
          name: m.name,
          url: m.url,
          thumbUrl: m.thumbUrl || m.url,
          polarity: 'dark',
        });
      }
    }
    for (const b of MOBILE_VERTICAL_BACKGROUNDS) {
      map.set(b.id, {
        id: b.id,
        name: b.name,
        url: b.url,
        thumbUrl: b.thumbUrl,
        polarity: b.polarity,
      });
    }
    for (const b of STUDIO_4K_BACKGROUNDS) {
      map.set(b.id, {
        id: b.id,
        name: b.name,
        url: b.url,
        thumbUrl: b.thumbUrl,
        polarity: b.polarity,
      });
    }
    return map;
  }, [customMedia]);

  const resolvedSlideshowItems = useMemo(() => {
    const list: Array<{
      id: string;
      name: string;
      url: string;
      thumbUrl: string;
      polarity: 'dark' | 'light';
    }> = [];
    for (const id of bgSlideshowIds) {
      const found = imageBackgroundLookup.get(id);
      if (found) list.push(found);
    }
    return list;
  }, [bgSlideshowIds, imageBackgroundLookup]);

  const hasSelectedCustomMediaForVoice =
    Boolean(activeCustomMedia) ||
    (bgSlideshowEnabled && resolvedSlideshowItems.length > 0);

  const voiceNoteUsesMediaBackdrop =
    voiceNoteConfig.backdropMode === 'theme'
      ? false
      : voiceNoteConfig.backdropMode === 'media'
      ? true
      : isVoiceNotePhotoBackdrop || hasSelectedCustomMediaForVoice;

  const isQuizCustomMediaActive =
    isQuizMode &&
    quizUseCustomBackdrop &&
    (Boolean(activeCustomMedia) ||
      (bgSlideshowEnabled && resolvedSlideshowItems.length > 0) ||
      Boolean(activeVerticalBg || active4kBg));

  const isSlideshowActive =
    (!isQuizMode || isQuizCustomMediaActive) &&
    (!isVoiceNoteMode || voiceNoteUsesMediaBackdrop) &&
    bgSlideshowEnabled &&
    resolvedSlideshowItems.length > 0;

  const activeSlideshowUrls = useMemo(
    () => (isSlideshowActive ? resolvedSlideshowItems.map((it) => it.url) : []),
    [isSlideshowActive, resolvedSlideshowItems]
  );

  const isVoiceNoteSolidTheme =
    isVoiceNoteMode && !voiceNoteUsesMediaBackdrop;

  const activeMediaKind: 'video' | 'image' | 'solid' =
    (isQuizMode && !isQuizCustomMediaActive) || isVoiceNoteSolidTheme
      ? 'solid'
      : isSlideshowActive
      ? 'image'
      : activeCustomMedia
      ? activeCustomMedia.kind
      : activeVerticalBg || active4kBg
      ? 'image'
      : 'solid';
  const activeMediaUrl: string | null =
    (isQuizMode && !isQuizCustomMediaActive) || isVoiceNoteSolidTheme
      ? null
      : isSlideshowActive
      ? resolvedSlideshowItems[0]?.url || null
      : activeCustomMedia
      ? activeCustomMedia.url
      : activeVerticalBg?.url || active4kBg?.url || null;

  const isLightSurface = useMemo(() => {
    if (textColorOverride === 'dark') return true;
    if (textColorOverride === 'light') return false;
    if (bgBlackBackdrop) return false;
    if (isQuizMode) return activeQuizAnimatedBg.polarity === 'light';
    if (isSlideshowActive) {
      const lightCount = resolvedSlideshowItems.filter((it) => it.polarity === 'light').length;
      return lightCount > resolvedSlideshowItems.length * 0.65;
    }
    if (activeSolidBg) return activeSolidBg.polarity === 'light';
    if (activeVerticalBg) return activeVerticalBg.polarity === 'light';
    if (active4kBg) return active4kBg.polarity === 'light';
    return false;
  }, [
    textColorOverride,
    bgBlackBackdrop,
    isQuizMode,
    isSlideshowActive,
    resolvedSlideshowItems,
    activeQuizAnimatedBg,
    activeSolidBg,
    activeVerticalBg,
    active4kBg,
  ]);

  const bgSurfaceColor = useMemo(() => {
    if (isQuizMode) return activeQuizAnimatedBg.baseColor;
    if (isSlideshowActive) return isLightSurface ? '#FCFCFB' : '#050505';
    if (activeSolidBg) return activeSolidBg.color;
    return isLightSurface ? '#FCFCFB' : '#050505';
  }, [isQuizMode, isSlideshowActive, activeQuizAnimatedBg, activeSolidBg, isLightSurface]);

  const visibleCustomMedia = useMemo(
    () =>
      filterItemsBySelectedIds(
        customMedia,
        projectSelectedMediaIds,
        projectSelectionActive
      ),
    [customMedia, projectSelectedMediaIds, projectSelectionActive]
  );

  const allBackgroundCards = useMemo<StudioBackgroundCardItem[]>(() => {
    const customCards: StudioBackgroundCardItem[] = visibleCustomMedia.map((m) => ({
      id: m.id,
      name: m.name,
      url: m.url,
      thumbUrl: m.thumbUrl || m.url,
      kind: m.kind,
      durationSec: m.durationSec,
      isCustom: true,
    }));
    const verticalCards: StudioBackgroundCardItem[] = MOBILE_VERTICAL_BACKGROUNDS.map((b) => ({
      id: b.id,
      name: b.name,
      url: b.url,
      thumbUrl: b.thumbUrl,
      category: b.category,
      kind: 'image' as const,
      isCustom: false,
    }));
    const fourKCards: StudioBackgroundCardItem[] = STUDIO_4K_BACKGROUNDS.map((b) => ({
      id: b.id,
      name: b.name,
      url: b.url,
      thumbUrl: b.thumbUrl,
      category: '4k',
      kind: 'image' as const,
      isCustom: false,
    }));
    return [...customCards, ...verticalCards, ...fourKCards];
  }, [visibleCustomMedia]);

  const mediaCounts = useMemo(
    () => ({
      all: allBackgroundCards.length,
      custom: allBackgroundCards.filter((c) => c.isCustom).length,
      images: allBackgroundCards.filter((c) => c.kind === 'image').length,
      videos: allBackgroundCards.filter((c) => c.kind === 'video').length,
      favorites: allBackgroundCards.filter((c) => favoriteBgIds.includes(c.id)).length,
      recent: allBackgroundCards.filter((c) => recentBgIds.includes(c.id)).length,
    }),
    [allBackgroundCards, favoriteBgIds, recentBgIds]
  );

  const visibleBackgroundCards = useMemo(() => {
    let base = allBackgroundCards;
    if (
      bgFilter === 'audio' ||
      bgFilter === 'overlays' ||
      bgFilter === 'logo' ||
      bgFilter === 'subtitles'
    ) {
      return [];
    }
    if (bgFilter === 'custom') base = base.filter((c) => c.isCustom);
    else if (bgFilter === 'images') base = base.filter((c) => c.kind === 'image');
    else if (bgFilter === 'videos') base = base.filter((c) => c.kind === 'video');
    else if (bgFilter === 'favorites') base = base.filter((c) => favoriteBgIds.includes(c.id));
    else if (bgFilter === 'recent') {
      base = recentBgIds
        .map((id) => base.find((c) => c.id === id))
        .filter((it): it is StudioBackgroundCardItem => Boolean(it));
    } else if (bgFilter === 'noir') base = base.filter((c) => c.category === 'noir');
    else if (bgFilter === 'blanc') base = base.filter((c) => c.category === 'blanc');
    else if (bgFilter === '4k') base = base.filter((c) => c.category === '4k');

    const q = mediaSearchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter((c) => c.name.toLowerCase().includes(q));
  }, [allBackgroundCards, bgFilter, favoriteBgIds, recentBgIds, mediaSearchQuery]);

  const updateColorGradingWithHistory = useCallback(
    (patch: Partial<StudioColorGradingConfig>) => {
      setColorGrading((prev) => {
        const next = normalizeStudioColorGrading({ ...prev, ...patch });
        if (serializeColorGradingSignature(next) !== serializeColorGradingSignature(prev)) {
          setColorUndoStack((stk) => [...stk.slice(-14), prev]);
          setColorRedoStack([]);
        }
        return next;
      });
    },
    []
  );

  const handleApplyColorPreset = useCallback((preset: StudioColorPreset) => {
    setColorGrading((prev) => {
      const next = applyColorPresetToGrading(preset);
      setColorUndoStack((stk) => [...stk.slice(-14), prev]);
      setColorRedoStack([]);
      return next;
    });
    setBypassColorGrading(false);
  }, []);

  const handleUndoColorGrading = useCallback(() => {
    setColorUndoStack((stk) => {
      if (stk.length === 0) return stk;
      const last = stk[stk.length - 1];
      setColorGrading((curr) => {
        setColorRedoStack((rstk) => [...rstk.slice(-14), curr]);
        return last;
      });
      return stk.slice(0, -1);
    });
  }, []);

  const handleRedoColorGrading = useCallback(() => {
    setColorRedoStack((rstk) => {
      if (rstk.length === 0) return rstk;
      const next = rstk[rstk.length - 1];
      setColorGrading((curr) => {
        setColorUndoStack((stk) => [...stk.slice(-14), curr]);
        return next;
      });
      return rstk.slice(0, -1);
    });
  }, []);

  const handleResetColorGrading = useCallback(() => {
    setColorGrading((prev) => {
      if (isColorGradingModified(prev)) {
        setColorUndoStack((stk) => [...stk.slice(-14), prev]);
        setColorRedoStack([]);
      }
      return DEFAULT_STUDIO_COLOR_GRADING;
    });
    setBgBrightness(50);
    setBgSharpness(50);
    setBgContrast(50);
    setBypassColorGrading(false);
  }, []);

  const handleSaveCustomColorPreset = useCallback(
    (name: string) => {
      const created = createCustomColorPreset(name, colorGrading);
      setCustomColorPresets((prev) => {
        const next = [...prev, created];
        saveCustomColorPresets(next);
        return next;
      });
      setColorGrading((prev) => ({ ...prev, presetId: created.id }));
    },
    [colorGrading]
  );

  const handleDeleteCustomColorPreset = useCallback((id: string) => {
    setCustomColorPresets((prev) => {
      const next = prev.filter((p) => p.id !== id);
      saveCustomColorPresets(next);
      return next;
    });
  }, []);

  const toggleFavoriteBgId = useCallback((id: string) => {
    setFavoriteBgIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]
    );
  }, []);

  const markBgRecent = useCallback((id: string) => {
    setRecentBgIds((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 18));
  }, []);

  const handleSelectLeftTool = useCallback(
    (tool: StudioLeftToolId) => {
      setLeftTool(tool);
      setIsLibraryCollapsed(false);
      setMobileStudioTab('library');
      if (tool === 'content' || tool === 'templates') {
        setDvRightPanelMode('inspector');
        setActiveTab('verses_audio');
        setRightTab('content');
      } else if (tool === 'media' || tool === 'backgrounds') {
        setDvRightPanelMode('inspector');
        setActiveTab('style_bg');
        setRightTab('media');
        setBottomBrowserTab('media');
      } else if (tool === 'audio') {
        setDvRightPanelMode('inspector');
        setActiveTab('style_bg');
        setRightTab('media');
        setBottomBrowserTab('audio');
      } else if (tool === 'titles') {
        setDvRightPanelMode('inspector');
        setActiveTab('style_bg');
        setRightTab('effects');
      } else if (tool === 'layers') {
        setDvRightPanelMode('inspector');
        setActiveTab('style_bg');
        setRightTab('layers');
      } else if (tool === 'color') {
        setDvRightPanelMode('inspector');
        setActiveTab('style_bg');
        setRightTab('color');
      } else if (tool === 'presets_lut') {
        setDvRightPanelMode('inspector');
        setActiveTab('style_bg');
        setRightTab('adjustments');
      } else if (tool === 'subtitles') {
        setDvRightPanelMode('inspector');
        setActiveTab('style_bg');
        setRightTab('subtitles');
      } else if (tool === 'effects' || tool === 'branding' || tool === 'logo_overlay') {
        setDvRightPanelMode('inspector');
        setActiveTab('style_bg');
        setRightTab('effects');
      } else if (tool === 'transitions') {
        setDvRightPanelMode('inspector');
      } else if (tool === 'animations') {
        setDvRightPanelMode('inspector');
        setActiveTab('style_bg');
        setRightTab('media');
        setBottomBrowserTab('effects');
      }
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const applyCustomTextColor = useCallback(
    (hex: string | null) => {
      if (isQuizMode) {
        setFrenchTextColor(hex);
        return;
      }
      if (colorTarget === 'all') {
        setArabicTextColor(hex);
        setPhoneticsTextColor(hex);
        setFrenchTextColor(hex);
      } else if (colorTarget === 'arabic') {
        setArabicTextColor(hex);
      } else if (colorTarget === 'phonetics') {
        setPhoneticsTextColor(hex);
      } else if (colorTarget === 'french') {
        setFrenchTextColor(hex);
      }
    },
    [colorTarget, isQuizMode]
  );

  const activeTargetColorHex = useMemo(() => {
    if (isQuizMode) return frenchTextColor || (isLightSurface ? '#111827' : '#F8FAFC');
    if (colorTarget === 'arabic') return arabicTextColor || (isLightSurface ? '#0A0A0A' : '#FFFFFF');
    if (colorTarget === 'phonetics') return phoneticsTextColor || (isLightSurface ? '#065F46' : '#CBD5E1');
    if (colorTarget === 'french') return frenchTextColor || (isLightSurface ? '#171717' : '#F8FAFC');
    return arabicTextColor || frenchTextColor || phoneticsTextColor || (isLightSurface ? '#0A0A0A' : '#FFFFFF');
  }, [isQuizMode, colorTarget, arabicTextColor, phoneticsTextColor, frenchTextColor, isLightSurface]);

  const hasCustomTextColors = Boolean(arabicTextColor || phoneticsTextColor || frenchTextColor);

  const filteredSurahs = useMemo(() => {
    const q = surahQuery.toLowerCase().trim();
    if (!q) return ALL_114_SURAHS;
    return ALL_114_SURAHS.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.arabicName.includes(q) ||
        s.frenchTranslation.toLowerCase().includes(q) ||
        String(s.number).includes(q)
    );
  }, [surahQuery]);

  const targetCustomVideoDurationSec = useMemo(() => {
    if (
      durationMode === 'match_video' &&
      activeCustomMedia?.kind === 'video' &&
      typeof activeCustomMedia.durationSec === 'number' &&
      activeCustomMedia.durationSec > 0
    ) {
      return activeCustomMedia.durationSec;
    }
    return 0;
  }, [durationMode, activeCustomMedia]);

  const extendedPlan = useMemo(() => {
    if (targetCustomVideoDurationSec > 0 && baseVideoSequence.length > 0) {
      return extendSequenceToTargetDuration(
        baseVideoSequence,
        [],
        measuredDurations,
        targetCustomVideoDurationSec,
        paceMultiplier
      );
    }
    return {
      sequence: baseVideoSequence,
      decodedItems: [] as never[],
      measuredDurationsSec: measuredDurations,
    };
  }, [baseVideoSequence, measuredDurations, targetCustomVideoDurationSec, paceMultiplier]);

  const videoSequence = extendedPlan.sequence;

  const baseTimeline = useMemo(
    () => buildContinuousTimeline(baseVideoSequence, measuredDurations, paceMultiplier),
    [baseVideoSequence, measuredDurations, paceMultiplier]
  );

  const timeline = useMemo(
    () =>
      buildContinuousTimeline(
        extendedPlan.sequence,
        extendedPlan.measuredDurationsSec,
        paceMultiplier
      ),
    [extendedPlan.sequence, extendedPlan.measuredDurationsSec, paceMultiplier]
  );

  const quizOrderedSteps = useMemo(
    () =>
      buildOrderedQuizSteps(
        quizQuestions,
        quizNarrator,
        quizThinkSec,
        quizRevealSec,
        quizMeasuredSpeechDurations
      ),
    [
      quizQuestions,
      quizNarrator,
      quizThinkSec,
      quizRevealSec,
      quizMeasuredSpeechDurations,
    ]
  );

  const quizTimeline = useMemo(
    () =>
      buildQuizTimeline(
        quizQuestions,
        quizThinkSec,
        quizRevealSec,
        paceMultiplier,
        quizOrderedSteps
      ),
    [quizQuestions, quizThinkSec, quizRevealSec, paceMultiplier, quizOrderedSteps]
  );

  const activeVoiceAudio = useMemo(
    () =>
      activeVoiceAudioId
        ? voiceAudioLibrary.find((a) => a.id === activeVoiceAudioId) || null
        : null,
    [voiceAudioLibrary, activeVoiceAudioId]
  );

  const voiceNoteEffectSegmentsSig = useMemo(
    () => serializeVoiceEffectSegments(voiceNoteConfig.voiceEffectSegments || []),
    [voiceNoteConfig.voiceEffectSegments]
  );

  const targetVoiceFxKey = useMemo(() => {
    if (!activeVoiceAudio) return '';
    return `${activeVoiceAudio.id}__${voiceNoteConfig.voiceEffectId || 'original'}__${voiceNoteConfig.voicePitchSemitones ?? ''}__${voiceNoteEffectSegmentsSig}`;
  }, [
    activeVoiceAudio,
    voiceNoteConfig.voiceEffectId,
    voiceNoteConfig.voicePitchSemitones,
    voiceNoteEffectSegmentsSig,
  ]);

  const [modulatedVoiceState, setModulatedVoiceState] = useState<{
    key: string;
    audio: ImportedVoiceAudioItem;
  } | null>(null);
  const [isApplyingVoiceEffect, setIsApplyingVoiceEffect] = useState<boolean>(false);
  const [voiceEffectProgress, setVoiceEffectProgress] = useState<number>(0);
  const [voiceEffectError, setVoiceEffectError] = useState<string | null>(null);

  useEffect(() => {
    if (!activeVoiceAudio) {
      setModulatedVoiceState(null);
      setIsApplyingVoiceEffect(false);
      setVoiceEffectProgress(0);
      setVoiceEffectError(null);
      return;
    }
    const activeSegments = normalizeVoiceEffectSegments(
      voiceNoteConfig.voiceEffectSegments
    );
    if (
      activeSegments.length === 0 &&
      isVoiceEffectNeutral(
        voiceNoteConfig.voiceEffectId,
        voiceNoteConfig.voicePitchSemitones
      )
    ) {
      setModulatedVoiceState(null);
      setIsApplyingVoiceEffect(false);
      setVoiceEffectProgress(0);
      setVoiceEffectError(null);
      return;
    }

    const ctrl = new AbortController();
    let cancelled = false;
    setIsApplyingVoiceEffect(true);
    setVoiceEffectProgress(2);
    setVoiceEffectError(null);

    const runModulation = async () => {
      try {
        const srcBuf = activeVoiceAudio.buffer;
        let ctx: BaseAudioContext | null =
          audioCtxRef.current && audioCtxRef.current.state !== 'closed'
            ? audioCtxRef.current
            : null;
        if (!ctx && typeof OfflineAudioContext !== 'undefined') {
          ctx = new OfflineAudioContext(
            Math.min(2, Math.max(1, srcBuf.numberOfChannels)),
            1,
            Math.max(8000, Math.min(96000, srcBuf.sampleRate))
          );
        }
        if (!ctx) {
          const AudioContextCtor =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext })
              .webkitAudioContext;
          if (AudioContextCtor) {
            audioCtxRef.current = new AudioContextCtor();
            ctx = audioCtxRef.current;
          }
        }
        if (!ctx) {
          if (!cancelled && !ctrl.signal.aborted) {
            setIsApplyingVoiceEffect(false);
            setVoiceEffectError('Contexte audio indisponible sur cet appareil.');
          }
          return;
        }

        const modulatedBuffer = await applyVoiceEffectTimelineToAudioBufferAsync(
          ctx,
          srcBuf,
          voiceNoteConfig.voiceEffectId,
          voiceNoteConfig.voicePitchSemitones,
          activeSegments,
          ctrl.signal,
          (pct) => {
            if (!cancelled && !ctrl.signal.aborted) {
              setVoiceEffectProgress(pct);
            }
          }
        );
        if (cancelled || ctrl.signal.aborted) return;

        const peaks = extractWaveformPeaksFromAudioBuffer(
          modulatedBuffer,
          activeVoiceAudio.peaks?.length || 160
        );
        if (cancelled || ctrl.signal.aborted) return;

        setModulatedVoiceState({
          key: targetVoiceFxKey,
          audio: {
            ...activeVoiceAudio,
            buffer: modulatedBuffer,
            peaks,
          },
        });
        setVoiceEffectProgress(100);
        setIsApplyingVoiceEffect(false);
        setVoiceEffectError(null);
      } catch (err: unknown) {
        if ((err as { name?: string })?.name === 'AbortError') return;
        if (!cancelled && !ctrl.signal.aborted) {
          setIsApplyingVoiceEffect(false);
          setVoiceEffectProgress(0);
          setVoiceEffectError(
            err instanceof Error && err.message
              ? `Échec du traitement vocal : ${err.message}`
              : 'Impossible d’appliquer cet effet sur cet audio volumineux.'
          );
        }
      }
    };

    void runModulation();

    return () => {
      cancelled = true;
      ctrl.abort();
    };
  }, [
    activeVoiceAudio,
    targetVoiceFxKey,
    voiceNoteConfig.voiceEffectId,
    voiceNoteConfig.voicePitchSemitones,
    voiceNoteEffectSegmentsSig,
  ]);

  const effectiveActiveVoiceAudio = useMemo(() => {
    if (!activeVoiceAudio) return null;
    const activeSegments = normalizeVoiceEffectSegments(
      voiceNoteConfig.voiceEffectSegments
    );
    if (
      activeSegments.length === 0 &&
      isVoiceEffectNeutral(
        voiceNoteConfig.voiceEffectId,
        voiceNoteConfig.voicePitchSemitones
      )
    ) {
      return activeVoiceAudio;
    }
    if (modulatedVoiceState && modulatedVoiceState.key === targetVoiceFxKey) {
      return modulatedVoiceState.audio;
    }
    return activeVoiceAudio;
  }, [
    activeVoiceAudio,
    voiceNoteConfig.voiceEffectId,
    voiceNoteConfig.voicePitchSemitones,
    voiceNoteConfig.voiceEffectSegments,
    modulatedVoiceState,
    targetVoiceFxKey,
  ]);

  const activeVoiceIntervalKey = isVoiceNoteQuranSource
    ? 'quran'
    : activeVoiceAudio?.id || '__none__';

  const activeVoiceIntervals = useMemo(
    () => voiceIntervalsByKey[activeVoiceIntervalKey] || [],
    [voiceIntervalsByKey, activeVoiceIntervalKey]
  );

  const activeVoiceIntervalsSig = useMemo(
    () => activeVoiceIntervals.map((iv) => `${iv.startSec}-${iv.endSec}`).join(','),
    [activeVoiceIntervals]
  );

  const activeVoiceTotalRawSec = useMemo(() => {
    if (isVoiceNoteQuranSource) {
      if (voiceQuranRawDurationSec > 0) return voiceQuranRawDurationSec;
      return Math.max(0, baseTimeline.totalDurationSec * paceMultiplier);
    }
    return activeVoiceAudio?.durationSec || 0;
  }, [
    isVoiceNoteQuranSource,
    voiceQuranRawDurationSec,
    baseTimeline.totalDurationSec,
    paceMultiplier,
    activeVoiceAudio?.durationSec,
  ]);

  const activeVoiceRawPeaks = isVoiceNoteQuranSource
    ? voiceQuranPeaks
    : activeVoiceAudio?.peaks || [];

  const voiceNoteSlicedPlan = useMemo(() => {
    if (!isVoiceNoteMode) return null;

    if (!isVoiceNoteQuranSource) {
      const targetVoice = effectiveActiveVoiceAudio || activeVoiceAudio;
      if (!targetVoice) return null;
      const baseDecoded: DecodedVerseBuffer[] = [
        {
          ayahNum: 1,
          buffer: targetVoice.buffer,
          trimStartSec: 0,
          effectiveDurationSec: targetVoice.durationSec,
        },
      ];
      if (activeVoiceIntervals.length === 0) {
        const fullTl = buildVoiceNoteTimeline(targetVoice.durationSec, paceMultiplier);
        return {
          decodedItems: baseDecoded,
          timeline: fullTl,
          ayahs: [{ num: 1, ar: '', tr: '', fr: '' }],
          peaks: targetVoice.peaks,
          liveEnvelope: extractLiveAudioEnvelopeFromAudioBuffer(
            targetVoice.buffer,
            paceMultiplier,
            40
          ),
        };
      }
      const sliced = sliceDecodedSequenceByTimeIntervals(
        baseDecoded,
        undefined,
        activeVoiceIntervals,
        paceMultiplier
      );
      const peaks = extractWaveformPeaksFromVerseBuffers(
        sliced.decodedItems,
        sliced.timeline,
        160
      );
      const liveEnvelope = extractLiveAudioEnvelopeFromVerseBuffers(
        sliced.decodedItems,
        sliced.timeline,
        paceMultiplier,
        40
      );
      return {
        decodedItems: sliced.decodedItems,
        timeline: sliced.timeline,
        ayahs: sliced.ayahs,
        peaks,
        liveEnvelope,
      };
    }

    const quranKey = `${sequenceSignature}__${reciterId}`;
    if (
      activeVoiceIntervals.length > 0 &&
      voiceQuranDecodedRef.current.length > 0 &&
      voiceQuranDecodedKeyRef.current === quranKey
    ) {
      const sliced = sliceDecodedSequenceByTimeIntervals(
        voiceQuranDecodedRef.current,
        baseVideoSequence,
        activeVoiceIntervals,
        paceMultiplier
      );
      if (sliced.decodedItems.length > 0 && sliced.timeline.totalDurationSec > 0) {
        const peaks = extractWaveformPeaksFromVerseBuffers(
          sliced.decodedItems,
          sliced.timeline,
          160
        );
        const liveEnvelope = extractLiveAudioEnvelopeFromVerseBuffers(
          sliced.decodedItems,
          sliced.timeline,
          paceMultiplier,
          40
        );
        return {
          decodedItems: sliced.decodedItems,
          timeline: sliced.timeline,
          ayahs: sliced.ayahs,
          peaks,
          liveEnvelope,
        };
      }
    }

    return null;
  }, [
    isVoiceNoteMode,
    isVoiceNoteQuranSource,
    activeVoiceAudio,
    effectiveActiveVoiceAudio,
    activeVoiceIntervals,
    paceMultiplier,
    sequenceSignature,
    reciterId,
    baseVideoSequence,
    voiceQuranRawDurationSec,
    voiceQuranPeaks,
  ]);

  const voiceNoteTimeline = useMemo(() => {
    if (voiceNoteSlicedPlan && voiceNoteSlicedPlan.timeline.totalDurationSec > 0) {
      return voiceNoteSlicedPlan.timeline;
    }
    if (isVoiceNoteQuranSource) {
      return timeline;
    }
    if (!activeVoiceAudio || activeVoiceAudio.durationSec <= 0.05) {
      return { segments: [], totalDurationSec: 0 };
    }
    return buildVoiceNoteTimeline(activeVoiceAudio.durationSec, paceMultiplier);
  }, [
    voiceNoteSlicedPlan,
    isVoiceNoteQuranSource,
    timeline,
    activeVoiceAudio,
    paceMultiplier,
  ]);

  const voiceQuranLiveEnvelope: VoiceNoteLiveAudioEnvelope | null = useMemo(() => {
    if (!isVoiceNoteMode || !isVoiceNoteQuranSource || voiceNoteSlicedPlan) return null;
    const quranKey = `${sequenceSignature}__${reciterId}`;
    if (
      voiceQuranDecodedRef.current.length === 0 ||
      voiceQuranDecodedKeyRef.current !== quranKey
    ) {
      return null;
    }
    return extractLiveAudioEnvelopeFromVerseBuffers(
      voiceQuranDecodedRef.current,
      voiceNoteTimeline,
      paceMultiplier,
      40
    );
  }, [
    isVoiceNoteMode,
    isVoiceNoteQuranSource,
    voiceNoteSlicedPlan,
    sequenceSignature,
    reciterId,
    voiceQuranPeaks,
    voiceNoteTimeline,
    paceMultiplier,
  ]);

  const voiceNoteRenderConfig: VoiceNoteCanvasRenderConfig = useMemo(
    () => ({
      voiceNote: voiceNoteConfig,
      peaks: voiceNoteSlicedPlan
        ? voiceNoteSlicedPlan.peaks
        : isVoiceNoteQuranSource
        ? voiceQuranPeaks
        : (effectiveActiveVoiceAudio || activeVoiceAudio)?.peaks || [],
      durationSec: voiceNoteTimeline.totalDurationSec,
      paceMultiplier,
      quranAyahs: isVoiceNoteQuranSource
        ? voiceNoteSlicedPlan && voiceNoteSlicedPlan.ayahs.length > 0
          ? voiceNoteSlicedPlan.ayahs
          : videoSequence
        : undefined,
      surahName: isVoiceNoteQuranSource ? primarySurahMeta.name : undefined,
      liveEnvelope: voiceNoteSlicedPlan
        ? voiceNoteSlicedPlan.liveEnvelope
        : voiceQuranLiveEnvelope,
    }),
    [
      voiceNoteConfig,
      voiceNoteSlicedPlan,
      isVoiceNoteQuranSource,
      voiceQuranPeaks,
      voiceQuranLiveEnvelope,
      effectiveActiveVoiceAudio?.peaks,
      activeVoiceAudio?.peaks,
      voiceNoteTimeline.totalDurationSec,
      paceMultiplier,
      videoSequence,
      primarySurahMeta.name,
    ]
  );

  const voiceNoteRenderConfigRef = useRef<VoiceNoteCanvasRenderConfig>(voiceNoteRenderConfig);
  voiceNoteRenderConfigRef.current = voiceNoteRenderConfig;
  const isVoiceNoteModeRef = useRef<boolean>(isVoiceNoteMode);
  isVoiceNoteModeRef.current = isVoiceNoteMode;

  const voiceNoteCustomRenderFrame = useMemo(() => {
    if (!isVoiceNoteMode) return undefined;
    return (
      ctx: CanvasRenderingContext2D,
      tSec: number,
      opts: VideoCanvasRenderOptions
    ) => {
      const hasBaseVoice =
        isVoiceNoteQuranSource || Boolean(voiceNoteRenderConfig.durationSec > 0.05);
      if (hasBaseVoice) {
        renderVoiceNoteCanvasFrame(ctx, voiceNoteRenderConfig, voiceNoteTimeline, tSec, opts);
      } else {
        ctx.fillStyle = '#090a0d';
        ctx.fillRect(0, 0, opts.width, opts.height);
      }
      if (universalTracksRef.current.length > 0) {
        renderUniversalTracksVisualsOnCanvas(
          ctx,
          universalTracksRef.current,
          universalMediaCacheRef.current,
          tSec,
          opts.width,
          opts.height
        );
      }
    };
  }, [isVoiceNoteMode, isVoiceNoteQuranSource, voiceNoteRenderConfig, voiceNoteTimeline, universalMediaReadyTick, universalTracks]);

  const voiceNoteSignature = useMemo(
    () =>
      [
        voiceNoteConfig.audioSource,
        voiceNoteConfig.quranDisplayMode,
        voiceNoteConfig.backdropMode,
        voiceNoteConfig.showQuranArabic ? '1' : '0',
        voiceNoteConfig.showQuranPhonetics ? '1' : '0',
        voiceNoteConfig.showQuranFrench ? '1' : '0',
        isVoiceNoteQuranSource ? `${sequenceSignature}:${reciterId}` : activeVoiceAudio?.id || 'none',
        activeVoiceIntervalsSig,
        voiceNoteTimeline.totalDurationSec,
        voiceNoteConfig.headerLabel,
        voiceNoteConfig.messageText,
        voiceNoteConfig.longTextMode,
        voiceNoteConfig.textPosition,
        voiceNoteConfig.textDiscretion,
        voiceNoteConfig.transcriptLabel,
        voiceNoteConfig.footerLabel,
        voiceNoteConfig.themeId,
        voiceNoteConfig.cardStyle,
        voiceNoteConfig.waveStyle,
        voiceNoteConfig.fontStyle,
        voiceNoteConfig.layoutStyle,
        voiceNoteConfig.accentColor,
        voiceNoteConfig.showSpeedBadge ? '1' : '0',
        voiceNoteConfig.showTranscriptLabel ? '1' : '0',
        voiceNoteConfig.showPlayerChrome !== false ? '1' : '0',
        voiceNoteConfig.playerButtonStyle || 'glass_circle',
        voiceNoteConfig.voiceEffectId || 'original',
        voiceNoteConfig.voicePitchSemitones === null ? '' : String(voiceNoteConfig.voicePitchSemitones),
        voiceNoteEffectSegmentsSig,
      ].join('~'),
    [
      isVoiceNoteQuranSource,
      sequenceSignature,
      reciterId,
      activeVoiceIntervalsSig,
      voiceNoteTimeline.totalDurationSec,
      activeVoiceAudio?.id,
      voiceNoteConfig,
      voiceNoteEffectSegmentsSig,
    ]
  );

  const rawActiveTimeline = isVoiceNoteMode
    ? voiceNoteTimeline
    : isQuizMode
    ? quizTimeline
    : timeline;
  const rawBaseDurationRef = useRef<number>(rawActiveTimeline.totalDurationSec);
  rawBaseDurationRef.current = Math.max(0, rawActiveTimeline.totalDurationSec || 0);
  const v1ContinuityMeta = useMemo(() => {
    const tr = universalTracks.find((t) => t.id === BUILTIN_TRACK_V1_ID);
    return tr
      ? reflowBuiltinContinuityElements(tr.elements || [], rawActiveTimeline.totalDurationSec)
      : { elements: [], beforeTotalSec: 0, afterTotalSec: 0, totalSec: rawActiveTimeline.totalDurationSec };
  }, [universalTracks, rawActiveTimeline.totalDurationSec]);
  const a1ContinuityMeta = useMemo(() => {
    const tr = universalTracks.find((t) => t.id === BUILTIN_TRACK_A1_ID);
    return tr
      ? reflowBuiltinContinuityElements(tr.elements || [], rawActiveTimeline.totalDurationSec)
      : { elements: [], beforeTotalSec: 0, afterTotalSec: 0, totalSec: rawActiveTimeline.totalDurationSec };
  }, [universalTracks, rawActiveTimeline.totalDurationSec]);
  const maxExtraAudioDur = useMemo(() => {
    let maxEnd = 0;
    for (const tr of extraAudioTracks) {
      for (const c of tr.clips || []) {
        const end = Math.max(0, c.startSec) + Math.max(0.15, c.durationSec);
        if (end > maxEnd) maxEnd = end;
      }
    }
    return Number(maxEnd.toFixed(3));
  }, [extraAudioTracks]);
  const maxUniversalTimelineDur = useMemo(
    () =>
      Math.max(
        computeMaxUniversalTimelineDuration(universalTracks),
        maxExtraAudioDur,
        v1ContinuityMeta.totalSec,
        a1ContinuityMeta.totalSec
      ),
    [universalTracks, maxExtraAudioDur, v1ContinuityMeta.totalSec, a1ContinuityMeta.totalSec]
  );
  const activeTimeline = useMemo(() => {
    if (maxUniversalTimelineDur > rawActiveTimeline.totalDurationSec) {
      return {
        ...rawActiveTimeline,
        totalDurationSec: maxUniversalTimelineDur,
      };
    }
    return rawActiveTimeline;
  }, [rawActiveTimeline, maxUniversalTimelineDur]);
  simTimelineRef.current = activeTimeline;

  const activeSubtitleTrackKey = useMemo(() => {
    if (isVoiceNoteMode) {
      return isVoiceNoteQuranSource
        ? 'voice_quran'
        : activeVoiceAudio?.id || 'voice_default';
    }
    if (isQuizMode) return 'quiz';
    return 'quran';
  }, [
    isVoiceNoteMode,
    isVoiceNoteQuranSource,
    activeVoiceAudio?.id,
    isQuizMode,
  ]);

  const activeSubtitleCues = useMemo(() => {
    const primary = subtitleCuesByKey[activeSubtitleTrackKey];
    if (Array.isArray(primary) && primary.length > 0) {
      return primary;
    }
    if (!isVoiceNoteMode && !isQuizMode && activeCustomMedia?.kind === 'video') {
      const legacy = subtitleCuesByKey[`video_${activeCustomMedia.id}`];
      if (Array.isArray(legacy) && legacy.length > 0) {
        return legacy;
      }
    }
    return primary || [];
  }, [
    subtitleCuesByKey,
    activeSubtitleTrackKey,
    isVoiceNoteMode,
    isQuizMode,
    activeCustomMedia?.id,
    activeCustomMedia?.kind,
  ]);

  useEffect(() => {
    try {
      localStorage.setItem(
        'sanctuaire_studio_subtitles_v1',
        JSON.stringify({
          cuesByKey: subtitleCuesByKey,
          style: subtitleStyle,
        })
      );
    } catch {}
  }, [subtitleCuesByKey, subtitleStyle]);

  const handleUpdateActiveSubtitleCues = useCallback(
    (nextCues: SubtitleCue[]) => {
      const normalized = sortAndNormalizeSubtitleCues(nextCues);
      setSubtitleCuesByKey((prev) => ({
        ...prev,
        [activeSubtitleTrackKey]: normalized,
      }));
      if (normalized.length > 0) {
        setSubtitleStyle((prev) => {
          if (prev.enabled && prev.burnIntoExport) return prev;
          return normalizeSubtitleStyle({
            ...prev,
            enabled: true,
            burnIntoExport: true,
          });
        });
      }
    },
    [activeSubtitleTrackKey]
  );

  const handleUpdateSubtitleStyle = useCallback((patch: Partial<SubtitleStyleConfig>) => {
    setSubtitleStyle((prev) =>
      normalizeSubtitleStyle({
        ...prev,
        ...patch,
        burnIntoExport:
          patch.burnIntoExport !== undefined
            ? patch.burnIntoExport
            : patch.enabled === true
            ? true
            : prev.burnIntoExport,
      })
    );
  }, []);

  const handleUpdateCanvasElement = useCallback(
    (id: StudioCanvasElementId, patch: Partial<CanvasElementTransform>) => {
      setCanvasElements((prev) =>
        normalizeCanvasElementsConfig({
          ...prev,
          [id]: {
            ...prev[id],
            ...patch,
          },
        })
      );
    },
    []
  );

  const handleResetCanvasElements = useCallback(() => {
    setCanvasElements(resetCanvasElementsConfig());
    setSubtitleStyle((prev) =>
      normalizeSubtitleStyle({
        ...prev,
        enabled: activeSubtitleCues.length > 0 ? true : prev.enabled,
        offsetX: 0,
        position: 'bottom',
        verticalOffsetPct: 10,
      })
    );
    setSelectedCanvasElementId(null);
  }, [activeSubtitleCues.length]);

  const subtitleSignature = useMemo(() => {
    const normSub = normalizeSubtitleStyle(subtitleStyle);
    const cues = sortAndNormalizeSubtitleCues(activeSubtitleCues);
    return [
      normSub.enabled ? 'en1' : 'en0',
      normSub.burnIntoExport ? 'burn1' : 'burn0',
      normSub.templateId,
      normSub.fontFamily,
      normSub.customFontName,
      normSub.fontWeight,
      normSub.animationStyle,
      normSub.textColor,
      normSub.accentColor,
      normSub.bgColor,
      normSub.uppercase ? '1' : '0',
      normSub.verticalOffsetPct,
      normSub.offsetX || 0,
      normSub.fontSize,
      normSub.fontSizePct,
      normSub.contrast,
      normSub.position,
      `n${cues.length}`,
      ...cues.map(
        (c) =>
          `${c.startSec}-${c.endSec}:${c.text}:${
            Array.isArray(c.words) ? c.words.length : 0
          }`
      ),
    ].join('|');
  }, [subtitleStyle, activeSubtitleCues]);

  const subtitleVadAudioSource: VadAudioSourceInfo = useMemo(() => {
    if (isVoiceNoteMode && !isVoiceNoteQuranSource) {
      if (activeVoiceAudio) {
        return {
          label: activeVoiceAudio.name || 'Audio téléphone',
          hasAudio: true,
          totalDurationSec: voiceNoteTimeline.totalDurationSec,
          cacheKey: `voice_${activeVoiceAudio.id}_${activeVoiceIntervalsSig}`,
          detectSpeechSegments: async (vadOpts) => {
            if (voiceNoteSlicedPlan && voiceNoteSlicedPlan.decodedItems.length > 0) {
              return detectSpeechSegmentsFromDecodedSequence(
                voiceNoteSlicedPlan.decodedItems,
                voiceNoteSlicedPlan.timeline,
                paceMultiplier,
                vadOpts
              );
            }
            return detectSpeechSegmentsFromAudioBuffer(
              activeVoiceAudio.buffer,
              vadOpts,
              0,
              0,
              undefined,
              paceMultiplier
            );
          },
          detectEnergyValleys: async () => {
            if (voiceNoteSlicedPlan && voiceNoteSlicedPlan.decodedItems.length > 0) {
              return detectEnergyValleysFromDecodedSequence(
                voiceNoteSlicedPlan.decodedItems,
                voiceNoteSlicedPlan.timeline,
                paceMultiplier
              );
            }
            return detectEnergyValleysFromAudioBuffer(
              activeVoiceAudio.buffer,
              0,
              0,
              undefined,
              paceMultiplier
            );
          },
          extractTimelineAudioSlices: async () => {
            if (voiceNoteSlicedPlan && voiceNoteSlicedPlan.decodedItems.length > 0) {
              return extract16kSlicesFromDecodedSequence(
                voiceNoteSlicedPlan.decodedItems,
                voiceNoteSlicedPlan.timeline,
                paceMultiplier
              );
            }
            const single = extract16kSliceFromAudioBuffer(
              activeVoiceAudio.buffer,
              0,
              0,
              undefined,
              paceMultiplier
            );
            return single ? [single] : [];
          },
        };
      }
      if (activeCustomMedia?.kind === 'video') {
        return {
          label: activeCustomMedia.name || 'Vidéo importée',
          hasAudio: true,
          totalDurationSec:
            activeCustomMedia.durationSec || voiceNoteTimeline.totalDurationSec,
          cacheKey: `video_${activeCustomMedia.id}`,
          detectSpeechSegments: async (vadOpts) => {
            const videoBuf = await decodeAudioBufferFromMediaUrl(
              activeCustomMedia.url,
              audioCtxRef.current
            );
            if (!videoBuf || videoBuf.duration <= 0) return [];
            return detectSpeechSegmentsFromAudioBuffer(
              videoBuf,
              vadOpts,
              0,
              0,
              undefined,
              paceMultiplier
            );
          },
          detectEnergyValleys: async () => {
            const videoBuf = await decodeAudioBufferFromMediaUrl(
              activeCustomMedia.url,
              audioCtxRef.current
            );
            if (!videoBuf || videoBuf.duration <= 0) return [];
            return detectEnergyValleysFromAudioBuffer(
              videoBuf,
              0,
              0,
              undefined,
              paceMultiplier
            );
          },
          extractTimelineAudioSlices: async () => {
            const videoBuf = await decodeAudioBufferFromMediaUrl(
              activeCustomMedia.url,
              audioCtxRef.current
            );
            if (!videoBuf || videoBuf.duration <= 0) return [];
            const single = extract16kSliceFromAudioBuffer(
              videoBuf,
              0,
              0,
              undefined,
              paceMultiplier
            );
            return single ? [single] : [];
          },
        };
      }
      return {
        label: 'Audio téléphone',
        hasAudio: false,
        totalDurationSec: voiceNoteTimeline.totalDurationSec,
        cacheKey: 'voice_none',
        detectSpeechSegments: async () => [],
        detectEnergyValleys: async () => [],
        extractTimelineAudioSlices: async () => [],
      };
    }

    if (isVoiceNoteQuranSource) {
      const decodeQuranVoiceItems = async () => {
        if (voiceNoteSlicedPlan && voiceNoteSlicedPlan.decodedItems.length > 0) {
          return {
            items: voiceNoteSlicedPlan.decodedItems,
            tl: voiceNoteSlicedPlan.timeline,
          };
        }
        if (voiceQuranDecodedRef.current.length > 0) {
          return {
            items: voiceQuranDecodedRef.current,
            tl: voiceNoteTimeline,
          };
        }
        let tempCtx: AudioContext | null = null;
        const AudioContextCtor =
          window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx =
          audioCtxRef.current && audioCtxRef.current.state !== 'closed'
            ? audioCtxRef.current
            : ((tempCtx = new AudioContextCtor()), tempCtx);
        try {
          const decoded = await decodeVerseAudioSequence(
            ctx,
            primarySelection.surahNumber,
            baseVideoSequence,
            reciterId,
            () => {}
          );
          const baseDurs = decoded.map((d) =>
            d.effectiveDurationSec > 0 ? d.effectiveDurationSec : undefined
          );
          const tl = buildContinuousTimeline(baseVideoSequence, baseDurs, paceMultiplier);
          return { items: decoded, tl };
        } finally {
          if (tempCtx) tempCtx.close().catch(() => {});
        }
      };

      return {
        label: playlistSummaryLabel,
        hasAudio: baseVideoSequence.length > 0,
        totalDurationSec: voiceNoteTimeline.totalDurationSec,
        cacheKey: `voice_quran_${sequenceSignature}_${reciterId}_${activeVoiceIntervalsSig}`,
        detectSpeechSegments: async (vadOpts) => {
          const { items, tl } = await decodeQuranVoiceItems();
          return detectSpeechSegmentsFromDecodedSequence(items, tl, paceMultiplier, vadOpts);
        },
        detectEnergyValleys: async () => {
          const { items, tl } = await decodeQuranVoiceItems();
          return detectEnergyValleysFromDecodedSequence(items, tl, paceMultiplier);
        },
        extractTimelineAudioSlices: async () => {
          const { items, tl } = await decodeQuranVoiceItems();
          return extract16kSlicesFromDecodedSequence(items, tl, paceMultiplier);
        },
      };
    }

    if (activeCustomMedia?.kind === 'video') {
      const resolveVideoOrSequence = async () => {
        const videoBuf = await decodeAudioBufferFromMediaUrl(
          activeCustomMedia.url,
          audioCtxRef.current
        );
        if (videoBuf && videoBuf.duration > 0) {
          return { videoBuf, decoded: null as DecodedVerseBuffer[] | null, tl: activeTimeline };
        }
        if (decodedBuffersRef.current.length > 0) {
          return { videoBuf: null, decoded: decodedBuffersRef.current, tl: activeTimeline };
        }
        if (!isQuizMode && baseVideoSequence.length > 0) {
          let tempCtx: AudioContext | null = null;
          const AudioContextCtor =
            window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          const ctx =
            audioCtxRef.current && audioCtxRef.current.state !== 'closed'
              ? audioCtxRef.current
              : ((tempCtx = new AudioContextCtor()), tempCtx);
          try {
            const decoded = await decodeVerseAudioSequence(
              ctx,
              primarySelection.surahNumber,
              baseVideoSequence,
              reciterId,
              () => {}
            );
            const baseDurs = decoded.map((d) =>
              d.effectiveDurationSec > 0 ? d.effectiveDurationSec : undefined
            );
            const tl = buildContinuousTimeline(baseVideoSequence, baseDurs, paceMultiplier);
            return { videoBuf: null, decoded, tl };
          } finally {
            if (tempCtx) tempCtx.close().catch(() => {});
          }
        }
        return { videoBuf: null, decoded: null, tl: activeTimeline };
      };

      return {
        label: activeCustomMedia.name,
        hasAudio: true,
        totalDurationSec: activeTimeline.totalDurationSec,
        cacheKey: `video_${activeCustomMedia.id}`,
        detectSpeechSegments: async (vadOpts) => {
          const res = await resolveVideoOrSequence();
          if (res.videoBuf) {
            const segs = detectSpeechSegmentsFromAudioBuffer(res.videoBuf, vadOpts);
            if (segs.length > 0) return segs;
          }
          if (res.decoded && res.decoded.length > 0) {
            return detectSpeechSegmentsFromDecodedSequence(
              res.decoded,
              res.tl,
              paceMultiplier,
              vadOpts
            );
          }
          return [];
        },
        detectEnergyValleys: async () => {
          const res = await resolveVideoOrSequence();
          if (res.videoBuf) {
            const vals = detectEnergyValleysFromAudioBuffer(res.videoBuf);
            if (vals.length > 0) return vals;
          }
          if (res.decoded && res.decoded.length > 0) {
            return detectEnergyValleysFromDecodedSequence(
              res.decoded,
              res.tl,
              paceMultiplier
            );
          }
          return [];
        },
        extractTimelineAudioSlices: async () => {
          const res = await resolveVideoOrSequence();
          if (res.videoBuf) {
            const single = extract16kSliceFromAudioBuffer(res.videoBuf, 0, 0, undefined, 1);
            if (single) return [single];
          }
          if (res.decoded && res.decoded.length > 0) {
            return extract16kSlicesFromDecodedSequence(res.decoded, res.tl, paceMultiplier);
          }
          return [];
        },
      };
    }

    const resolveDefaultBuffers = async () => {
      if (decodedBuffersRef.current.length > 0) {
        return { items: decodedBuffersRef.current, tl: activeTimeline };
      }
      if (isQuizMode) {
        let tempCtx: AudioContext | null = null;
        const AudioContextCtor =
          window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx =
          audioCtxRef.current && audioCtxRef.current.state !== 'closed'
            ? audioCtxRef.current
            : ((tempCtx = new AudioContextCtor()), tempCtx);
        try {
          const plan = await prepareNarratedQuizAudioAndTimeline({
            audioCtx: ctx,
            questions: quizQuestions,
            narrator: quizNarrator,
            thinkSec: quizThinkSec,
            revealSec: quizRevealSec,
            paceMultiplier,
            soundEnabled: quizSoundEnabled,
            synthesizeQuestionBed: synthesizeQuizQuestionAudioBuffer,
          });
          return { items: plan.decodedBuffers, tl: plan.timeline };
        } finally {
          if (tempCtx) tempCtx.close().catch(() => {});
        }
      }
      if (baseVideoSequence.length === 0) {
        return { items: [] as DecodedVerseBuffer[], tl: activeTimeline };
      }
      let tempCtx: AudioContext | null = null;
      const AudioContextCtor =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx =
        audioCtxRef.current && audioCtxRef.current.state !== 'closed'
          ? audioCtxRef.current
          : ((tempCtx = new AudioContextCtor()), tempCtx);
      try {
        const decoded = await decodeVerseAudioSequence(
          ctx,
          primarySelection.surahNumber,
          baseVideoSequence,
          reciterId,
          () => {}
        );
        const baseDurs = decoded.map((d) =>
          d.effectiveDurationSec > 0 ? d.effectiveDurationSec : undefined
        );
        const tl = buildContinuousTimeline(baseVideoSequence, baseDurs, paceMultiplier);
        return { items: decoded, tl };
      } finally {
        if (tempCtx) tempCtx.close().catch(() => {});
      }
    };

    return {
      label: isQuizMode ? quizTitle || 'Quiz Islam' : playlistSummaryLabel,
      hasAudio:
        baseVideoSequence.length > 0 ||
        decodedBuffersRef.current.length > 0 ||
        (isQuizMode && quizQuestions.length > 0),
      totalDurationSec: activeTimeline.totalDurationSec,
      cacheKey: isQuizMode
        ? `quiz_${quizTitle}_${quizQuestions.length}`
        : `quran_${sequenceSignature}_${reciterId}`,
      detectSpeechSegments: async (vadOpts) => {
        const { items, tl } = await resolveDefaultBuffers();
        if (items.length === 0) return [];
        return detectSpeechSegmentsFromDecodedSequence(items, tl, paceMultiplier, vadOpts);
      },
      detectEnergyValleys: async () => {
        const { items, tl } = await resolveDefaultBuffers();
        if (items.length === 0) return [];
        return detectEnergyValleysFromDecodedSequence(items, tl, paceMultiplier);
      },
      extractTimelineAudioSlices: async () => {
        const { items, tl } = await resolveDefaultBuffers();
        if (items.length === 0) return [];
        return extract16kSlicesFromDecodedSequence(items, tl, paceMultiplier);
      },
    };
  }, [
    isVoiceNoteMode,
    isVoiceNoteQuranSource,
    activeVoiceAudio,
    voiceNoteTimeline,
    voiceNoteSlicedPlan,
    paceMultiplier,
    playlistSummaryLabel,
    baseVideoSequence,
    primarySelection.surahNumber,
    reciterId,
    activeCustomMedia,
    activeTimeline,
    isQuizMode,
    quizTitle,
    quizQuestions,
    quizNarrator,
    quizThinkSec,
    quizRevealSec,
    quizSoundEnabled,
    activeVoiceIntervalsSig,
    sequenceSignature,
  ]);

  const recognizedWordsCacheRef = useRef<Map<string, SubtitleWordToken[]>>(new Map());
  const [aiWordsCacheTick, setAiWordsCacheTick] = useState(0);
  const scriptSyncAbortRef = useRef<AbortController | null>(null);
  const [scriptSyncStatus, setScriptSyncStatus] = useState<ScriptSubtitleSyncStatus>({
    phase: 'idle',
  });
  const [autoSyncSubtitlesOnPaste, setAutoSyncSubtitlesOnPaste] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('sanctuaire_studio_auto_sub_on_paste_v1');
      return saved === '0' ? false : true;
    } catch {
      return true;
    }
  });

  const handleToggleAutoSyncSubtitlesOnPaste = useCallback(() => {
    setAutoSyncSubtitlesOnPaste((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('sanctuaire_studio_auto_sub_on_paste_v1', next ? '1' : '0');
      } catch {}
      return next;
    });
  }, []);

  const currentAudioWordsCacheKey = useMemo(
    () =>
      `${subtitleVadAudioSource.cacheKey || subtitleVadAudioSource.label}__${subtitleStyle.language}__${Math.round(
        (subtitleVadAudioSource.totalDurationSec || 0) * 10
      )}__${paceMultiplier}`,
    [
      subtitleVadAudioSource.cacheKey,
      subtitleVadAudioSource.label,
      subtitleVadAudioSource.totalDurationSec,
      subtitleStyle.language,
      paceMultiplier,
    ]
  );

  const hasCachedAiWords = useMemo(
    () => (recognizedWordsCacheRef.current.get(currentAudioWordsCacheKey)?.length || 0) > 0,
    [currentAudioWordsCacheKey, aiWordsCacheTick]
  );

  useEffect(() => {
    setScriptSyncStatus({ phase: 'idle' });
  }, [currentAudioWordsCacheKey]);

  const handleCacheRecognizedCues = useCallback(
    (cuesToCache: SubtitleCue[]) => {
      const words = extractRecognizedWordsFromCues(cuesToCache);
      if (words.length > 0) {
        recognizedWordsCacheRef.current.set(currentAudioWordsCacheKey, words);
        setAiWordsCacheTick((v) => v + 1);
      }
    },
    [currentAudioWordsCacheKey]
  );

  const handleCancelScriptSync = useCallback(() => {
    scriptSyncAbortRef.current?.abort();
    scriptSyncAbortRef.current = null;
    setScriptSyncStatus({ phase: 'idle' });
  }, []);

  const handleSyncScriptToSubtitles = useCallback(
    async (
      rawScript: string,
      mode: 'auto' | 'vad' | 'ai',
      opts?: {
        vadOptions?: VadAnalysisOptions;
        whisperQuality?: WhisperQualityPreset;
      }
    ) => {
      const cleanScript = sanitizeSubtitleScriptText(rawScript || '');
      if (!cleanScript) {
        setScriptSyncStatus({
          phase: 'error',
          detail: 'Collez d’abord le texte du script.',
        });
        return;
      }
      if (!subtitleVadAudioSource.hasAudio) {
        setScriptSyncStatus({
          phase: 'error',
          detail: 'Importez d’abord un audio ou une vidéo sonore.',
        });
        return;
      }

      const targetCueChars =
        activeFormat.aspectLabel === '16:9' ? 84 : activeFormat.aspectLabel === '1:1' ? 76 : 72;

      const vadOpts: VadAnalysisOptions = opts?.vadOptions || {
        threshold: 0.028,
        minSpeechSec: 0.18,
        minSilenceSec: 0.16,
        mergeGapSec: 0.1,
      };
      const cachedWords = recognizedWordsCacheRef.current.get(currentAudioWordsCacheKey);

      try {
        setScriptSyncStatus({
          phase: 'syncing_vad',
          mode: 'vad',
          detail: 'Analyse des pauses et rythmes de l’audio...',
        });

        const [speechSegments, energyValleys] = await Promise.all([
          subtitleVadAudioSource.detectSpeechSegments(vadOpts),
          subtitleVadAudioSource.detectEnergyValleys
            ? subtitleVadAudioSource.detectEnergyValleys().catch(() => [])
            : Promise.resolve([]),
        ]);

        const effectiveDur = Math.max(
          activeTimeline.totalDurationSec,
          subtitleVadAudioSource.totalDurationSec,
          speechSegments[speechSegments.length - 1]?.endSec || 0
        );

        // If AI word timestamps are already cached for this audio, align instantaneously in <5ms
        if ((mode === 'ai' || mode === 'auto') && cachedWords && cachedWords.length > 0) {
          const aligned = alignScriptToRecognizedWords(cleanScript, cachedWords, {
            speechSegments,
            totalDurationSec: effectiveDur,
            maxCharsPerCue: targetCueChars,
            energyValleysSec: energyValleys,
          });
          handleUpdateActiveSubtitleCues(aligned);
          handleUpdateSubtitleStyle({ enabled: true });
          setScriptSyncStatus({
            phase: 'done',
            mode: 'ai',
            cueCount: aligned.length,
            detail: `${aligned.length} sous-titre${aligned.length > 1 ? 's' : ''} calé${aligned.length > 1 ? 's' : ''} mot à mot sur l’audio`,
          });
          return;
        }

        // Fast offline alignment (VAD + energy valleys + syllable weights)
        const vadCues = alignScriptToSpeechSegments(
          cleanScript,
          speechSegments,
          effectiveDur,
          targetCueChars,
          { energyValleysSec: energyValleys }
        );
        handleUpdateActiveSubtitleCues(vadCues);
        handleUpdateSubtitleStyle({ enabled: true });

        if (mode === 'vad' || mode === 'auto' || !subtitleVadAudioSource.extractTimelineAudioSlices) {
          setScriptSyncStatus({
            phase: 'done',
            mode: 'vad',
            cueCount: vadCues.length,
            detail: `${vadCues.length} sous-titre${vadCues.length > 1 ? 's' : ''} rempli${vadCues.length > 1 ? 's' : ''} sur les pauses audio`,
          });
          return;
        }

        // Exact AI forced alignment: run Whisper once, cache words, then align pasted script
        scriptSyncAbortRef.current?.abort();
        const abortCtrl = new AbortController();
        scriptSyncAbortRef.current = abortCtrl;

        setScriptSyncStatus({
          phase: 'loading_model',
          mode: 'ai',
          progressPct: 4,
          detail: 'Extraction de la piste audio pour alignement exact...',
        });

        const slices = await subtitleVadAudioSource.extractTimelineAudioSlices();
        if (abortCtrl.signal.aborted) return;

        if (!slices || slices.length === 0) {
          setScriptSyncStatus({
            phase: 'done',
            mode: 'vad',
            cueCount: vadCues.length,
            detail: `${vadCues.length} sous-titres synchronisés sur les pauses audio`,
          });
          return;
        }

        const transcribed = await transcribeTimelineAudioSlices({
          slices,
          language: subtitleStyle.language,
          quality: opts?.whisperQuality || 'accurate',
          signal: abortCtrl.signal,
          onProgress: (info) => {
            if (!abortCtrl.signal.aborted) {
              setScriptSyncStatus({
                phase: info.stage,
                mode: 'ai',
                progressPct: info.progress,
                detail: info.detail,
              });
            }
          },
        });

        if (abortCtrl.signal.aborted) return;

        const recWords = extractRecognizedWordsFromCues(transcribed);
        if (recWords.length > 0) {
          recognizedWordsCacheRef.current.set(currentAudioWordsCacheKey, recWords);
          setAiWordsCacheTick((v) => v + 1);
          const aligned = alignScriptToRecognizedWords(cleanScript, recWords, {
            speechSegments,
            totalDurationSec: effectiveDur,
            maxCharsPerCue: targetCueChars,
            energyValleysSec: energyValleys,
          });
          handleUpdateActiveSubtitleCues(aligned);
          handleUpdateSubtitleStyle({ enabled: true });
          setScriptSyncStatus({
            phase: 'done',
            mode: 'ai',
            cueCount: aligned.length,
            detail: `${aligned.length} sous-titre${aligned.length > 1 ? 's' : ''} calé${aligned.length > 1 ? 's' : ''} mot à mot sur la voix !`,
          });
        } else {
          setScriptSyncStatus({
            phase: 'done',
            mode: 'vad',
            cueCount: vadCues.length,
            detail: `${vadCues.length} sous-titre${vadCues.length > 1 ? 's' : ''} synchronisé${vadCues.length > 1 ? 's' : ''} sur les pauses audio`,
          });
        }
      } catch (err: unknown) {
        if ((err as { name?: string })?.name === 'AbortError') {
          setScriptSyncStatus({ phase: 'idle' });
          return;
        }
        const message =
          err instanceof Error && err.message
            ? err.message
            : 'Impossible de synchroniser ce script sur la piste audio.';
        setScriptSyncStatus({
          phase: 'error',
          detail: message,
        });
      }
    },
    [
      subtitleVadAudioSource,
      currentAudioWordsCacheKey,
      activeTimeline.totalDurationSec,
      activeFormat.aspectLabel,
      subtitleStyle.language,
      handleUpdateActiveSubtitleCues,
      handleUpdateSubtitleStyle,
    ]
  );

  const activeVideoScriptText = useMemo(() => {
    if (isVoiceNoteMode) {
      if (!isVoiceNoteQuranSource || voiceNoteConfig.quranDisplayMode === 'custom_message') {
        return voiceNoteConfig.messageText;
      }
      return '';
    }
    if (!isQuizMode) {
      return customOverlayText;
    }
    return '';
  }, [
    isVoiceNoteMode,
    isVoiceNoteQuranSource,
    voiceNoteConfig.quranDisplayMode,
    voiceNoteConfig.messageText,
    isQuizMode,
    customOverlayText,
  ]);

  const quizRenderConfig: QuizCanvasRenderConfig = useMemo(
    () => ({
      questions: quizQuestions,
      quizTitle,
      thinkSec: quizThinkSec,
      revealSec: quizRevealSec,
      showExplanation: quizShowExplanation,
      design: activeQuizDesign,
      quizBgId,
      narrator: quizNarrator,
      steps: quizOrderedSteps,
    }),
    [
      quizQuestions,
      quizTitle,
      quizThinkSec,
      quizRevealSec,
      quizShowExplanation,
      activeQuizDesign,
      quizBgId,
      quizNarrator,
      quizOrderedSteps,
    ]
  );

  const quizRenderConfigRef = useRef<QuizCanvasRenderConfig>(quizRenderConfig);
  quizRenderConfigRef.current = quizRenderConfig;
  const isQuizModeRef = useRef<boolean>(isQuizMode);
  isQuizModeRef.current = isQuizMode;

  const quizCustomRenderFrame = useMemo(() => {
    if (!isQuizMode) return undefined;
    return (
      ctx: CanvasRenderingContext2D,
      tSec: number,
      opts: VideoCanvasRenderOptions
    ) => {
      renderQuizCanvasFrame(ctx, quizRenderConfig, quizTimeline, tSec, opts);
      if (universalTracksRef.current.length > 0) {
        renderUniversalTracksVisualsOnCanvas(
          ctx,
          universalTracksRef.current,
          universalMediaCacheRef.current,
          tSec,
          opts.width,
          opts.height
        );
      }
    };
  }, [isQuizMode, quizRenderConfig, quizTimeline, universalMediaReadyTick, universalTracks]);

  const quizSignature = useMemo(
    () =>
      [
        quizTitle,
        quizThinkSec,
        quizRevealSec,
        quizShowExplanation ? '1' : '0',
        quizSoundEnabled ? '1' : '0',
        `narr:${quizNarrator.enabled ? '1' : '0'}:${quizNarrator.voiceId}:${quizNarrator.readQuestions ? '1' : '0'}:${quizNarrator.readAnswers ? '1' : '0'}`,
        ...quizNarrator.blocks.map(
          (b) =>
            `${b.id}:${b.slot}:${b.targetQuestionId || ''}:${b.questionIndex ?? ''}:${b.showOnScreen ? '1' : '0'}:${b.text}`
        ),
        `${activeQuizDesign.id}:${activeQuizDesign.templateStyle}:${activeQuizDesign.questionBoxStyle}:${activeQuizDesign.optionShape}:${activeQuizDesign.badgeShape}:${activeQuizDesign.timerStyle}:${activeQuizDesign.fontStyle}:${activeQuizDesign.accentColor}:${activeQuizDesign.cardBgColor}:${activeQuizDesign.questionTextColor}:${activeQuizDesign.cardOpacity}`,
        ...quizQuestions.map(
          (q) =>
            `${q.id}:${q.category}:${q.question}:${q.options.join('/')}:${q.correctIndex}:${q.explanation || ''}`
        ),
      ].join('~'),
    [
      quizTitle,
      quizThinkSec,
      quizRevealSec,
      quizShowExplanation,
      quizSoundEnabled,
      quizNarrator,
      activeQuizDesign,
      quizQuestions,
    ]
  );

  const currentSimKey = useMemo(
    () =>
      isVoiceNoteMode
        ? isVoiceNoteQuranSource
          ? `voice_quran__${sequenceSignature}__${reciterId}__${paceMultiplier}__${activeVoiceIntervalsSig}`
          : `voice__${activeVoiceAudio?.id || 'none'}__${paceMultiplier}__${activeVoiceIntervalsSig}__fx:${voiceNoteConfig.voiceEffectId || 'original'}:${voiceNoteConfig.voicePitchSemitones ?? ''}:${voiceNoteEffectSegmentsSig}`
        : isQuizMode
        ? `quiz__${quizSignature}__${paceMultiplier}`
        : `${sequenceSignature}__${reciterId}__${durationMode}__${targetCustomVideoDurationSec}`,
    [
      isVoiceNoteMode,
      isVoiceNoteQuranSource,
      activeVoiceAudio?.id,
      activeVoiceIntervalsSig,
      voiceNoteConfig.voiceEffectId,
      voiceNoteConfig.voicePitchSemitones,
      voiceNoteEffectSegmentsSig,
      isQuizMode,
      quizSignature,
      paceMultiplier,
      sequenceSignature,
      reciterId,
      durationMode,
      targetCustomVideoDurationSec,
    ]
  );

  const stopSimulationPlayback = useCallback(() => {
    if (simAbortRef.current) {
      simAbortRef.current.abort();
      simAbortRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (playbackHandleRef.current) {
      playbackHandleRef.current.stop();
      playbackHandleRef.current = null;
    }
    if (extraAudioControllerRef.current) {
      extraAudioControllerRef.current.stop();
      extraAudioControllerRef.current = null;
    }
    if (simMediaRef.current.bgVideo) {
      try {
        simMediaRef.current.bgVideo.pause();
      } catch {}
    }
    for (const vid of universalMediaCacheRef.current.videos.values()) {
      try {
        vid.pause();
      } catch {}
    }
  }, []);

  // =========================================================================
  // UNIVERSAL MULTI-TRACK, MULTI-ELEMENT TIMELINE HANDLERS
  // Strictly obeys: unlimited elements, free mixing, zero type lock,
  // zero auto-created tracks, zero replacement of existing elements.
  // =========================================================================
  const syncUniversalVideosAt = useCallback((atSec: number, isPlaying: boolean) => {
    const activeUrls = new Set<string>();
    for (const tr of universalTracksRef.current) {
      if (tr.hidden) continue;
      const cuts = findAdjacentVisualCuts(tr.elements || []);
      const transitionActiveEls = new Map<string, { startSec: number; trimStartSec: number; loop: boolean }>();
      for (const cut of cuts) {
        if (cut.transitionId === 'none') continue;
        const half = cut.durationSec / 2 + 0.15;
        if (atSec >= cut.cutSec - half && atSec <= cut.cutSec + half) {
          if (cut.fromElement.kind === 'video') {
            transitionActiveEls.set(cut.fromElement.id, {
              startSec: cut.fromElement.startSec,
              trimStartSec: cut.fromElement.trimStartSec || 0,
              loop: cut.fromElement.loop,
            });
          }
          if (cut.toElement.kind === 'video') {
            transitionActiveEls.set(cut.toElement.id, {
              startSec: cut.toElement.startSec,
              trimStartSec: cut.toElement.trimStartSec || 0,
              loop: cut.toElement.loop,
            });
          }
        }
      }
      for (const el of tr.elements || []) {
        if (el.kind !== 'video' || !el.url) continue;
        const end = el.startSec + el.durationSec;
        const inTransition = transitionActiveEls.has(el.id);
        if ((atSec >= el.startSec && atSec < end) || inTransition) {
          activeUrls.add(el.url);
          const vid = universalMediaCacheRef.current.videos.get(el.url);
          if (!vid) continue;
          const rawLocal = Math.max(0, (el.trimStartSec || 0) + Math.max(0, atSec - el.startSec));
          const targetTime =
            Number.isFinite(vid.duration) && vid.duration > 0
              ? el.loop
                ? rawLocal % vid.duration
                : Math.min(Math.max(0, vid.duration - 0.02), rawLocal)
              : rawLocal;
          vid.muted = Boolean(tr.muted || el.muted || el.volumePct === 0);
          try {
            vid.volume = Math.max(
              0,
              Math.min(1, ((tr.volumePct ?? 100) / 100) * ((el.volumePct ?? 100) / 100))
            );
          } catch {}
          if (Math.abs(vid.currentTime - targetTime) > (isPlaying ? 0.35 : 0.08)) {
            try {
              vid.currentTime = Math.max(0, targetTime);
            } catch {}
          }
          if (isPlaying && vid.paused) {
            vid.play().catch(() => {});
          } else if (!isPlaying && !vid.paused) {
            try {
              vid.pause();
            } catch {}
          }
        }
      }
    }
    for (const [url, vid] of universalMediaCacheRef.current.videos.entries()) {
      if (!activeUrls.has(url) && !vid.paused) {
        try {
          vid.pause();
        } catch {}
      }
    }
  }, []);

  const handleAddUniversalTrack = useCallback((customName?: string): string => {
    const newTrack = createUniversalTrack(
      customName,
      universalTracksRef.current.length
    );
    setUniversalTracks((prev) => [...prev, newTrack]);
    setActiveTargetTrackId(newTrack.id);
    return newTrack.id;
  }, []);

  const handleRenameUniversalTrack = useCallback((trackId: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setUniversalTracks((prev) =>
      prev.map((t) => (t.id === trackId ? { ...t, name: trimmed } : t))
    );
  }, []);

  const handleUpdateUniversalTrack = useCallback(
    (trackId: string, patch: Partial<StudioUniversalTrack>) => {
      setUniversalTracks((prev) =>
        prev.map((t) => (t.id === trackId ? { ...t, ...patch, id: t.id } : t))
      );
    },
    []
  );

  const handleRemoveUniversalTrack = useCallback((trackId: string) => {
    setUniversalTracks((prev) => prev.filter((t) => t.id !== trackId));
    setSelectedUniversalElement((cur) => (cur?.trackId === trackId ? null : cur));
    setActiveTargetTrackId((cur) => (cur === trackId ? null : cur));
  }, []);

  const resolveUniversalInsertStart = useCallback(
    (trackId: string, explicitStartSec?: number): number => {
      if (typeof explicitStartSec === 'number' && Number.isFinite(explicitStartSec)) {
        return Math.max(0, Number(explicitStartSec.toFixed(3)));
      }
      if (universalPlacementModeRef.current === 'playhead') {
        return Math.max(0, Number((simTimeSec || 0).toFixed(3)));
      }
      const track = universalTracksRef.current.find((t) => t.id === trackId);
      return track ? computeSequentialStartSec(track) : 0;
    },
    [simTimeSec]
  );

  const ensureBuiltinTrack = useCallback(
    (tracks: StudioUniversalTrack[], trackId: string): StudioUniversalTrack[] => {
      if (tracks.some((t) => t.id === trackId)) return tracks;
      if (trackId === BUILTIN_TRACK_V1_ID) {
        return [
          ...tracks,
          {
            ...createUniversalTrack('V1 Scènes', 0),
            id: BUILTIN_TRACK_V1_ID,
            name: 'V1 Scènes',
          },
        ];
      }
      if (trackId === BUILTIN_TRACK_A1_ID) {
        return [
          ...tracks,
          {
            ...createUniversalTrack('A1 Audio principal', 1),
            id: BUILTIN_TRACK_A1_ID,
            name: 'A1 Audio principal',
          },
        ];
      }
      return tracks;
    },
    []
  );

  const handleAddMediaToUniversalTrack = useCallback(
    (
      trackId: string,
      kind: Extract<TimelineElementKind, 'video' | 'image'>,
      payload: {
        url: string;
        thumbUrl?: string;
        label: string;
        durationSec?: number;
        startSec?: number;
      }
    ) => {
      const requestedTrack = universalTracksRef.current.find((t) => t.id === trackId);
      if (!requestedTrack && !isBuiltinTrackId(trackId)) return;
      const requestedTrackCompat =
        requestedTrack ||
        (trackId === BUILTIN_TRACK_V1_ID
          ? { id: BUILTIN_TRACK_V1_ID, elements: [] }
          : { id: BUILTIN_TRACK_A1_ID, elements: [] });
      const redirectedFromIncompatible = !canAddKindToTrack(requestedTrackCompat, kind);
      const effectiveTrackId = redirectedFromIncompatible ? BUILTIN_TRACK_V1_ID : trackId;
      const existing = universalTracksRef.current.find((t) => t.id === effectiveTrackId);
      const trackName =
        existing?.name ||
        (effectiveTrackId === BUILTIN_TRACK_V1_ID ? 'V1 Médias' : 'A1 Audio principal');
      const baseZ = (existing?.elements.length || 0) + 1;
      const isV1Continuity = effectiveTrackId === BUILTIN_TRACK_V1_ID;
      const isA1Continuity = effectiveTrackId === BUILTIN_TRACK_A1_ID;
      const isBuiltin = isV1Continuity || isA1Continuity;
      const baseDur = rawBaseDurationRef.current;
      const existingEls = existing?.elements || [];
      const currentMeta = isBuiltin
        ? reflowBuiltinContinuityElements(existingEls, baseDur)
        : null;
      const rawStart = resolveUniversalInsertStart(effectiveTrackId, payload.startSec);
      const continuitySlot: 'before' | 'after' | undefined = isBuiltin
        ? 'after'
        : undefined;
      const continuityOrder =
        continuitySlot === 'after'
          ? baseDur <= 0.05
            ? existingEls.length
            : existingEls.filter((e) => e.continuitySlot !== 'before').length + 1
          : undefined;
      const dur =
        typeof payload.durationSec === 'number' &&
        Number.isFinite(payload.durationSec) &&
        payload.durationSec > 0.15
          ? payload.durationSec
          : kind === 'video'
          ? 6
          : 4;
      const el = createTimelineElement({
        kind,
        label: payload.label,
        url: payload.url,
        thumbUrl: payload.thumbUrl,
        startSec: rawStart,
        durationSec: dur,
        sourceDurationSec: kind === 'video' ? dur : undefined,
        // On V1 Scènes, images AND videos are full-screen continuity scenes (never floating overlays)
        xPct: 50,
        yPct: 50,
        widthPct: isV1Continuity || kind === 'video' ? 100 : 56,
        fitMode: isV1Continuity || kind === 'video' ? 'cover' : 'contain',
        cornerRadiusPx: isV1Continuity || kind === 'video' ? 0 : 14,
        shadowEnabled: !isV1Continuity && kind !== 'video',
        transition: isV1Continuity || kind === 'video' ? 'none' : 'fade',
        continuitySlot,
        continuityOrder,
        zIndex: baseZ,
      });
      setUniversalTracks((prev) => {
        const added = addElementToTrack(
          ensureBuiltinTrack(prev, effectiveTrackId),
          effectiveTrackId,
          el
        );
        return isBuiltin ? reflowBuiltinTrackInList(added, effectiveTrackId, baseDur) : added;
      });
      setActiveTargetTrackId(effectiveTrackId);
      setSelectedUniversalElement({ trackId: effectiveTrackId, elementId: el.id });
      setSelectedAudioClip(null);
      setSelectedImageOverlayId(null);
      setSelectedTextOverlayId(null);
      const slotHint = continuitySlot === 'after' ? ' (à la suite)' : '';
      setMediaPoolImportNotice(
        redirectedFromIncompatible
          ? `« ${payload.label} » placé sur ${trackName} (séparé de l'audio).`
          : `« ${payload.label} » ajouté à ${trackName}${slotHint}.`
      );
      window.setTimeout(() => setMediaPoolImportNotice(null), 2600);
    },
    [ensureBuiltinTrack, resolveUniversalInsertStart]
  );

  const handleUpdateUniversalElement = useCallback(
    (
      trackId: string,
      elementId: string,
      patch: Partial<TimelineTrackElement>
    ) => {
      const baseDur = rawBaseDurationRef.current;
      setUniversalTracks((prev) => {
        const updated = updateElementInTrack(prev, trackId, elementId, patch);
        return isBuiltinTrackId(trackId)
          ? reflowBuiltinTrackInList(updated, trackId, baseDur)
          : updated;
      });
    },
    []
  );

  const handleReorderBuiltinElement = useCallback(
    (trackId: string, elementId: string, targetCenterSec: number) => {
      const baseDur = rawBaseDurationRef.current;
      setUniversalTracks((prev) =>
        prev.map((tr) => {
          if (tr.id !== trackId) return tr;
          return {
            ...tr,
            elements: reorderBuiltinElementsByCenterSec(
              tr.elements || [],
              elementId,
              targetCenterSec,
              baseDur
            ),
          };
        })
      );
    },
    []
  );

  const handleApplyCutTransition = useCallback(
    (
      trackId: string,
      fromElementId: string,
      transitionId: QuranImageTransitionId | 'none',
      durationSec: number
    ) => {
      setUniversalTracks((prev) =>
        updateElementInTrack(prev, trackId, fromElementId, {
          outTransitionId: transitionId,
          outTransitionDurationSec: durationSec,
        })
      );
    },
    []
  );

  const handleApplyTransitionToAllCuts = useCallback(
    (transitionId: QuranImageTransitionId | 'none', durationSec: number) => {
      setUniversalTracks((prev) =>
        prev.map((tr) => {
          const cuts = findAdjacentVisualCuts(tr.elements || []);
          if (cuts.length === 0) return tr;
          const cutFromIds = new Set(cuts.map((c) => c.fromElement.id));
          return {
            ...tr,
            elements: (tr.elements || []).map((el) =>
              cutFromIds.has(el.id)
                ? {
                    ...el,
                    outTransitionId: transitionId,
                    outTransitionDurationSec: durationSec,
                  }
                : el
            ),
          };
        })
      );
    },
    []
  );

  const handleMoveUniversalElementToTrack = useCallback(
    (
      fromTrackId: string,
      toTrackId: string,
      elementId: string,
      newStartSec?: number
    ) => {
      const baseDur = rawBaseDurationRef.current;
      setUniversalTracks((prev) => {
        const ensured = ensureBuiltinTrack(prev, toTrackId);
        const fromTrack = ensured.find((t) => t.id === fromTrackId);
        const movedEl = fromTrack?.elements.find((e) => e.id === elementId);
        const destTrackBefore = ensured.find((t) => t.id === toTrackId);
        // Never allow moving an element onto a track of an incompatible category
        if (movedEl && destTrackBefore && !canAddKindToTrack(destTrackBefore, movedEl.kind)) {
          return prev;
        }
        let moved = moveElementBetweenTracks(
          ensured,
          fromTrackId,
          toTrackId,
          elementId,
          newStartSec
        );
        if (isBuiltinTrackId(toTrackId)) {
          const destTrack = moved.find((t) => t.id === toTrackId);
          const meta = destTrack
            ? reflowBuiltinContinuityElements(
                destTrack.elements.filter((e) => e.id !== elementId),
                baseDur
              )
            : null;
          const slot: 'before' | 'after' =
            typeof newStartSec === 'number' &&
            newStartSec < (meta?.beforeTotalSec || 0) + baseDur / 2
              ? 'before'
              : 'after';
          moved = updateElementInTrack(moved, toTrackId, elementId, {
            continuitySlot: slot,
            ...(toTrackId === BUILTIN_TRACK_V1_ID
              ? {
                  xPct: 50,
                  yPct: 50,
                  widthPct: 100,
                  fitMode: 'cover' as const,
                  cornerRadiusPx: 0,
                  shadowEnabled: false,
                  transition: 'none' as const,
                }
              : {}),
          });
          moved = reflowBuiltinTrackInList(moved, toTrackId, baseDur);
        } else {
          // Moving out of V1/A1 onto a free track clears continuity lock
          moved = updateElementInTrack(moved, toTrackId, elementId, {
            continuitySlot: undefined,
            continuityOrder: undefined,
          });
        }
        if (isBuiltinTrackId(fromTrackId) && fromTrackId !== toTrackId) {
          moved = reflowBuiltinTrackInList(moved, fromTrackId, baseDur);
        }
        return moved;
      });
    },
    [ensureBuiltinTrack]
  );

  const handleDuplicateUniversalElement = useCallback(
    (trackId: string, elementId: string) => {
      const baseDur = rawBaseDurationRef.current;
      setUniversalTracks((prev) => {
        const res = duplicateElementInTrack(prev, trackId, elementId);
        if (res.createdElementId) {
          setSelectedUniversalElement({
            trackId,
            elementId: res.createdElementId,
          });
        }
        return isBuiltinTrackId(trackId)
          ? reflowBuiltinTrackInList(res.tracks, trackId, baseDur)
          : res.tracks;
      });
    },
    []
  );

  const handleSplitUniversalElement = useCallback(
    (trackId: string, elementId: string, atSec: number) => {
      const baseDur = rawBaseDurationRef.current;
      setUniversalTracks((prev) => {
        const tr = prev.find((t) => t.id === trackId);
        const targetEl = tr?.elements.find((e) => e.id === elementId);
        const effectiveAtSec =
          targetEl &&
          (atSec <= targetEl.startSec + 0.15 ||
            atSec >= targetEl.startSec + targetEl.durationSec - 0.15)
            ? Number((targetEl.startSec + targetEl.durationSec / 2).toFixed(2))
            : atSec;
        const res = splitElementInTrack(prev, trackId, elementId, effectiveAtSec);
        if (res.rightElementId) {
          setSelectedUniversalElement({
            trackId,
            elementId: res.rightElementId,
          });
        }
        return isBuiltinTrackId(trackId)
          ? reflowBuiltinTrackInList(res.tracks, trackId, baseDur)
          : res.tracks;
      });
    },
    []
  );

  const handleCopyUniversalElement = useCallback(
    (trackId: string, elementId: string) => {
      const tr = universalTracksRef.current.find((t) => t.id === trackId);
      const el = tr?.elements.find((e) => e.id === elementId);
      if (!el) return;
      setTimelineClipboard(copyElementToClipboard(trackId, el));
      setMediaPoolImportNotice(`« ${el.label} » copié.`);
      window.setTimeout(() => setMediaPoolImportNotice(null), 1800);
    },
    []
  );

  const handlePasteUniversalElement = useCallback(
    (targetTrackId?: string, startSec?: number) => {
      const clip = timelineClipboardRef.current;
      if (!clip) return;
      const candidateId =
        targetTrackId &&
        (isBuiltinTrackId(targetTrackId) ||
          universalTracksRef.current.some((t) => t.id === targetTrackId))
          ? targetTrackId
          : activeTargetTrackId &&
            (isBuiltinTrackId(activeTargetTrackId) ||
              universalTracksRef.current.some((t) => t.id === activeTargetTrackId))
          ? activeTargetTrackId
          : universalTracksRef.current[0]?.id;
      const clipCat = getElementTrackCategory(clip.element.kind);
      const candidateTrack = candidateId
        ? universalTracksRef.current.find((t) => t.id === candidateId) ||
          (isBuiltinTrackId(candidateId) ? { id: candidateId, elements: [] } : null)
        : null;
      let destId: string | undefined = candidateId;
      let newTrackName: string | null = null;
      if (!candidateTrack || !canAddKindToTrack(candidateTrack, clip.element.kind)) {
        const compatibleExisting = universalTracksRef.current.find(
          (t) => getTrackCategory(t) === clipCat
        );
        if (compatibleExisting) {
          destId = compatibleExisting.id;
        } else if (clipCat === 'media') {
          destId = BUILTIN_TRACK_V1_ID;
        } else {
          const baseLabel =
            clipCat === 'sfx' ? 'Bruits & SFX' : clipCat === 'text' ? 'Textes' : 'Audio';
          const count = universalTracksRef.current.filter(
            (t) => getTrackCategory(t) === clipCat
          ).length;
          newTrackName = `${baseLabel} ${count + 1}`;
          destId = `auto_${clipCat}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
        }
      }
      if (!destId) return;
      const finalDestId = destId;
      const baseDur = rawBaseDurationRef.current;
      const resolvedStart = resolveUniversalInsertStart(finalDestId, startSec);
      setUniversalTracks((prev) => {
        const withTrack = prev.some((t) => t.id === finalDestId)
          ? prev
          : newTrackName
          ? [
              ...prev,
              {
                ...createUniversalTrack(newTrackName, prev.length),
                id: finalDestId,
                name: newTrackName,
              },
            ]
          : ensureBuiltinTrack(prev, finalDestId);
        const res = pasteElementFromClipboard(withTrack, finalDestId, clip, resolvedStart);
        if (res.createdElementId) {
          setSelectedUniversalElement({
            trackId: finalDestId,
            elementId: res.createdElementId,
          });
        }
        return isBuiltinTrackId(finalDestId)
          ? reflowBuiltinTrackInList(res.tracks, finalDestId, baseDur)
          : res.tracks;
      });
      setActiveTargetTrackId(finalDestId);
    },
    [activeTargetTrackId, ensureBuiltinTrack, resolveUniversalInsertStart]
  );

  const handleRemoveUniversalElement = useCallback(
    (trackId: string, elementId: string) => {
      const baseDur = rawBaseDurationRef.current;
      setUniversalTracks((prev) => {
        const removed = removeElementFromTrack(prev, trackId, elementId);
        return isBuiltinTrackId(trackId)
          ? reflowBuiltinTrackInList(removed, trackId, baseDur)
          : removed;
      });
      setSelectedUniversalElement((cur) =>
        cur?.trackId === trackId && cur?.elementId === elementId ? null : cur
      );
    },
    []
  );

  const handleAddElementToTrackRequest = useCallback(
    (trackId: string, kind: TimelineElementKind) => {
      const requestedTrack = universalTracksRef.current.find((t) => t.id === trackId);
      const requestedCompat =
        requestedTrack ||
        (isBuiltinTrackId(trackId) ? { id: trackId, elements: [] } : null);
      const kindCat = getElementTrackCategory(kind);
      let effectiveTrackId = trackId;
      let createdTrackName: string | null = null;
      if (requestedCompat && !canAddKindToTrack(requestedCompat, kind)) {
        const existingSameCat = universalTracksRef.current.find(
          (t) => getTrackCategory(t) === kindCat
        );
        if (existingSameCat) {
          effectiveTrackId = existingSameCat.id;
        } else if (kindCat === 'media') {
          effectiveTrackId = BUILTIN_TRACK_V1_ID;
        } else {
          const baseLabel =
            kindCat === 'sfx' ? 'Bruits & SFX' : kindCat === 'text' ? 'Textes' : 'Audio';
          const count = universalTracksRef.current.filter(
            (t) => getTrackCategory(t) === kindCat
          ).length;
          createdTrackName = `${baseLabel} ${count + 1}`;
          effectiveTrackId = `auto_${kindCat}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
          setUniversalTracks((prev) => [
            ...prev,
            {
              ...createUniversalTrack(createdTrackName!, prev.length),
              id: effectiveTrackId,
              name: createdTrackName!,
            },
          ]);
        }
        setMediaPoolImportNotice(
          `Ajout redirigé vers une piste ${getTrackCategoryLabel(kindCat)} séparée.`
        );
        window.setTimeout(() => setMediaPoolImportNotice(null), 2600);
      }
      setActiveTargetTrackId(effectiveTrackId);
      if (kind === 'text') {
        const target = universalTracksRef.current.find((t) => t.id === effectiveTrackId);
        const el = createTimelineElement({
          kind: 'text',
          label: 'Texte',
          text: 'Nouveau texte',
          startSec: resolveUniversalInsertStart(effectiveTrackId),
          durationSec: 4,
          xPct: 50,
          yPct: 50,
          widthPct: 80,
          fontSizePx: 44,
          color: '#FFFFFF',
          bgStyle: 'dark_pill',
          align: 'center',
          zIndex: (target?.elements.length || 0) + 1,
        });
        setUniversalTracks((prev) => {
          const baseList = prev.some((t) => t.id === effectiveTrackId)
            ? prev
            : [
                ...prev,
                {
                  ...createUniversalTrack(createdTrackName || 'Textes', prev.length),
                  id: effectiveTrackId,
                  name: createdTrackName || 'Textes',
                },
              ];
          return addElementToTrack(baseList, effectiveTrackId, el);
        });
        setSelectedUniversalElement({ trackId: effectiveTrackId, elementId: el.id });
        setSelectedAudioClip(null);
        setSelectedImageOverlayId(null);
        setSelectedTextOverlayId(null);
        return;
      }
      if (kind === 'sfx') {
        setTargetAudioTrackId(`uni:${effectiveTrackId}`);
        setDvRightPanelMode('inspector');
        setIsInspectorCollapsed(false);
        setRightTab('media');
        setBottomBrowserTab('audio');
        setLeftTool('audio');
        return;
      }
      universalImportTargetRef.current = { trackId: effectiveTrackId, kind };
      if (kind === 'video') {
        if (universalVideoFileInputRef.current) {
          universalVideoFileInputRef.current.value = '';
          universalVideoFileInputRef.current.click();
        }
      } else if (kind === 'image') {
        if (universalImageFileInputRef.current) {
          universalImageFileInputRef.current.value = '';
          universalImageFileInputRef.current.click();
        }
      } else if (kind === 'music' || kind === 'voice') {
        if (universalAudioFileInputRef.current) {
          universalAudioFileInputRef.current.value = '';
          universalAudioFileInputRef.current.click();
        }
      }
    },
    [resolveUniversalInsertStart]
  );

  const handleUniversalFilesSelected = useCallback(
    async (ev: React.ChangeEvent<HTMLInputElement>) => {
      const files: File[] = ev.target.files ? Array.from(ev.target.files) : [];
      ev.target.value = '';
      const target = universalImportTargetRef.current;
      universalImportTargetRef.current = null;
      if (!target || files.length === 0) return;

      const track = universalTracksRef.current.find((t) => t.id === target.trackId);
      if (!track || !canAddKindToTrack(track, target.kind)) return;

      let cursorStart =
        universalPlacementModeRef.current === 'playhead'
          ? Math.max(0, Number((simTimeSec || 0).toFixed(3)))
          : computeSequentialStartSec(track);

      const newElements: TimelineTrackElement[] = [];

      for (const file of files) {
        const cleanLabel = file.name.replace(/\.[^/.]+$/, '').trim() || file.name;
        if (target.kind === 'image') {
          const url = URL.createObjectURL(file);
          createdOverlayBlobUrlsRef.current.push(url);
          newElements.push(
            createTimelineElement({
              kind: 'image',
              label: cleanLabel,
              url,
              thumbUrl: url,
              startSec: cursorStart,
              durationSec: 4,
              xPct: 50,
              yPct: 50,
              widthPct: 56,
              fitMode: 'contain',
              cornerRadiusPx: 14,
              transition: 'fade',
              zIndex: track.elements.length + newElements.length + 1,
            })
          );
          if (universalPlacementModeRef.current === 'sequential') {
            cursorStart = Number((cursorStart + 4).toFixed(3));
          }
        } else if (target.kind === 'video') {
          const url = URL.createObjectURL(file);
          createdOverlayBlobUrlsRef.current.push(url);
          let dur = 6;
          try {
            dur = await new Promise<number>((resolve) => {
              const probe = document.createElement('video');
              probe.preload = 'metadata';
              probe.muted = true;
              const timer = window.setTimeout(() => resolve(6), 3000);
              probe.onloadedmetadata = () => {
                window.clearTimeout(timer);
                resolve(
                  Number.isFinite(probe.duration) && probe.duration > 0.2
                    ? Number(probe.duration.toFixed(2))
                    : 6
                );
              };
              probe.onerror = () => {
                window.clearTimeout(timer);
                resolve(6);
              };
              probe.src = url;
            });
          } catch {}
          newElements.push(
            createTimelineElement({
              kind: 'video',
              label: cleanLabel,
              url,
              startSec: cursorStart,
              durationSec: dur,
              sourceDurationSec: dur,
              xPct: 50,
              yPct: 50,
              widthPct: 100,
              fitMode: 'cover',
              cornerRadiusPx: 0,
              transition: 'none',
              zIndex: track.elements.length + newElements.length + 1,
            })
          );
          if (universalPlacementModeRef.current === 'sequential') {
            cursorStart = Number((cursorStart + dur).toFixed(3));
          }
        } else if (target.kind === 'music' || target.kind === 'voice') {
          try {
            const arrayBuf = await file.arrayBuffer();
            const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
            const tempCtx: AudioContext = new AudioCtx();
            let decoded: AudioBuffer | null = null;
            try {
              decoded = await tempCtx.decodeAudioData(arrayBuf.slice(0));
            } finally {
              tempCtx.close().catch(() => {});
            }
            if (decoded && decoded.duration > 0.05) {
              const cloned = cloneAudioBufferChannels(decoded);
              const peaks = extractWaveformPeaksFromAudioBuffer(decoded, 48);
              const dur = Number(decoded.duration.toFixed(3));
              newElements.push(
                createTimelineElement({
                  kind: target.kind,
                  label: cleanLabel,
                  startSec: cursorStart,
                  durationSec: dur,
                  sourceDurationSec: dur,
                  channels: cloned.channels,
                  sampleRate: cloned.sampleRate,
                  peaks,
                  volumePct: target.kind === 'music' ? 40 : 100,
                })
              );
              if (universalPlacementModeRef.current === 'sequential') {
                cursorStart = Number((cursorStart + dur).toFixed(3));
              }
            }
          } catch {
            setExtraAudioImportError(`Impossible de décoder « ${file.name} ».`);
          }
        }
      }

      if (newElements.length > 0) {
        setUniversalTracks((prev) =>
          prev.map((t) =>
            t.id === target.trackId
              ? { ...t, elements: [...t.elements, ...newElements] }
              : t
          )
        );
        const last = newElements[newElements.length - 1];
        setActiveTargetTrackId(target.trackId);
        setSelectedUniversalElement({ trackId: target.trackId, elementId: last.id });
        setSelectedAudioClip(null);
        setSelectedImageOverlayId(null);
        setSelectedTextOverlayId(null);
        setMediaPoolImportNotice(
          `${newElements.length} élément(s) ajouté(s) à ${track.name}.`
        );
        window.setTimeout(() => setMediaPoolImportNotice(null), 2600);
      }
    },
    [simTimeSec]
  );

  const handleAddExtraAudioTrack = useCallback(
    (
      presetId: AmbientSoundPresetId = 'rain_soft',
      options?: { empty?: boolean }
    ): string => {
      const id = `extra-audio-${Date.now().toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 6)}`;
      const tlDur = Math.max(4, simTimelineRef.current?.totalDurationSec || 12);
      const initialClips: StudioAudioClip[] = options?.empty
        ? []
        : [createClipFromAmbientPreset(presetId, 0, tlDur, 35)];

      setExtraAudioTracks((prev) => {
        const trackNum = prev.length + 1;
        const newTrack: StudioExtraAudioTrack = {
          id,
          label: options?.empty
            ? `Piste ${trackNum}`
            : getAmbientPresetLabel(presetId),
          presetId,
          volumePct: 100,
          muted: false,
          clips: initialClips,
        };
        return [...prev, newTrack];
      });
      setTargetAudioTrackId(id);
      if (initialClips[0]) {
        setSelectedAudioClip({ trackId: id, clipId: initialClips[0].id });
      }
      return id;
    },
    []
  );

  const handleUpdateExtraAudioTrack = useCallback(
    (trackId: string, patch: Partial<StudioExtraAudioTrack>) => {
      setExtraAudioTracks((prev) =>
        prev.map((t) => {
          if (t.id !== trackId) return t;
          const next = { ...t, ...patch };
          extraAudioControllerRef.current?.updateTrackGain(
            trackId,
            next.volumePct,
            next.muted
          );
          return next;
        })
      );
    },
    []
  );

  const handleRemoveExtraAudioTrack = useCallback((trackId: string) => {
    extraAudioControllerRef.current?.updateTrackGain(trackId, 0, true);
    setExtraAudioTracks((prev) => prev.filter((t) => t.id !== trackId));
    setSelectedAudioClip((sel) => (sel?.trackId === trackId ? null : sel));
    setTargetAudioTrackId((cur) => (cur === trackId ? null : cur));
  }, []);

  const appendClipToTrackOrNew = useCallback(
    (trackId: string | null, clip: StudioAudioClip, preferredTrackLabel?: string) => {
      const existingTracks = extraAudioTracksRef.current;
      const targetExists = Boolean(trackId && existingTracks.some((t) => t.id === trackId));
      const resolvedTrackId = targetExists && trackId
        ? trackId
        : `extra-audio-${Date.now().toString(36)}-${Math.random()
            .toString(36)
            .slice(2, 6)}`;

      setExtraAudioTracks((prev) => {
        if (prev.some((t) => t.id === resolvedTrackId)) {
          return prev.map((t) =>
            t.id === resolvedTrackId
              ? {
                  ...t,
                  muted: false,
                  clips: [...(t.clips || []), clip],
                }
              : t
          );
        }
        const trackNum = prev.length + 1;
        const newTrack: StudioExtraAudioTrack = {
          id: resolvedTrackId,
          label: preferredTrackLabel || `Piste ${trackNum}`,
          presetId: clip.presetId || 'custom',
          volumePct: 100,
          muted: false,
          clips: [clip],
        };
        return [...prev, newTrack];
      });

      setTargetAudioTrackId(resolvedTrackId);
      setSelectedAudioClip({ trackId: resolvedTrackId, clipId: clip.id });
    },
    []
  );

  const handleInsertSfxClip = useCallback(
    (
      trackId: string | null,
      sfxId: StudioSfxId,
      startSec: number,
      durationSec?: number,
      voiceEffectId?: VoiceEffectPresetId
    ) => {
      if (trackId && trackId.startsWith('uni:')) {
        const utId = trackId.slice(4);
        const target = universalTracksRef.current.find((t) => t.id === utId);
        if (!target) return;
        const baseClip = createClipFromSfx(sfxId, startSec, 85, Math.max(60, startSec + 60));
        const el = createTimelineElement({
          kind: 'sfx',
          label: baseClip.label,
          sfxId,
          startSec: resolveUniversalInsertStart(utId, startSec),
          durationSec:
            typeof durationSec === 'number' && durationSec >= 0.15
              ? durationSec
              : baseClip.durationSec,
          sourceDurationSec: baseClip.sourceDurationSec,
          volumePct: 85,
          peaks: baseClip.peaks,
          voiceEffectId: voiceEffectId && voiceEffectId !== 'original' ? voiceEffectId : undefined,
          zIndex: target.elements.length + 1,
        });
        setUniversalTracks((prev) => addElementToTrack(prev, utId, el));
        setSelectedUniversalElement({ trackId: utId, elementId: el.id });
        setSelectedAudioClip(null);
        setSelectedImageOverlayId(null);
        setSelectedTextOverlayId(null);
        return;
      }
      const tlDur = Math.max(1, simTimelineRef.current?.totalDurationSec || 15);
      const baseClip = createClipFromSfx(sfxId, startSec, 85, tlDur);
      const withFx =
        voiceEffectId && voiceEffectId !== 'original'
          ? { ...baseClip, voiceEffectId }
          : baseClip;
      const finalClip =
        typeof durationSec === 'number' && durationSec >= 0.15
          ? normalizeClipTiming({ ...withFx, durationSec }, tlDur)
          : withFx;
      appendClipToTrackOrNew(trackId, finalClip, `Bruits & SFX`);
      setSelectedImageOverlayId(null);
      setSelectedTextOverlayId(null);
    },
    [appendClipToTrackOrNew, resolveUniversalInsertStart]
  );

  const handleInsertAmbientClip = useCallback(
    (
      trackId: string | null,
      presetId: AmbientSoundPresetId,
      startSec: number,
      durationSec?: number,
      voiceEffectId?: VoiceEffectPresetId
    ) => {
      if (trackId && trackId.startsWith('uni:')) {
        const utId = trackId.slice(4);
        const target = universalTracksRef.current.find((t) => t.id === utId);
        if (!target) return;
        const dur =
          typeof durationSec === 'number' && durationSec >= 0.15 ? durationSec : 6;
        const el = createTimelineElement({
          kind: 'music',
          label: getAmbientPresetLabel(presetId),
          presetId,
          startSec: resolveUniversalInsertStart(utId, startSec),
          durationSec: dur,
          sourceDurationSec: dur,
          volumePct: 35,
          loop: true,
          voiceEffectId: voiceEffectId && voiceEffectId !== 'original' ? voiceEffectId : undefined,
          zIndex: target.elements.length + 1,
        });
        setUniversalTracks((prev) => addElementToTrack(prev, utId, el));
        setSelectedUniversalElement({ trackId: utId, elementId: el.id });
        setSelectedAudioClip(null);
        setSelectedImageOverlayId(null);
        setSelectedTextOverlayId(null);
        return;
      }
      const tlDur = Math.max(1, simTimelineRef.current?.totalDurationSec || 15);
      const defaultDur = Math.max(1.5, Math.min(12, Math.max(0.5, tlDur - startSec)));
      const rawClip = createClipFromAmbientPreset(
        presetId,
        startSec,
        typeof durationSec === 'number' && durationSec >= 0.15 ? durationSec : defaultDur,
        35
      );
      const withFx =
        voiceEffectId && voiceEffectId !== 'original'
          ? { ...rawClip, voiceEffectId }
          : rawClip;
      const finalClip = normalizeClipTiming(withFx, tlDur);
      appendClipToTrackOrNew(trackId, finalClip, getAmbientPresetLabel(presetId));
      setSelectedImageOverlayId(null);
      setSelectedTextOverlayId(null);
    },
    [appendClipToTrackOrNew, resolveUniversalInsertStart]
  );

  const handleInsertVoiceLibraryClip = useCallback(
    (
      trackId: string | null,
      audioItem: ImportedVoiceAudioItem,
      startSec: number,
      durationSec?: number,
      voiceEffectId?: VoiceEffectPresetId
    ) => {
      if (trackId && trackId.startsWith('uni:')) {
        const requestedUtId = trackId.slice(4);
        const requestedTarget = universalTracksRef.current.find((t) => t.id === requestedUtId);
        if (!requestedTarget && !isBuiltinTrackId(requestedUtId)) return;
        const requestedCompat =
          requestedTarget ||
          (isBuiltinTrackId(requestedUtId) ? { id: requestedUtId, elements: [] } : null);
        let utId = requestedUtId;
        let autoTrackName: string | null = null;
        if (requestedCompat && !canAddKindToTrack(requestedCompat, 'voice')) {
          const existingAudio = universalTracksRef.current.find(
            (t) => !isBuiltinTrackId(t.id) && getTrackCategory(t) === 'audio'
          );
          if (existingAudio) {
            utId = existingAudio.id;
          } else {
            const audioCount = universalTracksRef.current.filter(
              (t) => !isBuiltinTrackId(t.id) && getTrackCategory(t) === 'audio'
            ).length;
            autoTrackName = `Audio ${audioCount + 1}`;
            utId = `auto_audio_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
          }
          setMediaPoolImportNotice(
            autoTrackName
              ? `Piste « ${autoTrackName} » créée pour séparer l'audio.`
              : `Audio placé sur une piste Audio séparée.`
          );
          window.setTimeout(() => setMediaPoolImportNotice(null), 2600);
        }
        const target = universalTracksRef.current.find((t) => t.id === utId);
        const isA1 = isBuiltinTrackId(utId);
        // Never alter or reflow existing audio on A1 when adding a new audio clip:
        // place the new audio on its own separate audio track with its exact natural duration.
        if (isA1) {
          const audioCount = universalTracksRef.current.filter(
            (t) => !isBuiltinTrackId(t.id) && getTrackCategory(t) === 'audio'
          ).length;
          autoTrackName = `Audio ${audioCount + 1}`;
          utId = `auto_audio_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
        }
        const rawStart =
          typeof startSec === 'number' && Number.isFinite(startSec)
            ? Math.max(0, Number(startSec.toFixed(3)))
            : 0;
        const cloned = cloneAudioBufferChannels(audioItem.buffer);
        const peaks =
          audioItem.peaks && audioItem.peaks.length >= 6
            ? audioItem.peaks
            : extractWaveformPeaksFromAudioBuffer(audioItem.buffer, 48);
        const dur =
          typeof durationSec === 'number' && durationSec >= 0.15
            ? durationSec
            : audioItem.durationSec;
        const el = createTimelineElement({
          kind: 'voice',
          label: audioItem.name,
          voiceAudioId: audioItem.id,
          startSec: rawStart,
          durationSec: dur,
          sourceDurationSec: audioItem.durationSec,
          channels: cloned.channels,
          sampleRate: cloned.sampleRate,
          peaks,
          volumePct: 90,
          voiceEffectId: voiceEffectId && voiceEffectId !== 'original' ? voiceEffectId : undefined,
          zIndex: (target?.elements.length || 0) + 1,
        });
        setUniversalTracks((prev) => {
          const withTrack = prev.some((t) => t.id === utId)
            ? prev
            : autoTrackName
            ? [
                ...prev,
                {
                  ...createUniversalTrack(autoTrackName, prev.length),
                  id: utId,
                  name: autoTrackName,
                },
              ]
            : ensureBuiltinTrack(prev, utId);
          return addElementToTrack(withTrack, utId, el);
        });
        setActiveTargetTrackId(utId);
        setSelectedUniversalElement({ trackId: utId, elementId: el.id });
        setSelectedAudioClip(null);
        setSelectedImageOverlayId(null);
        setSelectedTextOverlayId(null);
        return;
      }
      const cloned = cloneAudioBufferChannels(audioItem.buffer);
      const peaks =
        audioItem.peaks && audioItem.peaks.length >= 6
          ? audioItem.peaks
          : extractWaveformPeaksFromAudioBuffer(audioItem.buffer, 48);
      // Preserve the audio clip's EXACT natural duration — never clamp or pad to tlDur
      const rawClip = createClipFromCustomAudio(
        audioItem.name,
        cloned.channels,
        cloned.sampleRate,
        peaks,
        Math.max(0, Number.isFinite(startSec) ? startSec : 0),
        undefined,
        90,
        audioItem.id
      );
      const withFx =
        voiceEffectId && voiceEffectId !== 'original'
          ? { ...rawClip, voiceEffectId }
          : rawClip;
      const finalClip =
        typeof durationSec === 'number' && durationSec >= 0.15
          ? normalizeClipTiming({ ...withFx, durationSec })
          : withFx;
      appendClipToTrackOrNew(trackId, finalClip, audioItem.name);
      setSelectedImageOverlayId(null);
      setSelectedTextOverlayId(null);
    },
    [appendClipToTrackOrNew]
  );

  const handleUpdateAudioClip = useCallback(
    (trackId: string, clipId: string, patch: Partial<StudioAudioClip>) => {
      setExtraAudioTracks((prev) =>
        prev.map((t) => {
          if (t.id !== trackId) return t;
          return {
            ...t,
            clips: (t.clips || []).map((c) => {
              if (c.id !== clipId) return c;
              const merged = normalizeClipTiming({ ...c, ...patch });
              extraAudioControllerRef.current?.updateClipGain(
                clipId,
                merged.volumePct,
                merged.muted || t.muted
              );
              return merged;
            }),
          };
        })
      );
    },
    []
  );

  const handleDuplicateAudioClip = useCallback((trackId: string, clipId: string) => {
    let createdClipId: string | null = null;
    setExtraAudioTracks((prev) =>
      prev.map((t) => {
        if (t.id !== trackId) return t;
        const orig = (t.clips || []).find((c) => c.id === clipId);
        if (!orig) return t;
        const dup = normalizeClipTiming({
          ...orig,
          id: `dup_${Date.now().toString(36)}_${Math.random()
            .toString(36)
            .slice(2, 6)}`,
          startSec: orig.startSec + orig.durationSec,
        });
        createdClipId = dup.id;
        return {
          ...t,
          clips: [...(t.clips || []), dup],
        };
      })
    );
    if (createdClipId) {
      setSelectedAudioClip({ trackId, clipId: createdClipId });
      setSelectedImageOverlayId(null);
      setSelectedTextOverlayId(null);
    }
  }, []);

  const handleSplitAudioClip = useCallback(
    (trackId: string, clipId: string, atSec: number) => {
      let createdRightClipId: string | null = null;
      setExtraAudioTracks((prev) =>
        prev.map((t) => {
          if (t.id !== trackId) return t;
          const orig = (t.clips || []).find((c) => c.id === clipId);
          if (!orig) return t;
          const splitAt = Number(atSec.toFixed(3));
          if (
            splitAt <= orig.startSec + 0.15 ||
            splitAt >= orig.startSec + orig.durationSec - 0.15
          ) {
            return t;
          }
          const leftDur = Number((splitAt - orig.startSec).toFixed(3));
          const rightDur = Number(
            (orig.startSec + orig.durationSec - splitAt).toFixed(3)
          );
          const leftClip = normalizeClipTiming({
            ...orig,
            durationSec: leftDur,
            voiceEffectSegments: normalizeVoiceEffectSegments(
              (orig.voiceEffectSegments || [])
                .filter((s) => s.startSec < splitAt)
                .map((s) => ({ ...s, endSec: Math.min(splitAt, s.endSec) }))
            ),
          });
          const rightClipId = `split_${Date.now().toString(36)}_${Math.random()
            .toString(36)
            .slice(2, 6)}`;
          createdRightClipId = rightClipId;
          const rightClip = normalizeClipTiming({
            ...orig,
            id: rightClipId,
            startSec: splitAt,
            durationSec: rightDur,
            trimStartSec:
              orig.kind === 'custom'
                ? Number((orig.trimStartSec + leftDur).toFixed(3))
                : orig.trimStartSec,
            voiceEffectSegments: normalizeVoiceEffectSegments(
              (orig.voiceEffectSegments || [])
                .filter((s) => s.endSec > splitAt)
                .map((s) => ({ ...s, startSec: Math.max(splitAt, s.startSec) }))
            ),
          });
          return {
            ...t,
            clips: (t.clips || []).flatMap((c) =>
              c.id === clipId ? [leftClip, rightClip] : [c]
            ),
          };
        })
      );
      if (createdRightClipId) {
        setSelectedAudioClip({ trackId, clipId: createdRightClipId });
        setSelectedImageOverlayId(null);
        setSelectedTextOverlayId(null);
      }
    },
    []
  );

  const handleRemoveAudioClip = useCallback((trackId: string, clipId: string) => {
    extraAudioControllerRef.current?.updateClipGain(clipId, 0, true);
    setExtraAudioTracks((prev) =>
      prev.map((t) =>
        t.id === trackId
          ? { ...t, clips: (t.clips || []).filter((c) => c.id !== clipId) }
          : t
      )
    );
    setSelectedAudioClip((sel) =>
      sel && sel.trackId === trackId && sel.clipId === clipId ? null : sel
    );
  }, []);

  const handleInsertImageOverlay = useCallback(
    (url: string, label?: string, startSec?: number) => {
      const tlDur = Math.max(1, simTimelineRef.current?.totalDurationSec || 15);
      const rawStart =
        typeof startSec === 'number' && Number.isFinite(startSec)
          ? startSec
          : simTimeSec || 0;
      const start = Math.max(0, Math.min(Math.max(0, tlDur - 0.5), rawStart));
      const defaultDur = Math.max(1.2, Math.min(5, Math.max(0.5, tlDur - start)));
      const item = createImageOverlayItem({
        url,
        label: label || 'Image',
        startSec: start,
        durationSec: defaultDur,
        maxTimelineSec: tlDur,
        zIndex: imageOverlaysRef.current.length + 1,
      });
      setImageOverlays((prev) => [...prev, item]);
      setSelectedImageOverlayId(item.id);
      setSelectedTextOverlayId(null);
      setSelectedAudioClip(null);
    },
    [simTimeSec]
  );

  const handleTriggerImportImageOverlay = useCallback(() => {
    if (imageOverlayFileInputRef.current) {
      imageOverlayFileInputRef.current.value = '';
      imageOverlayFileInputRef.current.click();
    }
  }, []);

  const handleImageOverlayFileSelected = useCallback(
    async (ev: React.ChangeEvent<HTMLInputElement>) => {
      const files: File[] = ev.target.files ? Array.from(ev.target.files) : [];
      if (files.length === 0) return;
      const tlDur = Math.max(1, simTimelineRef.current?.totalDurationSec || 15);
      let cursorSec = Math.max(0, Math.min(Math.max(0, tlDur - 0.5), simTimeSec || 0));
      let lastCreatedId: string | null = null;
      const newItems: StudioImageOverlayItem[] = [];

      for (const file of files) {
        if (!file.type.startsWith('image/') && !/\.(png|jpe?g|webp|gif|bmp|svg|avif)$/i.test(file.name)) {
          continue;
        }
        const blobUrl = URL.createObjectURL(file);
        createdOverlayBlobUrlsRef.current.push(blobUrl);
        const cleanName = file.name.replace(/\.[^/.]+$/, '').slice(0, 28) || 'Image';
        const dur = Math.max(1.2, Math.min(5, Math.max(0.5, tlDur - cursorSec)));
        const item = createImageOverlayItem({
          url: blobUrl,
          label: cleanName,
          startSec: cursorSec,
          durationSec: dur,
          maxTimelineSec: tlDur,
          zIndex: imageOverlaysRef.current.length + newItems.length + 1,
        });
        newItems.push(item);
        lastCreatedId = item.id;
        cursorSec = Math.min(Math.max(0, tlDur - 0.5), item.startSec + item.durationSec);
      }

      if (newItems.length > 0) {
        setImageOverlays((prev) => [...prev, ...newItems]);
        if (lastCreatedId) {
          setSelectedImageOverlayId(lastCreatedId);
          setSelectedTextOverlayId(null);
          setSelectedAudioClip(null);
        }
      }
      ev.target.value = '';
    },
    [simTimeSec]
  );

  const handleUpdateImageOverlay = useCallback(
    (id: string, patch: Partial<StudioImageOverlayItem>) => {
      const tlDur = Math.max(1, simTimelineRef.current?.totalDurationSec || 15);
      setImageOverlays((prev) =>
        prev.map((o) =>
          o.id === id ? normalizeImageOverlayItem({ ...o, ...patch }, tlDur) : o
        )
      );
    },
    []
  );

  const handleDuplicateImageOverlay = useCallback((id: string) => {
    const tlDur = Math.max(1, simTimelineRef.current?.totalDurationSec || 15);
    let createdId: string | null = null;
    setImageOverlays((prev) => {
      const orig = prev.find((o) => o.id === id);
      if (!orig) return prev;
      const nextStart =
        orig.startSec + orig.durationSec + 0.2 <= tlDur
          ? orig.startSec + orig.durationSec
          : Math.max(0, orig.startSec);
      const dup = createImageOverlayItem({
        ...orig,
        startSec: nextStart,
        xPct: Math.min(92, orig.xPct + 4),
        yPct: Math.min(92, orig.yPct + 4),
        zIndex: prev.length + 1,
        maxTimelineSec: tlDur,
      });
      createdId = dup.id;
      return [...prev, dup];
    });
    if (createdId) {
      setSelectedImageOverlayId(createdId);
      setSelectedTextOverlayId(null);
      setSelectedAudioClip(null);
    }
  }, []);

  const handleSplitImageOverlay = useCallback((id: string, atSec: number) => {
    const tlDur = Math.max(1, simTimelineRef.current?.totalDurationSec || 15);
    let createdRightId: string | null = null;
    setImageOverlays((prev) => {
      const orig = prev.find((o) => o.id === id);
      if (!orig) return prev;
      const splitAt = Number(atSec.toFixed(3));
      if (
        splitAt <= orig.startSec + 0.2 ||
        splitAt >= orig.startSec + orig.durationSec - 0.2
      ) {
        return prev;
      }
      const leftDur = Number((splitAt - orig.startSec).toFixed(3));
      const rightDur = Number((orig.startSec + orig.durationSec - splitAt).toFixed(3));
      const leftOv = normalizeImageOverlayItem({ ...orig, durationSec: leftDur }, tlDur);
      const rightOv = createImageOverlayItem({
        ...orig,
        startSec: splitAt,
        durationSec: rightDur,
        maxTimelineSec: tlDur,
      });
      createdRightId = rightOv.id;
      return prev.flatMap((o) => (o.id === id ? [leftOv, rightOv] : [o]));
    });
    if (createdRightId) {
      setSelectedImageOverlayId(createdRightId);
      setSelectedTextOverlayId(null);
      setSelectedAudioClip(null);
    }
  }, []);

  const handleRemoveImageOverlay = useCallback((id: string) => {
    setImageOverlays((prev) => prev.filter((o) => o.id !== id));
    setSelectedImageOverlayId((sel) => (sel === id ? null : sel));
  }, []);

  // Multi-clip Timed Text Overlays
  const handleAddTextOverlay = useCallback(
    (
      initialText?: string,
      opts?: { xPct?: number; yPct?: number; startInlineEdit?: boolean }
    ): string | null => {
      const tlDur = Math.max(1, simTimelineRef.current?.totalDurationSec || 15);
      const start = Math.max(0, Math.min(Math.max(0, tlDur - 0.5), simTimeSec || 0));
      const defaultDur = Math.max(1.5, Math.min(6, Math.max(0.5, tlDur - start)));
      const item = createTextOverlayItem({
        text: initialText || 'Votre texte ici',
        startSec: start,
        durationSec: defaultDur,
        maxTimelineSec: tlDur,
        xPct: opts?.xPct,
        yPct: opts?.yPct,
        zIndex: textOverlaysRef.current.length + 1,
      });
      setTextOverlays((prev) => [...prev, item]);
      setSelectedTextOverlayId(item.id);
      setSelectedImageOverlayId(null);
      setSelectedAudioClip(null);
      setSelectedCanvasElementId(null);
      return item.id;
    },
    [simTimeSec]
  );

  const handleUpdateTextOverlay = useCallback(
    (id: string, patch: Partial<StudioTextOverlayItem>) => {
      const tlDur = Math.max(1, simTimelineRef.current?.totalDurationSec || 15);
      setTextOverlays((prev) =>
        prev.map((t) =>
          t.id === id ? normalizeTextOverlayItem({ ...t, ...patch }, tlDur) : t
        )
      );
    },
    []
  );

  const handleDuplicateTextOverlay = useCallback((id: string) => {
    const tlDur = Math.max(1, simTimelineRef.current?.totalDurationSec || 15);
    let createdId: string | null = null;
    setTextOverlays((prev) => {
      const orig = prev.find((t) => t.id === id);
      if (!orig) return prev;
      const nextStart =
        orig.startSec + orig.durationSec + 0.2 <= tlDur
          ? orig.startSec + orig.durationSec
          : Math.max(0, orig.startSec);
      const dup = createTextOverlayItem({
        ...orig,
        startSec: nextStart,
        xPct: Math.min(90, orig.xPct + 4),
        yPct: Math.min(90, orig.yPct + 4),
        zIndex: prev.length + 1,
        maxTimelineSec: tlDur,
      });
      createdId = dup.id;
      return [...prev, dup];
    });
    if (createdId) {
      setSelectedTextOverlayId(createdId);
      setSelectedImageOverlayId(null);
      setSelectedAudioClip(null);
    }
  }, []);

  const handleSplitTextOverlay = useCallback((id: string, atSec: number) => {
    const tlDur = Math.max(1, simTimelineRef.current?.totalDurationSec || 15);
    let createdRightId: string | null = null;
    setTextOverlays((prev) => {
      const orig = prev.find((t) => t.id === id);
      if (!orig) return prev;
      const splitAt = Number(atSec.toFixed(3));
      if (
        splitAt <= orig.startSec + 0.2 ||
        splitAt >= orig.startSec + orig.durationSec - 0.2
      ) {
        return prev;
      }
      const leftDur = Number((splitAt - orig.startSec).toFixed(3));
      const rightDur = Number((orig.startSec + orig.durationSec - splitAt).toFixed(3));
      const leftItem = normalizeTextOverlayItem({ ...orig, durationSec: leftDur }, tlDur);
      const rightItem = createTextOverlayItem({
        ...orig,
        startSec: splitAt,
        durationSec: rightDur,
        maxTimelineSec: tlDur,
      });
      createdRightId = rightItem.id;
      return prev.flatMap((t) => (t.id === id ? [leftItem, rightItem] : [t]));
    });
    if (createdRightId) {
      setSelectedTextOverlayId(createdRightId);
      setSelectedImageOverlayId(null);
      setSelectedAudioClip(null);
    }
  }, []);

  const handleRemoveTextOverlay = useCallback((id: string) => {
    setTextOverlays((prev) => prev.filter((t) => t.id !== id));
    setSelectedTextOverlayId((sel) => (sel === id ? null : sel));
  }, []);

  const handleImportAudioForTrack = useCallback(
    (trackId?: string, startSec?: number, voiceEffectId?: VoiceEffectPresetId) => {
      extraAudioStoreOnlyRef.current = false;
      extraAudioTargetTrackIdRef.current = trackId || null;
      pendingAudioImportStartSecRef.current =
        typeof startSec === 'number' && Number.isFinite(startSec)
          ? Math.max(0, startSec)
          : null;
      pendingAudioImportVoiceEffectRef.current = voiceEffectId || 'original';
      setExtraAudioImportError(null);
      if (extraAudioFileInputRef.current) {
        extraAudioFileInputRef.current.value = '';
        extraAudioFileInputRef.current.click();
      }
    },
    []
  );

  const handleStoreAudioFromMediaPool = useCallback(() => {
    extraAudioStoreOnlyRef.current = true;
    extraAudioTargetTrackIdRef.current = null;
    pendingAudioImportStartSecRef.current = null;
    pendingAudioImportVoiceEffectRef.current = 'original';
    setExtraAudioImportError(null);
    if (extraAudioFileInputRef.current) {
      extraAudioFileInputRef.current.value = '';
      extraAudioFileInputRef.current.click();
    }
  }, []);

  const handleExtraTrackAudioFileSelected = useCallback(
    async (ev: React.ChangeEvent<HTMLInputElement>) => {
      const files: File[] = ev.target.files ? Array.from(ev.target.files) : [];
      const storeOnly = extraAudioStoreOnlyRef.current;
      const targetId = extraAudioTargetTrackIdRef.current;
      const requestedStart = pendingAudioImportStartSecRef.current;
      const requestedVoiceEffectId = pendingAudioImportVoiceEffectRef.current;
      extraAudioStoreOnlyRef.current = false;
      extraAudioTargetTrackIdRef.current = null;
      pendingAudioImportStartSecRef.current = null;
      pendingAudioImportVoiceEffectRef.current = 'original';
      if (files.length === 0) return;

      const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioContextCtor) {
        setExtraAudioImportError('Décodeur audio indisponible sur ce navigateur.');
        return;
      }

      const ctx =
        audioCtxRef.current && audioCtxRef.current.state !== 'closed'
          ? audioCtxRef.current
          : new AudioContextCtor();
      const shouldCloseTempCtx = ctx !== audioCtxRef.current;
      const initialStartSec =
        typeof requestedStart === 'number' && Number.isFinite(requestedStart)
          ? Math.max(0, requestedStart)
          : 0;
      const targetTrackExists =
        targetId && extraAudioTracksRef.current.some((t) => t.id === targetId);
      const explicitTargetTrackId = targetTrackExists ? targetId : null;
      let storedCount = 0;
      const failedNames: string[] = [];

      try {
        for (const file of files) {
          try {
            let decoded: AudioBuffer;
            let peaks: number[];
            let savedVoiceAudioId: string | undefined;
            const cleanName =
              file.name.replace(/\.[^/.]+$/, '').slice(0, 28) || 'Audio importé';

            if (storeOnly) {
              const savedItem = await importAndSaveVoiceAudioFile(file, ctx);
              setVoiceAudioLibrary((prev) => [
                savedItem,
                ...prev.filter((it) => it.id !== savedItem.id),
              ]);
              if (projectSelectionActive) {
                setProjectSelectedAudioIds((prev) =>
                  prev.includes(savedItem.id) ? prev : [savedItem.id, ...prev]
                );
              }
              storedCount += 1;
              await new Promise<void>((r) => setTimeout(r, 0));
              continue;
            }

            if (file.size <= 80 * 1024 * 1024) {
              try {
                const savedItem = await importAndSaveVoiceAudioFile(file, ctx);
                decoded = savedItem.buffer;
                peaks = savedItem.peaks;
                savedVoiceAudioId = savedItem.id;
                setVoiceAudioLibrary((prev) => [
                  savedItem,
                  ...prev.filter((it) => it.id !== savedItem.id),
                ]);
                if (projectSelectionActive) {
                  setProjectSelectedAudioIds((prev) =>
                    prev.includes(savedItem.id) ? prev : [savedItem.id, ...prev]
                  );
                }
              } catch {
                const arrayBuf = await file.arrayBuffer();
                decoded = await ctx.decodeAudioData(arrayBuf);
                peaks = extractWaveformPeaksFromAudioBuffer(decoded, 48);
              }
            } else {
              const arrayBuf = await file.arrayBuffer();
              decoded = await ctx.decodeAudioData(arrayBuf);
              peaks = extractWaveformPeaksFromAudioBuffer(decoded, 48);
            }

            const cloned = cloneAudioBufferChannels(decoded);
            // Preserve the imported audio file's exact natural duration — never clamp or glue
            const rawClip = createClipFromCustomAudio(
              cleanName,
              cloned.channels,
              cloned.sampleRate,
              peaks,
              initialStartSec,
              undefined,
              90,
              savedVoiceAudioId
            );
            const newClip =
              requestedVoiceEffectId && requestedVoiceEffectId !== 'original'
                ? { ...rawClip, voiceEffectId: requestedVoiceEffectId }
                : rawClip;

            const destId =
              explicitTargetTrackId && files.length === 1
                ? explicitTargetTrackId
                : `extra-audio-${Date.now().toString(36)}-${Math.random()
                    .toString(36)
                    .slice(2, 6)}`;
            setExtraAudioTracks((prev) => {
              if (prev.some((t) => t.id === destId)) {
                return prev.map((t) =>
                  t.id === destId
                    ? {
                        ...t,
                        muted: false,
                        clips: [...(t.clips || []), newClip],
                      }
                    : t
                );
              }
              const trackNum = prev.length + 1;
              return [
                ...prev,
                {
                  id: destId,
                  label: cleanName || `Piste ${trackNum}`,
                  presetId: 'custom',
                  volumePct: 100,
                  muted: false,
                  clips: [newClip],
                },
              ];
            });
            setTargetAudioTrackId(destId);
            setSelectedAudioClip({ trackId: destId, clipId: newClip.id });
            setSelectedImageOverlayId(null);
            setSelectedTextOverlayId(null);
            await new Promise<void>((r) => setTimeout(r, 0));
          } catch {
            failedNames.push(file.name);
          }
        }
      } finally {
        if (shouldCloseTempCtx) {
          ctx.close().catch(() => {});
        }
      }

      if (storeOnly) {
        if (storedCount > 0) {
          setMediaPoolImportNotice(
            storedCount > 1
              ? `${storedCount} audios stockés.`
              : `1 audio stocké.`
          );
          window.setTimeout(() => setMediaPoolImportNotice(null), 3500);
        } else if (failedNames.length > 0) {
          setMediaPoolImportNotice(`Impossible de stocker : ${failedNames.join(', ')}`);
          window.setTimeout(() => setMediaPoolImportNotice(null), 4000);
        }
      }

      if (failedNames.length > 0) {
        setExtraAudioImportError(
          `Impossible de lire : ${failedNames.join(', ')}. Essayez MP3, WAV, M4A, AAC, OGG ou MP4.`
        );
      } else {
        setExtraAudioImportError(null);
      }
    },
    [simTimeSec, projectSelectionActive]
  );

  // Stops ONLY inline preview simulation when closing/unmounting Studio;
  // background downloads intentionally keep running across site navigation.
  const stopAllMedia = useCallback(() => {
    stopSimulationPlayback();
    stopPreviewSfxSound();
    stopPreviewAmbientSound();
    stopPreviewVoiceEffectSnippet();
    stopNarrationPreviewAudio();
    setPreviewingNarrationId(null);
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch {}
      audioCtxRef.current = null;
      audioGainNodeRef.current = null;
    }
  }, [stopSimulationPlayback]);

  useEffect(() => {
    const gain = audioGainNodeRef.current;
    const ctx = audioCtxRef.current;
    if (!gain || !ctx || ctx.state === 'closed') return;
    const targetVal = audioMuted ? 0 : Math.max(0, Math.min(1, audioVolumePct / 100));
    try {
      gain.gain.setValueAtTime(targetVal, ctx.currentTime);
    } catch {
      gain.gain.value = targetVal;
    }
  }, [audioMuted, audioVolumePct]);

  const universalAudioScheduleKey = universalTracks
    .map((t) => {
      const parts = (t.elements || [])
        .filter((e) => e.kind === 'music' || e.kind === 'voice' || e.kind === 'sfx')
        .map(
          (e) =>
            `${e.id}:${e.kind}:${e.presetId || e.sfxId || e.label}:${e.startSec.toFixed(2)}-${e.durationSec.toFixed(2)}@${e.trimStartSec.toFixed(2)}:${e.loop ? 1 : 0}:${e.muted ? 1 : 0}:${e.volumePct}:fx${e.voiceEffectId || 'original'}`
        )
        .join(',');
      return `${t.id}:${t.muted ? 1 : 0}:${t.volumePct}[${parts}]`;
    })
    .join('|');

  const extraAudioScheduleKey = `${extraAudioTracks
    .map((t) => {
      const clipParts = (t.clips || [])
        .map(
          (c) =>
            `${c.id}:${c.kind}:${c.presetId || c.sfxId || c.label}:${c.startSec.toFixed(2)}-${c.durationSec.toFixed(2)}@${c.trimStartSec.toFixed(2)}:${c.loop ? 1 : 0}:fx${c.voiceEffectId || 'original'}:${c.voicePitchSemitones ?? ''}:segs${serializeVoiceEffectSegments(c.voiceEffectSegments || [])}`
        )
        .join(',');
      return `${t.id}:${t.presetId}:${t.customAudioName || ''}[${clipParts}]`;
    })
    .join('|')}||${universalAudioScheduleKey}`;

  const extraAudioSignature = useMemo(
    () => `${computeExtraAudioSignature(extraAudioTracks)}|u:${universalAudioScheduleKey}`,
    [extraAudioTracks, universalAudioScheduleKey]
  );

  useEffect(() => {
    if (simStatus !== 'playing') return;
    if (skipNextExtraAudioRescheduleRef.current) {
      skipNextExtraAudioRescheduleRef.current = false;
      return;
    }
    const ctx = audioCtxRef.current;
    const gain = audioGainNodeRef.current;
    const tl = simTimelineRef.current;
    if (!ctx || ctx.state === 'closed' || !gain || !tl) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    if (extraAudioControllerRef.current) {
      extraAudioControllerRef.current.stop();
      extraAudioControllerRef.current = null;
    }
    const mergedAudioTracks = [
      ...extraAudioTracksRef.current.map(serializeExtraAudioTrack),
      ...universalTracksToSerializedAudioTracks(
        universalTracksRef.current,
        voiceAudioLibraryRef.current
      ),
    ];
    if (mergedAudioTracks.length === 0) return;
    const elapsed = Math.max(
      0,
      playbackStartOffsetRef.current +
        Math.max(0, ctx.currentTime - playbackStartCtxTimeRef.current)
    );
    extraAudioControllerRef.current = scheduleExtraAudioTracks(
      ctx,
      mergedAudioTracks,
      gain,
      tl.totalDurationSec,
      elapsed
    );
  }, [extraAudioScheduleKey, simStatus, voiceAudioLibrary]);

  // Preload image & video elements referenced inside universal tracks
  const universalVisualUrlsKey = universalTracks
    .flatMap((t) =>
      (t.elements || [])
        .filter((e) => (e.kind === 'image' || e.kind === 'video') && Boolean(e.url))
        .map((e) => `${e.kind}:${e.url}`)
    )
    .join('|');

  useEffect(() => {
    const cache = universalMediaCacheRef.current;
    const isCrossOriginHttp = (rawUrl: string): boolean => {
      if (!rawUrl || rawUrl.startsWith('blob:') || rawUrl.startsWith('data:') || rawUrl.startsWith('/')) {
        return false;
      }
      try {
        const parsed = new URL(rawUrl, window.location.href);
        return parsed.origin !== window.location.origin;
      } catch {
        return false;
      }
    };
    const imgEntries = new Map<string, string>();
    const vidUrls = new Set<string>();
    for (const tr of universalTracksRef.current) {
      for (const el of tr.elements || []) {
        if (!el.url) continue;
        if (el.kind === 'image') imgEntries.set(el.url, el.label || '');
        else if (el.kind === 'video') vidUrls.add(el.url);
      }
    }
    const handleImageLoaded = () => {
      setUniversalMediaReadyTick((t) => t + 1);
      drawSimFrameAt(simTimeSecRef.current);
    };
    for (const [url, label] of imgEntries.entries()) {
      const existingImg = cache.images.get(url);
      if (existingImg) {
        if (existingImg.complete && existingImg.naturalWidth > 0) continue;
        // If previously failed, remove and retry
        if (existingImg.complete && existingImg.naturalWidth === 0) {
          cache.images.delete(url);
        } else {
          continue;
        }
      }
      const img = new Image();
      const useCors = isCrossOriginHttp(url);
      if (useCors) {
        img.crossOrigin = 'anonymous';
      }
      let retriedWithoutCors = !useCors;
      let triedPresetFallback = false;
      img.onload = handleImageLoaded;
      img.onerror = () => {
        if (!retriedWithoutCors) {
          retriedWithoutCors = true;
          img.removeAttribute('crossorigin');
          img.src = url;
          return;
        }
        if (!triedPresetFallback && label) {
          triedPresetFallback = true;
          const normLabel = label.trim().toLowerCase();
          const presetBg =
            MOBILE_VERTICAL_BACKGROUNDS.find(
              (b) => b.name.trim().toLowerCase() === normLabel
            ) ||
            STUDIO_4K_BACKGROUNDS.find(
              (b) => b.name.trim().toLowerCase() === normLabel
            );
          if (presetBg && presetBg.url && presetBg.url !== url) {
            img.src = presetBg.url;
            return;
          }
        }
        cache.images.delete(url);
      };
      img.src = url;
      cache.images.set(url, img);
    }
    for (const url of vidUrls) {
      if (cache.videos.has(url)) continue;
      const vid = document.createElement('video');
      const useCors = isCrossOriginHttp(url);
      if (useCors) {
        vid.crossOrigin = 'anonymous';
      }
      vid.playsInline = true;
      vid.preload = 'auto';
      let retriedWithoutCors = !useCors;
      vid.onloadeddata = () => {
        setUniversalMediaReadyTick((t) => t + 1);
        syncUniversalVideosAt(simTimeSecRef.current, simStatusRef.current === 'playing');
        drawSimFrameAt(simTimeSecRef.current);
      };
      vid.onerror = () => {
        if (!retriedWithoutCors) {
          retriedWithoutCors = true;
          vid.removeAttribute('crossorigin');
          vid.src = url;
          return;
        }
        cache.videos.delete(url);
      };
      vid.src = url;
      cache.videos.set(url, vid);
    }
  }, [universalVisualUrlsKey]);

  // Reset audio cache & simulation position when sequence/quiz or reciter changes
  useEffect(() => {
    stopSimulationPlayback();
    decodedBuffersRef.current = [];
    decodedSimKeyRef.current = '';
    hasExplicitPlaybackSeekRef.current = false;
    setMeasuredDurations([]);
    setQuizMeasuredSpeechDurations({});
    setVoiceQuranPeaks([]);
    setQuranTimelinePeaks([]);
    setSimStatus('idle');
    setSimTimeSec(0);
  }, [
    contentMode,
    voiceNoteConfig.audioSource,
    sequenceSignature,
    quizSignature,
    reciterId,
    durationMode,
    targetCustomVideoDurationSec,
    stopSimulationPlayback,
  ]);

  // Re-schedule live Note Audio playback immediately if user switches voice effect model while playing
  useEffect(() => {
    if (!isVoiceNoteMode || isVoiceNoteQuranSource) return;
    const targetVoice = effectiveActiveVoiceAudio || activeVoiceAudio;
    if (!targetVoice) return;
    if (decodedSimKeyRef.current && decodedSimKeyRef.current.startsWith('voice__')) {
      decodedBuffersRef.current = [];
      decodedSimKeyRef.current = '';
    }
    if (
      simStatus === 'playing' &&
      audioCtxRef.current &&
      audioCtxRef.current.state !== 'closed'
    ) {
      const ctx = audioCtxRef.current;
      const voiceDecoded: DecodedVerseBuffer[] =
        voiceNoteSlicedPlan && voiceNoteSlicedPlan.decodedItems.length > 0
          ? voiceNoteSlicedPlan.decodedItems
          : [
              {
                ayahNum: 1,
                buffer: targetVoice.buffer,
                trimStartSec: 0,
                effectiveDurationSec: targetVoice.durationSec,
              },
            ];
      const targetTl =
        voiceNoteSlicedPlan && voiceNoteSlicedPlan.timeline.totalDurationSec > 0
          ? voiceNoteSlicedPlan.timeline
          : voiceNoteTimeline;
      const elapsed = Math.max(
        0,
        playbackStartOffsetRef.current +
          Math.max(0, ctx.currentTime - playbackStartCtxTimeRef.current)
      );
      decodedBuffersRef.current = voiceDecoded;
      decodedSimKeyRef.current = currentSimKey;
      simTimelineRef.current = targetTl;
      beginInlineSimulationFromOffset(
        ctx,
        voiceDecoded,
        targetTl,
        Math.min(elapsed, Math.max(0, targetTl.totalDurationSec - 0.1))
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voiceNoteConfig.voiceEffectId, voiceNoteConfig.voicePitchSemitones, voiceNoteEffectSegmentsSig, modulatedVoiceState?.key]);

  // Clear Quran voice-note decoded buffer cache and intervals when Surah selection or reciter changes
  useEffect(() => {
    voiceQuranDecodedRef.current = [];
    voiceQuranDecodedKeyRef.current = '';
    setVoiceQuranRawDurationSec(0);
    setVoiceIntervalsByKey((prev) => {
      if (!prev.quran) return prev;
      const next = { ...prev };
      delete next.quran;
      return next;
    });
  }, [sequenceSignature, reciterId]);

  // Pre-decode real Quran waveform peaks when Note Audio uses Quran recitation
  useEffect(() => {
    if (!isOpen || !isVoiceNoteQuranSource || baseVideoSequence.length === 0) return;
    let active = true;
    const ctrl = new AbortController();
    const AudioContextCtor = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextCtor) return;

    let tempCtx: AudioContext | null = null;
    const ctx =
      audioCtxRef.current && audioCtxRef.current.state !== 'closed'
        ? audioCtxRef.current
        : ((tempCtx = new AudioContextCtor()), tempCtx);

    setIsDecodingVoiceQuranPeaks(true);
    decodeVerseAudioSequence(
      ctx,
      primarySelection.surahNumber,
      baseVideoSequence,
      reciterId,
      () => {},
      ctrl.signal
    )
      .then((decodedBase) => {
        if (!active || ctrl.signal.aborted) return;
        voiceQuranDecodedRef.current = decodedBase;
        voiceQuranDecodedKeyRef.current = `${sequenceSignature}__${reciterId}`;
        const rawTotal = decodedBase.reduce(
          (sum, d) => sum + (d.effectiveDurationSec > 0 ? d.effectiveDurationSec : 0),
          0
        );
        setVoiceQuranRawDurationSec(rawTotal);
        const baseDurs = decodedBase.map((d) =>
          d.effectiveDurationSec > 0 ? d.effectiveDurationSec : undefined
        );
        setMeasuredDurations(baseDurs);
        const exactTl = buildContinuousTimeline(baseVideoSequence, baseDurs, paceMultiplier);
        const peaks = extractWaveformPeaksFromVerseBuffers(decodedBase, exactTl, 160);
        setVoiceQuranPeaks(peaks);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsDecodingVoiceQuranPeaks(false);
        if (tempCtx) tempCtx.close().catch(() => {});
      });

    return () => {
      active = false;
      ctrl.abort();
      if (tempCtx) tempCtx.close().catch(() => {});
    };
  }, [
    isOpen,
    isVoiceNoteQuranSource,
    primarySelection.surahNumber,
    baseVideoSequence,
    sequenceSignature,
    reciterId,
    paceMultiplier,
  ]);

  const imageOverlaySignature = useMemo(
    () => computeImageOverlaySignature(imageOverlays),
    [imageOverlays]
  );

  const textOverlaySignature = useMemo(
    () => computeTextOverlaySignature(textOverlays),
    [textOverlays]
  );

  // Invalidate any previously built download whenever any video setting changes
  const configSignature = useMemo(
    () =>
      [
        currentSimKey,
        contentMode,
        voiceNoteSignature,
        videoFormatId,
        videoQualityId,
        bgId,
        bgSlideshowEnabled ? 'ss1' : 'ss0',
        bgSlideshowIds.join(','),
        bgSlideshowTimingMode,
        bgSlideshowIntervalSec,
        bgSlideshowTransitionMode,
        bgSlideshowTransitionDurationSec,
        quizBgId,
        textColorOverride,
        bgVeilOpacity,
        bgBlackBackdrop ? '1' : '0',
        textShadowBoost ? '1' : '0',
        arabicTextColor || '',
        phoneticsTextColor || '',
        frenchTextColor || '',
        textOutlineGlowEnabled ? '1' : '0',
        textOutlineColor || '',
        textOutlineWidth,
        textGlowIntensity,
        bgBrightness,
        bgSharpness,
        bgContrast,
        serializeColorGradingSignature(colorGrading),
        bgImageMotion ? '1' : '0',
        bgMotionStyle,
        showArabic,
        useTajweed,
        showPhonetics,
        showFrench,
        showSurahHeader,
        textScale,
        flowMode,
        paceMultiplier,
        customLogoUrl || '',
        customOverlayText,
        customOverlayMode,
        customOverlayPosition,
        customOverlayDiscretion,
        subtitleSignature,
        extraAudioSignature,
        imageOverlaySignature,
        textOverlaySignature,
        serializeCanvasElementsConfig(canvasElements),
      ].join('|'),
    [
      currentSimKey,
      contentMode,
      voiceNoteSignature,
      videoFormatId,
      videoQualityId,
      bgId,
      bgSlideshowEnabled,
      bgSlideshowIds,
      bgSlideshowTimingMode,
      bgSlideshowIntervalSec,
      bgSlideshowTransitionMode,
      bgSlideshowTransitionDurationSec,
      quizBgId,
      textColorOverride,
      bgVeilOpacity,
      bgBlackBackdrop,
      textShadowBoost,
      arabicTextColor,
      phoneticsTextColor,
      frenchTextColor,
      textOutlineGlowEnabled,
      textOutlineColor,
      textOutlineWidth,
      textGlowIntensity,
      bgBrightness,
      bgSharpness,
      bgContrast,
      colorGrading,
      bgImageMotion,
      bgMotionStyle,
      showArabic,
      useTajweed,
      showPhonetics,
      showFrench,
      showSurahHeader,
      textScale,
      flowMode,
      paceMultiplier,
      customLogoUrl,
      customOverlayText,
      customOverlayMode,
      customOverlayPosition,
      customOverlayDiscretion,
      subtitleSignature,
      extraAudioSignature,
      imageOverlaySignature,
      textOverlaySignature,
      canvasElements,
    ]
  );

  // Invalidate any previously built download whenever any video setting changes
  useEffect(() => {
    if (prevConfigSignatureRef.current !== configSignature) {
      invalidateReadyBackgroundExportIfMatches(configSignature);
    }
    prevConfigSignatureRef.current = configSignature;
  }, [configSignature]);

  // Cleanup preview simulation on unmount / close (background export stays alive!)
  useEffect(() => {
    return () => {
      stopAllMedia();
      for (const item of customMediaRef.current) {
        try {
          URL.revokeObjectURL(item.url);
          if (item.thumbUrl) URL.revokeObjectURL(item.thumbUrl);
        } catch {}
      }
      for (const blobUrl of createdOverlayBlobUrlsRef.current) {
        try {
          URL.revokeObjectURL(blobUrl);
        } catch {}
      }
      createdOverlayBlobUrlsRef.current = [];
    };
  }, [stopAllMedia]);

  useEffect(() => {
    if (!isOpen) {
      stopAllMedia();
      setSimStatus('idle');
    }
  }, [isOpen, stopAllMedia]);

  const handleImportDeviceMedia = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    setIsSavingMedia(true);
    try {
      const added: CustomBackgroundMedia[] = [];
      for (let i = 0; i < fileList.length; i++) {
        const file = fileList[i];
        const saved = await saveStudioMediaFile(file, i);
        if (saved) added.push(saved);
      }

      if (added.length > 0) {
        setCustomMedia((prev) => [...added, ...prev]);
        if (projectSelectionActive) {
          setProjectSelectedMediaIds((prev) =>
            Array.from(new Set([...added.map((m) => m.id), ...prev]))
          );
        }
        setMediaPoolImportNotice(
          added.length > 1
            ? `${added.length} médias stockés.`
            : `1 média stocké.`
        );
        window.setTimeout(() => setMediaPoolImportNotice(null), 3500);
      }
    } finally {
      setIsSavingMedia(false);
      e.target.value = '';
    }
  };

  const handleUseImportedMediaForBackdrop = useCallback(() => {
    const images = visibleCustomMedia.filter((m) => m.kind === 'image');
    if (images.length >= 2) {
      setBgSlideshowEnabled(true);
      setBgSlideshowIds(images.map((m) => m.id));
      setBgId(images[0].id);
    } else if (visibleCustomMedia.length > 0) {
      setBgSlideshowEnabled(false);
      setBgId(visibleCustomMedia[0].id);
      if (visibleCustomMedia[0].kind === 'video') {
        setDurationMode('match_video');
      }
    }
    setBgFilter('custom');
    setVoiceNoteConfig((prev) =>
      prev.backdropMode === 'media' ? prev : { ...prev, backdropMode: 'media' }
    );
    if (isQuizMode) {
      setQuizUseCustomBackdrop(true);
    }
  }, [visibleCustomMedia, isQuizMode]);

  const handleRemoveCustomMedia = (id: string) => {
    setCustomMedia((prev) => {
      const target = prev.find((m) => m.id === id);
      if (target) {
        URL.revokeObjectURL(target.url);
        if (target.thumbUrl) URL.revokeObjectURL(target.thumbUrl);
      }
      return prev.filter((m) => m.id !== id);
    });
    setBgSlideshowIds((prev) => prev.filter((item) => item !== id));
    deleteStudioMediaItem(id).catch(() => {});
    if (bgId === id) setBgId('');
  };

  const handleImportCustomLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsSavingLogo(true);
    try {
      const result = await optimizeStudioLogoFile(file);
      if (result) {
        setCustomLogoUrl(result.dataUrl);
        setCustomLogoName(result.name);
      }
    } finally {
      setIsSavingLogo(false);
      e.target.value = '';
    }
  };

  const handleRemoveCustomLogo = () => {
    setCustomLogoUrl(null);
    setCustomLogoName(null);
  };

  const handleImportVoiceAudioFile = useCallback(async (file: File) => {
    if (!isSupportedVoiceAudioFile(file.name, file.type)) {
      setVoiceAudioImportError('Format non reconnu. Utilisez MP3, M4A, WAV, AAC, OGG ou MP4.');
      return;
    }
    setIsImportingVoiceAudio(true);
    setVoiceAudioImportError(null);
    stopSimulationPlayback();
    setSimStatus('idle');
    setSimTimeSec(0);
    hasExplicitPlaybackSeekRef.current = false;
    try {
      const imported = await importAndSaveVoiceAudioFile(file, audioCtxRef.current);
      setVoiceAudioLibrary((prev) => [imported, ...prev.filter((it) => it.id !== imported.id)]);
      if (projectSelectionActive) {
        setProjectSelectedAudioIds((prev) =>
          prev.includes(imported.id) ? prev : [imported.id, ...prev]
        );
      }
      setActiveVoiceAudioId(imported.id);

      const isVideoContainer =
        file.type.startsWith('video/') || /\.(mp4|mov|webm|m4v|mkv)$/i.test(file.name);
      if (isVideoContainer) {
        saveStudioMediaFile(file, 0)
          .then((savedMedia) => {
            if (!savedMedia || savedMedia.kind !== 'video') return;
            setCustomMedia((prev) => [savedMedia, ...prev]);
            setBgSlideshowEnabled(false);
            setBgId(savedMedia.id);
            setBgFilter('custom');
            setDurationMode('match_video');
            setVoiceNoteConfig((prev) =>
              prev.backdropMode === 'media' ? prev : { ...prev, backdropMode: 'media' }
            );
          })
          .catch(() => {});
      }
    } catch (err: any) {
      setVoiceAudioImportError(
        err?.message || 'Impossible de décoder la piste sonore de ce fichier sur cet appareil.'
      );
    } finally {
      setIsImportingVoiceAudio(false);
    }
  }, [stopSimulationPlayback, projectSelectionActive]);

  const handleRemoveVoiceAudioId = useCallback(
    (id: string) => {
      deletedVoiceAudioIdsRef.current.add(id);
      stopSimulationPlayback();
      setSimStatus('idle');
      setSimTimeSec(0);
      setVoiceAudioLibrary((prev) => {
        const next = prev.filter((it) => it.id !== id);
        setActiveVoiceAudioId((curId) => (curId === id ? null : curId));
        return next;
      });
      setModulatedVoiceState((prev) =>
        prev && prev.audio.id === id ? null : prev
      );
      setVoiceIntervalsByKey((prev) => {
        if (!prev[id]) return prev;
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
      void deleteSavedVoiceAudio(id).catch(() => {});
    },
    [stopSimulationPlayback]
  );

  const handleChangeVoiceIntervals = useCallback(
    (nextIntervals: VoiceAudioInterval[]) => {
      stopSimulationPlayback();
      setSimStatus('idle');
      setSimTimeSec(0);
      hasExplicitPlaybackSeekRef.current = false;
      if (
        decodedSimKeyRef.current &&
        decodedSimKeyRef.current.startsWith('voice')
      ) {
        decodedBuffersRef.current = [];
        decodedSimKeyRef.current = '';
      }
      setVoiceIntervalsByKey((prev) => {
        if (nextIntervals.length === 0) {
          if (!prev[activeVoiceIntervalKey]) return prev;
          const copy = { ...prev };
          delete copy[activeVoiceIntervalKey];
          return copy;
        }
        return {
          ...prev,
          [activeVoiceIntervalKey]: nextIntervals,
        };
      });
    },
    [activeVoiceIntervalKey, stopSimulationPlayback]
  );

  // =========================================================================
  // INLINE SIMULATION ENGINE (plays directly inside StudioLiveMonitor)
  // =========================================================================
  const drawSimFrameAt = useCallback(
    (atSec: number) => {
      const canvas = simCanvasRef.current;
      const layout = simLayoutRef.current;
      const opts = simRenderOptsRef.current;
      const currentTl = simTimelineRef.current;
      if (!canvas || !opts || !currentTl) return;
      if (canvas.width !== opts.width || canvas.height !== opts.height) {
        canvas.width = opts.width;
        canvas.height = opts.height;
      }
      const ctx2d = canvas.getContext('2d');
      if (!ctx2d) return;
      const frameOpts: VideoCanvasRenderOptions = {
        ...opts,
        bgImage: simMediaRef.current.bgImage,
        bgSlideshowImages:
          isSlideshowActive && simMediaRef.current.bgSlideshowImages.length > 0
            ? simMediaRef.current.bgSlideshowImages
            : undefined,
        bgSlideshowTimingMode,
        bgSlideshowIntervalSec,
        bgSlideshowTransitionMode,
        bgSlideshowTransitionDurationSec,
        bgSlideshowTimeline: currentTl,
        bgImageMotion,
        bgMotionStyle,
        bgVideo: simMediaRef.current.bgVideo,
      };
      const v1Track = universalTracksRef.current.find((t) => t.id === BUILTIN_TRACK_V1_ID);
      const baseDur = rawBaseDurationRef.current;
      const v1Meta = v1Track
        ? reflowBuiltinContinuityElements(v1Track.elements || [], baseDur)
        : null;
      const v1BeforeSec = v1Meta?.beforeTotalSec || 0;
      const hasNoBaseContent = baseDur <= 0.05;
      const inV1ContinuityOutsideBase =
        hasNoBaseContent ||
        (Boolean(v1Meta) && (atSec < v1BeforeSec || atSec >= v1BeforeSec + baseDur));
      const baseFrameAtSec = hasNoBaseContent
        ? 0
        : Math.max(0, Math.min(baseDur, atSec - v1BeforeSec));

      if (inV1ContinuityOutsideBase) {
        ctx2d.fillStyle = hasNoBaseContent ? '#000000' : '#000000';
        ctx2d.fillRect(0, 0, frameOpts.width, frameOpts.height);
      } else if (isVoiceNoteModeRef.current) {
        renderVoiceNoteCanvasFrame(
          ctx2d,
          voiceNoteRenderConfigRef.current,
          currentTl,
          baseFrameAtSec,
          frameOpts
        );
      } else if (isQuizModeRef.current) {
        renderQuizCanvasFrame(
          ctx2d,
          quizRenderConfigRef.current,
          currentTl,
          baseFrameAtSec,
          frameOpts
        );
      } else if (layout) {
        renderVideoCanvasFrame(ctx2d, layout, currentTl, baseFrameAtSec, frameOpts);
      }
      if (universalTracksRef.current.length > 0) {
        renderUniversalTracksVisualsOnCanvas(
          ctx2d,
          universalTracksRef.current,
          universalMediaCacheRef.current,
          atSec,
          frameOpts.width,
          frameOpts.height
        );
      }
      if (imageOverlaysRef.current.length > 0) {
        renderImageOverlaysOnCanvas(
          ctx2d,
          imageOverlaysRef.current,
          overlayImagesMapRef.current,
          atSec,
          frameOpts.width,
          frameOpts.height
        );
      }
      if (textOverlaysRef.current.length > 0) {
        renderTextOverlaysOnCanvas(
          ctx2d,
          textOverlaysRef.current,
          atSec,
          frameOpts.width,
          frameOpts.height
        );
      }
    },
    [
      isSlideshowActive,
      bgSlideshowTimingMode,
      bgSlideshowIntervalSec,
      bgSlideshowTransitionMode,
      bgSlideshowTransitionDurationSec,
      bgImageMotion,
      bgMotionStyle,
    ]
  );

  // Immediately repaint preview when universal tracks, clip positions, loaded media, or transitions change
  useEffect(() => {
    if (!isOpen) return;
    if (simStatus === 'playing') return;
    drawSimFrameAt(simTimeSec);
  }, [isOpen, universalTracks, universalMediaReadyTick, simTimeSec, simStatus, drawSimFrameAt]);

  const beginInlineSimulationFromOffset = useCallback(
    (
      ctx: AudioContext,
      decoded: DecodedVerseBuffer[],
      exactTimeline: ReturnType<typeof buildContinuousTimeline>,
      offsetSec: number
    ) => {
      if (playbackHandleRef.current) {
        playbackHandleRef.current.stop();
        playbackHandleRef.current = null;
      }
      if (extraAudioControllerRef.current) {
        extraAudioControllerRef.current.stop();
        extraAudioControllerRef.current = null;
      }
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }

      simTimelineRef.current = exactTimeline;

      if (simMediaRef.current.bgVideo) {
        try {
          const dur = simMediaRef.current.bgVideo.duration;
          if (Number.isFinite(dur) && dur > 0) {
            simMediaRef.current.bgVideo.currentTime = offsetSec % dur;
          }
          simMediaRef.current.bgVideo.play().catch(() => {});
        } catch {}
      }

      const segStarts = exactTimeline.segments.map((s) => s.startSec);
      const segDurs = exactTimeline.segments.map((s) => s.durationSec);

      if (!audioGainNodeRef.current || audioGainNodeRef.current.context !== ctx) {
        const gain = ctx.createGain();
        gain.connect(ctx.destination);
        audioGainNodeRef.current = gain;
      }
      const gainTarget = audioGainNodeRef.current;
      const gainLevel = audioMutedRef.current
        ? 0
        : Math.max(0, Math.min(1, audioVolumePctRef.current / 100));
      try {
        gainTarget.gain.setValueAtTime(gainLevel, ctx.currentTime);
      } catch {
        gainTarget.gain.value = gainLevel;
      }

      const handle = scheduleContinuousAudioSequence(
        ctx,
        decoded,
        segStarts,
        segDurs,
        offsetSec,
        [gainTarget],
        paceMultiplier
      );
      playbackHandleRef.current = handle;

      const mergedPlaybackAudio = [
        ...extraAudioTracksRef.current.map(serializeExtraAudioTrack),
        ...universalTracksToSerializedAudioTracks(
          universalTracksRef.current,
          voiceAudioLibraryRef.current
        ),
      ];
      if (mergedPlaybackAudio.length > 0) {
        extraAudioControllerRef.current = scheduleExtraAudioTracks(
          ctx,
          mergedPlaybackAudio,
          gainTarget,
          exactTimeline.totalDurationSec,
          offsetSec
        );
      }
      // Prevent the simStatus -> 'playing' effect from immediately tearing down and re-allocating the audio buffers we just scheduled
      if (simStatusRef.current !== 'playing') {
        skipNextExtraAudioRescheduleRef.current = true;
      }
      syncUniversalVideosAt(offsetSec, true);

      playbackStartCtxTimeRef.current = ctx.currentTime;
      playbackStartOffsetRef.current = offsetSec;
      const wallStartMs = performance.now();
      let lastCanvasDrawMs = wallStartMs;
      let lastUiSyncMs = wallStartMs;
      let lastUiWholeSec = Math.floor(offsetSec);
      setSimStatus('playing');
      setSimTimeSec(offsetSec);
      drawSimFrameAt(offsetSec);

      const tick = (nowMs: number) => {
        if (!audioCtxRef.current) return;
        const audioDelta =
          audioCtxRef.current.currentTime - playbackStartCtxTimeRef.current;
        const wallDelta = (nowMs - wallStartMs) / 1000;
        const delta = audioDelta > 0.02 ? audioDelta : wallDelta;
        const elapsed = playbackStartOffsetRef.current + delta;
        if (elapsed >= exactTimeline.totalDurationSec) {
          hasExplicitPlaybackSeekRef.current = false;
          setSimTimeSec(exactTimeline.totalDurationSec);
          drawSimFrameAt(exactTimeline.totalDurationSec);
          if (simMediaRef.current.bgVideo) {
            try {
              simMediaRef.current.bgVideo.pause();
            } catch {}
          }
          setSimStatus('ended');
          playbackHandleRef.current?.stop();
          playbackHandleRef.current = null;
          extraAudioControllerRef.current?.stop();
          extraAudioControllerRef.current = null;
          return;
        }
        if (nowMs - lastCanvasDrawMs >= 15) {
          lastCanvasDrawMs = nowMs;
          syncUniversalVideosAt(elapsed, true);
          drawSimFrameAt(elapsed);
        }
        const wholeSec = Math.floor(elapsed);
        if (nowMs - lastUiSyncMs >= 110 || wholeSec !== lastUiWholeSec) {
          lastUiSyncMs = nowMs;
          lastUiWholeSec = wholeSec;
          setSimTimeSec(elapsed);
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    },
    [paceMultiplier, drawSimFrameAt]
  );

  const handleToggleSimulationPlay = async () => {
    const hasBaseSource = isVoiceNoteMode
      ? isVoiceNoteQuranSource
        ? baseVideoSequence.length > 0
        : Boolean(activeVoiceAudio)
      : isQuizMode
      ? quizQuestions.length > 0
      : baseVideoSequence.length > 0;
    const hasTimelineMedia =
      universalTracksRef.current.some((t) => (t.elements || []).length > 0) ||
      extraAudioTracksRef.current.some((t) => (t.clips || []).length > 0);
    if ((!hasBaseSource && !hasTimelineMedia) || downloadStatus === 'preparing') {
      return;
    }

    if (simStatus === 'playing') {
      stopSimulationPlayback();
      hasExplicitPlaybackSeekRef.current = true;
      setSimStatus('paused');
      return;
    }

    if (simStatus === 'loading') {
      stopSimulationPlayback();
      setSimStatus('idle');
      return;
    }

    const AudioContextCtor = window.AudioContext || (window as any).webkitAudioContext;
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new AudioContextCtor();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }

    let startOffset = resolveSimulationStartOffset({
      simStatus,
      simTimeSec,
      hasExplicitSeek: hasExplicitPlaybackSeekRef.current,
    });
    const fullDur = Math.max(0.1, activeTimeline.totalDurationSec || 0);
    if (startOffset >= fullDur - 0.05) {
      startOffset = 0;
    }
    if (startOffset === 0 && simTimeSec !== 0) {
      setSimTimeSec(0);
      drawSimFrameAt(0);
    }

    // Direct multi-track timeline playback when no base Surah / Quiz / single Voice Note source is set
    if (!hasBaseSource && hasTimelineMedia) {
      decodedBuffersRef.current = [];
      decodedSimKeyRef.current = currentSimKey;
      simTimelineRef.current = activeTimeline;
      beginInlineSimulationFromOffset(ctx, [], activeTimeline, startOffset);
      return;
    }

    if (isVoiceNoteMode && !isVoiceNoteQuranSource && activeVoiceAudio) {
      const targetVoice = effectiveActiveVoiceAudio || activeVoiceAudio;
      const voiceDecoded: DecodedVerseBuffer[] =
        voiceNoteSlicedPlan && voiceNoteSlicedPlan.decodedItems.length > 0
          ? voiceNoteSlicedPlan.decodedItems
          : [
              {
                ayahNum: 1,
                buffer: targetVoice.buffer,
                trimStartSec: 0,
                effectiveDurationSec: targetVoice.durationSec,
              },
            ];
      const baseTl =
        voiceNoteSlicedPlan && voiceNoteSlicedPlan.timeline.totalDurationSec > 0
          ? voiceNoteSlicedPlan.timeline
          : voiceNoteTimeline;
      const targetTl =
        activeTimeline.totalDurationSec > baseTl.totalDurationSec
          ? { ...baseTl, totalDurationSec: activeTimeline.totalDurationSec }
          : baseTl;
      decodedBuffersRef.current = voiceDecoded;
      decodedSimKeyRef.current = currentSimKey;
      simTimelineRef.current = targetTl;
      beginInlineSimulationFromOffset(
        ctx,
        voiceDecoded,
        targetTl,
        Math.min(startOffset, Math.max(0, targetTl.totalDurationSec - 0.1))
      );
      return;
    }

    if (
      isVoiceNoteQuranSource &&
      voiceNoteSlicedPlan &&
      voiceNoteSlicedPlan.decodedItems.length > 0 &&
      voiceQuranDecodedKeyRef.current === `${sequenceSignature}__${reciterId}`
    ) {
      decodedBuffersRef.current = voiceNoteSlicedPlan.decodedItems;
      decodedSimKeyRef.current = currentSimKey;
      simTimelineRef.current = voiceNoteSlicedPlan.timeline;
      beginInlineSimulationFromOffset(
        ctx,
        voiceNoteSlicedPlan.decodedItems,
        voiceNoteSlicedPlan.timeline,
        Math.min(startOffset, Math.max(0, voiceNoteSlicedPlan.timeline.totalDurationSec - 0.1))
      );
      return;
    }

    if (decodedSimKeyRef.current === currentSimKey && decodedBuffersRef.current.length > 0) {
      beginInlineSimulationFromOffset(
        ctx,
        decodedBuffersRef.current,
        activeTimeline,
        startOffset
      );
      return;
    }

    stopSimulationPlayback();
    setSimStatus('loading');
    const abortCtrl = new AbortController();
    simAbortRef.current = abortCtrl;

    try {
      if (isQuizMode) {
        stopNarrationPreviewAudio();
        const plan = await prepareNarratedQuizAudioAndTimeline({
          audioCtx: ctx,
          questions: quizQuestions,
          narrator: quizNarrator,
          thinkSec: quizThinkSec,
          revealSec: quizRevealSec,
          paceMultiplier,
          soundEnabled: quizSoundEnabled,
          synthesizeQuestionBed: synthesizeQuizQuestionAudioBuffer,
          signal: abortCtrl.signal,
        });

        if (abortCtrl.signal.aborted) return;

        const measuredMap: Record<string, number> = {};
        for (const step of plan.steps) {
          if (step.kind === 'narration') {
            measuredMap[`block:${step.block.id}`] = Math.max(0.2, step.durationSec - 0.55);
          } else {
            measuredMap[`q:${step.question.id}`] = Math.max(0, step.thinkSec - 0.65);
            measuredMap[`a:${step.question.id}`] = Math.max(0, step.revealSec - 0.5);
          }
        }
        setQuizMeasuredSpeechDurations(measuredMap);

        decodedBuffersRef.current = plan.decodedBuffers;
        decodedSimKeyRef.current = currentSimKey;
        simTimelineRef.current = plan.timeline;
        quizRenderConfigRef.current = {
          ...quizRenderConfigRef.current,
          steps: plan.steps,
        };

        if (document.fonts?.ready) {
          await document.fonts.ready.catch(() => {});
        }
        if (abortCtrl.signal.aborted) return;

        beginInlineSimulationFromOffset(
          ctx,
          plan.decodedBuffers,
          plan.timeline,
          Math.min(startOffset, Math.max(0, plan.timeline.totalDurationSec - 0.1))
        );
        return;
      }

      const decodedBase = await decodeVerseAudioSequence(
        ctx,
        primarySelection.surahNumber,
        baseVideoSequence,
        reciterId,
        () => {},
        abortCtrl.signal
      );

      if (abortCtrl.signal.aborted) return;

      const baseDurations = decodedBase.map((d) =>
        d.effectiveDurationSec > 0 ? d.effectiveDurationSec : undefined
      );
      setMeasuredDurations(baseDurations);

      const detectedBgDurationSec =
        targetCustomVideoDurationSec > 0
          ? targetCustomVideoDurationSec
          : durationMode === 'match_video' &&
            simMediaRef.current.bgVideo &&
            Number.isFinite(simMediaRef.current.bgVideo.duration) &&
            simMediaRef.current.bgVideo.duration > 0
          ? simMediaRef.current.bgVideo.duration
          : 0;

      const expanded =
        isVoiceNoteQuranSource || detectedBgDurationSec <= 0
          ? {
              sequence: baseVideoSequence,
              decodedItems: decodedBase,
              measuredDurationsSec: baseDurations,
            }
          : extendSequenceToTargetDuration(
              baseVideoSequence,
              decodedBase,
              baseDurations,
              detectedBgDurationSec,
              paceMultiplier
            );

      let playDecoded = expanded.decodedItems;
      let exactTimeline = buildContinuousTimeline(
        expanded.sequence,
        expanded.measuredDurationsSec,
        paceMultiplier
      );

      if (isVoiceNoteQuranSource) {
        voiceQuranDecodedRef.current = decodedBase;
        voiceQuranDecodedKeyRef.current = `${sequenceSignature}__${reciterId}`;
        const rawTotal = decodedBase.reduce(
          (sum, d) => sum + (d.effectiveDurationSec > 0 ? d.effectiveDurationSec : 0),
          0
        );
        setVoiceQuranRawDurationSec(rawTotal);
        if (activeVoiceIntervals.length > 0) {
          const sliced = sliceDecodedSequenceByTimeIntervals(
            decodedBase,
            baseVideoSequence,
            activeVoiceIntervals,
            paceMultiplier
          );
          if (sliced.decodedItems.length > 0 && sliced.timeline.totalDurationSec > 0) {
            playDecoded = sliced.decodedItems;
            exactTimeline = sliced.timeline;
          }
        }
        setVoiceQuranPeaks(
          extractWaveformPeaksFromVerseBuffers(decodedBase, buildContinuousTimeline(baseVideoSequence, baseDurations, paceMultiplier), 160)
        );
      }

      decodedBuffersRef.current = playDecoded;
      decodedSimKeyRef.current = currentSimKey;
      simTimelineRef.current = exactTimeline;
      try {
        setQuranTimelinePeaks(
          extractWaveformPeaksFromVerseBuffers(playDecoded, exactTimeline, 140)
        );
      } catch {}

      if (document.fonts?.ready) {
        await document.fonts.ready.catch(() => {});
      }
      if (abortCtrl.signal.aborted) return;

      beginInlineSimulationFromOffset(
        ctx,
        playDecoded,
        exactTimeline,
        Math.min(startOffset, Math.max(0, exactTimeline.totalDurationSec - 0.1))
      );
    } catch {
      if (!abortCtrl.signal.aborted) {
        setSimStatus('idle');
      }
    }
  };

  const handleSeekSimulation = (
    targetSec: number,
    options?: { explicit?: boolean }
  ) => {
    const isExplicit = options?.explicit !== false;
    hasExplicitPlaybackSeekRef.current = isExplicit;
    const currentTl = simTimelineRef.current || activeTimeline;
    const clamped = Math.max(0, Math.min(currentTl.totalDurationSec, targetSec));
    setSimTimeSec(clamped);
    if (simMediaRef.current.bgVideo) {
      try {
        const dur = simMediaRef.current.bgVideo.duration;
        if (Number.isFinite(dur) && dur > 0) {
          simMediaRef.current.bgVideo.currentTime = clamped % dur;
        }
      } catch {}
    }
    syncUniversalVideosAt(clamped, simStatus === 'playing');
    drawSimFrameAt(clamped);
    if (
      simStatus === 'playing' &&
      audioCtxRef.current &&
      decodedSimKeyRef.current === currentSimKey
    ) {
      beginInlineSimulationFromOffset(
        audioCtxRef.current,
        decodedBuffersRef.current,
        currentTl,
        clamped
      );
    } else if (simStatus === 'ended') {
      setSimStatus(isExplicit ? 'paused' : 'idle');
    } else if (!isExplicit && simStatus === 'paused') {
      setSimStatus('idle');
    }
  };

  const handleJumpToSegmentIndex = (
    nextIndex: number,
    options?: { explicit?: boolean }
  ) => {
    if (!Number.isFinite(nextIndex)) return;
    const currentTl = simTimelineRef.current || activeTimeline;
    if (currentTl.segments.length === 0) return;
    const clampedIdx = Math.max(0, Math.min(currentTl.segments.length - 1, nextIndex));
    const seg = currentTl.segments[clampedIdx];
    if (seg) {
      handleSeekSimulation(
        isQuizMode
          ? seg.startSec + 0.05
          : seg.startSec + Math.min(0.6, seg.durationSec * 0.2),
        options
      );
    }
  };

  const handleJumpToQuizQuestion = (questionIndex: number) => {
    if (simStatus === 'playing') return;
    const stepIdx = quizOrderedSteps.findIndex(
      (s) => s.kind === 'question' && s.questionIndex === questionIndex
    );
    if (stepIdx >= 0) {
      handleJumpToSegmentIndex(stepIdx, { explicit: false });
    }
  };

  const handleJumpToQuizStepId = (stepId: string) => {
    if (simStatus === 'playing') return;
    const stepIdx = quizOrderedSteps.findIndex((s) => s.id === stepId);
    if (stepIdx >= 0) {
      handleJumpToSegmentIndex(stepIdx, { explicit: false });
    }
  };

  const handlePreviewQuizNarration = async (
    text: string,
    voiceId: QuizNarratorVoiceId,
    blockId?: string
  ) => {
    const targetKey = blockId || '__voice_test__';
    setPreviewingNarrationId(targetKey);
    setVoicePreviewError(null);
    try {
      const ok = await previewSingleNarrationAudio(text, voiceId);
      if (!ok) {
        const err = getLastQuizTtsError();
        if (err) {
          setVoicePreviewError(err);
        }
      }
    } finally {
      setTimeout(() => {
        setPreviewingNarrationId((prev) => (prev === targetKey ? null : prev));
      }, 1500);
    }
  };

  // =========================================================================
  // BACKGROUND-RESILIENT MP4 DOWNLOAD (CONTINUES ACROSS SITE & MOBILE TASKS)
  // =========================================================================
  const handleCancelDownload = () => {
    cancelBackgroundVideoExport();
  };

  const startDirectDownload = async () => {
    if (
      (isVoiceNoteMode
        ? isVoiceNoteQuranSource
          ? baseVideoSequence.length === 0
          : !activeVoiceAudio
        : isQuizMode
        ? quizQuestions.length === 0
        : baseVideoSequence.length === 0) ||
      downloadStatus === 'preparing'
    ) {
      return;
    }

    const effectiveCustomLogo = planRules.allowCustomLogo ? customLogoUrl : null;
    const access = evaluateVideoCreationAccess({
      email: userEmail,
      planId: planRules.id,
      videosUsedThisMonth: effectiveVideosUsed,
      verseCount:
        isVoiceNoteMode && !isVoiceNoteQuranSource
          ? 1
          : isQuizMode
          ? quizQuestions.length
          : totalSelectedVerses,
      qualityId: videoQualityId as any,
      hasCustomLogo: Boolean(effectiveCustomLogo),
    });

    if (!access.allowed) {
      setPlanRestrictionNotice(access.message || 'Accès limité par votre forfait.');
      if (access.reasonCode === 'AUTH_REQUIRED') {
        onOpenAuth?.();
      } else {
        onOpenPlansModal?.();
      }
      return;
    }

    stopSimulationPlayback();
    if (simStatus === 'playing' || simStatus === 'loading') {
      setSimStatus('paused');
    }

    const activeQualityPreset = VIDEO_QUALITY_PRESETS.find((q) => q.id === videoQualityId);
    let exportVoiceAudio = effectiveActiveVoiceAudio || activeVoiceAudio;
    if (
      isVoiceNoteMode &&
      !isVoiceNoteQuranSource &&
      activeVoiceAudio &&
      (!modulatedVoiceState || modulatedVoiceState.key !== targetVoiceFxKey)
    ) {
      const activeSegments = normalizeVoiceEffectSegments(voiceNoteConfig.voiceEffectSegments);
      const needsFx =
        activeSegments.length > 0 ||
        !isVoiceEffectNeutral(
          voiceNoteConfig.voiceEffectId,
          voiceNoteConfig.voicePitchSemitones
        );
      if (needsFx) {
        try {
          const ctx =
            audioCtxRef.current && audioCtxRef.current.state !== 'closed'
              ? audioCtxRef.current
              : typeof OfflineAudioContext !== 'undefined'
              ? new OfflineAudioContext(
                  Math.min(2, Math.max(1, activeVoiceAudio.buffer.numberOfChannels)),
                  1,
                  Math.max(8000, Math.min(96000, activeVoiceAudio.buffer.sampleRate))
                )
              : null;
          if (ctx) {
            const modulatedBuffer = await Promise.race([
              applyVoiceEffectTimelineToAudioBufferAsync(
                ctx,
                activeVoiceAudio.buffer,
                voiceNoteConfig.voiceEffectId,
                voiceNoteConfig.voicePitchSemitones,
                activeSegments
              ),
              new Promise<AudioBuffer>((_, reject) =>
                setTimeout(() => reject(new Error('Voice FX timeout')), 15000)
              ),
            ]);
            exportVoiceAudio = {
              ...activeVoiceAudio,
              buffer: modulatedBuffer,
            };
          }
        } catch {
          // Keep fallback dry buffer if worker fails
        }
      }
    }
    const voiceAudioPayload =
      isVoiceNoteMode && !isVoiceNoteQuranSource && exportVoiceAudio
        ? {
            ...cloneAudioBufferChannels(exportVoiceAudio.buffer),
            fileName: exportVoiceAudio.name,
          }
        : undefined;

    await startBackgroundVideoExport({
      configSignature,
      summaryLabel: isVoiceNoteMode
        ? isVoiceNoteQuranSource
          ? `Note Audio — ${playlistSummaryLabel}`
          : `Note Audio — ${activeVoiceAudio?.name || 'Message'}`
        : isQuizMode
        ? `${quizTitle.trim() || 'Quiz Islam'} (${quizQuestions.length} Q)`
        : playlistSummaryLabel,
      qualityLabel: activeQualityPreset?.shortLabel || videoQualityId.toUpperCase(),
      aspectLabel: activeFormat.aspectLabel,
      reciterId,
      reciterName: selectedReciter.name,
      selectedSurahs,
      baseVideoSequence,
      primarySurahMeta,
      primaryNormalizedRange,
      targetCustomVideoDurationSec,
      durationMode,
      paceMultiplier,
      exportWidth: activeFormat.width,
      exportHeight: activeFormat.height,
      activeMediaKind,
      activeMediaUrl,
      bgSlideshowUrls: activeSlideshowUrls.length > 0 ? activeSlideshowUrls : undefined,
      bgSlideshowTimingMode,
      bgSlideshowIntervalSec,
      bgSlideshowTransitionMode,
      bgSlideshowTransitionDurationSec,
      customLogoUrl: effectiveCustomLogo,
      isLightSurface,
      bgSurfaceColor,
      bgVeilOpacity,
      bgBlackBackdrop,
      bgBrightness,
      bgSharpness,
      bgContrast,
      colorGrading,
      bgImageMotion,
      bgMotionStyle,
      textShadowBoost,
      arabicTextColor,
      phoneticsTextColor,
      frenchTextColor,
      textOutlineGlowEnabled,
      textOutlineColor,
      textOutlineWidth,
      textGlowIntensity,
      showArabic,
      useTajweed,
      showPhonetics,
      showFrench,
      showSurahHeader,
      textScale,
      flowMode,
      showWatermark: planRules.hasWatermark,
      userEmail: userEmail || undefined,
      userName: currentUser?.name,
      qualityId: videoQualityId as any,
      contentMode,
      quizQuestions: isQuizMode ? quizQuestions : undefined,
      quizTitle: isQuizMode ? quizTitle : undefined,
      quizThinkSec: isQuizMode ? quizThinkSec : undefined,
      quizRevealSec: isQuizMode ? quizRevealSec : undefined,
      quizShowExplanation: isQuizMode ? quizShowExplanation : undefined,
      quizSoundEnabled: isQuizMode ? quizSoundEnabled : undefined,
      quizDesign: isQuizMode ? activeQuizDesign : undefined,
      quizBgId: isQuizMode ? quizBgId : undefined,
      quizNarrator: isQuizMode ? quizNarrator : undefined,
      voiceNoteConfig: isVoiceNoteMode ? voiceNoteRenderConfig : undefined,
      voiceNoteAudioPayload: voiceAudioPayload,
      voiceNoteIntervals:
        isVoiceNoteMode && activeVoiceIntervals.length > 0
          ? activeVoiceIntervals
          : undefined,
      customOverlayText: !isVoiceNoteMode && !isQuizMode ? customOverlayText : undefined,
      customOverlayMode: !isVoiceNoteMode && !isQuizMode ? customOverlayMode : undefined,
      customOverlayPosition: !isVoiceNoteMode && !isQuizMode ? customOverlayPosition : undefined,
      customOverlayDiscretion: !isVoiceNoteMode && !isQuizMode ? customOverlayDiscretion : undefined,
      subtitleCues: sortAndNormalizeSubtitleCues(activeSubtitleCues),
      subtitleStyle: normalizeSubtitleStyle(subtitleStyle),
      canvasElements: normalizeCanvasElementsConfig(canvasElements),
      imageOverlays: imageOverlays.length > 0 ? imageOverlays : undefined,
      textOverlays: textOverlays.length > 0 ? textOverlays : undefined,
      universalTracks: universalTracks.length > 0 ? universalTracks : undefined,
      extraAudioTracks: extraAudioTracks
        .filter(
          (t) =>
            !t.muted &&
            t.volumePct > 0 &&
            (t.clips && t.clips.length > 0
              ? t.clips.some((c) => !c.muted && c.volumePct > 0)
              : true)
        )
        .map(serializeExtraAudioTrack),
    });
  };

  const handleSharePreparedVideo = async () => {
    await sharePreparedBackgroundVideo();
  };

  // Keyboard Shortcuts for NLE productivity (Space, Undo, Tool keys)
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      const target = ev.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase() || '';
      const isEditing =
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        Boolean(target?.isContentEditable);

      if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'z') {
        if (!isEditing) {
          ev.preventDefault();
          handleUndoColorGrading();
        }
        return;
      }

      if (!isEditing && (ev.metaKey || ev.ctrlKey)) {
        const ck = ev.key.toLowerCase();
        const selEl = selectedUniversalElementRef.current;
        if (ck === 'c' && selEl) {
          ev.preventDefault();
          handleCopyUniversalElement(selEl.trackId, selEl.elementId);
          return;
        }
        if (ck === 'v' && timelineClipboardRef.current) {
          ev.preventDefault();
          handlePasteUniversalElement(activeTargetTrackId || undefined, simTimeSec);
          return;
        }
        if (ck === 'd' && selEl) {
          ev.preventDefault();
          handleDuplicateUniversalElement(selEl.trackId, selEl.elementId);
          return;
        }
      }

      if (isEditing || ev.metaKey || ev.ctrlKey || ev.altKey) return;

      if (ev.key === 'Delete' || ev.key === 'Backspace') {
        const selEl = selectedUniversalElementRef.current;
        if (selEl) {
          ev.preventDefault();
          handleRemoveUniversalElement(selEl.trackId, selEl.elementId);
          return;
        }
      }

      if (ev.code === 'Space') {
        ev.preventDefault();
        handleToggleSimulationPlay();
      } else {
        const k = ev.key.toLowerCase();
        if (k === 's') {
          const selEl = selectedUniversalElementRef.current;
          if (selEl) {
            const tr = universalTracksRef.current.find((t) => t.id === selEl.trackId);
            const el = tr?.elements.find((e) => e.id === selEl.elementId);
            if (el && simTimeSec > el.startSec + 0.15 && simTimeSec < el.startSec + el.durationSec - 0.15) {
              ev.preventDefault();
              handleSplitUniversalElement(selEl.trackId, selEl.elementId, simTimeSec);
              return;
            }
          }
          handleSelectLeftTool('subtitles');
        } else if (k === 'v') handleSelectLeftTool('content');
        else if (k === 'm') handleSelectLeftTool('media');
        else if (k === 'a') handleSelectLeftTool('audio');
        else if (k === 'l') handleSelectLeftTool('layers');
        else if (k === 'c') handleSelectLeftTool('color');
        else if (k === 'f' || k === 't') handleSelectLeftTool('effects');
        else if (k === 'e') handleSelectLeftTool('presets_lut');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const downloadState: StudioDirectDownloadState = {
    status: downloadStatus,
    progressPct: downloadProgressPct,
    statusLabel: downloadStatusLabel,
    errorMsg: downloadErrorMsg,
    url: bgExport.downloadHref,
    filename: bgExport.prepared?.filename || null,
    sizeBytes: bgExport.prepared?.sizeBytes || null,
    downloaded: Boolean(bgExport.prepared?.downloaded),
    canShare: bgExport.canShare,
  };

  const hasUniversalElements = universalTracks.some(
    (t) => (t.elements || []).length > 0
  );
  const hasExtraAudioClips = extraAudioTracks.some(
    (t) => (t.clips || []).length > 0
  );
  const hasAnyTimelineElements = hasUniversalElements || hasExtraAudioClips;
  const hasPlayableContent = isVoiceNoteMode
    ? (isVoiceNoteQuranSource ? baseVideoSequence.length > 0 : Boolean(activeVoiceAudio)) ||
      hasAnyTimelineElements
    : isQuizMode
    ? quizQuestions.length > 0 || hasAnyTimelineElements
    : baseVideoSequence.length > 0 || hasAnyTimelineElements;

  const isSourceBusy =
    isQuizMode || (isVoiceNoteMode && !isVoiceNoteQuranSource)
      ? false
      : isLoadingVerses;

  const topSummaryLabel = isVoiceNoteMode
    ? isVoiceNoteQuranSource
      ? `Note Audio • ${playlistSummaryLabel}`
      : activeVoiceAudio?.name || 'Note Audio'
    : isQuizMode
    ? quizTitle || 'Quiz Islam'
    : playlistSummaryLabel;

  const activePreviewThumbUrl =
    activeCustomMedia?.thumbUrl ||
    activeCustomMedia?.url ||
    activeVerticalBg?.thumbUrl ||
    active4kBg?.thumbUrl ||
    null;

  const timelineAudioPeaks = isVoiceNoteMode
    ? voiceNoteRenderConfig.peaks
    : quranTimelinePeaks;

  const persistCurrentDraftRef = useRef<
    (kind: StudioDraftSaveKind, options?: { force?: boolean }) => void
  >(() => {});

  const draftSignature = useMemo(
    () =>
      JSON.stringify({
        contentMode,
        videoFormatId,
        videoQualityId,
        flowMode,
        paceMultiplier,
        durationMode,
        selectedSurahs,
        reciterId,
        bgId,
        quizBgId,
        bgSlideshowEnabled,
        bgSlideshowIds,
        bgSlideshowTimingMode,
        bgSlideshowIntervalSec,
        bgSlideshowTransitionMode,
        bgSlideshowTransitionDurationSec,
        bgImageMotion,
        bgMotionStyle,
        bgVeilOpacity,
        bgBlackBackdrop,
        bgBrightness,
        bgSharpness,
        bgContrast,
        textColorOverride,
        textShadowBoost,
        arabicTextColor,
        phoneticsTextColor,
        frenchTextColor,
        textOutlineGlowEnabled,
        textOutlineColor,
        textOutlineWidth,
        textGlowIntensity,
        colorGrading,
        showArabic,
        useTajweed,
        showPhonetics,
        showFrench,
        showSurahHeader,
        textScale,
        customOverlayText,
        customOverlayMode,
        customOverlayPosition,
        customOverlayDiscretion,
        quizTitle,
        quizQuestions,
        quizThinkSec,
        quizRevealSec,
        quizShowExplanation,
        quizSoundEnabled,
        quizNarrator,
        activeQuizDesign,
        voiceNoteConfig,
        activeVoiceAudioId,
        voiceIntervalsByKey,
        extraAudioTracks: serializeExtraAudioTracksForDraft(extraAudioTracks),
        universalTracks: serializeUniversalTracksForDraft(universalTracks),
        textOverlays,
        imageOverlays,
        subtitleStyle,
        subtitleCuesByKey,
        audioMuted,
        audioVolumePct,
        projectSelectionActive,
        selectedMediaIds: projectSelectedMediaIds,
        selectedAudioIds: projectSelectedAudioIds,
      }),
    [
      contentMode,
      videoFormatId,
      videoQualityId,
      flowMode,
      paceMultiplier,
      durationMode,
      selectedSurahs,
      reciterId,
      bgId,
      quizBgId,
      bgSlideshowEnabled,
      bgSlideshowIds,
      bgSlideshowTimingMode,
      bgSlideshowIntervalSec,
      bgSlideshowTransitionMode,
      bgSlideshowTransitionDurationSec,
      bgImageMotion,
      bgMotionStyle,
      bgVeilOpacity,
      bgBlackBackdrop,
      bgBrightness,
      bgSharpness,
      bgContrast,
      textColorOverride,
      textShadowBoost,
      arabicTextColor,
      phoneticsTextColor,
      frenchTextColor,
      textOutlineGlowEnabled,
      textOutlineColor,
      textOutlineWidth,
      textGlowIntensity,
      colorGrading,
      showArabic,
      useTajweed,
      showPhonetics,
      showFrench,
      showSurahHeader,
      textScale,
      customOverlayText,
      customOverlayMode,
      customOverlayPosition,
      customOverlayDiscretion,
      quizTitle,
      quizQuestions,
      quizThinkSec,
      quizRevealSec,
      quizShowExplanation,
      quizSoundEnabled,
      quizNarrator,
      activeQuizDesign,
      voiceNoteConfig,
      activeVoiceAudioId,
      voiceIntervalsByKey,
      extraAudioTracks,
      universalTracks,
      textOverlays,
      imageOverlays,
      subtitleStyle,
      subtitleCuesByKey,
      audioMuted,
      audioVolumePct,
      projectSelectionActive,
      projectSelectedMediaIds,
      projectSelectedAudioIds,
    ]
  );

  persistCurrentDraftRef.current = (
    kind: StudioDraftSaveKind,
    options?: { force?: boolean }
  ) => {
    if (!options?.force && !hasUserEditedDraftRef.current && kind === 'auto') {
      return;
    }
    const thumbCandidate = activePreviewThumbUrl || undefined;
    const saved = saveStudioDraft({
      id: activeDraftIdRef.current,
      title: draftCustomTitleRef.current || topSummaryLabel || 'Projet sans titre',
      mode: contentMode,
      formatId: videoFormatId,
      qualityId: videoQualityId,
      aspectLabel: activeFormat.aspectLabel,
      summary: topSummaryLabel,
      thumbnailUrl: thumbCandidate,
      savedKind: kind,
      data: {
        mode: contentMode,
        formatId: videoFormatId,
        qualityId: videoQualityId,
        templateId: flowMode,
        paceMultiplier,
        durationMode,
        selectedSurahs,
        reciterId,
        bgId,
        quizBgId,
        bgSlideshowEnabled,
        bgSlideshowIds,
        bgSlideshowTimingMode,
        bgSlideshowIntervalSec,
        bgSlideshowTransitionMode,
        bgSlideshowTransitionDurationSec,
        bgImageMotion,
        bgMotionStyle,
        bgVeilOpacity,
        bgBlackBackdrop,
        bgBrightness,
        bgSharpness,
        bgContrast,
        textColorOverride,
        textShadowBoost,
        arabicTextColor,
        phoneticsTextColor,
        frenchTextColor,
        textOutlineGlowEnabled,
        textOutlineColor,
        textOutlineWidth,
        textGlowIntensity,
        colorGrading,
        showArabic,
        useTajweed,
        showPhonetics,
        showFrench,
        showSurahHeader,
        textScale,
        customOverlayText,
        customOverlayMode,
        customOverlayPosition,
        customOverlayDiscretion,
        quizTitle,
        quizQuestions,
        quizThinkSec,
        quizRevealSec,
        quizShowExplanation,
        quizSoundEnabled,
        quizNarrator,
        activeQuizDesign,
        voiceNoteConfig,
        activeVoiceAudioId,
        voiceIntervalsByKey,
        extraAudioTracks: serializeExtraAudioTracksForDraft(extraAudioTracks),
        universalTracks: serializeUniversalTracksForDraft(universalTracks),
        textOverlays,
        imageOverlays,
        subtitleStyle,
        subtitleCuesByKey,
        audioMuted,
        audioVolumePct,
        projectSelectionActive,
        selectedMediaIds: projectSelectedMediaIds,
        selectedAudioIds: projectSelectedAudioIds,
      },
    });
    if (saved) {
      setLastDraftSavedAt(saved.updatedAt);
      setDraftSaveKind(saved.savedKind);
      if (kind === 'manual') {
        setDraftJustSaved(true);
        if (draftJustSavedTimerRef.current) {
          window.clearTimeout(draftJustSavedTimerRef.current);
        }
        draftJustSavedTimerRef.current = window.setTimeout(() => {
          setDraftJustSaved(false);
        }, 2000);
      }
    }
  };

  useEffect(() => {
    return () => {
      if (draftJustSavedTimerRef.current) {
        window.clearTimeout(draftJustSavedTimerRef.current);
      }
    };
  }, []);

  // Hydrate draft or initialize fresh project when opened from Hub
  useEffect(() => {
    if (!isOpen) return;
    const reqNonce = draftRequest?.nonce ?? null;
    if (reqNonce !== null && lastAppliedDraftNonceRef.current === reqNonce) {
      return;
    }
    if (reqNonce !== null) {
      lastAppliedDraftNonceRef.current = reqNonce;
    } else if (lastAppliedDraftNonceRef.current === -1) {
      return;
    } else {
      lastAppliedDraftNonceRef.current = -1;
    }

    skipNextAutoSaveRef.current = true;
    hasUserEditedDraftRef.current = false;

    if (draftRequest?.mode === 'resume' && draftRequest.draftId) {
      const found = getStudioDraftById(draftRequest.draftId);
      if (found) {
        const d = found.data;
        activeDraftIdRef.current = found.id;
        draftCustomTitleRef.current = found.title;
        setLastDraftSavedAt(found.updatedAt);
        setDraftSaveKind(found.savedKind);
        setContentMode(d.mode);
        setVideoFormatId(d.formatId);
        setVideoQualityId(clampQualityForPlan(d.qualityId, planRules.id, userEmail));
        setFlowMode(d.templateId);
        setPaceMultiplier(typeof d.paceMultiplier === 'number' ? d.paceMultiplier : 1);
        setDurationMode(d.durationMode === 'match_video' ? 'match_video' : 'verses');
        if (Array.isArray(d.selectedSurahs) && d.selectedSurahs.length > 0) {
          setSelectedSurahs(d.selectedSurahs);
        }
        if (typeof d.reciterId === 'string' && d.reciterId) {
          setReciterId(d.reciterId);
        }
        if (typeof d.bgId === 'string' && d.bgId) {
          setBgId(d.bgId);
        }
        if (typeof d.quizBgId === 'string' && d.quizBgId) {
          setQuizBgId(resolveValidQuizBgId(d.quizBgId));
        }
        setBgSlideshowEnabled(Boolean(d.bgSlideshowEnabled));
        setBgSlideshowIds(Array.isArray(d.bgSlideshowIds) ? d.bgSlideshowIds : []);
        setBgSlideshowTimingMode(d.bgSlideshowTimingMode || 'even');
        setBgSlideshowIntervalSec(clampSlideshowIntervalSec(d.bgSlideshowIntervalSec));
        setBgSlideshowTransitionMode(
          normalizeQuranTransitionSelection(d.bgSlideshowTransitionMode)
        );
        setBgSlideshowTransitionDurationSec(
          clampSlideshowTransitionDurationSec(d.bgSlideshowTransitionDurationSec)
        );
        setBgImageMotion(Boolean(d.bgImageMotion));
        setBgMotionStyle(normalizeQuranBackgroundAnimationId(d.bgMotionStyle));
        setBgVeilOpacity(typeof d.bgVeilOpacity === 'number' ? d.bgVeilOpacity : 0.25);
        setBgBlackBackdrop(Boolean(d.bgBlackBackdrop));
        setBgBrightness(clampBackgroundAdjustment(d.bgBrightness, 50));
        setBgSharpness(clampBackgroundAdjustment(d.bgSharpness, 50));
        setBgContrast(clampBackgroundAdjustment(d.bgContrast, 50));
        setTextColorOverride(d.textColorOverride || 'auto');
        setTextShadowBoost(typeof d.textShadowBoost === 'boolean' ? d.textShadowBoost : true);
        setArabicTextColor(d.arabicTextColor ?? null);
        setPhoneticsTextColor(d.phoneticsTextColor ?? null);
        setFrenchTextColor(d.frenchTextColor ?? null);
        setTextOutlineGlowEnabled(Boolean(d.textOutlineGlowEnabled));
        setTextOutlineColor(d.textOutlineColor ?? null);
        setTextOutlineWidth(
          typeof d.textOutlineWidth === 'number' ? d.textOutlineWidth : 3
        );
        setTextGlowIntensity(
          typeof d.textGlowIntensity === 'number' ? d.textGlowIntensity : 60
        );
        setColorGrading(normalizeStudioColorGrading(d.colorGrading));
        setShowArabic(typeof d.showArabic === 'boolean' ? d.showArabic : true);
        setUseTajweed(typeof d.useTajweed === 'boolean' ? d.useTajweed : true);
        setShowPhonetics(typeof d.showPhonetics === 'boolean' ? d.showPhonetics : true);
        setShowFrench(typeof d.showFrench === 'boolean' ? d.showFrench : true);
        setShowSurahHeader(typeof d.showSurahHeader === 'boolean' ? d.showSurahHeader : true);
        setTextScale(d.textScale || 'standard');
        setCustomOverlayText(typeof d.customOverlayText === 'string' ? d.customOverlayText : '');
        setCustomOverlayMode(d.customOverlayMode || 'auto_pages');
        setCustomOverlayPosition(d.customOverlayPosition === 'top' ? 'top' : 'bottom');
        setCustomOverlayDiscretion(d.customOverlayDiscretion || 'discreet');
        setQuizTitle(typeof d.quizTitle === 'string' && d.quizTitle ? d.quizTitle : 'Quiz Islam');
        if (Array.isArray(d.quizQuestions) && d.quizQuestions.length > 0) {
          setQuizQuestions(d.quizQuestions.map((q) => normalizeQuizQuestion(q)));
        }
        setQuizThinkSec(typeof d.quizThinkSec === 'number' ? d.quizThinkSec : 5);
        setQuizRevealSec(typeof d.quizRevealSec === 'number' ? d.quizRevealSec : 3);
        setQuizShowExplanation(
          typeof d.quizShowExplanation === 'boolean' ? d.quizShowExplanation : true
        );
        setQuizSoundEnabled(typeof d.quizSoundEnabled === 'boolean' ? d.quizSoundEnabled : true);
        if (d.quizNarrator) {
          setQuizNarrator(d.quizNarrator);
        }
        if (d.activeQuizDesign) {
          setActiveQuizDesign(d.activeQuizDesign);
        }
        if (d.voiceNoteConfig) {
          setVoiceNoteConfig(normalizeVoiceNoteConfig(d.voiceNoteConfig));
        }
        setVoiceIntervalsByKey(d.voiceIntervalsByKey || {});
        setExtraAudioTracks(deserializeExtraAudioTracksFromDraft(d.extraAudioTracks));
        const restoredUniversal = deserializeUniversalTracksFromDraft(d.universalTracks);
        const isDuplicateBaseAudio =
          Boolean(d.activeVoiceAudioId) &&
          restoredUniversal.some((tr) =>
            (tr.elements || []).some((el) => el.voiceAudioId === d.activeVoiceAudioId)
          );
        setActiveVoiceAudioId(isDuplicateBaseAudio ? null : d.activeVoiceAudioId ?? null);
        setUniversalTracks(restoredUniversal);
        setActiveTargetTrackId(restoredUniversal[0]?.id ?? null);
        setSelectedUniversalElement(null);
        setTextOverlays(
          Array.isArray(d.textOverlays)
            ? d.textOverlays.map((t) => normalizeTextOverlayItem(t))
            : []
        );
        setImageOverlays(
          Array.isArray(d.imageOverlays)
            ? d.imageOverlays.map((o) => normalizeImageOverlayItem(o))
            : []
        );
        setSelectedTextOverlayId(null);
        setSelectedImageOverlayId(null);
        if (d.subtitleStyle) {
          setSubtitleStyle(normalizeSubtitleStyle(d.subtitleStyle));
        }
        if (d.subtitleCuesByKey) {
          setSubtitleCuesByKey(d.subtitleCuesByKey);
        }
        setAudioMuted(Boolean(d.audioMuted));
        setAudioVolumePct(typeof d.audioVolumePct === 'number' ? d.audioVolumePct : 100);
        setProjectSelectionActive(Boolean(d.projectSelectionActive));
        setProjectSelectedMediaIds(Array.isArray(d.selectedMediaIds) ? d.selectedMediaIds : []);
        setProjectSelectedAudioIds(Array.isArray(d.selectedAudioIds) ? d.selectedAudioIds : []);
        hasUserEditedDraftRef.current = true;
        return;
      }
    }

    // Fresh new draft session (apply Hub project bundle if provided)
    activeDraftIdRef.current = createDraftId();
    draftCustomTitleRef.current = '';
    setLastDraftSavedAt(null);
    setDraftSaveKind('auto');
    setDraftJustSaved(false);
    setExtraAudioTracks([]);
    setTextOverlays([]);
    setImageOverlays([]);
    setSelectedTextOverlayId(null);
    setSelectedImageOverlayId(null);
    setSelectedAudioClip(null);
    setActiveVoiceAudioId(null);

    const bundle = draftRequest?.bundle;
    if (bundle) {
      setProjectSelectionActive(Boolean(bundle.projectSelectionActive));
      setProjectSelectedMediaIds([...bundle.selectedMediaIds]);
      setProjectSelectedAudioIds([...bundle.selectedAudioIds]);

      if (bundle.preferredMode) {
        setContentMode(bundle.preferredMode);
      }

      if (bundle.selectedMediaIds.length > 0) {
        setBgId(bundle.selectedMediaIds[0]);
        setBgFilter('custom');
        if (bundle.selectedMediaIds.length >= 2) {
          setBgSlideshowEnabled(true);
          setBgSlideshowIds([...bundle.selectedMediaIds]);
        } else {
          setBgSlideshowEnabled(false);
        }
      }

      if (bundle.quranSelection) {
        const q = bundle.quranSelection;
        const meta = getSurahMeta(q.surahNumber);
        const enforced = enforceVerseRangeForPlan(
          q.startAyah,
          q.endAyah,
          meta.numberOfAyahs,
          planRules.id,
          userEmail
        );
        setSelectedSurahs([
          {
            id: makeSelectionId(meta.number),
            surahNumber: meta.number,
            startAyah: enforced.startAyah,
            endAyah: enforced.endAyah,
          },
        ]);
        if (q.reciterId) {
          setReciterId(q.reciterId);
        }
      }

      if (bundle.quizDraft && bundle.quizDraft.questions.length > 0) {
        setQuizTitle(bundle.quizDraft.title || 'Quiz Islam');
        setQuizQuestions(bundle.quizDraft.questions.map((q) => normalizeQuizQuestion(q)));
      }
      if (!bundle.quranSelection) {
        setSelectedSurahs([]);
      }
      if (bundle.selectedMediaIds.length === 0) {
        setBgId('');
      }
    } else {
      setProjectSelectionActive(false);
      setProjectSelectedMediaIds([]);
      setProjectSelectedAudioIds([]);
      setSelectedSurahs([]);
      setBgId('');
      setUniversalTracks([]);
      setActiveTargetTrackId(null);
      setSelectedUniversalElement(null);
      setSelectedVisualCut(null);
    }
  }, [isOpen, draftRequest, planRules.id, userEmail]);

  // Debounced auto-save whenever studio state changes while open
  useEffect(() => {
    if (!isOpen) return;
    if (skipNextAutoSaveRef.current) {
      skipNextAutoSaveRef.current = false;
      return;
    }
    hasUserEditedDraftRef.current = true;
    const timer = window.setTimeout(() => {
      persistCurrentDraftRef.current('auto');
    }, 1200);
    return () => {
      window.clearTimeout(timer);
    };
  }, [isOpen, draftSignature]);

  // Save draft synchronously before page unload
  useEffect(() => {
    if (!isOpen) return;
    const onBeforeUnload = () => {
      persistCurrentDraftRef.current('auto');
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isOpen]);

  const handleManualSaveDraft = useCallback(() => {
    hasUserEditedDraftRef.current = true;
    persistCurrentDraftRef.current('manual', { force: true });
  }, []);

  const draftSavedLabel = lastDraftSavedAt
    ? `${draftSaveKind === 'manual' ? 'Brouillon' : 'Auto'} · ${formatDraftClockTime(
        lastDraftSavedAt
      )}`
    : 'Auto-sauvegarde active';

  const [dvWorkspacePage, setDvWorkspacePage] = useState<StudioWorkspacePage>('cut');
  const [dvShowMixer, setDvShowMixer] = useState<boolean>(true);
  const [dvIsLightTheme, setDvIsLightTheme] = useState<boolean>(false);
  const [dvProxyScalePct, setDvProxyScalePct] = useState<100 | 75 | 50>(100);
  const [dvShowShortcuts, setDvShowShortcuts] = useState<boolean>(false);
  const [dvMarkers, setDvMarkers] = useState<TimelineMarkerItem[]>([]);
  const [dvRightPanelMode, setDvRightPanelMode] = useState<
    'inspector' | 'titles' | 'transitions' | 'deliver'
  >('inspector');
  const [dvIsFullscreen, setDvIsFullscreen] = useState<boolean>(false);
  const studioShellRef = useRef<HTMLDivElement | null>(null);

  // Persisted 5-zone NLE layout state
  const [studioLayout, setStudioLayout] = useState<{
    layoutPreset: StudioLayoutPresetId;
    isLibraryCollapsed: boolean;
    libraryWidthPx: number;
    inspectorWidthPx: number;
    timelineHeightPx: number;
  }>(() => {
    try {
      const raw = localStorage.getItem('sanctuaire_studio_layout_v2');
      if (raw) {
        const p = JSON.parse(raw);
        return {
          layoutPreset:
            p.layoutPreset === 'monitor' || p.layoutPreset === 'audio_subs'
              ? p.layoutPreset
              : 'classic',
          isLibraryCollapsed: Boolean(p.isLibraryCollapsed),
          libraryWidthPx: Math.max(240, Math.min(360, Number(p.libraryWidthPx) || 276)),
          inspectorWidthPx: Math.max(260, Math.min(380, Number(p.inspectorWidthPx) || 300)),
          timelineHeightPx: Math.max(180, Math.min(420, Number(p.timelineHeightPx) || 280)),
        };
      }
    } catch {
      // ignore storage errors
    }
    return {
      layoutPreset: 'classic',
      isLibraryCollapsed: false,
      libraryWidthPx: 276,
      inspectorWidthPx: 300,
      timelineHeightPx: 280,
    };
  });

  const [mobileStudioTab, setMobileStudioTab] = useState<
    'monitor' | 'library' | 'inspector' | 'timeline'
  >('monitor');

  useEffect(() => {
    try {
      localStorage.setItem('sanctuaire_studio_layout_v2', JSON.stringify(studioLayout));
    } catch {
      // ignore storage errors
    }
  }, [studioLayout]);

  const setIsLibraryCollapsed = useCallback((next: boolean | ((v: boolean) => boolean)) => {
    setStudioLayout((prev) => ({
      ...prev,
      isLibraryCollapsed: typeof next === 'function' ? next(prev.isLibraryCollapsed) : next,
    }));
  }, []);

  const handleChangeLayoutPreset = useCallback((preset: StudioLayoutPresetId) => {
    if (preset === 'classic') {
      setStudioLayout((prev) => ({
        ...prev,
        layoutPreset: 'classic',
        isLibraryCollapsed: false,
        libraryWidthPx: 276,
        inspectorWidthPx: 300,
        timelineHeightPx: 280,
      }));
      setIsInspectorCollapsed(false);
    } else if (preset === 'monitor') {
      setStudioLayout((prev) => ({
        ...prev,
        layoutPreset: 'monitor',
        isLibraryCollapsed: true,
        timelineHeightPx: 210,
      }));
      setIsInspectorCollapsed(true);
    } else if (preset === 'audio_subs') {
      setStudioLayout((prev) => ({
        ...prev,
        layoutPreset: 'audio_subs',
        isLibraryCollapsed: false,
        libraryWidthPx: 292,
        inspectorWidthPx: 300,
        timelineHeightPx: 340,
      }));
      setDvShowMixer(true);
      setIsInspectorCollapsed(false);
      setLeftTool('subtitles');
      setRightTab('subtitles');
    }
  }, []);

  // Pointer drag-resize handlers for Library / Inspector / Timeline splitters
  const startPaneResize = useCallback(
    (kind: 'library' | 'inspector' | 'timeline', e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      const startX = e.clientX;
      const startY = e.clientY;
      const initLib = studioLayout.libraryWidthPx;
      const initInsp = studioLayout.inspectorWidthPx;
      const initTl = studioLayout.timelineHeightPx;
      const onMove = (ev: PointerEvent) => {
        if (kind === 'library') {
          const next = Math.max(240, Math.min(360, initLib + (ev.clientX - startX)));
          setStudioLayout((prev) => ({ ...prev, libraryWidthPx: next }));
        } else if (kind === 'inspector') {
          const next = Math.max(260, Math.min(380, initInsp - (ev.clientX - startX)));
          setStudioLayout((prev) => ({ ...prev, inspectorWidthPx: next }));
        } else {
          const next = Math.max(180, Math.min(420, initTl - (ev.clientY - startY)));
          setStudioLayout((prev) => ({ ...prev, timelineHeightPx: next }));
        }
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        document.body.style.cursor = '';
      };
      document.body.style.cursor = kind === 'timeline' ? 'row-resize' : 'col-resize';
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    },
    [studioLayout.libraryWidthPx, studioLayout.inspectorWidthPx, studioLayout.timelineHeightPx]
  );

  const allVisualCuts = useMemo(() => {
    const out: Array<{
      trackId: string;
      trackName: string;
      cut: ReturnType<typeof findAdjacentVisualCuts>[number];
    }> = [];
    for (const tr of universalTracks) {
      const cuts = findAdjacentVisualCuts(tr.elements || []);
      for (const cut of cuts) {
        out.push({ trackId: tr.id, trackName: tr.name, cut });
      }
    }
    return out;
  }, [universalTracks]);

  const handleSmartDropPoolItem = useCallback(
    (item: StudioDraggedPoolItem, startSec: number) => {
      if (item.kind === 'video' || item.kind === 'image') {
        handleAddMediaToUniversalTrack(BUILTIN_TRACK_V1_ID, item.kind, {
          url: item.url,
          thumbUrl: item.thumbUrl,
          label: item.label,
          durationSec: item.durationSec,
          startSec,
        });
        return;
      }
      if (item.kind === 'overlay') {
        handleAddMediaToUniversalTrack(BUILTIN_TRACK_V1_ID, 'image', {
          url: item.url,
          label: item.label,
          durationSec: item.durationSec,
          startSec,
        });
        return;
      }
      if (item.kind === 'logo') {
        handleAddMediaToUniversalTrack(BUILTIN_TRACK_V1_ID, 'image', {
          url: item.url,
          label: item.label,
          durationSec: 5,
          startSec,
        });
        return;
      }
      if (item.kind === 'subtitle') {
        const existingTextTrack = universalTracksRef.current.find(
          (t) => !isBuiltinTrackId(t.id) && getTrackCategory(t) === 'text'
        );
        const textCount = universalTracksRef.current.filter(
          (t) => !isBuiltinTrackId(t.id) && getTrackCategory(t) === 'text'
        ).length;
        const destId =
          existingTextTrack?.id ||
          `auto_text_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
        const destName = existingTextTrack?.name || `Textes ${textCount + 1}`;
        const el = createTimelineElement({
          kind: 'text',
          label: item.label,
          text: item.previewText || item.label,
          startSec,
          durationSec: 4,
          zIndex: 10,
        });
        setUniversalTracks((prev) => {
          const withTrack = prev.some((t) => t.id === destId)
            ? prev
            : [
                ...prev,
                {
                  ...createUniversalTrack(destName, prev.length),
                  id: destId,
                  name: destName,
                },
              ];
          return addElementToTrack(withTrack, destId, el);
        });
        setActiveTargetTrackId(destId);
        setSelectedUniversalElement({ trackId: destId, elementId: el.id });
        setSelectedAudioClip(null);
        setSelectedImageOverlayId(null);
        setSelectedTextOverlayId(null);
        return;
      }
      if (item.kind === 'audio') {
        const audioItem = voiceAudioLibrary.find((a) => a.id === item.id);
        if (!audioItem) return;
        // Always place newly added audio independently on its own dedicated track
        // at its exact natural duration (never glue onto or alter existing audio clips).
        const audioCount = universalTracksRef.current.filter(
          (t) => !isBuiltinTrackId(t.id) && getTrackCategory(t) === 'audio'
        ).length;
        const targetTrackId = `auto_audio_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
        const trackName = `Audio ${audioCount + 1}`;
        const cloned = cloneAudioBufferChannels(audioItem.buffer);
        const peaks =
          audioItem.peaks && audioItem.peaks.length >= 6
            ? audioItem.peaks
            : extractWaveformPeaksFromAudioBuffer(audioItem.buffer, 48);
        const insertStart = Number.isFinite(startSec) ? Math.max(0, startSec) : 0;
        const el = createTimelineElement({
          kind: 'voice',
          label: audioItem.name,
          voiceAudioId: audioItem.id,
          startSec: insertStart,
          durationSec: audioItem.durationSec,
          sourceDurationSec: audioItem.durationSec,
          channels: cloned.channels,
          sampleRate: cloned.sampleRate,
          peaks,
          volumePct: 90,
          zIndex: 1,
        });
        setUniversalTracks((prev) => [
          ...prev,
          {
            ...createUniversalTrack(trackName, prev.length),
            id: targetTrackId,
            name: trackName,
            elements: [el],
          },
        ]);
        setActiveTargetTrackId(targetTrackId);
        setSelectedUniversalElement({ trackId: targetTrackId, elementId: el.id });
        setSelectedAudioClip(null);
        setSelectedImageOverlayId(null);
        setSelectedTextOverlayId(null);
        setMediaPoolImportNotice(
          `« ${audioItem.name} » ajouté sur sa propre piste « ${trackName} » (durée d’origine).`
        );
        window.setTimeout(() => setMediaPoolImportNotice(null), 2800);
      }
    },
    [handleAddMediaToUniversalTrack, handleAddUniversalTrack, voiceAudioLibrary]
  );

  const handleDvAddMarker = useCallback((timeSec: number) => {
    setDvMarkers((prev) => [
      ...prev,
      {
        id: `mk_${Date.now().toString(36)}`,
        timeSec: Number(Math.max(0, timeSec).toFixed(2)),
        label: `Marqueur ${prev.length + 1}`,
        color: '#f59e0b',
      },
    ]);
  }, []);

  const handleDvRemoveMarker = useCallback((id: string) => {
    setDvMarkers((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const handleDvToggleFullscreen = useCallback(() => {
    const el = studioShellRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().then(() => setDvIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setDvIsFullscreen(false)).catch(() => {});
    }
  }, []);

  const handleDvSelectWorkspacePage = useCallback((page: StudioWorkspacePage) => {
    setDvWorkspacePage(page);
    if (page === 'titles_fx') {
      setDvRightPanelMode('titles');
      setIsInspectorCollapsed(false);
    } else if (page === 'deliver') {
      setDvRightPanelMode('deliver');
      setIsInspectorCollapsed(false);
    } else if (page === 'media') {
      setDvRightPanelMode('inspector');
      setIsInspectorCollapsed(false);
      setRightTab('media');
      setBottomBrowserTab('media');
      setLeftTool('media');
    } else if (page === 'color') {
      setDvRightPanelMode('inspector');
      setIsInspectorCollapsed(false);
      setRightTab('color');
      setLeftTool('color');
    } else if (page === 'audio') {
      setDvRightPanelMode('inspector');
      setIsInspectorCollapsed(false);
      setRightTab('media');
      setBottomBrowserTab('audio');
      setLeftTool('audio');
    } else if (page === 'cut' || page === 'edit') {
      setDvRightPanelMode('inspector');
      setLeftTool('media');
    }
  }, []);

  // Global keyboard shortcuts (no AI, pure deterministic editing)
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setDvShowShortcuts((v) => !v);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleManualSaveDraft();
        return;
      }
      if (isTyping) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndoColorGrading();
        return;
      }
      if (
        (e.ctrlKey || e.metaKey) &&
        ((e.key.toLowerCase() === 'z' && e.shiftKey) || e.key.toLowerCase() === 'y')
      ) {
        e.preventDefault();
        handleRedoColorGrading();
        return;
      }

      if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        handleDvAddMarker(simTimeSec);
      } else if (
        selectedTextOverlayId &&
        ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)
      ) {
        const activeTxt = textOverlays.find((t) => t.id === selectedTextOverlayId);
        if (activeTxt && !activeTxt.locked) {
          e.preventDefault();
          const step = e.shiftKey ? 2 : 0.4;
          if (e.key === 'ArrowLeft') handleUpdateTextOverlay(activeTxt.id, { xPct: activeTxt.xPct - step });
          if (e.key === 'ArrowRight') handleUpdateTextOverlay(activeTxt.id, { xPct: activeTxt.xPct + step });
          if (e.key === 'ArrowUp') handleUpdateTextOverlay(activeTxt.id, { yPct: activeTxt.yPct - step });
          if (e.key === 'ArrowDown') handleUpdateTextOverlay(activeTxt.id, { yPct: activeTxt.yPct + step });
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isOpen,
    simTimeSec,
    selectedTextOverlayId,
    textOverlays,
    handleManualSaveDraft,
    handleUndoColorGrading,
    handleRedoColorGrading,
    handleDvAddMarker,
    handleUpdateTextOverlay,
  ]);

  if (!isOpen) return null;

  return (
    <div
      ref={studioShellRef}
      data-testid="mobile-video-studio-modal"
      className={`fixed inset-0 z-[10040] studio-paper-canvas ${
        dvIsLightTheme ? 'dv-light' : ''
      } flex flex-col h-[100dvh] overflow-hidden`}
    >
      <input
        ref={mediaFileInputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        data-testid="studio-media-file-input"
        onChange={handleImportDeviceMedia}
        className="hidden"
      />

      <input
        ref={logoFileInputRef}
        type="file"
        accept="image/*"
        data-testid="studio-logo-file-input"
        onChange={handleImportCustomLogo}
        className="hidden"
      />

      <input
        ref={extraAudioFileInputRef}
        type="file"
        multiple
        accept="audio/*,video/*,.mp3,.wav,.m4a,.aac,.ogg,.flac,.opus,.webm,.mp4,.mov"
        data-testid="studio-extra-audio-file-input"
        onChange={handleExtraTrackAudioFileSelected}
        className="hidden"
      />

      <input
        ref={imageOverlayFileInputRef}
        type="file"
        accept="image/*"
        multiple
        data-testid="studio-image-overlay-file-input"
        onChange={handleImageOverlayFileSelected}
        className="hidden"
      />

      <input
        ref={videoFileInputRef}
        type="file"
        accept="video/*,.mp4,.mov,.webm,.m4v"
        multiple
        data-testid="studio-video-only-file-input"
        onChange={handleImportDeviceMedia}
        className="hidden"
      />

      <input
        ref={imageFileInputRef}
        type="file"
        accept="image/*,.jpg,.jpeg,.png,.webp,.gif"
        multiple
        data-testid="studio-image-only-file-input"
        onChange={handleImportDeviceMedia}
        className="hidden"
      />

      <input
        ref={universalVideoFileInputRef}
        type="file"
        accept="video/*,.mp4,.mov,.webm,.m4v"
        multiple
        data-testid="studio-universal-video-file-input"
        onChange={handleUniversalFilesSelected}
        className="hidden"
      />

      <input
        ref={universalImageFileInputRef}
        type="file"
        accept="image/*,.jpg,.jpeg,.png,.webp,.gif"
        multiple
        data-testid="studio-universal-image-file-input"
        onChange={handleUniversalFilesSelected}
        className="hidden"
      />

      <input
        ref={universalAudioFileInputRef}
        type="file"
        accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.flac,.opus"
        multiple
        data-testid="studio-universal-audio-file-input"
        onChange={handleUniversalFilesSelected}
        className="hidden"
      />

      <input
        ref={subtitleFileInputRef}
        type="file"
        accept=".srt,.vtt,text/vtt,application/x-subrip,text/plain"
        data-testid="studio-subtitle-file-input"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          try {
            const text = await file.text();
            const parsed = parseSubtitleFileContent(text);
            if (!parsed.cues.length) {
              setMediaPoolImportNotice('Aucun sous-titre valide détecté (.srt / .vtt).');
            } else {
              handleUpdateActiveSubtitleCues(parsed.cues);
              setMediaPoolImportNotice(`${parsed.cues.length} sous-titre(s) importé(s).`);
            }
          } catch {
            setMediaPoolImportNotice('Impossible de lire ce fichier de sous-titres.');
          }
          window.setTimeout(() => setMediaPoolImportNotice(null), 3500);
        }}
        className="hidden"
      />

      {/* Zone 1: Top Obsidian NLE Header (58px) */}
      <StudioTopBar
        contentMode={contentMode}
        onChangeContentMode={(mode) => {
          setContentMode(mode);
          setPlanRestrictionNotice(null);
        }}
        summaryLabel={topSummaryLabel}
        format={activeFormat}
        onSelectFormat={(id) => setVideoFormatId(id)}
        qualityId={videoQualityId}
        onSelectQuality={(id) => setVideoQualityId(id)}
        canUndoColor={colorUndoStack.length > 0}
        onUndoColor={handleUndoColorGrading}
        canRedo={colorRedoStack.length > 0}
        onRedo={handleRedoColorGrading}
        hasColorChanges={
          isColorGradingModified(colorGrading) ||
          bgBrightness !== 50 ||
          bgContrast !== 50 ||
          bgSharpness !== 50
        }
        onResetColor={handleResetColorGrading}
        isAutoSaved={true}
        onSaveDraft={handleManualSaveDraft}
        draftSavedLabel={draftSavedLabel}
        draftJustSaved={draftJustSaved}
        isLibraryCollapsed={studioLayout.isLibraryCollapsed}
        onToggleLibraryCollapsed={() => setIsLibraryCollapsed((v) => !v)}
        layoutPreset={studioLayout.layoutPreset}
        onChangeLayoutPreset={handleChangeLayoutPreset}
        onOpenSettings={() => setDvShowShortcuts(true)}
        isInspectorCollapsed={isInspectorCollapsed}
        onToggleInspectorCollapsed={() => {
          if (!isInspectorCollapsed && dvRightPanelMode !== 'inspector') {
            setDvRightPanelMode('inspector');
            return;
          }
          setDvRightPanelMode('inspector');
          setIsInspectorCollapsed((v) => !v);
        }}
        downloadState={downloadState}
        isLoadingSource={isSourceBusy}
        hasPlayableContent={hasPlayableContent}
        planId={planRules.id}
        userEmail={userEmail}
        planName={planRules.name}
        remainingVideos={remainingCountOrNull}
        monthlyLimit={monthlyLimitOrNull}
        requiresAuth={requiresAuth}
        onRequestAuth={onOpenAuth}
        onRequestUpgrade={onOpenPlansModal}
        onStartDownload={startDirectDownload}
        onCancelDownload={handleCancelDownload}
        onDirectLinkClicked={() => markBackgroundVideoDownloaded()}
        onShareVideo={handleSharePreparedVideo}
        onOpenHub={() => {
          persistCurrentDraftRef.current('auto');
          stopAllMedia();
          onClose();
        }}
        onClose={() => {
          persistCurrentDraftRef.current('auto');
          stopAllMedia();
          onClose();
        }}
        activeLeftTool={leftTool}
        onSelectLeftTool={handleSelectLeftTool}
        showMixer={dvShowMixer}
        onToggleMixer={() => setDvShowMixer((v) => !v)}
        isFullscreen={dvIsFullscreen}
        onToggleFullscreen={handleDvToggleFullscreen}
        isTitlesPanelActive={leftTool === 'titles' && !studioLayout.isLibraryCollapsed}
        isTransitionsPanelActive={leftTool === 'transitions' && !studioLayout.isLibraryCollapsed}
        isExportPanelActive={dvRightPanelMode === 'deliver' && !isInspectorCollapsed}
        onOpenTitlesPanel={() => {
          setLeftTool('titles');
          setIsLibraryCollapsed(false);
          setMobileStudioTab('library');
        }}
        onOpenTransitionsPanel={() => {
          setLeftTool('transitions');
          setIsLibraryCollapsed(false);
          setMobileStudioTab('library');
        }}
        onOpenKeyframes={() => {
          setDvRightPanelMode('titles');
          setDvWorkspacePage('titles_fx');
          setIsInspectorCollapsed(false);
          setMobileStudioTab('inspector');
        }}
        onOpenExportPage={() => {
          if (!isInspectorCollapsed && dvRightPanelMode === 'deliver') {
            setIsInspectorCollapsed(true);
            return;
          }
          setDvRightPanelMode('deliver');
          setDvWorkspacePage('deliver');
          setIsInspectorCollapsed(false);
          setMobileStudioTab('inspector');
        }}
      />

      {/* Main 5-Zone NLE Upper Stage: Left Rail | Library | Splitter | Central Monitor | Splitter | Right Inspector | VU Meter */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden bg-[#09090b]">
        {/* Zone 2: Left Vertical Tool Rail (58px desktop, horizontal strip mobile) */}
        <StudioLeftToolRail
          activeTool={leftTool}
          onSelectTool={handleSelectLeftTool}
          subtitleCount={activeSubtitleCues.length}
          allMediaCount={mediaCounts.all}
          onOpenSettings={() => setDvShowShortcuts(true)}
          onOpenHelp={() => setDvShowShortcuts(true)}
        />

        {/* Zone 3: Unified Resizable Left Library Panel */}
        {!studioLayout.isLibraryCollapsed && (
          <div
            style={{ width: undefined }}
            className={`${
              mobileStudioTab === 'library' ? 'flex flex-1 min-h-0' : 'hidden'
            } lg:flex lg:flex-none shrink-0 min-h-0 flex-col overflow-hidden border-r border-[#23252d] bg-[#121317]`}
          >
            <div
              className="w-full h-full flex flex-col overflow-hidden lg:w-[var(--studio-lib-w)]"
              style={{ ['--studio-lib-w' as string]: `${studioLayout.libraryWidthPx}px` }}
            >
              <StudioLibraryPanel
                activeTool={leftTool}
                onCollapse={() => setIsLibraryCollapsed(true)}
                mediaPoolNode={
          <StudioDaVinciMediaPool
            items={visibleBackgroundCards}
            audioItems={voiceAudioLibrary.map((a) => ({
              id: a.id,
              name: a.name,
              durationSec: a.durationSec,
              peaks: a.peaks,
            }))}
            overlayItems={imageOverlays.map((ov) => ({
              id: ov.id,
              name: ov.label,
              url: ov.url,
              startSec: ov.startSec,
              durationSec: ov.durationSec,
            }))}
            logoItem={
              customLogoUrl
                ? {
                    id: 'studio-custom-logo',
                    name: customLogoName || 'Logo personnalisé',
                    url: customLogoUrl,
                  }
                : null
            }
            subtitleItem={
              activeSubtitleCues.length > 0
                ? {
                    id: 'studio-active-subtitles',
                    name: `Sous-titres (${activeSubtitleCues.length})`,
                    cueCount: activeSubtitleCues.length,
                    previewText: activeSubtitleCues[0]?.text || '',
                  }
                : null
            }
            activeBgId={bgId}
            activeAudioId={activeVoiceAudioId}
            activeOverlayId={selectedImageOverlayId}
            mediaFilter={bgFilter}
            onChangeMediaFilter={setBgFilter}
            searchQuery={mediaSearchQuery}
            onChangeSearchQuery={setMediaSearchQuery}
            viewMode={mediaViewMode}
            onChangeViewMode={setMediaViewMode}
            favoriteBgIds={favoriteBgIds}
            onToggleFavoriteBgId={toggleFavoriteBgId}
            onSelectSingleBg={(id, kind) => {
              setBgId(id);
              markBgRecent(id);
              if (kind === 'video') {
                setDurationMode('match_video');
              }
              if (isQuizMode) {
                setQuizUseCustomBackdrop(true);
              }
              if (isVoiceNoteMode) {
                setVoiceNoteConfig((prev) =>
                  prev.backdropMode === 'media' ? prev : { ...prev, backdropMode: 'media' }
                );
              }
            }}
            onSelectAudioItem={undefined}
            onSelectOverlayItem={(overlayId) => {
              setSelectedImageOverlayId(overlayId);
              setSelectedTextOverlayId(null);
              setSelectedAudioClip(null);
              setSelectedUniversalElement(null);
              const found = imageOverlays.find((o) => o.id === overlayId);
              if (found) {
                handleSeekSimulation(found.startSec);
              }
            }}
            onRemoveOverlayItem={handleRemoveImageOverlay}
            onSelectLogoItem={() => {
              setDvRightPanelMode('inspector');
              setIsInspectorCollapsed(false);
              handleSelectLeftTool('branding');
            }}
            onRemoveLogoItem={handleRemoveCustomLogo}
            onSelectSubtitlesItem={() => {
              setIsSubtitleDrawerOpen(true);
            }}
            onInsertImageOverlay={(url, label) => handleInsertImageOverlay(url, label, simTimeSec)}
            onRemoveCustomMedia={handleRemoveCustomMedia}
            onTriggerUploadMedia={() => mediaFileInputRef.current?.click()}
            onTriggerImportVideo={() => videoFileInputRef.current?.click()}
            onTriggerImportImage={() => imageFileInputRef.current?.click()}
            onTriggerImportAudio={handleStoreAudioFromMediaPool}
            onTriggerImportLogo={() => {
              if (!planRules.allowCustomLogo) {
                setPlanRestrictionNotice(
                  'L’ajout de votre propre logo est disponible à partir du forfait Basique (3 000 FCFA/mois).'
                );
                onOpenPlansModal?.();
                return;
              }
              logoFileInputRef.current?.click();
            }}
            onTriggerImportSubtitles={() => subtitleFileInputRef.current?.click()}
            onTriggerImportImageOverlay={handleTriggerImportImageOverlay}
            importNotice={mediaPoolImportNotice}
            onOpenFullMediaLibrary={() => {
              setDvRightPanelMode('inspector');
              setIsInspectorCollapsed(false);
              setRightTab('media');
              setBottomBrowserTab('media');
              setLeftTool('media');
            }}
            mediaCounts={mediaCounts}
            isSavingMedia={isSavingMedia}
            isLoadingLibrary={isLoadingLibrary}
            universalTracks={universalTracks}
            activeTargetTrackId={activeTargetTrackId}
            onChangeTargetTrackId={setActiveTargetTrackId}
            onAddUniversalTrack={() => handleAddUniversalTrack()}
            onAddMediaToUniversalTrack={handleAddMediaToUniversalTrack}
            onAddAudioToUniversalTrack={(trackId, audioId) => {
              const audioItem = voiceAudioLibrary.find((a) => a.id === audioId);
              if (!audioItem) return;
              handleInsertVoiceLibraryClip(`uni:${trackId}`, audioItem, simTimeSec);
            }}
          />
                }
                transitionsNode={
                  <StudioTransitionsPanel
                    cuts={allVisualCuts}
                    selectedCut={selectedVisualCut}
                    onSelectCut={setSelectedVisualCut}
                    onApplyTransition={handleApplyCutTransition}
                    onApplyToAllCuts={handleApplyTransitionToAllCuts}
                    onPreviewCut={(cutSec) => handleSeekSimulation(cutSec, { explicit: true })}
                  />
                }
                titlesEditorNode={
                  <StudioDaVinciTextEditorPanel
                    textOverlays={textOverlays}
                    selectedTextId={selectedTextOverlayId}
                    currentTimeSec={simTimeSec}
                    onSelectText={(id) => {
                      setSelectedTextOverlayId(id);
                      if (id) {
                        setSelectedImageOverlayId(null);
                        setSelectedAudioClip(null);
                        setSelectedCanvasElementId(null);
                      }
                    }}
                    onAddText={(initial) => handleAddTextOverlay(initial)}
                    onUpdateText={handleUpdateTextOverlay}
                    onDuplicateText={handleDuplicateTextOverlay}
                    onRemoveText={handleRemoveTextOverlay}
                    onSeek={(sec) => handleSeekSimulation(sec, { explicit: true })}
                  />
                }
                voiceAudioLibrary={voiceAudioLibrary}
                activeVoiceAudioId={activeVoiceAudioId}
                onTriggerImportAudio={handleStoreAudioFromMediaPool}
                onInsertAudioClip={(item) => {
                  handleSmartDropPoolItem(
                    { kind: 'audio', id: item.id, label: item.name, durationSec: item.durationSec },
                    0
                  );
                }}
                onOpenAudioInspector={() => {
                  setDvRightPanelMode('inspector');
                  setIsInspectorCollapsed(false);
                  setRightTab('media');
                  setBottomBrowserTab('audio');
                  setMobileStudioTab('inspector');
                }}
                onAddTextTemplate={(text, patch) => {
                  const createdId = handleAddTextOverlay(text);
                  if (createdId && patch) {
                    handleUpdateTextOverlay(createdId, patch);
                  }
                  setDvRightPanelMode('inspector');
                  setIsInspectorCollapsed(false);
                }}
                selectedTextOverlay={
                  selectedTextOverlayId
                    ? textOverlays.find((t) => t.id === selectedTextOverlayId) || null
                    : null
                }
                onUpdateTextOverlay={handleUpdateTextOverlay}
                subtitleCues={activeSubtitleCues}
                onTriggerImportSubtitles={() => subtitleFileInputRef.current?.click()}
                onOpenSubtitleDrawer={() => setIsSubtitleDrawerOpen(true)}
                onSeek={(sec) => handleSeekSimulation(sec, { explicit: true })}
                bgVeilOpacity={bgVeilOpacity}
                onChangeBgVeilOpacity={setBgVeilOpacity}
                bgBlackBackdrop={bgBlackBackdrop}
                onToggleBgBlackBackdrop={() => setBgBlackBackdrop((v) => !v)}
                textShadowBoost={textShadowBoost}
                onChangeTextShadowBoost={setTextShadowBoost}
                textOutlineGlowEnabled={textOutlineGlowEnabled}
                onToggleTextOutlineGlow={() => setTextOutlineGlowEnabled((v) => !v)}
                bypassColorGrading={bypassColorGrading}
                onToggleBypassColorGrading={() => setBypassColorGrading((v) => !v)}
                onOpenEffectsInspector={() => {
                  setDvRightPanelMode('inspector');
                  setIsInspectorCollapsed(false);
                  setRightTab('effects');
                  setMobileStudioTab('inspector');
                }}
                bgImageMotion={bgImageMotion}
                bgMotionStyle={bgMotionStyle}
                onToggleBgImageMotion={setBgImageMotion}
                onSelectBgMotionStyle={setBgMotionStyle}
                allBackgroundCards={allBackgroundCards}
                activeBgId={bgId}
                favoriteBgIds={favoriteBgIds}
                onToggleFavoriteBgId={toggleFavoriteBgId}
                onSelectSingleBg={(id, kind) => {
                  setBgId(id);
                  markBgRecent(id);
                  if (kind === 'video') setDurationMode('match_video');
                  if (isQuizMode) setQuizUseCustomBackdrop(true);
                  if (isVoiceNoteMode) {
                    setVoiceNoteConfig((prev) =>
                      prev.backdropMode === 'media' ? prev : { ...prev, backdropMode: 'media' }
                    );
                  }
                }}
                onTriggerUploadMedia={() => mediaFileInputRef.current?.click()}
                contentMode={contentMode}
                onChangeContentMode={(mode) => {
                  setContentMode(mode);
                  setPlanRestrictionNotice(null);
                }}
                activeFormatId={videoFormatId}
                onSelectFormat={(id) => setVideoFormatId(id)}
                onOpenSurahPicker={() => setIsSurahPickerOpen(true)}
                onOpenContentInspector={() => {
                  setDvRightPanelMode('inspector');
                  setIsInspectorCollapsed(false);
                  setActiveTab('verses_audio');
                  setRightTab('content');
                  setMobileStudioTab('inspector');
                }}
                colorGrading={colorGrading}
                customColorPresets={customColorPresets}
                onApplyColorPreset={handleApplyColorPreset}
                onResetColorGrading={handleResetColorGrading}
                onOpenColorInspector={() => {
                  setDvRightPanelMode('inspector');
                  setIsInspectorCollapsed(false);
                  setRightTab('color');
                  setMobileStudioTab('inspector');
                }}
              />
            </div>
          </div>
        )}

        {/* Drag-resize splitter: Library <-> Central Monitor */}
        {!studioLayout.isLibraryCollapsed && (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Redimensionner la bibliothèque"
            onPointerDown={(e) => startPaneResize('library', e)}
            className="hidden lg:block studio-split-handle-x shrink-0"
          />
        )}

        {/* Zone 4: Central Video Monitor (dominant viewport) */}
        <div
          className={`${
            mobileStudioTab === 'monitor' ? 'flex flex-1' : 'hidden'
          } lg:flex flex-1 min-w-0 min-h-0 flex-col overflow-hidden bg-[#09090b]`}
        >
          <div className="flex-1 min-h-0 flex flex-col">
            <StudioLiveMonitor
              canvasRef={simCanvasRef}
              isPcMode={isPcMode}
              format={activeFormat}
              onSelectFormat={(id) => setVideoFormatId(id)}
              qualityId={videoQualityId}
              onSelectQuality={(id) => setVideoQualityId(id)}
              ayahs={
                isVoiceNoteMode
                  ? isVoiceNoteQuranSource
                    ? voiceNoteSlicedPlan && voiceNoteSlicedPlan.ayahs.length > 0
                      ? voiceNoteSlicedPlan.ayahs
                      : videoSequence
                    : voiceNoteTimeline.segments.map((seg) => ({
                        num: seg.index + 1,
                        ar: '',
                        tr: '',
                        fr: voiceNoteConfig.messageText,
                      }))
                  : videoSequence
              }
              timeline={activeTimeline}
              surahName={
                isVoiceNoteMode
                  ? isVoiceNoteQuranSource
                    ? primarySurahMeta.name
                    : activeVoiceAudio?.name || 'Note Audio'
                  : isQuizMode
                  ? quizTitle || 'Quiz Islam'
                  : selectedSurahs.length > 0
                  ? primarySurahMeta.name
                  : ''
              }
              surahNumber={selectedSurahs.length > 0 ? primarySurahMeta.number : 0}
              startAyah={primaryNormalizedRange.startAyah}
              endAyah={primaryNormalizedRange.endAyah}
              selectedSurahsCount={selectedSurahs.length}
              reciterName={selectedReciter.name}
              activeMediaKind={activeMediaKind}
              activeMediaUrl={activeMediaUrl}
              bgSlideshowUrls={activeSlideshowUrls}
              bgSlideshowTimingMode={bgSlideshowTimingMode}
              bgSlideshowIntervalSec={bgSlideshowIntervalSec}
              bgSlideshowTransitionMode={bgSlideshowTransitionMode}
              bgSlideshowTransitionDurationSec={bgSlideshowTransitionDurationSec}
              logoImageUrl={planRules.allowCustomLogo ? customLogoUrl : null}
              isLightSurface={isLightSurface}
              bgSurfaceColor={bgSurfaceColor}
              bgVeilOpacity={bgVeilOpacity}
              bgBlackBackdrop={bgBlackBackdrop}
              bgBrightness={bgBrightness}
              bgSharpness={bgSharpness}
              bgContrast={bgContrast}
              bgImageMotion={bgImageMotion}
              bgMotionStyle={bgMotionStyle}
              textShadowBoost={textShadowBoost}
              arabicTextColor={arabicTextColor}
              phoneticsTextColor={phoneticsTextColor}
              frenchTextColor={frenchTextColor}
              textOutlineGlowEnabled={textOutlineGlowEnabled}
              textOutlineColor={textOutlineColor}
              textOutlineWidth={textOutlineWidth}
              textGlowIntensity={textGlowIntensity}
              showArabic={showArabic}
              useTajweed={useTajweed}
              showPhonetics={showPhonetics}
              showFrench={showFrench}
              showSurahHeader={
                showSurahHeader && (isQuizMode || isVoiceNoteMode || selectedSurahs.length > 0)
              }
              textScale={textScale}
              flowMode={flowMode}
              customOverlayText={!isVoiceNoteMode && !isQuizMode ? customOverlayText : undefined}
              customOverlayMode={customOverlayMode}
              customOverlayPosition={customOverlayPosition}
              customOverlayDiscretion={customOverlayDiscretion}
              simStatus={simStatus}
              simTimeSec={simTimeSec}
              isLoadingVerses={isSourceBusy}
              voiceEffectStatusText={
                isVoiceNoteMode && !isVoiceNoteQuranSource && isApplyingVoiceEffect
                  ? `Application de « ${
                      getVoiceEffectPreset(voiceNoteConfig.voiceEffectId).label
                    } »… ${Math.max(0, Math.min(100, Math.round(voiceEffectProgress)))}%`
                  : null
              }
              customRenderFrame={
                isVoiceNoteMode
                  ? voiceNoteCustomRenderFrame
                  : isQuizMode
                  ? quizCustomRenderFrame
                  : (ctx2d, atSec, frameOpts) => {
                      const baseDur = rawBaseDurationRef.current;
                      const v1Track = universalTracksRef.current.find(
                        (t) => t.id === BUILTIN_TRACK_V1_ID
                      );
                      const v1Meta = v1Track
                        ? reflowBuiltinContinuityElements(v1Track.elements || [], baseDur)
                        : null;
                      const v1BeforeSec = v1Meta?.beforeTotalSec || 0;
                      const hasNoBase = baseDur <= 0.05;
                      const outsideBase =
                        hasNoBase ||
                        (Boolean(v1Meta) &&
                          (atSec < v1BeforeSec || atSec >= v1BeforeSec + baseDur));
                      if (outsideBase) {
                        ctx2d.fillStyle = '#090a0d';
                        ctx2d.fillRect(0, 0, frameOpts.width, frameOpts.height);
                        if (hasNoBase && universalTracksRef.current.every((t) => (t.elements || []).length === 0)) {
                          ctx2d.save();
                          ctx2d.fillStyle = 'rgba(205, 212, 224, 0.52)';
                          ctx2d.font = `600 ${Math.round(frameOpts.width * 0.036)}px 'Plus Jakarta Sans', system-ui, sans-serif`;
                          ctx2d.textAlign = 'center';
                          ctx2d.textBaseline = 'middle';
                          ctx2d.fillText(
                            'Projet vierge',
                            frameOpts.width / 2,
                            frameOpts.height / 2 - Math.round(frameOpts.height * 0.025)
                          );
                          ctx2d.fillStyle = 'rgba(155, 163, 178, 0.5)';
                          ctx2d.font = `400 ${Math.round(frameOpts.width * 0.024)}px 'Plus Jakarta Sans', system-ui, sans-serif`;
                          ctx2d.fillText(
                            'Glissez une image, vidéo ou audio depuis Importer',
                            frameOpts.width / 2,
                            frameOpts.height / 2 + Math.round(frameOpts.height * 0.02)
                          );
                          ctx2d.restore();
                        }
                      } else if (simLayoutRef.current && simTimelineRef.current) {
                        const baseFrameAtSec = Math.max(
                          0,
                          Math.min(baseDur, atSec - v1BeforeSec)
                        );
                        renderVideoCanvasFrame(
                          ctx2d,
                          simLayoutRef.current,
                          simTimelineRef.current,
                          baseFrameAtSec,
                          frameOpts
                        );
                      }
                      if (universalTracksRef.current.length > 0) {
                        renderUniversalTracksVisualsOnCanvas(
                          ctx2d,
                          universalTracksRef.current,
                          universalMediaCacheRef.current,
                          atSec,
                          frameOpts.width,
                          frameOpts.height
                        );
                      }
                    }
              }
              animateBackgroundWhenIdle={isQuizMode}
              segmentCount={(() => {
                const baseCount = isVoiceNoteMode
                  ? isVoiceNoteQuranSource
                    ? voiceNoteSlicedPlan && voiceNoteSlicedPlan.ayahs.length > 0
                      ? voiceNoteSlicedPlan.ayahs.length
                      : videoSequence.length
                    : activeVoiceAudio
                    ? voiceNoteTimeline.segments.length
                    : 0
                  : isQuizMode
                  ? quizOrderedSteps.length
                  : videoSequence.length;
                return hasAnyTimelineElements ? Math.max(1, baseCount) : baseCount;
              })()}
              onTogglePlay={handleToggleSimulationPlay}
              onSeek={(sec) => handleSeekSimulation(sec, { explicit: true })}
              onJumpToSegmentIndex={(idx) =>
                handleJumpToSegmentIndex(idx, { explicit: true })
              }
              onDetectedVideoDurationSec={(durSec) => {
                if (!activeCustomMedia || activeCustomMedia.kind !== 'video') return;
                if (
                  !activeCustomMedia.durationSec ||
                  Math.abs(activeCustomMedia.durationSec - durSec) > 0.5
                ) {
                  const targetId = activeCustomMedia.id;
                  setCustomMedia((prev) =>
                    prev.map((m) => (m.id === targetId ? { ...m, durationSec: durSec } : m))
                  );
                }
              }}
              onMediaElementsChange={(media) => {
                simMediaRef.current = media;
              }}
              onLayoutReady={({ layout, renderOpts }) => {
                simLayoutRef.current = layout;
                simRenderOptsRef.current = renderOpts;
              }}
              downloadState={downloadState}
              onStartDownload={startDirectDownload}
              onCancelDownload={handleCancelDownload}
              onDirectLinkClicked={() => markBackgroundVideoDownloaded()}
              onShareVideo={handleSharePreparedVideo}
              showWatermark={planRules.hasWatermark}
              planId={planRules.id}
              userEmail={userEmail}
              planName={planRules.name}
              remainingVideos={remainingCountOrNull}
              monthlyLimit={monthlyLimitOrNull}
              requiresAuth={requiresAuth}
              onRequestAuth={onOpenAuth}
              onRequestUpgrade={onOpenPlansModal}
              subtitleCues={activeSubtitleCues}
              subtitleStyle={subtitleStyle}
              liveSubtitleInterimText={liveSubtitleInterimText}
              onOpenSubtitleDrawer={() => setIsSubtitleDrawerOpen(true)}
              colorGrading={colorGrading}
              bypassColorGrading={bypassColorGrading}
              onToggleBypassColorGrading={() => setBypassColorGrading((v) => !v)}
              showGridOverlay={showGridOverlay}
              onToggleGridOverlay={() => setShowGridOverlay((v) => !v)}
              showSafeZones={showSafeZones}
              onToggleSafeZones={() => setShowSafeZones((v) => !v)}
              canvasZoomPct={canvasZoomPct}
              onChangeCanvasZoomPct={setCanvasZoomPct}
              audioMuted={audioMuted}
              onToggleAudioMute={() => setAudioMuted((v) => !v)}
              audioVolumePct={audioVolumePct}
              onChangeAudioVolumePct={(pct) => {
                setAudioVolumePct(pct);
                if (pct > 0 && audioMuted) setAudioMuted(false);
              }}
              compactNleMode={true}
              imageOverlays={imageOverlays}
              selectedImageOverlayId={selectedImageOverlayId}
              onSelectImageOverlay={(id) => {
                setSelectedImageOverlayId(id);
                if (id) {
                  setSelectedTextOverlayId(null);
                  setSelectedAudioClip(null);
                  setSelectedCanvasElementId(null);
                }
              }}
              onUpdateImageOverlay={handleUpdateImageOverlay}
              onRemoveImageOverlay={handleRemoveImageOverlay}
              onOverlayImagesChange={(map) => {
                overlayImagesMapRef.current = map;
              }}
              textOverlays={textOverlays}
              selectedTextOverlayId={selectedTextOverlayId}
              onSelectTextOverlay={(id) => {
                setSelectedTextOverlayId(id);
                if (id) {
                  setSelectedImageOverlayId(null);
                  setSelectedAudioClip(null);
                  setSelectedCanvasElementId(null);
                }
              }}
              onAddTextOverlay={handleAddTextOverlay}
              onUpdateTextOverlay={handleUpdateTextOverlay}
              onRemoveTextOverlay={handleRemoveTextOverlay}
              editableBuiltinTexts={
                isVoiceNoteMode
                  ? {
                      header: voiceNoteConfig.headerLabel || '',
                      main_text: voiceNoteConfig.messageText || '',
                      footer: voiceNoteConfig.footerLabel || '',
                    }
                  : isQuizMode
                  ? { header: quizTitle || '' }
                  : { custom_overlay: customOverlayText || '' }
              }
              onUpdateBuiltinText={(id, nextText) => {
                if (isVoiceNoteMode) {
                  if (id === 'header') {
                    setVoiceNoteConfig((prev) => ({ ...prev, headerLabel: nextText }));
                  } else if (id === 'main_text') {
                    setVoiceNoteConfig((prev) => ({ ...prev, messageText: nextText }));
                  } else if (id === 'footer') {
                    setVoiceNoteConfig((prev) => ({ ...prev, footerLabel: nextText }));
                  }
                } else if (isQuizMode) {
                  if (id === 'header') {
                    setQuizTitle(nextText);
                  }
                } else if (id === 'custom_overlay') {
                  setCustomOverlayText(nextText);
                  if (nextText.trim()) setIsCustomOverlayOpen(true);
                }
              }}
              studioMode={isVoiceNoteMode ? 'voice_note' : isQuizMode ? 'quiz' : 'quran'}
              voiceNoteLayoutStyle={voiceNoteConfig.layoutStyle}
              voiceNoteTextPosition={voiceNoteConfig.textPosition}
              hasVoiceHeader={Boolean(voiceNoteConfig.headerLabel?.trim())}
              hasVoiceFooter={Boolean(voiceNoteConfig.footerLabel?.trim())}
              hasVoiceMessage={
                Boolean(voiceNoteConfig.messageText?.trim()) || isVoiceNoteQuranSource
              }
              canvasElements={canvasElements}
              isCanvasEditMode={isCanvasEditMode}
              onToggleCanvasEditMode={() => setIsCanvasEditMode((v) => !v)}
              selectedCanvasElementId={selectedCanvasElementId}
              onSelectCanvasElement={(id) => {
                setSelectedCanvasElementId(id);
                if (id) {
                  setSelectedImageOverlayId(null);
                  setSelectedTextOverlayId(null);
                  setSelectedAudioClip(null);
                }
              }}
              onUpdateCanvasElement={handleUpdateCanvasElement}
              onResetCanvasElements={handleResetCanvasElements}
              onUpdateSubtitleStyle={handleUpdateSubtitleStyle}
            />
          </div>
        </div>

        {/* Drag-resize splitter: Central Monitor <-> Right Contextual Inspector */}
        {!isInspectorCollapsed && (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Redimensionner l’inspecteur"
            onPointerDown={(e) => startPaneResize('inspector', e)}
            className="hidden lg:block studio-split-handle-x shrink-0"
          />
        )}

        {/* Zone 5: Right Contextual Inspector Panel (properties, effects, grading, export) */}
        {!isInspectorCollapsed && (
          <div
            style={{ ['--studio-insp-w' as string]: `${studioLayout.inspectorWidthPx}px` }}
            className={`${
              mobileStudioTab === 'inspector' ? 'flex flex-1 min-h-0' : 'hidden'
            } lg:flex lg:flex-none lg:w-[var(--studio-insp-w)] shrink-0 border-l border-[#23252d] bg-[#121317] flex-col overflow-hidden`}
          >
            <div className="shrink-0 h-[36px] px-3 border-b border-[#23252d] bg-[#14151a] flex items-center justify-between gap-2 select-none">
              <span className="text-[11px] font-semibold tracking-wide text-[#e5e7eb] truncate">
                {dvRightPanelMode === 'titles'
                  ? 'Titres & animations'
                  : dvRightPanelMode === 'transitions'
                  ? 'Transitions'
                  : dvRightPanelMode === 'deliver'
                  ? 'Exporter'
                  : 'Inspecteur'}
              </span>
              <button
                type="button"
                data-testid="studio-back-to-media-btn"
                aria-label="Masquer l’inspecteur"
                onClick={() => {
                  setIsInspectorCollapsed(true);
                  setDvRightPanelMode('inspector');
                }}
                className="w-6 h-6 rounded text-[#8e95a3] hover:text-white hover:bg-[#1e2027] flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            {dvRightPanelMode === 'titles' && (
              <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                <StudioDaVinciTextEditorPanel
                  textOverlays={textOverlays}
                  selectedTextId={selectedTextOverlayId}
                  currentTimeSec={simTimeSec}
                  onSelectText={(id) => {
                    setSelectedTextOverlayId(id);
                    if (id) {
                      setSelectedImageOverlayId(null);
                      setSelectedAudioClip(null);
                      setSelectedCanvasElementId(null);
                    }
                  }}
                  onAddText={(initial) => handleAddTextOverlay(initial)}
                  onUpdateText={handleUpdateTextOverlay}
                  onDuplicateText={handleDuplicateTextOverlay}
                  onRemoveText={handleRemoveTextOverlay}
                  onSeek={(sec) => handleSeekSimulation(sec, { explicit: true })}
                />
              </div>
            )}

            {dvRightPanelMode === 'transitions' && (
              <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                <StudioTransitionsPanel
                  cuts={allVisualCuts}
                  selectedCut={selectedVisualCut}
                  onSelectCut={setSelectedVisualCut}
                  onApplyTransition={handleApplyCutTransition}
                  onApplyToAllCuts={handleApplyTransitionToAllCuts}
                  onPreviewCut={(cutSec) => handleSeekSimulation(cutSec, { explicit: true })}
                />
              </div>
            )}

            {dvRightPanelMode === 'deliver' && (
              <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                <StudioDaVinciExportPanel
                  projectTitle={topSummaryLabel}
                  format={activeFormat}
                  onSelectFormat={(id) => setVideoFormatId(id)}
                  qualityId={videoQualityId}
                  onSelectQuality={(id) => setVideoQualityId(id)}
                  totalDurationSec={activeTimeline.totalDurationSec || 1}
                  planId={planRules.id}
                  userEmail={userEmail}
                  requiresAuth={requiresAuth}
                  remainingVideos={remainingCountOrNull}
                  downloadState={downloadState}
                  hasPlayableContent={hasPlayableContent}
                  isLoadingSource={isSourceBusy}
                  onStartDownload={startDirectDownload}
                  onCancelDownload={handleCancelDownload}
                  onDirectLinkClicked={() => markBackgroundVideoDownloaded()}
                  onShareVideo={handleSharePreparedVideo}
                  onRequestAuth={onOpenAuth}
                  onRequestUpgrade={onOpenPlansModal}
                  subtitleCues={activeSubtitleCues}
                  canvasRef={simCanvasRef}
                />
              </div>
            )}

            <div className={dvRightPanelMode === 'inspector' ? 'flex-1 min-h-0 flex flex-col overflow-hidden' : 'hidden'}>

        {/* Inspector body inside left slot */}
        <StudioRightInspector
          activeTab={rightTab}
          onChangeTab={(t) => {
            setRightTab(t);
            setActiveTab(t === 'content' ? 'verses_audio' : 'style_bg');
            if (t === 'media') {
              setLeftTool(
                bottomBrowserTab === 'transitions'
                  ? 'transitions'
                  : bottomBrowserTab === 'effects'
                  ? 'animations'
                  : bottomBrowserTab === 'audio'
                  ? 'audio'
                  : 'media'
              );
            } else if (t === 'adjustments') {
              setLeftTool('presets_lut');
            } else {
              setLeftTool(t);
            }
            scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          tier={inspectorTier}
          onChangeTier={setInspectorTier}
          scrollContainerRef={scrollContainerRef}
          isCollapsed={isInspectorCollapsed}
          requiresAuth={requiresAuth}
          planRules={planRules}
          remainingCountOrNull={remainingCountOrNull}
          monthlyLimitOrNull={monthlyLimitOrNull}
          isQuizMode={isQuizMode}
          isVoiceNoteMode={isVoiceNoteMode}
          contentMode={contentMode}
          onChangeContentMode={(mode) => {
            setContentMode(mode);
            setPlanRestrictionNotice(null);
          }}
          formatId={videoFormatId}
          onSelectFormat={(id) => setVideoFormatId(id)}
          planRestrictionNotice={planRestrictionNotice}
          onDismissPlanNotice={() => setPlanRestrictionNotice(null)}
          onOpenAuth={onOpenAuth}
          onOpenPlansModal={onOpenPlansModal}
          selectedSurahs={selectedSurahs}
          playlistSummaryLabel={playlistSummaryLabel}
          isLoadingVerses={isLoadingVerses}
          onOpenSurahPicker={openSurahPicker}
          onApplySurahCompilation={applySurahCompilation}
          onUpdateSurahRange={updateSurahRange}
          onMoveSurahItem={moveSurahItem}
          onRemoveSurahItem={removeSurahItem}
          reciterId={reciterId}
          selectedReciter={selectedReciter}
          onSelectReciter={(r) => {
            setReciterId(r.id);
            onSyncReciter?.(r);
          }}
          quizTitle={quizTitle}
          onChangeQuizTitle={setQuizTitle}
          quizQuestions={quizQuestions}
          onApplyQuizPack={applyQuizPack}
          onAddQuizBankQuestion={addQuizBankQuestion}
          onAddBlankQuizQuestion={addBlankQuizQuestion}
          onUpdateQuizQuestion={updateQuizQuestionItem}
          onMoveQuizQuestion={moveQuizQuestionItem}
          onRemoveQuizQuestion={removeQuizQuestionItem}
          quizThinkSec={quizThinkSec}
          onChangeQuizThinkSec={setQuizThinkSec}
          quizRevealSec={quizRevealSec}
          onChangeQuizRevealSec={setQuizRevealSec}
          quizShowExplanation={quizShowExplanation}
          onToggleQuizShowExplanation={() => setQuizShowExplanation((v) => !v)}
          quizSoundEnabled={quizSoundEnabled}
          onToggleQuizSoundEnabled={() => setQuizSoundEnabled((v) => !v)}
          onJumpToQuizQuestion={handleJumpToQuizQuestion}
          quizNarrator={quizNarrator}
          onChangeQuizNarrator={setQuizNarrator}
          onPreviewQuizNarration={handlePreviewQuizNarration}
          previewingNarrationId={previewingNarrationId}
          onJumpToQuizStepId={handleJumpToQuizStepId}
          onAutoFillQuiz={handleAutoFillQuiz}
          onAutoFillSingleQuestion={handleAutoFillSingleQuestion}
          onApplyParsedQuizQuestions={handleApplyParsedQuizQuestions}
          onApplyParsedQuizScript={handleApplyParsedQuizScript}
          voicePreviewError={voicePreviewError}
          onClearVoicePreviewError={() => setVoicePreviewError(null)}
          allQuizDesigns={allQuizDesigns}
          activeQuizDesign={activeQuizDesign}
          onSelectQuizDesign={handleSelectQuizDesign}
          onChangeActiveQuizDesign={handleChangeActiveQuizDesign}
          onSaveAsNewQuizDesign={handleSaveAsNewQuizDesign}
          onDeleteCustomQuizDesign={handleDeleteCustomQuizDesign}
          voiceAudioLibrary={voiceAudioLibrary}
          activeVoiceAudioId={activeVoiceAudio?.id || null}
          isImportingVoiceAudio={isImportingVoiceAudio}
          voiceAudioImportError={voiceAudioImportError}
          onImportVoiceAudioFile={handleImportVoiceAudioFile}
          onSelectVoiceAudioId={(id) => {
            stopSimulationPlayback();
            setSimStatus('idle');
            setSimTimeSec(0);
            hasExplicitPlaybackSeekRef.current = false;
            setActiveVoiceAudioId(id);
          }}
          onRemoveVoiceAudioId={handleRemoveVoiceAudioId}
          onClearVoiceImportError={() => setVoiceAudioImportError(null)}
          voiceNoteConfig={voiceNoteConfig}
          onChangeVoiceNoteConfig={setVoiceNoteConfig}
          voiceNoteUsesMediaBackdrop={voiceNoteUsesMediaBackdrop}
          customMediaCount={visibleCustomMedia.length}
          onUseImportedMediaForBackdrop={handleUseImportedMediaForBackdrop}
          onTriggerMediaImport={() => mediaFileInputRef.current?.click()}
          activeVoiceTotalRawSec={activeVoiceTotalRawSec}
          activeVoiceRawPeaks={activeVoiceRawPeaks}
          activeVoiceIntervals={activeVoiceIntervals}
          onChangeVoiceIntervals={handleChangeVoiceIntervals}
          isDecodingVoiceQuranPeaks={isDecodingVoiceQuranPeaks}
          isApplyingVoiceEffect={isApplyingVoiceEffect}
          voiceEffectProgress={voiceEffectProgress}
          voiceEffectError={voiceEffectError}
          onClearVoiceEffectError={() => setVoiceEffectError(null)}
          simTimeSec={simTimeSec}
          flowMode={flowMode}
          onChangeFlowMode={setFlowMode}
          isLandscape={activeFormat.aspectLabel !== '9:16'}
          showArabic={showArabic}
          onToggleShowArabic={() => setShowArabic((v) => !v)}
          useTajweed={useTajweed}
          onToggleUseTajweed={() => setUseTajweed((v) => !v)}
          showPhonetics={showPhonetics}
          onToggleShowPhonetics={() => setShowPhonetics((v) => !v)}
          showFrench={showFrench}
          onToggleShowFrench={() => setShowFrench((v) => !v)}
          showSurahHeader={showSurahHeader}
          onToggleShowSurahHeader={() => setShowSurahHeader((v) => !v)}
          textScale={textScale}
          onChangeTextScale={setTextScale}
          paceMultiplier={paceMultiplier}
          onChangePaceMultiplier={setPaceMultiplier}
          activePreviewThumbUrl={activePreviewThumbUrl}
          colorGrading={colorGrading}
          onUpdateColorGrading={updateColorGradingWithHistory}
          onApplyColorPreset={handleApplyColorPreset}
          onResetColorGrading={handleResetColorGrading}
          customColorPresets={customColorPresets}
          onSaveCustomColorPreset={handleSaveCustomColorPreset}
          onDeleteCustomColorPreset={handleDeleteCustomColorPreset}
          bypassColorGrading={bypassColorGrading}
          onToggleBypassColorGrading={() => setBypassColorGrading((v) => !v)}
          bgBrightness={bgBrightness}
          onChangeBgBrightness={setBgBrightness}
          bgSharpness={bgSharpness}
          onChangeBgSharpness={setBgSharpness}
          bgContrast={bgContrast}
          onChangeBgContrast={setBgContrast}
          activeMediaKind={activeMediaKind}
          isLightSurface={isLightSurface}
          textColorOverride={textColorOverride}
          onChangeTextColorOverride={(val) => {
            setTextColorOverride(val);
            setArabicTextColor(null);
            setPhoneticsTextColor(null);
            setFrenchTextColor(null);
          }}
          bgBlackBackdrop={bgBlackBackdrop}
          onToggleBlackBackdrop={() => {
            setBgBlackBackdrop((prev) => {
              const next = !prev;
              if (next && bgVeilOpacity < 0.35) {
                setBgVeilOpacity(0.45);
              }
              return next;
            });
          }}
          textShadowBoost={textShadowBoost}
          onToggleTextShadowBoost={() => setTextShadowBoost((v) => !v)}
          bgVeilOpacity={bgVeilOpacity}
          onChangeBgVeilOpacity={setBgVeilOpacity}
          colorTarget={colorTarget}
          onChangeColorTarget={setColorTarget}
          arabicTextColor={arabicTextColor}
          phoneticsTextColor={phoneticsTextColor}
          frenchTextColor={frenchTextColor}
          hasCustomTextColors={hasCustomTextColors}
          activeTargetColorHex={activeTargetColorHex}
          onApplyCustomTextColor={applyCustomTextColor}
          onResetAllCustomTextColors={() => {
            setArabicTextColor(null);
            setPhoneticsTextColor(null);
            setFrenchTextColor(null);
          }}
          textOutlineGlowEnabled={textOutlineGlowEnabled}
          onToggleTextOutlineGlow={() => {
            setTextOutlineGlowEnabled((prev) => {
              const next = !prev;
              if (next && !textOutlineColor) {
                setTextOutlineColor(
                  isLightSurface && !bgBlackBackdrop ? '#1D4ED8' : '#FBBF24'
                );
              }
              return next;
            });
          }}
          textOutlineColor={textOutlineColor}
          onChangeTextOutlineColor={(hex) => {
            setTextOutlineColor(hex);
            setTextOutlineGlowEnabled(true);
          }}
          textOutlineWidth={textOutlineWidth}
          onChangeTextOutlineWidth={setTextOutlineWidth}
          textGlowIntensity={textGlowIntensity}
          onChangeTextGlowIntensity={setTextGlowIntensity}
          customLogoUrl={customLogoUrl}
          customLogoName={customLogoName}
          isSavingLogo={isSavingLogo}
          onTriggerLogoUpload={() => {
            if (!planRules.allowCustomLogo) {
              setPlanRestrictionNotice(
                'L’ajout de votre propre logo est disponible à partir du forfait Basique (3 000 FCFA/mois).'
              );
              onOpenPlansModal?.();
              return;
            }
            logoFileInputRef.current?.click();
          }}
          onRemoveCustomLogo={handleRemoveCustomLogo}
          customOverlayText={customOverlayText}
          onChangeCustomOverlayText={setCustomOverlayText}
          customOverlayMode={customOverlayMode}
          onChangeCustomOverlayMode={setCustomOverlayMode}
          customOverlayPosition={customOverlayPosition}
          onChangeCustomOverlayPosition={setCustomOverlayPosition}
          customOverlayDiscretion={customOverlayDiscretion}
          onChangeCustomOverlayDiscretion={setCustomOverlayDiscretion}
          isCustomOverlayOpen={isCustomOverlayOpen}
          onToggleCustomOverlayOpen={() => setIsCustomOverlayOpen((v) => !v)}
          subtitleCues={activeSubtitleCues}
          subtitleStyle={subtitleStyle}
          onChangeSubtitleStyle={handleUpdateSubtitleStyle}
          onOpenSubtitleDrawer={() => setIsSubtitleDrawerOpen(true)}
          canvasElements={canvasElements}
          onUpdateCanvasElement={handleUpdateCanvasElement}
          onResetCanvasElements={handleResetCanvasElements}
          isCanvasEditMode={isCanvasEditMode}
          onToggleCanvasEditMode={() => setIsCanvasEditMode((v) => !v)}
          selectedCanvasElementId={selectedCanvasElementId}
          onSelectCanvasElement={setSelectedCanvasElementId}
          defaultVideoScriptText={activeVideoScriptText}
          hasAudioForSubtitles={subtitleVadAudioSource.hasAudio}
          autoSyncSubtitlesOnPaste={autoSyncSubtitlesOnPaste}
          onToggleAutoSyncSubtitlesOnPaste={handleToggleAutoSyncSubtitlesOnPaste}
          onSyncScriptToSubtitles={handleSyncScriptToSubtitles}
          onCancelScriptSync={handleCancelScriptSync}
          scriptSyncStatus={scriptSyncStatus}
          hasCachedAiWords={hasCachedAiWords}
          onJumpToMedia={() => {
            setIsInspectorCollapsed(false);
            setRightTab('media');
            setBottomBrowserTab('media');
            setLeftTool('media');
          }}
          onJumpToAudio={() => {
            setIsInspectorCollapsed(false);
            setRightTab('media');
            setBottomBrowserTab('audio');
            setLeftTool('audio');
          }}
          mediaBrowserProps={{
            browserTab: bottomBrowserTab,
            onChangeBrowserTab: (bt) => {
              setBottomBrowserTab(bt);
              setLeftTool(
                bt === 'transitions'
                  ? 'transitions'
                  : bt === 'effects'
                  ? 'animations'
                  : bt === 'audio'
                  ? 'audio'
                  : 'media'
              );
            },
            timeline: activeTimeline,
            onSeek: (sec) => handleSeekSimulation(sec, { explicit: true }),
            isQuizMode,
            quizBgId,
            onChangeQuizBgId: (id) => {
              setQuizUseCustomBackdrop(false);
              setQuizBgId(id);
            },
            quizBgName: activeQuizAnimatedBg.name,
            bgId,
            onSelectSingleBg: (id, kind) => {
              setBgId(id);
              markBgRecent(id);
              if (kind === 'video') {
                setDurationMode('match_video');
              }
              if (isQuizMode) {
                setQuizUseCustomBackdrop(true);
              }
              if (isVoiceNoteMode) {
                setVoiceNoteConfig((prev) =>
                  prev.backdropMode === 'media' ? prev : { ...prev, backdropMode: 'media' }
                );
              }
            },
            bgSlideshowEnabled,
            onToggleSlideshowEnabled: (enabled) => {
              setBgSlideshowEnabled(enabled);
              if (
                enabled &&
                bgSlideshowIds.length === 0 &&
                imageBackgroundLookup.has(bgId)
              ) {
                setBgSlideshowIds([bgId]);
              }
              if (enabled && isQuizMode) {
                setQuizUseCustomBackdrop(true);
              }
              if (enabled && isVoiceNoteMode) {
                setVoiceNoteConfig((prev) =>
                  prev.backdropMode === 'media' ? prev : { ...prev, backdropMode: 'media' }
                );
              }
            },
            bgSlideshowIds,
            onChangeSlideshowIds: setBgSlideshowIds,
            resolvedSlideshowItems,
            bgSlideshowTimingMode,
            onChangeSlideshowTimingMode: setBgSlideshowTimingMode,
            bgSlideshowIntervalSec,
            onChangeSlideshowIntervalSec: setBgSlideshowIntervalSec,
            bgSlideshowTransitionMode,
            onChangeSlideshowTransitionMode: setBgSlideshowTransitionMode,
            bgSlideshowTransitionDurationSec,
            onChangeSlideshowTransitionDurationSec: setBgSlideshowTransitionDurationSec,
            transitionCategoryFilter,
            onChangeTransitionCategoryFilter: setTransitionCategoryFilter,
            bgImageMotion,
            onToggleBgImageMotion: () => setBgImageMotion((v) => !v),
            bgMotionStyle,
            onSelectBgMotionStyle: (id) => {
              setBgMotionStyle(id);
              if (!bgImageMotion) setBgImageMotion(true);
            },
            mediaFilter: bgFilter,
            onChangeMediaFilter: setBgFilter,
            mediaSearchQuery,
            onChangeMediaSearchQuery: setMediaSearchQuery,
            mediaViewMode,
            onChangeMediaViewMode: setMediaViewMode,
            visibleBackgroundCards,
            mediaCounts,
            favoriteBgIds,
            onToggleFavoriteBgId: toggleFavoriteBgId,
            onRemoveCustomMedia: handleRemoveCustomMedia,
            onTriggerUploadMedia: () => mediaFileInputRef.current?.click(),
            isSavingMedia,
            isLoadingLibrary,
            activeCustomVideoDurationSec:
              activeCustomMedia?.kind === 'video'
                ? activeCustomMedia.durationSec || 0
                : undefined,
            durationMode,
            onChangeDurationMode: setDurationMode,
            baseTimelineDurationSec: baseTimeline.totalDurationSec,
            activeMediaKind,
            colorGrading,
            customPresets: customColorPresets,
            onApplyColorPreset: handleApplyColorPreset,
            simStatus,
            simTimeSec,
            extraAudioTracks,
            targetAudioTrackId,
            onChangeTargetAudioTrackId: setTargetAudioTrackId,
            onCreateNewAudioTrack: () => handleAddExtraAudioTrack('rain_soft', { empty: true }),
            onInsertSfxClip: handleInsertSfxClip,
            onInsertAmbientClip: handleInsertAmbientClip,
            onTriggerImportAudio: handleImportAudioForTrack,
            voiceAudioLibrary,
            onInsertVoiceLibraryClip: handleInsertVoiceLibraryClip,
            extraAudioImportError,
            onClearExtraAudioImportError: () => setExtraAudioImportError(null),
            onTriggerImportImageOverlay: handleTriggerImportImageOverlay,
            onInsertImageOverlay: handleInsertImageOverlay,
            imageOverlaysCount: imageOverlays.length,
            universalTracks,
            activeTargetTrackId,
            onChangeTargetTrackId: setActiveTargetTrackId,
            onAddUniversalTrack: () => handleAddUniversalTrack(),
            onAddMediaToUniversalTrack: handleAddMediaToUniversalTrack,
          }}
        />
            </div>
          </div>
        )}

        {/* Right-edge Stereo VU Meter (optional slim bar) */}
        {dvShowMixer && (
          <div className="hidden lg:flex shrink-0 min-h-0 border-l border-[#23252d]">
            <StudioDaVinciAudioMeter
              isPlaying={simStatus === 'playing'}
              muted={audioMuted}
              volumePct={audioVolumePct}
              onToggleMute={() => setAudioMuted((v) => !v)}
              onChangeVolumePct={(pct) => {
                setAudioVolumePct(pct);
                if (pct > 0 && audioMuted) setAudioMuted(false);
              }}
              audioPeaks={timelineAudioPeaks}
              currentTimeSec={simTimeSec}
              totalDurationSec={activeTimeline.totalDurationSec || 1}
            />
          </div>
        )}
      </div>

      {/* Horizontal Drag-Resize Splitter: Upper Stage <-> Bottom Timeline */}
      <div
        role="separator"
        aria-orientation="horizontal"
        aria-label="Redimensionner la timeline"
        onPointerDown={(e) => startPaneResize('timeline', e)}
        className="hidden lg:block studio-split-handle-y shrink-0"
      />

      {/* Bottom Multi-Track Timeline Dock (resizable 180–420px on desktop) */}
      <div
        style={{ ['--studio-tl-h' as string]: `${studioLayout.timelineHeightPx}px` }}
        className={`${
          mobileStudioTab === 'timeline' ? 'flex flex-1 min-h-0' : 'hidden'
        } lg:flex lg:flex-none lg:h-[var(--studio-tl-h)] shrink-0 flex-col overflow-hidden bg-[#101115]`}
      >
      <StudioBottomTimelineDock
        timeline={activeTimeline}
        simTimeSec={simTimeSec}
        onSeek={(sec) => handleSeekSimulation(sec, { explicit: true })}
        audioWaveformPeaks={timelineAudioPeaks}
        subtitleCues={activeSubtitleCues}
        onOpenSubtitleDrawer={() => setIsSubtitleDrawerOpen(true)}
        isQuizMode={isQuizMode}
        isVoiceNoteMode={isVoiceNoteMode}
        extraAudioTracks={extraAudioTracks}
        selectedAudioClip={selectedAudioClip}
        onSelectAudioClip={(sel) => {
          setSelectedAudioClip(sel);
          if (sel) {
            setSelectedImageOverlayId(null);
            setSelectedTextOverlayId(null);
          }
        }}
        onAddExtraAudioTrack={handleAddExtraAudioTrack}
        onUpdateExtraAudioTrack={handleUpdateExtraAudioTrack}
        onRemoveExtraAudioTrack={handleRemoveExtraAudioTrack}
        onImportAudioForTrack={handleImportAudioForTrack}
        onUpdateAudioClip={handleUpdateAudioClip}
        onDuplicateAudioClip={handleDuplicateAudioClip}
        onSplitAudioClip={handleSplitAudioClip}
        onRemoveAudioClip={handleRemoveAudioClip}
        onOpenAudioLibrary={(trackId) => {
          if (trackId) setTargetAudioTrackId(trackId);
          setDvRightPanelMode('inspector');
          setIsInspectorCollapsed(false);
          setRightTab('media');
          setBottomBrowserTab('audio');
          setLeftTool('audio');
        }}
        imageOverlays={imageOverlays}
        selectedImageOverlayId={selectedImageOverlayId}
        onSelectImageOverlay={(id) => {
          setSelectedImageOverlayId(id);
          if (id) {
            setSelectedAudioClip(null);
            setSelectedTextOverlayId(null);
          }
        }}
        onUpdateImageOverlay={handleUpdateImageOverlay}
        onDuplicateImageOverlay={handleDuplicateImageOverlay}
        onSplitImageOverlay={handleSplitImageOverlay}
        onRemoveImageOverlay={handleRemoveImageOverlay}
        onTriggerImportImageOverlay={handleTriggerImportImageOverlay}
        onOpenImageOverlayLibrary={() => {
          setDvRightPanelMode('inspector');
          setIsInspectorCollapsed(false);
          setRightTab('media');
          setBottomBrowserTab('media');
          setLeftTool('media');
        }}
        textOverlays={textOverlays}
        selectedTextOverlayId={selectedTextOverlayId}
        onSelectTextOverlay={(id) => {
          setSelectedTextOverlayId(id);
          if (id) {
            setSelectedAudioClip(null);
            setSelectedImageOverlayId(null);
          }
        }}
        onAddTextOverlay={handleAddTextOverlay}
        onUpdateTextOverlay={handleUpdateTextOverlay}
        onDuplicateTextOverlay={handleDuplicateTextOverlay}
        onSplitTextOverlay={handleSplitTextOverlay}
        onRemoveTextOverlay={handleRemoveTextOverlay}
        optionalTracks={optionalTimelineTracks}
        onToggleOptionalTrack={(key, visible) =>
          setOptionalTimelineTracks((prev) => ({
            ...prev,
            [key]: typeof visible === 'boolean' ? visible : !prev[key],
          }))
        }
        customOverlayText={customOverlayText}
        onJumpToTextOverlay={() => {
          setDvRightPanelMode('inspector');
          setIsInspectorCollapsed(false);
          setRightTab('effects');
          setIsCustomOverlayOpen(true);
          setLeftTool('logo_overlay');
        }}
        customLogoLabel={customLogoName}
        hasWatermark={planRules.hasWatermark}
        onJumpToLogo={() => {
          setDvRightPanelMode('inspector');
          setIsInspectorCollapsed(false);
          setRightTab('effects');
          setLeftTool('logo_overlay');
        }}
        activeColorPresetLabel={
          [...STUDIO_COLOR_PRESETS, ...customColorPresets].find(
            (p) => p.id === colorGrading.presetId
          )?.name || 'Personnalisé'
        }
        activeBgAnimationLabel={
          bgImageMotion
            ? QURAN_BACKGROUND_ANIMATIONS.find((a) => a.id === bgMotionStyle)?.label ||
              'Animé'
            : null
        }
        onJumpToFx={() => {
          setDvRightPanelMode('inspector');
          setIsInspectorCollapsed(false);
          setRightTab('media');
          setBottomBrowserTab('effects');
          setLeftTool('animations');
        }}
        markers={dvMarkers}
        onAddMarker={handleDvAddMarker}
        onRemoveMarker={handleDvRemoveMarker}
        universalTracks={universalTracks}
        activeTargetTrackId={activeTargetTrackId}
        selectedUniversalElement={selectedUniversalElement}
        hasClipboard={Boolean(timelineClipboard)}
        placementMode={universalPlacementMode}
        onChangePlacementMode={setUniversalPlacementMode}
        onSelectTargetTrack={setActiveTargetTrackId}
        onAddUniversalTrack={() => handleAddUniversalTrack()}
        onRenameUniversalTrack={handleRenameUniversalTrack}
        onUpdateUniversalTrack={handleUpdateUniversalTrack}
        onRemoveUniversalTrack={handleRemoveUniversalTrack}
        onSelectUniversalElement={(sel) => {
          setSelectedUniversalElement(sel);
          if (sel) {
            setSelectedAudioClip(null);
            setSelectedImageOverlayId(null);
            setSelectedTextOverlayId(null);
          }
        }}
        onAddElementToTrackRequest={handleAddElementToTrackRequest}
        onUpdateUniversalElement={handleUpdateUniversalElement}
        onMoveUniversalElementToTrack={handleMoveUniversalElementToTrack}
        onDuplicateUniversalElement={handleDuplicateUniversalElement}
        onSplitUniversalElement={handleSplitUniversalElement}
        baseDurationSec={rawActiveTimeline.totalDurationSec}
        activeBgMedia={
          activeMediaUrl && activeMediaKind !== 'solid'
            ? {
                url: activeMediaUrl,
                thumbUrl:
                  activeCustomMedia?.thumbUrl ||
                  activeVerticalBg?.thumbUrl ||
                  active4kBg?.thumbUrl ||
                  activeMediaUrl,
                kind: activeMediaKind,
              }
            : null
        }
        activeBgSlideshowUrls={activeSlideshowUrls}
        activeBgColor={bgSurfaceColor}
        onCopyUniversalElement={handleCopyUniversalElement}
        onPasteUniversalElement={handlePasteUniversalElement}
        onRemoveUniversalElement={handleRemoveUniversalElement}
        onReorderBuiltinElement={handleReorderBuiltinElement}
        selectedVisualCut={selectedVisualCut}
        onSelectVisualCut={(ref) => {
          setSelectedVisualCut(ref);
          setDvRightPanelMode('transitions');
          setIsInspectorCollapsed(false);
        }}
        onRemoveBaseContent={() => {
          stopSimulationPlayback();
          setSimStatus('idle');
          if (isVoiceNoteMode && !isVoiceNoteQuranSource) {
            setActiveVoiceAudioId(null);
            setModulatedVoiceState(null);
          } else if (isQuizMode) {
            setQuizQuestions([]);
          } else {
            setSelectedSurahs([]);
          }
          setSimTimeSec(0);
          setMediaPoolImportNotice('Élément de base retiré de la timeline.');
          window.setTimeout(() => setMediaPoolImportNotice(null), 2400);
        }}
        onConvertBaseVoiceToTrack={
          isVoiceNoteMode && !isVoiceNoteQuranSource && activeVoiceAudio
            ? () => {
                const audioItem = activeVoiceAudio;
                const existingAudioTrack = universalTracksRef.current.find(
                  (t) => !isBuiltinTrackId(t.id) && getTrackCategory(t) === 'audio'
                );
                const audioCount = universalTracksRef.current.filter(
                  (t) => !isBuiltinTrackId(t.id) && getTrackCategory(t) === 'audio'
                ).length;
                const destId =
                  existingAudioTrack?.id ||
                  `auto_audio_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
                const trackName = existingAudioTrack?.name || `Audio ${audioCount + 1}`;
                const cloned = cloneAudioBufferChannels(audioItem.buffer);
                const peaks =
                  audioItem.peaks && audioItem.peaks.length >= 6
                    ? audioItem.peaks
                    : extractWaveformPeaksFromAudioBuffer(audioItem.buffer, 48);
                const el = createTimelineElement({
                  kind: 'voice',
                  label: audioItem.name,
                  voiceAudioId: audioItem.id,
                  startSec: 0,
                  durationSec: audioItem.durationSec,
                  sourceDurationSec: audioItem.durationSec,
                  channels: cloned.channels,
                  sampleRate: cloned.sampleRate,
                  peaks,
                  volumePct: 90,
                  zIndex: 1,
                });
                setUniversalTracks((prev) => {
                  const withTrack = prev.some((t) => t.id === destId)
                    ? prev
                    : [
                        ...prev,
                        {
                          ...createUniversalTrack(trackName, prev.length),
                          id: destId,
                          name: trackName,
                        },
                      ];
                  return addElementToTrack(withTrack, destId, el);
                });
                setActiveVoiceAudioId(null);
                setModulatedVoiceState(null);
                setActiveTargetTrackId(destId);
                setSelectedUniversalElement({ trackId: destId, elementId: el.id });
                setMediaPoolImportNotice(`« ${audioItem.name} » déplacé sur ${trackName}.`);
                window.setTimeout(() => setMediaPoolImportNotice(null), 2600);
              }
            : undefined
        }
        onSmartDropPoolItem={handleSmartDropPoolItem}
        onDropPoolItemOnTrack={(trackId, item: StudioDraggedPoolItem, startSec) => {
          const isExtraTrack = extraAudioTracksRef.current.some((t) => t.id === trackId);
          const targetTrackObj =
            universalTracksRef.current.find((t) => t.id === trackId) ||
            (isBuiltinTrackId(trackId) ? { id: trackId, elements: [] } : null);
          const droppedKind: TimelineElementKind | null =
            item.kind === 'video'
              ? 'video'
              : item.kind === 'image' || item.kind === 'overlay' || item.kind === 'logo'
              ? 'image'
              : item.kind === 'audio'
              ? 'voice'
              : item.kind === 'subtitle'
              ? 'text'
              : null;
          if (
            droppedKind &&
            !isExtraTrack &&
            targetTrackObj &&
            !canAddKindToTrack(targetTrackObj, droppedKind)
          ) {
            handleSmartDropPoolItem(item, startSec);
            return;
          }
          if (droppedKind && isExtraTrack && droppedKind !== 'voice') {
            handleSmartDropPoolItem(item, startSec);
            return;
          }
          if (item.kind === 'video' || item.kind === 'image') {
            handleAddMediaToUniversalTrack(trackId, item.kind, {
              url: item.url,
              thumbUrl: item.thumbUrl,
              label: item.label,
              durationSec: item.durationSec,
              startSec,
            });
            return;
          }
          if (item.kind === 'overlay') {
            handleAddMediaToUniversalTrack(trackId, 'image', {
              url: item.url,
              label: item.label,
              durationSec: item.durationSec,
              startSec,
            });
            return;
          }
          if (item.kind === 'logo') {
            handleAddMediaToUniversalTrack(trackId, 'image', {
              url: item.url,
              label: item.label,
              durationSec: 5,
              startSec,
            });
            return;
          }
          if (item.kind === 'subtitle') {
            const el = createTimelineElement({
              kind: 'text',
              label: item.label,
              text: item.previewText || item.label,
              startSec,
              durationSec: 4,
              zIndex: 10,
            });
            setUniversalTracks((prev) =>
              addElementToTrack(ensureBuiltinTrack(prev, trackId), trackId, el)
            );
            setSelectedUniversalElement({ trackId, elementId: el.id });
            setSelectedAudioClip(null);
            setSelectedImageOverlayId(null);
            setSelectedTextOverlayId(null);
            return;
          }
          if (item.kind === 'audio') {
            const audioItem = voiceAudioLibrary.find((a) => a.id === item.id);
            if (!audioItem) return;
            if (isExtraTrack) {
              handleInsertVoiceLibraryClip(trackId, audioItem, startSec);
            } else {
              handleInsertVoiceLibraryClip(`uni:${trackId}`, audioItem, startSec);
            }
          }
        }}
      />
      </div>

      {/* Mobile bottom workspace switcher */}
      <nav
        aria-label="Vues du studio mobile"
        className="lg:hidden shrink-0 h-[44px] bg-[#0d0e12] border-t border-[#23252d] grid grid-cols-4 text-[10px] font-medium select-none"
      >
        {(
          [
            { id: 'monitor', label: 'Moniteur' },
            { id: 'library', label: 'Outils' },
            { id: 'inspector', label: 'Inspecteur' },
            { id: 'timeline', label: 'Timeline' },
          ] as const
        ).map((tab) => {
          const active = mobileStudioTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setMobileStudioTab(tab.id);
                if (tab.id === 'library') setIsLibraryCollapsed(false);
                if (tab.id === 'inspector') setIsInspectorCollapsed(false);
              }}
              className={`flex items-center justify-center border-t-2 transition-colors cursor-pointer ${
                active
                  ? 'border-[#c8a45d] text-[#dfc07a] bg-[#14151a]'
                  : 'border-transparent text-[#8e95a3]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      <StudioDaVinciShortcutsModal
        isOpen={dvShowShortcuts}
        onClose={() => setDvShowShortcuts(false)}
        proxyScalePct={dvProxyScalePct}
        onChangeProxyScale={setDvProxyScalePct}
        onClearPreviewCache={() => {
          overlayImagesMapRef.current.clear();
        }}
        commands={[
          { id: 'save', label: 'Sauvegarder le projet', category: 'Projet', keys: 'Ctrl + S', onRun: handleManualSaveDraft },
          { id: 'marker', label: 'Ajouter un marqueur à la tête de lecture', category: 'Timeline', keys: 'M', onRun: () => handleDvAddMarker(simTimeSec) },
          { id: 'add_text', label: 'Ajouter un calque texte / titre', category: 'Titres', keys: 'T', onRun: () => { handleAddTextOverlay('Nouveau titre'); setDvRightPanelMode('titles'); setIsInspectorCollapsed(false); } },
          { id: 'nudge', label: 'Déplacer le texte sélectionné au pixel', category: 'Édition', keys: 'Flèches (Shift = rapide)' },
          { id: 'export', label: 'Ouvrir l’espace Export / Livraison', category: 'Export', keys: 'E', onRun: () => handleDvSelectWorkspacePage('deliver') },
          { id: 'color', label: 'Ouvrir l’étalonnage Couleur', category: 'Couleur', keys: 'C', onRun: () => handleDvSelectWorkspacePage('color') },
          { id: 'audio', label: 'Ouvrir la bibliothèque Audio & SFX', category: 'Audio', keys: 'A', onRun: () => handleDvSelectWorkspacePage('audio') },
          { id: 'fullscreen', label: 'Basculer le plein écran', category: 'Affichage', keys: 'F11', onRun: handleDvToggleFullscreen },
          { id: 'shortcuts', label: 'Ouvrir cette palette de commandes', category: 'Général', keys: 'Ctrl + K' },
        ]}
      />

      {/* Multi-Surah Picker Overlay */}
      {isSurahPickerOpen && (
        <div
          className="fixed inset-0 z-[10060] bg-[#1F2421]/30 backdrop-blur-sm flex items-center justify-center p-3"
          onClick={() => setIsSurahPickerOpen(false)}
        >
          <div
            data-testid="studio-multi-surah-picker-modal"
            className="w-full max-w-lg max-h-[85vh] studio-surface-stacked rounded-3xl p-4 sm:p-5 flex flex-col gap-3 text-[#1F2421]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#1F2421]">
                Sourates ({draftPickerSurahNums.length})
              </h3>
              <button
                type="button"
                onClick={() => setIsSurahPickerOpen(false)}
                aria-label="Fermer la sélection des sourates"
                className="w-8 h-8 rounded-full studio-pill-raised flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-[#1F2421]" />
              </button>
            </div>

            <div className="shrink-0 p-1 rounded-full studio-well-inset">
              <div className="relative">
                <Search className="w-4 h-4 text-[#565C58] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={surahQuery}
                  onChange={(e) => setSurahQuery(e.target.value)}
                  placeholder="Rechercher..."
                  className="w-full h-9 pl-9 pr-4 rounded-full studio-input-inset text-xs text-[#1F2421] placeholder:text-[#787E7A]"
                />
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar divide-y divide-[#D4D1C8] rounded-2xl studio-input-inset p-1">
              {filteredSurahs.map((s) => {
                const checked = draftPickerSurahNums.includes(s.number);
                return (
                  <button
                    key={s.number}
                    type="button"
                    data-testid={`surah-picker-option-${s.number}`}
                    aria-pressed={checked}
                    onClick={() => toggleDraftSurah(s.number)}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left cursor-pointer transition-colors ${
                      checked
                        ? 'bg-[#DBEAFE] text-[#1E3A8A]'
                        : 'hover:bg-[#DFDDD5]/70 text-[#1F2421]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                          checked
                            ? 'bg-[#2563EB] border-[#1D4ED8] text-white'
                            : 'border-[#B8B5AC] bg-[#F2F0EA]'
                        }`}
                      >
                        {checked && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                      <span className="text-xs font-semibold truncate">
                        {s.number}. {s.name}
                      </span>
                    </div>
                    <span className="font-arabic text-base text-[#1D4ED8] shrink-0 pl-2" dir="rtl">
                      {s.arabicName}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              data-testid="surah-picker-confirm-btn"
              onClick={confirmSurahPicker}
              className="shrink-0 w-full h-11 rounded-full studio-pill-mint font-bold text-xs cursor-pointer transition-all"
            >
              Valider ({draftPickerSurahNums.length})
            </button>
          </div>
        </div>
      )}

      <SubtitleStudioDrawer
        isOpen={isSubtitleDrawerOpen}
        onClose={() => setIsSubtitleDrawerOpen(false)}
        cues={activeSubtitleCues}
        onChangeCues={handleUpdateActiveSubtitleCues}
        style={subtitleStyle}
        onChangeStyle={handleUpdateSubtitleStyle}
        currentTimeSec={simTimeSec}
        totalDurationSec={activeTimeline.totalDurationSec}
        onSeek={(sec) => handleSeekSimulation(sec, { explicit: true })}
        vadAudioSource={subtitleVadAudioSource}
        onLiveInterimTextChange={setLiveSubtitleInterimText}
        defaultScriptText={activeVideoScriptText}
        onSyncScriptToSubtitles={handleSyncScriptToSubtitles}
        onCacheRecognizedCues={handleCacheRecognizedCues}
        hasCachedAiWords={hasCachedAiWords}
        scriptSyncStatus={scriptSyncStatus}
        onCancelScriptSync={handleCancelScriptSync}
        autoSyncOnPaste={autoSyncSubtitlesOnPaste}
        onToggleAutoSyncOnPaste={handleToggleAutoSyncSubtitlesOnPaste}
      />
    </div>
  );
};