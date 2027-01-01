import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Mic,
  Square,
  Upload,
  Play,
  Pause,
  RotateCcw,
  Download,
  Sliders,
  Sparkles,
  Search,
  Volume2,
  Music,
  BookOpen,
  FileAudio,
  Info,
  Check,
  Loader2,
  Headphones,
  Wand2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  SkipBack,
  Waves,
} from 'lucide-react';
import {
  ALL_PODCAST_VOICE_PRESETS,
  PODCAST_VOICE_CATEGORIES,
  PodcastVoiceCategoryId,
  PodcastVoicePreset,
  getPodcastVoicePresetById,
} from '../data/podcastVoicePresets';
import {
  AMBIENT_SOUND_CATEGORIES,
  AMBIENT_SOUND_PRESETS,
  AmbientSoundCategory,
  AmbientSoundPresetId,
} from '../utils/studioAmbientAudio';
import { ALL_114_SURAHS } from '../data/quranSurahs';
import { RECITERS } from '../data/islamicData';
import {
  supportsFullSurahDownload,
  triggerQuranAudioDownload,
} from '../utils/quranAudioUtils';
import {
  PodcastBgMixSettings,
  PodcastExportFormat,
  PodcastPauseReport,
  PodcastProcessingParams,
  PodcastStackedLayer,
  buildAmbientBackgroundChannels,
  computeWaveformPeaks,
  decodeAudioFileToChannels,
  estimateWavSizeMb,
  exportPodcastAudio,
  formatAudioTime,
  getDefaultParamsForPreset,
  loadQuranBackgroundChannels,
  mixStackedAmbientLayers,
  mixVoiceWithBackground,
  processPodcastVoice,
} from '../utils/podcastAudioEngine';
import {
  AmbianceChainNode,
  ConnectedAmbianceGraph,
  buildAmbianceChainGraph,
  renderAmbianceChainOffline,
} from '../utils/ambianceSpatialEngine';
import {
  DEFAULT_VOICE_DIRECTOR_SETTINGS,
  EmphasisZoneOverride,
  ManualPauseOverride,
  SmartTimelineAnalysis,
  VoiceDirectorSettings,
  analyzeSmartTimeline,
  applyVoiceDirectorToChannels,
} from '../utils/voiceDirectorEngine';
import { AmbianceSpatialPanel } from './podcast-studio/AmbianceSpatialPanel';
import { VoiceDirectorControls } from './podcast-studio/VoiceDirectorControls';
import { SmartTimelineBar } from './podcast-studio/SmartTimelineBar';
import { SfxAndLayersPanel } from './podcast-studio/SfxAndLayersPanel';

interface PodcastStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialReciterId?: string;
}

type StudioTab = 'voices' | 'controls' | 'ambiance' | 'background';

