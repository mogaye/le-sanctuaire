export const TIMELINE_DRAG_MIME = 'application/x-sanctuaire-timeline-item';

export const BUILTIN_TRACK_V1_ID = '__builtin_v1_scenes__';
export const BUILTIN_TRACK_A1_ID = '__builtin_a1_audio__';

export type StudioDraggedPoolItem =
  | {
      kind: 'video' | 'image';
      id: string;
      label: string;
      url: string;
      thumbUrl?: string;
      durationSec?: number;
    }
  | {
      kind: 'overlay';
      id: string;
      label: string;
      url: string;
      durationSec?: number;
    }
  | {
      kind: 'audio';
      id: string;
      label: string;
      durationSec?: number;
    }
  | {
      kind: 'logo';
      id: string;
      label: string;
      url: string;
    }
  | {
      kind: 'subtitle';
      id: string;
      label: string;
      cueCount: number;
      previewText?: string;
    };

// Browser security blocks dataTransfer.getData() during dragover; keep an in-memory reference
// so drop zones can show accurate compatibility highlights while dragging.
let activeDraggedItem: StudioDraggedPoolItem | null = null;

export function setActiveDraggedPoolItem(item: StudioDraggedPoolItem | null): void {
  activeDraggedItem = item;
}

export function getActiveDraggedPoolItem(): StudioDraggedPoolItem | null {
  return activeDraggedItem;
}

export function writeDraggedPoolItemToDataTransfer(
  dt: DataTransfer | null,
  item: StudioDraggedPoolItem
): void {
  setActiveDraggedPoolItem(item);
  if (!dt) return;
  dt.effectAllowed = 'copy';
  try {
    dt.setData(TIMELINE_DRAG_MIME, JSON.stringify(item));
    dt.setData('text/plain', item.label);
  } catch {
    // Fallback handled by activeDraggedItem
  }
}

export function readDraggedPoolItemFromDataTransfer(
  dt: DataTransfer | null
): StudioDraggedPoolItem | null {
  if (dt) {
    try {
      const raw = dt.getData(TIMELINE_DRAG_MIME);
      if (raw) {
        const parsed = JSON.parse(raw) as StudioDraggedPoolItem;
        if (parsed && typeof parsed === 'object' && 'kind' in parsed) {
          return parsed;
        }
      }
    } catch {
      // Ignore malformed payload and fall back to memory reference
    }
  }
  return activeDraggedItem;
}

export function isVisualPoolItem(
  item: StudioDraggedPoolItem
): item is Extract<StudioDraggedPoolItem, { kind: 'video' | 'image' | 'overlay' }> {
  return item.kind === 'video' || item.kind === 'image' || item.kind === 'overlay';
}

export function isAudioPoolItem(
  item: StudioDraggedPoolItem
): item is Extract<StudioDraggedPoolItem, { kind: 'audio' }> {
  return item.kind === 'audio';
}

/**
 * Compatibility rules:
 * - Built-in V1 Scènes accepts visual media (video, image, overlay — treated as the same visual nature).
 * - Built-in A1 Audio principal & extra audio tracks accept audio items.
 * - Any user-added universal track accepts every element type freely.
 */
export function canDropPoolItemOnTrack(
  item: StudioDraggedPoolItem | null,
  trackKind: 'v1' | 'a1' | 'extra_audio' | 'universal'
): boolean {
  if (!item) return true;
  if (trackKind === 'universal') return true;
  if (trackKind === 'v1') return isVisualPoolItem(item);
  if (trackKind === 'a1' || trackKind === 'extra_audio') return isAudioPoolItem(item);
  return false;
}

export function isBuiltinTrackId(trackId: string): boolean {
  return trackId === BUILTIN_TRACK_V1_ID || trackId === BUILTIN_TRACK_A1_ID;
}
