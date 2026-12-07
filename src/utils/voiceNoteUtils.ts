import { ContinuousTimeline, VideoQualityId } from './mobileVideoStudioUtils';

export type VoiceNoteThemeId =
  | 'chat_light'
  | 'chat_dark'
  | 'sanctuary_ivory'
  | 'midnight_gold'
  | 'transparent_glass';

export interface VoiceNoteThemePreset {
  id: VoiceNoteThemeId;
  name: string;
  subtitle: string;
  bgColor: string;
  headerColor: string;
  messageColor: string;
  defaultAccentColor: string;
  unplayedWaveColor: string;
  speedPillBg: string;
  speedPillText: string;
  timerColor: string;
  transcriptColor: string;
  footerColor: string;
  cardBgColor?: string;
  cardBorderColor?: string;
  isDark: boolean;
}

export const VOICE_NOTE_THEMES: VoiceNoteThemePreset[] = [
  {
    id: 'chat_light',
    name: 'Message Clair',
    subtitle: 'Fond blanc pur & onde dorée (style note vocale)',
    bgColor: '#FFFFFF',
    headerColor: '#8E8E93',
    messageColor: '#111827',
    defaultAccentColor: '#FACC15',
    unplayedWaveColor: '#E5E7EB',
    speedPillBg: '#F3F4F6',
    speedPillText: '#374151',
    timerColor: '#374151',
    transcriptColor: '#374151',
    footerColor: '#8E8E93',
    isDark: false,
  },
  {
    id: 'chat_dark',
    name: 'Message Sombre',
    subtitle: 'Mode nuit épuré & onde lumineuse',
    bgColor: '#0F1115',
    headerColor: '#9CA3AF',
    messageColor: '#F9FAFB',
    defaultAccentColor: '#FACC15',
    unplayedWaveColor: 'rgba(255, 255, 255, 0.22)',
    speedPillBg: 'rgba(255, 255, 255, 0.12)',
    speedPillText: '#E5E7EB',
    timerColor: '#D1D5DB',
    transcriptColor: '#E5E7EB',
    footerColor: '#9CA3AF',
    isDark: true,
  },
  {
    id: 'sanctuary_ivory',
    name: 'Ivoire Sanctuaire',
    subtitle: 'Papier ivoire chaleureux & émeraude',
    bgColor: '#F6F3EB',
    headerColor: '#6B716D',
    messageColor: '#1F2421',
    defaultAccentColor: '#1B573E',
    unplayedWaveColor: '#D5D1C7',
    speedPillBg: '#E6E2D8',
    speedPillText: '#1F2421',
    timerColor: '#3A413D',
    transcriptColor: '#1B573E',
    footerColor: '#6B716D',
    isDark: false,
  },
  {
    id: 'midnight_gold',
    name: 'Nuit Dorée',
    subtitle: 'Ardoise nocturne & or royal',
    bgColor: '#0B1320',
    headerColor: '#94A3B8',
    messageColor: '#F8FAFC',
    defaultAccentColor: '#F59E0B',
    unplayedWaveColor: 'rgba(248, 250, 252, 0.2)',
    speedPillBg: 'rgba(245, 158, 11, 0.16)',
    speedPillText: '#FDE68A',
    timerColor: '#CBD5E1',
    transcriptColor: '#FDE68A',
    footerColor: '#94A3B8',
    isDark: true,
  },
  {
    id: 'transparent_glass',
    name: 'Sur Photo / Vidéo',
    subtitle: 'Carte épurée sur votre arrière-plan choisi',
    bgColor: '#111827',
    headerColor: '#CBD5E1',
    messageColor: '#111827',
    defaultAccentColor: '#F59E0B',
    unplayedWaveColor: '#D1D5DB',
    speedPillBg: '#F3F4F6',
    speedPillText: '#1F2937',
    timerColor: '#374151',
    transcriptColor: '#374151',
    footerColor: '#CBD5E1',
    cardBgColor: 'rgba(255, 255, 255, 0.94)',
    cardBorderColor: 'rgba(255, 255, 255, 0.65)',
    isDark: false,
  },
];

