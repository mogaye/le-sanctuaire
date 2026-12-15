import {
  applyVoiceEffectTimelineToChannels,
  type VoiceEffectSegment,
} from '../utils/studioVoiceEffects';

export interface VoiceEffectsWorkerRequest {
  jobId: string;
  channels: Float32Array[];
  sampleRate: number;
  defaultPresetId?: string | null;
  defaultPitchSemitones?: number | null;
  segments?: VoiceEffectSegment[] | null;
}

export interface VoiceEffectsWorkerResponse {
  jobId: string;
  ok: boolean;
  channels?: Float32Array[];
  sampleRate?: number;
  error?: string;
}

self.addEventListener('message', (event: MessageEvent<VoiceEffectsWorkerRequest>) => {
  const {
    jobId,
    channels,
    sampleRate,
    defaultPresetId,
    defaultPitchSemitones,
    segments,
  } = event.data;

  try {
    const processed = applyVoiceEffectTimelineToChannels(
      channels,
      sampleRate,
      defaultPresetId,
      defaultPitchSemitones,
      segments
    );

    const transferList: Transferable[] = [];
    for (const ch of processed.channels) {
      if (ch.buffer) transferList.push(ch.buffer);
    }

    const res: VoiceEffectsWorkerResponse = {
      jobId,
      ok: true,
      channels: processed.channels,
      sampleRate: processed.sampleRate,
    };
    (self as unknown as { postMessage: (msg: unknown, transfer?: Transferable[]) => void }).postMessage(
      res,
      transferList
    );
  } catch (err: unknown) {
    const res: VoiceEffectsWorkerResponse = {
      jobId,
      ok: false,
      error: err instanceof Error ? err.message : 'Erreur traitement vocal.',
    };
    (self as unknown as { postMessage: (msg: unknown) => void }).postMessage(res);
  }
});
