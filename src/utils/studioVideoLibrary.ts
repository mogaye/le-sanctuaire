export type CreatedVideoMode = 'quran' | 'quiz' | 'voice_note';

export interface CreatedVideoEntry {
  id: string;
  title: string;
  filename: string;
  mode: CreatedVideoMode;
  qualityLabel: string;
  aspectLabel: string;
  durationSec: number;
  sizeBytes: number;
  createdAt: number;
  mimeType: string;
  hasBlob: boolean;
  thumbnailDataUrl?: string;
}

interface StoredVideoRecord extends CreatedVideoEntry {
  blob?: Blob;
}

const VIDEO_DB_NAME = 'sanctuaire_studio_videos_db';
const VIDEO_DB_VERSION = 1;
const VIDEO_STORE_NAME = 'videos';
const META_LS_KEY = 'sanctuaire_studio_videos_meta_v1';
const MAX_STORED_BLOB_BYTES = 120 * 1024 * 1024; // 120 MB safety cap per video
const EVENT_NAME = 'sanctuaire-video-library-updated';

function emitLibraryUpdated() {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new Event(EVENT_NAME));
  } catch {
    // ignore
  }
}

export function subscribeVideoLibraryUpdated(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => cb();
  window.addEventListener(EVENT_NAME, handler);
  return () => window.removeEventListener(EVENT_NAME, handler);
}

function openVideoDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(VIDEO_DB_NAME, VIDEO_DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(VIDEO_STORE_NAME)) {
          db.createObjectStore(VIDEO_STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function readMetaFallback(): CreatedVideoEntry[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(META_LS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is CreatedVideoEntry => Boolean(item && typeof item.id === 'string'));
  } catch {
    return [];
  }
}

function writeMetaFallback(entries: CreatedVideoEntry[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const compact = entries.slice(0, 60).map((e) => ({
      ...e,
      thumbnailDataUrl:
        e.thumbnailDataUrl && e.thumbnailDataUrl.length < 48000
          ? e.thumbnailDataUrl
          : undefined,
    }));
    window.localStorage.setItem(META_LS_KEY, JSON.stringify(compact));
  } catch {
    // ignore quota errors
  }
}

function stripBlob(rec: StoredVideoRecord): CreatedVideoEntry {
  const { blob: _blob, ...entry } = rec;
  return {
    ...entry,
    hasBlob: Boolean(entry.hasBlob && _blob),
  };
}

export async function generateVideoThumbnailDataUrl(
  blob: Blob
): Promise<string | undefined> {
  if (typeof document === 'undefined' || typeof URL === 'undefined' || !blob || blob.size === 0) {
    return undefined;
  }
  return new Promise((resolve) => {
    let settled = false;
    let objectUrl: string | null = null;
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'metadata';

    const finish = (result?: string) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      video.onloadedmetadata = null;
      video.onseeked = null;
      video.onerror = null;
      try {
        video.pause();
        video.removeAttribute('src');
        video.load();
      } catch {
        // ignore
      }
      if (objectUrl) {
        try {
          URL.revokeObjectURL(objectUrl);
        } catch {
          // ignore
        }
      }
      resolve(result);
    };

    const timer = window.setTimeout(() => finish(undefined), 2800);

    video.onloadedmetadata = () => {
      const target = Math.min(
        Math.max(0.15, (video.duration || 1) * 0.18),
        Math.max(0.15, (video.duration || 1) - 0.1)
      );
      try {
        video.currentTime = Number.isFinite(target) ? target : 0.2;
      } catch {
        finish(undefined);
      }
    };

    video.onseeked = () => {
      try {
        const vw = video.videoWidth || 0;
        const vh = video.videoHeight || 0;
        if (vw <= 0 || vh <= 0) {
          finish(undefined);
          return;
        }
        const maxSide = 320;
        const scale = Math.min(1, maxSide / Math.max(vw, vh));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(vw * scale));
        canvas.height = Math.max(1, Math.round(vh * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          finish(undefined);
          return;
        }
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
        finish(dataUrl);
      } catch {
        finish(undefined);
      }
    };

    video.onerror = () => finish(undefined);

    try {
      objectUrl = URL.createObjectURL(blob);
      video.src = objectUrl;
    } catch {
      finish(undefined);
    }
  });
}