export const VOICE_NOTE_ACCENT_SWATCHES: Array<{ label: string; hex: string }> = [
  { label: 'Jaune Solaire', hex: '#FACC15' },
  { label: 'Or Ambre', hex: '#F59E0B' },
  { label: 'Émeraude', hex: '#10B981' },
  { label: 'Vert Sanctuaire', hex: '#1B573E' },
  { label: 'Bleu Ciel', hex: '#3B82F6' },
  { label: 'Violet', hex: '#8B5CF6' },
  { label: 'Rose', hex: '#EC4899' },
  { label: 'Noir Profond', hex: '#111827' },
];

export const VOICE_NOTE_MESSAGE_PRESETS: Array<{ label: string; text: string }> = [
  {
    label: 'Rappel Coran',
    text: '« Assez de musique pour aujourd’hui écoute un peu de coran et apaise ton cœur ! »',
  },
  {
    label: 'Sérénité du cœur',
    text: '« N’est-ce point par l’évocation d’Allah que se tranquillisent les cœurs ? »',
  },
  {
    label: 'Pause spirituelle',
    text: '« Prends une minute loin du bruit, respire et écoute la Parole d’Allah. »',
  },
];

export interface VoiceNoteConfig {
  headerLabel: string;
  messageText: string;
  transcriptLabel: string;
  footerLabel: string;
  themeId: VoiceNoteThemeId;
  accentColor: string;
  showSpeedBadge: boolean;
  showTranscriptLabel: boolean;
}

export const DEFAULT_VOICE_NOTE_CONFIG: VoiceNoteConfig = {
  headerLabel: 'TODAY',
  messageText: '« Assez de musique pour aujourd’hui écoute un peu de coran et apaise ton cœur ! »',
  transcriptLabel: 'Show transcript',
  footerLabel: '',
  themeId: 'chat_light',
  accentColor: '#FACC15',
  showSpeedBadge: true,
  showTranscriptLabel: true,
};

export interface ImportedVoiceAudioItem {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  durationSec: number;
  createdAt: number;
  peaks: number[];
  buffer: AudioBuffer;
}

export function getVoiceNoteThemePreset(themeId?: string | null): VoiceNoteThemePreset {
  return VOICE_NOTE_THEMES.find((t) => t.id === themeId) || VOICE_NOTE_THEMES[0];
}

/**
 * Formats seconds like a voice memo clock (`0:01`, `0:39`, `1:05`, `1:02:05`).
 */
