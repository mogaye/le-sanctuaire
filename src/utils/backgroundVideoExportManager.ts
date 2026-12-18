import { useEffect, useState } from 'react';
import { CompleteSurahItem } from '../data/quranSurahs';
import {
  DecodedVerseBuffer,
  attachAudioStreamKeepalive,
  decodeVerseAudioSequence,
} from './continuousAudioEngine';
import {
  StudioAyahItem,
  StudioSurahSelection,
  VideoTemplateId,
  buildContinuousTimeline,
  buildStudioExportFilename,
  extendSequenceToTargetDuration,
  inferVideoQualityFromDimensions,
  resolveVideoDownloadLinkState,
  shouldStageVideoDownload,
} from './mobileVideoStudioUtils';
import {
  VideoCanvasRenderOptions,
  loadCanvasBackgroundImage,
  precomputeVideoCanvasLayout,
  renderVideoCanvasFrame,
} from './canvasVideoRenderer';
import {
  QuranBackgroundAnimationId,
  QuranSlideshowTimingMode,
  QuranTransitionSelectionMode,
} from './quranImageTransitions';
import { exportQuranVideoToMp4 } from './mp4VideoExporter';
import { formatStudioBytes } from './studioMediaLibrary';
import {
  BackgroundExportStatus,
  EXPORT_NOTIFICATION_TAG,
  clampProgressPct,
  createSilentWavDataUrl,
  formatBackgroundDocumentTitle,
  formatExportNotificationPayload,
  shouldAbortOnPageHide,
} from './backgroundExportUtils';
import { recordCreatedVideo } from '../lib/supabase';
import { saveCreatedVideoToLibrary } from './studioVideoLibrary';
import { QuizQuestionItem } from '../data/islamicQuizBank';
import {
  StudioContentMode,
  buildQuizExportFilename,
  buildQuizTimeline,
  clampQuizRevealSec,
  clampQuizThinkSec,
  normalizeQuizQuestion,
  synthesizeQuizQuestionAudioBuffer,
} from './quizVideoUtils';
import { QuizCanvasRenderConfig, renderQuizCanvasFrame } from './quizCanvasRenderer';
import { QuizVisualDesign } from './quizDesignPresets';
import {
  DEFAULT_QUIZ_NARRATOR_SETTINGS,
  QuizNarratorSettings,
  normalizeQuizNarratorSettings,
  prepareNarratedQuizAudioAndTimeline,
} from './quizNarration';
import {
  VoiceNoteCanvasRenderConfig,
  renderVoiceNoteCanvasFrame,
} from './voiceNoteCanvasRenderer';
import {
  VoiceAudioInterval,
  VoiceNoteLongTextMode,
  VoiceNoteTextDiscretion,
  buildVoiceNoteExportFilename,
  buildVoiceNoteTimeline,
  extractLiveAudioEnvelopeFromVerseBuffers,
  extractWaveformPeaksFromVerseBuffers,
  reconstructAudioBuffer,
  sliceDecodedSequenceByTimeIntervals,
} from './voiceNoteUtils';
import {
  SubtitleCue,
  SubtitleStyleConfig,
  ensureSubtitleFontLoaded,
  normalizeSubtitleStyle,
  renderSubtitleOverlayOnCanvas,
  resolveSubtitleFontWeight,
  sortAndNormalizeSubtitleCues,
} from './subtitleUtils';
import type { StudioColorGradingConfig } from './studioColorGrading';
import type { SerializedExtraAudioTrack } from './studioAmbientAudio';
import {
  StudioImageOverlayItem,
  renderImageOverlaysOnCanvas,
} from './studioImageOverlays';
import {
  StudioTextOverlayItem,
  renderTextOverlaysOnCanvas,
} from './studioTextOverlays';
import type { StudioCanvasElementsConfig } from './studioCanvasElements';
import {
  type StudioUniversalTrack,
  computeMaxUniversalTimelineDuration,
  renderUniversalTracksVisualsOnCanvas,
  universalTracksToSerializedAudioTracks,
} from './studioTimelineTracks';

const MAX_STAGE_DOWNLOAD_BYTES = 1500 * 1024 * 1024;

export interface BackgroundExportPreparedFile {
  blob: Blob;
  objectUrl: string;
  stagedUrl: string | null;
  filename: string;
  sizeBytes: number;
  downloaded: boolean;
}

export interface BackgroundVideoExportSnapshot {
  status: BackgroundExportStatus;
  progressPct: number;
  statusLabel: string;
  summaryLabel: string;
  qualityLabel: string;
  aspectLabel: string;
  configSignature: string;
  errorMsg: string | null;
  prepared: BackgroundExportPreparedFile | null;
  downloadHref: string | null;
  canShare: boolean;
  isStudioOpen: boolean;
  notificationPermission: NotificationPermission | 'unsupported';
}

export interface StartBackgroundVideoExportParams {
  configSignature: string;
  summaryLabel: string;
  qualityLabel: string;
  aspectLabel: string;
  reciterId: string;
  reciterName: string;
  selectedSurahs: StudioSurahSelection[];
  baseVideoSequence: StudioAyahItem[];
  primarySurahMeta: CompleteSurahItem;
  primaryNormalizedRange: { startAyah: number; endAyah: number };
  targetCustomVideoDurationSec: number;
  durationMode: 'verses' | 'match_video';
  paceMultiplier: number;
  exportWidth: number;
  exportHeight: number;
  activeMediaKind: 'video' | 'image' | 'solid';
  activeMediaUrl: string | null;
  bgSlideshowUrls?: string[];
  bgSlideshowTimingMode?: QuranSlideshowTimingMode;
  bgSlideshowIntervalSec?: number;
  bgSlideshowTransitionMode?: QuranTransitionSelectionMode;
  bgSlideshowTransitionDurationSec?: number;
  customLogoUrl: string | null;
  isLightSurface: boolean;
  bgSurfaceColor: string;
  bgVeilOpacity: number;
  bgBlackBackdrop: boolean;
  bgBrightness: number;
  bgSharpness: number;
  bgContrast: number;
  colorGrading?: StudioColorGradingConfig;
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
  showWatermark?: boolean;
  userEmail?: string;
  userName?: string;
  qualityId?: '480p' | '720p' | '1080p' | '4k';
  contentMode?: StudioContentMode;
  quizQuestions?: QuizQuestionItem[];
  quizTitle?: string;
  quizThinkSec?: number;
  quizRevealSec?: number;
  quizShowExplanation?: boolean;
  quizSoundEnabled?: boolean;
  quizDesign?: QuizVisualDesign;
  quizBgId?: string;
  quizNarrator?: QuizNarratorSettings;
  voiceNoteConfig?: VoiceNoteCanvasRenderConfig;
  voiceNoteIntervals?: VoiceAudioInterval[];
  voiceNoteAudioPayload?: {
    channels: Float32Array[];
    sampleRate: number;
    durationSec: number;
    fileName: string;
  };
  customOverlayText?: string;
  customOverlayMode?: VoiceNoteLongTextMode;
  customOverlayPosition?: 'top' | 'bottom';
  customOverlayDiscretion?: VoiceNoteTextDiscretion;
  subtitleCues?: SubtitleCue[];
  subtitleStyle?: SubtitleStyleConfig;
  extraAudioTracks?: SerializedExtraAudioTrack[];
  imageOverlays?: StudioImageOverlayItem[];
  textOverlays?: StudioTextOverlayItem[];
  universalTracks?: StudioUniversalTrack[];
  canvasElements?: StudioCanvasElementsConfig;
}