export async function saveCreatedVideoToLibrary(params: {
  id?: string;
  title: string;
  filename: string;
  mode: CreatedVideoMode;
  qualityLabel: string;
  aspectLabel: string;
  durationSec: number;
  blob: Blob;
  thumbnailDataUrl?: string;
}): Promise<CreatedVideoEntry> {
  const id =
    params.id ||
    `vid_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const canStoreBlob = params.blob.size > 0 && params.blob.size <= MAX_STORED_BLOB_BYTES;
  const thumbnailDataUrl =
    params.thumbnailDataUrl ??
    (canStoreBlob ? await generateVideoThumbnailDataUrl(params.blob) : undefined);

  const entry: CreatedVideoEntry = {
    id,
    title: params.title.trim() || params.filename || 'Vidéo Studio',
    filename: params.filename || 'video-sanctuaire.mp4',
    mode: params.mode,
    qualityLabel: params.qualityLabel || 'HD',
    aspectLabel: params.aspectLabel || '9:16',
    durationSec: Math.max(0, Math.round(params.durationSec || 0)),
    sizeBytes: params.blob.size || 0,
    createdAt: Date.now(),
    mimeType: params.blob.type || 'video/mp4',
    hasBlob: canStoreBlob,
    thumbnailDataUrl,
  };

  const db = await openVideoDb();
  let savedToIdb = false;
  if (db) {
    savedToIdb = await new Promise<boolean>((resolve) => {
      try {
        const tx = db.transaction(VIDEO_STORE_NAME, 'readwrite');
        const store = tx.objectStore(VIDEO_STORE_NAME);
        const rec: StoredVideoRecord = canStoreBlob ? { ...entry, blob: params.blob } : { ...entry };
        store.put(rec);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
  }

  // Always keep lightweight metadata synchronized in localStorage as well
  const existingMeta = readMetaFallback().filter((item) => item.id !== entry.id);
  writeMetaFallback([{ ...entry, hasBlob: savedToIdb ? entry.hasBlob : false }, ...existingMeta]);

  emitLibraryUpdated();
  return entry;
}

export async function listCreatedVideosFromLibrary(): Promise<CreatedVideoEntry[]> {
  const db = await openVideoDb();
  const metaList = readMetaFallback();

  if (!db) {
    return metaList.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }

  const dbRecords: StoredVideoRecord[] = await new Promise((resolve) => {
    try {
      const tx = db.transaction(VIDEO_STORE_NAME, 'readonly');
      const req = tx.objectStore(VIDEO_STORE_NAME).getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });

  const byId = new Map<string, CreatedVideoEntry>();
  for (const m of metaList) {
    byId.set(m.id, { ...m, hasBlob: false });
  }
  for (const rec of dbRecords) {
    if (!rec || typeof rec.id !== 'string') continue;
    byId.set(rec.id, stripBlob(rec));
  }

  return Array.from(byId.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export async function getCreatedVideoBlob(id: string): Promise<Blob | null> {
  if (!id) return null;
  const db = await openVideoDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(VIDEO_STORE_NAME, 'readonly');
      const req = tx.objectStore(VIDEO_STORE_NAME).get(id);
      req.onsuccess = () => {
        const rec = req.result as StoredVideoRecord | undefined;
        resolve(rec?.blob instanceof Blob ? rec.blob : null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function deleteCreatedVideoFromLibrary(id: string): Promise<void> {
  if (!id) return;
  // Remove metadata from localStorage immediately and synchronously
  const remainingMeta = readMetaFallback().filter((item) => item.id !== id);
  writeMetaFallback(remainingMeta);

  // Permanently remove record + blob from IndexedDB
  const db = await openVideoDb();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(VIDEO_STORE_NAME, 'readwrite');
        tx.objectStore(VIDEO_STORE_NAME).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  emitLibraryUpdated();
}

export function formatVideoDuration(durationSec: number): string {
  const safe = Math.max(0, Math.round(durationSec || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatVideoBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}