export function formatVoiceNoteElapsedTime(totalSec: number): string {
  if (!Number.isFinite(totalSec) || totalSec < 0) return '0:00';
  const rounded = Math.floor(totalSec);
  const hours = Math.floor(rounded / 3600);
  const mins = Math.floor((rounded % 3600) / 60);
  const secs = rounded % 60;
  if (hours > 0) {
    return `${hours}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * Extracts normalized [0.14 .. 1.0] waveform peaks from raw PCM samples.
 */
export function extractWaveformPeaksFromChannelData(
  channelData: Float32Array | number[],
  barCount: number = 96
): number[] {
  const safeCount = Math.max(8, Math.min(240, Math.round(barCount) || 96));
  const len = channelData?.length || 0;
  if (len === 0) {
    return Array.from({ length: safeCount }, () => 0.25);
  }

  const rawRms: number[] = new Array(safeCount).fill(0);
  const blockSize = Math.max(1, len / safeCount);
  let maxVal = 0.0001;

  for (let i = 0; i < safeCount; i++) {
    const start = Math.floor(i * blockSize);
    const end = Math.min(len, Math.max(start + 1, Math.floor((i + 1) * blockSize)));
    const span = end - start;
    const step = Math.max(1, Math.floor(span / 128));
    let sumSq = 0;
    let peak = 0;
    let samples = 0;

    for (let j = start; j < end; j += step) {
      const s = Math.abs(channelData[j] || 0);
      sumSq += s * s;
      if (s > peak) peak = s;
      samples++;
    }

    const rms = samples > 0 ? Math.sqrt(sumSq / samples) : 0;
    const energy = rms * 0.65 + peak * 0.35;
    rawRms[i] = energy;
    if (energy > maxVal) maxVal = energy;
  }

  return rawRms.map((val) => {
    const norm = Math.pow(Math.max(0, Math.min(1, val / maxVal)), 0.78);
    return Number((0.14 + norm * 0.86).toFixed(3));
  });
}

export function extractWaveformPeaksFromAudioBuffer(
  buffer: AudioBuffer,
  barCount: number = 96
): number[] {
  if (!buffer || buffer.length === 0) {
    return Array.from({ length: barCount }, () => 0.25);
  }
  const ch0 = buffer.getChannelData(0);
  if (buffer.numberOfChannels <= 1) {
    return extractWaveformPeaksFromChannelData(ch0, barCount);
  }
  const ch1 = buffer.getChannelData(1);
  const len = ch0.length;
  const mixed = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    mixed[i] = (Math.abs(ch0[i]) + Math.abs(ch1[i])) * 0.5;
  }
  return extractWaveformPeaksFromChannelData(mixed, barCount);
}

export function resampleWaveformPeaks(peaks: number[], targetCount: number): number[] {
  const safeCount = Math.max(8, Math.min(160, Math.round(targetCount) || 40));
  if (!Array.isArray(peaks) || peaks.length === 0) {
    return Array.from({ length: safeCount }, (_, i) =>
      Number((0.28 + 0.52 * Math.abs(Math.sin(i * 0.68 + 0.4) * Math.cos(i * 0.27))).toFixed(3))
    );
  }
  if (peaks.length === safeCount) return peaks;

  const out: number[] = new Array(safeCount);
  for (let i = 0; i < safeCount; i++) {
    const pos = (i / Math.max(1, safeCount - 1)) * (peaks.length - 1);
    const lo = Math.floor(pos);
    const hi = Math.min(peaks.length - 1, lo + 1);
    const frac = pos - lo;
    const val = peaks[lo] * (1 - frac) + peaks[hi] * frac;
    out[i] = Math.max(0.12, Math.min(1, Number(val.toFixed(3))));
  }
  return out;
}

export function buildVoiceNoteTimeline(
  durationSec: number,
  paceMultiplier: number = 1
): ContinuousTimeline {
  const safeRate = Math.max(0.5, Math.min(2.0, paceMultiplier || 1));
  const rawDur = Number.isFinite(durationSec) && durationSec > 0.2 ? durationSec : 12;
  const effectiveDur = Number((rawDur / safeRate).toFixed(3));
  return {
    segments: [
      {
        index: 0,
        ayahNum: 1,
        startSec: 0,
        endSec: effectiveDur,
        durationSec: effectiveDur,
      },
    ],
    totalDurationSec: effectiveDur,
  };
}

export function buildVoiceNoteExportFilename(params: {
  title?: string;
  aspectLabel: string;
  extension: string;
  qualityId?: VideoQualityId;
}): string {
  const aspect = params.aspectLabel.replace(':', 'x');
  const ext = params.extension || 'mp4';
  const qualitySuffix = params.qualityId ? `-${params.qualityId}` : '';
  const slug = (params.title || 'note-audio')
    .toLowerCase()
    .replace(/\.[a-z0-9]{2,5}$/i, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return `${slug || 'note-audio'}-${aspect}${qualitySuffix}.${ext}`;
}

export function cloneAudioBufferChannels(buffer: AudioBuffer): {
  channels: Float32Array[];
  sampleRate: number;
  durationSec: number;
} {
  const channels: Float32Array[] = [];
  const count = Math.min(2, Math.max(1, buffer.numberOfChannels || 1));
  for (let c = 0; c < count; c++) {
    channels.push(new Float32Array(buffer.getChannelData(c)));
  }
  return {
    channels,
    sampleRate: buffer.sampleRate || 44100,
    durationSec: buffer.duration || 0,
  };
}

export function reconstructAudioBuffer(
  audioCtx: BaseAudioContext,
  channels: Float32Array[],
  sampleRate: number
): AudioBuffer {
  const safeChannels = channels.length > 0 ? channels : [new Float32Array(1)];
  const frameLen = Math.max(1, safeChannels[0].length);
  const buf = audioCtx.createBuffer(
    safeChannels.length,
    frameLen,
    Math.max(8000, sampleRate || 44100)
  );
  for (let c = 0; c < safeChannels.length; c++) {
    buf.getChannelData(c).set(safeChannels[c]);
  }
  return buf;
}

export function isSupportedVoiceAudioFile(fileName: string, mimeType: string): boolean {
  const mime = (mimeType || '').toLowerCase();
  if (mime.startsWith('audio/')) return true;
  if (mime === 'video/mp4' || mime === 'video/webm') return true;
  const lower = (fileName || '').toLowerCase();
  return /\.(mp3|m4a|aac|wav|ogg|opus|webm|flac|amr|3gp|mp4|caf)$/.test(lower);
}

// =========================================================================
// PERSISTENT INDEXEDDB STORAGE FOR IMPORTED PHONE AUDIO FILES
// =========================================================================

const AUDIO_DB_NAME = 'le_sanctuaire_audio_db';
const AUDIO_DB_VERSION = 1;
const AUDIO_STORE_NAME = 'voice_notes';

interface StoredVoiceAudioRecord {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  durationSec: number;
  createdAt: number;
  peaks: number[];
  blob: Blob;
}

function openAudioDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(AUDIO_DB_NAME, AUDIO_DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(AUDIO_STORE_NAME)) {
          db.createObjectStore(AUDIO_STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function decodeArrayBufferWithWebAudio(
  arr: ArrayBuffer,
  audioCtx?: AudioContext | null
): Promise<AudioBuffer> {
  const AudioContextCtor =
    typeof window !== 'undefined'
      ? window.AudioContext || (window as any).webkitAudioContext
      : null;
  if (!AudioContextCtor && !audioCtx) {
    throw new Error('AudioContext indisponible sur cet appareil.');
  }

  let localCtx: AudioContext | null = null;
  const ctx =
    audioCtx && audioCtx.state !== 'closed'
      ? audioCtx
      : ((localCtx = new AudioContextCtor()), localCtx);

  try {
    return await ctx.decodeAudioData(arr.slice(0));
  } finally {
    if (localCtx) {
      localCtx.close().catch(() => {});
    }
  }
}

export async function importAndSaveVoiceAudioFile(
  file: File,
  audioCtx?: AudioContext | null
): Promise<ImportedVoiceAudioItem> {
  if (!file || file.size === 0) {
    throw new Error('Fichier audio vide.');
  }
  const arr = await file.arrayBuffer();
  const buffer = await decodeArrayBufferWithWebAudio(arr, audioCtx);
  const peaks = extractWaveformPeaksFromAudioBuffer(buffer, 96);
  const id = `va_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const item: ImportedVoiceAudioItem = {
    id,
    name: file.name || 'audio-importe',
    mimeType: file.type || 'audio/mpeg',
    sizeBytes: file.size,
    durationSec: buffer.duration,
    createdAt: Date.now(),
    peaks,
    buffer,
  };

  const db = await openAudioDb();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
        const store = tx.objectStore(AUDIO_STORE_NAME);
        const rec: StoredVoiceAudioRecord = {
          id: item.id,
          name: item.name,
          mimeType: item.mimeType,
          sizeBytes: item.sizeBytes,
          durationSec: item.durationSec,
          createdAt: item.createdAt,
          peaks: item.peaks,
          blob: file,
        };
        store.put(rec);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  return item;
}

export async function loadSavedVoiceAudioLibrary(
  audioCtx?: AudioContext | null
): Promise<ImportedVoiceAudioItem[]> {
  const db = await openAudioDb();
  if (!db) return [];

  const records: StoredVoiceAudioRecord[] = await new Promise((resolve) => {
    try {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readonly');
      const req = tx.objectStore(AUDIO_STORE_NAME).getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });

  records.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  const out: ImportedVoiceAudioItem[] = [];

  for (const rec of records.slice(0, 8)) {
    try {
      const arr = await rec.blob.arrayBuffer();
      const buffer = await decodeArrayBufferWithWebAudio(arr, audioCtx);
      out.push({
        id: rec.id,
        name: rec.name,
        mimeType: rec.mimeType,
        sizeBytes: rec.sizeBytes,
        durationSec: buffer.duration || rec.durationSec,
        createdAt: rec.createdAt,
        peaks: Array.isArray(rec.peaks) && rec.peaks.length > 0
          ? rec.peaks
          : extractWaveformPeaksFromAudioBuffer(buffer, 96),
        buffer,
      });
    } catch {
      // skip corrupted cached audio
    }
  }

  return out;
}

export async function deleteSavedVoiceAudio(id: string): Promise<void> {
  const db = await openAudioDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
      tx.objectStore(AUDIO_STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}
