import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  X,
  Film,
  BookOpen,
  Headphones,
  Image as ImageIcon,
  Sparkles,
  Check,
  Search,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Loader2,
  Upload,
  Video,
  Trash2,
  Plus,
  Layers,
  Lock,
  Crown,
  HelpCircle,
  ChevronLeft,
  Shuffle,
  Clock,
  AudioLines,
  MessageSquareQuote,
  Captions,
} from 'lucide-react';
import {
  QuizQuestionItem,
  getQuestionsByPackId,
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
import { QuizAnimatedBgPicker } from './video-studio/QuizAnimatedBgPicker';
import { QuizBuilderPanel } from './video-studio/QuizBuilderPanel';
import {
  autoFillSingleQuestion,
  fillBlankQuizQuestions,
  generateAutoFillQuestions,
  getSuggestedQuizTitleForCategory,
} from '../utils/quizAutoFill';
import { QuizCategoryId } from '../data/islamicQuizBank';
import { QuizDesignPanel } from './video-studio/QuizDesignPanel';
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
  formatTimeMMSS,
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
  QURAN_IMAGE_TRANSITIONS,
  QURAN_TRANSITION_CATEGORIES,
  QuranBackgroundAnimationId,
  QuranSlideshowTimingMode,
  QuranTransitionCategory,
  QuranTransitionSelectionMode,
  clampSlideshowIntervalSec,
  clampSlideshowTransitionDurationSec,
  getQuranTransitionLabel,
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
  formatStudioBytes,
  loadStudioBgPreferences,
  loadStudioMediaLibrary,
  optimizeStudioLogoFile,
  saveStudioBgPreferences,
  saveStudioMediaFile,
  STUDIO_GLOW_OUTLINE_SWATCHES,
  STUDIO_TEXT_COLOR_SWATCHES,
  StudioTextColorTarget,
  clampBackgroundAdjustment,
} from '../utils/studioMediaLibrary';
import { StudioTemplateGrid } from './video-studio/StudioTemplateGrid';
import { VoiceNoteBuilderPanel } from './video-studio/VoiceNoteBuilderPanel';
import { VoiceNoteDesignPanel } from './video-studio/VoiceNoteDesignPanel';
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
  extractWaveformPeaksFromVerseBuffers,
  importAndSaveVoiceAudioFile,
  isSupportedVoiceAudioFile,
  isVoiceNotePhotoTheme,
  loadSavedVoiceAudioLibrary,
  normalizeVoiceNoteConfig,
  sliceDecodedSequenceByTimeIntervals,
} from '../utils/voiceNoteUtils';
import {
  SubtitleStudioDrawer,
  VadAudioSourceInfo,
} from './video-studio/SubtitleStudioDrawer';
import {
  DEFAULT_SUBTITLE_STYLE,
  SubtitleCue,
  SubtitleStyleConfig,
  decodeAudioBufferFromMediaUrl,
  detectSpeechSegmentsFromAudioBuffer,
  detectSpeechSegmentsFromDecodedSequence,
  extract16kSliceFromAudioBuffer,
  extract16kSlicesFromDecodedSequence,
} from '../utils/subtitleUtils';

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
  initialBgId = 'mobile_noir_minimal',
  onSyncReciter,
  currentUser = null,
  subscriptionStatus = null,
  onOpenAuth,
  onOpenPlansModal,
  onRefreshSubscription,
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
          return { ...DEFAULT_SUBTITLE_STYLE, ...parsed.style };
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

  // Multi-Surah Playlist State
  const [selectedSurahs, setSelectedSurahs] = useState<StudioSurahSelection[]>(() => {
    const num = initialSurahNum || 1;
    const meta = getSurahMeta(num);
    const start = Math.max(1, Math.min(meta.numberOfAyahs, initialStartAyah || 1));
    const rawEnd =
      start === 1 && meta.numberOfAyahs <= 15
        ? meta.numberOfAyahs
        : Math.min(meta.numberOfAyahs, start + 4);
    const enforced = enforceVerseRangeForPlan(start, rawEnd, meta.numberOfAyahs, planRules.id, userEmail);
    return [{ id: makeSelectionId(num), surahNumber: num, startAyah: enforced.startAyah, endAyah: enforced.endAyah }];
  });
  const [loadedSurahs, setLoadedSurahs] = useState<Record<number, LoadedStudioSurah>>({});
  const [loadingSurahNums, setLoadingSurahNums] = useState<number[]>([]);
  const [reciterId, setReciterId] = useState<string>(initialReciter?.id || 'mishary');

  // Background Selection + Persistent Media Library
  const [customMedia, setCustomMedia] = useState<CustomBackgroundMedia[]>([]);
  const [isLoadingLibrary, setIsLoadingLibrary] = useState<boolean>(false);
  const [isSavingMedia, setIsSavingMedia] = useState<boolean>(false);
  const customMediaRef = useRef<CustomBackgroundMedia[]>([]);
  customMediaRef.current = customMedia;

  const [bgId, setBgId] = useState<string>(() => {
    const prefs = loadStudioBgPreferences();
    if (prefs.bgId) return prefs.bgId;
    if (
      STUDIO_SOLID_BACKGROUNDS.some((s) => s.id === initialBgId) ||
      MOBILE_VERTICAL_BACKGROUNDS.some((b) => b.id === initialBgId) ||
      STUDIO_4K_BACKGROUNDS.some((b) => b.id === initialBgId)
    ) {
      return initialBgId;
    }
    return 'mobile_noir_minimal';
  });
  const [quizBgId, setQuizBgId] = useState<string>(() => {
    const prefs = loadStudioBgPreferences();
    return resolveValidQuizBgId(prefs.quizBgId);
  });
  const [bgFilter, setBgFilter] = useState<'all' | 'custom' | 'noir' | 'blanc' | '4k'>('all');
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
  const logoFileInputRef = useRef<HTMLInputElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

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
        for (const prev of customMediaRef.current) {
          try {
            URL.revokeObjectURL(prev.url);
            if (prev.thumbUrl) URL.revokeObjectURL(prev.thumbUrl);
          } catch {}
        }
        setCustomMedia(items);
        const prefs = loadStudioBgPreferences();
        if (prefs.bgId) {
          const matchedCustom = items.find((m) => m.id === prefs.bgId);
          const existsInBuiltIn =
            STUDIO_SOLID_BACKGROUNDS.some((s) => s.id === prefs.bgId) ||
            MOBILE_VERTICAL_BACKGROUNDS.some((b) => b.id === prefs.bgId) ||
            STUDIO_4K_BACKGROUNDS.some((b) => b.id === prefs.bgId);
          if (matchedCustom || existsInBuiltIn) {
            setBgId(prefs.bgId);
            if (matchedCustom?.kind === 'video') {
              setDurationMode('match_video');
            }
          }
        }
      })
      .finally(() => {
        if (active) setIsLoadingLibrary(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen]);

  // Load saved imported voice audios when studio opens
  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    loadSavedVoiceAudioLibrary()
      .then((items) => {
        if (!active || items.length === 0) return;
        setVoiceAudioLibrary(items);
        setActiveVoiceAudioId((prev) =>
          prev && items.some((a) => a.id === prev) ? prev : items[0].id
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isOpen]);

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
  ]);

  // Initialize selection strictly on closed -> open transition
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      const num = initialSurahNum || 1;
      const meta = getSurahMeta(num);
      const start = Math.max(1, Math.min(meta.numberOfAyahs, initialStartAyah || 1));
      const rawEnd =
        start === 1 && meta.numberOfAyahs <= 15
          ? meta.numberOfAyahs
          : Math.min(meta.numberOfAyahs, start + 4);
      const enforced = enforceVerseRangeForPlan(start, rawEnd, meta.numberOfAyahs, planRules.id, userEmail);
      setSelectedSurahs([
        { id: makeSelectionId(num), surahNumber: num, startAyah: enforced.startAyah, endAyah: enforced.endAyah },
      ]);
      setReciterId(initialReciter?.id || 'mishary');
      setPlanRestrictionNotice(null);
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, initialSurahNum, initialStartAyah, initialReciter?.id, planRules.id, userEmail]);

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

  const isSlideshowActive =
    !isQuizMode &&
    (!isVoiceNoteMode || voiceNoteUsesMediaBackdrop) &&
    bgSlideshowEnabled &&
    resolvedSlideshowItems.length > 0;

  const activeSlideshowUrls = useMemo(
    () => (isSlideshowActive ? resolvedSlideshowItems.map((it) => it.url) : []),
    [isSlideshowActive, resolvedSlideshowItems]
  );

  const isVoiceNoteSolidTheme =
    isVoiceNoteMode && !voiceNoteUsesMediaBackdrop;

  const activeMediaKind: 'video' | 'image' | 'solid' = isQuizMode || isVoiceNoteSolidTheme
    ? 'solid'
    : isSlideshowActive
    ? 'image'
    : activeCustomMedia
    ? activeCustomMedia.kind
    : activeVerticalBg || active4kBg
    ? 'image'
    : 'solid';
  const activeMediaUrl: string | null = isQuizMode || isVoiceNoteSolidTheme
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

  const visibleBackgroundCards = useMemo(() => {
    const customCards = customMedia.map((m) => ({
      id: m.id,
      name: m.name,
      url: m.url,
      thumbUrl: m.thumbUrl || m.url,
      kind: m.kind,
      durationSec: m.durationSec,
      isCustom: true,
    }));
    const verticalCards = MOBILE_VERTICAL_BACKGROUNDS.map((b) => ({
      id: b.id,
      name: b.name,
      url: b.url,
      thumbUrl: b.thumbUrl,
      category: b.category,
      kind: 'image' as const,
      isCustom: false,
    }));
    const fourKCards = STUDIO_4K_BACKGROUNDS.map((b) => ({
      id: b.id,
      name: b.name,
      url: b.url,
      thumbUrl: b.thumbUrl,
      kind: 'image' as const,
      isCustom: false,
    }));

    if (bgFilter === 'custom') return customCards;
    if (bgFilter === 'noir') return verticalCards.filter((b) => b.category === 'noir');
    if (bgFilter === 'blanc') return verticalCards.filter((b) => b.category === 'blanc');
    if (bgFilter === '4k') return fourKCards;
    return [...customCards, ...verticalCards, ...fourKCards];
  }, [bgFilter, customMedia]);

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
      voiceAudioLibrary.find((a) => a.id === activeVoiceAudioId) ||
      voiceAudioLibrary[0] ||
      null,
    [voiceAudioLibrary, activeVoiceAudioId]
  );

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
      if (!activeVoiceAudio) return null;
      const baseDecoded: DecodedVerseBuffer[] = [
        {
          ayahNum: 1,
          buffer: activeVoiceAudio.buffer,
          trimStartSec: 0,
          effectiveDurationSec: activeVoiceAudio.durationSec,
        },
      ];
      if (activeVoiceIntervals.length === 0) {
        const fullTl = buildVoiceNoteTimeline(activeVoiceAudio.durationSec, paceMultiplier);
        return {
          decodedItems: baseDecoded,
          timeline: fullTl,
          ayahs: [{ num: 1, ar: '', tr: '', fr: voiceNoteConfig.messageText }],
          peaks: activeVoiceAudio.peaks,
          liveEnvelope: extractLiveAudioEnvelopeFromAudioBuffer(
            activeVoiceAudio.buffer,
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
    activeVoiceIntervals,
    paceMultiplier,
    voiceNoteConfig.messageText,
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
    return isVoiceNoteQuranSource
      ? timeline
      : buildVoiceNoteTimeline(activeVoiceAudio?.durationSec || 12, paceMultiplier);
  }, [
    voiceNoteSlicedPlan,
    isVoiceNoteQuranSource,
    timeline,
    activeVoiceAudio?.durationSec,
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
        : activeVoiceAudio?.peaks || [],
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
      renderVoiceNoteCanvasFrame(ctx, voiceNoteRenderConfig, voiceNoteTimeline, tSec, opts);
    };
  }, [isVoiceNoteMode, voiceNoteRenderConfig, voiceNoteTimeline]);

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
      ].join('~'),
    [
      isVoiceNoteQuranSource,
      sequenceSignature,
      reciterId,
      activeVoiceIntervalsSig,
      voiceNoteTimeline.totalDurationSec,
      activeVoiceAudio?.id,
      voiceNoteConfig,
    ]
  );

  const activeTimeline = isVoiceNoteMode
    ? voiceNoteTimeline
    : isQuizMode
    ? quizTimeline
    : timeline;
  simTimelineRef.current = activeTimeline;

  const activeSubtitleTrackKey = useMemo(() => {
    if (isVoiceNoteMode) {
      return isVoiceNoteQuranSource
        ? 'voice_quran'
        : activeVoiceAudio?.id || 'voice_default';
    }
    if (isQuizMode) return 'quiz';
    if (activeCustomMedia?.kind === 'video') return `video_${activeCustomMedia.id}`;
    return 'quran';
  }, [
    isVoiceNoteMode,
    isVoiceNoteQuranSource,
    activeVoiceAudio?.id,
    isQuizMode,
    activeCustomMedia?.id,
    activeCustomMedia?.kind,
  ]);

  const activeSubtitleCues = useMemo(
    () => subtitleCuesByKey[activeSubtitleTrackKey] || [],
    [subtitleCuesByKey, activeSubtitleTrackKey]
  );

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
      setSubtitleCuesByKey((prev) => ({
        ...prev,
        [activeSubtitleTrackKey]: nextCues,
      }));
    },
    [activeSubtitleTrackKey]
  );

  const handleUpdateSubtitleStyle = useCallback((patch: Partial<SubtitleStyleConfig>) => {
    setSubtitleStyle((prev) => ({ ...prev, ...patch }));
  }, []);

  const subtitleSignature = useMemo(() => {
    if (!subtitleStyle.enabled || !subtitleStyle.burnIntoExport || activeSubtitleCues.length === 0) {
      return 'sub0';
    }
    return [
      subtitleStyle.fontSize,
      subtitleStyle.contrast,
      subtitleStyle.position,
      ...activeSubtitleCues.map((c) => `${c.startSec}-${c.endSec}:${c.text}`),
    ].join('|');
  }, [subtitleStyle, activeSubtitleCues]);

  const subtitleVadAudioSource: VadAudioSourceInfo = useMemo(() => {
    if (isVoiceNoteMode && !isVoiceNoteQuranSource) {
      if (activeVoiceAudio) {
        return {
          label: activeVoiceAudio.name || 'Audio téléphone',
          hasAudio: true,
          totalDurationSec: voiceNoteTimeline.totalDurationSec,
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
        detectSpeechSegments: async () => [],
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
        detectSpeechSegments: async (vadOpts) => {
          const { items, tl } = await decodeQuranVoiceItems();
          return detectSpeechSegmentsFromDecodedSequence(items, tl, paceMultiplier, vadOpts);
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
      detectSpeechSegments: async (vadOpts) => {
        const { items, tl } = await resolveDefaultBuffers();
        if (items.length === 0) return [];
        return detectSpeechSegmentsFromDecodedSequence(items, tl, paceMultiplier, vadOpts);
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
    };
  }, [isQuizMode, quizRenderConfig, quizTimeline]);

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
          : `voice__${activeVoiceAudio?.id || 'none'}__${paceMultiplier}__${activeVoiceIntervalsSig}`
        : isQuizMode
        ? `quiz__${quizSignature}__${paceMultiplier}`
        : `${sequenceSignature}__${reciterId}__${durationMode}__${targetCustomVideoDurationSec}`,
    [
      isVoiceNoteMode,
      isVoiceNoteQuranSource,
      activeVoiceAudio?.id,
      activeVoiceIntervalsSig,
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
    if (simMediaRef.current.bgVideo) {
      try {
        simMediaRef.current.bgVideo.pause();
      } catch {}
    }
  }, []);

  // Stops ONLY inline preview simulation when closing/unmounting Studio;
  // background downloads intentionally keep running across site navigation.
  const stopAllMedia = useCallback(() => {
    stopSimulationPlayback();
    stopNarrationPreviewAudio();
    setPreviewingNarrationId(null);
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch {}
      audioCtxRef.current = null;
    }
  }, [stopSimulationPlayback]);

  // Reset audio cache & simulation position when sequence/quiz or reciter changes
  useEffect(() => {
    stopSimulationPlayback();
    decodedBuffersRef.current = [];
    decodedSimKeyRef.current = '';
    hasExplicitPlaybackSeekRef.current = false;
    setMeasuredDurations([]);
    setQuizMeasuredSpeechDurations({});
    setVoiceQuranPeaks([]);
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
      ].join('|'),
    [
      currentSimKey,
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
    ]
  );

  // Invalidate a previously completed export only when user modifies settings in-studio
  useEffect(() => {
    if (
      prevConfigSignatureRef.current !== null &&
      prevConfigSignatureRef.current !== configSignature
    ) {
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
        setBgId(added[0].id);
        setBgFilter('custom');
        const addedImages = added.filter((m) => m.kind === 'image');
        if (addedImages.length >= 2) {
          // Multiple photos uploaded at once -> activate Multi-Images slideshow automatically
          setBgSlideshowEnabled(true);
          setBgSlideshowIds((prev) => [
            ...prev,
            ...addedImages.map((m) => m.id),
          ]);
        } else if (bgSlideshowEnabled && addedImages.length === 1) {
          setBgSlideshowIds((prev) => [...prev, addedImages[0].id]);
        }
        if (added[0].kind === 'video' && addedImages.length < 2) {
          setDurationMode('match_video');
        }
        setVoiceNoteConfig((prev) =>
          prev.backdropMode === 'media' ? prev : { ...prev, backdropMode: 'media' }
        );

        // If user imported a video in Note Audio mode without an audio yet, extract its audio track automatically
        if (
          added[0].kind === 'video' &&
          isVoiceNoteMode &&
          !isVoiceNoteQuranSource &&
          !activeVoiceAudio
        ) {
          let firstVideoFile: File | null = null;
          for (let i = 0; i < fileList.length; i++) {
            const candidate = fileList.item(i);
            if (
              candidate &&
              (candidate.type.startsWith('video/') ||
                /\.(mp4|mov|webm|m4v|ogv|mkv)$/i.test(candidate.name))
            ) {
              firstVideoFile = candidate;
              break;
            }
          }
          if (firstVideoFile) {
            importAndSaveVoiceAudioFile(firstVideoFile, audioCtxRef.current)
              .then((imported) => {
                setVoiceAudioLibrary((prev) => [
                  imported,
                  ...prev.filter((it) => it.id !== imported.id),
                ]);
                setActiveVoiceAudioId(imported.id);
              })
              .catch(() => {
                // Ignore silently if video has no audio track
              });
          }
        }
      }
    } finally {
      setIsSavingMedia(false);
      e.target.value = '';
    }
  };

  const handleUseImportedMediaForBackdrop = useCallback(() => {
    const images = customMedia.filter((m) => m.kind === 'image');
    if (images.length >= 2) {
      setBgSlideshowEnabled(true);
      setBgSlideshowIds(images.map((m) => m.id));
      setBgId(images[0].id);
    } else if (customMedia.length > 0) {
      setBgSlideshowEnabled(false);
      setBgId(customMedia[0].id);
      if (customMedia[0].kind === 'video') {
        setDurationMode('match_video');
      }
    }
    setBgFilter('custom');
    setVoiceNoteConfig((prev) =>
      prev.backdropMode === 'media' ? prev : { ...prev, backdropMode: 'media' }
    );
  }, [customMedia]);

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
    if (bgId === id) setBgId('mobile_noir_minimal');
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
  }, [stopSimulationPlayback]);

  const handleRemoveVoiceAudioId = useCallback(
    (id: string) => {
      stopSimulationPlayback();
      setSimStatus('idle');
      setSimTimeSec(0);
      setVoiceAudioLibrary((prev) => {
        const next = prev.filter((it) => it.id !== id);
        if (activeVoiceAudioId === id) {
          setActiveVoiceAudioId(next[0]?.id || null);
        }
        return next;
      });
      setVoiceIntervalsByKey((prev) => {
        if (!prev[id]) return prev;
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
      deleteSavedVoiceAudio(id).catch(() => {});
    },
    [activeVoiceAudioId, stopSimulationPlayback]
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
      if (isVoiceNoteModeRef.current) {
        renderVoiceNoteCanvasFrame(
          ctx2d,
          voiceNoteRenderConfigRef.current,
          currentTl,
          atSec,
          frameOpts
        );
      } else if (isQuizModeRef.current) {
        renderQuizCanvasFrame(
          ctx2d,
          quizRenderConfigRef.current,
          currentTl,
          atSec,
          frameOpts
        );
      } else if (layout) {
        renderVideoCanvasFrame(ctx2d, layout, currentTl, atSec, frameOpts);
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

      const handle = scheduleContinuousAudioSequence(
        ctx,
        decoded,
        segStarts,
        segDurs,
        offsetSec,
        [ctx.destination],
        paceMultiplier
      );
      playbackHandleRef.current = handle;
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
          return;
        }
        if (nowMs - lastCanvasDrawMs >= 15) {
          lastCanvasDrawMs = nowMs;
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

    const startOffset = resolveSimulationStartOffset({
      simStatus,
      simTimeSec,
      hasExplicitSeek: hasExplicitPlaybackSeekRef.current,
    });
    if (startOffset === 0 && simTimeSec !== 0) {
      setSimTimeSec(0);
      drawSimFrameAt(0);
    }

    if (isVoiceNoteMode && !isVoiceNoteQuranSource && activeVoiceAudio) {
      const voiceDecoded: DecodedVerseBuffer[] =
        voiceNoteSlicedPlan && voiceNoteSlicedPlan.decodedItems.length > 0
          ? voiceNoteSlicedPlan.decodedItems
          : [
              {
                ayahNum: 1,
                buffer: activeVoiceAudio.buffer,
                trimStartSec: 0,
                effectiveDurationSec: activeVoiceAudio.durationSec,
              },
            ];
      const targetTl =
        voiceNoteSlicedPlan && voiceNoteSlicedPlan.timeline.totalDurationSec > 0
          ? voiceNoteSlicedPlan.timeline
          : voiceNoteTimeline;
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
    const voiceAudioPayload =
      isVoiceNoteMode && !isVoiceNoteQuranSource && activeVoiceAudio
        ? {
            ...cloneAudioBufferChannels(activeVoiceAudio.buffer),
            fileName: activeVoiceAudio.name,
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
      subtitleCues: activeSubtitleCues,
      subtitleStyle,
    });
  };

  const handleSharePreparedVideo = async () => {
    await sharePreparedBackgroundVideo();
  };

  if (!isOpen) return null;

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

  const switchTab = (tab: StudioTab) => {
    setActiveTab(tab);
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      data-testid="mobile-video-studio-modal"
      className="fixed inset-0 z-[10040] studio-paper-canvas text-[#1F2421] flex flex-col h-[100dvh] overflow-hidden"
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

      {/* Clean Minimal Top Bar */}
      <header className="shrink-0 flex items-center justify-between gap-4 px-4 md:px-6 pt-[calc(env(safe-area-inset-top)+0.55rem)] pb-2.5 border-b border-[#CECBC2] bg-[#EAE8E1]/95 backdrop-blur-sm shadow-[0_2px_10px_rgba(24,28,26,0.06)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl studio-pill-mint flex items-center justify-center shrink-0">
            <Film className="w-4 h-4 text-[#11221A]" />
          </div>
          <h2 className="text-sm md:text-[15px] font-bold tracking-tight text-[#1F2421] whitespace-nowrap truncate">
            Studio Le Sanctuaire
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            stopAllMedia();
            onClose();
          }}
          aria-label="Fermer le studio"
          className="w-9 h-9 rounded-full studio-pill-raised text-[#1F2421] flex items-center justify-center cursor-pointer shrink-0 transition-all"
        >
          <X className="w-4 h-4" />
        </button>
      </header>

      {/* Unified Workspace: Desktop Left Controls + Right Simulation | Mobile Top Simulation + Bottom Controls */}
      <div className="flex-1 min-h-0 flex flex-col md:grid md:grid-cols-[0.92fr_1.08fr] md:max-w-7xl md:w-full md:mx-auto md:gap-6 md:px-6 md:py-5 overflow-hidden">
        {/* Video Simulation & Direct Download Theater */}
        <div className="order-1 md:order-2 flex flex-col min-h-0">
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
                : primarySurahMeta.name
            }
            surahNumber={primarySurahMeta.number}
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
            showSurahHeader={showSurahHeader}
            textScale={textScale}
            flowMode={flowMode}
            customOverlayText={!isVoiceNoteMode && !isQuizMode ? customOverlayText : undefined}
            customOverlayMode={customOverlayMode}
            customOverlayPosition={customOverlayPosition}
            customOverlayDiscretion={customOverlayDiscretion}
            simStatus={simStatus}
            simTimeSec={simTimeSec}
            isLoadingVerses={
              isQuizMode || (isVoiceNoteMode && !isVoiceNoteQuranSource)
                ? false
                : isLoadingVerses
            }
            customRenderFrame={
              isVoiceNoteMode ? voiceNoteCustomRenderFrame : quizCustomRenderFrame
            }
            animateBackgroundWhenIdle={isQuizMode}
            segmentCount={
              isVoiceNoteMode
                ? isVoiceNoteQuranSource
                  ? voiceNoteSlicedPlan && voiceNoteSlicedPlan.ayahs.length > 0
                    ? voiceNoteSlicedPlan.ayahs.length
                    : videoSequence.length
                  : activeVoiceAudio
                  ? voiceNoteTimeline.segments.length
                  : 0
                : isQuizMode
                ? quizOrderedSteps.length
                : videoSequence.length
            }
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
            onDirectLinkClicked={() => {
              markBackgroundVideoDownloaded();
            }}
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
          />
        </div>

        {/* Left Controls Rail (Mode Coran / Quiz Islam + 2 Unified Tabs) */}
        <div className="order-2 md:order-1 flex-1 min-h-0 flex flex-col overflow-hidden md:rounded-3xl md:studio-surface-stacked bg-[#EAE8E1]/85">
          {/* Content Mode Switcher + Tab Track */}
          <div className="shrink-0 px-3 pt-3 pb-2 space-y-2">
            <div
              role="group"
              aria-label="Type de vidéo"
              className="grid grid-cols-3 items-center gap-1 p-1 rounded-full studio-well-inset"
            >
              <button
                type="button"
                data-testid="studio-mode-quran"
                aria-pressed={contentMode === 'quran'}
                onClick={() => {
                  setContentMode('quran');
                  setPlanRestrictionNotice(null);
                }}
                className={`min-h-[34px] px-2 rounded-full flex items-center justify-center gap-1.5 text-[11.5px] sm:text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  contentMode === 'quran'
                    ? 'studio-pill-mint'
                    : 'text-[#4F5551] hover:text-[#1F2421]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span>Coran</span>
              </button>

              <button
                type="button"
                data-testid="studio-mode-quiz"
                aria-pressed={isQuizMode}
                onClick={() => {
                  setContentMode('quiz');
                  setPlanRestrictionNotice(null);
                }}
                className={`min-h-[34px] px-2 rounded-full flex items-center justify-center gap-1.5 text-[11.5px] sm:text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  isQuizMode
                    ? 'studio-pill-mint'
                    : 'text-[#4F5551] hover:text-[#1F2421]'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Quiz Islam</span>
              </button>

              <button
                type="button"
                data-testid="studio-mode-voice-note"
                aria-pressed={isVoiceNoteMode}
                onClick={() => {
                  setContentMode('voice_note');
                  setPlanRestrictionNotice(null);
                }}
                className={`min-h-[34px] px-2 rounded-full flex items-center justify-center gap-1.5 text-[11.5px] sm:text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  isVoiceNoteMode
                    ? 'studio-pill-mint'
                    : 'text-[#4F5551] hover:text-[#1F2421]'
                }`}
              >
                <AudioLines className="w-3.5 h-3.5 shrink-0" />
                <span>Note Audio</span>
              </button>
            </div>

            <nav
              aria-label="Réglages du studio"
              className="grid grid-cols-2 items-center gap-1 p-1 rounded-full studio-well-inset"
            >
              {[
                {
                  id: 'verses_audio' as const,
                  testId: 'jump-verses-audio',
                  label: isVoiceNoteMode
                    ? 'Audio & Message'
                    : isQuizMode
                    ? 'Questions Quiz'
                    : 'Sourate & Récitateur',
                  icon: isVoiceNoteMode ? AudioLines : isQuizMode ? HelpCircle : BookOpen,
                },
                {
                  id: 'style_bg' as const,
                  testId: 'jump-style-bg',
                  label: isVoiceNoteMode
                    ? 'Design & Fond'
                    : isQuizMode
                    ? 'Style & Fond'
                    : 'Modèle & Fond',
                  icon: Sparkles,
                },
              ].map((tab) => {
                const isCurrent = activeTab === tab.id;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-testid={`studio-${tab.testId}-btn`}
                    onClick={() => switchTab(tab.id)}
                    className={`min-h-[38px] px-2.5 sm:px-3.5 rounded-full flex items-center justify-center gap-1.5 text-[11.5px] sm:text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      isCurrent
                        ? 'studio-pill-mint'
                        : 'text-[#4F5551] hover:text-[#1F2421]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Scrollable Tab Body — Clean Whitespace & Hairline Dividers */}
          <div
            ref={scrollContainerRef}
            data-testid="studio-settings-scroll"
            className="flex-1 min-h-0 overflow-y-auto no-scrollbar overscroll-contain touch-pan-y px-4 pb-5 pt-2 space-y-5"
          >
            {/* Account & Subscription Quota Strip */}
            <div
              data-testid="studio-subscription-strip"
              className={`rounded-2xl px-3.5 py-2.5 border flex items-center justify-between gap-2.5 ${
                requiresAuth
                  ? 'bg-[#FFF8EB] border-[#D4A373]/45 text-[#784A14]'
                  : planRules.id === 'admin'
                  ? 'bg-[#E3F3EC] border-[#1B573E]/25 text-[#13251D]'
                  : 'bg-[#F4F2EC] border-[#CECBC2] text-[#1F2421]'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="text-[11.5px] font-bold flex items-center gap-1.5 leading-snug">
                  {requiresAuth ? (
                    <>
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      <span>Compte requis pour exporter des vidéos</span>
                    </>
                  ) : (
                    <>
                      <Crown className="w-3.5 h-3.5 text-[#1B573E] shrink-0" />
                      <span>
                        Forfait {planRules.name}
                        {remainingCountOrNull === null
                          ? ' • Illimité'
                          : ` • ${remainingCountOrNull}/${monthlyLimitOrNull} restantes`}
                      </span>
                    </>
                  )}
                </div>
                <div className="text-[10.5px] opacity-80 leading-snug mt-0.5 tabular-nums">
                  {requiresAuth
                    ? 'Connectez-vous pour bénéficier de 3 vidéos d’essai gratuites'
                    : `${
                        isQuizMode
                          ? 'Questions illimitées'
                          : Number.isFinite(planRules.maxVerses)
                          ? `Max ${planRules.maxVerses} versets`
                          : 'Versets illimités'
                      } • Max ${planRules.maxQuality.toUpperCase()} • ${
                        planRules.hasWatermark ? 'Avec filigrane' : 'Sans filigrane'
                      }`}
                </div>
              </div>
              {requiresAuth ? (
                <button
                  type="button"
                  data-testid="studio-strip-login-btn"
                  onClick={() => onOpenAuth?.()}
                  className="h-7 px-3 rounded-full bg-[#1B573E] text-white text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0"
                >
                  Se connecter
                </button>
              ) : planRules.id !== 'admin' ? (
                <button
                  type="button"
                  data-testid="studio-strip-plans-btn"
                  onClick={() => onOpenPlansModal?.()}
                  className="h-7 px-3 rounded-full studio-pill-mint text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0"
                >
                  Forfaits
                </button>
              ) : null}
            </div>

            {planRestrictionNotice && (
              <div
                data-testid="studio-plan-notice-banner"
                className="rounded-2xl px-3.5 py-2.5 bg-[#FFF4E5] border border-[#D97706]/35 text-[#7C2D12] text-xs flex items-center justify-between gap-2"
              >
                <span className="font-medium leading-snug">{planRestrictionNotice}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  {planRules.id !== 'admin' && (
                    <button
                      type="button"
                      onClick={() => onOpenPlansModal?.()}
                      className="h-7 px-2.5 rounded-full bg-[#1B573E] text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
                    >
                      Voir les forfaits
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setPlanRestrictionNotice(null)}
                    aria-label="Fermer l’avertissement"
                    className="w-6 h-6 rounded-full hover:bg-black/10 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* TAB 1: VOICE NOTE BUILDER, QUIZ BUILDER, OR SOURATES/RÉCITATEUR */}
            {activeTab === 'verses_audio' && isVoiceNoteMode && (
              <VoiceNoteBuilderPanel
                audioLibrary={voiceAudioLibrary}
                activeAudioId={activeVoiceAudio?.id || null}
                isImportingAudio={isImportingVoiceAudio}
                audioImportError={voiceAudioImportError}
                onImportAudioFile={handleImportVoiceAudioFile}
                onSelectAudioId={(id) => {
                  stopSimulationPlayback();
                  setSimStatus('idle');
                  setSimTimeSec(0);
                  hasExplicitPlaybackSeekRef.current = false;
                  setActiveVoiceAudioId(id);
                }}
                onRemoveAudioId={handleRemoveVoiceAudioId}
                onClearImportError={() => setVoiceAudioImportError(null)}
                config={voiceNoteConfig}
                onChangeConfig={(patch) =>
                  setVoiceNoteConfig((prev) => ({ ...prev, ...patch }))
                }
                activeAudioTotalSec={activeVoiceTotalRawSec}
                activeRawPeaks={activeVoiceRawPeaks}
                activeIntervals={activeVoiceIntervals}
                onChangeIntervals={handleChangeVoiceIntervals}
                selectedSurahs={selectedSurahs}
                playlistSummaryLabel={playlistSummaryLabel}
                isLoadingVerses={isLoadingVerses}
                isDecodingQuranPeaks={isDecodingVoiceQuranPeaks}
                reciterId={reciterId}
                selectedReciter={selectedReciter}
                onOpenSurahPicker={openSurahPicker}
                onApplySurahCompilation={applySurahCompilation}
                onUpdateSurahRange={updateSurahRange}
                onSelectReciter={(r) => {
                  setReciterId(r.id);
                  onSyncReciter?.(r);
                }}
                subtitleCount={activeSubtitleCues.length}
                subtitlesEnabled={subtitleStyle.enabled}
                onOpenSubtitlesDrawer={() => setIsSubtitleDrawerOpen(true)}
              />
            )}

            {activeTab === 'verses_audio' && isQuizMode && (
              <QuizBuilderPanel
                quizTitle={quizTitle}
                onChangeQuizTitle={setQuizTitle}
                questions={quizQuestions}
                onApplyPack={applyQuizPack}
                onAddBankQuestion={addQuizBankQuestion}
                onAddBlankQuestion={addBlankQuizQuestion}
                onUpdateQuestion={updateQuizQuestionItem}
                onMoveQuestion={moveQuizQuestionItem}
                onRemoveQuestion={removeQuizQuestionItem}
                thinkSec={quizThinkSec}
                onChangeThinkSec={setQuizThinkSec}
                revealSec={quizRevealSec}
                onChangeRevealSec={setQuizRevealSec}
                showExplanation={quizShowExplanation}
                onToggleShowExplanation={() => setQuizShowExplanation((v) => !v)}
                soundEnabled={quizSoundEnabled}
                onToggleSoundEnabled={() => setQuizSoundEnabled((v) => !v)}
                maxQuestions={Number.POSITIVE_INFINITY}
                activePlanName={planRules.name}
                onJumpToQuestion={handleJumpToQuizQuestion}
                narrator={quizNarrator}
                onChangeNarrator={setQuizNarrator}
                onPreviewVoice={handlePreviewQuizNarration}
                previewingBlockId={previewingNarrationId}
                onJumpToStepId={handleJumpToQuizStepId}
                onAutoFillQuiz={handleAutoFillQuiz}
                onAutoFillSingleQuestion={handleAutoFillSingleQuestion}
                onApplyParsedQuestions={handleApplyParsedQuizQuestions}
                onApplyParsedScript={handleApplyParsedQuizScript}
                voicePreviewError={voicePreviewError}
                onClearVoicePreviewError={() => setVoicePreviewError(null)}
              />
            )}

            {activeTab === 'verses_audio' && !isQuizMode && !isVoiceNoteMode && (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    data-testid="studio-surah-picker-btn"
                    onClick={openSurahPicker}
                    className="flex-1 min-w-0 h-11 px-3.5 rounded-2xl studio-pill-raised flex items-center justify-between gap-2 cursor-pointer transition-all"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="w-7 h-7 rounded-xl studio-pill-mint flex items-center justify-center shrink-0">
                        <Layers className="w-3.5 h-3.5 text-[#13251D]" />
                      </span>
                      <span className="text-xs font-bold text-[#1F2421] truncate">
                        {playlistSummaryLabel}
                      </span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#565C58] shrink-0" />
                  </button>

                  {isLoadingVerses && (
                    <Loader2 className="w-4 h-4 animate-spin text-[#1B573E] shrink-0" />
                  )}
                </div>

                {/* Compact Tactile Chips */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <button
                    type="button"
                    data-testid="studio-preset-3qul"
                    onClick={() => applySurahCompilation([112, 113, 114])}
                    className="h-8 px-3 rounded-full studio-pill-raised font-semibold cursor-pointer transition-all whitespace-nowrap"
                  >
                    3 Qul
                  </button>
                  <button
                    type="button"
                    data-testid="studio-preset-fatiha-ikhlas"
                    onClick={() => applySurahCompilation([1, 112])}
                    className="h-8 px-3 rounded-full studio-pill-raised font-semibold cursor-pointer transition-all whitespace-nowrap"
                  >
                    Fatiha + Ikhlas
                  </button>
                  <button
                    type="button"
                    data-testid="studio-range-full-surah-btn"
                    onClick={() => {
                      if (Number.isFinite(planRules.maxVerses)) {
                        setPlanRestrictionNotice(
                          `Le forfait ${planRules.name} est limité à ${planRules.maxVerses} versets de suite maximum. Passez à Basique, Pro ou MAX pour des sourates complètes.`
                        );
                        setSelectedSurahs((prev) => {
                          const first = prev[0];
                          if (!first) return prev;
                          const maxN = getSurahMeta(first.surahNumber).numberOfAyahs;
                          return [
                            {
                              ...first,
                              startAyah: 1,
                              endAyah: Math.min(maxN, planRules.maxVerses),
                            },
                          ];
                        });
                        return;
                      }
                      setPlanRestrictionNotice(null);
                      setSelectedSurahs((prev) =>
                        prev.map((item) => ({
                          ...item,
                          startAyah: 1,
                          endAyah: getSurahMeta(item.surahNumber).numberOfAyahs,
                        }))
                      );
                    }}
                    className={`h-8 px-3 rounded-full font-semibold cursor-pointer transition-all whitespace-nowrap inline-flex items-center gap-1 ${
                      selectedSurahs.every(
                        (s) =>
                          s.startAyah === 1 &&
                          s.endAyah === getSurahMeta(s.surahNumber).numberOfAyahs
                      )
                        ? 'studio-pill-mint'
                        : 'studio-pill-raised'
                    }`}
                  >
                    <span>Toute</span>
                    {Number.isFinite(planRules.maxVerses) && (
                      <Lock className="w-3 h-3 opacity-70" />
                    )}
                  </button>
                </div>

                {/* Clean Hairline-Divided Surah Playlist */}
                <div
                  data-testid="studio-playlist-list"
                  className="divide-y divide-[#D4D1C8] border-t border-[#D4D1C8]"
                >
                  {selectedSurahs.map((sel, index) => {
                    const meta = getSurahMeta(sel.surahNumber);
                    const maxN = meta.numberOfAyahs;
                    const norm = normalizeVerseRange(sel.startAyah, sel.endAyah, maxN);
                    const presets: Array<{ label: string; s: number; e: number }> = [
                      { label: '1→5', s: 1, e: Math.min(5, maxN) },
                    ];
                    if (maxN > 5 && maxN <= 15) {
                      presets.push({ label: `1→${maxN}`, s: 1, e: maxN });
                    } else if (maxN > 15) {
                      presets.push({ label: '1→15', s: 1, e: Math.min(15, maxN) });
                      presets.push({ label: `1→${maxN}`, s: 1, e: maxN });
                    }

                    return (
                      <div
                        key={sel.id}
                        data-testid={`studio-playlist-item-${sel.surahNumber}`}
                        className="py-3.5 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-xs font-mono font-bold text-[#1B573E] tabular-nums shrink-0">
                              {meta.number}.
                            </span>
                            <span className="text-xs sm:text-sm font-bold text-[#1F2421] truncate">
                              {meta.name}
                            </span>
                            <span className="font-arabic text-base text-[#1B573E] shrink-0" dir="rtl">
                              {meta.arabicName}
                            </span>
                          </div>

                          {selectedSurahs.length > 1 && (
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => moveSurahItem(index, -1)}
                                disabled={index === 0}
                                aria-label={`Monter ${meta.name}`}
                                className="w-7 h-7 rounded-full studio-pill-raised flex items-center justify-center text-[#565C58] disabled:opacity-35 cursor-pointer"
                              >
                                <ChevronUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveSurahItem(index, 1)}
                                disabled={index === selectedSurahs.length - 1}
                                aria-label={`Descendre ${meta.name}`}
                                className="w-7 h-7 rounded-full studio-pill-raised flex items-center justify-center text-[#565C58] disabled:opacity-35 cursor-pointer"
                              >
                                <ChevronDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeSurahItem(sel.id)}
                                aria-label={`Retirer ${meta.name}`}
                                className="w-7 h-7 rounded-full studio-pill-raised hover:bg-[#EE9B98]/40 text-[#9B3431] flex items-center justify-center cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <select
                            id={`studio-start-ayah-${sel.id}`}
                            aria-label={`Premier verset de ${meta.name}`}
                            value={norm.startAyah}
                            onChange={(e) => {
                              const nextStart = Number(e.target.value);
                              updateSurahRange(
                                sel.id,
                                nextStart,
                                Math.max(nextStart, norm.endAyah)
                              );
                            }}
                            className="w-full h-9 px-3 rounded-xl studio-input-inset text-xs font-semibold text-[#1F2421] tabular-nums cursor-pointer"
                          >
                            {Array.from({ length: maxN }, (_, i) => i + 1).map((n) => (
                              <option key={n} value={n} className="bg-white text-[#1F2421]">
                                Du verset {n}
                              </option>
                            ))}
                          </select>

                          <select
                            id={`studio-end-ayah-${sel.id}`}
                            aria-label={`Dernier verset de ${meta.name}`}
                            value={norm.endAyah}
                            onChange={(e) => {
                              const nextEnd = Number(e.target.value);
                              updateSurahRange(sel.id, norm.startAyah, nextEnd);
                            }}
                            className="w-full h-9 px-3 rounded-xl studio-input-inset text-xs font-semibold text-[#1F2421] tabular-nums cursor-pointer"
                          >
                            {Array.from(
                              { length: maxN - norm.startAyah + 1 },
                              (_, i) => norm.startAyah + i
                            ).map((n) => (
                              <option key={n} value={n} className="bg-white text-[#1F2421]">
                                Au verset {n}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          {presets.map((preset) => {
                            const active =
                              norm.startAyah === preset.s && norm.endAyah === preset.e;
                            return (
                              <button
                                key={preset.label}
                                type="button"
                                onClick={() => updateSurahRange(sel.id, preset.s, preset.e)}
                                className={`h-7 px-3 rounded-full font-semibold cursor-pointer transition-all whitespace-nowrap tabular-nums ${
                                  active ? 'studio-pill-mint' : 'studio-pill-raised'
                                }`}
                              >
                                {preset.label}
                              </button>
                            );
                          })}
                          {norm.endAyah < maxN && (
                            <button
                              type="button"
                              onClick={() =>
                                updateSurahRange(
                                  sel.id,
                                  norm.startAyah,
                                  Math.min(maxN, norm.endAyah + 10)
                                )
                              }
                              aria-label="Ajouter 10 versets"
                              className="h-7 px-2.5 rounded-full studio-pill-raised text-[#165C41] font-semibold inline-flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
                            >
                              <Plus className="w-3 h-3" />
                              <span>10</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
                {/* Récitateur (Unified in Sourate & Récitateur Tab) */}
                <section
                  data-testid="studio-reciter-section"
                  className="pt-4 border-t border-[#D4D1C8] space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#1F2421]">
                      <Headphones className="w-3.5 h-3.5 text-[#1B573E] shrink-0" />
                      <span>Récitateur</span>
                    </div>
                    <span className="text-[11px] font-semibold text-[#1B573E] truncate max-w-[60%]">
                      {selectedReciter.name}
                    </span>
                  </div>

                  <div className="divide-y divide-[#D4D1C8] rounded-2xl studio-input-inset px-2 py-1 max-h-[260px] overflow-y-auto no-scrollbar">
                    {RECITERS.map((r) => {
                      const active = r.id === reciterId;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          data-testid={`studio-reciter-${r.id}`}
                          onClick={() => {
                            setReciterId(r.id);
                            onSyncReciter?.(r);
                          }}
                          className={`w-full py-2.5 px-2.5 flex items-center justify-between gap-2 text-left cursor-pointer transition-all rounded-xl my-0.5 ${
                            active
                              ? 'studio-pill-mint'
                              : 'text-[#1F2421] hover:bg-white/75'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-semibold truncate">{r.name}</div>
                            <div
                              className={`text-[11px] truncate ${
                                active ? 'text-[#214637]' : 'text-[#565C58]'
                              }`}
                            >
                              {r.style}
                            </div>
                          </div>
                          {active && (
                            <span className="w-6 h-6 rounded-full bg-white/85 flex items-center justify-center shadow-sm shrink-0">
                              <Check className="w-3.5 h-3.5 text-[#13251D] stroke-[2.75]" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}

            {/* TAB 2: MODÈLE DE LECTURE & FOND */}
            {activeTab === 'style_bg' && (
              <div className="space-y-5">
                {isVoiceNoteMode && (
                  <VoiceNoteDesignPanel
                    config={voiceNoteConfig}
                    isUsingMediaBackdrop={voiceNoteUsesMediaBackdrop}
                    customMediaCount={customMedia.length}
                    onUseCustomMedia={handleUseImportedMediaForBackdrop}
                    onImportMedia={() => mediaFileInputRef.current?.click()}
                    onChangeConfig={(patch) =>
                      setVoiceNoteConfig((prev) => {
                        const next = { ...prev, ...patch };
                        if (
                          patch.themeId &&
                          !patch.backdropMode &&
                          isVoiceNotePhotoTheme(patch.themeId) &&
                          prev.backdropMode === 'theme'
                        ) {
                          next.backdropMode = 'media';
                        }
                        return next;
                      })
                    }
                  />
                )}

                {!isQuizMode && !isVoiceNoteMode && (
                  <>
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-[#1F2421]">
                          <Sparkles className="w-3.5 h-3.5 text-[#1B573E] shrink-0" />
                          <span>Modèle de lecture</span>
                        </div>
                        <span className="text-[11px] font-mono font-semibold text-[#565C58] tabular-nums">
                          {VIDEO_TEMPLATE_PRESETS.length} styles
                        </span>
                      </div>
                      <StudioTemplateGrid
                        selectedTemplate={flowMode}
                        onSelect={setFlowMode}
                        isLandscape={activeFormat.aspectLabel !== '9:16'}
                      />
                    </div>

                    <div className="pt-4 border-t border-[#D4D1C8] flex flex-wrap gap-2 text-xs font-semibold">
                      {[
                        { label: 'Arabe', val: showArabic, toggle: () => setShowArabic((v) => !v) },
                        { label: 'Tajweed', val: useTajweed, toggle: () => setUseTajweed((v) => !v) },
                        { label: 'Phonétique', val: showPhonetics, toggle: () => setShowPhonetics((v) => !v) },
                        { label: 'Français', val: showFrench, toggle: () => setShowFrench((v) => !v) },
                        { label: 'Titre', val: showSurahHeader, toggle: () => setShowSurahHeader((v) => !v) },
                      ].map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          aria-pressed={item.val}
                          onClick={item.toggle}
                          className={`h-8 px-3.5 rounded-full inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                            item.val
                              ? 'studio-pill-mint'
                              : 'studio-pill-raised text-[#565C58]'
                          }`}
                        >
                          {item.val && <Check className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />}
                          <span>{item.label}</span>
                        </button>
                      ))}
                    </div>

                    {/* Optional unlimited-length discreet text overlay for Coran videos */}
                    <div className="pt-3 border-t border-[#D4D1C8] space-y-2.5">
                      <button
                        type="button"
                        data-testid="coran-custom-overlay-toggle"
                        onClick={() => setIsCustomOverlayOpen((v) => !v)}
                        className="w-full h-9 px-3.5 rounded-2xl studio-pill-raised flex items-center justify-between gap-2 text-xs font-bold text-[#1F2421] cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2 truncate">
                          <MessageSquareQuote className="w-3.5 h-3.5 text-[#1B573E] shrink-0" />
                          <span className="truncate">
                            Texte libre sur la vidéo {customOverlayText.trim() ? `(${customOverlayText.trim().length} car.)` : '(optionnel)'}
                          </span>
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#565C58] transition-transform shrink-0 ${
                            isCustomOverlayOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {isCustomOverlayOpen && (
                        <div className="space-y-2.5 pt-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-[#565C58]">
                              S’affiche sans gêner les versets ni l’image
                            </span>
                            {customOverlayText.trim().length > 0 && (
                              <button
                                type="button"
                                onClick={() => setCustomOverlayText('')}
                                className="text-[10.5px] font-semibold text-[#9B3431] hover:underline cursor-pointer"
                              >
                                Effacer
                              </button>
                            )}
                          </div>
                          <textarea
                            rows={3}
                            data-testid="coran-custom-overlay-input"
                            value={customOverlayText}
                            onChange={(e) => setCustomOverlayText(e.target.value)}
                            placeholder="Ajoutez un rappel, commentaire ou texte de n’importe quelle longueur..."
                            className="w-full min-h-[76px] max-h-[220px] px-3 py-2 rounded-2xl studio-input-inset text-xs text-[#1F2421] leading-relaxed resize-y"
                          />
                          <div className="grid grid-cols-3 gap-1 p-1 rounded-full studio-well-inset text-[10.5px] font-semibold">
                            {(
                              [
                                { id: 'auto_pages', label: 'Pages auto' },
                                { id: 'scroll', label: 'Défilement' },
                                { id: 'static', label: 'Fixe' },
                              ] as Array<{ id: VoiceNoteLongTextMode; label: string }>
                            ).map((m) => (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => setCustomOverlayMode(m.id)}
                                className={`h-7 px-1 rounded-full cursor-pointer transition-all truncate ${
                                  customOverlayMode === m.id
                                    ? 'studio-pill-mint'
                                    : 'text-[#4F5551] hover:text-[#1F2421]'
                                }`}
                              >
                                {m.label}
                              </button>
                            ))}
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="grid grid-cols-2 gap-1 p-1 rounded-full studio-well-inset text-[10.5px] font-semibold">
                              {(['top', 'bottom'] as const).map((pos) => (
                                <button
                                  key={pos}
                                  type="button"
                                  onClick={() => setCustomOverlayPosition(pos)}
                                  className={`h-7 px-1 rounded-full cursor-pointer transition-all ${
                                    customOverlayPosition === pos
                                      ? 'studio-pill-mint'
                                      : 'text-[#4F5551] hover:text-[#1F2421]'
                                  }`}
                                >
                                  {pos === 'top' ? 'En haut' : 'En bas'}
                                </button>
                              ))}
                            </div>
                            <div className="grid grid-cols-3 gap-1 p-1 rounded-full studio-well-inset text-[10.5px] font-semibold">
                              {(
                                [
                                  { id: 'discreet', label: 'Discret' },
                                  { id: 'normal', label: 'Normal' },
                                  { id: 'large', label: 'Grand' },
                                ] as Array<{ id: VoiceNoteTextDiscretion; label: string }>
                              ).map((sz) => (
                                <button
                                  key={sz.id}
                                  type="button"
                                  onClick={() => setCustomOverlayDiscretion(sz.id)}
                                  className={`h-7 px-1 rounded-full cursor-pointer transition-all truncate ${
                                    customOverlayDiscretion === sz.id
                                      ? 'studio-pill-mint'
                                      : 'text-[#4F5551] hover:text-[#1F2421]'
                                  }`}
                                >
                                  {sz.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      <button
                        type="button"
                        data-testid="coran-open-subtitles-btn"
                        onClick={() => setIsSubtitleDrawerOpen(true)}
                        className="w-full h-9 px-3.5 rounded-2xl studio-pill-raised flex items-center justify-between gap-2 text-xs font-bold text-[#1F2421] cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2 truncate">
                          <Captions className="w-3.5 h-3.5 text-[#1B573E] shrink-0" />
                          <span className="truncate">
                            Sous-titres (FR / EN) • Auto VAD, Direct, Manuel
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 shrink-0">
                          {activeSubtitleCues.length > 0 && (
                            <span className="h-5 px-2 rounded-full bg-[#E3F3EC] text-[#1B573E] text-[10.5px] font-mono font-bold inline-flex items-center">
                              {activeSubtitleCues.length}
                            </span>
                          )}
                          <ChevronRight className="w-4 h-4 text-[#565C58]" />
                        </span>
                      </button>
                    </div>
                  </>
                )}

                {isQuizMode && (
                  <div className="space-y-4">
                    <QuizDesignPanel
                      designs={allQuizDesigns}
                      activeDesign={activeQuizDesign}
                      onSelectDesign={handleSelectQuizDesign}
                      onChangeActiveDesign={handleChangeActiveQuizDesign}
                      onSaveAsNewDesign={handleSaveAsNewQuizDesign}
                      onDeleteCustomDesign={handleDeleteCustomQuizDesign}
                    />

                    <div className="pt-3 border-t border-[#D4D1C8] flex flex-wrap items-center gap-2 text-xs font-semibold">
                      <button
                        type="button"
                        aria-pressed={showSurahHeader}
                        onClick={() => setShowSurahHeader((v) => !v)}
                        className={`h-8 px-3.5 rounded-full inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                          showSurahHeader
                            ? 'studio-pill-mint'
                            : 'studio-pill-raised text-[#565C58]'
                        }`}
                      >
                        {showSurahHeader && <Check className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />}
                        <span>En-tête du quiz</span>
                      </button>
                    </div>
                  </div>
                )}

                <div className={`grid grid-cols-2 gap-3 ${!isQuizMode ? 'pt-3 border-t border-[#D4D1C8]' : ''}`}>
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold text-[#565C58]">Taille</div>
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-full studio-well-inset text-xs font-semibold">
                      {(['compact', 'standard', 'grand'] as const).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          data-testid={`studio-text-scale-${sz}`}
                          onClick={() => setTextScale(sz)}
                          className={`h-8 rounded-full cursor-pointer transition-all ${
                            textScale === sz
                              ? 'studio-pill-mint'
                              : 'text-[#4F5551] hover:text-[#1F2421]'
                          }`}
                        >
                          {sz === 'compact' ? 'S' : sz === 'standard' ? 'M' : 'L'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold text-[#565C58]">Vitesse</div>
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-full studio-well-inset text-xs font-semibold tabular-nums">
                      {([0.9, 1.0, 1.15] as const).map((pace) => (
                        <button
                          key={pace}
                          type="button"
                          data-testid={`studio-pace-${pace}`}
                          onClick={() => setPaceMultiplier(pace)}
                          className={`h-8 rounded-full cursor-pointer transition-all ${
                            paceMultiplier === pace
                              ? 'studio-pill-mint'
                              : 'text-[#4F5551] hover:text-[#1F2421]'
                          }`}
                        >
                          {pace}x
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                {/* FOND & SURFACE (available in Coran, Quiz & Note Audio) */}
                <section
                  data-testid="studio-bg-section"
                  className="pt-4 border-t border-[#D4D1C8] space-y-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#1F2421]">
                      {isQuizMode ? (
                        <Sparkles className="w-3.5 h-3.5 text-[#1B573E] shrink-0" />
                      ) : (
                        <ImageIcon className="w-3.5 h-3.5 text-[#1B573E] shrink-0" />
                      )}
                      <span>
                        {isQuizMode ? 'Fonds islamiques animés' : 'Fond & Surface'}
                      </span>
                    </div>
                    {isQuizMode ? (
                      <span className="text-[11px] font-semibold text-[#565C58] truncate max-w-[55%]">
                        {activeQuizAnimatedBg.name}
                      </span>
                    ) : (
                      <div
                        role="group"
                        aria-label="Mode de fond"
                        className="grid grid-cols-2 gap-1 p-0.5 rounded-full studio-well-inset text-[11px] font-bold"
                      >
                        <button
                          type="button"
                          data-testid="studio-bg-mode-single"
                          aria-pressed={!bgSlideshowEnabled}
                          onClick={() => setBgSlideshowEnabled(false)}
                          className={`h-7 px-2.5 rounded-full cursor-pointer transition-all whitespace-nowrap ${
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
                          onClick={() => {
                            setBgSlideshowEnabled(true);
                            if (
                              bgSlideshowIds.length === 0 &&
                              imageBackgroundLookup.has(bgId)
                            ) {
                              setBgSlideshowIds([bgId]);
                            }
                            if (isVoiceNoteMode) {
                              setVoiceNoteConfig((prev) =>
                                prev.backdropMode === 'media'
                                  ? prev
                                  : { ...prev, backdropMode: 'media' }
                              );
                            }
                          }}
                          className={`h-7 px-2.5 rounded-full cursor-pointer transition-all whitespace-nowrap inline-flex items-center justify-center gap-1 ${
                            bgSlideshowEnabled
                              ? 'studio-pill-mint'
                              : 'text-[#4F5551] hover:text-[#1F2421]'
                          }`}
                        >
                          <Layers className="w-3 h-3 shrink-0" />
                          <span>Multi-images</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {isQuizMode ? (
                    <QuizAnimatedBgPicker
                      selectedBgId={quizBgId}
                      onSelectBgId={setQuizBgId}
                    />
                  ) : (
                    <>
                      {/* STEP 1: Filter Bar + Direct Upload */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                          {[
                            { id: 'all' as const, label: 'Tous' },
                            {
                              id: 'custom' as const,
                              label: 'Mes images',
                              testId: 'studio-bg-filter-custom',
                            },
                            { id: 'noir' as const, label: 'Noir' },
                            { id: 'blanc' as const, label: 'Blanc' },
                            { id: '4k' as const, label: '4K' },
                          ].map((flt) => (
                            <button
                              key={flt.id}
                              type="button"
                              data-testid={flt.testId}
                              onClick={() => setBgFilter(flt.id)}
                              className={`h-8 px-3 rounded-full cursor-pointer transition-all whitespace-nowrap ${
                                bgFilter === flt.id ? 'studio-pill-mint' : 'studio-pill-raised'
                              }`}
                            >
                              {flt.label}
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          data-testid="studio-upload-media-btn"
                          aria-label="Importer une photo ou vidéo"
                          title="Importer une ou plusieurs photos / vidéo"
                          disabled={isSavingMedia}
                          onClick={() => mediaFileInputRef.current?.click()}
                          className="w-9 h-9 rounded-full studio-pill-mint flex items-center justify-center cursor-pointer transition-all disabled:opacity-60 shrink-0"
                        >
                          {isSavingMedia ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Upload className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      {/* Multi-images quick bar directly above the image gallery */}
                      {bgSlideshowEnabled && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl studio-input-inset px-3 py-2">
                          <span className="text-[11px] font-semibold text-[#4F5551]">
                            Touchez vos images ci-dessous pour les sélectionner
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              data-testid="studio-slideshow-import-btn"
                              disabled={isSavingMedia}
                              onClick={() => mediaFileInputRef.current?.click()}
                              className="h-7 px-2.5 rounded-full studio-pill-mint text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60 whitespace-nowrap"
                            >
                              <Upload className="w-3 h-3 shrink-0" />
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
                                setBgSlideshowIds((prev) => {
                                  const next = [...prev];
                                  for (const id of visibleImageIds) {
                                    if (!next.includes(id)) next.push(id);
                                  }
                                  return next;
                                });
                              }}
                              className="h-7 px-2.5 rounded-full studio-pill-raised text-[11px] font-semibold text-[#1B573E] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                            >
                              <Plus className="w-3 h-3 shrink-0" />
                              <span>Tout sélectionner</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Tactile Soft-3D Color Circles (Single-background mode) */}
                      {!bgSlideshowEnabled && (
                        <div className="flex items-center gap-3 py-1">
                          {STUDIO_SOLID_BACKGROUNDS.map((swatch) => {
                            const active = bgId === swatch.id;
                            return (
                              <button
                                key={swatch.id}
                                type="button"
                                aria-label={swatch.name}
                                title={swatch.name}
                                onClick={() => {
                                  setBgId(swatch.id);
                                  if (isVoiceNoteMode) {
                                    setVoiceNoteConfig((prev) =>
                                      prev.backdropMode === 'media'
                                        ? prev
                                        : { ...prev, backdropMode: 'media' }
                                    );
                                  }
                                }}
                                className={`w-8 h-8 rounded-full cursor-pointer transition-transform shadow-[0_4px_10px_rgba(24,28,26,0.18),inset_0_1px_1px_rgba(255,255,255,0.5)] ${
                                  active
                                    ? 'ring-[3px] ring-[#82C4A9] ring-offset-2 ring-offset-[#EAE8E1] scale-110'
                                    : 'ring-1 ring-[#C2BFB6] hover:scale-105'
                                }`}
                                style={{ backgroundColor: swatch.color }}
                              />
                            );
                          })}
                          {isLoadingLibrary && (
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#565C58] ml-auto" />
                          )}
                        </div>
                      )}

                      {!bgSlideshowEnabled && activeCustomMedia?.kind === 'video' && (
                        <div
                          data-testid="studio-video-duration-mode-panel"
                          className="grid grid-cols-2 gap-1.5 p-1 rounded-full studio-well-inset text-xs font-semibold"
                        >
                          <button
                            type="button"
                            data-testid="studio-duration-mode-match-video"
                            onClick={() => setDurationMode('match_video')}
                            className={`h-8 px-2 rounded-full cursor-pointer transition-all tabular-nums truncate ${
                              durationMode === 'match_video'
                                ? 'studio-pill-mint'
                                : 'text-[#4F5551] hover:text-[#1F2421]'
                            }`}
                          >
                            Vidéo complète
                            {activeCustomMedia.durationSec
                              ? ` (${formatTimeMMSS(activeCustomMedia.durationSec)})`
                              : ''}
                          </button>
                          <button
                            type="button"
                            data-testid="studio-duration-mode-verses"
                            onClick={() => setDurationMode('verses')}
                            className={`h-8 px-2 rounded-full cursor-pointer transition-all tabular-nums truncate ${
                              durationMode === 'verses'
                                ? 'studio-pill-mint'
                                : 'text-[#4F5551] hover:text-[#1F2421]'
                            }`}
                          >
                            Versets ({formatTimeMMSS(baseTimeline.totalDurationSec)})
                          </button>
                        </div>
                      )}

                      {/* STEP 2: IMAGE & MEDIA GALLERY (select single OR multi-images directly here) */}
                      {bgFilter === 'custom' && customMedia.length === 0 ? (
                        <button
                          type="button"
                          onClick={() => mediaFileInputRef.current?.click()}
                          className="w-full py-8 rounded-2xl studio-input-inset border-dashed border-2 border-[#CFCBC2] hover:border-[#9CE2C5] text-center space-y-1.5 cursor-pointer transition-colors"
                        >
                          <Upload className="w-5 h-5 text-[#1B573E] mx-auto" />
                          <div className="text-xs font-semibold text-[#1F2421]">
                            Importer photo ou vidéo
                          </div>
                        </button>
                      ) : (
                        <div
                          data-testid="studio-backgrounds-strip"
                          className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-h-[250px] overflow-y-auto no-scrollbar pr-0.5 py-0.5"
                        >
                          {visibleBackgroundCards.map((bg) => {
                            const slidePos = bgSlideshowEnabled
                              ? bgSlideshowIds.indexOf(bg.id)
                              : -1;
                            const active = bgSlideshowEnabled
                              ? slidePos >= 0
                              : bgId === bg.id;
                            const handleCardSelect = () => {
                              if (isVoiceNoteMode) {
                                setVoiceNoteConfig((prev) =>
                                  prev.backdropMode === 'media'
                                    ? prev
                                    : { ...prev, backdropMode: 'media' }
                                );
                              }
                              if (bgSlideshowEnabled) {
                                if (bg.kind === 'video') {
                                  setBgSlideshowEnabled(false);
                                  setBgId(bg.id);
                                  setDurationMode('match_video');
                                  return;
                                }
                                setBgSlideshowIds((prev) =>
                                  prev.includes(bg.id)
                                    ? prev.filter((id) => id !== bg.id)
                                    : [...prev, bg.id]
                                );
                                return;
                              }
                              setBgId(bg.id);
                              if (bg.kind === 'video') {
                                setDurationMode('match_video');
                              }
                            };
                            return (
                              <div
                                key={bg.id}
                                onClick={handleCardSelect}
                                role="button"
                                tabIndex={0}
                                aria-label={bg.name}
                                aria-pressed={active}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    handleCardSelect();
                                  }
                                }}
                                data-testid={`studio-bg-card-${bg.id}`}
                                className={`relative aspect-[4/5] rounded-2xl overflow-hidden cursor-pointer transition-all ${
                                  active
                                    ? 'ring-[3px] ring-[#82C4A9] shadow-[0_6px_14px_rgba(68,140,110,0.3)]'
                                    : 'ring-1 ring-[#C6C3BA] shadow-[0_3px_8px_rgba(24,28,26,0.09)] hover:ring-[#9E9B92]'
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

                                <div className="relative z-10 p-1.5 flex items-start justify-between gap-1">
                                  {bg.kind === 'video' ? (
                                    <span className="px-1.5 py-0.5 rounded-full bg-white/90 text-[#13251D] text-[10px] font-bold inline-flex items-center gap-0.5 tabular-nums shadow-sm">
                                      <Video className="w-2.5 h-2.5" />
                                      {'durationSec' in bg && bg.durationSec
                                        ? formatTimeMMSS(bg.durationSec)
                                        : ''}
                                    </span>
                                  ) : bgSlideshowEnabled ? (
                                    <span
                                      className={`w-6 h-6 rounded-full flex items-center justify-center shadow-sm transition-all ${
                                        slidePos >= 0
                                          ? 'bg-[#82C4A9] text-[#11221A]'
                                          : 'bg-white/80 text-[#4F5551]'
                                      }`}
                                    >
                                      {slidePos >= 0 ? (
                                        <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                                      ) : (
                                        <Plus className="w-3.5 h-3.5" />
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
                                        setBgSlideshowEnabled(true);
                                        if (isVoiceNoteMode) {
                                          setVoiceNoteConfig((prev) =>
                                            prev.backdropMode === 'media'
                                              ? prev
                                              : { ...prev, backdropMode: 'media' }
                                          );
                                        }
                                        setBgSlideshowIds((prev) => {
                                          const base =
                                            prev.length > 0
                                              ? [...prev]
                                              : imageBackgroundLookup.has(bgId) && bgId !== bg.id
                                              ? [bgId]
                                              : [];
                                          return base.includes(bg.id) ? base : [...base, bg.id];
                                        });
                                      }}
                                      className="w-6 h-6 rounded-full bg-white/85 hover:bg-[#9CE2C5] text-[#13251D] flex items-center justify-center cursor-pointer shadow-sm transition-colors"
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                    </button>
                                  )}

                                  {bg.isCustom && (
                                    <button
                                      type="button"
                                      aria-label={`Supprimer ${bg.name}`}
                                      onClick={(ev) => {
                                        ev.stopPropagation();
                                        handleRemoveCustomMedia(bg.id);
                                      }}
                                      className="w-6 h-6 rounded-full bg-white/90 text-[#9B3431] hover:bg-[#EE9B98] hover:text-[#591A18] flex items-center justify-center cursor-pointer shadow-sm"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* STEP 3: SETTINGS BELOW IMAGE SELECTION (Multi-image Sequence, Transitions & Animations) */}
                      {bgSlideshowEnabled && (
                        <div
                          data-testid="studio-slideshow-panel"
                          className="rounded-2xl studio-input-inset p-3 space-y-3.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#1F2421]">
                                Ordre des images sélectionnées
                              </div>
                              <div className="text-[10.5px] text-[#565C58]">
                                Touchez une vignette pour prévisualiser ou réorganisez l&apos;ordre
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {resolvedSlideshowItems.length >= 2 && (
                                <button
                                  type="button"
                                  data-testid="studio-slideshow-shuffle-btn"
                                  aria-label="Mélanger l'ordre des images"
                                  title="Mélanger l'ordre"
                                  onClick={() => {
                                    setBgSlideshowIds((prev) => {
                                      const copy = [...prev];
                                      for (let i = copy.length - 1; i > 0; i--) {
                                        const j = Math.floor(Math.random() * (i + 1));
                                        [copy[i], copy[j]] = [copy[j], copy[i]];
                                      }
                                      return copy;
                                    });
                                  }}
                                  className="w-7 h-7 rounded-full studio-pill-raised text-[#4F5551] hover:text-[#1F2421] flex items-center justify-center cursor-pointer"
                                >
                                  <Shuffle className="w-3.5 h-3.5" />
                                </button>
                              )}
                              {resolvedSlideshowItems.length > 0 && (
                                <button
                                  type="button"
                                  data-testid="studio-slideshow-clear-btn"
                                  aria-label="Vider la séquence d'images"
                                  title="Tout retirer"
                                  onClick={() => setBgSlideshowIds([])}
                                  className="w-7 h-7 rounded-full studio-pill-raised text-[#9B3431] hover:bg-[#EE9B98]/40 flex items-center justify-center cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Ordered Images Strip */}
                          {resolvedSlideshowItems.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-[#C7C3B8] py-4 px-3 text-center text-[11px] text-[#565C58]">
                              Sélectionnez deux images ou plus dans la galerie ci-dessus.
                            </div>
                          ) : (
                            <div
                              data-testid="studio-slideshow-sequence"
                              className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
                            >
                              {resolvedSlideshowItems.map((item, idx) => (
                                <div
                                  key={`${item.id}-${idx}`}
                                  className="shrink-0 w-[68px] rounded-xl bg-white/80 ring-1 ring-[#C6C3BA] p-1 space-y-1 shadow-sm"
                                >
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (simStatus === 'playing') return;
                                      const total = Math.max(1, activeTimeline.totalDurationSec);
                                      const n = resolvedSlideshowItems.length;
                                      const targetSec =
                                        bgSlideshowTimingMode === 'interval'
                                          ? Math.min(total - 0.1, idx * bgSlideshowIntervalSec + 0.1)
                                          : Math.min(total - 0.1, (idx / Math.max(1, n)) * total + 0.05);
                                      handleSeekSimulation(Math.max(0, targetSec), { explicit: false });
                                    }}
                                    title={item.name}
                                    className="relative w-full aspect-[4/5] rounded-lg overflow-hidden block cursor-pointer"
                                  >
                                    <img
                                      src={item.thumbUrl || item.url}
                                      alt={item.name}
                                      className="w-full h-full object-cover"
                                    />
                                  </button>
                                  <div className="flex items-center justify-between gap-0.5">
                                    <button
                                      type="button"
                                      disabled={idx === 0}
                                      aria-label="Déplacer l'image à gauche"
                                      onClick={() => {
                                        setBgSlideshowIds((prev) => {
                                          if (idx <= 0 || idx >= prev.length) return prev;
                                          const copy = [...prev];
                                          [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                                          return copy;
                                        });
                                      }}
                                      className="w-5 h-5 rounded-full hover:bg-[#EAE8E1] disabled:opacity-30 flex items-center justify-center cursor-pointer"
                                    >
                                      <ChevronLeft className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      aria-label="Retirer l'image"
                                      onClick={() => {
                                        setBgSlideshowIds((prev) =>
                                          prev.filter((_, i) => i !== idx)
                                        );
                                      }}
                                      className="w-5 h-5 rounded-full hover:bg-[#EE9B98]/50 text-[#9B3431] flex items-center justify-center cursor-pointer"
                                    >
                                      <X className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={idx === resolvedSlideshowItems.length - 1}
                                      aria-label="Déplacer l'image à droite"
                                      onClick={() => {
                                        setBgSlideshowIds((prev) => {
                                          if (idx < 0 || idx >= prev.length - 1) return prev;
                                          const copy = [...prev];
                                          [copy[idx], copy[idx + 1]] = [copy[idx + 1], copy[idx]];
                                          return copy;
                                        });
                                      }}
                                      className="w-5 h-5 rounded-full hover:bg-[#EAE8E1] disabled:opacity-30 flex items-center justify-center cursor-pointer"
                                    >
                                      <ChevronRight className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Cadence des images */}
                          <div className="space-y-1.5 pt-2 border-t border-[#D4D1C8]">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-semibold text-[#565C58] inline-flex items-center gap-1">
                                <Clock className="w-3 h-3 text-[#1B573E]" />
                                <span>Rythme des images</span>
                              </span>
                              <span className="text-[10.5px] font-mono font-semibold text-[#1B573E] tabular-nums">
                                {bgSlideshowTimingMode === 'even' && resolvedSlideshowItems.length > 0
                                  ? `~${(
                                      activeTimeline.totalDurationSec /
                                      Math.max(1, resolvedSlideshowItems.length)
                                    ).toFixed(1)}s / image`
                                  : bgSlideshowTimingMode === 'per_verse'
                                  ? 'Par verset'
                                  : `${bgSlideshowIntervalSec}s`}
                              </span>
                            </div>

                            <div className="grid grid-cols-3 gap-1 p-1 rounded-full studio-well-inset text-[11px] font-semibold">
                              {[
                                { id: 'even' as const, label: 'Uniforme' },
                                { id: 'per_verse' as const, label: 'Par verset' },
                                { id: 'interval' as const, label: 'Intervalle' },
                              ].map((modeOpt) => (
                                <button
                                  key={modeOpt.id}
                                  type="button"
                                  data-testid={`studio-slideshow-timing-${modeOpt.id}`}
                                  onClick={() => setBgSlideshowTimingMode(modeOpt.id)}
                                  className={`h-7 rounded-full cursor-pointer transition-all truncate ${
                                    bgSlideshowTimingMode === modeOpt.id
                                      ? 'studio-pill-mint'
                                      : 'text-[#4F5551] hover:text-[#1F2421]'
                                  }`}
                                >
                                  {modeOpt.label}
                                </button>
                              ))}
                            </div>

                            {bgSlideshowTimingMode === 'interval' && (
                              <label className="grid grid-cols-[90px_1fr_38px] items-center gap-2 pt-1 cursor-pointer">
                                <span className="text-[11px] font-semibold text-[#4F5551]">
                                  Par image
                                </span>
                                <input
                                  type="range"
                                  data-testid="studio-slideshow-interval-slider"
                                  min={2}
                                  max={30}
                                  step={0.5}
                                  value={bgSlideshowIntervalSec}
                                  onChange={(e) =>
                                    setBgSlideshowIntervalSec(
                                      clampSlideshowIntervalSec(Number(e.target.value))
                                    )
                                  }
                                  className="w-full studio-range-mint cursor-pointer"
                                />
                                <span className="text-[11px] font-mono font-bold text-[#1F2421] tabular-nums text-right">
                                  {bgSlideshowIntervalSec}s
                                </span>
                              </label>
                            )}
                          </div>

                          {/* Smooth & Gentle Transitions (No Numbers in UI) */}
                          <div className="space-y-2 pt-2 border-t border-[#D4D1C8]">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold text-[#1F2421] inline-flex items-center gap-1">
                                <Sparkles className="w-3 h-3 text-[#1B573E]" />
                                <span>Transitions fluides &amp; douces</span>
                              </span>
                              <span className="text-[10.5px] font-semibold text-[#1B573E] truncate max-w-[50%]">
                                {getQuranTransitionLabel(bgSlideshowTransitionMode)}
                              </span>
                            </div>

                            <div className="grid grid-cols-3 gap-1 p-1 rounded-full studio-well-inset text-[11px] font-semibold">
                              <button
                                type="button"
                                data-testid="studio-transition-mode-auto-cycle"
                                onClick={() => setBgSlideshowTransitionMode('auto_cycle')}
                                className={`h-7 px-1.5 rounded-full cursor-pointer transition-all truncate ${
                                  bgSlideshowTransitionMode === 'auto_cycle'
                                    ? 'studio-pill-mint'
                                    : 'text-[#4F5551] hover:text-[#1F2421]'
                                }`}
                              >
                                Cycle fluide
                              </button>
                              <button
                                type="button"
                                data-testid="studio-transition-mode-auto-random"
                                onClick={() => setBgSlideshowTransitionMode('auto_random')}
                                className={`h-7 px-1.5 rounded-full cursor-pointer transition-all truncate ${
                                  bgSlideshowTransitionMode === 'auto_random'
                                    ? 'studio-pill-mint'
                                    : 'text-[#4F5551] hover:text-[#1F2421]'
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
                                    setBgSlideshowTransitionMode('silk_crossfade');
                                  }
                                }}
                                className={`h-7 px-1.5 rounded-full cursor-pointer transition-all truncate ${
                                  bgSlideshowTransitionMode !== 'auto_cycle' &&
                                  bgSlideshowTransitionMode !== 'auto_random'
                                    ? 'studio-pill-mint'
                                    : 'text-[#4F5551] hover:text-[#1F2421]'
                                }`}
                              >
                                Au choix
                              </button>
                            </div>

                            <label className="grid grid-cols-[106px_1fr_38px] items-center gap-2 cursor-pointer">
                              <span className="text-[11px] font-semibold text-[#4F5551]">
                                Douceur
                              </span>
                              <input
                                type="range"
                                data-testid="studio-slideshow-transition-duration-slider"
                                min={0.4}
                                max={4.0}
                                step={0.1}
                                value={bgSlideshowTransitionDurationSec}
                                onChange={(e) =>
                                  setBgSlideshowTransitionDurationSec(
                                    clampSlideshowTransitionDurationSec(Number(e.target.value))
                                  )
                                }
                                className="w-full studio-range-mint cursor-pointer"
                              />
                              <span className="text-[11px] font-mono font-bold text-[#1F2421] tabular-nums text-right">
                                {bgSlideshowTransitionDurationSec.toFixed(1)}s
                              </span>
                            </label>

                            {/* Category filter chips */}
                            <div className="flex flex-wrap items-center gap-1 text-[10.5px] font-semibold">
                              {QURAN_TRANSITION_CATEGORIES.map((cat) => (
                                <button
                                  key={cat.id}
                                  type="button"
                                  onClick={() => setTransitionCategoryFilter(cat.id)}
                                  className={`h-6 px-2.5 rounded-full cursor-pointer transition-all whitespace-nowrap ${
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
                              className="grid grid-cols-2 gap-1.5 max-h-[210px] overflow-y-auto no-scrollbar pr-0.5"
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
                                      setBgSlideshowTransitionMode(tr.id);
                                      if (
                                        simStatus !== 'playing' &&
                                        resolvedSlideshowItems.length >= 2
                                      ) {
                                        const total = Math.max(
                                          1,
                                          activeTimeline.totalDurationSec
                                        );
                                        const cutEnd =
                                          bgSlideshowTimingMode === 'per_verse' &&
                                          activeTimeline.segments.length >= 2
                                            ? activeTimeline.segments[0].endSec
                                            : bgSlideshowTimingMode === 'interval'
                                            ? Math.min(total, bgSlideshowIntervalSec)
                                            : total / resolvedSlideshowItems.length;
                                        const effDur = Math.min(
                                          bgSlideshowTransitionDurationSec,
                                          cutEnd * 0.45
                                        );
                                        const previewMidSec = Math.max(
                                          0,
                                          cutEnd - effDur * 0.5
                                        );
                                        handleSeekSimulation(previewMidSec, { explicit: false });
                                      }
                                    }}
                                    className={`px-2.5 py-2 rounded-xl text-left cursor-pointer transition-all ${
                                      selected
                                        ? 'studio-pill-mint'
                                        : 'bg-white/75 hover:bg-white ring-1 ring-[#D4D1C8] text-[#1F2421]'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-1">
                                      <span className="text-[11px] font-bold truncate">
                                        {tr.label}
                                      </span>
                                      {selected && (
                                        <Check className="w-3 h-3 stroke-[2.75] shrink-0 text-[#13251D]" />
                                      )}
                                    </div>
                                    <div className="text-[9.5px] opacity-75 truncate mt-0.5">
                                      {tr.description}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Background Animations (Zoom respirant + 10 continuous motion styles, no numbers) */}
                      {activeMediaKind === 'image' && (
                        <div
                          data-testid="studio-bg-animations-panel"
                          className="pt-3 border-t border-[#D4D1C8] space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-[#1F2421] inline-flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5 text-[#1B573E]" />
                              <span>Animations du fond</span>
                            </span>
                            <button
                              type="button"
                              role="switch"
                              aria-checked={bgImageMotion}
                              data-testid="studio-bg-motion-checkbox"
                              onClick={() => setBgImageMotion((prev) => !prev)}
                              className={`h-7 px-3 rounded-full text-[11px] font-bold cursor-pointer transition-all inline-flex items-center gap-1.5 ${
                                bgImageMotion
                                  ? 'studio-pill-mint'
                                  : 'studio-pill-raised text-[#4F5551]'
                              }`}
                            >
                              {bgImageMotion && (
                                <Check className="w-3 h-3 stroke-[2.75] text-[#13251D]" />
                              )}
                              <span>{bgImageMotion ? 'Activée' : 'Désactivée'}</span>
                            </button>
                          </div>

                          <div
                            data-testid="studio-bg-animations-grid"
                            className="grid grid-cols-2 gap-1.5 max-h-[225px] overflow-y-auto no-scrollbar pr-0.5"
                          >
                            {QURAN_BACKGROUND_ANIMATIONS.map((anim) => {
                              const isCurrentStyle = bgMotionStyle === anim.id;
                              const isHighlighted = bgImageMotion && isCurrentStyle;
                              return (
                                <button
                                  key={anim.id}
                                  type="button"
                                  data-testid={`studio-bg-anim-${anim.id}`}
                                  aria-pressed={isHighlighted}
                                  onClick={() => {
                                    setBgMotionStyle(anim.id);
                                    if (!bgImageMotion) {
                                      setBgImageMotion(true);
                                    }
                                  }}
                                  className={`p-2 rounded-2xl text-left cursor-pointer transition-all flex items-start gap-2 ${
                                    isHighlighted
                                      ? 'studio-pill-mint'
                                      : isCurrentStyle
                                      ? 'bg-white/90 ring-2 ring-[#82C4A9]/65 text-[#1F2421]'
                                      : 'bg-white/75 hover:bg-white ring-1 ring-[#D4D1C8] text-[#1F2421]'
                                  }`}
                                >
                                  <span
                                    aria-hidden="true"
                                    className={`w-7 h-7 rounded-xl shrink-0 flex items-center justify-center ${
                                      isHighlighted
                                        ? 'bg-[#13251D]/12 text-[#13251D]'
                                        : 'bg-[#EAE8E1] text-[#1B573E]'
                                    }`}
                                  >
                                    {anim.id === 'zoom_breath' && (
                                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="12" cy="12" r="4" />
                                        <path d="M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4" />
                                      </svg>
                                    )}
                                    {anim.id === 'ken_burns_slow_in' && (
                                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                        <rect x="4" y="4" width="16" height="16" rx="3" opacity="0.45" />
                                        <rect x="8" y="8" width="8" height="8" rx="2" />
                                      </svg>
                                    )}
                                    {anim.id === 'ken_burns_slow_out' && (
                                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                        <rect x="7" y="7" width="10" height="10" rx="2" opacity="0.45" />
                                        <rect x="4" y="4" width="16" height="16" rx="3" />
                                      </svg>
                                    )}
                                    {anim.id === 'horizon_drift' && (
                                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M4 12h16M16 8l4 4-4 4M8 8l-4 4 4 4" />
                                      </svg>
                                    )}
                                    {anim.id === 'celestial_rise' && (
                                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M12 19V5M7 10l5-5 5 5" />
                                      </svg>
                                    )}
                                    {anim.id === 'floating_cloud' && (
                                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M4 14c3-5 6 5 8 0s5 5 8 0" />
                                      </svg>
                                    )}
                                    {anim.id === 'pendulum_sway' && (
                                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M5 17c4 3 10 3 14 0" />
                                        <path d="M12 5v9" />
                                        <circle cx="12" cy="15.5" r="2" />
                                      </svg>
                                    )}
                                    {anim.id === 'diagonal_voyage' && (
                                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M6 18L18 6M11 6h7v7" />
                                      </svg>
                                    )}
                                    {anim.id === 'lantern_pulse' && (
                                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="12" cy="12" r="3.5" />
                                        <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" />
                                      </svg>
                                    )}
                                    {anim.id === 'orbit_cinema' && (
                                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                        <ellipse cx="12" cy="12" rx="8" ry="4.5" transform="rotate(-24 12 12)" />
                                        <circle cx="17.5" cy="8.5" r="1.5" />
                                      </svg>
                                    )}
                                    {anim.id === 'mirage_shimmer' && (
                                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M4 9c2.5-2.5 5.5 2.5 8 0s5.5 2.5 8 0M4 15c2.5-2.5 5.5 2.5 8 0s5.5 2.5 8 0" />
                                      </svg>
                                    )}
                                  </span>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-1">
                                      <span className="text-[11px] font-bold leading-tight truncate">
                                        {anim.label}
                                      </span>
                                      {isHighlighted && (
                                        <Check className="w-3 h-3 stroke-[2.75] shrink-0 text-[#13251D]" />
                                      )}
                                    </div>
                                    <div className="text-[9.5px] opacity-75 leading-snug line-clamp-2 mt-0.5">
                                      {anim.description}
                                    </div>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Image / Video Background Adjustments */}
                      {activeMediaKind !== 'solid' && (
                        <div
                          data-testid="studio-bg-adjustments-panel"
                          className="pt-3 border-t border-[#D4D1C8] space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-[#1F2421]">
                              Réglages du fond
                            </span>
                            {(bgBrightness !== 50 || bgSharpness !== 50 || bgContrast !== 50) && (
                              <button
                                type="button"
                                data-testid="studio-bg-adjustments-reset-btn"
                                onClick={() => {
                                  setBgBrightness(50);
                                  setBgSharpness(50);
                                  setBgContrast(50);
                                }}
                                className="h-6 px-2.5 rounded-full studio-pill-raised text-[10.5px] font-semibold text-[#1B573E] cursor-pointer"
                              >
                                Réinitialiser
                              </button>
                            )}
                          </div>

                          <div className="space-y-2">
                            {[
                              {
                                id: 'brightness',
                                label: 'Luminosité',
                                val: bgBrightness,
                                onChange: setBgBrightness,
                              },
                              {
                                id: 'sharpness',
                                label: 'Netteté',
                                val: bgSharpness,
                                onChange: setBgSharpness,
                              },
                              {
                                id: 'contrast',
                                label: 'Contraste',
                                val: bgContrast,
                                onChange: setBgContrast,
                              },
                            ].map((ctrl) => (
                              <label
                                key={ctrl.id}
                                className="grid grid-cols-[76px_1fr_32px] items-center gap-2.5 cursor-pointer"
                              >
                                <span className="text-[11px] font-semibold text-[#4F5551]">
                                  {ctrl.label}
                                </span>
                                <input
                                  type="range"
                                  data-testid={`studio-bg-slider-${ctrl.id}`}
                                  aria-label={ctrl.label}
                                  min={0}
                                  max={100}
                                  step={1}
                                  value={ctrl.val}
                                  onChange={(e) => ctrl.onChange(Number(e.target.value))}
                                  className="w-full studio-range-mint cursor-pointer"
                                />
                                <span className="text-[11px] font-mono font-bold text-[#1F2421] tabular-nums text-right">
                                  {ctrl.val}
                                </span>
                              </label>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}

                {/* Bottom Readability & Color Controls */}
                <div
                  data-testid="studio-bottom-readability-panel"
                  className="pt-3 border-t border-[#D4D1C8] space-y-3.5"
                >
                  {/* Custom Logo Image (Bottom-Right opposite Le Sanctuaire watermark) */}
                  <div
                    data-testid="studio-logo-panel"
                    className="pb-3 border-b border-[#D4D1C8] flex items-center justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {customLogoUrl && planRules.allowCustomLogo ? (
                        <div
                          data-testid="studio-logo-preview"
                          className="w-9 h-9 rounded-xl studio-input-inset p-1 flex items-center justify-center shrink-0 overflow-hidden"
                        >
                          <img
                            src={customLogoUrl}
                            alt={customLogoName || 'Logo personnalisé'}
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                      ) : (
                        <div className="w-9 h-9 rounded-xl studio-pill-raised flex items-center justify-center shrink-0 text-[#1B573E]">
                          {planRules.allowCustomLogo ? (
                            <ImageIcon className="w-4 h-4" />
                          ) : (
                            <Lock className="w-4 h-4 text-[#8A5A19]" />
                          )}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="text-[11.5px] font-bold text-[#1F2421] leading-tight truncate">
                          {customLogoUrl && planRules.allowCustomLogo
                            ? customLogoName || 'Logo personnalisé'
                            : 'Votre logo (image)'}
                        </div>
                        <div className="text-[10px] text-[#565C58] leading-tight mt-0.5 truncate">
                          {planRules.allowCustomLogo
                            ? planRules.hasWatermark
                              ? 'Petit en bas à droite • opposé au filigrane'
                              : 'Centré en bas • sans filigrane Le Sanctuaire'
                            : 'Disponible dès le forfait Basique (3 000 FCFA/mois)'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        data-testid="studio-logo-upload-btn"
                        disabled={isSavingLogo}
                        onClick={() => {
                          if (!planRules.allowCustomLogo) {
                            setPlanRestrictionNotice(
                              'L’ajout de votre propre logo est disponible à partir du forfait Basique (3 000 FCFA/mois).'
                            );
                            onOpenPlansModal?.();
                            return;
                          }
                          logoFileInputRef.current?.click();
                        }}
                        className={`h-8 px-3 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all disabled:opacity-60 ${
                          planRules.allowCustomLogo
                            ? 'studio-pill-mint'
                            : 'studio-pill-raised text-[#8A5A19]'
                        }`}
                      >
                        {isSavingLogo ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : !planRules.allowCustomLogo ? (
                          <Lock className="w-3.5 h-3.5" />
                        ) : (
                          <Upload className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {!planRules.allowCustomLogo
                            ? 'Basique+'
                            : customLogoUrl
                            ? 'Changer'
                            : 'Ajouter'}
                        </span>
                      </button>

                      {customLogoUrl && planRules.allowCustomLogo && (
                        <button
                          type="button"
                          data-testid="studio-logo-remove-btn"
                          aria-label="Retirer le logo"
                          title="Retirer le logo"
                          onClick={handleRemoveCustomLogo}
                          className="w-8 h-8 rounded-full studio-pill-raised text-[#9B3431] hover:bg-[#EE9B98]/40 flex items-center justify-center cursor-pointer transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Row 1: Polarity + Contre-fond noir + Ombre (Coran / Quiz uniquement) */}
                  {!isVoiceNoteMode && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-semibold text-[#565C58]">Texte</div>
                      <div className="grid grid-cols-3 gap-1 p-1 rounded-full studio-well-inset text-xs font-semibold">
                        {[
                          { id: 'auto' as const, label: 'Auto' },
                          { id: 'light' as const, label: 'Blanc' },
                          { id: 'dark' as const, label: 'Noir' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            data-testid={`studio-text-polarity-${opt.id}`}
                            onClick={() => {
                              setTextColorOverride(opt.id);
                              setArabicTextColor(null);
                              setPhoneticsTextColor(null);
                              setFrenchTextColor(null);
                            }}
                            className={`h-7 rounded-full cursor-pointer transition-all ${
                              textColorOverride === opt.id && !hasCustomTextColors
                                ? 'studio-pill-mint'
                                : 'text-[#4F5551] hover:text-[#1F2421]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-[11px] font-semibold text-[#565C58]">Lisibilité</div>
                      <div className="grid grid-cols-2 gap-1.5 text-[11px] font-semibold">
                        <button
                          type="button"
                          data-testid="studio-black-backdrop-btn"
                          aria-pressed={bgBlackBackdrop}
                          onClick={() => {
                            setBgBlackBackdrop((prev) => {
                              const next = !prev;
                              if (next && bgVeilOpacity < 0.35) {
                                setBgVeilOpacity(0.45);
                              }
                              return next;
                            });
                          }}
                          className={`h-9 px-2.5 rounded-full cursor-pointer transition-all truncate ${
                            bgBlackBackdrop ? 'studio-pill-mint' : 'studio-pill-raised text-[#4F5551]'
                          }`}
                        >
                          Contre-fond noir
                        </button>
                        <button
                          type="button"
                          data-testid="studio-text-shadow-btn"
                          aria-pressed={textShadowBoost}
                          onClick={() => setTextShadowBoost((v) => !v)}
                          className={`h-9 px-2.5 rounded-full cursor-pointer transition-all truncate ${
                            textShadowBoost ? 'studio-pill-mint' : 'studio-pill-raised text-[#4F5551]'
                          }`}
                        >
                          Ombre texte
                        </button>
                      </div>
                    </div>
                  </div>
                  )}

                  {/* Row 2: Assombrissement / Voile (0 -> 100%) */}
                  {(!isQuizMode || bgBlackBackdrop) && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#565C58]">
                          {bgBlackBackdrop ? 'Contre-fond noir (opacité)' : 'Voile'}
                        </span>
                        <span className="text-[11px] font-mono font-bold text-[#1F2421] tabular-nums">
                          {Math.round(bgVeilOpacity * 100)}%
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <input
                          type="range"
                          data-testid="studio-veil-slider"
                          aria-label="Intensité du voile noir"
                          min={0}
                          max={90}
                          step={1}
                          value={Math.round(bgVeilOpacity * 100)}
                          onChange={(e) => setBgVeilOpacity(Number(e.target.value) / 100)}
                          className="flex-1 min-w-0 studio-range-mint cursor-pointer"
                        />
                        <div className="flex items-center gap-1 p-0.5 rounded-full studio-well-inset text-[10.5px] font-semibold tabular-nums shrink-0">
                          {[0, 0.25, 0.45, 0.65].map((alpha) => (
                            <button
                              key={alpha}
                              type="button"
                              onClick={() => setBgVeilOpacity(alpha)}
                              className={`h-6 px-2 rounded-full cursor-pointer transition-all ${
                                Math.abs(bgVeilOpacity - alpha) < 0.02
                                  ? 'studio-pill-mint'
                                  : 'text-[#4F5551] hover:text-[#1F2421]'
                              }`}
                            >
                              {Math.round(alpha * 100)}%
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Row 3: Custom Text Colors (Target + 10 Swatches BEFORE Color Wheel Circle) */}
                  {!isVoiceNoteMode && (
                  <div className="space-y-2 pt-2 border-t border-[#D4D1C8]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#565C58]">
                        Couleur d’écriture
                      </span>
                      {hasCustomTextColors && (
                        <button
                          type="button"
                          data-testid="studio-text-color-reset-btn"
                          onClick={() => {
                            setArabicTextColor(null);
                            setPhoneticsTextColor(null);
                            setFrenchTextColor(null);
                          }}
                          className="h-6 px-2.5 rounded-full studio-pill-raised text-[10.5px] font-semibold text-[#1B573E] cursor-pointer"
                        >
                          Couleur auto
                        </button>
                      )}
                    </div>

                    {/* Target Switcher: Tout / Arabe / Transcrit / Français (Coran uniquement) */}
                    {!isQuizMode && (
                      <div
                        data-testid="studio-color-target-group"
                        className="grid grid-cols-4 gap-1 p-1 rounded-full studio-well-inset text-[11px] font-semibold"
                      >
                        {[
                          { id: 'all' as const, label: 'Tout', dotColor: null },
                          { id: 'arabic' as const, label: 'Arabe', dotColor: arabicTextColor },
                          { id: 'phonetics' as const, label: 'Transcrit', dotColor: phoneticsTextColor },
                          { id: 'french' as const, label: 'Français', dotColor: frenchTextColor },
                        ].map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            data-testid={`studio-color-target-${t.id}`}
                            onClick={() => setColorTarget(t.id)}
                            className={`h-7 px-1.5 rounded-full inline-flex items-center justify-center gap-1 cursor-pointer transition-all truncate ${
                              colorTarget === t.id
                                ? 'studio-pill-mint'
                                : 'text-[#4F5551] hover:text-[#1F2421]'
                            }`}
                          >
                            <span>{t.label}</span>
                            {t.dotColor && (
                              <span
                                className="w-2 h-2 rounded-full ring-1 ring-black/20 shrink-0"
                                style={{ backgroundColor: t.dotColor }}
                              />
                            )}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* 10 Curated Color Swatches BEFORE the Color Wheel Circle */}
                    <div
                      data-testid="studio-text-color-swatches"
                      className="flex flex-wrap items-center gap-2 pt-0.5"
                    >
                      {STUDIO_TEXT_COLOR_SWATCHES.map((sw, idx) => {
                        const isSelected =
                          activeTargetColorHex.toUpperCase() === sw.hex.toUpperCase() &&
                          (colorTarget === 'all'
                            ? arabicTextColor?.toUpperCase() === sw.hex.toUpperCase() &&
                              frenchTextColor?.toUpperCase() === sw.hex.toUpperCase()
                            : colorTarget === 'arabic'
                            ? arabicTextColor?.toUpperCase() === sw.hex.toUpperCase()
                            : colorTarget === 'phonetics'
                            ? phoneticsTextColor?.toUpperCase() === sw.hex.toUpperCase()
                            : frenchTextColor?.toUpperCase() === sw.hex.toUpperCase());
                        return (
                          <button
                            key={sw.hex}
                            type="button"
                            data-testid={`studio-color-swatch-${idx}`}
                            aria-label={`Couleur ${sw.label}`}
                            title={sw.label}
                            onClick={() => applyCustomTextColor(sw.hex)}
                            className={`w-6 h-6 rounded-full cursor-pointer transition-transform shadow-[0_2px_6px_rgba(24,28,26,0.18)] ${
                              isSelected
                                ? 'ring-[2.5px] ring-[#1B573E] ring-offset-2 ring-offset-[#EAE8E1] scale-110'
                                : 'ring-1 ring-[#B8B5AC] hover:scale-110'
                            }`}
                            style={{ backgroundColor: sw.hex }}
                          />
                        );
                      })}

                      {/* Rainbow Color Wheel Circle positioned AFTER the 10 color presets */}
                      <label
                        data-testid="studio-color-wheel-label"
                        title="Cercle des couleurs"
                        aria-label="Cercle des couleurs personnalisé"
                        className="relative w-7 h-7 rounded-full cursor-pointer flex items-center justify-center shadow-[0_2px_8px_rgba(24,28,26,0.22)] ring-1 ring-white/70 hover:scale-110 transition-transform shrink-0"
                        style={{
                          background:
                            'conic-gradient(#EF4444, #F59E0B, #EAB308, #22C55E, #06B6D4, #3B82F6, #A855F7, #EC4899, #EF4444)',
                        }}
                      >
                        <span
                          className="w-3 h-3 rounded-full ring-2 ring-white shadow-sm pointer-events-none"
                          style={{ backgroundColor: activeTargetColorHex }}
                        />
                        <input
                          type="color"
                          data-testid="studio-color-wheel-input"
                          aria-label="Choisir une couleur dans le cercle"
                          value={activeTargetColorHex}
                          onChange={(e) => applyCustomTextColor(e.target.value)}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>
                  )}

                  {/* Row 4: Luminous Text Contours ("Contours lumineux") */}
                  {!isQuizMode && !isVoiceNoteMode && (
                    <div
                      data-testid="studio-text-glow-contour-panel"
                      className="space-y-2.5 pt-2.5 border-t border-[#D4D1C8]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-semibold text-[#565C58]">
                            Contours lumineux
                          </span>
                          {textOutlineGlowEnabled && (
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{
                                backgroundColor:
                                  textOutlineColor ||
                                  (isLightSurface && !bgBlackBackdrop ? '#047857' : '#FBBF24'),
                                boxShadow: `0 0 8px ${
                                  textOutlineColor ||
                                  (isLightSurface && !bgBlackBackdrop ? '#047857' : '#FBBF24')
                                }`,
                              }}
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <button
                          type="button"
                          data-testid="studio-text-glow-toggle-btn"
                          aria-pressed={textOutlineGlowEnabled}
                          onClick={() => {
                            setTextOutlineGlowEnabled((prev) => {
                              const next = !prev;
                              if (next && !textOutlineColor) {
                                setTextOutlineColor(
                                  isLightSurface && !bgBlackBackdrop ? '#047857' : '#FBBF24'
                                );
                              }
                              return next;
                            });
                          }}
                          className={`h-8 px-3 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                            textOutlineGlowEnabled
                              ? 'studio-pill-mint'
                              : 'studio-pill-raised text-[#4F5551]'
                          }`}
                        >
                          {textOutlineGlowEnabled && (
                            <Check className="w-3 h-3 stroke-[2.75] shrink-0" />
                          )}
                          <span>{textOutlineGlowEnabled ? 'Activés' : 'Ajouter'}</span>
                        </button>
                      </div>

                      <div
                        data-testid="studio-glow-color-swatches"
                        className="flex flex-wrap items-center gap-2"
                      >
                        {STUDIO_GLOW_OUTLINE_SWATCHES.map((sw, idx) => {
                          const resolvedCurrent =
                            textOutlineColor ||
                            (isLightSurface && !bgBlackBackdrop ? '#047857' : '#FBBF24');
                          const isSelected =
                            textOutlineGlowEnabled &&
                            resolvedCurrent.toUpperCase() === sw.hex.toUpperCase();
                          return (
                            <button
                              key={sw.hex}
                              type="button"
                              data-testid={`studio-glow-swatch-${idx}`}
                              aria-label={`Contour lumineux ${sw.label}`}
                              title={sw.label}
                              onClick={() => {
                                setTextOutlineColor(sw.hex);
                                setTextOutlineGlowEnabled(true);
                              }}
                              className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                                isSelected
                                  ? 'ring-[2.5px] ring-[#1B573E] ring-offset-2 ring-offset-[#EAE8E1] scale-110'
                                  : 'ring-1 ring-white/75 hover:scale-110'
                              }`}
                              style={{
                                backgroundColor: sw.hex,
                                boxShadow: `0 0 8px ${sw.hex}99`,
                              }}
                            />
                          );
                        })}

                        <label
                          data-testid="studio-glow-color-wheel-label"
                          title="Couleur de contour personnalisée"
                          aria-label="Choisir une couleur de contour lumineux"
                          className="relative w-7 h-7 rounded-full cursor-pointer flex items-center justify-center shadow-[0_2px_8px_rgba(24,28,26,0.22)] ring-1 ring-white/70 hover:scale-110 transition-transform shrink-0"
                          style={{
                            background:
                              'conic-gradient(#EF4444, #F59E0B, #EAB308, #22C55E, #06B6D4, #3B82F6, #A855F7, #EC4899, #EF4444)',
                          }}
                        >
                          <span
                            className="w-3 h-3 rounded-full ring-2 ring-white shadow-sm pointer-events-none"
                            style={{
                              backgroundColor:
                                textOutlineColor ||
                                (isLightSurface && !bgBlackBackdrop ? '#047857' : '#FBBF24'),
                            }}
                          />
                          <input
                            type="color"
                            data-testid="studio-glow-color-wheel-input"
                            aria-label="Cercle des couleurs de contour lumineux"
                            value={
                              textOutlineColor ||
                              (isLightSurface && !bgBlackBackdrop ? '#047857' : '#FBBF24')
                            }
                            onChange={(e) => {
                              setTextOutlineColor(e.target.value);
                              setTextOutlineGlowEnabled(true);
                            }}
                            className="sr-only"
                          />
                        </label>
                      </div>

                      {textOutlineGlowEnabled && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[11px] font-semibold">
                              <span className="text-[#565C58]">Épaisseur du contour</span>
                              <span className="font-mono font-bold text-[#1F2421] tabular-nums">
                                {textOutlineWidth}px
                              </span>
                            </div>
                            <input
                              type="range"
                              data-testid="studio-glow-width-slider"
                              aria-label="Épaisseur du contour lumineux"
                              min={1}
                              max={8}
                              step={1}
                              value={textOutlineWidth}
                              onChange={(e) => setTextOutlineWidth(Number(e.target.value))}
                              className="w-full studio-range-mint cursor-pointer"
                            />
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[11px] font-semibold">
                              <span className="text-[#565C58]">Intensité lumineuse</span>
                              <span className="font-mono font-bold text-[#1F2421] tabular-nums">
                                {textGlowIntensity}%
                              </span>
                            </div>
                            <input
                              type="range"
                              data-testid="studio-glow-intensity-slider"
                              aria-label="Intensité lumineuse du contour"
                              min={10}
                              max={100}
                              step={5}
                              value={textGlowIntensity}
                              onChange={(e) => setTextGlowIntensity(Number(e.target.value))}
                              className="w-full studio-range-mint cursor-pointer"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                </section>
              </div>
            )}
          </div>
        </div>
      </div>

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
                        ? 'bg-[#9ED9C1]/50 text-[#11221A]'
                        : 'hover:bg-[#DFDDD5]/70 text-[#1F2421]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                          checked
                            ? 'bg-[#83C6AA] border-[#5BB68F] text-[#11221A]'
                            : 'border-[#B8B5AC] bg-[#F2F0EA]'
                        }`}
                      >
                        {checked && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                      <span className="text-xs font-semibold truncate">
                        {s.number}. {s.name}
                      </span>
                    </div>
                    <span className="font-arabic text-base text-[#1B573E] shrink-0 pl-2" dir="rtl">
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
        defaultScriptText={
          isVoiceNoteMode && !isVoiceNoteQuranSource ? voiceNoteConfig.messageText : ''
        }
      />
    </div>
  );
};