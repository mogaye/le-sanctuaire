import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AudioLines,
  Captions,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Link2,
  Loader2,
  Mic,
  MicOff,
  Palette,
  Play,
  Plus,
  Scissors,
  SlidersHorizontal,
  Sparkles,
  SplitSquareHorizontal,
  Square,
  Target,
  Trash2,
  Type,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import {
  BrowserSpeechRecognition,
  DEFAULT_VAD_OPTIONS,
  SUBTITLE_DESIGN_TEMPLATES,
  SUBTITLE_LANGUAGE_OPTIONS,
  SubtitleAnimationStyle,
  SubtitleContrastStyle,
  SubtitleCue,
  SubtitleDesignTemplateId,
  SubtitleFontFamily,
  SubtitleFontSize,
  SubtitleLanguage,
  SubtitlePosition,
  SubtitleStyleConfig,
  TimelineAudioSlice,
  VadAnalysisOptions,
  alignScriptToSpeechSegments,
  applySubtitleDesignTemplate,
  applySubtitleTimeOffset,
  createSubtitleCueId,
  findActiveSubtitleCues,
  formatSubtitleCompactTime,
  getSpeechRecognitionConstructor,
  mergeSubtitleCueWithNext,
  normalizeSubtitleStyle,
  parseSubtitleFileContent,
  parseSubtitleTimestamp,
  refineSubtitleCuesWithVad,
  serializeSubtitlesToSrt,
  serializeSubtitlesToVtt,
  sortAndNormalizeSubtitleCues,
  splitSubtitleCueAtMidpoint,
} from '../../utils/subtitleUtils';
import {
  AudioTranscriptionProgress,
  WhisperQualityPreset,
  transcribeTimelineAudioSlices,
} from '../../utils/whisperSubtitleTranscriber';

type SubtitleCreatorTab = 'vad' | 'manual' | 'live';

export interface ScriptSubtitleSyncStatus {
  phase: 'idle' | 'syncing_vad' | 'loading_model' | 'transcribing' | 'done' | 'error';
  mode?: 'vad' | 'ai';
  progressPct?: number;
  detail?: string;
  cueCount?: number;
}

export interface VadAudioSourceInfo {
  label: string;
  hasAudio: boolean;
  totalDurationSec: number;
  cacheKey?: string;
  detectSpeechSegments: (
    options: VadAnalysisOptions
  ) => Promise<Array<{ startSec: number; endSec: number }>>;
  detectEnergyValleys?: () => Promise<number[]>;
  extractTimelineAudioSlices?: () => Promise<TimelineAudioSlice[]>;
}

interface SubtitleStudioDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cues: SubtitleCue[];
  onChangeCues: (nextCues: SubtitleCue[]) => void;
  style: SubtitleStyleConfig;
  onChangeStyle: (patch: Partial<SubtitleStyleConfig>) => void;
  currentTimeSec: number;
  totalDurationSec: number;
  onSeek: (sec: number) => void;
  vadAudioSource: VadAudioSourceInfo;
  onLiveInterimTextChange?: (interimText: string) => void;
  defaultScriptText?: string;
  onSyncScriptToSubtitles?: (
    scriptText: string,
    mode: 'auto' | 'vad' | 'ai',
    opts?: {
      vadOptions?: VadAnalysisOptions;
      whisperQuality?: WhisperQualityPreset;
    }
  ) => Promise<void> | void;
  onCacheRecognizedCues?: (cues: SubtitleCue[]) => void;
  hasCachedAiWords?: boolean;
  scriptSyncStatus?: ScriptSubtitleSyncStatus;
  onCancelScriptSync?: () => void;
  autoSyncOnPaste?: boolean;
  onToggleAutoSyncOnPaste?: () => void;
}

interface CueTimeFieldProps {
  valueSec: number;
  ariaLabel: string;
  onCommit: (nextSec: number) => void;
}

const CueTimeField: React.FC<CueTimeFieldProps> = ({
  valueSec,
  ariaLabel,
  onCommit,
}) => {
  const [draft, setDraft] = useState(() => formatSubtitleCompactTime(valueSec));
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (!editing) {
      setDraft(formatSubtitleCompactTime(valueSec));
    }
  }, [valueSec, editing]);

  const commit = () => {
    const parsed = parseSubtitleTimestamp(draft);
    if (parsed !== null && parsed >= 0) {
      onCommit(Number(parsed.toFixed(3)));
      setDraft(formatSubtitleCompactTime(parsed));
    } else {
      setDraft(formatSubtitleCompactTime(valueSec));
    }
  };

  return (
    <input
      type="text"
      aria-label={ariaLabel}
      value={draft}
      onFocus={() => setEditing(true)}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => {
        setEditing(false);
        commit();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur();
      }}
      className="w-[62px] h-7 px-1.5 rounded-lg studio-input-inset text-center font-mono text-[10.5px] font-bold text-[#1F2421] tabular-nums"
    />
  );
};

