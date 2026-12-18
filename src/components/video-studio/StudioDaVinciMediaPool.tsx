import React, { useMemo } from 'react';
import {
  Film,
  Grid3x3,
  Image as ImageIcon,
  Layers,
  List,
  Music,
  Plus,
  Search,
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

interface StudioDaVinciMediaPoolProps {
  items: StudioBackgroundCardItem[];
  activeBgId: string;
  mediaFilter: StudioMediaFilterId;
  onChangeMediaFilter: (filter: StudioMediaFilterId) => void;
  searchQuery: string;
  onChangeSearchQuery: (q: string) => void;
  viewMode: 'grid' | 'list';
  onChangeViewMode: (mode: 'grid' | 'list') => void;
  favoriteBgIds: string[];
  onToggleFavoriteBgId: (id: string) => void;
  onSelectSingleBg: (id: string, kind: 'image' | 'video') => void;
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
}

const FILTER_CHIPS: Array<{ id: StudioMediaFilterId; label: string }> = [
  { id: 'all', label: 'Tous' },
  { id: 'videos', label: 'Vidéos' },
  { id: 'images', label: 'Images' },
  { id: 'favorites', label: 'Favoris' },
];

/**
 * Calm, airy flat Media Pool matching DaVinci Resolve Studio 20 Cut Page.
 */
export const StudioDaVinciMediaPool: React.FC<StudioDaVinciMediaPoolProps> = ({
  items,
  activeBgId,
  mediaFilter,
  onChangeMediaFilter,
  searchQuery,
  onChangeSearchQuery,
  viewMode,
  onChangeViewMode,
  favoriteBgIds,
  onToggleFavoriteBgId,
  onSelectSingleBg,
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
}) => {
  const favSet = useMemo(() => new Set(favoriteBgIds), [favoriteBgIds]);

  const pcImportActions = useMemo(
    () =>
      [
        {
          id: 'audio',
          label: 'Audio',
          title: 'Stocker un fichier audio (MP3, WAV, M4A, OGG, FLAC)',
          onClick: onTriggerImportAudio,
        },
        {
          id: 'overlay',
          label: 'Calque',
          title: 'Stocker une image / calque (PNG, JPG, WebP)',
          onClick: onTriggerImportImageOverlay,
        },
        {
          id: 'logo',
          label: 'Logo',
          title: 'Importer un logo / filigrane personnalisé',
          onClick: onTriggerImportLogo,
        },
        {
          id: 'subtitles',
          label: 'Sous-titres',
          title: 'Importer un fichier de sous-titres (.srt, .vtt)',
          onClick: onTriggerImportSubtitles,
        },
      ].filter((opt) => typeof opt.onClick === 'function'),
    [
      onTriggerImportAudio,
      onTriggerImportImageOverlay,
      onTriggerImportLogo,
      onTriggerImportSubtitles,
    ]
  );

  // Keep unused optional props cleanly ignored if passed
  void onTriggerImportVideo;
  void onTriggerImportImage;

  const activeItem = useMemo(
    () => items.find((i) => i.id === activeBgId) || null,
    [items, activeBgId]
  );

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
          onClick={onTriggerUploadMedia}
          title="Importer des vidéos ou images"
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
            className="w-full h-[22px] pl-6 pr-5 rounded-[3px] bg-[#1a1b1f] border border-[#343740] text-[10.5px] text-[#e1e4eb] placeholder:text-[#6b707c] focus:outline-none focus:border-[#df5343]"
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

      {/* Airy Master bin header — filters + direct PC import types on one horizontal list (no Perso) */}
      <div className="shrink-0 h-[28px] px-3 bg-[#2e3037] border-b border-[#1c1d22] flex items-center justify-between gap-2 min-w-0">
        <span className="text-[11px] font-medium text-[#e0e3ea] shrink-0 hidden xl:inline">
          Master
        </span>

        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar min-w-0">
          {FILTER_CHIPS.map((chip) => {
            const active = mediaFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => onChangeMediaFilter(chip.id)}
                className={`text-[10.5px] font-medium cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-[#f3f5f8]'
                    : 'text-[#838996] hover:text-[#cfd3dc]'
                }`}
              >
                {chip.label}
              </button>
            );
          })}

          {pcImportActions.map((act) => (
            <button
              key={act.id}
              type="button"
              data-testid={`dv-pool-list-import-${act.id}`}
              title={act.title}
              onClick={() => act.onClick?.()}
              className="text-[10.5px] font-medium text-[#838996] hover:text-[#f3f5f8] cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              {act.label}
            </button>
          ))}
        </div>
      </div>

      {importNotice && (
        <div className="shrink-0 px-3 py-1 bg-[#1e2620] border-b border-[#2a382c] text-[10px] text-[#9ad5a1]">
          {importNotice}
        </div>
      )}

      {onAddMediaToUniversalTrack && universalTracks.length > 0 && (
        <div className="shrink-0 px-3 py-1 bg-[#1c1d22] border-b border-[#292b33] flex items-center gap-1.5 text-[10px]">
          <span className="text-[#8a909f] shrink-0">Piste cible :</span>
          <select
            value={activeTargetTrackId || universalTracks[0]?.id || ''}
            onChange={(e) => onChangeTargetTrackId?.(e.target.value)}
            aria-label="Piste cible pour l'ajout"
            className="flex-1 min-w-0 h-5 px-1.5 rounded bg-[#141518] border border-[#343740] text-[10px] text-[#e5e7eb] cursor-pointer"
          >
            {universalTracks.map((tr) => (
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
              <Plus className="w-2.5 h-2.5 text-[#e04f3e]" />
              <span>Piste</span>
            </button>
          )}
        </div>
      )}

      {/* Airy thumbnail grid with soft spacing */}
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar p-3 bg-[#222328]">

        {isLoadingLibrary && items.length === 0 ? (
          <div className="h-full flex items-center justify-center text-[11px] text-[#7c828f]">
            Chargement…
          </div>
        ) : items.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-2.5 text-center px-4">
            <Film className="w-6 h-6 text-[#585e6a]" />
            <p className="text-[11.5px] text-[#8d93a1]">Aucun média ici.</p>
            <button
              type="button"
              onClick={onTriggerUploadMedia}
              className="h-7 px-3 rounded bg-[#32353f] hover:bg-[#3c404c] text-[10.5px] font-medium text-[#e8ebf2] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Upload className="w-3 h-3" />
              Importer
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-x-2.5 gap-y-3">
            {items.map((item) => {
              const selected = item.id === activeBgId;
              const isFav = favSet.has(item.id);
              const isVideo = item.kind === 'video';
              return (
                <div
                  key={item.id}
                  onClick={() => onSelectSingleBg(item.id, item.kind)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectSingleBg(item.id, item.kind);
                    }
                  }}
                  title={item.name}
                  className="group flex flex-col gap-1 cursor-pointer outline-none min-w-0"
                >
                  <div
                    className={`relative aspect-[16/10] w-full bg-[#151619] overflow-hidden rounded-[2px] border transition-colors ${
                      selected
                        ? 'border-[#df5343]'
                        : 'border-[#32353e] group-hover:border-[#626877]'
                    }`}
                  >
                    <img
                      src={item.thumbUrl || item.url}
                      alt={item.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />

                    {/* Subtle top-left media badge */}
                    <span
                      className={`absolute top-1 left-1 w-3 h-3 rounded-full flex items-center justify-center ${
                        isVideo ? 'bg-[#e5c158] text-[#1c1708]' : 'bg-[#7dc97d]/90 text-[#0c210c]'
                      }`}
                    >
                      {isVideo ? <Video className="w-1.5 h-1.5" /> : <ImageIcon className="w-1.5 h-1.5" />}
                    </span>

                    <span className="absolute bottom-1 left-1 text-white/75 drop-shadow">
                      {isVideo ? <Music className="w-2.5 h-2.5" /> : null}
                    </span>

                    {/* Hover actions only */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-1 right-1 flex items-center gap-0.5">
                      {onAddMediaToUniversalTrack && universalTracks.length > 0 && (
                        <button
                          type="button"
                          data-testid={`dv-pool-add-to-track-${item.id}`}
                          title="Ajouter à la piste cible (sans remplacer les éléments existants)"
                          aria-label={`Ajouter ${item.name} à la piste cible`}
                          onClick={(e) => {
                            e.stopPropagation();
                            const destId = activeTargetTrackId || universalTracks[0]?.id;
                            if (!destId) return;
                            onAddMediaToUniversalTrack(
                              destId,
                              isVideo ? 'video' : 'image',
                              {
                                url: item.url,
                                thumbUrl: item.thumbUrl,
                                label: item.name,
                                durationSec: item.durationSec,
                              }
                            );
                          }}
                          className="h-4 px-1 rounded-[2px] bg-[#1f344d]/95 hover:bg-[#e04f3e] border border-white/25 flex items-center gap-0.5 text-[8.5px] font-semibold text-white cursor-pointer"
                        >
                          <Plus className="w-2 h-2" />
                          <span>Piste</span>
                        </button>
                      )}
                      {!isVideo && onInsertImageOverlay && (
                        <button
                          type="button"
                          title="Ajouter en calque sur la timeline"
                          aria-label="Ajouter en calque"
                          onClick={(e) => {
                            e.stopPropagation();
                            onInsertImageOverlay(item.url, item.name);
                          }}
                          className="w-4 h-4 rounded-[2px] bg-black/70 hover:bg-[#df5343] flex items-center justify-center text-white cursor-pointer"
                        >
                          <Plus className="w-2.5 h-2.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavoriteBgId(item.id);
                        }}
                        className="w-4 h-4 rounded-[2px] bg-black/70 hover:bg-black flex items-center justify-center cursor-pointer"
                      >
                        <Star
                          className={`w-2.5 h-2.5 ${
                            isFav ? 'text-[#facc15] fill-[#facc15]' : 'text-white/85'
                          }`}
                        />
                      </button>
                      {item.isCustom && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveCustomMedia(item.id);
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
                    {item.name}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="divide-y divide-[#2c2e36]">
            {items.map((item) => {
              const selected = item.id === activeBgId;
              const isFav = favSet.has(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSingleBg(item.id, item.kind)}
                  className={`w-full px-2 py-1.5 flex items-center gap-2.5 text-left cursor-pointer transition-colors ${
                    selected ? 'bg-[#31343e] text-white' : 'hover:bg-[#2a2c34] text-[#b9bec9]'
                  }`}
                >
                  <img
                    src={item.thumbUrl || item.url}
                    alt=""
                    loading="lazy"
                    className="w-10 h-6 object-cover rounded-[2px] shrink-0 bg-black"
                  />
                  <span className="flex-1 text-[10.5px] font-mono truncate">{item.name}</span>
                  {onAddMediaToUniversalTrack && universalTracks.length > 0 && (
                    <span
                      role="button"
                      tabIndex={0}
                      title="Ajouter à la piste cible"
                      onClick={(e) => {
                        e.stopPropagation();
                        const destId = activeTargetTrackId || universalTracks[0]?.id;
                        if (!destId) return;
                        onAddMediaToUniversalTrack(
                          destId,
                          item.kind === 'video' ? 'video' : 'image',
                          {
                            url: item.url,
                            thumbUrl: item.thumbUrl,
                            label: item.name,
                            durationSec: item.durationSec,
                          }
                        );
                      }}
                      className="h-5 px-1.5 rounded bg-[#233246] hover:bg-[#e04f3e] text-[9px] font-semibold text-white inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
                    >
                      <Plus className="w-2.5 h-2.5" />
                      <span>Piste</span>
                    </span>
                  )}
                  {isFav && <Star className="w-3 h-3 text-[#facc15] fill-[#facc15] shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