function isRunningInIframe(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function triggerFileDownload(url: string, filename: string) {
  try {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      try {
        a.remove();
      } catch {}
    }, 1000);
  } catch {}
}

function withStageTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise<T>((resolve) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(fallback);
      }
    }, ms);
    promise.then(
      (val) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(val);
        }
      },
      () => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(fallback);
        }
      }
    );
  });
}

function isExternalHttpUrl(url: string): boolean {
  if (!/^https?:\/\//i.test(url)) return false;
  if (typeof window === 'undefined' || !window.location?.origin) return true;
  try {
    return new URL(url, window.location.href).origin !== window.location.origin;
  } catch {
    return true;
  }
}

function loadExportBackgroundVideo(url: string): Promise<HTMLVideoElement | null> {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    if (isExternalHttpUrl(url)) {
      video.crossOrigin = 'anonymous';
    }
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.autoplay = true;
    video.preload = 'auto';
    video.src = url;
    video.style.position = 'fixed';
    video.style.left = '-9999px';
    video.style.bottom = '0';
    video.style.width = '16px';
    video.style.height = '16px';
    video.style.opacity = '0.01';
    video.style.pointerEvents = 'none';
    video.style.zIndex = '-1';
    document.body.appendChild(video);

    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      if (!ok) {
        try {
          video.pause();
          video.removeAttribute('src');
          video.load();
          video.remove();
        } catch {}
        resolve(null);
        return;
      }
      video.play().catch(() => {});
      resolve(video);
    };

    const timeout = setTimeout(() => finish(video.readyState >= 2), 15000);
    video.onloadeddata = () => finish(true);
    video.oncanplay = () => finish(true);
    video.onerror = () => finish(false);
    video.load();
    if (video.readyState >= 2) {
      finish(true);
    }
  });
}

async function stageVideoBlobOnServer(
  blob: Blob,
  filename: string,
  signal?: AbortSignal
): Promise<string | null> {
  if (!blob || blob.size === 0 || blob.size > MAX_STAGE_DOWNLOAD_BYTES) {
    return null;
  }
  // Keep server staging snappy (10s–25s max) so export never stalls at 98%
  const timeoutMs = Math.min(
    25_000,
    Math.max(10_000, Math.round(blob.size / (1024 * 1024)) * 750)
  );
  const localCtrl = new AbortController();
  const timer = setTimeout(() => localCtrl.abort(), timeoutMs);
  const onOuterAbort = () => localCtrl.abort();
  signal?.addEventListener('abort', onOuterAbort, { once: true });

  try {
    const res = await fetch('/api/video/stage-download', {
      method: 'POST',
      headers: {
        'Content-Type': blob.type || 'video/mp4',
        'x-download-filename': encodeURIComponent(filename),
        'x-download-mime': blob.type || 'video/mp4',
      },
      body: blob,
      signal: localCtrl.signal,
    });
    if (!res.ok) return null;
    const json = await res.json().catch(() => null);
    return typeof json?.downloadUrl === 'string' ? json.downloadUrl : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onOuterAbort);
  }
}

function getNotificationPermissionSafe(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    return Notification.permission;
  } catch {
    return 'unsupported';
  }
}

// =========================================================================
// SINGLETON MANAGER STATE
// =========================================================================

let snapshot: BackgroundVideoExportSnapshot = {
  status: 'idle',
  progressPct: 0,
  statusLabel: '',
  summaryLabel: '',
  qualityLabel: '',
  aspectLabel: '',
  configSignature: '',
  errorMsg: null,
  prepared: null,
  downloadHref: null,
  canShare: false,
  isStudioOpen: false,
  notificationPermission: getNotificationPermissionSafe(),
};

const listeners = new Set<() => void>();

let baseDocumentTitle = 'Le Sanctuaire';
let lifecycleInitialized = false;
let swRegistrationPromise: Promise<ServiceWorkerRegistration | null> | null = null;
let swRegistration: ServiceWorkerRegistration | null = null;

let activeAbortCtrl: AbortController | null = null;
let activeAudioCtx: AudioContext | null = null;
let activeKeepalive: ReturnType<typeof attachAudioStreamKeepalive> | null = null;
let activeMediaRecorder: MediaRecorder | null = null;
let activeExportBgVideo: HTMLVideoElement | null = null;
let activeOwnedMediaBlobUrl: string | null = null;
let activeOwnedMediaBlobUrls: string[] = [];
let activeExportCanvas: HTMLCanvasElement | null = null;
let activeWakeLock: any = null;
let activeLockAbort: AbortController | null = null;
let keepaliveAudioEl: HTMLAudioElement | null = null;
let silentWavUrlCache: string | null = null;
let pendingAutoDownloadOnVisible = false;

let lastNotifSentAtMs = 0;
let lastNotifPct = -1;
let lastNotifStatus: BackgroundExportStatus = 'idle';

function emitSnapshot() {
  for (const listener of listeners) {
    try {
      listener();
    } catch {}
  }
}

function updateSnapshot(patch: Partial<BackgroundVideoExportSnapshot>) {
  snapshot = { ...snapshot, ...patch };
  syncDocumentTitle();
  emitSnapshot();
}

function syncDocumentTitle() {
  if (typeof document === 'undefined') return;
  try {
    document.title = formatBackgroundDocumentTitle(
      baseDocumentTitle,
      snapshot.status,
      snapshot.progressPct
    );
  } catch {}
}

export function ensureExportServiceWorkerRegistered(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return Promise.resolve(null);
  }
  if (swRegistration) return Promise.resolve(swRegistration);
  if (swRegistrationPromise) return swRegistrationPromise;

  swRegistrationPromise = navigator.serviceWorker
    .register('/sw.js', { scope: '/' })
    .then(async (reg) => {
      swRegistration = reg;
      try {
        const readyReg = await navigator.serviceWorker.ready;
        swRegistration = readyReg || reg;
      } catch {}
      return swRegistration;
    })
    .catch(() => null);

  return swRegistrationPromise;
}

export async function requestBackgroundNotificationPermission(): Promise<
  NotificationPermission | 'unsupported'
> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  void ensureExportServiceWorkerRegistered();
  try {
    const result =
      Notification.permission === 'default'
        ? await Notification.requestPermission()
        : Notification.permission;
    updateSnapshot({ notificationPermission: result });
    if (result === 'granted' && snapshot.status !== 'idle') {
      void pushPhoneTopBarNotification(true);
    }
    return result;
  } catch {
    const perm = getNotificationPermissionSafe();
    updateSnapshot({ notificationPermission: perm });
    return perm;
  }
}

