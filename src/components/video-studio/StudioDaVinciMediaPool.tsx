import React, { useMemo } from 'react';
import {
  Captions,
  Film,
  Grid3x3,
  Image as ImageIcon,
  Layers,
  List,
  Music,
  Plus,
  Search,
  Stamp,
  Star,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import type {
  StudioBackgroundCardItem,
  StudioMediaFilterId,
} from './StudioMediaBrowserPanel';
import type {
  StudioUniversalTrack,
  TimelineElementKind,
} from '../../utils/studioTimelineTracks';
import {
  BUILTIN_TRACK_A1_ID,
  BUILTIN_TRACK_V1_ID,
  isBuiltinTrackId,
  setActiveDraggedPoolItem,
  writeDraggedPoolItemToDataTransfer,
  type StudioDraggedPoolItem,
} from '../../utils/studioTimelineDrag';

export interface StudioMediaPoolAudioItem {
  id: string;
  name: string;
  durationSec: number;
  peaks?: number[];
}

export interface StudioMediaPoolOverlayItem {
  id: string;
  name: string;
  url: string;
  startSec: number;
  durationSec: number;
}

export interface StudioMediaPoolLogoItem {
  id: string;
  name: string;
  url: string;
}

export interface StudioMediaPoolSubtitleItem {
  id: string;
  name: string;
  cueCount: number;
  previewText: string;
}

interface StudioDaVinciMediaPoolProps {
  items: StudioBackgroundCardItem[];
  audioItems?: StudioMediaPoolAudioItem[];
  overlayItems?: StudioMediaPoolOverlayItem[];
  logoItem?: StudioMediaPoolLogoItem | null;
  subtitleItem?: StudioMediaPoolSubtitleItem | null;
  activeBgId: string;
  activeAudioId?: string | null;
  activeOverlayId?: string | null;
  mediaFilter: StudioMediaFilterId;
  onChangeMediaFilter: (filter: StudioMediaFilterId) => void;
  searchQuery: string;
  onChangeSearchQuery: (q: string) => void;
  viewMode: 'grid' | 'list';
  onChangeViewMode: (mode: 'grid' | 'list') => void;
  favoriteBgIds: string[];
  onToggleFavoriteBgId: (id: string) => void;
  onSelectSingleBg: (id: string, kind: 'image' | 'video') => void;
  onSelectAudioItem?: (audioId: string) => void;
  onSelectOverlayItem?: (overlayId: string) => void;
  onRemoveOverlayItem?: (overlayId: string) => void;
  onSelectLogoItem?: () => void;
  onRemoveLogoItem?: () => void;
  onSelectSubtitlesItem?: () => void;
  onInsertImageOverlay?: (url: string, label: string) => void;
  onRemoveCustomMedia: (id: string) => void;
  onTriggerUploadMedia: () => void;
  onTriggerImportVideo?: () => void;
  onTriggerImportImage?: () => void;
  onTriggerImportAudio?: () => void;
  onTriggerImportLogo?: () => void;
  onTriggerImportSubtitles?: () => void;
  onTriggerImportImageOverlay?: () => void;
  onOpenFullMediaLibrary?: () => void;
  importNotice?: string | null;
  mediaCounts: {
    all: number;
    custom: number;
    images: number;
    videos: number;
    favorites: number;
    recent: number;
  };
  isSavingMedia?: boolean;
  isLoadingLibrary?: boolean;
  universalTracks?: StudioUniversalTrack[];
  activeTargetTrackId?: string | null;
  onChangeTargetTrackId?: (trackId: string) => void;
  onAddUniversalTrack?: () => string;
  onAddMediaToUniversalTrack?: (
    trackId: string,
    kind: Extract<TimelineElementKind, 'video' | 'image'>,
    payload: { url: string; thumbUrl?: string; label: string; durationSec?: number }
  ) => void;
  onAddAudioToUniversalTrack?: (trackId: string, audioId: string) => void;
}

const POOL_FILTER_TABS: Array<{ id: StudioMediaFilterId; label: string }> = [
  { id: 'all', label: 'Tous' },
  { id: 'videos', label: 'Vidéos' },
  { id: 'images', label: 'Images' },
  { id: 'favorites', label: 'Favoris' },
  { id: 'audio', label: 'Audio' },
  { id: 'overlays', label: 'Calque' },
  { id: 'logo', label: 'Logo' },
  { id: 'subtitles', label: 'Sous-titres' },
];

type UnifiedPoolEntry =
  | {
      entryType: 'media';
      id: string;
      name: string;
      item: StudioBackgroundCardItem;
    }
  | {
      entryType: 'audio';
      id: string;
      name: string;
      item: StudioMediaPoolAudioItem;
    }
  | {
      entryType: 'overlay';
      id: string;
      name: string;
      item: StudioMediaPoolOverlayItem;
    }
  | {
      entryType: 'logo';
      id: string;
      name: string;
      item: StudioMediaPoolLogoItem;
    }
  | {
      entryType: 'subtitle';
      id: string;
      name: string;
      item: StudioMediaPoolSubtitleItem;
    };

function formatDurationShort(sec: number): string {
  const safe = Math.max(0, Math.round(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * Calm, airy flat Media Pool matching DaVinci Resolve Studio 20 Cut Page.
 * Every tab in the top bin bar is strictly a filter; "Tous" shows every asset type.
 */
export const StudioDaVinciMediaPool: React.FC<StudioDaVinciMediaPoolProps> = ({
  items,
  audioItems = [],
  overlayItems = [],
  logoItem = null,
  subtitleItem = null,
  activeBgId,
  activeAudioId = null,
  activeOverlayId = null,
  mediaFilter,
  onChangeMediaFilter,
  searchQuery,
  onChangeSearchQuery,
  viewMode,
  onChangeViewMode,
  favoriteBgIds,
  onToggleFavoriteBgId,
  onSelectSingleBg,
  onSelectAudioItem,
  onSelectOverlayItem,
  onRemoveOverlayItem,
  onSelectLogoItem,
  onRemoveLogoItem,
  onSelectSubtitlesItem,
  onInsertImageOverlay,
  onRemoveCustomMedia,
  onTriggerUploadMedia,
  onTriggerImportVideo,
  onTriggerImportImage,
  onTriggerImportAudio,
  onTriggerImportLogo,
  onTriggerImportSubtitles,
  onTriggerImportImageOverlay,
  onOpenFullMediaLibrary,
  importNotice = null,
  mediaCounts,
  isSavingMedia = false,
  isLoadingLibrary = false,
  universalTracks = [],
  activeTargetTrackId = null,
  onChangeTargetTrackId,
  onAddUniversalTrack,
  onAddMediaToUniversalTrack,
  onAddAudioToUniversalTrack,
}) => {
  void mediaCounts;
  void onOpenFullMediaLibrary;

  const favSet = useMemo(() => new Set(favoriteBgIds), [favoriteBgIds]);
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleEntries = useMemo<UnifiedPoolEntry[]>(() => {
    const matchesSearch = (label: string) =>
      !normalizedQuery || label.toLowerCase().includes(normalizedQuery);

    const mediaEntries: UnifiedPoolEntry[] = items
      .filter((it) => matchesSearch(it.name))
      .map((item) => ({
        entryType: 'media',
        id: item.id,
        name: item.name,
        item,
      }));

    const customMediaEntries = mediaEntries.filter(
      (e) => e.entryType === 'media' && e.item.isCustom
    );
    const libraryMediaEntries = mediaEntries.filter(
      (e) => e.entryType === 'media' && !e.item.isCustom
    );

    const audioEntries: UnifiedPoolEntry[] = audioItems
      .filter((a) => matchesSearch(a.name))
      .map((item) => ({
        entryType: 'audio',
        id: item.id,
        name: item.name,
        item,
      }));

    const overlayEntries: UnifiedPoolEntry[] = overlayItems
      .filter((o) => matchesSearch(o.name))
      .map((item) => ({
        entryType: 'overlay',
        id: item.id,
        name: item.name,
        item,
      }));

    const logoEntries: UnifiedPoolEntry[] =
      logoItem && matchesSearch(logoItem.name)
        ? [
            {
              entryType: 'logo',
              id: logoItem.id,
              name: logoItem.name,
              item: logoItem,
            },
          ]
        : [];

    const subtitleEntries: UnifiedPoolEntry[] =
      subtitleItem &&
      subtitleItem.cueCount > 0 &&
      matchesSearch(`${subtitleItem.name} ${subtitleItem.previewText}`)
        ? [
            {
              entryType: 'subtitle',
              id: subtitleItem.id,
              name: subtitleItem.name,
              item: subtitleItem,
            },
          ]
        : [];

    const allCombined: UnifiedPoolEntry[] = [
      ...customMediaEntries,
      ...audioEntries,
      ...overlayEntries,
      ...logoEntries,
      ...subtitleEntries,
      ...libraryMediaEntries,
    ];

    if (mediaFilter === 'videos') {
      return mediaEntries.filter((e) => e.entryType === 'media' && e.item.kind === 'video');
    }
    if (mediaFilter === 'images') {
      return mediaEntries.filter((e) => e.entryType === 'media' && e.item.kind === 'image');
    }
    if (mediaFilter === 'audio') {
      return audioEntries;
    }
    if (mediaFilter === 'overlays') {
      return overlayEntries;
    }
    if (mediaFilter === 'logo') {
      return logoEntries;
    }
    if (mediaFilter === 'subtitles') {
      return subtitleEntries;
    }
    if (mediaFilter === 'favorites') {
      return allCombined.filter((e) => favSet.has(e.id));
    }
    if (mediaFilter === 'custom') {
      return customMediaEntries;
    }
    if (mediaFilter === 'all') {
      return allCombined;
    }
    return mediaEntries;
  }, [
    items,
    audioItems,
    overlayItems,
    logoItem,
    subtitleItem,
    mediaFilter,
    normalizedQuery,
    favSet,
  ]);

  const handleContextualUpload = () => {
    if (mediaFilter === 'videos' && onTriggerImportVideo) {
      onTriggerImportVideo();
      return;
    }
    if (mediaFilter === 'images' && onTriggerImportImage) {
      onTriggerImportImage();
      return;
    }
    if (mediaFilter === 'audio' && onTriggerImportAudio) {
      onTriggerImportAudio();
      return;
    }
    if (mediaFilter === 'overlays' && onTriggerImportImageOverlay) {
      onTriggerImportImageOverlay();
      return;
    }
    if (mediaFilter === 'logo' && onTriggerImportLogo) {
      onTriggerImportLogo();
      return;
    }
    if (mediaFilter === 'subtitles' && onTriggerImportSubtitles) {
      onTriggerImportSubtitles();
      return;
    }
    onTriggerUploadMedia();
  };

  const renderBadge = (entry: UnifiedPoolEntry) => {
    if (entry.entryType === 'media') {
      const isVideo = entry.item.kind === 'video';
      return (
        <span
          className={`absolute top-1 left-1 w-3.5 h-3.5 rounded-full flex items-center justify-center ${
            isVideo ? 'bg-[#e5c158] text-[#1c1708]' : 'bg-[#7dc97d]/90 text-[#0c210c]'
          }`}
        >
          {isVideo ? <Video className="w-2 h-2" /> : <ImageIcon className="w-2 h-2" />}
        </span>
      );
    }
    if (entry.entryType === 'audio') {
      return (
        <span className="absolute top-1 left-1 w-3.5 h-3.5 rounded-full flex items-center justify-center bg-[#38bdf8] text-[#082032]">
          <Music className="w-2 h-2" />
        </span>
      );
    }
    if (entry.entryType === 'overlay') {
      return (
        <span className="absolute top-1 left-1 w-3.5 h-3.5 rounded-full flex items-center justify-center bg-[#fb923c] text-[#281104]">
          <Layers className="w-2 h-2" />
        </span>
      );
    }
    if (entry.entryType === 'logo') {
      return (
        <span className="absolute top-1 left-1 w-3.5 h-3.5 rounded-full flex items-center justify-center bg-[#f472b6] text-[#2c091a]">
          <Stamp className="w-2 h-2" />
        </span>
      );
    }
    return (
      <span className="absolute top-1 left-1 w-3.5 h-3.5 rounded-full flex items-center justify-center bg-[#c084fc] text-[#1e0b36]">
        <Captions className="w-2 h-2" />
      </span>
    );
  };

  const renderThumbnail = (entry: UnifiedPoolEntry) => {
    if (entry.entryType === 'media') {
      return (
        <img
          src={entry.item.thumbUrl || entry.item.url}
          alt={entry.name}
          loading="lazy"
          draggable={false}
          className="w-full h-full object-cover pointer-events-none"
        />
      );
    }
    if (entry.entryType === 'overlay') {
      return (
        <img
          src={entry.item.url}
          alt={entry.name}
          loading="lazy"
          draggable={false}
          className="w-full h-full object-contain bg-[#18191e] p-1 pointer-events-none"
        />
      );
    }
    if (entry.entryType === 'logo') {
      return (
        <img
          src={entry.item.url}
          alt={entry.name}
          loading="lazy"
          draggable={false}
          className="w-full h-full object-contain bg-[#18191e] p-2 pointer-events-none"
        />
      );
    }
    if (entry.entryType === 'audio') {
      const bars =
        entry.item.peaks && entry.item.peaks.length >= 6
          ? entry.item.peaks.slice(0, 24)
          : [0.25, 0.55, 0.85, 0.4, 0.9, 0.6, 0.35, 0.75, 0.5, 0.8, 0.45, 0.65, 0.3, 0.7, 0.5, 0.35];
      return (
        <div className="w-full h-full bg-gradient-to-br from-[#12202e] to-[#171920] flex flex-col items-center justify-center gap-1 px-2">
          <div className="w-full flex items-end justify-center gap-[2px] h-7">
            {bars.map((peak, idx) => (
              <span
                key={idx}
                className="flex-1 max-w-[4px] rounded-full bg-[#38bdf8]/80"
                style={{ height: `${Math.max(16, Math.min(100, Math.round(peak * 100)))}%` }}
              />
            ))}
          </div>
          <span className="text-[8.5px] font-mono text-[#9dd8f8]">
            {formatDurationShort(entry.item.durationSec)}
          </span>
        </div>
      );
    }
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#231932] to-[#17181f] flex flex-col items-center justify-center gap-1 px-2 text-center">
        <span className="text-[9.5px] font-semibold text-[#d8b4fe]">
          {entry.item.cueCount} sous-titre{entry.item.cueCount > 1 ? 's' : ''}
        </span>
        {entry.item.previewText && (
          <span className="text-[8px] text-[#a99ec2] line-clamp-2 leading-tight">
            {entry.item.previewText}
          </span>
        )}
      </div>
    );
  };

  const isEntrySelected = (entry: UnifiedPoolEntry) => {
    if (entry.entryType === 'media') return entry.id === activeBgId;
    if (entry.entryType === 'audio') return Boolean(activeAudioId && entry.id === activeAudioId);
    if (entry.entryType === 'overlay') {
      return Boolean(activeOverlayId && entry.id === activeOverlayId);
    }
    return false;
  };

  const handleActivateEntry = (entry: UnifiedPoolEntry) => {
    if (entry.entryType === 'media') {
      onSelectSingleBg(entry.id, entry.item.kind);
      return;
    }
    if (entry.entryType === 'audio') {
      onSelectAudioItem?.(entry.id);
      return;
    }
    if (entry.entryType === 'overlay') {
      onSelectOverlayItem?.(entry.id);
      return;
    }
    if (entry.entryType === 'logo') {
      onSelectLogoItem?.();
      return;
    }
    onSelectSubtitlesItem?.();
  };

  const handleAddEntryToUniversalTrack = (entry: UnifiedPoolEntry) => {
    const customTracks = universalTracks.filter((tr) => !isBuiltinTrackId(tr.id));
    const fallbackDest =
      entry.entryType === 'audio' ? BUILTIN_TRACK_A1_ID : BUILTIN_TRACK_V1_ID;
    const destId =
      activeTargetTrackId &&
      (isBuiltinTrackId(activeTargetTrackId) ||
        customTracks.some((t) => t.id === activeTargetTrackId))
        ? activeTargetTrackId
        : fallbackDest;
    if (entry.entryType === 'media' && onAddMediaToUniversalTrack) {
      onAddMediaToUniversalTrack(
        destId === BUILTIN_TRACK_A1_ID ? BUILTIN_TRACK_V1_ID : destId,
        entry.item.kind === 'video' ? 'video' : 'image',
        {
          url: entry.item.url,
          thumbUrl: entry.item.thumbUrl,
          label: entry.name,
          durationSec: entry.item.durationSec,
        }
      );
      return;
    }
    if (entry.entryType === 'overlay' && onAddMediaToUniversalTrack) {
      onAddMediaToUniversalTrack(
        destId === BUILTIN_TRACK_A1_ID ? BUILTIN_TRACK_V1_ID : destId,
        'image',
        {
          url: entry.item.url,
          label: entry.name,
          durationSec: entry.item.durationSec,
        }
      );
      return;
    }
    if (entry.entryType === 'audio' && onAddAudioToUniversalTrack) {
      onAddAudioToUniversalTrack(
        destId === BUILTIN_TRACK_V1_ID ? BUILTIN_TRACK_A1_ID : destId,
        entry.id
      );
    }
  };

  const canAddEntryToTrack = (entry: UnifiedPoolEntry) =>
    (entry.entryType === 'media' && Boolean(onAddMediaToUniversalTrack)) ||
    (entry.entryType === 'overlay' && Boolean(onAddMediaToUniversalTrack)) ||
    (entry.entryType === 'audio' && Boolean(onAddAudioToUniversalTrack));

  const handleDeleteEntry = (entry: UnifiedPoolEntry) => {
    if (entry.entryType === 'media' && entry.item.isCustom) {
      onRemoveCustomMedia(entry.id);
      return;
    }
    if (entry.entryType === 'overlay') {
      onRemoveOverlayItem?.(entry.id);
      return;
    }
    if (entry.entryType === 'logo') {
      onRemoveLogoItem?.();
    }
  };

  const buildDragPayload = (entry: UnifiedPoolEntry): StudioDraggedPoolItem => {
    if (entry.entryType === 'media') {
      return {
        kind: entry.item.kind,
        id: entry.id,
        label: entry.name,
        url: entry.item.url,
        thumbUrl: entry.item.thumbUrl,
        durationSec: entry.item.durationSec,
      };
    }
    if (entry.entryType === 'overlay') {
      return {
        kind: 'overlay',
        id: entry.id,
        label: entry.name,
        url: entry.item.url,
        durationSec: entry.item.durationSec,
      };
    }
    if (entry.entryType === 'audio') {
      return {
        kind: 'audio',
        id: entry.id,
        label: entry.name,
        durationSec: entry.item.durationSec,
      };
    }
    if (entry.entryType === 'logo') {
      return {
        kind: 'logo',
        id: entry.id,
        label: entry.name,
        url: entry.item.url,
      };
    }
    return {
      kind: 'subtitle',
      id: entry.id,
      label: entry.name,
      cueCount: entry.item.cueCount,
      previewText: entry.item.previewText,
    };
  };

  const canDeleteEntry = (entry: UnifiedPoolEntry) =>
    (entry.entryType === 'media' && entry.item.isCustom) ||
    (entry.entryType === 'overlay' && Boolean(onRemoveOverlayItem)) ||
    (entry.entryType === 'logo' && Boolean(onRemoveLogoItem));

  return (
    <section
      data-testid="dv-media-pool-panel"
      aria-label="Media Pool"
      className="flex flex-col h-full min-h-0 w-full bg-[#24252a] text-[#b9bec9] select-none"
    >
      {/* Calm top toolbar */}
      <div className="shrink-0 h-[34px] px-3 bg-[#28292f] border-b border-[#191a1e] flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={handleContextualUpload}
          title="Importer un élément"
          aria-label="Importer un média"
          className="h-6 px-1.5 rounded text-[#9aa0ad] hover:text-white inline-flex items-center gap-1.5 text-[11px] cursor-pointer shrink-0 transition-colors"
        >
          <Upload className="w-3.5 h-3.5" />
          {isSavingMedia && <span className="text-[10px]">…</span>}
        </button>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => onChangeViewMode('grid')}
            title="Vue grille"
            aria-label="Vue grille"
            className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer transition-colors ${
              viewMode === 'grid'
                ? 'text-[#f3f5f8]'
                : 'text-[#7e8490] hover:text-[#d5d8e0]'
            }`}
          >
            <Grid3x3 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onChangeViewMode('list')}
            title="Vue liste"
            aria-label="Vue liste"
            className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer transition-colors ${
              viewMode === 'list'
                ? 'text-[#f3f5f8]'
                : 'text-[#7e8490] hover:text-[#d5d8e0]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="relative flex-1 min-w-[80px] max-w-[190px] ml-auto">
          <Search className="w-3 h-3 text-[#747a86] absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onChangeSearchQuery(e.target.value)}
            placeholder="Search"
            aria-label="Rechercher un média"
            className="w-full h-[22px] pl-6 pr-5 rounded-[3px] bg-[#0d0e12] border border-[#272932] text-[10.5px] text-[#e5e7eb] placeholder:text-[#6b7280] focus:outline-none focus:border-[#c8a45d]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onChangeSearchQuery('')}
              aria-label="Effacer"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[#747a86] hover:text-white cursor-pointer"
            >
              <X className="w-2.5 h-2.5" />
            </button>
          )}
        </div>
      </div>

      {/* Horizontal category bar — strictly filter buttons */}
      <div className="shrink-0 h-[28px] px-3 bg-[#2e3037] border-b border-[#1c1d22] flex items-center justify-between gap-2 min-w-0">
        <span className="text-[11px] font-medium text-[#e0e3ea] shrink-0 hidden xl:inline">
          Master
        </span>

        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar min-w-0">
          {POOL_FILTER_TABS.map((tab) => {
            const active = mediaFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`dv-pool-filter-${tab.id}`}
                aria-pressed={active}
                onClick={() => onChangeMediaFilter(tab.id)}
                className={`text-[10.5px] font-medium cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-[#f3f5f8]'
                    : 'text-[#838996] hover:text-[#cfd3dc]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {importNotice && (
        <div className="shrink-0 px-3 py-1 bg-[#1e2620] border-b border-[#2a382c] text-[10px] text-[#9ad5a1]">
          {importNotice}
        </div>
      )}

      {onAddMediaToUniversalTrack && universalTracks.some((tr) => !isBuiltinTrackId(tr.id)) && (
        <div className="shrink-0 px-3 py-1 bg-[#1c1d22] border-b border-[#292b33] flex items-center gap-1.5 text-[10px]">
          <span className="text-[#8a909f] shrink-0">Piste cible :</span>
          <select
            value={activeTargetTrackId || BUILTIN_TRACK_V1_ID}
            onChange={(e) => onChangeTargetTrackId?.(e.target.value)}
            aria-label="Piste cible pour l'ajout"
            className="flex-1 min-w-0 h-5 px-1.5 rounded bg-[#141518] border border-[#343740] text-[10px] text-[#e5e7eb] cursor-pointer"
          >
            <option value={BUILTIN_TRACK_V1_ID}>V1 Scènes</option>
            <option value={BUILTIN_TRACK_A1_ID}>A1 Audio principal</option>
            {universalTracks
              .filter((tr) => !isBuiltinTrackId(tr.id))
              .map((tr) => (
                <option key={tr.id} value={tr.id}>
                  {tr.name} ({tr.elements.length})
                </option>
              ))}
          </select>
          {onAddUniversalTrack && (
            <button
              type="button"
              onClick={() => {
                const newId = onAddUniversalTrack();
                onChangeTargetTrackId?.(newId);
              }}
              title="Créer une nouvelle piste libre"
              className="h-5 px-1.5 rounded bg-[#2d313b] hover:bg-[#3a3f4b] text-[#e5e7eb] cursor-pointer shrink-0 inline-flex items-center gap-0.5"
            >
              <Plus className="w-2.5 h-2.5 text-[#c8a45d]" />
              <span>Piste</span>
            </button>
          )}
        </div>
      )}

      {/* Airy thumbnail grid with soft spacing */}
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar p-3 bg-[#222328]">
        {isLoadingLibrary && visibleEntries.length === 0 ? (
          <div className="h-full flex items-center justify-center text-[11px] text-[#7c828f]">
            Chargement…
          </div>
        ) : visibleEntries.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-2.5 text-center px-4">
            <Film className="w-6 h-6 text-[#585e6a]" />
            <p className="text-[11.5px] text-[#8d93a1]">Aucun élément ici.</p>
            <button
              type="button"
              onClick={handleContextualUpload}
              className="h-7 px-3 rounded bg-[#32353f] hover:bg-[#3c404c] text-[10.5px] font-medium text-[#e8ebf2] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Upload className="w-3 h-3" />
              Importer
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-x-2.5 gap-y-3">
            {visibleEntries.map((entry) => {
              const selected = isEntrySelected(entry);
              const isFav = favSet.has(entry.id);
              const isVideoMedia = entry.entryType === 'media' && entry.item.kind === 'video';
              const isImageMedia = entry.entryType === 'media' && entry.item.kind === 'image';
              return (
                <div
                  key={`${entry.entryType}-${entry.id}`}
                  draggable
                  onDragStart={(e) => {
                    writeDraggedPoolItemToDataTransfer(
                      e.dataTransfer,
                      buildDragPayload(entry)
                    );
                  }}
                  onDragEnd={() => setActiveDraggedPoolItem(null)}
                  onClick={() => handleActivateEntry(entry)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleActivateEntry(entry);
                    }
                  }}
                  title={`${entry.name} • Glisser vers une piste de la timeline`}
                  className="group flex flex-col gap-1 cursor-grab active:cursor-grabbing outline-none min-w-0"
                >
                  <div
                    className={`relative aspect-[16/10] w-full bg-[#151619] overflow-hidden rounded-[2px] border transition-colors ${
                      selected
                        ? 'border-[#c8a45d]'
                        : 'border-[#32353e] group-hover:border-[#626877]'
                    }`}
                  >
                    {renderThumbnail(entry)}
                    {renderBadge(entry)}

                    {isVideoMedia && (
                      <span className="absolute bottom-1 left-1 text-white/75 drop-shadow">
                        <Music className="w-2.5 h-2.5" />
                      </span>
                    )}

                    {/* Hover actions only */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-1 right-1 flex items-center gap-0.5">
                      {canAddEntryToTrack(entry) && (
                        <button
                          type="button"
                          data-testid={`dv-pool-add-to-track-${entry.id}`}
                          title="Ajouter à la piste cible (sans remplacer les éléments existants)"
                          aria-label={`Ajouter ${entry.name} à la piste cible`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddEntryToUniversalTrack(entry);
                          }}
                          className="h-4 px-1 rounded-[2px] bg-[#1c1e24]/95 hover:bg-[#c8a45d] hover:text-[#0e0e11] border border-white/20 flex items-center gap-0.5 text-[8.5px] font-semibold text-white cursor-pointer"
                        >
                          <Plus className="w-2 h-2" />
                          <span>Piste</span>
                        </button>
                      )}
                      {isImageMedia && onInsertImageOverlay && (
                        <button
                          type="button"
                          title="Ajouter en calque sur la timeline"
                          aria-label="Ajouter en calque"
                          onClick={(e) => {
                            e.stopPropagation();
                            onInsertImageOverlay(entry.item.url, entry.name);
                          }}
                          className="w-4 h-4 rounded-[2px] bg-black/70 hover:bg-[#c8a45d] hover:text-[#0e0e11] flex items-center justify-center text-white cursor-pointer"
                        >
                          <Plus className="w-2.5 h-2.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavoriteBgId(entry.id);
                        }}
                        className="w-4 h-4 rounded-[2px] bg-black/70 hover:bg-black flex items-center justify-center cursor-pointer"
                      >
                        <Star
                          className={`w-2.5 h-2.5 ${
                            isFav ? 'text-[#facc15] fill-[#facc15]' : 'text-white/85'
                          }`}
                        />
                      </button>
                      {canDeleteEntry(entry) && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteEntry(entry);
                          }}
                          className="w-4 h-4 rounded-[2px] bg-black/70 hover:bg-[#dc2626] flex items-center justify-center text-white cursor-pointer"
                        >
                          <Trash2 className="w-2.5 h-2.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <span
                    className={`text-[9.5px] font-mono truncate leading-tight ${
                      selected ? 'text-[#f3f5f8]' : 'text-[#969ca8] group-hover:text-[#dde1e8]'
                    }`}
                  >
                    {entry.name}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="divide-y divide-[#2c2e36]">
            {visibleEntries.map((entry) => {
              const selected = isEntrySelected(entry);
              const isFav = favSet.has(entry.id);
              return (
                <button
                  key={`${entry.entryType}-${entry.id}`}
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    writeDraggedPoolItemToDataTransfer(
                      e.dataTransfer,
                      buildDragPayload(entry)
                    );
                  }}
                  onDragEnd={() => setActiveDraggedPoolItem(null)}
                  onClick={() => handleActivateEntry(entry)}
                  title={`${entry.name} • Glisser vers une piste de la timeline`}
                  className={`w-full px-2 py-1.5 flex items-center gap-2.5 text-left cursor-grab active:cursor-grabbing transition-colors ${
                    selected ? 'bg-[#31343e] text-white' : 'hover:bg-[#2a2c34] text-[#b9bec9]'
                  }`}
                >
                  <div className="w-10 h-6 rounded-[2px] shrink-0 overflow-hidden bg-black relative">
                    {renderThumbnail(entry)}
                  </div>
                  <span className="flex-1 text-[10.5px] font-mono truncate">{entry.name}</span>
                  {canAddEntryToTrack(entry) && (
                    <span
                      role="button"
                      tabIndex={0}
                      title="Ajouter à la piste cible"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddEntryToUniversalTrack(entry);
                      }}
                      className="h-5 px-1.5 rounded bg-[#1c1e24] hover:bg-[#c8a45d] hover:text-[#0e0e11] text-[9px] font-semibold text-white inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
                    >
                      <Plus className="w-2.5 h-2.5" />
                      <span>Piste</span>
                    </span>
                  )}
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavoriteBgId(entry.id);
                    }}
                    className="p-0.5 shrink-0 cursor-pointer"
                  >
                    <Star
                      className={`w-3 h-3 ${
                        isFav ? 'text-[#facc15] fill-[#facc15]' : 'text-[#5b6170] hover:text-white'
                      }`}
                    />
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
