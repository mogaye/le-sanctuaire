import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Captions,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardPaste,
  Download,
  Eye,
  Grid3x3,
  Loader2,
  Lock,
  Maximize2,
  Minimize2,
  Monitor,
  MousePointer2,
  Move,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Scan,
  Share2,
  Smartphone,
  Square,
  Tablet,
  Trash2,
  Type,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  ContinuousTimeline,
  StudioAyahItem,
  VIDEO_QUALITY_PRESETS,
  VideoFormatId,
  VideoFormatPreset,
  VideoQualityId,
  VideoTemplateId,
  findActiveTimelineEntry,
  formatTimeMMSS,
  getDeviceSimulationMeta,
} from '../../utils/mobileVideoStudioUtils';
import {
  VideoCanvasRenderOptions,
  loadCanvasBackgroundImage,
  precomputeVideoCanvasLayout,
  renderVideoCanvasFrame,
} from '../../utils/canvasVideoRenderer';
import {
  QuranBackgroundAnimationId,
  QuranSlideshowTimingMode,
  QuranTransitionSelectionMode,
} from '../../utils/quranImageTransitions';
import { formatStudioBytes } from '../../utils/studioMediaLibrary';
import {
  SubscriptionPlanId,
  isQualityAllowedForPlan,
} from '../../utils/subscriptionPlans';
import {
  VoiceNoteLongTextMode,
  VoiceNoteTextDiscretion,
} from '../../utils/voiceNoteUtils';
import { SubtitleCue, SubtitleStyleConfig } from '../../utils/subtitleUtils';
import type { StudioColorGradingConfig } from '../../utils/studioColorGrading';
import {
  StudioImageOverlayItem,
  renderImageOverlaysOnCanvas,
  resolveImageOverlayFrameState,
} from '../../utils/studioImageOverlays';
import {
  StudioTextOverlayItem,
  renderTextOverlaysOnCanvas,
  resolveTextOverlayFrameState,
} from '../../utils/studioTextOverlays';
import {
  CanvasElementTransform,
  StudioCanvasElementId,
  StudioCanvasElementsConfig,
  getStudioCanvasElementDescriptors,
  hasModifiedCanvasElements,
  normalizeCanvasElementsConfig,
} from '../../utils/studioCanvasElements';
import { SubtitleOverlayLayer } from './SubtitleOverlayLayer';

export interface StudioDirectDownloadState {
  status: 'idle' | 'preparing' | 'ready' | 'error';
  progressPct: number;
  statusLabel: string;
  errorMsg: string | null;
  url: string | null;
  filename: string | null;
  sizeBytes: number | null;
  downloaded: boolean;
  canShare: boolean;
}

interface StudioLiveMonitorProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  isPcMode: boolean;
  format: VideoFormatPreset;
  onSelectFormat: (id: VideoFormatId) => void;
  qualityId: VideoQualityId;
  onSelectQuality: (id: VideoQualityId) => void;
  ayahs: StudioAyahItem[];
  timeline: ContinuousTimeline;
  surahName: string;
  surahNumber: number;
  startAyah: number;
  endAyah: number;
  selectedSurahsCount: number;
  reciterName: string;
  activeMediaKind: 'video' | 'image' | 'solid';
  activeMediaUrl: string | null;
  bgSlideshowUrls?: string[];
  bgSlideshowTimingMode?: QuranSlideshowTimingMode;
  bgSlideshowIntervalSec?: number;
  bgSlideshowTransitionMode?: QuranTransitionSelectionMode;
  bgSlideshowTransitionDurationSec?: number;
  logoImageUrl?: string | null;
  isLightSurface: boolean;
  bgSurfaceColor: string;
  bgVeilOpacity: number;
  bgBlackBackdrop: boolean;
  bgBrightness: number;
  bgSharpness: number;
  bgContrast: number;
  bgImageMotion: boolean;
  bgMotionStyle?: QuranBackgroundAnimationId;
  textShadowBoost: boolean;
  arabicTextColor: string | null;
  phoneticsTextColor: string | null;
  frenchTextColor: string | null;
  textOutlineGlowEnabled?: boolean;
  textOutlineColor?: string | null;
  textOutlineWidth?: number;
  textGlowIntensity?: number;
  showArabic: boolean;
  useTajweed: boolean;
  showPhonetics: boolean;
  showFrench: boolean;
  showSurahHeader: boolean;
  textScale: 'compact' | 'standard' | 'grand';
  flowMode: VideoTemplateId;
  simStatus: 'idle' | 'loading' | 'playing' | 'paused' | 'ended';
  simTimeSec: number;
  isLoadingVerses: boolean;
  voiceEffectStatusText?: string | null;
  onTogglePlay: () => void;
  onSeek: (sec: number) => void;
  onJumpToSegmentIndex: (index: number) => void;
  onDetectedVideoDurationSec?: (durationSec: number) => void;
  onMediaElementsChange?: (media: {
    bgImage: HTMLImageElement | null;
    bgSlideshowImages: HTMLImageElement[];
    bgVideo: HTMLVideoElement | null;
  }) => void;
  onLayoutReady?: (data: {
    layout: ReturnType<typeof precomputeVideoCanvasLayout> | null;
    renderOpts: VideoCanvasRenderOptions;
  }) => void;
  downloadState: StudioDirectDownloadState;
  onStartDownload: () => void;
  onCancelDownload: () => void;
  onDirectLinkClicked: () => void;
  onShareVideo: () => void;
  showWatermark?: boolean;
  planId?: SubscriptionPlanId;
  userEmail?: string | null;
  planName?: string;
  remainingVideos?: number | null;
  monthlyLimit?: number | null;
  requiresAuth?: boolean;
  onRequestAuth?: () => void;
  onRequestUpgrade?: () => void;
  customRenderFrame?: (
    ctx: CanvasRenderingContext2D,
    tSec: number,
    opts: VideoCanvasRenderOptions
  ) => void;
  segmentCount?: number;
  animateBackgroundWhenIdle?: boolean;
  customOverlayText?: string;
  customOverlayMode?: VoiceNoteLongTextMode;
  customOverlayPosition?: 'top' | 'bottom';
  customOverlayDiscretion?: VoiceNoteTextDiscretion;
  subtitleCues?: SubtitleCue[];
  subtitleStyle?: SubtitleStyleConfig;
  liveSubtitleInterimText?: string;
  onOpenSubtitleDrawer?: () => void;
  colorGrading?: StudioColorGradingConfig;
  bypassColorGrading?: boolean;
  onToggleBypassColorGrading?: () => void;
  showGridOverlay?: boolean;
  onToggleGridOverlay?: () => void;
  showSafeZones?: boolean;
  onToggleSafeZones?: () => void;
  canvasZoomPct?: number | null;
  onChangeCanvasZoomPct?: (pct: number | null) => void;
  audioMuted?: boolean;
  onToggleAudioMute?: () => void;
  audioVolumePct?: number;
  onChangeAudioVolumePct?: (pct: number) => void;
  compactNleMode?: boolean;
  imageOverlays?: StudioImageOverlayItem[];
  selectedImageOverlayId?: string | null;
  onSelectImageOverlay?: (id: string | null) => void;
  onUpdateImageOverlay?: (id: string, patch: Partial<StudioImageOverlayItem>) => void;
  onRemoveImageOverlay?: (id: string) => void;
  onOverlayImagesChange?: (map: Map<string, HTMLImageElement>) => void;
  textOverlays?: StudioTextOverlayItem[];
  selectedTextOverlayId?: string | null;
  onSelectTextOverlay?: (id: string | null) => void;
  onAddTextOverlay?: (
    initialText?: string,
    opts?: { xPct?: number; yPct?: number; startInlineEdit?: boolean }
  ) => string | null;
  onUpdateTextOverlay?: (id: string, patch: Partial<StudioTextOverlayItem>) => void;
  onRemoveTextOverlay?: (id: string) => void;
  editableBuiltinTexts?: Partial<Record<StudioCanvasElementId, string>>;
  onUpdateBuiltinText?: (id: StudioCanvasElementId, nextText: string) => void;
  studioMode?: 'quran' | 'voice_note' | 'quiz';
  voiceNoteLayoutStyle?: string;
  voiceNoteTextPosition?: string;
  hasVoiceHeader?: boolean;
  hasVoiceFooter?: boolean;
  hasVoiceMessage?: boolean;
  canvasElements?: StudioCanvasElementsConfig;
  isCanvasEditMode?: boolean;
  onToggleCanvasEditMode?: () => void;
  selectedCanvasElementId?: StudioCanvasElementId | 'subtitles' | null;
  onSelectCanvasElement?: (id: StudioCanvasElementId | 'subtitles' | null) => void;
  onUpdateCanvasElement?: (
    id: StudioCanvasElementId,
    patch: Partial<CanvasElementTransform>
  ) => void;
  onResetCanvasElements?: () => void;
  onUpdateSubtitleStyle?: (patch: Partial<SubtitleStyleConfig>) => void;
}