async function pushPhoneTopBarNotification(force = false) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  const now = Date.now();
  const pct = clampProgressPct(snapshot.progressPct);
  const statusChanged = snapshot.status !== lastNotifStatus;
  if (
    !force &&
    !statusChanged &&
    snapshot.status === 'preparing' &&
    Math.abs(pct - lastNotifPct) < 4 &&
    now - lastNotifSentAtMs < 1100
  ) {
    return;
  }

  lastNotifSentAtMs = now;
  lastNotifPct = pct;
  lastNotifStatus = snapshot.status;

  if (snapshot.status === 'idle') {
    await clearPhoneTopBarNotification();
    return;
  }

  const sizeLabel = snapshot.prepared?.sizeBytes
    ? formatStudioBytes(snapshot.prepared.sizeBytes)
    : null;

  const payload = formatExportNotificationPayload({
    status: snapshot.status,
    progressPct: pct,
    summaryLabel: snapshot.summaryLabel,
    qualityLabel: snapshot.qualityLabel,
    statusLabel: snapshot.statusLabel,
    filename: snapshot.prepared?.filename || null,
    sizeLabel,
    errorMsg: snapshot.errorMsg,
  });

  const reg = swRegistration || (await ensureExportServiceWorkerRegistered());
  const options: NotificationOptions & { renotify?: boolean; ongoing?: boolean } = {
    body: payload.body,
    tag: payload.tag,
    icon: '/images/sanctuaire_logo.jpg',
    badge: '/images/sanctuaire_logo.jpg',
    silent: payload.silent,
    renotify: payload.renotify,
    requireInteraction: payload.requireInteraction,
    ongoing: snapshot.status === 'preparing',
  };

  if (reg && typeof reg.showNotification === 'function') {
    try {
      await reg.showNotification(payload.title, options);
      return;
    } catch {}
  }

  // Desktop fallback when SW isn't active yet
  try {
    new Notification(payload.title, options);
  } catch {}
}

async function clearPhoneTopBarNotification() {
  lastNotifStatus = 'idle';
  lastNotifPct = -1;
  try {
    const reg =
      swRegistration ||
      (typeof navigator !== 'undefined' && 'serviceWorker' in navigator
        ? await navigator.serviceWorker.getRegistration().catch(() => null)
        : null);
    if (reg) {
      reg.active?.postMessage({ type: 'CLEAR_EXPORT_NOTIFICATIONS' });
      const list = await reg.getNotifications({ tag: EXPORT_NOTIFICATION_TAG }).catch(() => []);
      for (const n of list) {
        try {
          n.close();
        } catch {}
      }
    }
  } catch {}
}

function updateMediaSessionProgress(pct: number, summaryLabel: string, status: BackgroundExportStatus) {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
  try {
    if (status === 'idle' || status === 'error') {
      navigator.mediaSession.playbackState = 'none';
      navigator.mediaSession.metadata = null;
      return;
    }

    const clamped = clampProgressPct(pct);
    const title =
      status === 'ready'
        ? `Vidéo prête (100%)`
        : `Téléchargement vidéo • ${clamped}%`;
    const artist = summaryLabel || 'Le Sanctuaire';

    if (typeof MediaMetadata !== 'undefined') {
      navigator.mediaSession.metadata = new MediaMetadata({
        title,
        artist,
        album: 'Le Sanctuaire — Export MP4',
        artwork: [
          {
            src: '/images/sanctuaire_logo.jpg',
            sizes: '512x512',
            type: 'image/jpeg',
          },
        ],
      });
    }

    navigator.mediaSession.playbackState = status === 'preparing' ? 'playing' : 'paused';
    if (typeof navigator.mediaSession.setPositionState === 'function') {
      navigator.mediaSession.setPositionState({
        duration: 100,
        playbackRate: status === 'preparing' ? 1 : 0,
        position: Math.min(100, Math.max(0, clamped)),
      });
    }
  } catch {}
}

function startSilentAudioAndMediaSessionKeepalive(summaryLabel: string) {
  if (typeof document === 'undefined') return;
  try {
    if (!silentWavUrlCache) {
      silentWavUrlCache = createSilentWavDataUrl(1);
    }
    if (!keepaliveAudioEl) {
      keepaliveAudioEl = document.createElement('audio');
      keepaliveAudioEl.loop = true;
      keepaliveAudioEl.preload = 'auto';
      keepaliveAudioEl.setAttribute('playsinline', 'true');
      keepaliveAudioEl.style.display = 'none';
      keepaliveAudioEl.src = silentWavUrlCache;
    }
    keepaliveAudioEl.volume = 1;
    keepaliveAudioEl.play().catch(() => {});

    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.setActionHandler('pause', () => {
          // Keepalive remains active unless user cancels inside app
          keepaliveAudioEl?.play().catch(() => {});
        });
        navigator.mediaSession.setActionHandler('play', () => {
          keepaliveAudioEl?.play().catch(() => {});
        });
        navigator.mediaSession.setActionHandler('stop', () => {
          cancelBackgroundVideoExport();
        });
      } catch {}
    }

    updateMediaSessionProgress(snapshot.progressPct, summaryLabel, 'preparing');
  } catch {}
}

function stopSilentAudioAndMediaSessionKeepalive() {
  try {
    if (keepaliveAudioEl) {
      keepaliveAudioEl.pause();
      keepaliveAudioEl.currentTime = 0;
    }
  } catch {}
  updateMediaSessionProgress(0, '', 'idle');
}

async function acquireExportWakeAndWebLocks() {
  if (typeof navigator === 'undefined') return;

  if ('wakeLock' in navigator && document.visibilityState === 'visible') {
    try {
      if (!activeWakeLock || activeWakeLock.released) {
        activeWakeLock = await (navigator as any).wakeLock.request('screen');
      }
    } catch {}
  }

  if ('locks' in navigator && !activeLockAbort) {
    const lockCtrl = new AbortController();
    activeLockAbort = lockCtrl;
    try {
      void (navigator as any).locks
        .request(
          'sanctuaire_background_video_export',
          { mode: 'exclusive' },
          () =>
            new Promise<void>((resolve) => {
              if (lockCtrl.signal.aborted) {
                resolve();
                return;
              }
              lockCtrl.signal.addEventListener('abort', () => resolve(), { once: true });
            })
        )
        .catch(() => {});
    } catch {}
  }
}

function releaseExportWakeAndWebLocks() {
  if (activeLockAbort) {
    try {
      activeLockAbort.abort();
    } catch {}
    activeLockAbort = null;
  }
  if (activeWakeLock) {
    try {
      void activeWakeLock.release();
    } catch {}
    activeWakeLock = null;
  }
}

function disposeActiveRuntimeResources() {
  if (activeKeepalive) {
    try {
      activeKeepalive.dispose();
    } catch {}
    activeKeepalive = null;
  }
  if (activeExportBgVideo) {
    try {
      activeExportBgVideo.pause();
      activeExportBgVideo.removeAttribute('src');
      activeExportBgVideo.load();
      activeExportBgVideo.remove();
    } catch {}
    activeExportBgVideo = null;
  }
  if (activeMediaRecorder && activeMediaRecorder.state !== 'inactive') {
    try {
      activeMediaRecorder.stop();
    } catch {}
  }
  activeMediaRecorder = null;
  if (activeOwnedMediaBlobUrl) {
    try {
      URL.revokeObjectURL(activeOwnedMediaBlobUrl);
    } catch {}
    activeOwnedMediaBlobUrl = null;
  }
  if (activeOwnedMediaBlobUrls.length > 0) {
    for (const u of activeOwnedMediaBlobUrls) {
      try {
        URL.revokeObjectURL(u);
      } catch {}
    }
    activeOwnedMediaBlobUrls = [];
  }
  if (activeExportCanvas) {
    try {
      activeExportCanvas.width = 1;
      activeExportCanvas.height = 1;
      activeExportCanvas.remove();
    } catch {}
    activeExportCanvas = null;
  }
  if (activeAudioCtx) {
    try {
      void activeAudioCtx.close();
    } catch {}
    activeAudioCtx = null;
  }
  stopSilentAudioAndMediaSessionKeepalive();
  releaseExportWakeAndWebLocks();
}