export const SubtitleStudioDrawer: React.FC<SubtitleStudioDrawerProps> = ({
  isOpen,
  onClose,
  cues,
  onChangeCues,
  style,
  onChangeStyle,
  currentTimeSec,
  totalDurationSec,
  onSeek,
  vadAudioSource,
  onLiveInterimTextChange,
  defaultScriptText = '',
  onSyncScriptToSubtitles,
  onCacheRecognizedCues,
  hasCachedAiWords = false,
  scriptSyncStatus,
  onCancelScriptSync,
  autoSyncOnPaste = true,
  onToggleAutoSyncOnPaste,
}) => {
  const [activeTab, setActiveTab] = useState<SubtitleCreatorTab>('vad');
  const [manualDraftText, setManualDraftText] = useState('');
  const [manualDurationSec, setManualDurationSec] = useState(3);

  // Direct Audio Transcription (Whisper ONNX) State
  const [whisperQuality, setWhisperQuality] = useState<WhisperQualityPreset>('accurate');
  const [isTranscribingAudio, setIsTranscribingAudio] = useState(false);
  const [transcribeProgress, setTranscribeProgress] = useState<AudioTranscriptionProgress | null>(null);
  const [transcribeStatusMsg, setTranscribeStatusMsg] = useState<string | null>(null);
  const [transcribeErrorMsg, setTranscribeErrorMsg] = useState<string | null>(null);
  const transcribeAbortRef = useRef<AbortController | null>(null);

  // VAD & Forced Script Sync State (expanded by default so pasting script is immediate)
  const [showVadScriptPanel, setShowVadScriptPanel] = useState(true);
  const [scriptText, setScriptText] = useState(defaultScriptText);
  const lastSyncedDefaultRef = useRef<string>(defaultScriptText);
  const justPastedScriptRef = useRef<boolean>(false);
  const [vadOptions, setVadOptions] = useState<VadAnalysisOptions>(DEFAULT_VAD_OPTIONS);
  const [isAnalyzingVad, setIsAnalyzingVad] = useState(false);
  const [vadStatusMsg, setVadStatusMsg] = useState<string | null>(null);
  const [vadErrorMsg, setVadErrorMsg] = useState<string | null>(null);

  // Live Web Speech API State
  const speechRecognitionCtor = useMemo(() => getSpeechRecognitionConstructor(), []);
  const isSpeechSupported = Boolean(speechRecognitionCtor);
  const [isListeningLive, setIsListeningLive] = useState(false);
  const [liveInterim, setLiveInterim] = useState('');
  const [liveErrorMsg, setLiveErrorMsg] = useState<string | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const isUserStoppingRef = useRef<boolean>(false);
  const liveSessionStartWallMsRef = useRef<number>(0);
  const liveBaseMediaTimeRef = useRef<number>(0);
  const liveUtteranceStartSecRef = useRef<number>(0);
  const cuesRef = useRef<SubtitleCue[]>(cues);
  cuesRef.current = cues;
  const currentTimeRef = useRef<number>(currentTimeSec);
  currentTimeRef.current = currentTimeSec;

  // Offset & Import/Export State
  const [customOffsetInput, setCustomOffsetInput] = useState('0.5');
  const [ioNotice, setIoNotice] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const prevDefault = lastSyncedDefaultRef.current;
    lastSyncedDefaultRef.current = defaultScriptText;
    if (
      defaultScriptText &&
      (!scriptText.trim() || scriptText.trim() === prevDefault.trim())
    ) {
      setScriptText(defaultScriptText);
    }
  }, [defaultScriptText]);

  // Cleanup active mic recognition & transcription abort controller when unmounting or closing
  useEffect(() => {
    return () => {
      isUserStoppingRef.current = true;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.onend = null;
          recognitionRef.current.stop();
        } catch {}
        recognitionRef.current = null;
      }
      transcribeAbortRef.current?.abort();
      onLiveInterimTextChange?.('');
    };
  }, []);

  useEffect(() => {
    if (!isOpen && isListeningLive) {
      stopLiveCapture();
    }
  }, [isOpen]);

  // Restart active speech recognition seamlessly when user switches FR <-> EN
  const prevLangRef = useRef<SubtitleLanguage>(style.language);
  useEffect(() => {
    if (prevLangRef.current !== style.language) {
      prevLangRef.current = style.language;
      if (isListeningLive) {
        stopLiveCapture();
        setTimeout(() => {
          startLiveCapture();
        }, 120);
      }
    }
  }, [style.language, isListeningLive]);

  const activeIds = useMemo(
    () => new Set(findActiveSubtitleCues(cues, currentTimeSec).map((c) => c.id)),
    [cues, currentTimeSec]
  );

  // =========================================================================
  // LIVE WEB SPEECH API CAPTURE
  // =========================================================================
  const stopLiveCapture = () => {
    isUserStoppingRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
    setIsListeningLive(false);
    setLiveInterim('');
    onLiveInterimTextChange?.('');
  };

  const startLiveCapture = () => {
    if (!speechRecognitionCtor) {
      setLiveErrorMsg(
        'Votre navigateur ne supporte pas la reconnaissance vocale Web Speech API (utilisez Chrome, Edge ou Safari, ou passez sur Auto Script / Manuel).'
      );
      return;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }

    isUserStoppingRef.current = false;
    setLiveErrorMsg(null);
    const recognition = new speechRecognitionCtor();
    recognition.lang = style.language;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    liveSessionStartWallMsRef.current = performance.now();
    liveBaseMediaTimeRef.current = currentTimeRef.current;
    liveUtteranceStartSecRef.current = currentTimeRef.current;

    recognition.onstart = () => {
      setIsListeningLive(true);
      onChangeStyle({ enabled: true });
    };

    recognition.onresult = (event) => {
      let interimBuf = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const transcript = (res[0]?.transcript || '').trim();
        if (!transcript) continue;

        const elapsedWallSec = (performance.now() - liveSessionStartWallMsRef.current) / 1000;
        const estimatedNow =
          currentTimeRef.current > liveBaseMediaTimeRef.current + 0.15
            ? currentTimeRef.current
            : liveBaseMediaTimeRef.current + elapsedWallSec;

        if (res.isFinal) {
          const startSec = Number(
            Math.max(0, Math.min(liveUtteranceStartSecRef.current, estimatedNow - 0.35)).toFixed(3)
          );
          const endSec = Number(Math.max(startSec + 0.8, estimatedNow).toFixed(3));
          const newCue: SubtitleCue = {
            id: createSubtitleCueId(),
            startSec,
            endSec,
            text: transcript,
          };
          onChangeCues(sortAndNormalizeSubtitleCues([...cuesRef.current, newCue]));
          liveUtteranceStartSecRef.current = endSec;
          setLiveInterim('');
          onLiveInterimTextChange?.('');
        } else {
          if (!interimBuf) {
            liveUtteranceStartSecRef.current = Math.max(0, estimatedNow);
          }
          interimBuf += (interimBuf ? ' ' : '') + transcript;
        }
      }

      if (interimBuf) {
        setLiveInterim(interimBuf);
        onLiveInterimTextChange?.(interimBuf);
      }
    };

    recognition.onerror = (ev) => {
      if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
        isUserStoppingRef.current = true;
        setLiveErrorMsg(
          'Accès au microphone refusé (ou bloqué dans cet aperçu intégré). Autorisez le micro, ouvrez dans un nouvel onglet, ou utilisez Auto Script (VAD) sur votre audio importé.'
        );
        stopLiveCapture();
      } else if (ev.error === 'audio-capture') {
        isUserStoppingRef.current = true;
        setLiveErrorMsg(
          'Aucun microphone détecté sur cet appareil. Utilisez Auto Script (VAD) ou le mode Manuel.'
        );
        stopLiveCapture();
      } else if (ev.error === 'network') {
        isUserStoppingRef.current = true;
        setLiveErrorMsg(
          'Service de dictée vocale du navigateur inaccessible (réseau/navigateur). Utilisez Auto Script (VAD) qui fonctionne 100 % hors ligne sur votre fichier.'
        );
        stopLiveCapture();
      } else if (ev.error === 'no-speech') {
        // Ignore silence timeout quietly; onend will restart if user didn't stop
      } else if (ev.error !== 'aborted') {
        isUserStoppingRef.current = true;
        setLiveErrorMsg(`Capture vocale interrompue (${ev.error}).`);
        stopLiveCapture();
      }
    };

    recognition.onend = () => {
      if (!isUserStoppingRef.current && recognitionRef.current === recognition) {
        try {
          recognition.start();
          return;
        } catch {
          // Fall through to clean stop if browser prevents immediate restart
        }
      }
      setIsListeningLive(false);
      setLiveInterim('');
      onLiveInterimTextChange?.('');
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      isUserStoppingRef.current = true;
      setLiveErrorMsg('Impossible de démarrer le microphone sur cet appareil.');
      setIsListeningLive(false);
    }
  };

  // =========================================================================
  // MANUAL CUE ACTIONS
  // =========================================================================
  const handleAddManualCue = () => {
    const startSec = Number(Math.max(0, currentTimeSec).toFixed(3));
    const maxCap = totalDurationSec > 0 ? totalDurationSec : startSec + manualDurationSec;
    const endSec = Number(
      Math.min(Math.max(startSec + 0.5, maxCap), startSec + manualDurationSec).toFixed(3)
    );
    const nextCue: SubtitleCue = {
      id: createSubtitleCueId(),
      startSec,
      endSec: endSec > startSec + 0.1 ? endSec : Number((startSec + manualDurationSec).toFixed(3)),
      text: manualDraftText.trim() || `Sous-titre ${cues.length + 1}`,
    };
    onChangeCues(sortAndNormalizeSubtitleCues([...cues, nextCue]));
    onChangeStyle({ enabled: true });
    setManualDraftText('');
  };

  const handleUpdateCue = (id: string, patch: Partial<SubtitleCue>) => {
    onChangeCues(
      sortAndNormalizeSubtitleCues(
        cues.map((c) => (c.id === id ? { ...c, ...patch } : c))
      )
    );
  };

  const handleDeleteCue = (id: string) => {
    onChangeCues(cues.filter((c) => c.id !== id));
  };

  const handleSplitCue = (id: string) => {
    onChangeCues(splitSubtitleCueAtMidpoint(cues, id));
  };

  const handleMergeCueWithNext = (id: string) => {
    onChangeCues(mergeSubtitleCueWithNext(cues, id));
  };

  const handleSnapAllCuesToVad = async () => {
    if (!vadAudioSource.hasAudio || cues.length === 0) return;
    setIsAnalyzingVad(true);
    setVadErrorMsg(null);
    try {
      const speechSegments = await vadAudioSource.detectSpeechSegments(vadOptions);
      if (speechSegments.length === 0) {
        setIoNotice('Aucune frontière vocale détectée pour le recadrage.');
        return;
      }
      const refined = refineSubtitleCuesWithVad(cues, speechSegments, 0.38);
      onChangeCues(refined);
      setIoNotice(`${refined.length} segment${refined.length > 1 ? 's' : ''} recalé${refined.length > 1 ? 's' : ''} sur les contours vocaux.`);
    } catch {
      setIoNotice('Impossible de recaler sur la piste audio.');
    } finally {
      setIsAnalyzingVad(false);
    }
  };

  const resolvedStyle = useMemo(() => normalizeSubtitleStyle(style), [style]);

  // =========================================================================
  // DIRECT EXACT AUDIO TRANSCRIPTION (LOCAL WHISPER IN WEB WORKER)
  // =========================================================================
  const handleCancelAudioTranscription = () => {
    transcribeAbortRef.current?.abort();
    transcribeAbortRef.current = null;
    setIsTranscribingAudio(false);
    setTranscribeProgress(null);
  };

  const handleRunDirectAudioTranscription = async () => {
    setTranscribeErrorMsg(null);
    setTranscribeStatusMsg(null);

    if (!vadAudioSource.hasAudio || !vadAudioSource.extractTimelineAudioSlices) {
      setTranscribeErrorMsg(
        'Aucun audio ou vidéo avec piste sonore chargé pour le moment. Importez un fichier audio ou vidéo.'
      );
      return;
    }

    transcribeAbortRef.current?.abort();
    const abortCtrl = new AbortController();
    transcribeAbortRef.current = abortCtrl;

    setIsTranscribingAudio(true);
    setTranscribeProgress({
      stage: 'loading_model',
      progress: 2,
      detail: 'Extraction de la piste audio en cours...',
    });

    try {
      const slices = await vadAudioSource.extractTimelineAudioSlices();
      if (abortCtrl.signal.aborted) return;

      if (!slices || slices.length === 0) {
        setTranscribeErrorMsg(
          'Impossible de lire la piste sonore de ce média. Vérifiez que le fichier contient du son.'
        );
        return;
      }

      onChangeStyle({ enabled: true });
      const generated = await transcribeTimelineAudioSlices({
        slices,
        language: style.language,
        quality: whisperQuality,
        signal: abortCtrl.signal,
        onProgress: (info) => {
          if (!abortCtrl.signal.aborted) {
            setTranscribeProgress(info);
          }
        },
        onPartialCues: (partialCues) => {
          if (!abortCtrl.signal.aborted && partialCues.length > 0) {
            onChangeCues(partialCues);
          }
        },
      });

      if (abortCtrl.signal.aborted) return;

      if (generated.length === 0) {
        setTranscribeErrorMsg(
          'Aucune parole compréhensible détectée dans cette piste audio.'
        );
        return;
      }

      onChangeCues(generated);
      onCacheRecognizedCues?.(generated);
      onChangeStyle({ enabled: true });
      setTranscribeStatusMsg(
        `${generated.length} sous-titre${generated.length > 1 ? 's' : ''} extrait${generated.length > 1 ? 's' : ''} directement de l’audio !`
      );
    } catch (err: unknown) {
      if ((err as { name?: string })?.name === 'AbortError') {
        setTranscribeStatusMsg('Transcription annulée.');
      } else {
        const message =
          err instanceof Error && err.message
            ? err.message
            : 'Erreur lors de la transcription directe de la piste audio.';
        setTranscribeErrorMsg(message);
      }
    } finally {
      if (transcribeAbortRef.current === abortCtrl) {
        transcribeAbortRef.current = null;
      }
      setIsTranscribingAudio(false);
      setTranscribeProgress(null);
    }
  };

  // =========================================================================
  // SCRIPT-TO-AUDIO & VAD ALIGNMENT
  // =========================================================================
  const isExternalSyncBusy =
    scriptSyncStatus?.phase === 'syncing_vad' ||
    scriptSyncStatus?.phase === 'loading_model' ||
    scriptSyncStatus?.phase === 'transcribing';

  const handleRunExactScriptSync = async (overrideText?: string) => {
    const targetScript = (overrideText ?? scriptText).trim();
    setVadErrorMsg(null);
    setVadStatusMsg(null);
    if (!vadAudioSource.hasAudio) {
      setVadErrorMsg(
        'Aucun audio ou vidéo avec piste sonore chargé pour le moment. Importez un audio ou sélectionnez une récitation.'
      );
      return;
    }
    if (!targetScript) {
      setVadErrorMsg('Collez d’abord votre script pour remplir et synchroniser les sous-titres.');
      return;
    }
    if (onSyncScriptToSubtitles) {
      await onSyncScriptToSubtitles(targetScript, 'ai', {
        vadOptions,
        whisperQuality,
      });
      return;
    }
    await handleRunVadAlignment('script', targetScript);
  };

  const handleRunVadAlignment = async (
    mode: 'script' | 'empty_slots',
    overrideText?: string
  ) => {
    const targetScript = overrideText ?? scriptText;
    setVadErrorMsg(null);
    setVadStatusMsg(null);
    if (!vadAudioSource.hasAudio) {
      setVadErrorMsg(
        'Aucun audio ou vidéo avec piste sonore chargé pour le moment. Importez un audio ou sélectionnez une récitation.'
      );
      return;
    }

    if (mode === 'script' && !targetScript.trim()) {
      setVadErrorMsg(
        'Collez votre script ci-dessus ou cliquez sur « Segments vides (VAD) ».'
      );
      return;
    }

    if (mode === 'script' && onSyncScriptToSubtitles) {
      await onSyncScriptToSubtitles(targetScript, 'vad', {
        vadOptions,
        whisperQuality,
      });
      return;
    }

    setIsAnalyzingVad(true);
    try {
      const [speechSegments, energyValleys] = await Promise.all([
        vadAudioSource.detectSpeechSegments(vadOptions),
        vadAudioSource.detectEnergyValleys
          ? vadAudioSource.detectEnergyValleys().catch(() => [])
          : Promise.resolve([]),
      ]);
      const effectiveDur = Math.max(
        totalDurationSec,
        vadAudioSource.totalDurationSec,
        speechSegments[speechSegments.length - 1]?.endSec || 0
      );
      const generated = alignScriptToSpeechSegments(
        mode === 'script' ? targetScript : '',
        speechSegments,
        effectiveDur,
        58,
        { energyValleysSec: energyValleys }
      );

      if (generated.length === 0) {
        setVadErrorMsg(
          'Aucune zone de parole détectée avec ce seuil. Essayez de baisser le seuil de sensibilité.'
        );
        return;
      }

      onChangeCues(generated);
      onChangeStyle({ enabled: true });
      setVadStatusMsg(
        speechSegments.length > 0
          ? `${speechSegments.length} zone${speechSegments.length > 1 ? 's' : ''} de parole détectée${speechSegments.length > 1 ? 's' : ''} • ${generated.length} segment${generated.length > 1 ? 's' : ''} synchronisé${generated.length > 1 ? 's' : ''}`
          : `${generated.length} segment${generated.length > 1 ? 's' : ''} réparti${generated.length > 1 ? 's' : ''} sur la durée totale (baissez le seuil pour affiner sur la voix)`
      );
    } catch {
      setVadErrorMsg('Erreur lors de l’analyse mathématique de l’enveloppe audio.');
    } finally {
      setIsAnalyzingVad(false);
    }
  };

  // =========================================================================
  // IMPORT / EXPORT (.SRT / .VTT)
  // =========================================================================
  const handleExportFormat = (fmt: 'srt' | 'vtt') => {
    if (cues.length === 0) {
      setIoNotice('Ajoutez au moins un segment avant d’exporter.');
      return;
    }
    const content =
      fmt === 'srt' ? serializeSubtitlesToSrt(cues) : serializeSubtitlesToVtt(cues);
    const mime = fmt === 'srt' ? 'application/x-subrip;charset=utf-8' : 'text/vtt;charset=utf-8';
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const langTag =
      SUBTITLE_LANGUAGE_OPTIONS.find((l) => l.code === style.language)?.trackLang || 'fr';
    const filename = `sous-titres-${langTag}.${fmt}`;
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      try {
        a.remove();
        URL.revokeObjectURL(url);
      } catch {}
    }, 1000);
    setIoNotice(`Fichier ${filename} exporté.`);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseSubtitleFileContent(text);
      if (parsed.cues.length === 0) {
        setIoNotice('Aucun segment valide trouvé dans ce fichier .srt / .vtt.');
        return;
      }
      onChangeCues(parsed.cues);
      onChangeStyle({ enabled: true });
      setIoNotice(
        `${parsed.cues.length} segment${parsed.cues.length > 1 ? 's' : ''} importé${parsed.cues.length > 1 ? 's' : ''} (${parsed.format.toUpperCase()}).`
      );
    } catch {
      setIoNotice('Impossible de lire ce fichier de sous-titres.');
    }
  };

  if (!isOpen) return null;

  return (
    <div
      data-testid="subtitle-studio-drawer"
      className="fixed inset-0 z-[10080] flex justify-end bg-black/35 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-label="Sous-titres & Synchronisation"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:w-[440px] md:w-[480px] h-full studio-paper-canvas border-l border-[#CECBC2] shadow-[0_20px_60px_rgba(17,22,19,0.35)] flex flex-col overflow-hidden text-[#1F2421]"
      >
        {/* Header */}
        <div className="shrink-0 px-4 py-3 border-b border-[#CECBC2] bg-[#EAE8E1]/95 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl studio-pill-mint flex items-center justify-center shrink-0">
              <Captions className="w-4 h-4 text-[#1E3A8A]" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#1F2421] flex items-center gap-2 truncate">
                <span>Sous-titres</span>
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#1D4ED8] tabular-nums">
                  {cues.length}
                </span>
              </div>
              <div className="text-[10.5px] text-[#565C58] truncate">
                Extraction vocale directe • FR / EN • SRT &amp; VTT
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              data-testid="subtitle-visibility-toggle"
              aria-pressed={style.enabled}
              onClick={() => onChangeStyle({ enabled: !style.enabled })}
              className={`h-8 px-2.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-all ${
                style.enabled ? 'studio-pill-mint' : 'studio-pill-raised text-[#565C58]'
              }`}
              title={style.enabled ? 'Masquer les sous-titres' : 'Afficher les sous-titres'}
            >
              {style.enabled ? (
                <Eye className="w-3.5 h-3.5" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" />
              )}
              <span>{style.enabled ? 'Actifs' : 'Masqués'}</span>
            </button>

            <button
              type="button"
              data-testid="subtitle-drawer-close-btn"
              onClick={onClose}
              aria-label="Fermer le panneau des sous-titres"
              className="w-8 h-8 rounded-full studio-pill-raised flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar p-4 space-y-4">
          {/* Language + Mode Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-[#1F2421] inline-flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <span>Langue</span>
              </span>
              <div
                role="group"
                aria-label="Langue des sous-titres"
                className="flex items-center gap-1 p-0.5 rounded-full studio-well-inset"
              >
                {SUBTITLE_LANGUAGE_OPTIONS.map((lang) => {
                  const active = style.language === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      data-testid={`subtitle-lang-${lang.code}`}
                      onClick={() => onChangeStyle({ language: lang.code as SubtitleLanguage })}
                      className={`h-6 px-2.5 rounded-full text-[10.5px] font-bold cursor-pointer transition-all ${
                        active ? 'studio-pill-mint' : 'text-[#4F5551] hover:text-[#1F2421]'
                      }`}
                    >
                      {lang.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Méthode de sous-titrage"
              className="grid grid-cols-3 gap-1 p-1 rounded-full studio-well-inset text-[11px] font-bold"
            >
              {(
                [
                  { id: 'vad', label: "Depuis l'audio", icon: AudioLines },
                  { id: 'manual', label: 'Manuel', icon: Plus },
                  { id: 'live', label: 'En direct', icon: Mic },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-testid={`subtitle-tab-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    className={`h-8 px-2 rounded-full inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all truncate ${
                      active ? 'studio-pill-mint' : 'text-[#4F5551] hover:text-[#1F2421]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* TAB 1: MANUAL SUBTITLING */}
          {activeTab === 'manual' && (
            <section
              data-testid="subtitle-panel-manual"
              className="rounded-2xl studio-surface-raised p-3 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#1F2421]">
                  Ajouter un sous-titre à {formatSubtitleCompactTime(currentTimeSec)}
                </span>
                <div className="flex items-center gap-1">
                  {[2, 3, 4, 5].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setManualDurationSec(sec)}
                      className={`h-6 px-2 rounded-full text-[10px] font-bold cursor-pointer ${
                        manualDurationSec === sec
                          ? 'studio-pill-mint'
                          : 'studio-pill-raised text-[#565C58]'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-2">
                <textarea
                  rows={2}
                  data-testid="subtitle-manual-input"
                  value={manualDraftText}
                  onChange={(e) => setManualDraftText(e.target.value)}
                  placeholder="Saisissez le texte du sous-titre (ou laissez vide puis éditez)..."
                  className="flex-1 min-h-[54px] px-3 py-2 rounded-xl studio-input-inset text-xs text-[#1F2421] resize-y"
                />
                <button
                  type="button"
                  data-testid="subtitle-manual-add-btn"
                  onClick={handleAddManualCue}
                  className="h-10 px-3 rounded-xl studio-pill-mint text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Ajouter</span>
                </button>
              </div>
            </section>
          )}

          {/* TAB 2: SCRIPT-TO-AUDIO SYNC & DIRECT AUDIO TRANSCRIPTION */}
          {activeTab === 'vad' && (
            <section
              data-testid="subtitle-panel-vad"
              className="rounded-2xl studio-surface-raised p-3 space-y-3"
            >
              {/* Primary Card 1: Script Pasted on Video / Drawer -> Auto-Fill Subtitles at Exact Audio Moments */}
              <div>
                <button
                  type="button"
                  data-testid="subtitle-toggle-vad-script-btn"
                  onClick={() => setShowVadScriptPanel((prev) => !prev)}
                  className="w-full flex items-center justify-between gap-2 py-0.5 text-xs font-bold text-[#1F2421] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#1D4ED8]" />
                    <span>Coller le script → Remplir les sous-titres sur l’audio</span>
                  </span>
                  {showVadScriptPanel ? (
                    <ChevronUp className="w-3.5 h-3.5 shrink-0 text-[#565C58]" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 shrink-0 text-[#565C58]" />
                  )}
                </button>

                {showVadScriptPanel && (
                  <div className="mt-2.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10.5px] text-[#565C58] leading-snug">
                        Collez votre texte ici (ou dans la partie vidéo) pour placer chaque phrase au bon moment de la voix.
                      </span>
                      <div className="flex items-center gap-1.5 ml-auto">
                        {defaultScriptText.trim() && scriptText.trim() !== defaultScriptText.trim() && (
                          <button
                            type="button"
                            onClick={() => setScriptText(defaultScriptText)}
                            className="h-6 px-2 rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-[10px] font-bold hover:bg-[#DBEAFE] cursor-pointer whitespace-nowrap"
                          >
                            Charger texte vidéo
                          </button>
                        )}
                        {onToggleAutoSyncOnPaste && (
                          <button
                            type="button"
                            data-testid="subtitle-auto-sync-paste-toggle"
                            aria-pressed={autoSyncOnPaste}
                            onClick={onToggleAutoSyncOnPaste}
                            className={`h-6 px-2 rounded-full text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer transition-all ${
                              autoSyncOnPaste
                                ? 'studio-pill-mint'
                                : 'studio-pill-raised text-[#565C58]'
                            }`}
                          >
                            {autoSyncOnPaste && <Check className="w-2.5 h-2.5" />}
                            <span>Auto au collage</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <textarea
                      rows={4}
                      data-testid="subtitle-vad-script-input"
                      value={scriptText}
                      onPaste={() => {
                        justPastedScriptRef.current = true;
                      }}
                      onChange={(e) => {
                        const nextVal = e.target.value;
                        setScriptText(nextVal);
                        if (justPastedScriptRef.current) {
                          justPastedScriptRef.current = false;
                          if (autoSyncOnPaste && vadAudioSource.hasAudio && nextVal.trim().length >= 3) {
                            if (onSyncScriptToSubtitles) {
                              void onSyncScriptToSubtitles(nextVal, 'auto', {
                                vadOptions,
                                whisperQuality,
                              });
                            } else {
                              void handleRunVadAlignment('script', nextVal);
                            }
                          }
                        }
                      }}
                      placeholder="Collez ici tout le script de votre vidéo : chaque phrase et chaque mot seront placés au bon moment de l’audio..."
                      className="w-full min-h-[86px] max-h-[200px] px-3 py-2 rounded-xl studio-input-inset text-xs text-[#1F2421] leading-relaxed resize-y"
                    />

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        data-testid="subtitle-sync-script-exact-btn"
                        disabled={isExternalSyncBusy || isAnalyzingVad || !vadAudioSource.hasAudio || !scriptText.trim()}
                        onClick={() => handleRunExactScriptSync()}
                        className="flex-1 h-9 px-3 rounded-xl studio-pill-mint text-[11.5px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {isExternalSyncBusy && scriptSyncStatus?.mode === 'ai' ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                            <span>Alignement vocal ({scriptSyncStatus.progressPct ?? 0}%)...</span>
                          </>
                        ) : (
                          <>
                            <Wand2 className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {hasCachedAiWords
                                ? 'Caler mot à mot (Instantané)'
                                : 'Caler mot à mot (Audio + Script)'}
                            </span>
                          </>
                        )}
                      </button>

                      {isExternalSyncBusy && onCancelScriptSync && (
                        <button
                          type="button"
                          onClick={onCancelScriptSync}
                          className="h-9 px-2.5 rounded-xl bg-[#FCE8E6] border border-[#DC2626]/25 text-[#991B1B] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <Square className="w-3 h-3 fill-current" />
                          <span>Annuler</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        data-testid="subtitle-vad-sync-script-btn"
                        disabled={isAnalyzingVad || isExternalSyncBusy || !vadAudioSource.hasAudio}
                        onClick={() => handleRunVadAlignment('script')}
                        className="h-8 px-3 rounded-xl studio-pill-raised text-[11px] font-bold text-[#1F2421] inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <Activity className="w-3.5 h-3.5 shrink-0 text-[#1D4ED8]" />
                        <span>{isAnalyzingVad ? 'Analyse...' : 'Calage rapide (Pauses)'}</span>
                      </button>

                      <button
                        type="button"
                        data-testid="subtitle-vad-empty-slots-btn"
                        disabled={isAnalyzingVad || isExternalSyncBusy || !vadAudioSource.hasAudio}
                        onClick={() => handleRunVadAlignment('empty_slots')}
                        className="h-8 px-3 rounded-xl studio-pill-raised text-[11px] font-bold text-[#1F2421] inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <Scissors className="w-3.5 h-3.5 shrink-0 text-[#1D4ED8]" />
                        <span>Segments vides (VAD)</span>
                      </button>
                    </div>

                    {isExternalSyncBusy &&
                      scriptSyncStatus?.mode === 'ai' &&
                      typeof scriptSyncStatus.progressPct === 'number' && (
                        <div className="rounded-xl studio-input-inset p-2 space-y-1">
                          <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold text-[#1F2421]">
                            <span className="truncate">{scriptSyncStatus.detail}</span>
                            <span className="font-mono tabular-nums text-[#1D4ED8]">
                              {scriptSyncStatus.progressPct}%
                            </span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-[#D8D5CD] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#1D4ED8] transition-all duration-200"
                              style={{ width: `${Math.max(4, Math.min(100, scriptSyncStatus.progressPct))}%` }}
                            />
                          </div>
                        </div>
                      )}

                    <div className="grid grid-cols-2 gap-2.5 pt-0.5">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-semibold text-[#565C58]">
                          <span>Seuil parole</span>
                          <span className="font-mono text-[#1F2421] tabular-nums">
                            {Math.round(vadOptions.threshold * 100)}%
                          </span>
                        </div>
                        <input
                          type="range"
                          aria-label="Seuil de détection vocale"
                          min={0.01}
                          max={0.22}
                          step={0.005}
                          value={vadOptions.threshold}
                          onChange={(e) =>
                            setVadOptions((prev) => ({
                              ...prev,
                              threshold: Number(e.target.value),
                            }))
                          }
                          className="w-full studio-range-mint cursor-pointer"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-semibold text-[#565C58]">
                          <span>Durée min</span>
                          <span className="font-mono text-[#1F2421] tabular-nums">
                            {vadOptions.minSpeechSec.toFixed(2)}s
                          </span>
                        </div>
                        <input
                          type="range"
                          aria-label="Durée minimale d'un segment parlé"
                          min={0.15}
                          max={1.2}
                          step={0.05}
                          value={vadOptions.minSpeechSec}
                          onChange={(e) =>
                            setVadOptions((prev) => ({
                              ...prev,
                              minSpeechSec: Number(e.target.value),
                              minSilenceSec: Number(e.target.value),
                            }))
                          }
                          className="w-full studio-range-mint cursor-pointer"
                        />
                      </div>
                    </div>

                    {(vadStatusMsg || (scriptSyncStatus?.phase === 'done' && scriptSyncStatus.detail)) && (
                      <div className="rounded-xl px-3 py-2 bg-[#EFF6FF] border border-[#1D4ED8]/25 text-[#1E3A8A] text-[11px] font-semibold flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        <span>{vadStatusMsg || scriptSyncStatus?.detail}</span>
                      </div>
                    )}

                    {(vadErrorMsg || (scriptSyncStatus?.phase === 'error' && scriptSyncStatus.detail)) && (
                      <div className="rounded-xl px-3 py-2 bg-[#FCE8E6] border border-[#DC2626]/25 text-[#991B1B] text-[11px] font-semibold flex items-start gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{vadErrorMsg || scriptSyncStatus?.detail}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Card 2: Direct Speech-to-Text without Script (Whisper ONNX) */}
              <div className="pt-2.5 border-t border-[#D4D1C8] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-[#1F2421] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#1D4ED8]" />
                    <span>Ou transcrire sans script depuis l’audio</span>
                  </div>
                  <span className="text-[10.5px] font-semibold text-[#1D4ED8] truncate max-w-[140px]">
                    {vadAudioSource.hasAudio ? vadAudioSource.label : 'Aucun audio'}
                  </span>
                </div>

                {!vadAudioSource.hasAudio ? (
                  <div className="rounded-xl px-3 py-2 bg-[#FFF8EB] border border-[#D4A373]/40 text-[#784A14] text-[11px] leading-relaxed">
                    Importez d’abord un audio ou une vidéo avec piste sonore (dans <strong>Note Audio</strong> ou <strong>Modèle &amp; Fond</strong>) pour extraire automatiquement les paroles.
                  </div>
                ) : (
                  <p className="text-[11px] text-[#565C58] leading-relaxed">
                    Écoute la piste audio ({formatSubtitleCompactTime(vadAudioSource.totalDurationSec)}) et écrit les sous-titres automatiquement en <strong>{style.language.startsWith('en') ? 'anglais' : 'français'}</strong>.
                  </p>
                )}

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10.5px] font-semibold text-[#565C58]">Précision</span>
                  <div className="flex items-center gap-1 p-0.5 rounded-full studio-well-inset text-[10.5px] font-bold">
                    <button
                      type="button"
                      disabled={isTranscribingAudio}
                      onClick={() => setWhisperQuality('accurate')}
                      className={`h-6 px-2.5 rounded-full cursor-pointer transition-all ${
                        whisperQuality === 'accurate' ? 'studio-pill-mint' : 'text-[#565C58]'
                      }`}
                    >
                      Précis (Base)
                    </button>
                    <button
                      type="button"
                      disabled={isTranscribingAudio}
                      onClick={() => setWhisperQuality('fast')}
                      className={`h-6 px-2.5 rounded-full cursor-pointer transition-all ${
                        whisperQuality === 'fast' ? 'studio-pill-mint' : 'text-[#565C58]'
                      }`}
                    >
                      Rapide (Tiny)
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="subtitle-auto-transcribe-btn"
                    disabled={isTranscribingAudio || !vadAudioSource.hasAudio}
                    onClick={handleRunDirectAudioTranscription}
                    className="flex-1 h-9 px-4 rounded-xl studio-pill-raised text-xs font-bold text-[#1F2421] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isTranscribingAudio ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin shrink-0 text-[#1D4ED8]" />
                        <span>Transcription en cours...</span>
                      </>
                    ) : (
                      <>
                        <AudioLines className="w-4 h-4 shrink-0 text-[#1D4ED8]" />
                        <span>Transcrire l’audio exactement</span>
                      </>
                    )}
                  </button>

                  {isTranscribingAudio && (
                    <button
                      type="button"
                      data-testid="subtitle-auto-transcribe-cancel-btn"
                      onClick={handleCancelAudioTranscription}
                      className="h-9 px-3 rounded-xl bg-[#FCE8E6] border border-[#DC2626]/25 text-[#991B1B] text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span>Annuler</span>
                    </button>
                  )}
                </div>

                {isTranscribingAudio && transcribeProgress && (
                  <div className="rounded-xl studio-input-inset p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold text-[#1F2421]">
                      <span className="truncate">{transcribeProgress.detail}</span>
                      <span className="font-mono tabular-nums text-[#1D4ED8]">
                        {transcribeProgress.progress}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#D8D5CD] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#1D4ED8] transition-all duration-200"
                        style={{ width: `${Math.max(4, Math.min(100, transcribeProgress.progress))}%` }}
                      />
                    </div>
                  </div>
                )}

                {transcribeStatusMsg && (
                  <div className="rounded-xl px-3 py-2 bg-[#EFF6FF] border border-[#1D4ED8]/25 text-[#1E3A8A] text-[11px] font-semibold flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>{transcribeStatusMsg}</span>
                  </div>
                )}

                {transcribeErrorMsg && (
                  <div className="rounded-xl px-3 py-2 bg-[#FCE8E6] border border-[#DC2626]/25 text-[#991B1B] text-[11px] font-semibold flex items-start gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{transcribeErrorMsg}</span>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* TAB 3: LIVE WEB SPEECH API */}
          {activeTab === 'live' && (
            <section
              data-testid="subtitle-panel-live"
              className="rounded-2xl studio-surface-raised p-3 space-y-2.5"
            >
              <div className="text-xs font-bold text-[#1F2421] flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5">
                  <Mic className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  <span>Capture en direct (Web Speech API)</span>
                </span>
                <span className="text-[10.5px] font-mono text-[#565C58]">
                  {style.language}
                </span>
              </div>

              {!isSpeechSupported ? (
                <div
                  data-testid="subtitle-live-unsupported"
                  className="rounded-xl px-3 py-2.5 bg-[#FFF8EB] border border-[#D4A373]/40 text-[#784A14] text-[11.5px] leading-relaxed"
                >
                  La reconnaissance vocale en direct n’est pas disponible sur ce navigateur. Utilisez{' '}
                  <strong>Auto Script</strong> (analyse sonore locale) ou le mode{' '}
                  <strong>Manuel</strong>.
                </div>
              ) : (
                <>
                  <p className="text-[11px] text-[#565C58] leading-relaxed">
                    Transcrit le flux microphone en temps réel en français ou anglais avec horodatage
                    automatique (sans IA ni clé API). Pour synchroniser directement un fichier déjà
                    importé sans micro, utilisez l’onglet <strong>Auto Script</strong>.
                  </p>

                  <button
                    type="button"
                    data-testid="subtitle-live-capture-btn"
                    onClick={() => (isListeningLive ? stopLiveCapture() : startLiveCapture())}
                    className={`w-full h-10 px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all ${
                      isListeningLive
                        ? 'bg-[#DC2626] text-white shadow-sm'
                        : 'studio-pill-mint'
                    }`}
                  >
                    {isListeningLive ? (
                      <>
                        <MicOff className="w-4 h-4 animate-pulse" />
                        <span>Arrêter les sous-titres en direct</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-4 h-4" />
                        <span>Sous-titres en direct</span>
                      </>
                    )}
                  </button>

                  {isListeningLive && (
                    <div className="rounded-xl studio-input-inset px-3 py-2 text-xs text-[#1F2421] min-h-[40px]">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-[#1D4ED8] block mb-0.5">
                        Écoute active ({style.language})...
                      </span>
                      <span className="italic opacity-80">
                        {liveInterim || 'Parlez dans le microphone...'}
                      </span>
                    </div>
                  )}
                </>
              )}

              {liveErrorMsg && (
                <div className="rounded-xl px-3 py-2 bg-[#FCE8E6] border border-[#DC2626]/25 text-[#991B1B] text-[11px] font-semibold flex items-start gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{liveErrorMsg}</span>
                </div>
              )}
            </section>
          )}

          {/* STYLE CUSTOMIZATION + 13 DESIGN TEMPLATES */}
          <section
            data-testid="subtitle-appearance-section"
            className="rounded-2xl studio-surface-raised p-3 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold text-[#1F2421] flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <span>Modèles &amp; Apparence des sous-titres</span>
              </div>
              <button
                type="button"
                aria-pressed={style.burnIntoExport}
                onClick={() => onChangeStyle({ burnIntoExport: !style.burnIntoExport })}
                className={`h-6 px-2.5 rounded-full text-[10px] font-bold cursor-pointer transition-all ${
                  style.burnIntoExport ? 'studio-pill-mint' : 'studio-pill-raised text-[#565C58]'
                }`}
              >
                {style.burnIntoExport ? 'Inclus dans MP4' : 'Aperçu seul'}
              </button>
            </div>

            {/* 13 Visual Design Templates */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[10.5px] font-semibold text-[#565C58]">
                <span className="inline-flex items-center gap-1">
                  <Palette className="w-3 h-3 text-[#1D4ED8]" />
                  <span>Modèles design ({SUBTITLE_DESIGN_TEMPLATES.length})</span>
                </span>
                <span className="text-[10px] font-bold text-[#1D4ED8]">
                  {resolvedStyle.template.name}
                </span>
              </div>
              <div
                data-testid="subtitle-design-templates-grid"
                className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-[210px] overflow-y-auto pr-0.5"
              >
                {SUBTITLE_DESIGN_TEMPLATES.map((tpl) => {
                  const selected = resolvedStyle.templateId === tpl.id;
                  const isTransparent = tpl.bgColor === 'transparent';
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      data-testid={`subtitle-template-${tpl.id}`}
                      onClick={() =>
                        onChangeStyle(
                          applySubtitleDesignTemplate(style, tpl.id as SubtitleDesignTemplateId)
                        )
                      }
                      className={`text-left rounded-xl p-2 border transition-all cursor-pointer space-y-1 ${
                        selected
                          ? 'bg-[#EFF6FF] border-[#2563EB] ring-2 ring-[#2563EB]/25'
                          : 'bg-[#F4F2EC] border-[#CECBC2] hover:border-[#2563EB]/45'
                      }`}
                    >
                      <div
                        style={{
                          backgroundColor: isTransparent ? '#1E293B' : tpl.bgColor,
                          borderColor: tpl.bgBorderColor || 'rgba(255,255,255,0.12)',
                          borderLeft: tpl.leftStripeColor
                            ? `3px solid ${tpl.leftStripeColor}`
                            : undefined,
                        }}
                        className="h-7 rounded-lg border px-1.5 flex items-center justify-center gap-1 overflow-hidden"
                      >
                        <span
                          style={{ color: tpl.textColor }}
                          className={`text-[9.5px] font-bold truncate ${
                            tpl.uppercase ? 'uppercase' : ''
                          }`}
                        >
                          Mot
                        </span>
                        <span
                          style={{
                            color:
                              tpl.animationStyle === 'karaoke_highlight'
                                ? '#FFFFFF'
                                : tpl.accentColor,
                            backgroundColor:
                              tpl.animationStyle === 'karaoke_highlight'
                                ? tpl.accentColor
                                : 'transparent',
                          }}
                          className="text-[9.5px] font-bold px-1 rounded truncate"
                        >
                          Actif
                        </span>
                      </div>
                      <div className="text-[10px] font-bold text-[#1F2421] truncate leading-tight">
                        {tpl.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size + Contrast */}
            <div className="grid grid-cols-3 gap-2 pt-1 border-t border-[#D4D1C8]">
              <div className="space-y-1">
                <div className="text-[10px] font-semibold text-[#565C58]">Taille</div>
                <div className="grid grid-cols-3 gap-0.5 p-0.5 rounded-full studio-well-inset text-[10px] font-bold">
                  {(
                    [
                      { id: 'sm', label: 'S' },
                      { id: 'md', label: 'M' },
                      { id: 'lg', label: 'L' },
                    ] as Array<{ id: SubtitleFontSize; label: string }>
                  ).map((sz) => (
                    <button
                      key={sz.id}
                      type="button"
                      onClick={() => onChangeStyle({ fontSize: sz.id })}
                      className={`h-6 rounded-full cursor-pointer ${
                        style.fontSize === sz.id ? 'studio-pill-mint' : 'text-[#565C58]'
                      }`}
                    >
                      {sz.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1 col-span-2">
                <div className="text-[10px] font-semibold text-[#565C58]">Contraste</div>
                <div className="grid grid-cols-3 gap-0.5 p-0.5 rounded-full studio-well-inset text-[10px] font-bold">
                  {(
                    [
                      { id: 'high', label: 'Élevé' },
                      { id: 'soft', label: 'Doux' },
                      { id: 'outline', label: 'Contour' },
                    ] as Array<{ id: SubtitleContrastStyle; label: string }>
                  ).map((ct) => (
                    <button
                      key={ct.id}
                      type="button"
                      onClick={() => onChangeStyle({ contrast: ct.id })}
                      className={`h-6 rounded-full cursor-pointer truncate px-1 ${
                        style.contrast === ct.id ? 'studio-pill-mint' : 'text-[#565C58]'
                      }`}
                    >
                      {ct.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Font Family */}
            <div className="space-y-1">
              <div className="text-[10px] font-semibold text-[#565C58] inline-flex items-center gap-1">
                <Type className="w-3 h-3 text-[#1D4ED8]" />
                <span>Police</span>
              </div>
              <div className="grid grid-cols-5 gap-1 p-0.5 rounded-full studio-well-inset text-[10px] font-bold">
                {(
                  [
                    { id: 'sans', label: 'Sans' },
                    { id: 'rounded', label: 'Rond' },
                    { id: 'serif', label: 'Sérif' },
                    { id: 'editorial', label: 'Édito' },
                    { id: 'mono', label: 'Mono' },
                  ] as Array<{ id: SubtitleFontFamily; label: string }>
                ).map((ff) => (
                  <button
                    key={ff.id}
                    type="button"
                    onClick={() => onChangeStyle({ fontFamily: ff.id })}
                    className={`h-6 rounded-full cursor-pointer truncate px-1 ${
                      resolvedStyle.fontFamily === ff.id ? 'studio-pill-mint' : 'text-[#565C58]'
                    }`}
                  >
                    {ff.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Animation Mode */}
            <div className="space-y-1">
              <div className="text-[10px] font-semibold text-[#565C58]">Animation mot par mot</div>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl studio-well-inset text-[10px] font-bold">
                {(
                  [
                    { id: 'karaoke_highlight', label: 'Karaoké bloc' },
                    { id: 'karaoke_fill', label: 'Karaoké texte' },
                    { id: 'pop', label: 'Pop actif' },
                    { id: 'fade', label: 'Fondu' },
                    { id: 'slide_up', label: 'Glissement' },
                    { id: 'none', label: 'Statique' },
                  ] as Array<{ id: SubtitleAnimationStyle; label: string }>
                ).map((anim) => (
                  <button
                    key={anim.id}
                    type="button"
                    onClick={() => onChangeStyle({ animationStyle: anim.id })}
                    className={`h-6 rounded-full cursor-pointer truncate px-1.5 ${
                      resolvedStyle.animationStyle === anim.id
                        ? 'studio-pill-mint'
                        : 'text-[#565C58]'
                    }`}
                  >
                    {anim.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Colors & Uppercase */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <div className="flex items-center gap-2">
                <label className="text-[10px] font-semibold text-[#565C58] inline-flex items-center gap-1 cursor-pointer">
                  <span>Texte</span>
                  <input
                    type="color"
                    aria-label="Couleur du texte des sous-titres"
                    value={
                      resolvedStyle.textColor.startsWith('#') ? resolvedStyle.textColor : '#FFFFFF'
                    }
                    onChange={(e) => onChangeStyle({ textColor: e.target.value })}
                    className="w-5 h-5 rounded border border-[#CECBC2] bg-transparent cursor-pointer"
                  />
                </label>
                <label className="text-[10px] font-semibold text-[#565C58] inline-flex items-center gap-1 cursor-pointer">
                  <span>Mot actif</span>
                  <input
                    type="color"
                    aria-label="Couleur d'accent karaoké des sous-titres"
                    value={
                      resolvedStyle.accentColor.startsWith('#')
                        ? resolvedStyle.accentColor
                        : '#2563EB'
                    }
                    onChange={(e) => onChangeStyle({ accentColor: e.target.value })}
                    className="w-5 h-5 rounded border border-[#CECBC2] bg-transparent cursor-pointer"
                  />
                </label>
              </div>

              <button
                type="button"
                aria-pressed={resolvedStyle.uppercase}
                onClick={() => onChangeStyle({ uppercase: !resolvedStyle.uppercase })}
                className={`h-6 px-2.5 rounded-full text-[10px] font-bold cursor-pointer transition-all ${
                  resolvedStyle.uppercase ? 'studio-pill-mint' : 'studio-pill-raised text-[#565C58]'
                }`}
              >
                AA Majuscules
              </button>
            </div>

            {/* Position + Vertical Offset */}
            <div className="grid grid-cols-2 gap-2.5 items-center pt-0.5">
              <div className="space-y-1">
                <span className="text-[10.5px] font-semibold text-[#565C58] block">Position</span>
                <div className="grid grid-cols-2 gap-1 p-0.5 rounded-full studio-well-inset text-[10.5px] font-bold">
                  {(
                    [
                      { id: 'bottom', label: 'En bas' },
                      { id: 'top', label: 'En haut' },
                    ] as Array<{ id: SubtitlePosition; label: string }>
                  ).map((pos) => (
                    <button
                      key={pos.id}
                      type="button"
                      onClick={() => onChangeStyle({ position: pos.id })}
                      className={`h-6 rounded-full cursor-pointer ${
                        style.position === pos.id ? 'studio-pill-mint' : 'text-[#565C58]'
                      }`}
                    >
                      {pos.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10.5px] font-semibold text-[#565C58]">
                  <span>Marge bord</span>
                  <span className="font-mono text-[#1F2421] tabular-nums">
                    {resolvedStyle.verticalOffsetPct}%
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Marge verticale des sous-titres"
                  min={4}
                  max={32}
                  step={1}
                  value={resolvedStyle.verticalOffsetPct}
                  onChange={(e) => onChangeStyle({ verticalOffsetPct: Number(e.target.value) })}
                  className="w-full studio-range-mint cursor-pointer"
                />
              </div>
            </div>
          </section>

          {/* IMPORT / EXPORT (.SRT & .VTT) + GLOBAL OFFSET */}
          <section className="rounded-2xl studio-surface-raised p-3 space-y-2.5">
            <input
              ref={importInputRef}
              type="file"
              accept=".srt,.vtt,text/vtt,application/x-subrip,text/plain"
              data-testid="subtitle-import-file-input"
              onChange={handleImportFile}
              className="hidden"
            />

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-testid="subtitle-import-btn"
                onClick={() => importInputRef.current?.click()}
                className="h-8 px-2.5 rounded-full studio-pill-raised text-[11px] font-bold text-[#1F2421] inline-flex items-center gap-1 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <span>Importer .SRT / .VTT</span>
              </button>

              <button
                type="button"
                data-testid="subtitle-export-srt-btn"
                disabled={cues.length === 0}
                onClick={() => handleExportFormat('srt')}
                className="h-8 px-2.5 rounded-full studio-pill-raised text-[11px] font-bold text-[#1F2421] inline-flex items-center gap-1 cursor-pointer disabled:opacity-45"
              >
                <Download className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <span>.SRT</span>
              </button>

              <button
                type="button"
                data-testid="subtitle-export-vtt-btn"
                disabled={cues.length === 0}
                onClick={() => handleExportFormat('vtt')}
                className="h-8 px-2.5 rounded-full studio-pill-raised text-[11px] font-bold text-[#1F2421] inline-flex items-center gap-1 cursor-pointer disabled:opacity-45"
              >
                <FileText className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <span>.VTT</span>
              </button>
            </div>

            {ioNotice && (
              <div className="text-[11px] font-semibold text-[#1D4ED8] px-1">
                {ioNotice}
              </div>
            )}

            {/* Global Time Offset Controls */}
            {cues.length > 0 && (
              <div className="pt-2 border-t border-[#D4D1C8] flex flex-wrap items-center justify-between gap-1.5">
                <span className="text-[10.5px] font-bold text-[#565C58] inline-flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#1D4ED8]" />
                  <span>Décalage global</span>
                </span>
                <div className="flex items-center gap-1">
                  {[-0.5, -0.1, 0.1, 0.5].map((delta) => (
                    <button
                      key={delta}
                      type="button"
                      data-testid={`subtitle-offset-${delta}`}
                      onClick={() => onChangeCues(applySubtitleTimeOffset(cues, delta))}
                      className="h-6 px-2 rounded-full studio-pill-raised text-[10px] font-mono font-bold text-[#1F2421] cursor-pointer tabular-nums"
                    >
                      {delta > 0 ? `+${delta}s` : `${delta}s`}
                    </button>
                  ))}
                  <input
                    type="number"
                    step={0.1}
                    aria-label="Décalage personnalisé en secondes"
                    value={customOffsetInput}
                    onChange={(e) => setCustomOffsetInput(e.target.value)}
                    className="w-12 h-6 px-1 rounded-lg studio-input-inset text-center font-mono text-[10px] font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const val = Number(customOffsetInput);
                      if (Number.isFinite(val) && val !== 0) {
                        onChangeCues(applySubtitleTimeOffset(cues, val));
                      }
                    }}
                    className="h-6 px-2 rounded-full studio-pill-mint text-[10px] font-bold cursor-pointer"
                  >
                    OK
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* SEGMENT LIST (QUICK EDITING + CLICK TO SEEK) */}
          <section className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
              <span className="text-xs font-bold text-[#1F2421]">
                Segments ({cues.length})
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {cues.length > 0 && vadAudioSource.hasAudio && (
                  <button
                    type="button"
                    data-testid="subtitle-vad-snap-btn"
                    disabled={isAnalyzingVad}
                    onClick={handleSnapAllCuesToVad}
                    title="Recaler les débuts et fins sur les silences/prises de parole réelles"
                    className="h-6 px-2.5 rounded-full studio-pill-raised text-[10px] font-bold text-[#1D4ED8] inline-flex items-center gap-1 cursor-pointer disabled:opacity-45"
                  >
                    <Target className="w-3 h-3" />
                    <span>{isAnalyzingVad ? 'Calage...' : 'Recaler VAD'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleAddManualCue}
                  className="h-6 px-2.5 rounded-full studio-pill-mint text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Nouveau</span>
                </button>
                {cues.length > 0 && (
                  confirmClearAll ? (
                    <button
                      type="button"
                      onClick={() => {
                        onChangeCues([]);
                        setConfirmClearAll(false);
                      }}
                      className="h-6 px-2.5 rounded-full bg-[#DC2626] text-white text-[10.5px] font-bold cursor-pointer"
                    >
                      Confirmer ?
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(true)}
                      className="h-6 px-2 rounded-full studio-pill-raised text-[10.5px] font-semibold text-[#9B3431] cursor-pointer"
                    >
                      Effacer
                    </button>
                  )
                )}
              </div>
            </div>

            {cues.length === 0 ? (
              <div className="rounded-2xl studio-input-inset p-4 text-center text-xs text-[#565C58] leading-relaxed">
                Aucun sous-titre pour l’instant. Cliquez sur{' '}
                <strong>Transcrire l’audio exactement</strong> dans{' '}
                <strong>Depuis l’audio</strong>, ajoutez un segment manuellement, dictez{' '}
                <strong>En direct</strong>, ou importez un fichier <strong>.SRT / .VTT</strong>.
              </div>
            ) : (
              <div className="space-y-2" data-testid="subtitle-cue-list">
                {cues.map((cue, idx) => {
                  const isActive = activeIds.has(cue.id);
                  return (
                    <div
                      key={cue.id}
                      data-testid={`subtitle-cue-row-${idx}`}
                      className={`rounded-2xl p-2.5 border transition-all space-y-1.5 ${
                        isActive
                          ? 'bg-[#EFF6FF] border-[#1D4ED8]/40 shadow-sm'
                          : 'bg-[#F4F2EC] border-[#CECBC2]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            data-testid={`subtitle-seek-cue-${idx}`}
                            onClick={() => onSeek(cue.startSec)}
                            title="Sauter à ce moment dans le lecteur"
                            className={`h-7 px-2 rounded-full text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer transition-all ${
                              isActive ? 'studio-pill-mint' : 'studio-pill-raised text-[#1D4ED8]'
                            }`}
                          >
                            <Play className="w-2.5 h-2.5 fill-current" />
                            <span>#{idx + 1}</span>
                          </button>

                          <CueTimeField
                            valueSec={cue.startSec}
                            ariaLabel={`Début segment ${idx + 1}`}
                            onCommit={(sec) =>
                              handleUpdateCue(cue.id, {
                                startSec: sec,
                                endSec: Math.max(sec + 0.15, cue.endSec),
                              })
                            }
                          />
                          <span className="text-[10px] text-[#565C58]">→</span>
                          <CueTimeField
                            valueSec={cue.endSec}
                            ariaLabel={`Fin segment ${idx + 1}`}
                            onCommit={(sec) =>
                              handleUpdateCue(cue.id, {
                                endSec: Math.max(cue.startSec + 0.15, sec),
                              })
                            }
                          />
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="Caler le début sur le curseur du lecteur"
                            onClick={() =>
                              handleUpdateCue(cue.id, {
                                startSec: Number(Math.max(0, currentTimeSec).toFixed(3)),
                                endSec: Math.max(currentTimeSec + 0.15, cue.endSec),
                              })
                            }
                            className="h-7 px-1.5 rounded-full studio-pill-raised text-[9.5px] font-bold text-[#1D4ED8] cursor-pointer"
                          >
                            [I
                          </button>
                          <button
                            type="button"
                            title="Caler la fin sur le curseur du lecteur"
                            onClick={() =>
                              handleUpdateCue(cue.id, {
                                endSec: Number(
                                  Math.max(cue.startSec + 0.15, currentTimeSec).toFixed(3)
                                ),
                              })
                            }
                            className="h-7 px-1.5 rounded-full studio-pill-raised text-[9.5px] font-bold text-[#1D4ED8] cursor-pointer"
                          >
                            O]
                          </button>
                          {idx < cues.length - 1 && (
                            <button
                              type="button"
                              title="Fusionner avec le segment suivant"
                              aria-label={`Fusionner segment ${idx + 1} avec le suivant`}
                              onClick={() => handleMergeCueWithNext(cue.id)}
                              className="w-7 h-7 rounded-full studio-pill-raised text-[#565C58] hover:text-[#1D4ED8] flex items-center justify-center cursor-pointer"
                            >
                              <Link2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            title="Scinder ce segment en deux"
                            aria-label={`Scinder segment ${idx + 1}`}
                            onClick={() => handleSplitCue(cue.id)}
                            className="w-7 h-7 rounded-full studio-pill-raised text-[#565C58] hover:text-[#1D4ED8] flex items-center justify-center cursor-pointer"
                          >
                            <SplitSquareHorizontal className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Supprimer ce segment"
                            aria-label={`Supprimer segment ${idx + 1}`}
                            onClick={() => handleDeleteCue(cue.id)}
                            className="w-7 h-7 rounded-full studio-pill-raised text-[#9B3431] hover:bg-[#EE9B98]/40 flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <textarea
                        rows={2}
                        aria-label={`Texte du segment ${idx + 1}`}
                        value={cue.text}
                        onChange={(e) => handleUpdateCue(cue.id, { text: e.target.value })}
                        onFocus={() => onSeek(cue.startSec)}
                        className="w-full min-h-[46px] px-2.5 py-1.5 rounded-xl studio-input-inset text-xs text-[#1F2421] leading-snug resize-y"
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
};