export const StudioLiveMonitor: React.FC<StudioLiveMonitorProps> = ({
  canvasRef,
  isPcMode,
  format,
  onSelectFormat,
  qualityId,
  onSelectQuality,
  ayahs,
  timeline,
  surahName,
  surahNumber,
  startAyah,
  endAyah,
  selectedSurahsCount,
  reciterName,
  activeMediaKind,
  activeMediaUrl,
  bgSlideshowUrls,
  bgSlideshowTimingMode = 'even',
  bgSlideshowIntervalSec = 6,
  bgSlideshowTransitionMode = 'auto_cycle',
  bgSlideshowTransitionDurationSec = 1.4,
  logoImageUrl,
  isLightSurface,
  bgSurfaceColor,
  bgVeilOpacity,
  bgBlackBackdrop,
  bgBrightness,
  bgSharpness,
  bgContrast,
  bgImageMotion,
  bgMotionStyle = 'zoom_breath',
  textShadowBoost,
  arabicTextColor,
  phoneticsTextColor,
  frenchTextColor,
  textOutlineGlowEnabled = false,
  textOutlineColor = null,
  textOutlineWidth = 3,
  textGlowIntensity = 60,
  showArabic,
  useTajweed,
  showPhonetics,
  showFrench,
  showSurahHeader,
  textScale,
  flowMode,
  simStatus,
  simTimeSec,
  isLoadingVerses,
  voiceEffectStatusText = null,
  onTogglePlay,
  onSeek,
  onJumpToSegmentIndex,
  onDetectedVideoDurationSec,
  onMediaElementsChange,
  onLayoutReady,
  downloadState,
  onStartDownload,
  onCancelDownload,
  onDirectLinkClicked,
  onShareVideo,
  showWatermark = true,
  planId = 'test' as SubscriptionPlanId,
  userEmail = null,
  planName = 'Test',
  remainingVideos = 3,
  monthlyLimit = 3,
  requiresAuth = false,
  onRequestAuth,
  onRequestUpgrade,
  customRenderFrame,
  segmentCount,
  animateBackgroundWhenIdle = false,
  customOverlayText,
  customOverlayMode = 'auto_pages',
  customOverlayPosition = 'bottom' as 'top' | 'bottom',
  customOverlayDiscretion = 'discreet',
  subtitleCues = [],
  subtitleStyle,
  liveSubtitleInterimText,
  onOpenSubtitleDrawer,
  colorGrading,
  bypassColorGrading = false,
  onToggleBypassColorGrading,
  showGridOverlay = false,
  onToggleGridOverlay,
  showSafeZones = false,
  onToggleSafeZones,
  canvasZoomPct = null,
  onChangeCanvasZoomPct,
  audioMuted = false,
  onToggleAudioMute,
  audioVolumePct = 100,
  onChangeAudioVolumePct,
  compactNleMode = false,
  imageOverlays = [],
  selectedImageOverlayId = null,
  onSelectImageOverlay,
  onUpdateImageOverlay,
  onRemoveImageOverlay,
  onOverlayImagesChange,
  textOverlays = [],
  selectedTextOverlayId = null,
  onSelectTextOverlay,
  onAddTextOverlay,
  onUpdateTextOverlay,
  onRemoveTextOverlay,
  editableBuiltinTexts,
  onUpdateBuiltinText,
  studioMode = 'quran' as 'quran' | 'voice_note' | 'quiz',
  voiceNoteLayoutStyle,
  voiceNoteTextPosition,
  hasVoiceHeader = true,
  hasVoiceFooter = false,
  hasVoiceMessage = true,
  canvasElements,
  isCanvasEditMode = false,
  onToggleCanvasEditMode,
  selectedCanvasElementId = null,
  onSelectCanvasElement,
  onUpdateCanvasElement,
  onResetCanvasElements,
  onUpdateSubtitleStyle,
}) => {
  const videoHostRef = useRef<HTMLDivElement | null>(null);
  const bgImageRef = useRef<HTMLImageElement | null>(null);
  const bgSlideshowImagesRef = useRef<HTMLImageElement[]>([]);
  const bgVideoRef = useRef<HTMLVideoElement | null>(null);
  const logoImageRef = useRef<HTMLImageElement | null>(null);
  const overlayImagesMapRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const overlayDragRef = useRef<{
    id: string;
    startClientX: number;
    startClientY: number;
    startXPct: number;
    startYPct: number;
    moved: boolean;
  } | null>(null);
  const textDragRef = useRef<{
    id: string;
    startClientX: number;
    startClientY: number;
    startXPct: number;
    startYPct: number;
    moved: boolean;
  } | null>(null);
  const canvasElDragRef = useRef<
    | {
        kind: 'element';
        id: StudioCanvasElementId;
        label: string;
        startClientX: number;
        startClientY: number;
        startOffsetX: number;
        startOffsetY: number;
      }
    | {
        kind: 'subtitles';
        label: string;
        startClientX: number;
        startClientY: number;
        startOffsetX: number;
        startCenterYPct: number;
      }
    | null
  >(null);
  const pendingDirectDragRef = useRef<
    | {
        kind: 'text_overlay';
        id: string;
        label: string;
        startClientX: number;
        startClientY: number;
        startXPct: number;
        startYPct: number;
      }
    | {
        kind: 'image_overlay';
        id: string;
        label: string;
        startClientX: number;
        startClientY: number;
        startXPct: number;
        startYPct: number;
      }
    | {
        kind: 'element';
        id: StudioCanvasElementId;
        label: string;
        startClientX: number;
        startClientY: number;
        startOffsetX: number;
        startOffsetY: number;
      }
    | {
        kind: 'subtitles';
        label: string;
        startClientX: number;
        startClientY: number;
        startOffsetX: number;
        startCenterYPct: number;
      }
    | null
  >(null);
  const suppressCanvasClickRef = useRef<boolean>(false);
  const [inlineTextEditor, setInlineTextEditor] = useState<{
    kind: 'text_overlay' | 'builtin';
    id: string;
    value: string;
    xPct: number;
    yPct: number;
  } | null>(null);
  const inlineTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [activeDragGuide, setActiveDragGuide] = useState<{
    label: string;
    offsetX: number;
    offsetY: number;
    snapX: boolean;
    snapY: boolean;
  } | null>(null);
  const [bgReadyTick, setBgReadyTick] = useState(0);
  const [slideshowReadyTick, setSlideshowReadyTick] = useState(0);
  const [logoReadyTick, setLogoReadyTick] = useState(0);
  const [overlayImgReadyTick, setOverlayImgReadyTick] = useState(0);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const measureCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fontsReadyTick, setFontsReadyTick] = useState(0);
  const [canvasMountTick, setCanvasMountTick] = useState(0);
  const [isFullscreenSim, setIsFullscreenSim] = useState(false);
  const [isDesktopLg, setIsDesktopLg] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const syncMq = () => setIsDesktopLg(mq.matches);
    syncMq();
    if (mq.addEventListener) {
      mq.addEventListener('change', syncMq);
      return () => mq.removeEventListener('change', syncMq);
    }
    mq.addListener(syncMq);
    return () => mq.removeListener(syncMq);
  }, []);

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const w = Math.floor(el.clientWidth);
      const h = Math.floor(el.clientHeight);
      setStageSize((prev) =>
        prev.width === w && prev.height === h ? prev : { width: w, height: h }
      );
    };
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const ro = new ResizeObserver(() => measure());
    ro.observe(el);
    return () => ro.disconnect();
  }, [isFullscreenSim, isDesktopLg]);

  useEffect(() => {
    if (!isFullscreenSim) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreenSim(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreenSim]);

  useEffect(() => {
    let mounted = true;
    if (typeof document !== 'undefined' && document.fonts) {
      Promise.allSettled([
        document.fonts.load("400 32px 'Amiri'", 'بِسْمِ ٱللَّهِ'),
        document.fonts.load("700 32px 'Amiri'", 'بِسْمِ ٱللَّهِ'),
        document.fonts.load("400 32px 'Scheherazade New'", 'بِسْمِ ٱللَّهِ'),
        document.fonts.load("700 32px 'Scheherazade New'", 'بِسْمِ ٱللَّهِ'),
        document.fonts.load("400 32px 'Aref Ruqaa'", 'بِسْمِ ٱللَّهِ'),
        document.fonts.load("700 32px 'Aref Ruqaa'", 'بِسْمِ ٱللَّهِ'),
        document.fonts.load("400 32px 'Noto Kufi Arabic'", 'بِسْمِ ٱللَّهِ'),
        document.fonts.load("600 32px 'Noto Kufi Arabic'", 'بِسْمِ ٱللَّهِ'),
        document.fonts.load("700 32px 'Noto Kufi Arabic'", 'بِسْمِ ٱللَّهِ'),
        document.fonts.load("400 24px 'Cormorant Garamond'", "Au nom d'Allah"),
        document.fonts.load("600 24px 'Cormorant Garamond'", "Au nom d'Allah"),
        document.fonts.load("italic 400 24px 'Cormorant Garamond'", "Au nom d'Allah"),
        document.fonts.load("italic 600 24px 'Cormorant Garamond'", "Au nom d'Allah"),
        document.fonts.load("600 20px 'Cinzel'", 'VERSET 1'),
        document.fonts.load("700 24px 'Plus Jakarta Sans'", "Au nom d'Allah"),
        document.fonts.load("700 24px 'Montserrat'", "Au nom d'Allah"),
        document.fonts.load("700 24px 'Poppins'", "Au nom d'Allah"),
        document.fonts.load("600 24px 'Oswald'", "Au nom d'Allah"),
        document.fonts.load("400 24px 'Bebas Neue'", "Au nom d'Allah"),
        document.fonts.load("700 24px 'Nunito'", "Au nom d'Allah"),
        document.fonts.load("700 24px 'Playfair Display'", "Au nom d'Allah"),
        document.fonts.load("700 24px 'Caveat'", "Au nom d'Allah"),
        document.fonts.load("700 24px 'JetBrains Mono'", "Au nom d'Allah"),
      ])
        .then(() => document.fonts.ready)
        .then(() => {
          if (mounted) setFontsReadyTick((t) => t + 1);
        })
        .catch(() => {});
    }
    return () => {
      mounted = false;
    };
  }, []);

  // Sync background media into canvas renderer cleanly
  useEffect(() => {
    let active = true;
    bgImageRef.current = null;
    if (bgVideoRef.current) {
      try {
        bgVideoRef.current.pause();
        bgVideoRef.current.removeAttribute('src');
        bgVideoRef.current.load();
        bgVideoRef.current.remove();
      } catch {}
      bgVideoRef.current = null;
    }

    if (activeMediaKind === 'image' && activeMediaUrl) {
      loadCanvasBackgroundImage(activeMediaUrl).then((img) => {
        if (!active) return;
        bgImageRef.current = img;
        onMediaElementsChange?.({
          bgImage: img,
          bgSlideshowImages: bgSlideshowImagesRef.current,
          bgVideo: null,
        });
        setBgReadyTick((t) => t + 1);
      });
    } else if (activeMediaKind === 'video' && activeMediaUrl) {
      const vid = document.createElement('video');
      const isExternalHttp =
        /^https?:\/\//i.test(activeMediaUrl) &&
        (typeof window === 'undefined' || !activeMediaUrl.startsWith(window.location.origin));
      if (isExternalHttp) {
        vid.crossOrigin = 'anonymous';
      }
      vid.muted = true;
      vid.loop = true;
      vid.playsInline = true;
      vid.autoplay = true;
      vid.preload = 'auto';
      vid.style.width = '16px';
      vid.style.height = '16px';
      vid.style.pointerEvents = 'none';
      if (videoHostRef.current) {
        videoHostRef.current.appendChild(vid);
      } else {
        document.body.appendChild(vid);
      }

      const markReady = () => {
        if (!active) return;
        bgVideoRef.current = vid;
        if (Number.isFinite(vid.duration) && vid.duration > 0) {
          onDetectedVideoDurationSec?.(Number(vid.duration.toFixed(2)));
        }
        vid.play().catch(() => {});
        onMediaElementsChange?.({
          bgImage: null,
          bgSlideshowImages: bgSlideshowImagesRef.current,
          bgVideo: vid,
        });
        setBgReadyTick((t) => t + 1);
      };
      vid.onloadedmetadata = () => {
        if (!active) return;
        if (Number.isFinite(vid.duration) && vid.duration > 0) {
          onDetectedVideoDurationSec?.(Number(vid.duration.toFixed(2)));
        }
      };
      vid.onloadeddata = markReady;
      vid.oncanplay = markReady;
      vid.onerror = () => {
        if (!active) return;
        bgVideoRef.current = null;
        onMediaElementsChange?.({
          bgImage: null,
          bgSlideshowImages: bgSlideshowImagesRef.current,
          bgVideo: null,
        });
        setBgReadyTick((t) => t + 1);
      };
      vid.src = activeMediaUrl;
      vid.load();
    } else {
      onMediaElementsChange?.({
        bgImage: null,
        bgSlideshowImages: bgSlideshowImagesRef.current,
        bgVideo: null,
      });
      setBgReadyTick((t) => t + 1);
    }

    return () => {
      active = false;
      if (bgVideoRef.current) {
        try {
          bgVideoRef.current.pause();
          bgVideoRef.current.removeAttribute('src');
          bgVideoRef.current.load();
          bgVideoRef.current.remove();
        } catch {}
        bgVideoRef.current = null;
      }
    };
  }, [activeMediaKind, activeMediaUrl]);

  // Preload multi-image slideshow sequence cleanly
  const bgSlideshowKey = useMemo(
    () => (bgSlideshowUrls && bgSlideshowUrls.length > 0 ? bgSlideshowUrls.join('|') : ''),
    [bgSlideshowUrls]
  );

  useEffect(() => {
    let active = true;
    const urls = (bgSlideshowUrls || []).filter((u): u is string => Boolean(u));
    if (urls.length === 0) {
      bgSlideshowImagesRef.current = [];
      onMediaElementsChange?.({
        bgImage: bgImageRef.current,
        bgSlideshowImages: [],
        bgVideo: bgVideoRef.current,
      });
      setSlideshowReadyTick((t) => t + 1);
      return () => {
        active = false;
      };
    }

    Promise.all(urls.map((u) => loadCanvasBackgroundImage(u))).then((loaded) => {
      if (!active) return;
      const valid = loaded.filter(
        (img): img is HTMLImageElement => Boolean(img && img.width > 0 && img.height > 0)
      );
      bgSlideshowImagesRef.current = valid;
      onMediaElementsChange?.({
        bgImage: bgImageRef.current || valid[0] || null,
        bgSlideshowImages: valid,
        bgVideo: bgVideoRef.current,
      });
      setSlideshowReadyTick((t) => t + 1);
    });

    return () => {
      active = false;
    };
  }, [bgSlideshowKey]);

  // Sync optional bottom-right custom logo image cleanly into canvas renderer
  useEffect(() => {
    let active = true;
    logoImageRef.current = null;
    if (!logoImageUrl) {
      setLogoReadyTick((t) => t + 1);
      return () => {
        active = false;
      };
    }
    loadCanvasBackgroundImage(logoImageUrl).then((img) => {
      if (!active) return;
      logoImageRef.current = img;
      setLogoReadyTick((t) => t + 1);
    });
    return () => {
      active = false;
    };
  }, [logoImageUrl]);

  const overlayImageUrlsKey = useMemo(
    () =>
      Array.from(new Set(imageOverlays.map((o) => o.url).filter(Boolean))).join('|'),
    [imageOverlays]
  );

  useEffect(() => {
    let active = true;
    const urls = Array.from(new Set(imageOverlays.map((o) => o.url).filter(Boolean)));
    if (urls.length === 0) {
      overlayImagesMapRef.current = new Map();
      onOverlayImagesChange?.(overlayImagesMapRef.current);
      setOverlayImgReadyTick((t) => t + 1);
      return () => {
        active = false;
      };
    }

    const nextMap = new Map(overlayImagesMapRef.current);
    const missing = urls.filter((u) => !nextMap.has(u));
    if (missing.length === 0) {
      onOverlayImagesChange?.(nextMap);
      return () => {
        active = false;
      };
    }

    Promise.all(
      missing.map(async (u) => {
        const img = await loadCanvasBackgroundImage(u);
        return [u, img] as const;
      })
    ).then((pairs) => {
      if (!active) return;
      const updated = new Map(overlayImagesMapRef.current);
      for (const [u, img] of pairs) {
        if (img && img.width > 0 && img.height > 0) {
          updated.set(u, img);
        }
      }
      overlayImagesMapRef.current = updated;
      onOverlayImagesChange?.(updated);
      setOverlayImgReadyTick((t) => t + 1);
    });

    return () => {
      active = false;
    };
  }, [overlayImageUrlsKey]);

  const renderOpts: VideoCanvasRenderOptions = useMemo(
    () => ({
      width: format.previewWidth,
      height: format.previewHeight,
      surahName,
      surahNumber,
      startAyah,
      endAyah,
      selectedSurahsCount,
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
      bgImage: bgImageRef.current,
      bgSlideshowImages:
        bgSlideshowImagesRef.current.length > 0 ? bgSlideshowImagesRef.current : undefined,
      bgSlideshowTimingMode,
      bgSlideshowIntervalSec,
      bgSlideshowTransitionMode,
      bgSlideshowTransitionDurationSec,
      bgSlideshowTimeline: timeline,
      bgVideo: bgVideoRef.current,
      logoImage: logoImageRef.current,
      showArabic,
      useTajweed,
      showPhonetics,
      showFrench,
      showSurahHeader,
      textScale,
      flowMode,
      reciterName,
      showWatermark: showWatermark !== false,
      customOverlayText,
      customOverlayMode,
      customOverlayPosition,
      customOverlayDiscretion,
      canvasElements,
      colorGrading: bypassColorGrading ? undefined : colorGrading,
    }),
    [
      format.previewWidth,
      format.previewHeight,
      surahName,
      surahNumber,
      startAyah,
      endAyah,
      selectedSurahsCount,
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
      bgReadyTick,
      slideshowReadyTick,
      bgSlideshowTimingMode,
      bgSlideshowIntervalSec,
      bgSlideshowTransitionMode,
      bgSlideshowTransitionDurationSec,
      timeline,
      logoReadyTick,
      showArabic,
      useTajweed,
      showPhonetics,
      showFrench,
      showSurahHeader,
      textScale,
      flowMode,
      reciterName,
      showWatermark,
      customOverlayText,
      customOverlayMode,
      customOverlayPosition,
      customOverlayDiscretion,
      canvasElements,
      colorGrading,
      bypassColorGrading,
    ]
  );

  const effectiveSegmentCount =
    typeof segmentCount === 'number' ? segmentCount : ayahs.length;

  const layout = useMemo(() => {
    if (ayahs.length === 0) return null;
    let measureEl = canvasRef.current || measureCanvasRef.current;
    if (!measureEl && typeof document !== 'undefined') {
      measureEl = document.createElement('canvas');
      measureCanvasRef.current = measureEl;
    }
    const ctx = measureEl?.getContext('2d');
    if (!ctx) return null;
    return precomputeVideoCanvasLayout(ctx, ayahs, renderOpts);
  }, [ayahs, renderOpts, fontsReadyTick, isFullscreenSim]);

  useEffect(() => {
    onLayoutReady?.({ layout, renderOpts });
  }, [layout, renderOpts]);

  useEffect(() => {
    if (canvasRef.current) {
      setCanvasMountTick((t) => t + 1);
    }
  }, [isFullscreenSim, ayahs.length]);

  // Auto-render canvas frame immediately whenever verses/quiz/style/time/fullscreen mode change (skip during active playback rAF loop to avoid double full-canvas redraws)
  useEffect(() => {
    if (simStatus === 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas || (!customRenderFrame && !layout)) return;
    if (canvas.width !== format.previewWidth || canvas.height !== format.previewHeight) {
      canvas.width = format.previewWidth;
      canvas.height = format.previewHeight;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const frameOpts: VideoCanvasRenderOptions = {
      ...renderOpts,
      bgImage: bgImageRef.current,
      bgSlideshowImages:
        bgSlideshowImagesRef.current.length > 0 ? bgSlideshowImagesRef.current : undefined,
      bgSlideshowTimeline: timeline,
      bgVideo: bgVideoRef.current,
      logoImage: logoImageRef.current,
    };

    if (customRenderFrame) {
      customRenderFrame(ctx, simTimeSec, frameOpts);
    } else if (layout) {
      renderVideoCanvasFrame(ctx, layout, timeline, simTimeSec, frameOpts);
    }
    if (imageOverlays.length > 0) {
      renderImageOverlaysOnCanvas(
        ctx,
        imageOverlays,
        overlayImagesMapRef.current,
        simTimeSec,
        frameOpts.width,
        frameOpts.height
      );
    }
    if (textOverlays.length > 0) {
      renderTextOverlaysOnCanvas(
        ctx,
        textOverlays,
        simTimeSec,
        frameOpts.width,
        frameOpts.height
      );
    }
  }, [
    simStatus,
    customRenderFrame,
    layout,
    timeline,
    simTimeSec,
    renderOpts,
    bgReadyTick,
    slideshowReadyTick,
    logoReadyTick,
    overlayImgReadyTick,
    imageOverlays,
    textOverlays,
    format.previewWidth,
    format.previewHeight,
    isFullscreenSim,
    canvasMountTick,
  ]);

  // Keep background video frames, image zoom-dezoom breathing, OR animated Quiz Islamic backgrounds moving smoothly when paused/idle
  useEffect(() => {
    if (simStatus === 'playing') return;
    const isVideoLive = activeMediaKind === 'video';
    const isImageMotionLive = activeMediaKind === 'image' && bgImageMotion;
    const isProceduralMotionLive = Boolean(animateBackgroundWhenIdle);
    if (!isVideoLive && !isImageMotionLive && !isProceduralMotionLive) return;

    let rafId = 0;
    const startMs = performance.now();
    let lastDrawMs = 0;
    const minIntervalMs = isProceduralMotionLive ? 33 : 28;
    const tick = (nowMs: number) => {
      if (isVideoLive && bgVideoRef.current && bgVideoRef.current.paused && bgVideoRef.current.readyState >= 2) {
        bgVideoRef.current.play().catch(() => {});
      }
      if ((!isImageMotionLive && !isProceduralMotionLive) || nowMs - lastDrawMs >= minIntervalMs) {
        lastDrawMs = nowMs;
        if (canvasRef.current && (customRenderFrame || layout)) {
          const ctx = canvasRef.current.getContext('2d');
          if (ctx) {
            const ambientSec =
              isImageMotionLive || isProceduralMotionLive
                ? simTimeSec + (nowMs - startMs) / 1000
                : undefined;
            const frameOpts: VideoCanvasRenderOptions = {
              ...renderOpts,
              bgMotionTimeSec: ambientSec,
              bgImage: bgImageRef.current,
              bgSlideshowImages:
                bgSlideshowImagesRef.current.length > 0 ? bgSlideshowImagesRef.current : undefined,
              bgSlideshowTimeline: timeline,
              bgVideo: bgVideoRef.current,
              logoImage: logoImageRef.current,
            };
            if (customRenderFrame) {
              customRenderFrame(ctx, simTimeSec, frameOpts);
            } else if (layout) {
              renderVideoCanvasFrame(ctx, layout, timeline, simTimeSec, frameOpts);
            }
            if (imageOverlays.length > 0) {
              renderImageOverlaysOnCanvas(
                ctx,
                imageOverlays,
                overlayImagesMapRef.current,
                simTimeSec,
                frameOpts.width,
                frameOpts.height
              );
            }
            if (textOverlays.length > 0) {
              renderTextOverlaysOnCanvas(
                ctx,
                textOverlays,
                simTimeSec,
                frameOpts.width,
                frameOpts.height
              );
            }
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    customRenderFrame,
    animateBackgroundWhenIdle,
    simStatus,
    activeMediaKind,
    bgImageMotion,
    layout,
    timeline,
    simTimeSec,
    renderOpts,
    imageOverlays,
    textOverlays,
    overlayImgReadyTick,
    isFullscreenSim,
  ]);

  const activeEntry = useMemo(
    () => findActiveTimelineEntry(timeline, simTimeSec),
    [timeline, simTimeSec]
  );
  const currentSegIdx = activeEntry.activeIndex;

  const aspectBoxClass =
    format.aspectLabel === '16:9'
      ? 'aspect-video w-full max-w-[min(100%,calc(26dvh*16/9))] md:max-w-[min(100%,calc(40dvh*16/9))]'
      : format.aspectLabel === '1:1'
      ? 'aspect-square w-full max-w-[min(100%,24dvh)] md:max-w-[min(100%,38dvh)]'
      : 'aspect-[9/16] h-[25dvh] md:h-[42dvh] max-w-full';

  const activeSimMeta = useMemo(
    () => getDeviceSimulationMeta(format.aspectLabel),
    [format.aspectLabel]
  );

  const fittedFrameBox = useMemo(() => {
    if ((!isDesktopLg && !isFullscreenSim) || stageSize.width <= 0 || stageSize.height <= 0) {
      return null;
    }
    const ratio = format.previewWidth / Math.max(1, format.previewHeight);
    const padX = isFullscreenSim ? 16 : 12;
    const padY = isFullscreenSim ? 16 : 16;
    const availW = Math.max(80, stageSize.width - padX);
    const availH = Math.max(80, stageSize.height - padY);

    if (!isFullscreenSim) {
      const bezel = 8; // p-1 (4px * 2)
      const maxInnerW = Math.max(60, availW - bezel);
      const maxInnerH = Math.max(60, availH - bezel);
      let innerW = maxInnerW;
      let innerH = innerW / ratio;
      if (innerH > maxInnerH) {
        innerH = maxInnerH;
        innerW = innerH * ratio;
      }
      return {
        outerWidth: Math.floor(innerW) + bezel,
        outerHeight: Math.floor(innerH) + bezel,
        screenWidth: Math.floor(innerW),
        screenHeight: Math.floor(innerH),
      };
    }

    const bezelW = activeSimMeta.deviceType === 'tablet' ? 32 : 28;
    const bezelH =
      activeSimMeta.deviceType === 'pc'
        ? 76
        : activeSimMeta.deviceType === 'tablet'
        ? 56
        : 54;
    const maxScreenW = Math.max(
      80,
      Math.min(
        availW - bezelW,
        activeSimMeta.deviceType === 'tablet' ? 680 : availW - bezelW
      )
    );
    const maxScreenH = Math.max(
      80,
      Math.min(
        availH - bezelH,
        activeSimMeta.deviceType === 'phone' ? 760 : availH - bezelH
      )
    );
    let screenW = maxScreenW;
    let screenH = screenW / ratio;
    if (screenH > maxScreenH) {
      screenH = maxScreenH;
      screenW = screenH * ratio;
    }
    return {
      outerWidth: Math.floor(screenW),
      outerHeight: Math.floor(screenH),
      screenWidth: Math.floor(screenW),
      screenHeight: Math.floor(screenH),
    };
  }, [
    isDesktopLg,
    isFullscreenSim,
    stageSize.width,
    stageSize.height,
    format.previewWidth,
    format.previewHeight,
    activeSimMeta.deviceType,
  ]);

  const isPlaying = simStatus === 'playing';
  const isBufferingSim = simStatus === 'loading';
  const isPreparingDownload = downloadState.status === 'preparing';
  const isDownloadReady = downloadState.status === 'ready' && Boolean(downloadState.url);

  const zoomScale =
    typeof canvasZoomPct === 'number' && canvasZoomPct > 0 ? canvasZoomPct / 100 : 1;

  const activeSelectedImageOverlay = useMemo(() => {
    if (!selectedImageOverlayId || !imageOverlays.length) return null;
    const found = imageOverlays.find((o) => o.id === selectedImageOverlayId);
    if (!found) return null;
    return resolveImageOverlayFrameState(found, simTimeSec) ? found : null;
  }, [selectedImageOverlayId, imageOverlays, simTimeSec]);

  const activeSelectedTextOverlay = useMemo(() => {
    if (!selectedTextOverlayId || !textOverlays.length) return null;
    const found = textOverlays.find((t) => t.id === selectedTextOverlayId);
    if (!found) return null;
    return resolveTextOverlayFrameState(found, simTimeSec).visible ? found : null;
  }, [selectedTextOverlayId, textOverlays, simTimeSec]);

  useEffect(() => {
    if (inlineTextEditor && inlineTextareaRef.current) {
      inlineTextareaRef.current.focus();
      inlineTextareaRef.current.select();
    }
  }, [inlineTextEditor?.id, inlineTextEditor?.kind]);

  const commitInlineTextEditor = () => {
    if (!inlineTextEditor) return;
    const trimmed = inlineTextEditor.value;
    if (inlineTextEditor.kind === 'text_overlay') {
      if (trimmed.trim()) {
        onUpdateTextOverlay?.(inlineTextEditor.id, { text: trimmed });
      } else {
        onRemoveTextOverlay?.(inlineTextEditor.id);
      }
    } else if (inlineTextEditor.kind === 'builtin') {
      onUpdateBuiltinText?.(inlineTextEditor.id as StudioCanvasElementId, trimmed);
    }
    setInlineTextEditor(null);
  };

  useEffect(() => {
    if (!onUpdateImageOverlay && !onUpdateTextOverlay) return;
    const applySnap50 = (rawPct: number): { val: number; snapped: boolean } => {
      if (Math.abs(rawPct - 50) <= 1.2) return { val: 50, snapped: true };
      return { val: Number(rawPct.toFixed(1)), snapped: false };
    };
    const onMove = (e: PointerEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const imgDrag = overlayDragRef.current;
      if (imgDrag && onUpdateImageOverlay) {
        const dx = e.clientX - imgDrag.startClientX;
        const dy = e.clientY - imgDrag.startClientY;
        if (Math.hypot(dx, dy) > 4) imgDrag.moved = true;
        const sx = applySnap50(Math.max(4, Math.min(96, imgDrag.startXPct + (dx / rect.width) * 100)));
        const sy = applySnap50(Math.max(4, Math.min(96, imgDrag.startYPct + (dy / rect.height) * 100)));
        onUpdateImageOverlay(imgDrag.id, { xPct: sx.val, yPct: sy.val });
        setActiveDragGuide({
          label: 'Image',
          offsetX: Math.round((sx.val - 50) * 10) / 10,
          offsetY: Math.round((sy.val - 50) * 10) / 10,
          snapX: sx.snapped,
          snapY: sy.snapped,
        });
      }

      const txtDrag = textDragRef.current;
      if (txtDrag && onUpdateTextOverlay) {
        const dx = e.clientX - txtDrag.startClientX;
        const dy = e.clientY - txtDrag.startClientY;
        if (Math.hypot(dx, dy) > 4) txtDrag.moved = true;
        const sx = applySnap50(Math.max(6, Math.min(94, txtDrag.startXPct + (dx / rect.width) * 100)));
        const sy = applySnap50(Math.max(6, Math.min(94, txtDrag.startYPct + (dy / rect.height) * 100)));
        onUpdateTextOverlay(txtDrag.id, { xPct: sx.val, yPct: sy.val });
        setActiveDragGuide({
          label: 'Texte',
          offsetX: Math.round((sx.val - 50) * 10) / 10,
          offsetY: Math.round((sy.val - 50) * 10) / 10,
          snapX: sx.snapped,
          snapY: sy.snapped,
        });
      }
    };
    const onUp = () => {
      if (overlayDragRef.current?.moved || textDragRef.current?.moved) {
        suppressCanvasClickRef.current = true;
        setTimeout(() => {
          suppressCanvasClickRef.current = false;
        }, 60);
      }
      overlayDragRef.current = null;
      textDragRef.current = null;
      setActiveDragGuide(null);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [onUpdateImageOverlay, onUpdateTextOverlay]);

  const normalizedCanvasEls = useMemo(
    () => normalizeCanvasElementsConfig(canvasElements),
    [canvasElements]
  );

  const canvasElementDescriptors = useMemo(
    () =>
      getStudioCanvasElementDescriptors({
        mode: studioMode,
        voiceNoteLayoutStyle,
        voiceNoteTextPosition,
        customOverlayPosition,
        hasCustomOverlayText: Boolean(customOverlayText && customOverlayText.trim()),
        hasVoiceHeader,
        hasVoiceFooter,
        hasVoiceMessage,
        showSurahHeader,
        hasWatermarkOrLogo: Boolean(showWatermark || logoImageUrl),
      }),
    [
      studioMode,
      voiceNoteLayoutStyle,
      voiceNoteTextPosition,
      customOverlayPosition,
      customOverlayText,
      hasVoiceHeader,
      hasVoiceFooter,
      hasVoiceMessage,
      showSurahHeader,
      showWatermark,
      logoImageUrl,
    ]
  );

  useEffect(() => {
    if (!onUpdateCanvasElement && !onUpdateSubtitleStyle && !onUpdateTextOverlay && !onUpdateImageOverlay) return;
    const applySnapZero = (rawPct: number): { val: number; snapped: boolean } => {
      if (Math.abs(rawPct) <= 0.9) return { val: 0, snapped: true };
      return { val: Math.round(rawPct * 10) / 10, snapped: false };
    };
    const applySnapCenter50 = (rawPct: number): { val: number; snapped: boolean } => {
      if (Math.abs(rawPct - 50) <= 1.2) return { val: 50, snapped: true };
      return { val: Number(rawPct.toFixed(1)), snapped: false };
    };

    const onMove = (e: PointerEvent) => {
      let drag = canvasElDragRef.current;
      const pending = pendingDirectDragRef.current;
      if (!drag && pending) {
        const dist = Math.hypot(
          e.clientX - pending.startClientX,
          e.clientY - pending.startClientY
        );
        if (dist < 4) return;
        suppressCanvasClickRef.current = true;
        if (pending.kind === 'text_overlay') {
          onSelectTextOverlay?.(pending.id);
          onSelectImageOverlay?.(null);
          onSelectCanvasElement?.(null);
          textDragRef.current = {
            id: pending.id,
            startClientX: pending.startClientX,
            startClientY: pending.startClientY,
            startXPct: pending.startXPct,
            startYPct: pending.startYPct,
            moved: true,
          };
          pendingDirectDragRef.current = null;
          return;
        }
        if (pending.kind === 'image_overlay') {
          onSelectImageOverlay?.(pending.id);
          onSelectTextOverlay?.(null);
          onSelectCanvasElement?.(null);
          overlayDragRef.current = {
            id: pending.id,
            startClientX: pending.startClientX,
            startClientY: pending.startClientY,
            startXPct: pending.startXPct,
            startYPct: pending.startYPct,
            moved: true,
          };
          pendingDirectDragRef.current = null;
          return;
        }
        if (pending.kind === 'element') {
          onSelectCanvasElement?.(pending.id);
          onSelectTextOverlay?.(null);
          onSelectImageOverlay?.(null);
        } else {
          onSelectCanvasElement?.('subtitles');
          onSelectTextOverlay?.(null);
          onSelectImageOverlay?.(null);
        }
        canvasElDragRef.current = pending;
        pendingDirectDragRef.current = null;
        drag = pending;
      }
      const canvas = canvasRef.current;
      if (!drag || !canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dxPct = ((e.clientX - drag.startClientX) / rect.width) * 100;
      const dyPct = ((e.clientY - drag.startClientY) / rect.height) * 100;

      if (drag.kind === 'element' && onUpdateCanvasElement) {
        const rawX = Math.max(-92, Math.min(92, drag.startOffsetX + dxPct));
        const rawY = Math.max(-92, Math.min(92, drag.startOffsetY + dyPct));
        const sx = applySnapZero(rawX);
        const sy = applySnapZero(rawY);
        onUpdateCanvasElement(drag.id, {
          offsetX: sx.val,
          offsetY: sy.val,
        });
        setActiveDragGuide({
          label: drag.label,
          offsetX: sx.val,
          offsetY: sy.val,
          snapX: sx.snapped,
          snapY: sy.snapped,
        });
      } else if (drag.kind === 'subtitles' && onUpdateSubtitleStyle) {
        const nextCenterY = Math.max(5, Math.min(95, drag.startCenterYPct + dyPct));
        const nextPos = nextCenterY < 50 ? 'top' : 'bottom';
        const nextOffset =
          nextPos === 'top'
            ? Math.max(3, Math.min(46, Math.round(nextCenterY)))
            : Math.max(3, Math.min(46, Math.round(100 - nextCenterY)));
        const rawX = Math.max(-45, Math.min(45, drag.startOffsetX + dxPct));
        const sx = applySnapZero(rawX);
        const cySnap = applySnapCenter50(nextCenterY);
        onUpdateSubtitleStyle({
          position: nextPos,
          verticalOffsetPct: nextOffset,
          offsetX: sx.val,
        });
        setActiveDragGuide({
          label: drag.label,
          offsetX: sx.val,
          offsetY: Math.round((cySnap.val - 50) * 10) / 10,
          snapX: sx.snapped,
          snapY: cySnap.snapped,
        });
      }
    };
    const onUp = () => {
      const pending = pendingDirectDragRef.current;
      // Single tap/click selects item immediately directly on the video!
      if (pending && !canvasElDragRef.current) {
        suppressCanvasClickRef.current = true;
        if (pending.kind === 'text_overlay') {
          onSelectTextOverlay?.(pending.id);
          onSelectImageOverlay?.(null);
          onSelectCanvasElement?.(null);
        } else if (pending.kind === 'image_overlay') {
          onSelectImageOverlay?.(pending.id);
          onSelectTextOverlay?.(null);
          onSelectCanvasElement?.(null);
        } else if (pending.kind === 'element') {
          onSelectCanvasElement?.(pending.id);
          onSelectTextOverlay?.(null);
          onSelectImageOverlay?.(null);
        } else if (pending.kind === 'subtitles') {
          onSelectCanvasElement?.('subtitles');
          onSelectTextOverlay?.(null);
          onSelectImageOverlay?.(null);
        }
      }
      canvasElDragRef.current = null;
      pendingDirectDragRef.current = null;
      setActiveDragGuide(null);
      if (suppressCanvasClickRef.current) {
        setTimeout(() => {
          suppressCanvasClickRef.current = false;
        }, 60);
      }
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [
    onUpdateCanvasElement,
    onUpdateSubtitleStyle,
    onSelectCanvasElement,
    onSelectTextOverlay,
    onSelectImageOverlay,
    onUpdateTextOverlay,
    onUpdateImageOverlay,
  ]);

  const hiddenCanvasDescriptors = useMemo(
    () => canvasElementDescriptors.filter((d) => !normalizedCanvasEls[d.id].visible),
    [canvasElementDescriptors, normalizedCanvasEls]
  );

  const hasAnyCanvasLayoutModification = useMemo(
    () =>
      hasModifiedCanvasElements(normalizedCanvasEls) ||
      Boolean(subtitleStyle && !subtitleStyle.enabled && subtitleCues.length > 0) ||
      Boolean(subtitleStyle && typeof subtitleStyle.offsetX === 'number' && subtitleStyle.offsetX !== 0),
    [normalizedCanvasEls, subtitleStyle, subtitleCues.length]
  );

  const selectedBuiltinDescriptor = useMemo(() => {
    if (!selectedCanvasElementId || selectedCanvasElementId === 'subtitles') return null;
    const desc = canvasElementDescriptors.find((d) => d.id === selectedCanvasElementId);
    if (!desc) return null;
    const tr = normalizedCanvasEls[desc.id];
    if (!tr.visible) return null;
    return { desc, tr };
  }, [selectedCanvasElementId, canvasElementDescriptors, normalizedCanvasEls]);

  const hitTestCanvasAtPointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    const xPct = ((clientX - rect.left) / rect.width) * 100;
    const yPct = ((clientY - rect.top) / rect.height) * 100;

    type HitCandidate =
      | {
          kind: 'text_overlay';
          id: string;
          label: string;
          startXPct: number;
          startYPct: number;
          area: number;
          normDist: number;
        }
      | {
          kind: 'image_overlay';
          id: string;
          label: string;
          startXPct: number;
          startYPct: number;
          area: number;
          normDist: number;
        }
      | {
          kind: 'element';
          id: StudioCanvasElementId;
          label: string;
          startOffsetX: number;
          startOffsetY: number;
          area: number;
          normDist: number;
        }
      | {
          kind: 'subtitles';
          label: string;
          startOffsetX: number;
          startCenterYPct: number;
          area: number;
          normDist: number;
        };

    const hits: HitCandidate[] = [];

    for (const t of textOverlays) {
      if (!t.text?.trim()) continue;
      if (!resolveTextOverlayFrameState(t, simTimeSec).visible) continue;
      const linesCount = Math.max(1, t.text.split('\n').length);
      const hw = Math.max(12, Math.min(45, t.maxWidthPct * 0.45));
      const hh = Math.max(6, Math.min(28, linesCount * t.fontSizePct * 1.15));
      const nx = Math.abs(xPct - t.xPct) / hw;
      const ny = Math.abs(yPct - t.yPct) / hh;
      if (nx <= 1 && ny <= 1) {
        hits.push({
          kind: 'text_overlay',
          id: t.id,
          label: 'Texte',
          startXPct: t.xPct,
          startYPct: t.yPct,
          area: hw * hh * 1.2,
          normDist: nx * nx + ny * ny,
        });
      }
    }

    for (const o of imageOverlays) {
      if (!resolveImageOverlayFrameState(o, simTimeSec)) continue;
      const hw = Math.max(9, o.widthPct * 0.55);
      const hh = Math.max(9, o.widthPct * 0.55);
      const nx = Math.abs(xPct - o.xPct) / hw;
      const ny = Math.abs(yPct - o.yPct) / hh;
      if (nx <= 1 && ny <= 1) {
        hits.push({
          kind: 'image_overlay',
          id: o.id,
          label: o.label || 'Image',
          startXPct: o.xPct,
          startYPct: o.yPct,
          area: hw * hh * 1.4,
          normDist: nx * nx + ny * ny,
        });
      }
    }

    if (onUpdateCanvasElement) {
      for (const desc of canvasElementDescriptors) {
        const tr = normalizedCanvasEls[desc.id];
        if (!tr.visible) continue;
        const cx = Math.max(2, Math.min(98, desc.baseCenterXPct + tr.offsetX));
        const cy = Math.max(2, Math.min(98, desc.baseCenterYPct + tr.offsetY));
        const hw = Math.max(12, desc.boxWidthPct * 0.56);
        const hh = Math.max(6, desc.boxHeightPct * 0.68);
        const nx = Math.abs(xPct - cx) / hw;
        const ny = Math.abs(yPct - cy) / hh;
        if (nx <= 1 && ny <= 1) {
          hits.push({
            kind: 'element',
            id: desc.id,
            label: desc.label,
            startOffsetX: tr.offsetX,
            startOffsetY: tr.offsetY,
            area: desc.boxWidthPct * desc.boxHeightPct,
            normDist: nx * nx + ny * ny,
          });
        }
      }
    }

    if (subtitleStyle?.enabled && subtitleCues.length > 0 && onUpdateSubtitleStyle) {
      const subOffsetX = subtitleStyle.offsetX || 0;
      const vPct = subtitleStyle.verticalOffsetPct ?? 10;
      const subCenterY =
        subtitleStyle.position === 'top' ? vPct + 4 : Math.max(10, 96 - vPct);
      const subCenterX = Math.max(4, Math.min(96, 50 + subOffsetX));
      const nx = Math.abs(xPct - subCenterX) / 42;
      const ny = Math.abs(yPct - subCenterY) / 8;
      if (nx <= 1 && ny <= 1) {
        hits.push({
          kind: 'subtitles',
          label: 'Sous-titres (CC)',
          startOffsetX: subOffsetX,
          startCenterYPct: subCenterY,
          area: 78 * 11,
          normDist: nx * nx + ny * ny,
        });
      }
    }

    if (hits.length === 0) return null;
    hits.sort((a, b) => a.area - b.area || a.normDist - b.normDist);
    return hits[0];
  };

  const handleDirectCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isCanvasEditMode || isPreparingDownload || inlineTextEditor) return;
    const winner = hitTestCanvasAtPointer(e.clientX, e.clientY);
    if (!winner) {
      if (selectedTextOverlayId || selectedImageOverlayId || selectedCanvasElementId) {
        onSelectTextOverlay?.(null);
        onSelectImageOverlay?.(null);
        onSelectCanvasElement?.(null);
        suppressCanvasClickRef.current = true;
        setTimeout(() => {
          suppressCanvasClickRef.current = false;
        }, 60);
      }
      return;
    }

    if (winner.kind === 'text_overlay') {
      pendingDirectDragRef.current = {
        kind: 'text_overlay',
        id: winner.id,
        label: winner.label,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startXPct: winner.startXPct,
        startYPct: winner.startYPct,
      };
    } else if (winner.kind === 'image_overlay') {
      pendingDirectDragRef.current = {
        kind: 'image_overlay',
        id: winner.id,
        label: winner.label,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startXPct: winner.startXPct,
        startYPct: winner.startYPct,
      };
    } else if (winner.kind === 'element') {
      pendingDirectDragRef.current = {
        kind: 'element',
        id: winner.id,
        label: winner.label,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startOffsetX: winner.startOffsetX,
        startOffsetY: winner.startOffsetY,
      };
    } else {
      pendingDirectDragRef.current = {
        kind: 'subtitles',
        label: winner.label,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startOffsetX: winner.startOffsetX,
        startCenterYPct: winner.startCenterYPct,
      };
    }
  };

  const handleDirectCanvasDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isPreparingDownload || isPlaying) return;
    const winner = hitTestCanvasAtPointer(e.clientX, e.clientY);
    if (!winner) {
      if (onAddTextOverlay) {
        const canvas = canvasRef.current;
        if (canvas) {
          const rect = canvas.getBoundingClientRect();
          const xPct = Math.max(15, Math.min(85, ((e.clientX - rect.left) / rect.width) * 100));
          const yPct = Math.max(15, Math.min(85, ((e.clientY - rect.top) / rect.height) * 100));
          const createdId = onAddTextOverlay('Votre texte ici', { xPct, yPct });
          if (createdId) {
            setInlineTextEditor({
              kind: 'text_overlay',
              id: createdId,
              value: 'Votre texte ici',
              xPct,
              yPct,
            });
          }
        }
      }
      return;
    }

    if (winner.kind === 'text_overlay') {
      const found = textOverlays.find((t) => t.id === winner.id);
      if (found) {
        onSelectTextOverlay?.(found.id);
        setInlineTextEditor({
          kind: 'text_overlay',
          id: found.id,
          value: found.text,
          xPct: found.xPct,
          yPct: found.yPct,
        });
      }
    } else if (
      winner.kind === 'element' &&
      editableBuiltinTexts &&
      typeof editableBuiltinTexts[winner.id] === 'string' &&
      onUpdateBuiltinText
    ) {
      const desc = canvasElementDescriptors.find((d) => d.id === winner.id);
      const tr = normalizedCanvasEls[winner.id];
      const cx = desc ? Math.max(12, Math.min(88, desc.baseCenterXPct + tr.offsetX)) : 50;
      const cy = desc ? Math.max(12, Math.min(88, desc.baseCenterYPct + tr.offsetY)) : 50;
      onSelectCanvasElement?.(winner.id);
      setInlineTextEditor({
        kind: 'builtin',
        id: winner.id,
        value: editableBuiltinTexts[winner.id] || '',
        xPct: cx,
        yPct: cy,
      });
    }
  };

  const handlePasteAction = async (fallbackOpenEmpty = false) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.readText) {
        const txt = (await navigator.clipboard.readText()).trim();
        if (txt) {
          if (activeSelectedTextOverlay && onUpdateTextOverlay) {
            onUpdateTextOverlay(activeSelectedTextOverlay.id, { text: txt });
            return;
          }
          if (
            selectedCanvasElementId &&
            selectedCanvasElementId !== 'subtitles' &&
            editableBuiltinTexts &&
            typeof editableBuiltinTexts[selectedCanvasElementId] === 'string' &&
            onUpdateBuiltinText
          ) {
            onUpdateBuiltinText(selectedCanvasElementId, txt);
            return;
          }
          if (onAddTextOverlay) {
            onAddTextOverlay(txt);
            return;
          }
        }
      }
    } catch {
      // Clipboard API denied or unavailable -> fallback to inline editor
    }
    if (fallbackOpenEmpty && onAddTextOverlay) {
      const createdId = onAddTextOverlay('Collez ou écrivez votre texte');
      if (createdId) {
        setInlineTextEditor({
          kind: 'text_overlay',
          id: createdId,
          value: 'Collez ou écrivez votre texte',
          xPct: 50,
          yPct: 50,
        });
      }
    }
  };

  const renderLiveCanvasElement = () => (
    <>
      <div
        className="w-full h-full flex items-center justify-center transition-transform duration-150 relative"
        style={zoomScale !== 1 ? { transform: `scale(${zoomScale})` } : undefined}
      >
        <canvas
          ref={canvasRef}
          data-testid="studio-monitor-canvas"
          width={format.previewWidth}
          height={format.previewHeight}
          onPointerDown={handleDirectCanvasPointerDown}
          onDoubleClick={handleDirectCanvasDoubleClick}
          onClick={() => {
            if (isCanvasEditMode || suppressCanvasClickRef.current || inlineTextEditor) return;
            if (!isLoadingVerses && effectiveSegmentCount > 0 && !isPreparingDownload) {
              onTogglePlay();
            }
          }}
          className={`w-full h-full object-contain ${
            isCanvasEditMode ? 'cursor-default' : 'cursor-pointer'
          }`}
        />

        {activeDragGuide && (
          <div
            data-testid="studio-canvas-live-drag-guides"
            className="pointer-events-none absolute inset-0 z-40"
          >
            {activeDragGuide.snapX && (
              <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[1.5px] bg-[#38BDF8]/90 shadow-[0_0_8px_rgba(56,189,248,0.85)]" />
            )}
            {activeDragGuide.snapY && (
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1.5px] bg-[#38BDF8]/90 shadow-[0_0_8px_rgba(56,189,248,0.85)]" />
            )}
            <div className="absolute top-2.5 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-slate-950/90 text-white text-[10px] font-bold shadow-lg border border-white/15 whitespace-nowrap tabular-nums">
              {activeDragGuide.label} • X {activeDragGuide.offsetX > 0 ? `+${activeDragGuide.offsetX}` : activeDragGuide.offsetX}% • Y{' '}
              {activeDragGuide.offsetY > 0 ? `+${activeDragGuide.offsetY}` : activeDragGuide.offsetY}%
            </div>
          </div>
        )}

        {/* Selected Timed Text Overlay: drag box + instant floating contextual toolbar */}
        {activeSelectedTextOverlay && onUpdateTextOverlay && !isPlaying && !inlineTextEditor && (
          <div
            data-testid="studio-monitor-text-drag-handle"
            title="Glisser pour déplacer le texte · Double-cliquer pour modifier"
            onPointerDown={(e) => {
              e.stopPropagation();
              onSelectTextOverlay?.(activeSelectedTextOverlay.id);
              textDragRef.current = {
                id: activeSelectedTextOverlay.id,
                startClientX: e.clientX,
                startClientY: e.clientY,
                startXPct: activeSelectedTextOverlay.xPct,
                startYPct: activeSelectedTextOverlay.yPct,
                moved: false,
              };
            }}
            onDoubleClick={(e) => {
              e.stopPropagation();
              setInlineTextEditor({
                kind: 'text_overlay',
                id: activeSelectedTextOverlay.id,
                value: activeSelectedTextOverlay.text,
                xPct: activeSelectedTextOverlay.xPct,
                yPct: activeSelectedTextOverlay.yPct,
              });
            }}
            onClick={(e) => e.stopPropagation()}
            style={{
              left: `${activeSelectedTextOverlay.xPct}%`,
              top: `${activeSelectedTextOverlay.yPct}%`,
              width: `${Math.max(24, Math.min(88, activeSelectedTextOverlay.maxWidthPct * 0.85))}%`,
              minHeight: '11%',
              transform: 'translate(-50%, -50%)',
            }}
            className="absolute z-30 border-2 border-dashed border-[#38BDF8] rounded-xl bg-[#2563EB]/10 cursor-move flex items-center justify-center shadow-[0_0_0_1px_rgba(255,255,255,0.65)] py-2 px-3"
          >
            <div
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              className={`absolute left-1/2 -translate-x-1/2 flex items-center gap-1 px-1.5 py-1 rounded-full bg-slate-950/90 text-white shadow-lg border border-white/15 whitespace-nowrap z-40 ${
                activeSelectedTextOverlay.yPct < 24 ? '-bottom-8' : '-top-8'
              }`}
            >
              <button
                type="button"
                data-testid="studio-canvas-inline-edit-text-btn"
                onClick={() =>
                  setInlineTextEditor({
                    kind: 'text_overlay',
                    id: activeSelectedTextOverlay.id,
                    value: activeSelectedTextOverlay.text,
                    xPct: activeSelectedTextOverlay.xPct,
                    yPct: activeSelectedTextOverlay.yPct,
                  })
                }
                className="h-5 px-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-[9.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Pencil className="w-2.5 h-2.5" />
                <span>Modifier</span>
              </button>
              <button
                type="button"
                title="Réduire la taille du texte"
                onClick={() =>
                  onUpdateTextOverlay(activeSelectedTextOverlay.id, {
                    fontSizePct: Math.max(2.2, activeSelectedTextOverlay.fontSizePct - 0.5),
                  })
                }
                className="h-5 px-1.5 rounded-full bg-white/15 hover:bg-white/25 text-[9.5px] font-bold cursor-pointer"
              >
                T-
              </button>
              <button
                type="button"
                title="Agrandir la taille du texte"
                onClick={() =>
                  onUpdateTextOverlay(activeSelectedTextOverlay.id, {
                    fontSizePct: Math.min(12, activeSelectedTextOverlay.fontSizePct + 0.5),
                  })
                }
                className="h-5 px-1.5 rounded-full bg-white/15 hover:bg-white/25 text-[9.5px] font-bold cursor-pointer"
              >
                T+
              </button>
              {(Math.abs(activeSelectedTextOverlay.xPct - 50) > 0.5 ||
                Math.abs(activeSelectedTextOverlay.yPct - 50) > 0.5) && (
                <button
                  type="button"
                  title="Centrer"
                  onClick={() =>
                    onUpdateTextOverlay(activeSelectedTextOverlay.id, { xPct: 50, yPct: 50 })
                  }
                  className="w-5 h-5 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                </button>
              )}
              {onRemoveTextOverlay && (
                <button
                  type="button"
                  data-testid="studio-canvas-delete-text-btn"
                  title="Supprimer ce texte"
                  onClick={() => onRemoveTextOverlay(activeSelectedTextOverlay.id)}
                  className="w-5 h-5 rounded-full bg-rose-600 hover:bg-rose-700 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-2.5 h-2.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Inline On-Video Direct Text Editor (type or Ctrl+V right onto the video) */}
        {inlineTextEditor && (
          <div
            data-testid="studio-canvas-inline-text-editor"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            style={{
              left: `${Math.max(18, Math.min(82, inlineTextEditor.xPct))}%`,
              top: `${Math.max(18, Math.min(82, inlineTextEditor.yPct))}%`,
              transform: 'translate(-50%, -50%)',
            }}
            className="absolute z-50 w-[84%] max-w-[340px] rounded-2xl bg-slate-950/92 backdrop-blur-md p-2.5 border border-[#38BDF8] shadow-2xl space-y-2"
          >
            <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-sky-300">
              <span>Édition directe sur la vidéo</span>
              <span className="text-[9px] text-white/60">Ctrl+V pour coller</span>
            </div>
            <textarea
              ref={inlineTextareaRef}
              data-testid="studio-canvas-inline-textarea"
              rows={3}
              value={inlineTextEditor.value}
              onChange={(e) => {
                const nextVal = e.target.value;
                setInlineTextEditor((prev) => (prev ? { ...prev, value: nextVal } : prev));
                if (inlineTextEditor.kind === 'text_overlay') {
                  onUpdateTextOverlay?.(inlineTextEditor.id, { text: nextVal });
                } else {
                  onUpdateBuiltinText?.(
                    inlineTextEditor.id as StudioCanvasElementId,
                    nextVal
                  );
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault();
                  commitInlineTextEditor();
                } else if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                  e.preventDefault();
                  commitInlineTextEditor();
                }
              }}
              placeholder="Écrivez ou collez votre texte directement ici…"
              className="w-full rounded-xl bg-white/10 text-white placeholder:text-white/45 px-2.5 py-1.5 text-xs font-medium border border-white/15 focus:outline-none focus:border-[#38BDF8] resize-none"
            />
            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={commitInlineTextEditor}
                data-testid="studio-canvas-inline-done-btn"
                className="h-6 px-3 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Check className="w-3 h-3" />
                <span>Valider</span>
              </button>
            </div>
          </div>
        )}

        {/* Selected Free Image Overlay: direct drag box + contextual quick pill */}
        {activeSelectedImageOverlay && onUpdateImageOverlay && !isPlaying && !inlineTextEditor && (
          <div
            data-testid="studio-monitor-image-drag-handle"
            title="Glisser pour déplacer l'image librement sur la vidéo"
            onPointerDown={(e) => {
              e.stopPropagation();
              onSelectImageOverlay?.(activeSelectedImageOverlay.id);
              overlayDragRef.current = {
                id: activeSelectedImageOverlay.id,
                startClientX: e.clientX,
                startClientY: e.clientY,
                startXPct: activeSelectedImageOverlay.xPct,
                startYPct: activeSelectedImageOverlay.yPct,
                moved: false,
              };
            }}
            onClick={(e) => e.stopPropagation()}
            style={{
              left: `${activeSelectedImageOverlay.xPct}%`,
              top: `${activeSelectedImageOverlay.yPct}%`,
              width: `${Math.max(14, activeSelectedImageOverlay.widthPct)}%`,
              transform: 'translate(-50%, -50%)',
            }}
            className="absolute z-20 aspect-square max-h-[80%] border-2 border-dashed border-[#2563EB] rounded-lg bg-[#2563EB]/10 cursor-move flex items-center justify-center shadow-[0_0_0_1px_rgba(255,255,255,0.65)]"
          >
            <div
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              className={`absolute left-1/2 -translate-x-1/2 flex items-center gap-1 px-1.5 py-1 rounded-full bg-slate-950/90 text-white shadow-lg border border-white/15 whitespace-nowrap z-40 ${
                activeSelectedImageOverlay.yPct < 24 ? '-bottom-8' : '-top-8'
              }`}
            >
              <button
                type="button"
                title="Réduire"
                onClick={() =>
                  onUpdateImageOverlay(activeSelectedImageOverlay.id, {
                    widthPct: Math.max(8, activeSelectedImageOverlay.widthPct - 5),
                  })
                }
                className="h-5 px-1.5 rounded-full bg-white/15 hover:bg-white/25 text-[10px] font-bold cursor-pointer"
              >
                -
              </button>
              <button
                type="button"
                title="Agrandir"
                onClick={() =>
                  onUpdateImageOverlay(activeSelectedImageOverlay.id, {
                    widthPct: Math.min(96, activeSelectedImageOverlay.widthPct + 5),
                  })
                }
                className="h-5 px-1.5 rounded-full bg-white/15 hover:bg-white/25 text-[10px] font-bold cursor-pointer"
              >
                +
              </button>
              {(Math.abs(activeSelectedImageOverlay.xPct - 50) > 0.5 ||
                Math.abs(activeSelectedImageOverlay.yPct - 50) > 0.5) && (
                <button
                  type="button"
                  title="Centrer"
                  onClick={() =>
                    onUpdateImageOverlay(activeSelectedImageOverlay.id, { xPct: 50, yPct: 50 })
                  }
                  className="w-5 h-5 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                </button>
              )}
              {onRemoveImageOverlay && (
                <button
                  type="button"
                  title="Supprimer cette image"
                  onClick={() => onRemoveImageOverlay(activeSelectedImageOverlay.id)}
                  className="w-5 h-5 rounded-full bg-rose-600 hover:bg-rose-700 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-2.5 h-2.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Selected Built-in Element Quick Selection Box (works immediately on tap without Déplacer toggle!) */}
        {!isCanvasEditMode &&
          selectedBuiltinDescriptor &&
          onUpdateCanvasElement &&
          !isPlaying &&
          !inlineTextEditor && (() => {
            const { desc, tr } = selectedBuiltinDescriptor;
            const centerX = Math.max(2, Math.min(98, desc.baseCenterXPct + tr.offsetX));
            const centerY = Math.max(2, Math.min(98, desc.baseCenterYPct + tr.offsetY));
            const isMoved = tr.offsetX !== 0 || tr.offsetY !== 0;
            const canInlineEdit =
              editableBuiltinTexts &&
              typeof editableBuiltinTexts[desc.id] === 'string' &&
              Boolean(onUpdateBuiltinText);
            return (
              <div
                data-testid={`studio-canvas-quick-box-${desc.id}`}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  canvasElDragRef.current = {
                    kind: 'element',
                    id: desc.id,
                    label: desc.label,
                    startClientX: e.clientX,
                    startClientY: e.clientY,
                    startOffsetX: tr.offsetX,
                    startOffsetY: tr.offsetY,
                  };
                }}
                onDoubleClick={(e) => {
                  if (!canInlineEdit) return;
                  e.stopPropagation();
                  setInlineTextEditor({
                    kind: 'builtin',
                    id: desc.id,
                    value: editableBuiltinTexts![desc.id] || '',
                    xPct: centerX,
                    yPct: centerY,
                  });
                }}
                onClick={(e) => e.stopPropagation()}
                style={{
                  left: `${centerX}%`,
                  top: `${centerY}%`,
                  width: `${desc.boxWidthPct}%`,
                  height: `${desc.boxHeightPct}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute z-[25] border-2 border-[#3B82F6] bg-[#3B82F6]/10 rounded-lg cursor-grab active:cursor-grabbing touch-none shadow-[0_0_0_1px_rgba(255,255,255,0.65)]"
              >
                <div
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => e.stopPropagation()}
                  className={`absolute left-1/2 -translate-x-1/2 flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-slate-950/90 text-white shadow-lg border border-white/15 whitespace-nowrap z-40 ${
                    centerY < 20 ? '-bottom-7' : '-top-7'
                  }`}
                >
                  <span className="text-[9px] font-bold text-sky-300 px-1">{desc.label}</span>
                  {canInlineEdit && (
                    <button
                      type="button"
                      onClick={() =>
                        setInlineTextEditor({
                          kind: 'builtin',
                          id: desc.id,
                          value: editableBuiltinTexts![desc.id] || '',
                          xPct: centerX,
                          yPct: centerY,
                        })
                      }
                      className="h-5 px-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-[9px] font-bold inline-flex items-center gap-0.5 cursor-pointer"
                    >
                      <Pencil className="w-2.5 h-2.5" />
                      <span>Modifier</span>
                    </button>
                  )}
                  {isMoved && (
                    <button
                      type="button"
                      title="Recentrer"
                      onClick={() => onUpdateCanvasElement(desc.id, { offsetX: 0, offsetY: 0 })}
                      className="w-5 h-5 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                    >
                      <RotateCcw className="w-2.5 h-2.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    title={`Masquer ${desc.label}`}
                    onClick={() => onUpdateCanvasElement(desc.id, { visible: false })}
                    className="w-5 h-5 rounded-full bg-rose-600 hover:bg-rose-700 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>
            );
          })()}

        {isCanvasEditMode && onUpdateCanvasElement && (
          <div
            data-testid="studio-canvas-elements-drag-overlay"
            className="absolute inset-0 z-30 pointer-events-none"
          >
            {canvasElementDescriptors
              .filter((desc) => normalizedCanvasEls[desc.id].visible)
              .map((desc) => {
                const tr = normalizedCanvasEls[desc.id];
                const isSelected = selectedCanvasElementId === desc.id;
                const centerX = Math.max(2, Math.min(98, desc.baseCenterXPct + tr.offsetX));
                const centerY = Math.max(2, Math.min(98, desc.baseCenterYPct + tr.offsetY));
                const isMoved = tr.offsetX !== 0 || tr.offsetY !== 0;

                return (
                  <div
                    key={desc.id}
                    data-testid={`studio-canvas-drag-handle-${desc.id}`}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      onSelectCanvasElement?.(desc.id);
                      canvasElDragRef.current = {
                        kind: 'element',
                        id: desc.id,
                        label: desc.label,
                        startClientX: e.clientX,
                        startClientY: e.clientY,
                        startOffsetX: tr.offsetX,
                        startOffsetY: tr.offsetY,
                      };
                    }}
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      left: `${centerX}%`,
                      top: `${centerY}%`,
                      width: `${desc.boxWidthPct}%`,
                      height: `${desc.boxHeightPct}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className={`pointer-events-auto absolute rounded-lg cursor-grab active:cursor-grabbing touch-none transition-colors ${
                      isSelected
                        ? 'border-2 border-[#3B82F6] bg-[#3B82F6]/12 shadow-[0_0_0_1px_rgba(255,255,255,0.75)]'
                        : 'border border-dashed border-white/75 bg-black/15 hover:border-[#60A5FA] hover:bg-[#3B82F6]/10'
                    }`}
                  >
                    <div className="absolute -top-2.5 left-1 flex items-center gap-1 max-w-[calc(100%-8px)]">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[8.5px] font-bold shadow truncate select-none ${
                          isSelected
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-slate-900/85 text-white'
                        }`}
                      >
                        {desc.label}
                      </span>
                      {isMoved && (
                        <button
                          type="button"
                          title={`Recentrer ${desc.label}`}
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdateCanvasElement(desc.id, { offsetX: 0, offsetY: 0 });
                          }}
                          className="w-4 h-4 rounded bg-slate-900/90 hover:bg-[#2563EB] text-white flex items-center justify-center shadow cursor-pointer shrink-0"
                        >
                          <RotateCcw className="w-2.5 h-2.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        data-testid={`studio-canvas-hide-${desc.id}`}
                        title={`Enlever ${desc.label}`}
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateCanvasElement(desc.id, { visible: false });
                        }}
                        className="w-4 h-4 rounded bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow cursor-pointer shrink-0"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

            {subtitleStyle?.enabled && subtitleCues.length > 0 && onUpdateSubtitleStyle && (
              (() => {
                const subOffsetX = subtitleStyle.offsetX || 0;
                const vPct = subtitleStyle.verticalOffsetPct ?? 10;
                const subCenterY =
                  subtitleStyle.position === 'top' ? vPct + 4 : Math.max(10, 96 - vPct);
                const subCenterX = Math.max(4, Math.min(96, 50 + subOffsetX));
                const isSelected = selectedCanvasElementId === 'subtitles';
                return (
                  <div
                    data-testid="studio-canvas-drag-handle-subtitles"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      onSelectCanvasElement?.('subtitles');
                      canvasElDragRef.current = {
                        kind: 'subtitles',
                        label: 'Sous-titres (CC)',
                        startClientX: e.clientX,
                        startClientY: e.clientY,
                        startOffsetX: subOffsetX,
                        startCenterYPct: subCenterY,
                      };
                    }}
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      left: `${subCenterX}%`,
                      top: `${subCenterY}%`,
                      width: '78%',
                      height: '11%',
                      transform: 'translate(-50%, -50%)',
                    }}
                    className={`pointer-events-auto absolute rounded-lg cursor-grab active:cursor-grabbing touch-none ${
                      isSelected
                        ? 'border-2 border-amber-400 bg-amber-400/15'
                        : 'border border-dashed border-amber-300/80 bg-black/15'
                    }`}
                  >
                    <div className="absolute -top-2.5 left-1 flex items-center gap-1">
                      <span className="px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 text-[8.5px] font-extrabold shadow select-none">
                        Sous-titres (CC)
                      </span>
                      {subOffsetX !== 0 && (
                        <button
                          type="button"
                          title="Recentrer les sous-titres"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdateSubtitleStyle({ offsetX: 0, position: 'bottom', verticalOffsetPct: 10 });
                          }}
                          className="w-4 h-4 rounded bg-slate-900/90 hover:bg-amber-500 text-white flex items-center justify-center shadow cursor-pointer"
                        >
                          <RotateCcw className="w-2.5 h-2.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        data-testid="studio-canvas-hide-subtitles"
                        title="Enlever les sous-titres"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateSubtitleStyle({ enabled: false });
                        }}
                        className="w-4 h-4 rounded bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow cursor-pointer"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </div>
                );
              })()
            )}

            {(hiddenCanvasDescriptors.length > 0 ||
              (subtitleStyle && !subtitleStyle.enabled && subtitleCues.length > 0) ||
              hasAnyCanvasLayoutModification) && (
              <div
                onClick={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                className="pointer-events-auto absolute bottom-1.5 inset-x-1.5 flex flex-wrap items-center justify-center gap-1 p-1 rounded-lg bg-slate-950/80 backdrop-blur-sm border border-white/15"
              >
                {hiddenCanvasDescriptors.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    data-testid={`studio-canvas-restore-${d.id}`}
                    onClick={() => onUpdateCanvasElement(d.id, { visible: true })}
                    className="h-5 px-1.5 rounded bg-white/15 hover:bg-[#2563EB] text-white text-[9px] font-bold inline-flex items-center gap-0.5 cursor-pointer"
                  >
                    <Plus className="w-2.5 h-2.5" />
                    <span>{d.label}</span>
                  </button>
                ))}
                {subtitleStyle && !subtitleStyle.enabled && subtitleCues.length > 0 && onUpdateSubtitleStyle && (
                  <button
                    type="button"
                    data-testid="studio-canvas-restore-subtitles"
                    onClick={() => onUpdateSubtitleStyle({ enabled: true })}
                    className="h-5 px-1.5 rounded bg-white/15 hover:bg-amber-500 text-white text-[9px] font-bold inline-flex items-center gap-0.5 cursor-pointer"
                  >
                    <Plus className="w-2.5 h-2.5" />
                    <span>Sous-titres</span>
                  </button>
                )}
                {hasAnyCanvasLayoutModification && onResetCanvasElements && (
                  <button
                    type="button"
                    data-testid="studio-canvas-restore-all-btn"
                    onClick={onResetCanvasElements}
                    className="h-5 px-2 rounded bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[9px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-2.5 h-2.5" />
                    <span>Tout remettre</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Rule-of-Thirds Overlay (Canvas guide only, never exported) */}
      {showGridOverlay && (
        <div
          aria-hidden="true"
          data-testid="studio-monitor-grid-overlay"
          className="pointer-events-none absolute inset-0 z-10"
        >
          <div className="absolute inset-y-0 left-1/3 w-px bg-white/45 shadow-[0_0_2px_rgba(0,0,0,0.55)]" />
          <div className="absolute inset-y-0 left-2/3 w-px bg-white/45 shadow-[0_0_2px_rgba(0,0,0,0.55)]" />
          <div className="absolute inset-x-0 top-1/3 h-px bg-white/45 shadow-[0_0_2px_rgba(0,0,0,0.55)]" />
          <div className="absolute inset-x-0 top-2/3 h-px bg-white/45 shadow-[0_0_2px_rgba(0,0,0,0.55)]" />
        </div>
      )}

      {/* Broadcast / Social Safe Zones (Guide only, never exported) */}
      {showSafeZones && (
        <div
          aria-hidden="true"
          data-testid="studio-monitor-safe-zones"
          className="pointer-events-none absolute inset-0 z-10"
        >
          <div className="absolute inset-[5%] border border-dashed border-sky-400/75 rounded-lg" />
          <div className="absolute inset-[10%] border border-dotted border-amber-300/80 rounded-md" />
        </div>
      )}

      {/* Before / After Comparison Badge */}
      {bypassColorGrading && (
        <div
          data-testid="studio-monitor-original-badge"
          className="pointer-events-none absolute top-2 left-2 z-30 px-2 py-0.5 rounded-full bg-[#2563EB] text-white text-[10px] font-bold tracking-wide shadow"
        >
          AVANT • ORIGINAL
        </div>
      )}

      {subtitleStyle && (
        <SubtitleOverlayLayer
          cues={subtitleCues}
          currentTimeSec={simTimeSec}
          style={subtitleStyle}
          liveInterimText={liveSubtitleInterimText}
          compactStage={!isFullscreenSim}
          videoWidth={format.width}
          videoHeight={format.height}
        />
      )}
    </>
  );

  const renderFullscreenDeviceStage = () => {
    const screenStyle = fittedFrameBox
      ? {
          width: `${fittedFrameBox.screenWidth}px`,
          height: `${fittedFrameBox.screenHeight}px`,
        }
      : undefined;

    if (activeSimMeta.deviceType === 'pc') {
      return (
        <div
          data-testid="studio-sim-device-pc"
          className="flex flex-col items-center justify-center max-w-full max-h-full"
        >
          <div className="p-2 sm:p-3 rounded-2xl sm:rounded-[20px] bg-gradient-to-b from-[#262B28] to-[#111412] ring-1 ring-white/20 shadow-[0_22px_55px_rgba(17,22,19,0.42)] flex flex-col items-center">
            <div className="flex items-center gap-1.5 mb-1.5 shrink-0" aria-hidden="true">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4B534E] ring-1 ring-white/15" />
            </div>
            <div
              style={screenStyle}
              className={`relative rounded-xl overflow-hidden bg-black flex items-center justify-center ${
                screenStyle
                  ? ''
                  : 'w-[min(86vw,calc((100dvh-250px)*16/9))] aspect-video'
              }`}
            >
              {renderLiveCanvasElement()}
            </div>
          </div>
          <div className="hidden sm:flex flex-col items-center shrink-0" aria-hidden="true">
            <div className="w-14 h-3.5 bg-gradient-to-b from-[#B4B1A8] to-[#949188] shadow-inner" />
            <div className="w-40 h-2 rounded-full bg-gradient-to-b from-[#D2CFC7] to-[#A6A39B] shadow-[0_6px_14px_rgba(24,28,26,0.22)]" />
          </div>
        </div>
      );
    }

    if (activeSimMeta.deviceType === 'tablet') {
      return (
        <div
          data-testid="studio-sim-device-tablet"
          className="p-2.5 sm:p-3.5 rounded-[1.7rem] sm:rounded-[2.1rem] bg-gradient-to-b from-[#262B28] to-[#111412] ring-1 ring-white/20 shadow-[0_22px_55px_rgba(17,22,19,0.42)] flex flex-col items-center max-w-full max-h-full"
        >
          <div className="flex items-center justify-center mb-1.5 shrink-0" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-[#444B47] ring-1 ring-white/15" />
          </div>
          <div
            style={screenStyle}
            className={`relative rounded-[1.05rem] sm:rounded-[1.35rem] overflow-hidden bg-black flex items-center justify-center ${
              screenStyle
                ? ''
                : 'w-[min(82vw,calc(100dvh-240px),680px)] aspect-square'
            }`}
          >
            {renderLiveCanvasElement()}
          </div>
          <div className="w-14 h-1 rounded-full bg-white/25 mt-2 shrink-0" aria-hidden="true" />
        </div>
      );
    }

    return (
      <div
        data-testid="studio-sim-device-phone"
        className="p-2.5 sm:p-3 rounded-[2.1rem] sm:rounded-[2.5rem] bg-gradient-to-b from-[#262B28] to-[#0E100F] ring-1 ring-white/25 shadow-[0_24px_60px_rgba(17,22,19,0.46)] flex flex-col items-center max-w-full max-h-full"
      >
        <div
          className="w-16 sm:w-20 h-3 rounded-full bg-black/95 border border-white/10 mb-1.5 flex items-center justify-end pr-2 shrink-0"
          aria-hidden="true"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#2B3D36]" />
        </div>
        <div
          style={screenStyle}
          className={`relative rounded-[1.5rem] sm:rounded-[1.8rem] overflow-hidden bg-black flex items-center justify-center ${
            screenStyle
              ? ''
              : 'h-[min(calc(100dvh-235px),760px)] aspect-[9/16] max-w-[82vw]'
          }`}
        >
          {renderLiveCanvasElement()}
        </div>
        <div className="w-18 h-1 rounded-full bg-white/30 mt-2 shrink-0" aria-hidden="true" />
      </div>
    );
  };

  const renderTransportControls = (compactFullscreen = false) => (
    <div
      className={`flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-2 ${
        compactFullscreen ? 'flex-1 min-w-0' : ''
      }`}
    >
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          disabled={currentSegIdx <= 0 || isBufferingSim}
          onClick={() => onJumpToSegmentIndex(currentSegIdx - 1)}
          aria-label="Verset précédent"
          className="w-8 h-8 rounded-full studio-pill-raised disabled:opacity-40 flex items-center justify-center cursor-pointer shrink-0 transition-all"
        >
          <ChevronLeft className="w-4 h-4 text-[#1F2421]" />
        </button>

        <button
          type="button"
          data-testid="studio-monitor-animate-btn"
          disabled={isLoadingVerses || effectiveSegmentCount === 0 || isPreparingDownload}
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Mettre en pause' : 'Lire la vidéo'}
          className={`w-10 h-8 rounded-full flex items-center justify-center cursor-pointer shrink-0 transition-all disabled:opacity-45 ${
            isPlaying ? 'studio-pill-mint' : 'studio-pill-raised'
          }`}
        >
          {isBufferingSim ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#1D4ED8]" />
          ) : isPlaying ? (
            <Pause className="w-4 h-4 fill-current text-white" />
          ) : (
            <Play className="w-4 h-4 fill-current ml-0.5 text-[#1F2421]" />
          )}
        </button>

        <button
          type="button"
          disabled={currentSegIdx >= effectiveSegmentCount - 1 || isBufferingSim}
          onClick={() => onJumpToSegmentIndex(currentSegIdx + 1)}
          aria-label="Segment suivant"
          className="w-8 h-8 rounded-full studio-pill-raised disabled:opacity-40 flex items-center justify-center cursor-pointer shrink-0 transition-all"
        >
          <ChevronRight className="w-4 h-4 text-[#1F2421]" />
        </button>
      </div>

      <input
        type="range"
        aria-label="Position de lecture"
        min={0}
        max={Math.max(0.5, timeline.totalDurationSec)}
        step={0.01}
        value={Math.min(simTimeSec, Math.max(0.5, timeline.totalDurationSec))}
        onChange={(e) => onSeek(Number(e.target.value))}
        className="flex-1 min-w-[90px] studio-range-mint cursor-pointer"
      />

      <div className="flex items-center gap-1.5 shrink-0 ml-auto sm:ml-0">
        <span
          data-testid="studio-monitor-time"
          className="text-[11px] font-mono font-semibold text-[#565C58] tabular-nums whitespace-nowrap shrink-0"
        >
          {formatTimeMMSS(simTimeSec)} / {formatTimeMMSS(timeline.totalDurationSec)}
        </span>

        {onToggleAudioMute && (
          <div className="hidden sm:flex items-center gap-1 pl-1">
            <button
              type="button"
              data-testid="studio-audio-mute-btn"
              onClick={onToggleAudioMute}
              aria-label={audioMuted ? 'Réactiver le son' : 'Couper le son'}
              title={audioMuted ? 'Réactiver le son' : 'Couper le son'}
              className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer transition-all ${
                audioMuted ? 'bg-[#FEE2E2] text-[#B91C1C]' : 'studio-pill-raised text-[#1F2421]'
              }`}
            >
              {audioMuted || audioVolumePct === 0 ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
            </button>
            {onChangeAudioVolumePct && (
              <input
                type="range"
                aria-label="Volume d'aperçu"
                min={0}
                max={100}
                step={5}
                value={audioMuted ? 0 : audioVolumePct}
                onChange={(e) => onChangeAudioVolumePct(Number(e.target.value))}
                className="w-14 studio-range-mint cursor-pointer"
              />
            )}
          </div>
        )}

        {onOpenSubtitleDrawer && (
          <button
            type="button"
            data-testid="studio-open-subtitles-btn"
            onClick={onOpenSubtitleDrawer}
            aria-label="Ouvrir le panneau des sous-titres"
            title="Sous-titres (Manuel, Auto VAD, En direct, SRT/VTT)"
            className={`relative h-8 px-2.5 rounded-full flex items-center justify-center gap-1 cursor-pointer shrink-0 transition-all text-[11px] font-bold ${
              subtitleStyle?.enabled && subtitleCues.length > 0
                ? 'studio-pill-mint'
                : 'studio-pill-raised text-[#1F2421]'
            }`}
          >
            <Captions className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden xs:inline sm:hidden md:inline">CC</span>
            {subtitleCues.length > 0 && (
              <span className="text-[10px] font-mono tabular-nums">{subtitleCues.length}</span>
            )}
          </button>
        )}

        <button
          type="button"
          data-testid="studio-fullscreen-sim-btn"
          onClick={() => setIsFullscreenSim((v) => !v)}
          aria-label={
            isFullscreenSim ? 'Quitter le plein écran' : 'Voir la vidéo en grand'
          }
          title={
            isFullscreenSim
              ? 'Quitter le plein écran'
              : 'Voir en grand (PC / Téléphone / Tablette)'
          }
          className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer shrink-0 transition-all ${
            isFullscreenSim
              ? 'studio-pill-mint'
              : 'studio-pill-raised text-[#1F2421]'
          }`}
        >
          {isFullscreenSim ? (
            <Minimize2 className="w-4 h-4 text-white" />
          ) : (
            <Maximize2 className="w-4 h-4 text-[#1F2421]" />
          )}
        </button>
      </div>
    </div>
  );

  const renderQualityAndDownloadControls = (compactFullscreen = false) => (
    <div
      className={
        compactFullscreen
          ? 'flex items-center justify-between md:justify-end gap-2 flex-wrap md:flex-nowrap shrink-0'
          : 'flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[#D4D1C8]'
      }
    >
      <div className="flex items-center gap-2 flex-wrap min-w-0">
        {!isFullscreenSim && (
          <div
            data-testid="studio-format-selector"
            role="group"
            aria-label="Format vidéo"
            className="flex items-center gap-0.5 p-1 rounded-full studio-well-inset"
          >
            {[
              { id: 'youtube_1080p' as VideoFormatId, aspect: '16:9' as const, icon: Monitor },
              { id: 'shorts_916' as VideoFormatId, aspect: '9:16' as const, icon: Smartphone },
              { id: 'square_1080' as VideoFormatId, aspect: '1:1' as const, icon: Square },
            ].map((fmt) => {
              const active = format.aspectLabel === fmt.aspect;
              const Icon = fmt.icon;
              return (
                <button
                  key={fmt.id}
                  type="button"
                  data-testid={`studio-format-${fmt.id}`}
                  aria-label={`Format ${fmt.aspect}`}
                  title={`Format ${fmt.aspect}`}
                  disabled={isPreparingDownload}
                  onClick={() => onSelectFormat(fmt.id)}
                  className={`h-7 px-2 sm:px-2.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-all whitespace-nowrap disabled:opacity-45 ${
                    active ? 'studio-pill-mint' : 'text-[#4F5551] hover:text-[#1F2421]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{fmt.aspect}</span>
                </button>
              );
            })}
          </div>
        )}

        <div
          data-testid="studio-quality-selector"
          role="group"
          aria-label="Qualité vidéo"
          className="flex items-center gap-0.5 p-1 rounded-full studio-well-inset"
        >
          {VIDEO_QUALITY_PRESETS.map((q) => {
            const active = qualityId === q.id;
            const allowed = isQualityAllowedForPlan(q.id, planId, userEmail);
            return (
              <button
                key={q.id}
                type="button"
                data-testid={`studio-quality-${q.id}`}
                aria-pressed={active}
                aria-label={
                  allowed
                    ? `Qualité ${q.label}`
                    : `Qualité ${q.label} — forfait supérieur requis`
                }
                title={
                  allowed
                    ? q.label
                    : `${q.label} réservé aux forfaits supérieurs`
                }
                disabled={isPreparingDownload}
                onClick={() => {
                  if (!allowed) {
                    onRequestUpgrade?.();
                    return;
                  }
                  onSelectQuality(q.id);
                }}
                className={`h-7 px-2.5 rounded-full text-[11px] font-bold cursor-pointer transition-all whitespace-nowrap inline-flex items-center gap-1 disabled:opacity-45 ${
                  active && allowed
                    ? 'studio-pill-mint'
                    : !allowed
                    ? 'text-[#8C928E] opacity-75 hover:opacity-100'
                    : 'text-[#4F5551] hover:text-[#1F2421]'
                }`}
              >
                <span>{q.shortLabel}</span>
                {!allowed && <Lock className="w-2.5 h-2.5 shrink-0" />}
              </button>
            );
          })}
        </div>

        <span
          data-testid="studio-active-resolution-label"
          className={`text-[11px] font-mono font-medium text-[#6B716D] tabular-nums ${
            compactFullscreen ? 'hidden xl:inline' : 'hidden sm:inline'
          }`}
        >
          {format.width}×{format.height}
        </span>

        {!compactFullscreen && (
          requiresAuth ? (
            <button
              type="button"
              data-testid="studio-auth-required-btn"
              onClick={() => onRequestAuth?.()}
              className="h-7 px-2.5 rounded-full bg-[#F5EFE6] border border-[#D4A373]/40 text-[#8A5A19] text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap hover:bg-[#EFE4D4] transition-colors"
            >
              <Lock className="w-3 h-3 shrink-0" />
              <span>Compte requis</span>
            </button>
          ) : (
            <button
              type="button"
              data-testid="studio-plan-quota-badge"
              onClick={() => {
                if (planId !== 'admin') onRequestUpgrade?.();
              }}
              className={`h-7 px-2.5 rounded-full text-[10.5px] font-bold inline-flex items-center gap-1 whitespace-nowrap tabular-nums transition-colors ${
                remainingVideos === 0
                  ? 'bg-[#FCE8E6] border border-[#DC2626]/30 text-[#B91C1C] cursor-pointer'
                  : 'studio-pill-raised text-[#1D4ED8] cursor-pointer'
              }`}
              title={planId === 'admin' ? 'Accès Super Admin illimité' : 'Gérer mon forfait vidéo'}
            >
              <span>{planName}</span>
              <span>•</span>
              <span>
                {remainingVideos === null || remainingVideos === undefined
                  ? 'Illimité'
                  : `${remainingVideos}/${monthlyLimit ?? remainingVideos}`}
              </span>
            </button>
          )
        )}
      </div>

      <div className="flex items-center gap-1.5 shrink-0 ml-auto md:ml-0">
        {isDownloadReady && downloadState.canShare && (
          <button
            type="button"
            onClick={onShareVideo}
            aria-label="Partager la vidéo"
            title="Partager"
            className="w-9 h-9 rounded-full studio-pill-raised flex items-center justify-center cursor-pointer transition-all"
          >
            <Share2 className="w-4 h-4 text-[#1F2421]" />
          </button>
        )}

        {isDownloadReady && downloadState.url && downloadState.filename ? (
          <a
            data-testid="download-exported-video-link"
            href={downloadState.url}
            download={downloadState.filename}
            aria-label={`Télécharger ${downloadState.filename}`}
            onClick={onDirectLinkClicked}
            className="h-9 px-4 rounded-full studio-pill-mint font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap no-underline"
          >
            {downloadState.downloaded ? (
              <Check className="w-4 h-4 stroke-[2.5] shrink-0" />
            ) : (
              <Download className="w-4 h-4 shrink-0" />
            )}
            <span>
              {downloadState.sizeBytes
                ? formatStudioBytes(downloadState.sizeBytes)
                : 'MP4'}
            </span>
          </a>
        ) : (
          <button
            type="button"
            data-testid="studio-create-video-btn"
            aria-label={`Télécharger la vidéo MP4 (${qualityId.toUpperCase()})`}
            disabled={isLoadingVerses || effectiveSegmentCount === 0 || isPreparingDownload}
            onClick={() => {
              if (requiresAuth) {
                onRequestAuth?.();
                return;
              }
              if (remainingVideos === 0) {
                onRequestUpgrade?.();
                return;
              }
              onStartDownload();
            }}
            className="h-9 px-4 rounded-full studio-pill-mint font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-all disabled:opacity-45 whitespace-nowrap"
          >
            {isPreparingDownload ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            ) : requiresAuth || remainingVideos === 0 ? (
              <Lock className="w-4 h-4 shrink-0" />
            ) : (
              <Download className="w-4 h-4 shrink-0" />
            )}
            <span className="hidden sm:inline">
              {isPreparingDownload
                ? `${downloadState.progressPct}%`
                : requiresAuth
                ? 'Se connecter'
                : remainingVideos === 0
                ? 'Forfaits'
                : 'Télécharger'}
            </span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <aside
      data-testid="studio-desktop-916-preview"
      data-fullscreen-sim={isFullscreenSim ? 'true' : 'false'}
      tabIndex={-1}
      onPaste={(e) => {
        if (inlineTextEditor) return;
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName?.toLowerCase() || '';
        if (tag === 'input' || tag === 'textarea' || Boolean(target?.isContentEditable)) {
          return;
        }
        const pasted = e.clipboardData?.getData('text')?.trim();
        if (!pasted) return;
        e.preventDefault();
        if (activeSelectedTextOverlay && onUpdateTextOverlay) {
          onUpdateTextOverlay(activeSelectedTextOverlay.id, { text: pasted });
        } else if (
          selectedCanvasElementId &&
          selectedCanvasElementId !== 'subtitles' &&
          editableBuiltinTexts &&
          typeof editableBuiltinTexts[selectedCanvasElementId] === 'string' &&
          onUpdateBuiltinText
        ) {
          onUpdateBuiltinText(selectedCanvasElementId, pasted);
        } else {
          onAddTextOverlay?.(pasted);
        }
      }}
      className={
        isFullscreenSim
          ? 'fixed inset-0 z-[10070] studio-paper-canvas flex flex-col justify-between gap-2 sm:gap-3 px-3.5 py-2.5 sm:px-8 sm:py-3.5 overflow-hidden outline-none'
          : 'flex flex-col justify-between lg:flex-1 min-h-0 px-3 py-2 md:p-3.5 studio-surface-raised md:studio-surface-stacked md:rounded-3xl border-b border-[#CECBC2] md:border-none shrink-0 md:shrink outline-none'
      }
    >
      <div
        ref={videoHostRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: 0,
          bottom: 0,
          width: '16px',
          height: '16px',
          opacity: 0.01,
          pointerEvents: 'none',
          zIndex: -1,
        }}
      />

      {/* Fullscreen Header Bar (Same-Page Overlay) */}
      {isFullscreenSim ? (
        <div
          data-testid="studio-fullscreen-header"
          className="shrink-0 flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-full studio-pill-mint flex items-center justify-center shrink-0">
              {activeSimMeta.deviceType === 'pc' ? (
                <Monitor className="w-4 h-4 text-white" />
              ) : activeSimMeta.deviceType === 'tablet' ? (
                <Tablet className="w-4 h-4 text-white" />
              ) : (
                <Smartphone className="w-4 h-4 text-white" />
              )}
            </span>
            <span className="text-xs sm:text-sm font-bold text-[#1F2421] truncate">
              {activeSimMeta.label}
            </span>
          </div>

          <div
            data-testid="studio-fullscreen-device-switcher"
            role="group"
            aria-label="Format d’écran"
            className="flex items-center gap-1 p-1 rounded-full studio-well-inset"
          >
            {[
              { id: 'youtube_1080p' as VideoFormatId, aspect: '16:9' as const, label: 'PC 16:9', icon: Monitor },
              { id: 'shorts_916' as VideoFormatId, aspect: '9:16' as const, label: 'Téléphone 9:16', icon: Smartphone },
              { id: 'square_1080' as VideoFormatId, aspect: '1:1' as const, label: 'Tablette 1:1', icon: Tablet },
            ].map((dev) => {
              const active = format.aspectLabel === dev.aspect;
              const DevIcon = dev.icon;
              return (
                <button
                  key={dev.id}
                  type="button"
                  data-testid={`studio-sim-switch-${dev.aspect}`}
                  disabled={isPreparingDownload}
                  onClick={() => onSelectFormat(dev.id)}
                  className={`h-8 px-3 rounded-full text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap disabled:opacity-45 ${
                    active ? 'studio-pill-mint' : 'text-[#4F5551] hover:text-[#1F2421]'
                  }`}
                >
                  <DevIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{dev.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onToggleCanvasEditMode && (
              <button
                type="button"
                data-testid="studio-fullscreen-edit-elements-btn"
                aria-pressed={isCanvasEditMode}
                onClick={onToggleCanvasEditMode}
                className={`h-9 px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                  isCanvasEditMode
                    ? 'studio-pill-mint'
                    : 'studio-pill-raised text-[#1D4ED8]'
                }`}
              >
                <Move className="w-3.5 h-3.5" />
                <span>{isCanvasEditMode ? 'Terminer' : 'Déplacer'}</span>
              </button>
            )}
            {hasAnyCanvasLayoutModification && onResetCanvasElements && (
              <button
                type="button"
                onClick={onResetCanvasElements}
                title="Tout remettre au centre"
                className="h-9 px-3 rounded-full studio-pill-raised text-xs font-semibold text-[#1D4ED8] inline-flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              data-testid="studio-fullscreen-close-btn"
              onClick={() => setIsFullscreenSim(false)}
              aria-label="Quitter le plein écran"
              className="h-9 px-3.5 rounded-full studio-pill-raised text-xs font-semibold text-[#1F2421] inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-all"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Réduire</span>
            </button>
          </div>
        </div>
      ) : (
        /* Canvas Micro-Toolbar: Direct Text / Paste / Position / Guides */
        <div
          data-testid="studio-canvas-micro-toolbar"
          className="shrink-0 flex items-center justify-between gap-2 pb-1.5 border-b border-[#D8D5CD]"
        >
          <div className="flex items-center gap-1 flex-wrap">
            {onAddTextOverlay && (
              <button
                type="button"
                data-testid="studio-toolbar-add-text-btn"
                onClick={() => {
                  const createdId = onAddTextOverlay('Votre texte ici');
                  if (createdId) {
                    setInlineTextEditor({
                      kind: 'text_overlay',
                      id: createdId,
                      value: 'Votre texte ici',
                      xPct: 50,
                      yPct: 50,
                    });
                  }
                }}
                title="Ajouter un bloc texte modifiable directement sur la vidéo"
                className="h-7 px-2 rounded-lg text-[10.5px] font-semibold inline-flex items-center gap-1 cursor-pointer studio-pill-raised text-[#1D4ED8] hover:text-[#1E40AF] transition-all"
              >
                <Type className="w-3.5 h-3.5" />
                <span>+ Texte</span>
              </button>
            )}

            {onAddTextOverlay && (
              <button
                type="button"
                data-testid="studio-toolbar-paste-text-btn"
                onClick={() => void handlePasteAction(true)}
                title="Coller un texte directement sur la vidéo (ou Ctrl+V)"
                className="h-7 px-2 rounded-lg text-[10.5px] font-semibold inline-flex items-center gap-1 cursor-pointer studio-pill-raised text-[#1F2421] hover:text-[#1D4ED8] transition-all"
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Coller</span>
              </button>
            )}

            {onToggleCanvasEditMode ? (
              <button
                type="button"
                data-testid="studio-toolbar-edit-elements-btn"
                aria-pressed={isCanvasEditMode}
                onClick={onToggleCanvasEditMode}
                title="Afficher tous les cadres pour déplacer ou masquer des éléments"
                className={`h-7 px-2 rounded-lg text-[10.5px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-all ${
                  isCanvasEditMode
                    ? 'studio-pill-mint'
                    : 'studio-pill-raised text-[#1D4ED8] hover:text-[#1E40AF]'
                }`}
              >
                <Move className="w-3.5 h-3.5" />
                <span>{isCanvasEditMode ? 'Terminer' : 'Positionner'}</span>
              </button>
            ) : (
              <span
                title="Sélection & Aperçu interactif"
                className="w-7 h-7 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center"
              >
                <MousePointer2 className="w-3.5 h-3.5" />
              </span>
            )}

            {hasAnyCanvasLayoutModification && onResetCanvasElements && (
              <button
                type="button"
                data-testid="studio-toolbar-reset-elements-btn"
                onClick={onResetCanvasElements}
                title="Remettre tous les éléments masqués ou déplacés à leur position d'origine"
                className="h-7 px-2 rounded-lg text-[10.5px] font-semibold inline-flex items-center gap-1 cursor-pointer studio-pill-raised text-[#1D4ED8] hover:text-[#1E40AF] transition-all"
              >
                <RotateCcw className="w-3 h-3" />
                <span className="hidden xl:inline">Tout remettre</span>
              </button>
            )}

            {onToggleGridOverlay && (
              <button
                type="button"
                data-testid="studio-toolbar-grid-btn"
                aria-pressed={showGridOverlay}
                onClick={onToggleGridOverlay}
                title="Grille des tiers (3×3)"
                className={`h-7 px-2 rounded-lg text-[10.5px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-all ${
                  showGridOverlay
                    ? 'studio-pill-mint'
                    : 'studio-pill-raised text-[#4F5551] hover:text-[#1F2421]'
                }`}
              >
                <Grid3x3 className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">Grille</span>
              </button>
            )}

            {onToggleSafeZones && (
              <button
                type="button"
                data-testid="studio-toolbar-safezone-btn"
                aria-pressed={showSafeZones}
                onClick={onToggleSafeZones}
                title="Zones sûres (TikTok / Reels / YouTube)"
                className={`h-7 px-2 rounded-lg text-[10.5px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-all ${
                  showSafeZones
                    ? 'studio-pill-mint'
                    : 'studio-pill-raised text-[#4F5551] hover:text-[#1F2421]'
                }`}
              >
                <Scan className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">Zones sûres</span>
              </button>
            )}

            {onToggleBypassColorGrading && (
              <button
                type="button"
                data-testid="studio-toolbar-compare-btn"
                aria-pressed={bypassColorGrading}
                onClick={onToggleBypassColorGrading}
                title="Comparer Avant / Après l'étalonnage couleur"
                className={`h-7 px-2 rounded-lg text-[10.5px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-all ${
                  bypassColorGrading
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'studio-pill-raised text-[#4F5551] hover:text-[#1F2421]'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {bypassColorGrading ? 'Original' : 'Avant/Après'}
                </span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {onChangeCanvasZoomPct && (
              <div className="flex items-center gap-0.5 p-0.5 rounded-lg studio-well-inset text-[10px] font-mono font-bold">
                <ZoomIn className="w-3 h-3 text-[#565C58] ml-1 mr-0.5 hidden sm:inline" />
                {[
                  { val: null, label: 'Ajust.' },
                  { val: 125, label: '125%' },
                  { val: 150, label: '150%' },
                ].map((z) => {
                  const active = (canvasZoomPct ?? null) === z.val;
                  return (
                    <button
                      key={z.label}
                      type="button"
                      onClick={() => onChangeCanvasZoomPct(z.val)}
                      className={`h-6 px-1.5 rounded-md cursor-pointer tabular-nums ${
                        active ? 'studio-pill-mint' : 'text-[#565C58] hover:text-[#1F2421]'
                      }`}
                    >
                      {z.label}
                    </button>
                  );
                })}
              </div>
            )}

            <span className="hidden md:inline text-[10.5px] font-mono font-semibold text-[#565C58] tabular-nums px-1.5 py-0.5 rounded-md studio-well-inset">
              {format.aspectLabel}
            </span>
          </div>
        </div>
      )}

      {/* Preview Stage */}
      <div
        ref={stageRef}
        className="flex-1 min-h-0 relative flex items-center justify-center py-1.5 sm:py-2 overflow-hidden"
      >
        <div
          className={
            isFullscreenSim
              ? 'absolute inset-0 flex items-center justify-center p-2'
              : 'w-full flex items-center justify-center lg:absolute lg:inset-0 lg:p-1.5'
          }
        >
          {isFullscreenSim ? (
            renderFullscreenDeviceStage()
          ) : (
            <div
              style={
                isDesktopLg && fittedFrameBox
                  ? {
                      width: `${fittedFrameBox.outerWidth}px`,
                      height: `${fittedFrameBox.outerHeight}px`,
                    }
                  : undefined
              }
              className={`relative ${
                isDesktopLg && fittedFrameBox ? 'max-w-full max-h-full' : aspectBoxClass
              } p-1 rounded-2xl bg-[#D1CFC7] shadow-[inset_0_2px_6px_rgba(24,28,26,0.18),0_4px_12px_rgba(24,28,26,0.08)] flex items-center justify-center`}
            >
              <div className="relative w-full h-full rounded-xl overflow-hidden bg-black flex items-center justify-center">
                {renderLiveCanvasElement()}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Transport & Scrubber (+ Optional Format/Quality/Download Bar when not in NLE TopBar mode) */}
      <div
        data-testid="studio-monitor-bottom-bar"
        className={
          isFullscreenSim
            ? 'w-full max-w-5xl mx-auto studio-surface-raised rounded-2xl px-3.5 py-2 space-y-2 shrink-0'
            : 'space-y-2.5 pt-2 border-t border-[#D8D5CD] shrink-0'
        }
      >
        {isPreparingDownload && !compactNleMode && (
          <div
            data-testid="studio-download-progress"
            className="flex items-center gap-2.5 pt-0.5"
          >
            <div className="flex-1 h-2.5 rounded-full studio-well-inset overflow-hidden p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#3B82F6] to-[#2563EB] transition-all duration-200"
                style={{ width: `${downloadState.progressPct}%` }}
              />
            </div>
            <span className="text-[11px] font-mono font-bold text-[#1D4ED8] tabular-nums shrink-0">
              {downloadState.progressPct}%
            </span>
            <button
              type="button"
              onClick={onCancelDownload}
              aria-label="Annuler le téléchargement"
              className="w-7 h-7 rounded-full studio-pill-raised text-[#565C58] hover:text-[#1F2421] flex items-center justify-center cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {downloadState.status === 'error' && downloadState.errorMsg && !compactNleMode && (
          <div className="px-3 py-1.5 rounded-full bg-[#E3908D]/90 text-[#591A18] text-xs font-semibold shadow-sm truncate">
            {downloadState.errorMsg}
          </div>
        )}

        {voiceEffectStatusText && (
          <div
            data-testid="studio-voice-fx-status"
            className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[11px] font-semibold text-[#1D4ED8]"
          >
            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
            <span className="truncate">{voiceEffectStatusText}</span>
          </div>
        )}

        {isFullscreenSim ? (
          <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-3">
            {renderTransportControls(true)}
            {!compactNleMode && (
              <>
                <div className="hidden md:block w-px h-6 bg-[#CFCBC2] shrink-0" aria-hidden="true" />
                {renderQualityAndDownloadControls(true)}
              </>
            )}
          </div>
        ) : compactNleMode ? (
          renderTransportControls(false)
        ) : (
          <>
            {renderTransportControls(false)}
            {renderQualityAndDownloadControls(false)}
          </>
        )}
      </div>
    </aside>
  );
};