function revokePreparedUrls(file: BackgroundExportPreparedFile | null) {
  if (!file?.objectUrl) return;
  try {
    URL.revokeObjectURL(file.objectUrl);
  } catch {}
}

export function initBackgroundExportLifecycle() {
  if (typeof window === 'undefined' || lifecycleInitialized) return;
  lifecycleInitialized = true;

  if (document.title && !document.title.includes('Téléchargement vidéo')) {
    baseDocumentTitle = document.title;
  }

  void ensureExportServiceWorkerRegistered();

  const handleSiteExit = () => {
    pendingAutoDownloadOnVisible = false;
    if (activeAbortCtrl) {
      try {
        activeAbortCtrl.abort();
      } catch {}
      activeAbortCtrl = null;
    }
    disposeActiveRuntimeResources();
    if (snapshot.prepared) {
      revokePreparedUrls(snapshot.prepared);
    }
    void clearPhoneTopBarNotification();
    updateSnapshot({
      status: 'idle',
      progressPct: 0,
      statusLabel: '',
      errorMsg: null,
      prepared: null,
      downloadHref: null,
    });
  };

  window.addEventListener('beforeunload', handleSiteExit);
  window.addEventListener('pagehide', (event) => {
    if (shouldAbortOnPageHide(event)) {
      handleSiteExit();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      if (snapshot.status === 'preparing') {
        void acquireExportWakeAndWebLocks();
      } else if (
        pendingAutoDownloadOnVisible &&
        snapshot.status === 'ready' &&
        snapshot.downloadHref &&
        snapshot.prepared?.filename
      ) {
        pendingAutoDownloadOnVisible = false;
        triggerFileDownload(snapshot.downloadHref, snapshot.prepared.filename);
        updateSnapshot({
          prepared: { ...snapshot.prepared, downloaded: true },
        });
      }
    }
  });
}

export function setBackgroundExportStudioOpen(isOpen: boolean) {
  if (snapshot.isStudioOpen === isOpen) return;
  updateSnapshot({ isStudioOpen: isOpen });
}

export function markBackgroundVideoDownloaded() {
  if (!snapshot.prepared) return;
  pendingAutoDownloadOnVisible = false;
  updateSnapshot({
    prepared: { ...snapshot.prepared, downloaded: true },
  });
}

export function dismissBackgroundVideoExport() {
  if (snapshot.status === 'preparing') return;
  pendingAutoDownloadOnVisible = false;
  revokePreparedUrls(snapshot.prepared);
  void clearPhoneTopBarNotification();
  updateSnapshot({
    status: 'idle',
    progressPct: 0,
    statusLabel: '',
    errorMsg: null,
    prepared: null,
    downloadHref: null,
    canShare: false,
  });
}

export function invalidateReadyBackgroundExportIfMatches(nextSignature: string) {
  if (snapshot.status !== 'ready') return;
  if (snapshot.configSignature && snapshot.configSignature !== nextSignature) {
    dismissBackgroundVideoExport();
  }
}

export function cancelBackgroundVideoExport() {
  pendingAutoDownloadOnVisible = false;
  if (activeAbortCtrl) {
    try {
      activeAbortCtrl.abort();
    } catch {}
    activeAbortCtrl = null;
  }
  disposeActiveRuntimeResources();
  revokePreparedUrls(snapshot.prepared);
  void clearPhoneTopBarNotification();
  updateSnapshot({
    status: 'idle',
    progressPct: 0,
    statusLabel: '',
    errorMsg: null,
    prepared: null,
    downloadHref: null,
    canShare: false,
  });
}

export async function sharePreparedBackgroundVideo() {
  const prepared = snapshot.prepared;
  if (!prepared) return;
  const file = new File([prepared.blob], prepared.filename, {
    type: prepared.blob.type,
  });
  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({
        title: snapshot.summaryLabel || 'Vidéo Coran — Le Sanctuaire',
        files: [file],
      });
    } catch {}
  }
}