export const PodcastStudioModal: React.FC<PodcastStudioModalProps> = ({
  isOpen,
  onClose,
  initialReciterId = 'mishary',
}) => {
  // Active tab (mobile switches tabs, desktop shows voices + controls side by side with background tab)
  const [activeTab, setActiveTab] = useState<StudioTab>('voices');

  // Original non-destructive source audio
  const [sourceName, setSourceName] = useState<string>('');
  const [sourceChannels, setSourceChannels] = useState<Float32Array[] | null>(null);
  const [sourceSampleRate, setSourceSampleRate] = useState<number>(48000);
  const [sourceDuration, setSourceDuration] = useState<number>(0);
  const [sourcePeaks, setSourcePeaks] = useState<number[]>([]);
  const [isDecoding, setIsDecoding] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Microphone recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);

  // Voice preset & search/filter
  const [selectedPresetId, setSelectedPresetId] = useState<string>('pod_011_islamic_narrator');
  const [voiceCategory, setVoiceCategory] = useState<PodcastVoiceCategoryId>('all');
  const [voiceQuery, setVoiceQuery] = useState<string>('');
  const [showPromptPanel, setShowPromptPanel] = useState<boolean>(false);

  const selectedPreset: PodcastVoicePreset = useMemo(
    () => getPodcastVoicePresetById(selectedPresetId),
    [selectedPresetId]
  );

  // Processing controls
  const [params, setParams] = useState<PodcastProcessingParams>(() =>
    getDefaultParamsForPreset(getPodcastVoicePresetById('pod_011_islamic_narrator'))
  );

  // Background audio state (completely isolated from voice FX!)
  const [bgSettings, setBgSettings] = useState<PodcastBgMixSettings>({
    sourceType: 'none',
    ambientId: 'courtyard_mosque',
    quranSurah: 1,
    quranStartAyah: 1,
    quranReciterId: initialReciterId || 'mishary',
    customBgName: '',
    volumePct: 18,
    autoDuckingEnabled: true,
    duckingDepthDb: 9,
    fadeInSec: 1.5,
    fadeOutSec: 2.5,
    loopBg: true,
  });
  const [ambientCategory, setAmbientCategory] = useState<'all' | AmbientSoundCategory>('all');
  const [ambientQuery, setAmbientQuery] = useState('');
  const [customBgChannels, setCustomBgChannels] = useState<Float32Array[] | null>(null);
  const [customBgSampleRate, setCustomBgSampleRate] = useState<number>(48000);
  const [isLoadingBg, setIsLoadingBg] = useState(false);
  const [bgStatusText, setBgStatusText] = useState<string>('');

  // Independent Ambiance & Spatial Audio Engine state
  const [ambianceChain, setAmbianceChain] = useState<AmbianceChainNode[]>([]);
  const [ambianceBypassed, setAmbianceBypassed] = useState<boolean>(false);
  const [isLiveAmbiancePreviewing, setIsLiveAmbiancePreviewing] = useState<boolean>(false);
  const liveGraphRef = useRef<ConnectedAmbianceGraph | null>(null);
  const liveSrcRef = useRef<AudioBufferSourceNode | null>(null);

  // Independent Voice Director state
  const [voiceDirector, setVoiceDirector] = useState<VoiceDirectorSettings>(
    DEFAULT_VOICE_DIRECTOR_SETTINGS
  );
  const [manualPauses, setManualPauses] = useState<ManualPauseOverride[]>([]);
  const [emphasisZones, setEmphasisZones] = useState<EmphasisZoneOverride[]>([]);

  // Stackable atmospheric layers
  const [stackedLayers, setStackedLayers] = useState<PodcastStackedLayer[]>([]);

  // Smart Timeline analysis (computed on source audio)
  const timelineAnalysis: SmartTimelineAnalysis | null = useMemo(() => {
    if (!sourceChannels || sourceChannels.length === 0) return null;
    try {
      return analyzeSmartTimeline(sourceChannels, sourceSampleRate, 96);
    } catch {
      return null;
    }
  }, [sourceChannels, sourceSampleRate]);

  // Processed output cache & comparison mode
  const [processedChannels, setProcessedChannels] = useState<Float32Array[] | null>(null);
  const [processedSampleRate, setProcessedSampleRate] = useState<number>(48000);
  const [processedDuration, setProcessedDuration] = useState<number>(0);
  const [processedPeaks, setProcessedPeaks] = useState<number[]>([]);
  const [pauseReport, setPauseReport] = useState<PodcastPauseReport | null>(null);
  const [loudnessInfo, setLoudnessInfo] = useState<{ peakDb: number; rmsDb: number } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processProgress, setProcessProgress] = useState(0);
  const [processLabel, setProcessLabel] = useState('');
  const [listenMode, setListenMode] = useState<'processed' | 'original'>('processed');

  // Playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPreviewingSnippet, setIsPreviewingSnippet] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const playStartCtxTimeRef = useRef(0);
  const playOffsetRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  // Ambient single-preview player
  const [previewingAmbientId, setPreviewingAmbientId] = useState<string | null>(null);
  const ambientPreviewSrcRef = useRef<AudioBufferSourceNode | null>(null);

  // Export modal state
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<PodcastExportFormat>('wav24_48k');
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState('');
  const [exportedUrl, setExportedUrl] = useState<string | null>(null);
  const [exportedFilename, setExportedFilename] = useState<string>('');
  const [exportedSizeLabel, setExportedSizeLabel] = useState<string>('');

  const voiceFileInputRef = useRef<HTMLInputElement | null>(null);
  const bgFileInputRef = useRef<HTMLInputElement | null>(null);

  // Adaptive collapsible top stage (100% GPU translate3d + opacity with exponential lerp damping)
  const COLLAPSE_SCROLL_RANGE = 210;
  const modalRootRef = useRef<HTMLDivElement | null>(null);
  const mainScrollRef = useRef<HTMLElement | null>(null);
  const stageInnerRef = useRef<HTMLDivElement | null>(null);
  const extraChromeRef = useRef<HTMLDivElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const collapseProgressRef = useRef(0);
  const collapseTargetRef = useRef(0);
  const manualProgressRef = useRef(0);
  const manualTargetRef = useRef(0);
  const collapseRafRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);
  const manualCollapsedRef = useRef(false);
  const stageHeightRef = useRef(210);
  const extraHeightRef = useRef(0);
  const navHeightRef = useRef(44);
  const peripheryHoverTimerRef = useRef<number | null>(null);
  const gripDragRef = useRef<{ startY: number; startProgress: number; moved: boolean } | null>(null);
  const isCompactHeaderRef = useRef(false);
  const [isCompactHeader, setIsCompactHeader] = useState(false);
  const [manualCollapsed, setManualCollapsed] = useState(false);
  const [peripheryHoverSide, setPeripheryHoverSide] = useState<'left' | 'right' | null>(null);

  const writeGpuVars = (cp: number, manualP: number) => {
    const root = modalRootRef.current;
    if (!root) return;
    root.style.setProperty('--cp', cp.toFixed(4));
    root.style.setProperty('--manual-p', manualP.toFixed(4));
    const nextCompact = isCompactHeaderRef.current ? cp > 0.42 : cp >= 0.48;
    if (nextCompact !== isCompactHeaderRef.current) {
      isCompactHeaderRef.current = nextCompact;
      setIsCompactHeader(nextCompact);
    }
  };

  const writeStaticLayoutVars = () => {
    const root = modalRootRef.current;
    if (!root) return;
    const stageH = stageHeightRef.current;
    const extraH = extraHeightRef.current;
    const navH = navHeightRef.current;
    root.style.setProperty('--stage-h', `${stageH}px`);
    root.style.setProperty('--extra-h', `${extraH}px`);
    root.style.setProperty('--main-pt', `${Math.round(56 + extraH + stageH + 12 + navH + 18)}px`);
  };

  const stopCollapseLoop = () => {
    if (collapseRafRef.current !== null) {
      cancelAnimationFrame(collapseRafRef.current);
      collapseRafRef.current = null;
    }
  };

  // Frame-rate independent exponential smoothing loop (self-terminates at rest = 0% idle CPU)
  const ensureCollapseLoop = (speed = 11.5) => {
    if (collapseRafRef.current !== null) return;
    lastFrameTimeRef.current = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTimeRef.current) / 1000));
      lastFrameTimeRef.current = now;
      const alpha = 1 - Math.exp(-speed * dt);

      const cpDiff = collapseTargetRef.current - collapseProgressRef.current;
      const mpDiff = manualTargetRef.current - manualProgressRef.current;

      if (Math.abs(cpDiff) < 0.0008 && Math.abs(mpDiff) < 0.0008) {
        collapseProgressRef.current = collapseTargetRef.current;
        manualProgressRef.current = manualTargetRef.current;
        writeGpuVars(collapseProgressRef.current, manualProgressRef.current);
        collapseRafRef.current = null;
        return;
      }

      collapseProgressRef.current += cpDiff * alpha;
      manualProgressRef.current += mpDiff * alpha;
      writeGpuVars(collapseProgressRef.current, manualProgressRef.current);
      collapseRafRef.current = requestAnimationFrame(tick);
    };
    collapseRafRef.current = requestAnimationFrame(tick);
  };

  const setManualCollapseState = (collapsed: boolean) => {
    manualCollapsedRef.current = collapsed;
    setManualCollapsed(collapsed);
    const scrollTop = mainScrollRef.current?.scrollTop ?? 0;
    if (collapsed) {
      collapseTargetRef.current = 1;
      manualTargetRef.current = scrollTop <= 4 ? 1 : 0;
      ensureCollapseLoop(9.5);
    } else {
      const el = mainScrollRef.current;
      if (el && el.scrollTop > 0) {
        el.scrollTo({ top: 0, behavior: 'smooth' });
      }
      collapseTargetRef.current = 0;
      manualTargetRef.current = 0;
      ensureCollapseLoop(9.5);
    }
  };

  const handleMainScroll = (e: React.UIEvent<HTMLElement>) => {
    if (gripDragRef.current) return;
    const scrollTop = e.currentTarget.scrollTop;

    if (manualCollapsedRef.current) {
      if (scrollTop >= COLLAPSE_SCROLL_RANGE) {
        manualCollapsedRef.current = false;
        setManualCollapsed(false);
        collapseTargetRef.current = 1;
        manualTargetRef.current = 0;
      } else {
        // Smoothly release manual translate offset as user begins scrolling
        const remaining = Math.max(0, 1 - scrollTop / Math.max(120, stageHeightRef.current));
        collapseTargetRef.current = 1;
        manualTargetRef.current = scrollTop <= 4 ? 1 : remaining;
      }
      ensureCollapseLoop(12.5);
      return;
    }

    const next = Math.max(0, Math.min(1, scrollTop / COLLAPSE_SCROLL_RANGE));
    collapseTargetRef.current = next;
    manualTargetRef.current = 0;
    ensureCollapseLoop(12.5);
  };

  const handlePeripheryEnter = (side: 'left' | 'right') => {
    setPeripheryHoverSide(side);
    if (peripheryHoverTimerRef.current !== null) {
      window.clearTimeout(peripheryHoverTimerRef.current);
    }
    if (!manualCollapsedRef.current && collapseTargetRef.current < 0.85) {
      peripheryHoverTimerRef.current = window.setTimeout(() => {
        setManualCollapseState(true);
        setPeripheryHoverSide(null);
      }, 150);
    }
  };

  const handlePeripheryLeave = () => {
    setPeripheryHoverSide(null);
    if (peripheryHoverTimerRef.current !== null) {
      window.clearTimeout(peripheryHoverTimerRef.current);
      peripheryHoverTimerRef.current = null;
    }
  };

  const handlePeripheryClick = () => {
    if (peripheryHoverTimerRef.current !== null) {
      window.clearTimeout(peripheryHoverTimerRef.current);
      peripheryHoverTimerRef.current = null;
    }
    setPeripheryHoverSide(null);
    setManualCollapseState(true);
  };

  const handleGripPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    stopCollapseLoop();
    gripDragRef.current = {
      startY: e.clientY,
      startProgress: collapseProgressRef.current,
      moved: false,
    };
  };

  const handleGripPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = gripDragRef.current;
    if (!drag) return;
    const dy = e.clientY - drag.startY;
    if (Math.abs(dy) > 4) drag.moved = true;
    const range = Math.max(120, stageHeightRef.current * 0.85);
    const next = Math.max(0, Math.min(1, drag.startProgress - dy / range));
    const scrollTop = mainScrollRef.current?.scrollTop ?? 0;
    collapseProgressRef.current = next;
    collapseTargetRef.current = next;
    const mp = scrollTop <= 4 ? next : 0;
    manualProgressRef.current = mp;
    manualTargetRef.current = mp;
    writeGpuVars(next, mp);
  };

  const handleGripPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = gripDragRef.current;
    if (!drag) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
    gripDragRef.current = null;
    if (!drag.moved) {
      setManualCollapseState(collapseProgressRef.current < 0.5);
      return;
    }
    setManualCollapseState(collapseProgressRef.current >= 0.42);
  };

  // Measure collapsible stage, extra chrome, and nav heights dynamically (only on resize/content change, never on scroll)
  useEffect(() => {
    if (!isOpen) return;
    const measure = () => {
      const stageEl = stageInnerRef.current;
      const extraEl = extraChromeRef.current;
      const navEl = navRef.current;
      if (stageEl) stageHeightRef.current = stageEl.offsetHeight || 200;
      if (extraEl) extraHeightRef.current = extraEl.offsetHeight || 0;
      if (navEl) navHeightRef.current = navEl.offsetHeight || 44;
      writeStaticLayoutVars();
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (stageInnerRef.current) ro.observe(stageInnerRef.current);
    if (extraChromeRef.current) ro.observe(extraChromeRef.current);
    if (navRef.current) ro.observe(navRef.current);
    return () => ro.disconnect();
  }, [isOpen, sourceChannels, showPromptPanel, errorMsg, isProcessing, pauseReport, loudnessInfo]);

  // Reset collapse cleanly when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      stopCollapseLoop();
      handlePeripheryLeave();
      manualCollapsedRef.current = false;
      setManualCollapsed(false);
      collapseProgressRef.current = 0;
      collapseTargetRef.current = 0;
      manualProgressRef.current = 0;
      manualTargetRef.current = 0;
      isCompactHeaderRef.current = false;
      setIsCompactHeader(false);
    } else {
      requestAnimationFrame(() => {
        writeStaticLayoutVars();
        writeGpuVars(0, 0);
      });
    }
    return () => {
      stopCollapseLoop();
      if (peripheryHoverTimerRef.current !== null) {
        window.clearTimeout(peripheryHoverTimerRef.current);
      }
    };
  }, [isOpen]);

  // Keep reciter synced if modal opens with a new reciter
  useEffect(() => {
    if (isOpen && initialReciterId) {
      setBgSettings((prev) => ({ ...prev, quranReciterId: initialReciterId }));
    }
  }, [isOpen, initialReciterId]);

  // Cleanup audio on close / unmount
  useEffect(() => {
    if (!isOpen) {
      stopPlayback();
      stopAmbientPreview();
      stopRecording();
    }
    return () => {
      stopPlayback();
      stopAmbientPreview();
      if (exportedUrl) URL.revokeObjectURL(exportedUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Filtered voice presets
  const filteredPresets = useMemo(() => {
    const q = voiceQuery.trim().toLowerCase();
    return ALL_PODCAST_VOICE_PRESETS.filter((p) => {
      if (voiceCategory !== 'all' && p.category !== voiceCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.number.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.prompt.toLowerCase().includes(q)
      );
    });
  }, [voiceCategory, voiceQuery]);

  // Filtered ambients
  const filteredAmbients = useMemo(() => {
    const q = ambientQuery.trim().toLowerCase();
    return AMBIENT_SOUND_PRESETS.filter((a) => {
      if (ambientCategory !== 'all' && a.category !== ambientCategory) return false;
      if (!q) return true;
      return a.label.toLowerCase().includes(q) || a.description.toLowerCase().includes(q);
    });
  }, [ambientCategory, ambientQuery]);

  const currentSurahInfo = useMemo(
    () => ALL_114_SURAHS.find((s) => s.number === bgSettings.quranSurah) || ALL_114_SURAHS[0],
    [bgSettings.quranSurah]
  );

  const ensureAudioCtx = (): AudioContext => {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new Ctor();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  };

  const stopLiveAmbiancePreview = () => {
    if (liveSrcRef.current) {
      try {
        liveSrcRef.current.onended = null;
        liveSrcRef.current.stop();
        liveSrcRef.current.disconnect();
      } catch {
        // ignore
      }
      liveSrcRef.current = null;
    }
    if (liveGraphRef.current) {
      try {
        liveGraphRef.current.dispose();
      } catch {
        // ignore
      }
      liveGraphRef.current = null;
    }
    setIsLiveAmbiancePreviewing(false);
  };

  const handleToggleLiveAmbiancePreview = () => {
    if (isLiveAmbiancePreviewing) {
      stopLiveAmbiancePreview();
      return;
    }
    if (!sourceChannels || sourceChannels.length === 0) return;
    stopPlayback();
    stopAmbientPreview();
    stopLiveAmbiancePreview();
    try {
      const ctx = ensureAudioCtx();
      const chCount = Math.min(2, sourceChannels.length);
      const buf = ctx.createBuffer(chCount, sourceChannels[0].length, sourceSampleRate);
      for (let c = 0; c < chCount; c++) {
        buf.getChannelData(c).set(sourceChannels[c]);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const activeNodes = ambianceBypassed ? [] : ambianceChain.filter((n) => n.enabled);
      if (activeNodes.length > 0) {
        const graph = buildAmbianceChainGraph(ctx, activeNodes, buf.duration);
        src.connect(graph.input);
        graph.output.connect(ctx.destination);
        liveGraphRef.current = graph;
      } else {
        src.connect(ctx.destination);
      }

      const startPos = Math.max(0, Math.min(Math.max(0, buf.duration - 0.1), currentTime));
      liveSrcRef.current = src;
      setIsLiveAmbiancePreviewing(true);
      src.onended = () => {
        if (liveSrcRef.current === src) stopLiveAmbiancePreview();
      };
      src.start(0, startPos);
    } catch {
      stopLiveAmbiancePreview();
    }
  };

  const stopPlayback = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (activeSourceRef.current) {
      try {
        activeSourceRef.current.onended = null;
        activeSourceRef.current.stop();
        activeSourceRef.current.disconnect();
      } catch {
        // ignore
      }
      activeSourceRef.current = null;
    }
    stopLiveAmbiancePreview();
    setIsPlaying(false);
    setIsPreviewingSnippet(false);
  };

  const stopAmbientPreview = () => {
    if (ambientPreviewSrcRef.current) {
      try {
        ambientPreviewSrcRef.current.onended = null;
        ambientPreviewSrcRef.current.stop();
        ambientPreviewSrcRef.current.disconnect();
      } catch {
        // ignore
      }
      ambientPreviewSrcRef.current = null;
    }
    setPreviewingAmbientId(null);
  };

  const handlePreviewAmbient = (presetId: AmbientSoundPresetId) => {
    if (previewingAmbientId === presetId) {
      stopAmbientPreview();
      return;
    }
    stopAmbientPreview();
    stopPlayback();
    try {
      const ctx = ensureAudioCtx();
      const chs = buildAmbientBackgroundChannels(presetId, ctx.sampleRate);
      const buf = ctx.createBuffer(2, chs[0].length, ctx.sampleRate);
      buf.getChannelData(0).set(chs[0]);
      buf.getChannelData(1).set(chs[1]);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const g = ctx.createGain();
      g.gain.value = 0.35;
      src.connect(g);
      g.connect(ctx.destination);
      ambientPreviewSrcRef.current = src;
      setPreviewingAmbientId(presetId);
      src.start();
    } catch {
      stopAmbientPreview();
    }
  };

  const activeDuration =
    listenMode === 'processed' && processedChannels ? processedDuration : sourceDuration;
  const activePeaks =
    listenMode === 'processed' && processedChannels && processedPeaks.length > 0
      ? processedPeaks
      : sourcePeaks;

  const playChannels = (
    channels: Float32Array[],
    sampleRate: number,
    startSec: number,
    maxDurSec?: number
  ) => {
    stopPlayback();
    stopAmbientPreview();
    if (!channels || channels.length === 0 || (channels[0]?.length || 0) === 0) return;

    const ctx = ensureAudioCtx();
    const chCount = Math.min(2, channels.length);
    const buf = ctx.createBuffer(chCount, channels[0].length, sampleRate);
    for (let c = 0; c < chCount; c++) {
      buf.getChannelData(c).set(channels[c]);
    }
    const safeOffset = Math.max(0, Math.min(Math.max(0, buf.duration - 0.1), startSec));
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);

    playOffsetRef.current = safeOffset;
    playStartCtxTimeRef.current = ctx.currentTime;
    activeSourceRef.current = src;
    setIsPlaying(true);
    setIsPreviewingSnippet(Boolean(maxDurSec));

    src.onended = () => {
      if (activeSourceRef.current === src) {
        activeSourceRef.current = null;
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        setIsPlaying(false);
        setIsPreviewingSnippet(false);
        if (!maxDurSec) setCurrentTime(0);
      }
    };

    if (maxDurSec && maxDurSec > 0.5) {
      src.start(0, safeOffset, Math.min(maxDurSec, buf.duration - safeOffset));
    } else {
      src.start(0, safeOffset);
    }

    const tick = () => {
      if (!activeSourceRef.current) return;
      const elapsed = ctx.currentTime - playStartCtxTimeRef.current;
      const pos = Math.min(buf.duration, playOffsetRef.current + elapsed);
      setCurrentTime(pos);
      if (maxDurSec && elapsed >= maxDurSec) {
        stopPlayback();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }
    if (listenMode === 'processed' && processedChannels) {
      playChannels(processedChannels, processedSampleRate, currentTime >= processedDuration - 0.2 ? 0 : currentTime);
    } else if (sourceChannels) {
      playChannels(sourceChannels, sourceSampleRate, currentTime >= sourceDuration - 0.2 ? 0 : currentTime);
    }
  };

  const handleSwitchListenMode = (mode: 'processed' | 'original') => {
    setListenMode(mode);
    if (isPlaying) {
      const pos = Math.min(currentTime, mode === 'original' ? sourceDuration : processedDuration || sourceDuration);
      if (mode === 'processed' && processedChannels) {
        playChannels(processedChannels, processedSampleRate, pos);
      } else if (sourceChannels) {
        playChannels(sourceChannels, sourceSampleRate, pos);
      }
    }
  };

  // ==================== INTERMEDIATE DSP CACHES (Makes auto-apply near-instant!) ====================
  const isPlayingRef = useRef(false);
  isPlayingRef.current = isPlaying;
  const stage1CacheRef = useRef<{
    key: string;
    channels: Float32Array[];
    sampleRate: number;
    pauseReport: PodcastPauseReport;
    peakDb: number;
    rmsDb: number;
  } | null>(null);
  const stage2CacheRef = useRef<{
    key: string;
    channels: Float32Array[];
    sampleRate: number;
  } | null>(null);
  const stage3CacheRef = useRef<{
    key: string;
    channels: Float32Array[];
    sampleRate: number;
  } | null>(null);
  const ambientBgCacheRef = useRef<{ key: string; channels: Float32Array[] } | null>(null);
  const quranBgCacheRef = useRef<{ key: string; channels: Float32Array[]; sampleRate: number } | null>(null);
  const skipNextParamsAutoRef = useRef(false);
  const prevBgSourceTypeRef = useRef<PodcastBgMixSettings['sourceType']>(bgSettings.sourceType);
  const autoRenderGenRef = useRef(0);
  const autoRenderTimerRef = useRef<number | null>(null);
  const didMountAutoRef = useRef(false);
  const sourceVersionRef = useRef(0);
  const isProcessingRef = useRef(false);
  isProcessingRef.current = isProcessing;

  const clearPipelineCaches = () => {
    stage1CacheRef.current = null;
    stage2CacheRef.current = null;
    stage3CacheRef.current = null;
    quranBgCacheRef.current = null;
  };

  const getLivePlayheadSec = () => {
    const ctx = audioCtxRef.current;
    if (isPlayingRef.current && activeSourceRef.current && ctx) {
      return Math.max(0, playOffsetRef.current + (ctx.currentTime - playStartCtxTimeRef.current));
    }
    return currentTime;
  };

  const handleSelectPreset = (preset: PodcastVoicePreset) => {
    stopPlayback();
    // Tab 1 (Voix) stays manual: only applies when user clicks "Appliquer"
    skipNextParamsAutoRef.current = true;
    autoRenderGenRef.current += 1;
    if (autoRenderTimerRef.current !== null) {
      window.clearTimeout(autoRenderTimerRef.current);
      autoRenderTimerRef.current = null;
    }
    setSelectedPresetId(preset.id);
    stage1CacheRef.current = null;
    stage2CacheRef.current = null;
    stage3CacheRef.current = null;
    setProcessedChannels(null);
    setProcessedPeaks([]);
    setPauseReport(null);
    setLoudnessInfo(null);
    setParams((prev) => ({
      ...getDefaultParamsForPreset(preset),
      voiceVolumePct: prev.voiceVolumePct,
      normalizeLoudness: prev.normalizeLoudness,
      smartPausesEnabled: prev.smartPausesEnabled,
    }));
  };

  const handleVoiceFileUpload = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    ev.target.value = '';
    if (!file) return;
    setErrorMsg(null);
    setIsDecoding(true);
    stopPlayback();
    try {
      const decoded = await decodeAudioFileToChannels(file);
      sourceVersionRef.current += 1;
      clearPipelineCaches();
      setSourceName(file.name);
      setSourceChannels(decoded.channels);
      setSourceSampleRate(decoded.sampleRate);
      setSourceDuration(decoded.durationSec);
      setSourcePeaks(computeWaveformPeaks(decoded.channels[0], 96));
      setProcessedChannels(null);
      setProcessedPeaks([]);
      setPauseReport(null);
      setLoudnessInfo(null);
      setCurrentTime(0);
      setListenMode('original');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `Impossible de lire cet audio : ${err.message}`
          : 'Format audio non supporté. Essayez MP3, WAV, M4A ou OGG.'
      );
    } finally {
      setIsDecoding(false);
    }
  };

  const handleStartRecording = async () => {
    setErrorMsg(null);
    stopPlayback();
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg('L’enregistrement micro n’est pas disponible sur ce navigateur.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      recordChunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) recordChunksRef.current.push(e.data);
      };
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        if (recordTimerRef.current) {
          window.clearInterval(recordTimerRef.current);
          recordTimerRef.current = null;
        }
        setIsRecording(false);
        const blob = new Blob(recordChunksRef.current, { type: rec.mimeType || 'audio/webm' });
        const file = new File([blob], `Enregistrement_${new Date().toISOString().slice(11, 16).replace(':', 'h')}.webm`, {
          type: blob.type,
        });
        setIsDecoding(true);
        try {
          const decoded = await decodeAudioFileToChannels(file);
          sourceVersionRef.current += 1;
          clearPipelineCaches();
          setSourceName(file.name);
          setSourceChannels(decoded.channels);
          setSourceSampleRate(decoded.sampleRate);
          setSourceDuration(decoded.durationSec);
          setSourcePeaks(computeWaveformPeaks(decoded.channels[0], 96));
          setProcessedChannels(null);
          setProcessedPeaks([]);
          setPauseReport(null);
          setLoudnessInfo(null);
          setCurrentTime(0);
          setListenMode('original');
        } catch {
          setErrorMsg('Impossible de décoder votre enregistrement vocal.');
        } finally {
          setIsDecoding(false);
        }
      };
      mediaRecorderRef.current = rec;
      rec.start();
      setIsRecording(true);
      setRecordSec(0);
      recordTimerRef.current = window.setInterval(() => {
        setRecordSec((s) => s + 1);
      }, 1000);
    } catch {
      setErrorMsg('Autorisation micro refusée. Vous pouvez importer un fichier audio à la place.');
    }
  };

  const stopRecording = () => {
    if (recordTimerRef.current) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsRecording(false);
  };

  const handleBgFileUpload = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    ev.target.value = '';
    if (!file) return;
    setErrorMsg(null);
    setIsLoadingBg(true);
    setBgStatusText('Décodage du son de fond…');
    try {
      const decoded = await decodeAudioFileToChannels(file);
      setCustomBgChannels(decoded.channels);
      setCustomBgSampleRate(decoded.sampleRate);
      setBgSettings((prev) => ({
        ...prev,
        sourceType: 'custom',
        customBgName: file.name,
      }));
      setBgStatusText(`Prêt · ${formatAudioTime(decoded.durationSec)}`);
    } catch {
      setErrorMsg('Impossible de lire ce fichier audio de fond.');
      setBgStatusText('');
    } finally {
      setIsLoadingBg(false);
    }
  };

  // Resolve background audio channels untouched by voice effects (cached for instant auto-apply)
  const resolveBackgroundChannels = async (
    targetRate: number,
    targetDurationSec: number,
    allowQuranFetch = true
  ): Promise<Float32Array[] | null> => {
    if (bgSettings.sourceType === 'none' || bgSettings.volumePct <= 0) return null;
    if (bgSettings.sourceType === 'ambient') {
      const key = `${bgSettings.ambientId}:${targetRate}`;
      if (ambientBgCacheRef.current?.key === key) {
        return ambientBgCacheRef.current.channels;
      }
      const chs = buildAmbientBackgroundChannels(bgSettings.ambientId, targetRate);
      ambientBgCacheRef.current = { key, channels: chs };
      return chs;
    }
    if (bgSettings.sourceType === 'custom' && customBgChannels) {
      if (Math.abs(customBgSampleRate - targetRate) < 100) return customBgChannels;
      const ratio = targetRate / customBgSampleRate;
      return customBgChannels.map((ch) => {
        const len = Math.max(1, Math.round(ch.length * ratio));
        const out = new Float32Array(len);
        for (let i = 0; i < len; i++) {
          const p = i / ratio;
          const idx = Math.floor(p);
          const frac = p - idx;
          const a = ch[Math.min(ch.length - 1, idx)];
          const b = ch[Math.min(ch.length - 1, idx + 1)];
          out[i] = a + (b - a) * frac;
        }
        return out;
      });
    }
    if (bgSettings.sourceType === 'quran') {
      const qKey = `${bgSettings.quranSurah}:${bgSettings.quranStartAyah}:${bgSettings.quranReciterId}:${targetRate}`;
      if (quranBgCacheRef.current?.key === qKey) {
        return quranBgCacheRef.current.channels;
      }
      if (!allowQuranFetch) return null;
      const chs = await loadQuranBackgroundChannels(
        bgSettings.quranSurah,
        bgSettings.quranStartAyah,
        bgSettings.quranReciterId,
        targetDurationSec + 2,
        targetRate,
        (lbl) => setProcessLabel(lbl)
      );
      if (chs) {
        quranBgCacheRef.current = { key: qKey, channels: chs, sampleRate: targetRate };
      }
      return chs;
    }
    return null;
  };

  // Preview 8-second snippet from current playhead BEFORE processing whole file
  const handlePreviewSnippet = async () => {
    if (!sourceChannels || isProcessing) return;
    setErrorMsg(null);
    stopPlayback();
    setIsProcessing(true);
    setProcessProgress(15);
    setProcessLabel('Création de l’aperçu (8 s)…');
    try {
      const startSample = Math.max(
        0,
        Math.min(
          Math.max(0, sourceChannels[0].length - sourceSampleRate),
          Math.floor(currentTime * sourceSampleRate)
        )
      );
      const len = Math.min(sourceChannels[0].length - startSample, sourceSampleRate * 8);
      const slice = sourceChannels.map((ch) => ch.slice(startSample, startSample + len));
      const res = await processPodcastVoice(slice, sourceSampleRate, selectedPreset, params);
      let finalChs = res.channels;
      if (voiceDirector.enabled) {
        finalChs = await applyVoiceDirectorToChannels(
          finalChs,
          res.sampleRate,
          voiceDirector
        );
      }
      const activeFx = ambianceBypassed ? [] : ambianceChain.filter((n) => n.enabled);
      if (activeFx.length > 0) {
        finalChs = await renderAmbianceChainOffline(finalChs, res.sampleRate, activeFx);
      }
      const voiceRef = finalChs;
      if (bgSettings.sourceType !== 'none' && bgSettings.volumePct > 0 && bgSettings.sourceType !== 'quran') {
        const bgChs = await resolveBackgroundChannels(res.sampleRate, res.durationSec, false);
        if (bgChs) {
          finalChs = mixVoiceWithBackground(finalChs, res.sampleRate, bgChs, bgSettings);
        }
      }
      if (stackedLayers.some((l) => l.enabled && l.volumePct > 0)) {
        finalChs = mixStackedAmbientLayers(
          finalChs,
          voiceRef,
          res.sampleRate,
          stackedLayers,
          bgSettings.autoDuckingEnabled,
          bgSettings.duckingDepthDb
        );
      }
      playChannels(finalChs, res.sampleRate, 0, Math.min(10, finalChs[0].length / res.sampleRate));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erreur lors de la création de l’aperçu.');
    } finally {
      setIsProcessing(false);
      setProcessProgress(0);
      setProcessLabel('');
    }
  };

  // Process the FULL audio track (strictly separated engines with stage caching for instant auto-apply)
  const runPodcastPipeline = async (options?: {
    mode?: 'manual' | 'auto';
    allowQuranFetch?: boolean;
  }): Promise<{
    channels: Float32Array[];
    sampleRate: number;
    durationSec: number;
  } | null> => {
    if (!sourceChannels) return null;
    const mode = options?.mode ?? 'manual';
    const isAuto = mode === 'auto';
    const allowQuranFetch = options?.allowQuranFetch ?? !isAuto;
    const gen = ++autoRenderGenRef.current;

    if (!isAuto) {
      setErrorMsg(null);
      stopPlayback();
      setIsProcessing(true);
      setProcessProgress(4);
      setProcessLabel('Démarrage du traitement studio…');
    }

    try {
      const hasBg = bgSettings.sourceType !== 'none' && bgSettings.volumePct > 0;
      const hasLayers = stackedLayers.some((l) => l.enabled && l.volumePct > 0);
      const activeFx = ambianceBypassed ? [] : ambianceChain.filter((n) => n.enabled);

      // Stage 1: Voice + Réglages (cached when unchanged)
      const stage1Key = `${sourceVersionRef.current}|${selectedPreset.id}|${JSON.stringify(params)}`;
      let stage1 = stage1CacheRef.current?.key === stage1Key ? stage1CacheRef.current : null;
      if (!stage1) {
        const res = await processPodcastVoice(
          sourceChannels,
          sourceSampleRate,
          selectedPreset,
          params,
          isAuto
            ? undefined
            : (pct, label) => {
                setProcessProgress(Math.round(pct * 0.62));
                setProcessLabel(label);
              }
        );
        if (gen !== autoRenderGenRef.current) return null;
        stage1 = {
          key: stage1Key,
          channels: res.channels,
          sampleRate: res.sampleRate,
          pauseReport: res.pauseReport,
          peakDb: res.peakDb,
          rmsDb: res.rmsDb,
        };
        stage1CacheRef.current = stage1;
        stage2CacheRef.current = null;
        stage3CacheRef.current = null;
      }

      // Stage 2: Voice Director (cached when unchanged)
      const needsDirector =
        voiceDirector.enabled || manualPauses.length > 0 || emphasisZones.length > 0;
      const stage2Key = `${stage1Key}|${needsDirector}|${JSON.stringify(voiceDirector)}|${JSON.stringify(manualPauses)}|${JSON.stringify(emphasisZones)}`;
      let stage2 = stage2CacheRef.current?.key === stage2Key ? stage2CacheRef.current : null;
      if (!stage2) {
        let dirChannels = stage1.channels;
        if (needsDirector) {
          if (!isAuto) setProcessProgress(66);
          dirChannels = await applyVoiceDirectorToChannels(
            stage1.channels,
            stage1.sampleRate,
            voiceDirector.enabled ? voiceDirector : { ...voiceDirector, enabled: true },
            manualPauses,
            emphasisZones,
            isAuto
              ? undefined
              : (pct, label) => {
                  setProcessProgress(66 + Math.round(pct * 0.12));
                  setProcessLabel(label);
                }
          );
          if (gen !== autoRenderGenRef.current) return null;
        }
        stage2 = {
          key: stage2Key,
          channels: dirChannels,
          sampleRate: stage1.sampleRate,
        };
        stage2CacheRef.current = stage2;
        stage3CacheRef.current = null;
      }

      // Stage 3: Ambiance & Spatial Audio Engine (cached when unchanged)
      const stage3Key = `${stage2Key}|${ambianceBypassed}|${JSON.stringify(activeFx)}`;
      let stage3 = stage3CacheRef.current?.key === stage3Key ? stage3CacheRef.current : null;
      if (!stage3) {
        let ambChannels = stage2.channels;
        if (activeFx.length > 0) {
          if (!isAuto) setProcessProgress(80);
          ambChannels = await renderAmbianceChainOffline(
            stage2.channels,
            stage2.sampleRate,
            activeFx,
            isAuto ? undefined : (label) => setProcessLabel(label)
          );
          if (gen !== autoRenderGenRef.current) return null;
        }
        stage3 = {
          key: stage3Key,
          channels: ambChannels,
          sampleRate: stage2.sampleRate,
        };
        stage3CacheRef.current = stage3;
      }

      // Stage 4: Background Bed (pure, untouched by voice FX) + Stacked Layers (runs in ~5-15ms!)
      const voiceRef = stage3.channels;
      const finalDurationSec = voiceRef[0].length / stage3.sampleRate;
      let finalChannels = voiceRef;

      if (hasBg) {
        if (!isAuto) {
          setProcessProgress(88);
          setProcessLabel('Mixage du son de fond (auto-ducking)…');
        }
        try {
          const bgChs = await resolveBackgroundChannels(
            stage3.sampleRate,
            finalDurationSec,
            allowQuranFetch
          );
          if (gen !== autoRenderGenRef.current) return null;
          if (bgChs) {
            finalChannels = mixVoiceWithBackground(
              finalChannels,
              stage3.sampleRate,
              bgChs,
              bgSettings
            );
          }
        } catch {
          if (!isAuto) {
            setErrorMsg('Son de fond indisponible pour le moment : la voix transformée a été conservée.');
          }
        }
      }

      if (hasLayers) {
        if (!isAuto) {
          setProcessProgress(94);
          setProcessLabel('Superposition des couches atmosphériques…');
        }
        finalChannels = mixStackedAmbientLayers(
          finalChannels,
          voiceRef,
          stage3.sampleRate,
          stackedLayers,
          bgSettings.autoDuckingEnabled,
          bgSettings.duckingDepthDb
        );
      }

      if (gen !== autoRenderGenRef.current) return null;

      const wasPlaying = isAuto && isPlayingRef.current;
      const livePos = wasPlaying ? getLivePlayheadSec() : 0;

      setProcessedChannels(finalChannels);
      setProcessedSampleRate(stage3.sampleRate);
      setProcessedDuration(finalDurationSec);
      setProcessedPeaks(computeWaveformPeaks(finalChannels[0], 96));
      setPauseReport(stage1.pauseReport);
      setLoudnessInfo({ peakDb: stage1.peakDb, rmsDb: stage1.rmsDb });
      setListenMode('processed');

      if (wasPlaying) {
        const clampedPos = Math.min(Math.max(0, finalDurationSec - 0.12), livePos);
        playChannels(finalChannels, stage3.sampleRate, clampedPos);
      } else if (!isAuto) {
        setCurrentTime(0);
      }

      if (!isAuto) {
        setProcessProgress(100);
        setProcessLabel('Rendu studio terminé !');
      }

      return {
        channels: finalChannels,
        sampleRate: stage3.sampleRate,
        durationSec: finalDurationSec,
      };
    } catch (err) {
      if (!isAuto) {
        setErrorMsg(
          err instanceof Error ? err.message : 'Erreur lors du traitement de l’audio.'
        );
      }
      return null;
    } finally {
      if (!isAuto && gen === autoRenderGenRef.current) {
        setTimeout(() => {
          setIsProcessing(false);
          setProcessProgress(0);
          setProcessLabel('');
        }, 250);
      }
    }
  };

  const handleRenderFullPodcast = () =>
    runPodcastPipeline({ mode: 'manual', allowQuranFetch: true });

  // Schedule instant non-blocking auto-apply when Réglages, Ambiances or Son de fond (non-Coran) change
  const scheduleAutoApply = (delayMs = 55) => {
    if (!sourceChannels || isProcessingRef.current) return;
    if (autoRenderTimerRef.current !== null) {
      window.clearTimeout(autoRenderTimerRef.current);
    }
    autoRenderTimerRef.current = window.setTimeout(() => {
      autoRenderTimerRef.current = null;
      void runPodcastPipeline({ mode: 'auto', allowQuranFetch: false });
    }, delayMs);
  };

  // Auto-apply for Tab 2: Réglages (params + Voice Director + timeline overrides)
  useEffect(() => {
    if (!didMountAutoRef.current) return;
    if (skipNextParamsAutoRef.current) {
      skipNextParamsAutoRef.current = false;
      return;
    }
    scheduleAutoApply(60);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, voiceDirector, manualPauses, emphasisZones]);

  // Auto-apply for Tab 3: Ambiances & Tab 4: Son de fond (EXCLUDING Quran selection!)
  useEffect(() => {
    if (!didMountAutoRef.current) {
      didMountAutoRef.current = true;
      prevBgSourceTypeRef.current = bgSettings.sourceType;
      return;
    }
    const switchedToQuran =
      bgSettings.sourceType === 'quran' && prevBgSourceTypeRef.current !== 'quran';
    prevBgSourceTypeRef.current = bgSettings.sourceType;
    if (switchedToQuran) return;
    scheduleAutoApply(45);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    ambianceChain,
    ambianceBypassed,
    stackedLayers,
    customBgChannels,
    bgSettings.sourceType,
    bgSettings.ambientId,
    bgSettings.volumePct,
    bgSettings.autoDuckingEnabled,
    bgSettings.duckingDepthDb,
    bgSettings.fadeInSec,
    bgSettings.fadeOutSec,
    bgSettings.loopBg,
  ]);

  useEffect(() => {
    return () => {
      if (autoRenderTimerRef.current !== null) {
        window.clearTimeout(autoRenderTimerRef.current);
      }
    };
  }, []);

  // Export & Download mastered high-resolution audio
  const handleRunExport = async () => {
    if (!sourceChannels) return;
    setIsExporting(true);
    setErrorMsg(null);
    setExportStatus('Traitement complet haute fidélité…');
    try {
      const rendered = await handleRenderFullPodcast();
      if (!rendered) {
        setIsExporting(false);
        setExportStatus('');
        return;
      }
      setExportStatus(
        exportFormat === 'wav32f_48k'
          ? 'Encodage WAV Master 32-bit float / 48 kHz…'
          : exportFormat === 'wav24_48k'
            ? 'Encodage WAV Studio 24-bit / 48 kHz…'
            : exportFormat === 'wav16_44k'
              ? 'Encodage WAV HD 16-bit / 44,1 kHz…'
              : exportFormat === 'flac_lossless'
                ? 'Encodage FLAC sans perte (48 kHz)…'
                : 'Encodage audio compressé HD (320 kbps)…'
      );
      const { blob, ext } = await exportPodcastAudio(
        rendered.channels,
        rendered.sampleRate,
        exportFormat
      );
      if (exportedUrl) URL.revokeObjectURL(exportedUrl);
      const url = URL.createObjectURL(blob);
      const safePreset = selectedPreset.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '')
        .slice(0, 28);
      const baseName = (sourceName || 'podcast').replace(/\.[^.]+$/, '').slice(0, 26);
      const filename = `${baseName}_${safePreset}.${ext}`;

      setExportedUrl(url);
      setExportedFilename(filename);
      setExportedSizeLabel(`${(blob.size / (1024 * 1024)).toFixed(2)} Mo`);
      setExportStatus('Fichier prêt ! Téléchargement lancé.');

      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Échec de l’export audio.');
      setExportStatus('');
    } finally {
      setIsExporting(false);
    }
  };

  if (!isOpen) return null;

  const activeBgLabel =
    bgSettings.sourceType === 'quran'
      ? `Coran · ${currentSurahInfo.name}`
      : bgSettings.sourceType === 'custom'
        ? bgSettings.customBgName || 'Fond importé'
        : AMBIENT_SOUND_PRESETS.find((a) => a.id === bgSettings.ambientId)?.label;

  return (
    <AnimatePresence>
      <motion.div
        ref={modalRootRef}
        key="podcast-studio-root"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.24 }}
        style={
          {
            '--cp': '0',
            '--manual-p': '0',
            '--stage-h': '210px',
            '--extra-h': '0px',
            '--main-pt': '330px',
          } as React.CSSProperties
        }
        className="no-theme-transition fixed inset-0 z-[70] bg-gradient-to-b from-[#FFFFFF] via-[#F9FAFC] to-[#F3F5F8] text-neutral-900 flex flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Studio Podcast — Transformation de voix et mixage"
      >
        {/* Subtle luminous white & pearl ambient light effects (pure CSS radial-gradient = zero blur cost) */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden"
          style={{
            background:
              'radial-gradient(600px circle at 10% 0%, rgba(255,255,255,0.95), transparent 65%), radial-gradient(520px circle at 92% 14%, rgba(237,233,254,0.48), transparent 62%), radial-gradient(560px circle at 45% 96%, rgba(236,253,245,0.68), transparent 64%)',
          }}
        />

        {/* Hidden File Inputs */}
        <input
          ref={voiceFileInputRef}
          type="file"
          accept="audio/*"
          className="hidden"
          onChange={handleVoiceFileUpload}
        />
        <input
          ref={bgFileInputRef}
          type="file"
          accept="audio/*"
          className="hidden"
          onChange={handleBgFileUpload}
        />

        {/* ==================== ADAPTIVE WORKSPACE (Top chrome overlays scroll cleanly) ==================== */}
        <div className="relative z-10 flex-1 min-h-0 overflow-hidden">
          {/* GPU-fixed header bar (constant h-14 = ZERO reflow, ZERO backdrop resize) */}
          <header
            onWheel={(e) => {
              const scroller = mainScrollRef.current;
              if (!scroller || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
              scroller.scrollTop += e.deltaY;
            }}
            className="absolute top-0 left-0 right-0 z-30 h-14 px-3 sm:px-8 flex items-center justify-between gap-2 sm:gap-3 bg-white/90 backdrop-blur-md"
            style={{
              transform: 'translateZ(0)',
              boxShadow: '0 8px 28px rgba(15, 23, 42, calc(var(--cp, 0) * 0.06))',
            }}
          >
            {/* Left: Close + Title (pure opacity + translate3d fade) */}
            <div className="flex items-center gap-2.5 min-w-0 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white hover:bg-neutral-50 shadow-[0_2px_10px_rgba(15,23,42,0.06)] flex items-center justify-center text-neutral-700 hover:text-neutral-950 cursor-pointer shrink-0 transition-transform duration-150 active:scale-95"
                aria-label="Fermer le studio Podcast"
              >
                <X className="w-4 h-4" />
              </button>
              <div
                className="min-w-0 overflow-hidden will-change-transform"
                aria-hidden={isCompactHeader}
                style={{
                  opacity: 'clamp(0, calc(1 - var(--cp, 0) * 1.9), 1)',
                  transform: 'translate3d(calc(var(--cp, 0) * -12px), 0, 0)',
                  pointerEvents: isCompactHeader ? 'none' : 'auto',
                }}
              >
                <h2 className="text-base sm:text-lg font-bold tracking-tight text-neutral-900 leading-tight whitespace-nowrap">
                  Podcast
                </h2>
                <p className="text-[11px] text-neutral-400 whitespace-nowrap">
                  Voix studio & mixage doux
                </p>
              </div>
            </div>

            {/* Center: Compact Morphed Audio Bar & Icon Dock (pure GPU translate3d + scale + opacity) */}
            <div
              aria-hidden={!isCompactHeader}
              className="absolute left-12 right-[116px] sm:left-16 sm:right-32 flex items-center justify-center pointer-events-none will-change-transform"
              style={{
                opacity: 'clamp(0, calc((var(--cp, 0) - 0.16) * 1.38), 1)',
                transform:
                  'translate3d(0, calc((1 - var(--cp, 0)) * 12px), 0) scale(calc(0.95 + var(--cp, 0) * 0.05))',
              }}
            >
                <div
                  className={`flex items-center gap-1.5 sm:gap-2 h-9 px-2 sm:px-2.5 rounded-full bg-white/95 shadow-[0_6px_22px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,1)] border border-neutral-900/[0.06] max-w-md w-full justify-center ${
                    isCompactHeader ? 'pointer-events-auto' : 'pointer-events-none'
                  }`}
                >
                  {!sourceChannels ? (
                    <>
                      <span className="hidden sm:inline-flex items-center gap-0.5 px-1.5 text-neutral-400">
                        <span className="w-[2px] h-2.5 rounded-full bg-neutral-300" />
                        <span className="w-[2px] h-4 rounded-full bg-neutral-500" />
                        <span className="w-[2px] h-3 rounded-full bg-neutral-400" />
                        <span className="w-[2px] h-2 rounded-full bg-neutral-300" />
                      </span>
                      <button
                        type="button"
                        disabled={isDecoding || isRecording}
                        onClick={() => voiceFileInputRef.current?.click()}
                        className="w-7 h-7 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white flex items-center justify-center cursor-pointer transition disabled:opacity-40"
                        title="Importer un audio"
                        aria-label="Importer un audio"
                      >
                        {isDecoding ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={isDecoding}
                        onClick={isRecording ? stopRecording : handleStartRecording}
                        className={`h-7 px-2 rounded-full flex items-center gap-1.5 text-[11px] font-medium cursor-pointer transition ${
                          isRecording
                            ? 'bg-red-500 text-white animate-pulse'
                            : 'bg-neutral-900/[0.05] hover:bg-neutral-900/[0.1] text-neutral-700'
                        }`}
                        title={isRecording ? 'Arrêter l’enregistrement' : 'Enregistrer'}
                        aria-label={isRecording ? 'Arrêter l’enregistrement' : 'Enregistrer'}
                      >
                        {isRecording ? (
                          <>
                            <Square className="w-3 h-3 fill-current" />
                            <span className="font-mono">{formatAudioTime(recordSec)}</span>
                          </>
                        ) : (
                          <Mic className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <div className="hidden xs:flex sm:flex flex-1 h-1 rounded-full bg-neutral-900/[0.07] max-w-[120px] mx-1" />
                      <Headphones className="w-3.5 h-3.5 text-neutral-400 shrink-0 mr-0.5" />
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          const next = Math.max(0, currentTime - 5);
                          setCurrentTime(next);
                          if (isPlaying) {
                            if (listenMode === 'processed' && processedChannels) {
                              playChannels(processedChannels, processedSampleRate, next);
                            } else if (sourceChannels) {
                              playChannels(sourceChannels, sourceSampleRate, next);
                            }
                          }
                        }}
                        className="hidden sm:flex w-6 h-6 rounded-full hover:bg-neutral-900/[0.06] items-center justify-center text-neutral-500 hover:text-neutral-900 cursor-pointer shrink-0 transition"
                        title="Reculer de 5 secondes"
                        aria-label="Reculer de 5 secondes"
                      >
                        <SkipBack className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={handleTogglePlay}
                        className="w-7 h-7 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white flex items-center justify-center shrink-0 cursor-pointer transition active:scale-95"
                        title={isPlaying ? 'Pause' : 'Lecture'}
                        aria-label={isPlaying ? 'Pause' : 'Lecture'}
                      >
                        {isPlaying ? (
                          <Pause className="w-3 h-3 fill-current" />
                        ) : (
                          <Play className="w-3 h-3 fill-current ml-0.5" />
                        )}
                      </button>

                      {/* Scrubbable mini audio bar */}
                      <div
                        role="slider"
                        tabIndex={isCompactHeader ? 0 : -1}
                        aria-label="Progression audio"
                        aria-valuemin={0}
                        aria-valuemax={Math.round(activeDuration || 0)}
                        aria-valuenow={Math.round(currentTime || 0)}
                        onClick={(e) => {
                          if (!activeDuration) return;
                          const rect = e.currentTarget.getBoundingClientRect();
                          const ratio = Math.max(
                            0,
                            Math.min(1, (e.clientX - rect.left) / rect.width)
                          );
                          const seekTo = ratio * activeDuration;
                          setCurrentTime(seekTo);
                          if (isPlaying) {
                            if (listenMode === 'processed' && processedChannels) {
                              playChannels(processedChannels, processedSampleRate, seekTo);
                            } else if (sourceChannels) {
                              playChannels(sourceChannels, sourceSampleRate, seekTo);
                            }
                          }
                        }}
                        className="relative flex-1 min-w-[60px] h-5 flex items-center cursor-pointer group"
                      >
                        <div className="w-full h-1.5 rounded-full bg-neutral-900/[0.09] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-[width] duration-75 ${
                              listenMode === 'processed' && processedChannels
                                ? 'bg-neutral-900'
                                : 'bg-neutral-400'
                            }`}
                            style={{
                              width: `${
                                activeDuration > 0
                                  ? Math.min(100, (currentTime / activeDuration) * 100)
                                  : 0
                              }%`,
                            }}
                          />
                        </div>
                      </div>

                      <span className="hidden md:inline text-[10px] font-mono text-neutral-400 shrink-0 tabular-nums">
                        {formatAudioTime(currentTime)}
                      </span>

                      {processedChannels && (
                        <button
                          type="button"
                          onClick={() =>
                            handleSwitchListenMode(
                              listenMode === 'processed' ? 'original' : 'processed'
                            )
                          }
                          className="h-6 px-2 rounded-full bg-neutral-900/[0.05] hover:bg-neutral-900/[0.1] text-[10px] font-semibold text-neutral-700 shrink-0 cursor-pointer transition"
                          title={
                            listenMode === 'processed'
                              ? 'Écouter l’original'
                              : 'Écouter l’audio transformé'
                          }
                        >
                          {listenMode === 'processed' ? 'FX' : 'OR'}
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => void handleRenderFullPodcast()}
                        className="w-6 h-6 rounded-full hover:bg-neutral-900/[0.07] flex items-center justify-center text-neutral-700 shrink-0 cursor-pointer transition disabled:opacity-40"
                        title="Appliquer la transformation"
                        aria-label="Appliquer la transformation"
                      >
                        {isProcessing ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Wand2 className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => voiceFileInputRef.current?.click()}
                        className="hidden sm:flex w-6 h-6 rounded-full hover:bg-neutral-900/[0.07] items-center justify-center text-neutral-500 hover:text-neutral-900 shrink-0 cursor-pointer transition"
                        title="Changer d’audio"
                        aria-label="Changer d’audio"
                      >
                        <Upload className="w-3 h-3" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Right: Expand handle (when compact) + Détails + Exporter (labels collapse smoothly) */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setManualCollapseState(false)}
                  aria-label="Réafficher le panneau supérieur"
                  title="Réafficher le panneau supérieur"
                  className={`w-8 h-8 rounded-full hover:bg-neutral-900/[0.06] flex items-center justify-center text-neutral-500 hover:text-neutral-900 transition cursor-pointer ${
                    isCompactHeader ? 'pointer-events-auto' : 'pointer-events-none'
                  }`}
                  style={{
                    opacity: 'clamp(0, calc((var(--cp, 0) - 0.3) * 1.5), 1)',
                    transform: 'scale(calc(0.8 + var(--cp, 0) * 0.2))',
                  }}
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowPromptPanel((v) => !v)}
                  className={`inline-flex items-center justify-center gap-1.5 h-8 sm:h-9 rounded-full text-xs font-medium cursor-pointer px-2.5 transition-colors duration-150 ${
                    showPromptPanel
                      ? 'bg-neutral-900/[0.08] text-neutral-900'
                      : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-900/[0.04]'
                  }`}
                  title="Voir le prompt et les détails de l'effet"
                >
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  {!isCompactHeader && (
                    <span
                      className="hidden sm:inline whitespace-nowrap"
                      style={{
                        opacity: 'clamp(0, calc(1 - var(--cp, 0) * 2.1), 1)',
                      }}
                    >
                      Détails
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  disabled={!sourceChannels || isProcessing}
                  onClick={() => setIsExportOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3.5 rounded-full bg-neutral-900 hover:bg-neutral-800 disabled:opacity-30 disabled:cursor-not-allowed text-white text-xs font-semibold shadow-[0_6px_18px_rgba(15,23,42,0.14)] cursor-pointer transition-transform duration-150 active:scale-[0.98]"
                  title="Exporter"
                  aria-label="Exporter"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  {!isCompactHeader && (
                    <span
                      className="hidden sm:inline whitespace-nowrap"
                      style={{
                        opacity: 'clamp(0, calc(1 - var(--cp, 0) * 2.1), 1)',
                      }}
                    >
                      Exporter
                    </span>
                  )}
                </button>
              </div>
            </header>

            {/* Optional Prompt & Error panels (fixed below 56px header, tracked by ResizeObserver) */}
            <div ref={extraChromeRef} className="absolute top-14 left-0 right-0 z-25 shrink-0">
              <AnimatePresence>
                {showPromptPanel && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden bg-white/95 backdrop-blur-md border-b border-neutral-900/[0.06]"
                  >
                    <div className="px-4 sm:px-8 py-4 max-w-4xl mx-auto space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-neutral-900">
                          {selectedPreset.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowPromptPanel(false)}
                          className="text-neutral-400 hover:text-neutral-900 cursor-pointer font-medium"
                        >
                          Fermer
                        </button>
                      </div>
                      <p className="text-neutral-600 leading-relaxed">{selectedPreset.prompt}</p>
                      <p className="text-[11px] text-neutral-400 leading-relaxed">
                        Vos mots, votre langue et votre identité restent intacts : le traitement ajuste la hauteur, les résonances (Poitrine, Bouche, Présence), les pauses naturelles, le dé-esseur et la normalisation en haute précision DSP.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {errorMsg && (
                <div className="mx-auto mt-2 mb-1 px-4 py-2.5 rounded-2xl bg-red-50/95 text-red-700 text-xs flex items-center justify-between gap-2 max-w-4xl w-[calc(100%-2rem)] shadow-sm">
                  <div className="flex items-center gap-2 min-w-0">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span className="truncate">{errorMsg}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setErrorMsg(null)}
                    className="text-red-500 hover:text-red-800 cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* ==================== PURE GPU SLIDING STAGE + GRIP + TABS (Zero height/padding reflow!) ==================== */}
            <div
              onWheel={(e) => {
                const scroller = mainScrollRef.current;
                if (!scroller || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
                scroller.scrollTop += e.deltaY;
              }}
              className="absolute left-0 right-0 bottom-0 z-20 overflow-hidden pointer-events-none"
              style={{
                top: 'calc(56px + var(--extra-h, 0px))',
              }}
            >
              <div
                className="relative flex flex-col will-change-transform bg-white/88 backdrop-blur-md"
                style={{
                  transform: 'translate3d(0, calc(var(--cp, 0) * -1 * var(--stage-h, 210px)), 0)',
                  boxShadow: '0 8px 28px rgba(15, 23, 42, calc(var(--cp, 0) * 0.06))',
                }}
              >
                <section
                  aria-hidden={isCompactHeader}
                  className={`relative shrink-0 will-change-transform ${
                    isCompactHeader ? 'pointer-events-none' : 'pointer-events-auto'
                  }`}
                  style={{
                    opacity: 'clamp(0, calc(1 - var(--cp, 0) * 1.45), 1)',
                  }}
                >
                  {/* Left periphery hover/click trigger (collapses stage smoothly without scrolling) */}
                  <button
                    type="button"
                    aria-label="Replier la zone supérieure"
                    title="Survoler ou cliquer pour replier"
                    onMouseEnter={() => handlePeripheryEnter('left')}
                    onMouseLeave={handlePeripheryLeave}
                    onClick={handlePeripheryClick}
                    className="hidden sm:flex absolute inset-y-2 left-0 w-14 lg:w-28 z-20 items-center justify-start pl-3 cursor-pointer group focus:outline-none"
                  >
                    <span
                      className={`flex flex-col items-center justify-center gap-1 py-3 px-1.5 rounded-full bg-white shadow-[0_6px_20px_rgba(15,23,42,0.08)] border border-neutral-900/[0.06] text-neutral-400 transition-all duration-200 ${
                        peripheryHoverSide === 'left'
                          ? 'opacity-100 translate-x-0 scale-100 text-neutral-800'
                          : 'opacity-0 -translate-x-1 scale-95 group-hover:opacity-90'
                      }`}
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                      <span className="w-0.5 h-6 rounded-full bg-current opacity-40" />
                    </span>
                  </button>

                  {/* Right periphery hover/click trigger (collapses stage smoothly without scrolling) */}
                  <button
                    type="button"
                    aria-label="Replier la zone supérieure"
                    title="Survoler ou cliquer pour replier"
                    onMouseEnter={() => handlePeripheryEnter('right')}
                    onMouseLeave={handlePeripheryLeave}
                    onClick={handlePeripheryClick}
                    className="hidden sm:flex absolute inset-y-2 right-0 w-14 lg:w-28 z-20 items-center justify-end pr-3 cursor-pointer group focus:outline-none"
                  >
                    <span
                      className={`flex flex-col items-center justify-center gap-1 py-3 px-1.5 rounded-full bg-white shadow-[0_6px_20px_rgba(15,23,42,0.08)] border border-neutral-900/[0.06] text-neutral-400 transition-all duration-200 ${
                        peripheryHoverSide === 'right'
                          ? 'opacity-100 translate-x-0 scale-100 text-neutral-800'
                          : 'opacity-0 translate-x-1 scale-95 group-hover:opacity-90'
                      }`}
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                      <span className="w-0.5 h-6 rounded-full bg-current opacity-40" />
                    </span>
                  </button>

                  <div
                    ref={stageInnerRef}
                    className="px-4 sm:px-8 pt-3 pb-4 will-change-transform"
                    style={{
                      transform: 'scale(calc(1 - var(--cp, 0) * 0.03))',
                      transformOrigin: 'top center',
                    }}
                  >
                    <div className="max-w-4xl mx-auto">
                      {!sourceChannels ? (
                        <div className="py-5 sm:py-7 flex flex-col items-center text-center gap-4">
                <div className="w-16 h-16 rounded-full bg-white shadow-[0_12px_36px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,1)] flex items-center justify-center text-neutral-800">
                  <Headphones className="w-6 h-6 stroke-[1.75]" />
                </div>
                <div className="space-y-1 max-w-sm">
                  <h3 className="text-base sm:text-lg font-semibold text-neutral-900 tracking-tight">
                    Démarrez votre podcast
                  </h3>
                  <p className="text-xs sm:text-[13px] text-neutral-400">
                    Importez un audio ou enregistrez votre voix. L’original reste intact.
                  </p>
                </div>

                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    disabled={isDecoding || isRecording}
                    onClick={() => voiceFileInputRef.current?.click()}
                    className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white text-xs sm:text-sm font-semibold shadow-[0_10px_28px_rgba(15,23,42,0.16)] cursor-pointer transition active:scale-[0.98] disabled:opacity-45"
                  >
                    {isDecoding ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    <span>{isDecoding ? 'Chargement…' : 'Importer un audio'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isDecoding}
                    onClick={isRecording ? stopRecording : handleStartRecording}
                    className={`inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full text-xs sm:text-sm font-semibold cursor-pointer transition active:scale-[0.98] ${
                      isRecording
                        ? 'bg-red-500 text-white shadow-[0_8px_24px_rgba(239,68,68,0.28)] animate-pulse'
                        : 'bg-white hover:bg-white/90 text-neutral-800 shadow-[0_6px_24px_rgba(15,23,42,0.06)]'
                    }`}
                  >
                    {isRecording ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current" />
                        <span>Arrêter · {formatAudioTime(recordSec)}</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-4 h-4 text-neutral-600" />
                        <span>Enregistrer</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Row 1: Minimal file title + subtle A/B switch */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileAudio className="w-4 h-4 text-neutral-400 shrink-0" />
                    <span className="text-xs sm:text-sm font-semibold text-neutral-900 truncate max-w-[180px] sm:max-w-[300px]">
                      {sourceName}
                    </span>
                    <span className="text-xs font-mono text-neutral-400 shrink-0">
                      {formatAudioTime(activeDuration)}
                    </span>
                    {bgSettings.sourceType !== 'none' && bgSettings.volumePct > 0 && activeBgLabel && (
                      <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700/80">
                        <Music className="w-3 h-3" />
                        {activeBgLabel}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="inline-flex rounded-full bg-neutral-900/[0.05] p-0.5">
                      <button
                        type="button"
                        onClick={() => handleSwitchListenMode('original')}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                          listenMode === 'original'
                            ? 'bg-white text-neutral-900 shadow-[0_2px_8px_rgba(15,23,42,0.08)]'
                            : 'text-neutral-500 hover:text-neutral-800'
                        }`}
                      >
                        Original
                      </button>
                      <button
                        type="button"
                        disabled={!processedChannels}
                        onClick={() => handleSwitchListenMode('processed')}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer disabled:opacity-35 ${
                          listenMode === 'processed' && processedChannels
                            ? 'bg-white text-neutral-900 shadow-[0_2px_8px_rgba(15,23,42,0.08)]'
                            : 'text-neutral-500 hover:text-neutral-800'
                        }`}
                      >
                        Transformé
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => voiceFileInputRef.current?.click()}
                      className="text-xs font-medium text-neutral-400 hover:text-neutral-900 px-2 py-1 cursor-pointer transition"
                      title="Importer un autre audio"
                    >
                      Changer
                    </button>
                  </div>
                </div>

                {/* Row 2: Smart Timeline Waveform (speech, pauses, breaths, emphasis zones) */}
                <SmartTimelineBar
                  peaks={activePeaks}
                  durationSec={activeDuration}
                  currentTime={currentTime}
                  isProcessedMode={listenMode === 'processed' && Boolean(processedChannels)}
                  analysis={timelineAnalysis}
                  emphasisZones={emphasisZones}
                  onSeek={(seekTo) => {
                    setCurrentTime(seekTo);
                    if (isPlaying) {
                      if (listenMode === 'processed' && processedChannels) {
                        playChannels(processedChannels, processedSampleRate, seekTo);
                      } else if (sourceChannels) {
                        playChannels(sourceChannels, sourceSampleRate, seekTo);
                      }
                    }
                  }}
                  onAddEmphasisZone={(zone) => setEmphasisZones((prev) => [...prev, zone])}
                  onRemoveEmphasisZone={(id) =>
                    setEmphasisZones((prev) => prev.filter((z) => z.id !== id))
                  }
                />

                {/* Row 3: Clean Playback & Primary Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next = Math.max(0, currentTime - 5);
                        setCurrentTime(next);
                        if (isPlaying) {
                          if (listenMode === 'processed' && processedChannels) {
                            playChannels(processedChannels, processedSampleRate, next);
                          } else if (sourceChannels) {
                            playChannels(sourceChannels, sourceSampleRate, next);
                          }
                        }
                      }}
                      className="w-9 h-9 rounded-full hover:bg-neutral-900/[0.05] flex items-center justify-center text-neutral-500 hover:text-neutral-900 cursor-pointer transition"
                      aria-label="Reculer de 5 secondes"
                    >
                      <SkipBack className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      className="w-11 h-11 rounded-full bg-white text-neutral-900 hover:scale-[1.03] flex items-center justify-center shadow-[0_8px_28px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,1)] cursor-pointer transition active:scale-95"
                      aria-label={isPlaying ? 'Pause' : 'Lecture'}
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4 fill-current" />
                      ) : (
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      )}
                    </button>
                    <span className="text-xs font-mono text-neutral-400 ml-1">
                      {formatAudioTime(currentTime)} / {formatAudioTime(activeDuration)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={handlePreviewSnippet}
                      className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-white/90 hover:bg-white shadow-[0_4px_16px_rgba(15,23,42,0.06)] text-xs font-semibold text-neutral-700 cursor-pointer transition disabled:opacity-40"
                      title="Écouter un extrait de 8 s avec l’effet choisi"
                    >
                      <Headphones className="w-3.5 h-3.5 text-neutral-500" />
                      <span>{isPreviewingSnippet ? 'Aperçu…' : 'Aperçu 8s'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() => void handleRenderFullPodcast()}
                      className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-neutral-900 hover:bg-neutral-800 disabled:opacity-45 text-white text-xs font-semibold shadow-[0_8px_22px_rgba(15,23,42,0.16)] cursor-pointer transition active:scale-[0.98]"
                    >
                      {isProcessing ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Wand2 className="w-3.5 h-3.5" />
                      )}
                      <span>{isProcessing ? `${processProgress}%` : 'Appliquer'}</span>
                    </button>
                  </div>
                </div>

                {/* Progress bar (minimal hairline) */}
                {isProcessing && (
                  <div className="space-y-1.5 pt-1">
                    <div className="h-1 w-full rounded-full bg-neutral-900/[0.08] overflow-hidden">
                      <div
                        className="h-full bg-neutral-900 transition-all duration-200 rounded-full"
                        style={{ width: `${Math.max(4, processProgress)}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-neutral-500">{processLabel}</p>
                  </div>
                )}

                {/* Subtle unboxed summary line */}
                {!isProcessing && (pauseReport || loudnessInfo) && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-neutral-400">
                    {pauseReport && pauseReport.pausesDetected > 0 && (
                      <span>
                        {pauseReport.pausesDetected} pauses détectées · {pauseReport.pausesExtended} enrichies (+{pauseReport.addedSeconds.toFixed(1)} s)
                      </span>
                    )}
                    {loudnessInfo && (
                      <span className="font-mono">
                        RMS {loudnessInfo.rmsDb} dB · Crête {loudnessInfo.peakDb} dB
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}
                </div>
              </div>
            </section>

            {/* Interactive hairline grip: drag up/down or click to collapse/expand smoothly */}
            <div
              role="separator"
              aria-orientation="horizontal"
              aria-label={
                manualCollapsed || isCompactHeader
                  ? 'Déplier le panneau supérieur'
                  : 'Replier le panneau supérieur'
              }
              title={
                manualCollapsed || isCompactHeader
                  ? 'Cliquer ou glisser vers le bas pour déplier'
                  : 'Cliquer ou glisser vers le haut pour replier'
              }
              onPointerDown={handleGripPointerDown}
              onPointerMove={handleGripPointerMove}
              onPointerUp={handleGripPointerUp}
              onPointerCancel={handleGripPointerUp}
              className="pointer-events-auto group relative h-3 flex items-center justify-center cursor-ns-resize select-none touch-none"
            >
              <span className="w-10 h-1 rounded-full bg-neutral-900/[0.1] group-hover:bg-neutral-900/25 group-hover:w-16 transition-all duration-200" />
            </div>

            {/* ==================== MINIMAL TABS (Glides right up below compact header on GPU) ==================== */}
            <nav
              ref={navRef}
              className="pointer-events-auto relative shrink-0 px-4 sm:px-8 border-b border-neutral-900/[0.06]"
            >
              <div className="max-w-4xl mx-auto flex items-center gap-5 sm:gap-6 overflow-x-auto no-scrollbar">
                {[
                  { id: 'voices' as const, label: 'Voix', icon: Sparkles },
                  { id: 'controls' as const, label: 'Réglages', icon: Sliders },
                  { id: 'ambiance' as const, label: 'Ambiances', icon: Waves },
                  { id: 'background' as const, label: 'Son de fond', icon: Music },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative inline-flex items-center gap-1.5 py-2.5 sm:py-3 text-xs sm:text-[13px] font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                        active ? 'text-neutral-900' : 'text-neutral-400 hover:text-neutral-700'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                      {active && (
                        <motion.span
                          layoutId="podcast-active-tab-line"
                          className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-neutral-900"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </nav>
            </div>
          </div>

          {/* ==================== MAIN WORKSPACE BODY (Pure GPU translate3d on manual collapse, zero reflow) ==================== */}
          <main
            ref={mainScrollRef}
            onScroll={handleMainScroll}
            className="relative z-10 h-full overflow-y-auto px-4 sm:px-8 pb-16 overscroll-contain"
            style={{
              paddingTop: 'var(--main-pt, 330px)',
            }}
          >
            <div
              className="max-w-4xl mx-auto will-change-transform"
              style={{
                transform:
                  'translate3d(0, calc(var(--manual-p, 0) * -1 * var(--stage-h, 210px)), 0)',
              }}
            >
            {/* TAB 1: VOICE PRESETS (Simpler, NO card borders!) */}
            {activeTab === 'voices' && (
              <div className="space-y-5">
                {/* Active selection summary (single clean open line) */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-neutral-900/[0.06]">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm sm:text-base font-semibold text-neutral-900">
                        {selectedPreset.name}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-500 mt-0.5 line-clamp-1">
                      {selectedPreset.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowPromptPanel((v) => !v)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-neutral-900 cursor-pointer transition"
                    >
                      {showPromptPanel ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                      <span>Prompt</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('controls')}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-900 hover:opacity-70 cursor-pointer transition"
                    >
                      <Sliders className="w-3.5 h-3.5" />
                      <span>Ajuster</span>
                    </button>
                  </div>
                </div>

                {/* Borderless soft search */}
                <div className="relative">
                  <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={voiceQuery}
                    onChange={(e) => setVoiceQuery(e.target.value)}
                    placeholder="Rechercher une voix (ex: Islamic Narrator, SM7B, Mosquée, Radio…)"
                    className="w-full h-11 pl-11 pr-4 rounded-full bg-white/80 backdrop-blur-md shadow-[0_4px_20px_rgba(15,23,42,0.04)] focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 text-xs sm:text-[13px] text-neutral-900 placeholder:text-neutral-400 transition"
                  />
                </div>

                {/* Clean frameless category chips */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                  {PODCAST_VOICE_CATEGORIES.map((cat) => {
                    const active = voiceCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setVoiceCategory(cat.id)}
                        className={`px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-medium whitespace-nowrap transition cursor-pointer shrink-0 ${
                          active
                            ? 'bg-neutral-900 text-white shadow-[0_4px_14px_rgba(15,23,42,0.14)]'
                            : 'text-neutral-500 hover:text-neutral-900 hover:bg-white/70'
                        }`}
                      >
                        {cat.shortLabel}
                      </button>
                    );
                  })}
                </div>

                {/* Open, unboxed preset grid — white frosted glow on selection, NO border framing */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 pb-10">
                  {filteredPresets.map((preset) => {
                    const isSelected = preset.id === selectedPresetId;
                    const sourceBadge =
                      preset.source === 'library_150' || preset.source === 'library_300'
                        ? null
                        : preset.source === 'video_studio'
                          ? 'Vidéo'
                          : 'Bonus';
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectPreset(preset)}
                        className={`text-left px-4 py-3 rounded-2xl transition cursor-pointer flex items-center justify-between gap-3 ${
                          isSelected
                            ? 'bg-white shadow-[0_10px_30px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,1)]'
                            : 'bg-transparent hover:bg-white/70'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`text-xs sm:text-[13px] truncate ${
                                isSelected
                                  ? 'font-bold text-neutral-950'
                                  : 'font-medium text-neutral-800'
                              }`}
                            >
                              {preset.name}
                            </span>
                            {sourceBadge && !isSelected && (
                              <span className="text-[10px] font-medium shrink-0 text-neutral-400">
                                · {sourceBadge}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-neutral-400 line-clamp-1 mt-0.5">
                            {preset.description}
                          </p>
                        </div>
                        {isSelected && (
                          <span className="w-6 h-6 rounded-full bg-neutral-900 text-white flex items-center justify-center shrink-0 shadow-sm">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 2: PRO CONTROLS (Open, frameless, generous breathing room) */}
            {activeTab === 'controls' && (
              <div className="max-w-2xl mx-auto space-y-8 pb-12">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-neutral-900/[0.06]">
                  <div>
                    <h3 className="text-sm sm:text-base font-semibold text-neutral-900">
                      {selectedPreset.name}
                    </h3>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      Réglages indépendants et non destructifs
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setParams(getDefaultParamsForPreset(selectedPreset))}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-900 px-3 py-1.5 rounded-full hover:bg-white/80 cursor-pointer transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Réinitialiser</span>
                  </button>
                </div>

                {/* Intensité & Hauteur */}
                <div className="space-y-6">
                  <SliderRow
                    label="Intensité de l’effet"
                    value={params.intensityPct}
                    min={0}
                    max={100}
                    step={1}
                    suffix="%"
                    hint="Modérée pour garder le naturel de votre voix"
                    onChange={(v) => setParams((p) => ({ ...p, intensityPct: v }))}
                  />
                  <SliderRow
                    label="Hauteur de la voix"
                    value={params.pitchOffsetSemitones}
                    min={-6}
                    max={6}
                    step={0.1}
                    suffix=" st"
                    hint="Indépendante de la vitesse de parole"
                    onChange={(v) => setParams((p) => ({ ...p, pitchOffsetSemitones: v }))}
                  />
                </div>

                {/* Résonances séparées */}
                <div className="pt-6 border-t border-neutral-900/[0.06] space-y-6">
                  <h4 className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
                    Résonance vocale
                  </h4>
                  <SliderRow
                    label="Poitrine (graves)"
                    value={params.chestDbOffset}
                    min={-6}
                    max={6}
                    step={0.5}
                    suffix=" dB"
                    onChange={(v) => setParams((p) => ({ ...p, chestDbOffset: v }))}
                  />
                  <SliderRow
                    label="Bouche (chaleur)"
                    value={params.mouthDbOffset}
                    min={-6}
                    max={6}
                    step={0.5}
                    suffix=" dB"
                    onChange={(v) => setParams((p) => ({ ...p, mouthDbOffset: v }))}
                  />
                  <SliderRow
                    label="Présence (clarté)"
                    value={params.presenceDbOffset}
                    min={-6}
                    max={6}
                    step={0.5}
                    suffix=" dB"
                    onChange={(v) => setParams((p) => ({ ...p, presenceDbOffset: v }))}
                  />
                </div>

                {/* Rythme & Pauses intelligentes */}
                <div className="pt-6 border-t border-neutral-900/[0.06] space-y-6">
                  <h4 className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
                    Rythme & Pauses
                  </h4>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs sm:text-[13px] font-medium text-neutral-900">
                        Pauses intelligentes
                      </p>
                      <p className="text-[11px] text-neutral-400 mt-0.5">
                        Respire aux fins de phrases ({selectedPreset.pauseMinSec}–{selectedPreset.pauseMaxSec} s) sans couper de mot.
                      </p>
                    </div>
                    <ToggleSwitch
                      checked={params.smartPausesEnabled}
                      onChange={(v) => setParams((p) => ({ ...p, smartPausesEnabled: v }))}
                    />
                  </div>
                  {params.smartPausesEnabled && (
                    <SliderRow
                      label="Souplesse des pauses"
                      value={params.pauseStrengthPct}
                      min={10}
                      max={100}
                      step={5}
                      suffix="%"
                      onChange={(v) => setParams((p) => ({ ...p, pauseStrengthPct: v }))}
                    />
                  )}

                  <div className="flex items-center justify-between gap-4 pt-2">
                    <div>
                      <p className="text-xs sm:text-[13px] font-medium text-neutral-900">
                        Rythme recommandé ({selectedPreset.recommendedTempo}×)
                      </p>
                      <p className="text-[11px] text-neutral-400 mt-0.5">
                        Sans modifier la hauteur de votre voix
                      </p>
                    </div>
                    <ToggleSwitch
                      checked={params.usePresetTempo}
                      onChange={(v) => setParams((p) => ({ ...p, usePresetTempo: v }))}
                    />
                  </div>
                  {!params.usePresetTempo && (
                    <SliderRow
                      label="Rythme personnalisé"
                      value={params.tempoRate}
                      min={0.8}
                      max={1.25}
                      step={0.01}
                      suffix="×"
                      onChange={(v) => setParams((p) => ({ ...p, tempoRate: v }))}
                    />
                  )}
                </div>

                {/* Espace & Dynamique */}
                <div className="pt-6 border-t border-neutral-900/[0.06] space-y-6">
                  <h4 className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
                    Espace & Clarté
                  </h4>
                  <SliderRow
                    label="Réverbération"
                    value={params.reverbPct}
                    min={0}
                    max={100}
                    step={1}
                    suffix="%"
                    onChange={(v) => setParams((p) => ({ ...p, reverbPct: v }))}
                  />
                  <SliderRow
                    label="Écho court"
                    value={params.echoPct}
                    min={0}
                    max={100}
                    step={1}
                    suffix="%"
                    onChange={(v) => setParams((p) => ({ ...p, echoPct: v }))}
                  />
                  <SliderRow
                    label="Réduction de bruit"
                    value={params.noiseReductionPct}
                    min={0}
                    max={100}
                    step={1}
                    suffix="%"
                    onChange={(v) => setParams((p) => ({ ...p, noiseReductionPct: v }))}
                  />
                  <SliderRow
                    label="Volume de la voix"
                    value={params.voiceVolumePct}
                    min={40}
                    max={150}
                    step={1}
                    suffix="%"
                    onChange={(v) => setParams((p) => ({ ...p, voiceVolumePct: v }))}
                  />
                  <div className="flex items-center justify-between gap-4 pt-2">
                    <div>
                      <p className="text-xs sm:text-[13px] font-medium text-neutral-900">
                        Normalisation Podcast (-16 LUFS)
                      </p>
                      <p className="text-[11px] text-neutral-400 mt-0.5">
                        Volume homogène sans saturation ni écrêtage
                      </p>
                    </div>
                    <ToggleSwitch
                      checked={params.normalizeLoudness}
                      onChange={(v) => setParams((p) => ({ ...p, normalizeLoudness: v }))}
                    />
                  </div>
                </div>

                {/* Integrated Voice Director Controls */}
                <VoiceDirectorControls
                  settings={voiceDirector}
                  onChange={setVoiceDirector}
                  timelineAnalysis={timelineAnalysis}
                  manualPauses={manualPauses}
                  onChangeManualPauses={setManualPauses}
                />
              </div>
            )}

            {/* TAB 3: AMBIANCE & SPATIAL AUDIO ENGINE */}
            {activeTab === 'ambiance' && (
              <AmbianceSpatialPanel
                chain={ambianceChain}
                onChangeChain={setAmbianceChain}
                bypassed={ambianceBypassed}
                onToggleBypass={setAmbianceBypassed}
                hasSourceAudio={Boolean(sourceChannels)}
                isLivePreviewing={isLiveAmbiancePreviewing}
                onToggleLivePreview={handleToggleLiveAmbiancePreview}
              />
            )}

            {/* TAB 4: BACKGROUND AUDIO & STACKABLE LAYERS */}
            {activeTab === 'background' && (
              <div className="max-w-2xl mx-auto space-y-6 pb-12">
                <p className="text-xs text-neutral-400 flex items-center gap-2">
                  <Volume2 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Le fond sonore reste pur : les effets ne s’appliquent qu’à votre voix.
                  </span>
                </p>

                {/* Minimal borderless segmented control */}
                <div className="inline-flex flex-wrap gap-1 p-1 rounded-full bg-neutral-900/[0.045]">
                  {[
                    { id: 'none' as const, label: 'Aucun', icon: X },
                    { id: 'ambient' as const, label: 'Ambiances', icon: Music },
                    { id: 'quran' as const, label: 'Coran', icon: BookOpen },
                    { id: 'custom' as const, label: 'Importer', icon: Upload },
                  ].map((opt) => {
                    const Icon = opt.icon;
                    const active = bgSettings.sourceType === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          stopAmbientPreview();
                          setBgSettings((p) => ({ ...p, sourceType: opt.id }));
                        }}
                        className={`inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-xs font-semibold transition cursor-pointer ${
                          active
                            ? 'bg-white text-neutral-900 shadow-[0_4px_14px_rgba(15,23,42,0.08)]'
                            : 'text-neutral-500 hover:text-neutral-900'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* AMBIENT PICKER (Open unboxed list) */}
                {bgSettings.sourceType === 'ambient' && (
                  <div className="space-y-4">
                    <div className="relative">
                      <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={ambientQuery}
                        onChange={(e) => setAmbientQuery(e.target.value)}
                        placeholder="Chercher (pluie, désert, mosquée, hijaz…)"
                        className="w-full h-10 pl-11 pr-4 rounded-full bg-white/80 shadow-[0_4px_18px_rgba(15,23,42,0.04)] text-xs text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10"
                      />
                    </div>
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                      {AMBIENT_SOUND_CATEGORIES.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setAmbientCategory(c.id)}
                          className={`px-3 py-1 rounded-full text-[11px] font-medium whitespace-nowrap cursor-pointer shrink-0 transition ${
                            ambientCategory === c.id
                              ? 'bg-neutral-900 text-white'
                              : 'text-neutral-500 hover:text-neutral-900 hover:bg-white/70'
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                    <div className="divide-y divide-neutral-900/[0.05] max-h-[300px] overflow-y-auto pr-1">
                      {filteredAmbients.map((amb) => {
                        const selected = bgSettings.ambientId === amb.id;
                        const previewing = previewingAmbientId === amb.id;
                        return (
                          <div
                            key={amb.id}
                            className={`py-2.5 px-2 rounded-xl flex items-center justify-between gap-3 transition ${
                              selected ? 'bg-white/90 shadow-[0_4px_16px_rgba(15,23,42,0.05)]' : 'hover:bg-white/50'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setBgSettings((p) => ({ ...p, ambientId: amb.id }))
                              }
                              className="text-left min-w-0 flex-1 cursor-pointer"
                            >
                              <p
                                className={`text-xs sm:text-[13px] truncate ${
                                  selected ? 'font-bold text-neutral-950' : 'font-medium text-neutral-800'
                                }`}
                              >
                                {amb.label}
                              </p>
                              <p className="text-[11px] text-neutral-400 truncate">{amb.tone}</p>
                            </button>
                            <button
                              type="button"
                              onClick={() => handlePreviewAmbient(amb.id)}
                              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition ${
                                previewing
                                  ? 'bg-neutral-900 text-white shadow-sm'
                                  : 'bg-white text-neutral-700 hover:bg-neutral-900/[0.06] shadow-[0_2px_10px_rgba(15,23,42,0.06)]'
                              }`}
                              aria-label={previewing ? 'Arrêter l’écoute' : 'Écouter'}
                            >
                              {previewing ? (
                                <Square className="w-3 h-3 fill-current" />
                              ) : (
                                <Play className="w-3 h-3 fill-current ml-0.5" />
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* QURAN BACKGROUND PICKER (Frameless soft white inputs) */}
                {bgSettings.sourceType === 'quran' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium text-neutral-400 mb-1.5 pl-1">
                          Sourate
                        </label>
                        <select
                          value={bgSettings.quranSurah}
                          onChange={(e) =>
                            setBgSettings((p) => ({
                              ...p,
                              quranSurah: Number(e.target.value),
                              quranStartAyah: 1,
                            }))
                          }
                          className="w-full h-11 px-3.5 rounded-2xl bg-white shadow-[0_4px_16px_rgba(15,23,42,0.04)] text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900/10"
                        >
                          {ALL_114_SURAHS.map((s) => (
                            <option key={s.number} value={s.number}>
                              {s.number}. {s.name} ({s.arabicName})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-neutral-400 mb-1.5 pl-1">
                          Verset de départ (1–{currentSurahInfo.numberOfAyahs})
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={currentSurahInfo.numberOfAyahs}
                          value={bgSettings.quranStartAyah}
                          onChange={(e) =>
                            setBgSettings((p) => ({
                              ...p,
                              quranStartAyah: Math.max(
                                1,
                                Math.min(currentSurahInfo.numberOfAyahs, Number(e.target.value) || 1)
                              ),
                            }))
                          }
                          className="w-full h-11 px-3.5 rounded-2xl bg-white shadow-[0_4px_16px_rgba(15,23,42,0.04)] text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900/10"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-neutral-400 mb-1.5 pl-1">
                          Récitateur
                        </label>
                        <select
                          value={bgSettings.quranReciterId}
                          onChange={(e) =>
                            setBgSettings((p) => ({ ...p, quranReciterId: e.target.value }))
                          }
                          className="w-full h-11 px-3.5 rounded-2xl bg-white shadow-[0_4px_16px_rgba(15,23,42,0.04)] text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900/10"
                        >
                          {RECITERS.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        disabled={!supportsFullSurahDownload(bgSettings.quranReciterId)}
                        onClick={() => {
                          triggerQuranAudioDownload(
                            bgSettings.quranSurah,
                            bgSettings.quranReciterId
                          );
                          setBgStatusText(
                            `Téléchargement de la sourate ${currentSurahInfo.name} (MP3) lancé.`
                          );
                        }}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition shadow-[0_4px_16px_rgba(15,23,42,0.06)] ${
                          supportsFullSurahDownload(bgSettings.quranReciterId)
                            ? 'bg-neutral-900 text-white hover:bg-neutral-800 cursor-pointer'
                            : 'bg-neutral-200/80 text-neutral-400 cursor-not-allowed'
                        }`}
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Télécharger la sourate (MP3)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          triggerQuranAudioDownload(
                            bgSettings.quranSurah,
                            bgSettings.quranReciterId,
                            bgSettings.quranStartAyah
                          );
                          setBgStatusText(
                            `Téléchargement du verset ${bgSettings.quranStartAyah} (MP3) lancé.`
                          );
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium bg-white/95 text-neutral-800 hover:bg-white transition shadow-[0_4px_16px_rgba(15,23,42,0.05)] cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Télécharger le verset {bgSettings.quranStartAyah} (MP3)</span>
                      </button>
                    </div>

                    <p className="text-[11px] text-neutral-400 pl-1">
                      {!supportsFullSurahDownload(bgSettings.quranReciterId)
                        ? 'Ce récitateur propose l’audio verset par verset : utilisez le bouton de téléchargement du verset.'
                        : bgStatusText ||
                          'Les versets sont enchaînés et bouclés en douceur sous votre voix lors du rendu.'}
                    </p>
                  </div>
                )}

                {/* CUSTOM IMPORTED BACKGROUND */}
                {bgSettings.sourceType === 'custom' && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 border-b border-neutral-900/[0.06]">
                    <div>
                      <p className="text-sm font-medium text-neutral-900">
                        {bgSettings.customBgName || 'Aucun fichier choisi'}
                      </p>
                      <p className="text-[11px] text-neutral-400 mt-0.5">
                        {bgStatusText || 'Nasheed, pluie ou tout audio depuis votre appareil'}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={isLoadingBg}
                      onClick={() => bgFileInputRef.current?.click()}
                      className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full bg-white hover:bg-white/80 shadow-[0_6px_20px_rgba(15,23,42,0.07)] text-neutral-900 text-xs font-semibold cursor-pointer shrink-0 transition"
                    >
                      {isLoadingBg ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4" />
                      )}
                      <span>{bgSettings.customBgName ? 'Remplacer' : 'Choisir un audio'}</span>
                    </button>
                  </div>
                )}

                {/* Frameless Mix sliders */}
                {bgSettings.sourceType !== 'none' && (
                  <div className="pt-6 border-t border-neutral-900/[0.06] space-y-6">
                    <SliderRow
                      label="Volume du fond"
                      value={bgSettings.volumePct}
                      min={0}
                      max={100}
                      step={1}
                      suffix="%"
                      hint="Idéalement entre 12 % et 25 % pour garder une voix claire"
                      onChange={(v) => setBgSettings((p) => ({ ...p, volumePct: v }))}
                    />
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs sm:text-[13px] font-medium text-neutral-900">
                          Auto-Ducking intelligent
                        </p>
                        <p className="text-[11px] text-neutral-400 mt-0.5">
                          Baisse le fond quand vous parlez et le remonte dans les pauses
                        </p>
                      </div>
                      <ToggleSwitch
                        checked={bgSettings.autoDuckingEnabled}
                        onChange={(v) =>
                          setBgSettings((p) => ({ ...p, autoDuckingEnabled: v }))
                        }
                      />
                    </div>
                    {bgSettings.autoDuckingEnabled && (
                      <SliderRow
                        label="Atténuation pendant la parole"
                        value={bgSettings.duckingDepthDb}
                        min={4}
                        max={16}
                        step={1}
                        suffix=" dB"
                        onChange={(v) => setBgSettings((p) => ({ ...p, duckingDepthDb: v }))}
                      />
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <SliderRow
                        label="Fondu d’entrée"
                        value={bgSettings.fadeInSec}
                        min={0}
                        max={6}
                        step={0.5}
                        suffix=" s"
                        onChange={(v) => setBgSettings((p) => ({ ...p, fadeInSec: v }))}
                      />
                      <SliderRow
                        label="Fondu de sortie"
                        value={bgSettings.fadeOutSec}
                        min={0}
                        max={8}
                        step={0.5}
                        suffix=" s"
                        onChange={(v) => setBgSettings((p) => ({ ...p, fadeOutSec: v }))}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-4 pt-2">
                      <p className="text-xs sm:text-[13px] font-medium text-neutral-900">
                        Boucler si plus court que la voix
                      </p>
                      <ToggleSwitch
                        checked={bgSettings.loopBg}
                        onChange={(v) => setBgSettings((p) => ({ ...p, loopBg: v }))}
                      />
                    </div>
                  </div>
                )}

                {/* Stackable Atmospheric Layers */}
                <SfxAndLayersPanel
                  stackedLayers={stackedLayers}
                  onChangeStackedLayers={setStackedLayers}
                />
              </div>
            )}
          </div>
        </main>
        </div>

        {/* ==================== EXPORT MODAL (White frosted sheet, no heavy borders) ==================== */}
        <AnimatePresence>
          {isExportOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[80] bg-neutral-950/25 backdrop-blur-md flex items-center justify-center p-4"
              onClick={() => !isExporting && setIsExportOpen(false)}
            >
              <motion.div
                initial={{ scale: 0.96, y: 12 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.96, y: 12 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-3xl bg-white/97 backdrop-blur-md p-6 space-y-5 shadow-[0_32px_90px_rgba(15,23,42,0.18)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-neutral-900">
                      Exporter le podcast
                    </h3>
                    <p className="text-xs text-neutral-400 mt-0.5">{selectedPreset.name}</p>
                  </div>
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() => setIsExportOpen(false)}
                    className="w-8 h-8 rounded-full bg-neutral-900/[0.04] hover:bg-neutral-900/[0.08] flex items-center justify-center text-neutral-600 cursor-pointer transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="divide-y divide-neutral-900/[0.06]">
                  {[
                    {
                      id: 'wav32f_48k' as const,
                      title: 'WAV Master · 32-bit float / 48 kHz',
                      desc: 'Plage dynamique maximale pour post-production',
                    },
                    {
                      id: 'wav24_48k' as const,
                      title: 'WAV Studio · 24-bit / 48 kHz',
                      desc: 'Qualité mastering sans perte',
                    },
                    {
                      id: 'wav16_44k' as const,
                      title: 'WAV HD · 16-bit / 44,1 kHz',
                      desc: 'Compatible partout, plus léger',
                    },
                    {
                      id: 'flac_lossless' as const,
                      title: 'FLAC · Sans perte (48 kHz)',
                      desc: 'Archive fidèle 16-bit PCM vérifiée CRC',
                    },
                    {
                      id: 'opus_320k' as const,
                      title: 'Audio HD · 320 kbps',
                      desc: 'Compressé haute fidélité (WebM/M4A)',
                    },
                  ].map((fmt) => {
                    const active = exportFormat === fmt.id;
                    return (
                      <button
                        key={fmt.id}
                        type="button"
                        onClick={() => setExportFormat(fmt.id)}
                        className={`w-full text-left py-3 px-3 rounded-2xl transition cursor-pointer flex items-center justify-between gap-3 ${
                          active ? 'bg-neutral-900/[0.045]' : 'hover:bg-neutral-900/[0.025]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-4 h-4 rounded-full flex items-center justify-center transition ${
                              active ? 'bg-neutral-900 text-white' : 'bg-neutral-900/[0.1]'
                            }`}
                          >
                            {active && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          </span>
                          <div>
                            <p className="text-xs font-semibold text-neutral-900">{fmt.title}</p>
                            <p className="text-[11px] text-neutral-400">{fmt.desc}</p>
                          </div>
                        </div>
                        <span className="text-[11px] font-mono text-neutral-500 shrink-0">
                          ~{estimateWavSizeMb(processedDuration || sourceDuration, fmt.id)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {exportStatus && (
                  <p className="text-xs text-neutral-700 bg-neutral-900/[0.04] rounded-2xl px-3.5 py-2.5 flex items-center gap-2">
                    {isExporting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                    ) : (
                      <Check className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                    )}
                    <span>{exportStatus}</span>
                  </p>
                )}

                {exportedUrl && !isExporting && (
                  <div className="space-y-2.5 pt-1">
                    <audio controls src={exportedUrl} className="w-full h-9" />
                    <a
                      href={exportedUrl}
                      download={exportedFilename}
                      className="inline-flex items-center justify-center gap-2 w-full h-9 rounded-full bg-neutral-900/[0.05] hover:bg-neutral-900/[0.09] text-xs font-semibold text-neutral-800 transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Re-télécharger ({exportedSizeLabel})</span>
                    </a>
                  </div>
                )}

                <button
                  type="button"
                  disabled={isExporting || !sourceChannels}
                  onClick={() => void handleRunExport()}
                  className="w-full h-11 rounded-full bg-neutral-900 hover:bg-neutral-800 disabled:opacity-40 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(15,23,42,0.18)] cursor-pointer transition active:scale-[0.98]"
                >
                  {isExporting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Génération en cours…</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Générer & Télécharger</span>
                    </>
                  )}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  );
};

// Minimalist light-studio slider & toggle subcomponents
const SliderRow: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix: string;
  hint?: string;
  onChange: (val: number) => void;
}> = ({ label, value, min, max, step, suffix, hint, onChange }) => (
  <div className="space-y-2">
    <div className="flex items-center justify-between gap-2 text-xs sm:text-[13px]">
      <span className="font-medium text-neutral-800">{label}</span>
      <span className="font-mono font-semibold text-neutral-500">
        {step < 1 ? value.toFixed(step === 0.01 ? 2 : 1) : value}
        {suffix}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full h-1.5 rounded-full accent-neutral-900 bg-neutral-900/[0.08] cursor-pointer"
    />
    {hint && <p className="text-[11px] text-neutral-400">{hint}</p>}
  </div>
);

const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: (val: boolean) => void;
}> = ({ checked, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
      checked ? 'bg-neutral-900' : 'bg-neutral-900/[0.12]'
    }`}
  >
    <span
      className={`block w-5 h-5 rounded-full bg-white shadow-[0_2px_6px_rgba(15,23,42,0.18)] transition-transform ${
        checked ? 'translate-x-[22px]' : 'translate-x-0.5'
      }`}
    />
  </button>
);
