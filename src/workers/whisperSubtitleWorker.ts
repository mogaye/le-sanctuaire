import { env, pipeline, type AutomaticSpeechRecognitionPipeline } from '@huggingface/transformers';
import {
  detectSpeechSegmentsFromPcm,
  groupWhisperWordChunksIntoSubtitleCues,
  mergeOrphanSubtitleCues,
  refineSubtitleCuesWithVad,
  sortAndNormalizeSubtitleCues,
  type SpeechSegmentRange,
  type SubtitleCue,
  type WhisperWordChunkInput,
} from '../utils/subtitleUtils';

function normalizeQuietAudioWindow(samples: Float32Array): Float32Array {
  let maxAbs = 0;
  for (let i = 0; i < samples.length; i++) {
    const a = Math.abs(samples[i]);
    if (a > maxAbs) maxAbs = a;
  }
  if (maxAbs <= 0.002 || maxAbs >= 0.25) {
    return samples;
  }
  const gain = Math.min(8, 0.7 / maxAbs);
  const out = new Float32Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    out[i] = Math.max(-1, Math.min(1, samples[i] * gain));
  }
  return out;
}

env.allowLocalModels = false;
if (env.backends?.onnx?.wasm) {
  env.backends.onnx.wasm.numThreads = 1;
  env.backends.onnx.wasm.proxy = false;
}

export interface TranscribeWorkerWindowPayload {
  offsetTimelineSec: number;
  paceMultiplier: number;
  maxTimelineEndSec: number;
  samples16k: Float32Array;
}

export interface TranscribeWorkerRequest {
  type: 'transcribe';
  jobId: string;
  modelId: string;
  language: 'french' | 'english';
  windows: TranscribeWorkerWindowPayload[];
}

export type TranscribeWorkerResponse =
  | {
      type: 'progress';
      jobId: string;
      stage: 'loading_model' | 'transcribing';
      progress: number;
      detail: string;
    }
  | {
      type: 'partial';
      jobId: string;
      cues: SubtitleCue[];
    }
  | {
      type: 'complete';
      jobId: string;
      cues: SubtitleCue[];
    }
  | {
      type: 'error';
      jobId: string;
      message: string;
    };

const pipelineCache = new Map<string, Promise<AutomaticSpeechRecognitionPipeline>>();

async function getOrLoadWhisperPipeline(
  modelId: string,
  onDownloadProgress: (pct: number, fileLabel?: string) => void
): Promise<AutomaticSpeechRecognitionPipeline> {
  const existing = pipelineCache.get(modelId);
  if (existing) {
    return existing;
  }

  const fileProgress = new Map<string, number>();
  const loaderPromise = pipeline('automatic-speech-recognition', modelId, {
    dtype: 'q8',
    device: 'wasm',
    progress_callback: (info: {
      status?: string;
      file?: string;
      progress?: number;
      loaded?: number;
      total?: number;
    }) => {
      if (!info) return;
      if (info.status === 'progress' && info.file) {
        const pct =
          typeof info.progress === 'number'
            ? info.progress
            : info.total
            ? (Number(info.loaded || 0) / info.total) * 100
            : 0;
        fileProgress.set(info.file, Math.max(0, Math.min(100, pct)));
        const vals = Array.from(fileProgress.values());
        const avg = vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length);
        onDownloadProgress(Math.round(avg), info.file);
      } else if (info.status === 'done' && info.file) {
        fileProgress.set(info.file, 100);
        const vals = Array.from(fileProgress.values());
        const avg = vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length);
        onDownloadProgress(Math.round(avg), info.file);
      }
    },
  }).catch((err) => {
    pipelineCache.delete(modelId);
    throw err;
  });

  pipelineCache.set(modelId, loaderPromise);
  return loaderPromise;
}