export async function startBackgroundVideoExport(
  params: StartBackgroundVideoExportParams
): Promise<void> {
  initBackgroundExportLifecycle();

  const isQuizMode = params.contentMode === 'quiz';
  const isVoiceNoteMode = params.contentMode === 'voice_note';
  const isVoiceNoteQuranMode =
    isVoiceNoteMode &&
    params.voiceNoteConfig?.voiceNote?.audioSource === 'quran' &&
    !params.voiceNoteAudioPayload;
  const normalizedQuizQuestions = isQuizMode
    ? (params.quizQuestions || []).map((q, idx) => normalizeQuizQuestion(q, idx))
    : [];
  const hasExportableContent = isQuizMode
    ? normalizedQuizQuestions.length > 0
    : isVoiceNoteMode
    ? Boolean(
        params.voiceNoteConfig &&
          (params.voiceNoteAudioPayload ||
            (params.voiceNoteConfig.voiceNote?.audioSource === 'quran' &&
              params.baseVideoSequence.length > 0))
      )
    : params.baseVideoSequence.length > 0;

  if (!hasExportableContent || snapshot.status === 'preparing') {
    return;
  }

  // Ask notification permission right on user tap so phone top-bar progress appears
  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
    void requestBackgroundNotificationPermission();
  }

  revokePreparedUrls(snapshot.prepared);
  pendingAutoDownloadOnVisible = false;

  const abortCtrl = new AbortController();
  activeAbortCtrl = abortCtrl;

  updateSnapshot({
    status: 'preparing',
    progressPct: 1,
    statusLabel: 'Préparation audio & rendu...',
    summaryLabel: params.summaryLabel,
    qualityLabel: params.qualityLabel,
    aspectLabel: params.aspectLabel,
    configSignature: params.configSignature,
    errorMsg: null,
    prepared: null,
    downloadHref: null,
    canShare: false,
    notificationPermission: getNotificationPermissionSafe(),
  });

  // Start silent audio keepalive, MediaSession bar, Web Lock & WakeLock inside user gesture
  startSilentAudioAndMediaSessionKeepalive(params.summaryLabel);
  void acquireExportWakeAndWebLocks();
  void pushPhoneTopBarNotification(true);

  try {
    const AudioContextCtor = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioContextCtor();
    activeAudioCtx = ctx;
    if (ctx.state === 'suspended') {
      await withStageTimeout(ctx.resume().catch(() => {}), 2500, undefined);
    }

    updateSnapshot({
      progressPct: 2,
      statusLabel: 'Préparation des médias et visuels...',
    });

    // If custom background uses a blob: URL from studio state, clone into a private blob URL
    // so closing/unmounting MobileVerseVideoStudio never revokes active export media.
    let ownedMediaUrl = params.activeMediaUrl;
    if (ownedMediaUrl && ownedMediaUrl.startsWith('blob:')) {
      try {
        const res = await withStageTimeout(fetch(ownedMediaUrl), 6000, null);
        if (res && res.ok) {
          const clonedBlob = await res.blob();
          activeOwnedMediaBlobUrl = URL.createObjectURL(clonedBlob);
          ownedMediaUrl = activeOwnedMediaBlobUrl;
        }
      } catch {}
    }

    const rawSlideshowUrls = Array.isArray(params.bgSlideshowUrls)
      ? params.bgSlideshowUrls.filter((u): u is string => typeof u === 'string' && u.length > 0)
      : [];
    const ownedSlideshowUrls: string[] = [];
    for (const rawUrl of rawSlideshowUrls) {
      if (rawUrl.startsWith('blob:')) {
        try {
          const res = await withStageTimeout(fetch(rawUrl), 6000, null);
          if (res && res.ok) {
            const clonedBlob = await res.blob();
            const clonedUrl = URL.createObjectURL(clonedBlob);
            activeOwnedMediaBlobUrls.push(clonedUrl);
            ownedSlideshowUrls.push(clonedUrl);
            continue;
          }
        } catch {}
      }
      ownedSlideshowUrls.push(rawUrl);
    }

    const bgSlideshowPromise: Promise<HTMLImageElement[]> =
      ownedSlideshowUrls.length > 0
        ? Promise.all(ownedSlideshowUrls.map((u) => loadCanvasBackgroundImage(u))).then((imgs) =>
            imgs.filter((img): img is HTMLImageElement => Boolean(img && img.width > 0 && img.height > 0))
          )
        : Promise.resolve([]);

    const bgImgPromise =
      params.activeMediaKind === 'image' && ownedMediaUrl && ownedSlideshowUrls.length === 0
        ? loadCanvasBackgroundImage(ownedMediaUrl)
        : Promise.resolve(null);
    const bgVideoPromise =
      params.activeMediaKind === 'video' && ownedMediaUrl && ownedSlideshowUrls.length === 0
        ? loadExportBackgroundVideo(ownedMediaUrl)
        : Promise.resolve(null);
    const logoImgPromise = params.customLogoUrl
      ? loadCanvasBackgroundImage(params.customLogoUrl)
      : Promise.resolve(null);

    const activeImageOverlays = Array.isArray(params.imageOverlays)
      ? params.imageOverlays.filter((ov) => ov && typeof ov.url === 'string' && ov.url.length > 0)
      : [];
    const overlayImagesPromise: Promise<Map<string, HTMLImageElement>> =
      activeImageOverlays.length > 0
        ? (async () => {
            const uniqueUrls = Array.from(new Set(activeImageOverlays.map((o) => o.url)));
            const map = new Map<string, HTMLImageElement>();
            await Promise.all(
              uniqueUrls.map(async (origUrl) => {
                let loadUrl = origUrl;
                if (origUrl.startsWith('blob:')) {
                  try {
                    const res = await withStageTimeout(fetch(origUrl), 6000, null);
                    if (res && res.ok) {
                      const clonedBlob = await res.blob();
                      const clonedUrl = URL.createObjectURL(clonedBlob);
                      activeOwnedMediaBlobUrls.push(clonedUrl);
                      loadUrl = clonedUrl;
                    }
                  } catch {}
                }
                const img = await loadCanvasBackgroundImage(loadUrl);
                if (img && img.width > 0 && img.height > 0) {
                  map.set(origUrl, img);
                }
              })
            );
            return map;
          })()
        : Promise.resolve(new Map<string, HTMLImageElement>());

    const activeUniversalTracks = Array.isArray(params.universalTracks)
      ? params.universalTracks
      : [];
    const universalMediaPromise: Promise<{
      images: Map<string, HTMLImageElement>;
      videos: Map<string, HTMLVideoElement>;
    }> =
      activeUniversalTracks.length > 0
        ? (async () => {
            const imgUrls = new Set<string>();
            const vidUrls = new Set<string>();
            for (const tr of activeUniversalTracks) {
              if (tr.hidden) continue;
              for (const el of tr.elements || []) {
                if (!el.url) continue;
                if (el.kind === 'image') imgUrls.add(el.url);
                else if (el.kind === 'video') vidUrls.add(el.url);
              }
            }
            const images = new Map<string, HTMLImageElement>();
            const videos = new Map<string, HTMLVideoElement>();
            await Promise.all([
              ...Array.from(imgUrls).map(async (origUrl) => {
                let loadUrl = origUrl;
                if (origUrl.startsWith('blob:')) {
                  try {
                    const res = await withStageTimeout(fetch(origUrl), 6000, null);
                    if (res && res.ok) {
                      const clonedUrl = URL.createObjectURL(await res.blob());
                      activeOwnedMediaBlobUrls.push(clonedUrl);
                      loadUrl = clonedUrl;
                    }
                  } catch {}
                }
                const img = await loadCanvasBackgroundImage(loadUrl);
                if (img && img.width > 0 && img.height > 0) {
                  images.set(origUrl, img);
                }
              }),
              ...Array.from(vidUrls).map(async (origUrl) => {
                let loadUrl = origUrl;
                if (origUrl.startsWith('blob:')) {
                  try {
                    const res = await withStageTimeout(fetch(origUrl), 6000, null);
                    if (res && res.ok) {
                      const clonedUrl = URL.createObjectURL(await res.blob());
                      activeOwnedMediaBlobUrls.push(clonedUrl);
                      loadUrl = clonedUrl;
                    }
                  } catch {}
                }
                const vid = await loadExportBackgroundVideo(loadUrl);
                if (vid) {
                  videos.set(origUrl, vid);
                }
              }),
            ]);
            return { images, videos };
          })()
        : Promise.resolve({
            images: new Map<string, HTMLImageElement>(),
            videos: new Map<string, HTMLVideoElement>(),
          });

    updateSnapshot({
      progressPct: 4,
      statusLabel: 'Chargement audio et arrière-plan...',
    });

    const quizThinkSec = clampQuizThinkSec(params.quizThinkSec ?? 5);
    const quizRevealSec = clampQuizRevealSec(params.quizRevealSec ?? 3);
    const quizSoundEnabled = params.quizSoundEnabled !== false;
    const quizNarrator = params.quizNarrator
      ? normalizeQuizNarratorSettings(params.quizNarrator)
      : { ...DEFAULT_QUIZ_NARRATOR_SETTINGS, enabled: false, blocks: [] };

    const quizPlanPromise = isQuizMode
      ? prepareNarratedQuizAudioAndTimeline({
          audioCtx: ctx,
          questions: normalizedQuizQuestions,
          narrator: quizNarrator,
          thinkSec: quizThinkSec,
          revealSec: quizRevealSec,
          paceMultiplier: params.paceMultiplier,
          soundEnabled: quizSoundEnabled,
          synthesizeQuestionBed: synthesizeQuizQuestionAudioBuffer,
          onProgress: (loaded, total) => {
            if (abortCtrl.signal.aborted) return;
            const pct = Math.max(2, Math.round((loaded / Math.max(1, total)) * 20));
            updateSnapshot({
              progressPct: pct,
              statusLabel: `Préparation voix narrateur (${loaded}/${Math.max(1, total)})...`,
            });
            updateMediaSessionProgress(pct, params.summaryLabel, 'preparing');
            void pushPhoneTopBarNotification(false);
          },
          signal: abortCtrl.signal,
        })
      : null;

    const audioPromise: Promise<DecodedVerseBuffer[]> = isQuizMode && quizPlanPromise
      ? quizPlanPromise.then((plan) => plan.decodedBuffers)
      : isVoiceNoteMode && params.voiceNoteAudioPayload
      ? Promise.resolve().then(() => {
          const buf = reconstructAudioBuffer(
            ctx,
            params.voiceNoteAudioPayload!.channels,
            params.voiceNoteAudioPayload!.sampleRate
          );
          return [
            {
              ayahNum: 1,
              buffer: buf,
              trimStartSec: 0,
              effectiveDurationSec:
                buf.duration || params.voiceNoteAudioPayload!.durationSec || 1,
            },
          ];
        })
      : decodeVerseAudioSequence(
          ctx,
          params.primarySurahMeta.number,
          params.baseVideoSequence,
          params.reciterId,
          (loaded, total) => {
            if (abortCtrl.signal.aborted) return;
            const pct = Math.max(2, Math.round((loaded / Math.max(1, total)) * 22));
            updateSnapshot({
              progressPct: pct,
              statusLabel: `Chargement audio (${loaded}/${Math.max(1, total)})...`,
            });
            updateMediaSessionProgress(pct, params.summaryLabel, 'preparing');
            void pushPhoneTopBarNotification(false);
          },
          abortCtrl.signal
        );

    const [
      decodedBase,
      quizPlan,
      bgImg,
      bgSlideshowImages,
      bgVideo,
      logoImg,
      overlayImagesMap,
      universalMediaCache,
    ] = await Promise.all([
      audioPromise,
      quizPlanPromise,
      bgImgPromise,
      bgSlideshowPromise,
      bgVideoPromise,
      logoImgPromise,
      overlayImagesPromise,
      universalMediaPromise,
    ]);

    activeExportBgVideo = bgVideo;

    if (abortCtrl.signal.aborted) {
      disposeActiveRuntimeResources();
      return;
    }

    if (!isQuizMode && (!isVoiceNoteMode || isVoiceNoteQuranMode)) {
      const okAudioCount = decodedBase.filter((d) => d.buffer !== null).length;
      if (okAudioCount === 0) {
        throw new Error('Audio indisponible pour ces versets.');
      }
    }

    const baseDurations = decodedBase.map((d) =>
      d.effectiveDurationSec > 0 ? d.effectiveDurationSec : undefined
    );

    const detectedBgDurationSec =
      !isQuizMode && !isVoiceNoteMode && params.targetCustomVideoDurationSec > 0
        ? params.targetCustomVideoDurationSec
        : !isQuizMode &&
          !isVoiceNoteMode &&
          params.durationMode === 'match_video' &&
          bgVideo &&
          Number.isFinite(bgVideo.duration) &&
          bgVideo.duration > 0
        ? bgVideo.duration
        : 0;

    const expanded =
      isQuizMode || (isVoiceNoteMode && !isVoiceNoteQuranMode)
        ? {
            sequence: params.baseVideoSequence,
            decodedItems: decodedBase,
            measuredDurationsSec: baseDurations,
          }
        : detectedBgDurationSec > 0
        ? extendSequenceToTargetDuration(
            params.baseVideoSequence,
            decodedBase,
            baseDurations,
            detectedBgDurationSec,
            params.paceMultiplier
          )
        : {
            sequence: params.baseVideoSequence,
            decodedItems: decodedBase,
            measuredDurationsSec: baseDurations,
          };

    let exportSeq = expanded.sequence;
    let exportDecoded: DecodedVerseBuffer[] = expanded.decodedItems;
    let exactTimeline =
      isVoiceNoteMode && !isVoiceNoteQuranMode
        ? buildVoiceNoteTimeline(
            decodedBase[0]?.effectiveDurationSec ||
              params.voiceNoteAudioPayload?.durationSec ||
              12,
            params.paceMultiplier
          )
        : isQuizMode && quizPlan
        ? quizPlan.timeline
        : isQuizMode
        ? buildQuizTimeline(
            normalizedQuizQuestions,
            quizThinkSec,
            quizRevealSec,
            params.paceMultiplier
          )
        : buildContinuousTimeline(
            exportSeq,
            expanded.measuredDurationsSec,
            params.paceMultiplier
          );

    if (
      isVoiceNoteMode &&
      params.voiceNoteIntervals &&
      params.voiceNoteIntervals.length > 0
    ) {
      const sliced = sliceDecodedSequenceByTimeIntervals(
        exportDecoded,
        isVoiceNoteQuranMode ? exportSeq : undefined,
        params.voiceNoteIntervals,
        params.paceMultiplier
      );
      if (sliced.decodedItems.length > 0 && sliced.timeline.totalDurationSec > 0) {
        exportDecoded = sliced.decodedItems;
        exactTimeline = sliced.timeline;
        if (isVoiceNoteQuranMode && sliced.ayahs.length > 0) {
          exportSeq = sliced.ayahs;
        }
      }
    }

    const maxUniversalDurSec = computeMaxUniversalTimelineDuration(activeUniversalTracks);
    if (maxUniversalDurSec > exactTimeline.totalDurationSec) {
      exactTimeline = {
        ...exactTimeline,
        totalDurationSec: maxUniversalDurSec,
      };
    }

    const mergedExportExtraAudioTracks: SerializedExtraAudioTrack[] = [
      ...(Array.isArray(params.extraAudioTracks) ? params.extraAudioTracks : []),
      ...universalTracksToSerializedAudioTracks(activeUniversalTracks),
    ];

    const resolvedVoiceNotePeaks = isVoiceNoteMode
      ? isVoiceNoteQuranMode || (params.voiceNoteIntervals && params.voiceNoteIntervals.length > 0)
        ? extractWaveformPeaksFromVerseBuffers(exportDecoded, exactTimeline, 160)
        : params.voiceNoteConfig?.peaks || []
      : [];

    const resolvedVoiceNoteEnvelope = isVoiceNoteMode
      ? extractLiveAudioEnvelopeFromVerseBuffers(
          exportDecoded,
          exactTimeline,
          params.paceMultiplier,
          40
        )
      : null;

    const quizRenderConfig: QuizCanvasRenderConfig | null = isQuizMode
      ? {
          questions: normalizedQuizQuestions,
          quizTitle: params.quizTitle,
          thinkSec: quizThinkSec,
          revealSec: quizRevealSec,
          showExplanation: params.quizShowExplanation !== false,
          design: params.quizDesign,
          quizBgId: params.quizBgId,
          narrator: quizNarrator,
          steps: quizPlan?.steps,
        }
      : null;

    updateSnapshot({
      progressPct: 18,
      statusLabel: 'Initialisation du rendu graphique...',
    });

    if (document.fonts?.ready) {
      await withStageTimeout(document.fonts.ready.catch(() => undefined), 3000, undefined);
    }
    if (abortCtrl.signal.aborted) {
      disposeActiveRuntimeResources();
      return;
    }

    // Attach offscreen canvas inside document.body so Chromium/Android/WebKit
    // composite frames reliably for captureStream() and MediaRecorder fallback.
    const canvas = document.createElement('canvas');
    activeExportCanvas = canvas;
    canvas.width = params.exportWidth;
    canvas.height = params.exportHeight;
    canvas.style.position = 'fixed';
    canvas.style.left = '-99999px';
    canvas.style.top = '0';
    canvas.style.width = '2px';
    canvas.style.height = '2px';
    canvas.style.opacity = '0.001';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '-9999';
    document.body.appendChild(canvas);
    const canvasCtx = canvas.getContext('2d');
    if (!canvasCtx) {
      throw new Error('Contexte graphique indisponible.');
    }

    const renderOpts: VideoCanvasRenderOptions = {
      width: params.exportWidth,
      height: params.exportHeight,
      surahName: isQuizMode ? params.quizTitle || 'Quiz Islam' : params.primarySurahMeta.name,
      surahNumber: params.primarySurahMeta.number,
      startAyah: params.primaryNormalizedRange.startAyah,
      endAyah: params.primaryNormalizedRange.endAyah,
      selectedSurahsCount: params.selectedSurahs.length,
      isLightSurface: params.isLightSurface,
      bgSurfaceColor: params.bgSurfaceColor,
      bgVeilOpacity: params.bgVeilOpacity,
      bgBlackBackdrop: params.bgBlackBackdrop,
      bgBrightness: params.bgBrightness,
      bgSharpness: params.bgSharpness,
      bgContrast: params.bgContrast,
      colorGrading: params.colorGrading,
      bgImageMotion: params.bgImageMotion,
      bgMotionStyle: params.bgMotionStyle,
      textShadowBoost: params.textShadowBoost,
      arabicTextColor: params.arabicTextColor,
      phoneticsTextColor: params.phoneticsTextColor,
      frenchTextColor: params.frenchTextColor,
      textOutlineGlowEnabled: params.textOutlineGlowEnabled,
      textOutlineColor: params.textOutlineColor,
      textOutlineWidth: params.textOutlineWidth,
      textGlowIntensity: params.textGlowIntensity,
      bgImage: bgImg || bgSlideshowImages[0] || null,
      bgSlideshowImages: bgSlideshowImages.length > 0 ? bgSlideshowImages : undefined,
      bgSlideshowTimingMode: params.bgSlideshowTimingMode,
      bgSlideshowIntervalSec: params.bgSlideshowIntervalSec,
      bgSlideshowTransitionMode: params.bgSlideshowTransitionMode,
      bgSlideshowTransitionDurationSec: params.bgSlideshowTransitionDurationSec,
      bgVideo,
      logoImage: logoImg,
      showArabic: params.showArabic,
      useTajweed: params.useTajweed,
      showPhonetics: params.showPhonetics,
      showFrench: params.showFrench,
      showSurahHeader: params.showSurahHeader,
      textScale: params.textScale,
      flowMode: params.flowMode,
      reciterName: params.reciterName,
      showWatermark: params.showWatermark !== false,
      customOverlayText: params.customOverlayText,
      customOverlayMode: params.customOverlayMode,
      customOverlayPosition: params.customOverlayPosition,
      customOverlayDiscretion: params.customOverlayDiscretion,
      canvasElements: params.canvasElements,
    };

    const layout = precomputeVideoCanvasLayout(canvasCtx, exportSeq, renderOpts);
    const baseRenderFrameFn =
      isVoiceNoteMode && params.voiceNoteConfig
        ? (
            targetCtx: CanvasRenderingContext2D,
            tSec: number,
            effectiveOpts: VideoCanvasRenderOptions
          ) => {
            renderVoiceNoteCanvasFrame(
              targetCtx,
              {
                ...params.voiceNoteConfig!,
                peaks: resolvedVoiceNotePeaks,
                durationSec: exactTimeline.totalDurationSec,
                paceMultiplier: params.paceMultiplier,
                quranAyahs: isVoiceNoteQuranMode ? exportSeq : undefined,
                surahName: isVoiceNoteQuranMode
                  ? params.primarySurahMeta.name
                  : params.voiceNoteConfig?.surahName,
                liveEnvelope: resolvedVoiceNoteEnvelope ?? params.voiceNoteConfig?.liveEnvelope,
              },
              exactTimeline,
              tSec,
              effectiveOpts
            );
          }
        : isQuizMode && quizRenderConfig
        ? (
            targetCtx: CanvasRenderingContext2D,
            tSec: number,
            effectiveOpts: VideoCanvasRenderOptions
          ) => {
            renderQuizCanvasFrame(
              targetCtx,
              quizRenderConfig,
              exactTimeline,
              tSec,
              effectiveOpts
            );
          }
        : undefined;

    const normalizedSubtitleStyle = params.subtitleStyle
      ? normalizeSubtitleStyle(params.subtitleStyle)
      : null;
    const normalizedSubtitleCues = Array.isArray(params.subtitleCues)
      ? sortAndNormalizeSubtitleCues(params.subtitleCues)
      : [];
    const shouldBurnSubtitles = Boolean(
      normalizedSubtitleCues.length > 0 &&
        normalizedSubtitleStyle?.enabled &&
        normalizedSubtitleStyle?.burnIntoExport
    );

    if (shouldBurnSubtitles && normalizedSubtitleStyle) {
      await withStageTimeout(
        ensureSubtitleFontLoaded(
          normalizedSubtitleStyle.fontFamily,
          normalizedSubtitleStyle.customFontName,
          resolveSubtitleFontWeight(normalizedSubtitleStyle)
        ).catch(() => undefined),
        3000,
        undefined
      );
    }

    const activeTextOverlays = Array.isArray(params.textOverlays)
      ? params.textOverlays.filter((t) => t && t.text && t.text.trim().length > 0)
      : [];
    const hasUniversalVisuals = activeUniversalTracks.some(
      (tr) =>
        !tr.hidden &&
        (tr.elements || []).some(
          (el) => el.kind === 'image' || el.kind === 'video' || el.kind === 'text'
        )
    );
    const shouldCompositeOverlays =
      activeImageOverlays.length > 0 || activeTextOverlays.length > 0 || hasUniversalVisuals;
    const customRenderFrameFn =
      shouldBurnSubtitles || shouldCompositeOverlays
        ? (
            targetCtx: CanvasRenderingContext2D,
            tSec: number,
            effectiveOpts: VideoCanvasRenderOptions
          ) => {
            if (baseRenderFrameFn) {
              baseRenderFrameFn(targetCtx, tSec, effectiveOpts);
            } else {
              renderVideoCanvasFrame(targetCtx, layout, exactTimeline, tSec, effectiveOpts);
            }
            if (hasUniversalVisuals) {
              for (const tr of activeUniversalTracks) {
                if (tr.hidden) continue;
                for (const el of tr.elements || []) {
                  if (el.kind !== 'video' || !el.url) continue;
                  const end = el.startSec + el.durationSec;
                  if (tSec < el.startSec || tSec >= end) continue;
                  const vid = universalMediaCache.videos.get(el.url);
                  if (!vid) continue;
                  const localTime = Math.max(0, (el.trimStartSec || 0) + (tSec - el.startSec));
                  const targetVidTime =
                    Number.isFinite(vid.duration) && vid.duration > 0
                      ? el.loop
                        ? localTime % vid.duration
                        : Math.min(vid.duration - 0.02, localTime)
                      : localTime;
                  if (Math.abs(vid.currentTime - targetVidTime) > 0.12) {
                    try {
                      vid.currentTime = Math.max(0, targetVidTime);
                    } catch {}
                  }
                }
              }
              renderUniversalTracksVisualsOnCanvas(
                targetCtx,
                activeUniversalTracks,
                universalMediaCache,
                tSec,
                effectiveOpts.width,
                effectiveOpts.height
              );
            }
            if (activeImageOverlays.length > 0) {
              renderImageOverlaysOnCanvas(
                targetCtx,
                activeImageOverlays,
                overlayImagesMap,
                tSec,
                effectiveOpts.width,
                effectiveOpts.height
              );
            }
            if (activeTextOverlays.length > 0) {
              renderTextOverlaysOnCanvas(
                targetCtx,
                activeTextOverlays,
                tSec,
                effectiveOpts.width,
                effectiveOpts.height
              );
            }
            if (shouldBurnSubtitles) {
              renderSubtitleOverlayOnCanvas(
                targetCtx,
                normalizedSubtitleCues,
                tSec,
                normalizedSubtitleStyle!,
                effectiveOpts.width,
                effectiveOpts.height
              );
            }
          }
        : baseRenderFrameFn;

    if (ctx.state !== 'running') {
      await withStageTimeout(ctx.resume().catch(() => undefined), 2500, undefined);
    }

    updateSnapshot({
      progressPct: 21,
      statusLabel: 'Démarrage de l’encodage MP4...',
    });

    let lastSnapshotEmitAt = 0;
    let lastMediaNotifyAt = 0;
    let lastEmittedPct = -1;

    const exportResult = await exportQuranVideoToMp4({
      canvas,
      canvasCtx,
      layout,
      ayahs: isQuizMode || isVoiceNoteMode ? undefined : exportSeq,
      timeline: exactTimeline,
      renderOpts,
      audioCtx: ctx,
      decodedBuffers: exportDecoded,
      extraAudioTracks: mergedExportExtraAudioTracks,
      paceMultiplier: params.paceMultiplier,
      monitorAudioDuringExport: false,
      abortSignal: abortCtrl.signal,
      renderFrameFn: customRenderFrameFn,
      onProgress: (pct, _elapsedSec, statusText) => {
        if (abortCtrl.signal.aborted) return;
        const clamped = Math.max(22, Math.min(99, Math.round(pct)));
        const now = Date.now();
        if (
          clamped !== lastEmittedPct &&
          (now - lastSnapshotEmitAt >= 240 || clamped >= 91 || lastEmittedPct < 0)
        ) {
          lastSnapshotEmitAt = now;
          lastEmittedPct = clamped;
          updateSnapshot({
            progressPct: clamped,
            statusLabel: statusText,
          });
        }
        if (now - lastMediaNotifyAt >= 1000 || clamped >= 95) {
          lastMediaNotifyAt = now;
          updateMediaSessionProgress(clamped, params.summaryLabel, 'preparing');
          void pushPhoneTopBarNotification(false);
        }
      },
      onKeepaliveReady: (ka) => {
        activeKeepalive = ka;
      },
      onMediaRecorderReady: (rec) => {
        activeMediaRecorder = rec;
      },
    });

    if (abortCtrl.signal.aborted) {
      disposeActiveRuntimeResources();
      return;
    }

    const actualQualityId = inferVideoQualityFromDimensions(
      exportResult.width,
      exportResult.height
    );
    const objectUrl = URL.createObjectURL(exportResult.blob);
    const nextFilename = isVoiceNoteMode
      ? buildVoiceNoteExportFilename({
          title: params.voiceNoteAudioPayload?.fileName || params.summaryLabel,
          aspectLabel: params.aspectLabel,
          extension: exportResult.extension,
          qualityId: actualQualityId,
        })
      : isQuizMode
      ? buildQuizExportFilename({
          title: params.quizTitle,
          questionCount: normalizedQuizQuestions.length,
          aspectLabel: params.aspectLabel,
          extension: exportResult.extension,
          qualityId: actualQualityId,
        })
      : buildStudioExportFilename({
          selections: params.selectedSurahs,
          aspectLabel: params.aspectLabel,
          extension: exportResult.extension,
          qualityId: actualQualityId,
        });

    const inIframe = isRunningInIframe();
    // Only block before `ready` for server staging when inside an iframe or small files (<= 16 MB);
    // larger top-level blobs download instantaneously from local objectUrl without an HTTP round-trip stall at 98%.
    const shouldStageHere =
      shouldStageVideoDownload(exportResult.blob.size, inIframe, MAX_STAGE_DOWNLOAD_BYTES) &&
      (inIframe ? exportResult.blob.size <= 96 * 1024 * 1024 : exportResult.blob.size <= 16 * 1024 * 1024);
    let readyStagedUrl: string | null = null;
    if (shouldStageHere) {
      updateSnapshot({
        progressPct: 98,
        statusLabel: 'Préparation du lien de téléchargement...',
      });
      readyStagedUrl = await stageVideoBlobOnServer(
        exportResult.blob,
        nextFilename,
        abortCtrl.signal
      );
    }

    if (abortCtrl.signal.aborted) {
      URL.revokeObjectURL(objectUrl);
      disposeActiveRuntimeResources();
      return;
    }

    const linkState = resolveVideoDownloadLinkState({
      inIframe,
      stagedDownloadUrl: readyStagedUrl,
      objectUrl,
      filename: nextFilename,
    });

    const isVisibleNow =
      typeof document === 'undefined' || document.visibilityState === 'visible';
    const preparedFile: BackgroundExportPreparedFile = {
      blob: exportResult.blob,
      objectUrl,
      stagedUrl: readyStagedUrl,
      filename: linkState.filename,
      sizeBytes: exportResult.blob.size,
      downloaded: false,
    };

    disposeActiveRuntimeResources();
    activeAbortCtrl = null;

    updateSnapshot({
      status: 'ready',
      progressPct: 100,
      statusLabel: 'Vidéo prête !',
      errorMsg: null,
      prepared: preparedFile,
      downloadHref: linkState.href || null,
      canShare:
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        Boolean(exportResult.blob),
    });

    updateMediaSessionProgress(100, params.summaryLabel, 'ready');
    void pushPhoneTopBarNotification(true);

    // Save completed video in the persistent on-device Studio Videos Library
    const totalDur = Math.round(exactTimeline.totalDurationSec || 0);
    const createdMode = isQuizMode
      ? 'quiz'
      : isVoiceNoteMode
      ? 'voice_note'
      : 'quran';
    void saveCreatedVideoToLibrary({
      title: params.summaryLabel || linkState.filename,
      filename: linkState.filename,
      mode: createdMode,
      qualityLabel: params.qualityLabel || actualQualityId.toUpperCase(),
      aspectLabel: params.aspectLabel,
      durationSec: totalDur,
      blob: exportResult.blob,
    }).catch(() => {});

    // Record completed video export in subscription ledger (decrements quota countdown)
    if (params.userEmail) {
      const verseCount = isQuizMode
        ? normalizedQuizQuestions.length
        : isVoiceNoteMode && !isVoiceNoteQuranMode
        ? 1
        : params.baseVideoSequence.filter((v) => !v.isBismillah).length || params.baseVideoSequence.length;
      void recordCreatedVideo({
        email: params.userEmail,
        userName: params.userName,
        surahSummary: params.summaryLabel,
        verseCount,
        quality: params.qualityId || actualQualityId,
        aspectRatio: params.aspectLabel,
        hasCustomLogo: Boolean(params.customLogoUrl),
        durationSec: totalDur,
      }).catch(() => {});
    }

    if (linkState.href) {
      if (isVisibleNow) {
        triggerFileDownload(linkState.href, linkState.filename);
      } else {
        // Trigger download once user comes back to foreground tab, while keeping manual 1-tap button ready
        pendingAutoDownloadOnVisible = true;
      }
    }
  } catch (err: any) {
    disposeActiveRuntimeResources();
    activeAbortCtrl = null;
    if (!abortCtrl.signal.aborted) {
      updateSnapshot({
        status: 'error',
        statusLabel: '',
        errorMsg: err?.message || 'Téléchargement impossible sur cet appareil.',
      });
      void pushPhoneTopBarNotification(true);
    }
  }
}

export function getBackgroundVideoExportSnapshot(): BackgroundVideoExportSnapshot {
  return snapshot;
}

export function useBackgroundVideoExport(): BackgroundVideoExportSnapshot {
  const [state, setState] = useState<BackgroundVideoExportSnapshot>(snapshot);

  useEffect(() => {
    const sync = () => setState(snapshot);
    listeners.add(sync);
    sync();
    return () => {
      listeners.delete(sync);
    };
  }, []);

  return state;
}
