import {
  buildSpeechRecognitionWindows,
  type SubtitleCue,
  type SubtitleLanguage,
  type TimelineAudioSlice,
} from './subtitleUtils';
import type {
  TranscribeWorkerRequest,
  TranscribeWorkerResponse,
} from '../workers/whisperSubtitleWorker';

export type WhisperQualityPreset = 'accurate' | 'fast';

export interface AudioTranscriptionProgress {
  stage: 'loading_model' | 'transcribing';
  progress: number;
  detail: string;
}

const MODEL_BY_QUALITY: Record<WhisperQualityPreset, string> = {
  accurate: 'Xenova/whisper-base',
  fast: 'Xenova/whisper-tiny',
};

let sharedWorker: Worker | null = null;

function getOrCreateWorker(): Worker {
  if (typeof Worker === 'undefined') {
    throw new Error('Les Web Workers ne sont pas pris en charge par ce navigateur.');
  }
  if (!sharedWorker) {
    sharedWorker = new Worker(
      new URL('../workers/whisperSubtitleWorker.ts', import.meta.url),
      { type: 'module' }
    );
  }
  return sharedWorker;
}

function resetWorker(): void {
  if (sharedWorker) {
    try {
      sharedWorker.terminate();
    } catch {}
    sharedWorker = null;
  }
}

export function mapSubtitleLanguageToWhisper(
  lang: SubtitleLanguage
): 'french' | 'english' {
  return lang.startsWith('en') ? 'english' : 'french';
}

export async function transcribeTimelineAudioSlices(params: {
  slices: TimelineAudioSlice[];
  language: SubtitleLanguage;
  quality?: WhisperQualityPreset;
  onProgress?: (info: AudioTranscriptionProgress) => void;
  onPartialCues?: (cues: SubtitleCue[]) => void;
  signal?: AbortSignal;
}): Promise<SubtitleCue[]> {
  const {
    slices,
    language,
    quality = 'accurate',
    onProgress,
    onPartialCues,
    signal,
  } = params;

  const windows = buildSpeechRecognitionWindows(slices);
  if (windows.length === 0) {
    throw new Error(
      'Aucune parole détectée dans cette piste audio (fichier silencieux ou vide).'
    );
  }

  const worker = getOrCreateWorker();
  const jobId = `asr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const modelId = MODEL_BY_QUALITY[quality] || MODEL_BY_QUALITY.accurate;
  const whisperLang = mapSubtitleLanguageToWhisper(language);

  return new Promise<SubtitleCue[]>((resolve, reject) => {
    let settled = false;

    const cleanup = () => {
      worker.removeEventListener('message', handleMessage);
      worker.removeEventListener('error', handleError);
      if (signal) {
        signal.removeEventListener('abort', handleAbort);
      }
    };

    const handleAbort = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resetWorker();
      reject(new DOMException('Transcription annulée', 'AbortError'));
    };

    const handleError = (err: ErrorEvent) => {
      if (settled) return;
      settled = true;
      cleanup();
      resetWorker();
      reject(
        new Error(
          err?.message ||
            'Le moteur de transcription audio local a rencontré une erreur.'
        )
      );
    };

    const handleMessage = (ev: MessageEvent<TranscribeWorkerResponse>) => {
      const msg = ev.data;
      if (!msg || msg.jobId !== jobId) return;

      if (msg.type === 'progress') {
        onProgress?.({
          stage: msg.stage,
          progress: msg.progress,
          detail: msg.detail,
        });
      } else if (msg.type === 'partial') {
        onPartialCues?.(msg.cues);
      } else if (msg.type === 'complete') {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(msg.cues);
      } else if (msg.type === 'error') {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error(msg.message || 'Échec de la transcription audio.'));
      }
    };

    if (signal?.aborted) {
      handleAbort();
      return;
    }

    if (signal) {
      signal.addEventListener('abort', handleAbort, { once: true });
    }
    worker.addEventListener('message', handleMessage);
    worker.addEventListener('error', handleError);

    const requestPayload: TranscribeWorkerRequest = {
      type: 'transcribe',
      jobId,
      modelId,
      language: whisperLang,
      windows,
    };

    const transferables = windows.map((w) => w.samples16k.buffer);
    worker.postMessage(requestPayload, transferables);
  });
}