self.onmessage = async (event: MessageEvent<TranscribeWorkerRequest>) => {
  const msg = event.data;
  if (!msg || msg.type !== 'transcribe') return;

  const { jobId, modelId, language, windows } = msg;

  try {
    self.postMessage({
      type: 'progress',
      jobId,
      stage: 'loading_model',
      progress: 4,
      detail: 'Chargement du moteur vocal local (sans clé API)...',
    } satisfies TranscribeWorkerResponse);

    const asr = await getOrLoadWhisperPipeline(modelId, (pct) => {
      self.postMessage({
        type: 'progress',
        jobId,
        stage: 'loading_model',
        progress: Math.max(5, Math.min(99, pct)),
        detail:
          pct < 99
            ? `Téléchargement du modèle vocal (${pct}%)...`
            : 'Initialisation du décodeur vocal...',
      } satisfies TranscribeWorkerResponse);
    });

    const collectedCues: SubtitleCue[] = [];
    const totalWindows = Math.max(1, windows.length);

    for (let i = 0; i < windows.length; i++) {
      const win = windows[i];
      const basePct = Math.round((i / totalWindows) * 100);
      self.postMessage({
        type: 'progress',
        jobId,
        stage: 'transcribing',
        progress: Math.max(5, basePct),
        detail: `Transcription directe de l'audio (${i + 1}/${totalWindows})...`,
      } satisfies TranscribeWorkerResponse);

      const asrSamples = normalizeQuietAudioWindow(win.samples16k);
      let result: any;
      try {
        result = await asr(asrSamples, {
          language,
          task: 'transcribe',
          return_timestamps: 'word',
          chunk_length_s: 30,
          stride_length_s: 5,
        });
      } catch {
        result = await asr(asrSamples, {
          language,
          task: 'transcribe',
          return_timestamps: true,
          chunk_length_s: 30,
          stride_length_s: 5,
        });
      }

      const rawChunks: WhisperWordChunkInput[] = Array.isArray(result?.chunks)
        ? result.chunks
        : typeof result?.text === 'string' && result.text.trim()
        ? [
            {
              text: result.text.trim(),
              timestamp: [0, asrSamples.length / 16000],
            },
          ]
        : [];

      const safePace = Math.max(0.25, win.paceMultiplier || 1);
      const rawWindowCues = groupWhisperWordChunksIntoSubtitleCues(rawChunks, {
        offsetSec: win.offsetTimelineSec,
        paceMultiplier: safePace,
        maxEndSec: win.maxTimelineEndSec,
        maxCharsPerCue: 72,
        maxWordsPerCue: 12,
        pauseSplitSec: 0.55,
        maxCueDurationSec: 4.8,
      });

      const rawSpeechSegs = detectSpeechSegmentsFromPcm(asrSamples, 16000, {
        threshold: 0.014,
        minSpeechSec: 0.14,
        minSilenceSec: 0.22,
        mergeGapSec: 0.2,
      });
      const timelineSpeechSegs: SpeechSegmentRange[] = rawSpeechSegs.map((seg) => ({
        startSec: Number((win.offsetTimelineSec + seg.startSec / safePace).toFixed(3)),
        endSec: Number(
          Math.min(
            win.maxTimelineEndSec || Infinity,
            win.offsetTimelineSec + seg.endSec / safePace
          ).toFixed(3)
        ),
      }));

      const windowCues = refineSubtitleCuesWithVad(rawWindowCues, timelineSpeechSegs, 0.32);

      if (windowCues.length > 0) {
        collectedCues.push(...windowCues);
        self.postMessage({
          type: 'partial',
          jobId,
          cues: mergeOrphanSubtitleCues(collectedCues, {
            maxCharsPerCue: 84,
            maxWordsPerCue: 14,
            maxCueDurationSec: 5.5,
          }),
        } satisfies TranscribeWorkerResponse);
      }
    }

    self.postMessage({
      type: 'progress',
      jobId,
      stage: 'transcribing',
      progress: 100,
      detail: 'Finalisation des sous-titres synchronisés...',
    } satisfies TranscribeWorkerResponse);

    self.postMessage({
      type: 'complete',
      jobId,
      cues: mergeOrphanSubtitleCues(collectedCues, {
        maxCharsPerCue: 84,
        maxWordsPerCue: 14,
        maxCueDurationSec: 5.5,
      }),
    } satisfies TranscribeWorkerResponse);
  } catch (err: unknown) {
    const errMsg =
      err instanceof Error
        ? err.message
        : 'Erreur lors de la transcription audio locale.';
    self.postMessage({
      type: 'error',
      jobId,
      message: errMsg,
    } satisfies TranscribeWorkerResponse);
  }
};
