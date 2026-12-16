import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Film,
  Image as ImageIcon,
  Loader2,
  Mic,
  Pause,
  Play,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  HydratedStudioMediaItem,
  formatStudioBytes,
} from '../../utils/studioMediaLibrary';
import {
  VoiceAudioLibraryMeta,
  getSavedVoiceAudioBlob,
} from '../../utils/voiceNoteUtils';
import { formatVideoDuration } from '../../utils/studioVideoLibrary';

interface HubMediaTabProps {
  mediaItems: HydratedStudioMediaItem[];
  isLoading: boolean;
  isImporting: boolean;
  importError: string | null;
  selectedMediaIds: string[];
  onImportFiles: (files: FileList) => void;
  onToggleSelect: (id: string) => void;
  onSelectAll: (ids: string[]) => void;
  onClearSelection: () => void;
  onDeleteMedia: (id: string) => Promise<void>;
  onDismissError: () => void;
}

export const HubMediaTab: React.FC<HubMediaTabProps> = ({
  mediaItems,
  isLoading,
  isImporting,
  importError,
  selectedMediaIds,
  onImportFiles,
  onToggleSelect,
  onSelectAll,
  onClearSelection,
  onDeleteMedia,
  onDismissError,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [filter, setFilter] = useState<'all' | 'image' | 'video' | 'selected'>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<HydratedStudioMediaItem | null>(null);

  const selectedSet = useMemo(() => new Set(selectedMediaIds), [selectedMediaIds]);

  const filtered = useMemo(() => {
    if (filter === 'image') return mediaItems.filter((m) => m.kind === 'image');
    if (filter === 'video') return mediaItems.filter((m) => m.kind === 'video');
    if (filter === 'selected') return mediaItems.filter((m) => selectedSet.has(m.id));
    return mediaItems;
  }, [mediaItems, filter, selectedSet]);

  const imageCount = useMemo(
    () => mediaItems.filter((m) => m.kind === 'image').length,
    [mediaItems]
  );
  const videoCount = useMemo(
    () => mediaItems.filter((m) => m.kind === 'video').length,
    [mediaItems]
  );

  return (
    <div data-testid="studio-hub-media-tab" className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        data-testid="studio-hub-media-file-input"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onImportFiles(e.target.files);
          }
          e.target.value = '';
        }}
      />

      {/* Import Hero Card */}
      <div className="rounded-2xl studio-surface-raised p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <h2 className="text-sm sm:text-base font-extrabold text-[#1F2421]">
            Images &amp; vidéos de fond
          </h2>
          <p className="text-xs text-[#565C58] max-w-xl">
            Importez vos fonds ici, puis cochez uniquement ceux que vous voulez envoyer dans le studio pour cette vidéo.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {selectedMediaIds.length > 0 && (
            <button
              type="button"
              onClick={onClearSelection}
              className="h-9 px-3 rounded-full studio-pill-raised text-xs font-bold text-[#4F5551] cursor-pointer"
            >
              Tout décocher ({selectedMediaIds.length})
            </button>
          )}
          <button
            type="button"
            data-testid="studio-hub-import-media-btn"
            disabled={isImporting}
            onClick={() => fileInputRef.current?.click()}
            className="h-9 px-4 rounded-full studio-pill-mint text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            {isImporting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            <span>{isImporting ? 'Importation…' : 'Importer image / vidéo'}</span>
          </button>
        </div>
      </div>

      {importError && (
        <div className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-2.5 flex items-center justify-between gap-2 text-xs font-semibold text-[#991B1B]">
          <span>{importError}</span>
          <button
            type="button"
            onClick={onDismissError}
            className="w-6 h-6 rounded-full hover:bg-[#FEE2E2] flex items-center justify-center cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Filter Bar */}
      {mediaItems.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-0.5 p-1 rounded-full studio-well-inset">
            {(
              [
                { id: 'all' as const, label: `Tout (${mediaItems.length})` },
                { id: 'image' as const, label: `Images (${imageCount})` },
                { id: 'video' as const, label: `Vidéos (${videoCount})` },
                { id: 'selected' as const, label: `Choisis (${selectedMediaIds.length})` },
              ]
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`h-7 px-3 rounded-full text-[11px] font-bold cursor-pointer transition-all whitespace-nowrap ${
                  filter === f.id
                    ? 'studio-pill-mint'
                    : 'text-[#4F5551] hover:text-[#1F2421]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filtered.length > 0 && (
            <button
              type="button"
              onClick={() => onSelectAll(filtered.map((m) => m.id))}
              className="h-7 px-3 rounded-full studio-pill-blue-soft text-[11px] font-bold cursor-pointer whitespace-nowrap"
            >
              Tout choisir ({filtered.length})
            </button>
          )}
        </div>
      )}

      {/* Content */}
      {isLoading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-2 text-[#565C58]">
          <Loader2 className="w-6 h-6 animate-spin text-[#2563EB]" />
          <span className="text-sm font-semibold">Chargement des médias…</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl studio-surface-stacked px-6 py-14 text-center max-w-lg mx-auto space-y-4">
          <div className="w-14 h-14 rounded-2xl studio-pill-blue-soft flex items-center justify-center mx-auto">
            <ImageIcon className="w-6 h-6 text-[#1D4ED8]" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-extrabold text-[#1F2421]">
              {mediaItems.length === 0
                ? 'Aucun média importé'
                : 'Aucun média pour ce filtre'}
            </h3>
            <p className="text-xs text-[#565C58]">
              Ajoutez vos photos ou vidéos de fond (JPG, PNG, WebP, MP4, MOV). Elles resteront disponibles ici pour vos futures vidéos.
            </p>
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-9 px-4 rounded-full studio-pill-mint text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Choisir des fichiers</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const isSelected = selectedSet.has(item.id);
            const isConfirming = confirmDeleteId === item.id;
            const isDeleting = deletingId === item.id;

            return (
              <article
                key={item.id}
                data-testid={`studio-hub-media-card-${item.id}`}
                className={`rounded-2xl bg-[#F4F2EC] overflow-hidden flex flex-col transition-all ${
                  isSelected
                    ? 'border-2 border-[#2563EB] shadow-[0_8px_22px_-8px_rgba(37,99,235,0.32)]'
                    : 'border border-[#D4D1C8] shadow-[0_6px_18px_-8px_rgba(24,28,26,0.16)]'
                }`}
              >
                <div
                  onClick={() => onToggleSelect(item.id)}
                  className="relative aspect-video bg-[#1F2421] overflow-hidden cursor-pointer group border-b border-[#D4D1C8]"
                >
                  {item.kind === 'video' ? (
                    <video
                      src={item.url}
                      muted
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={item.thumbUrl || item.url}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  )}

                  {/* Selection Checkbox Overlay */}
                  <span
                    className={`absolute top-2.5 left-2.5 h-7 px-2.5 rounded-full text-[10.5px] font-bold inline-flex items-center gap-1 transition-all shadow-sm ${
                      isSelected
                        ? 'studio-pill-mint'
                        : 'bg-white/92 text-[#1F2421] hover:bg-white'
                    }`}
                  >
                    {isSelected ? (
                      <Check className="w-3 h-3 stroke-[3]" />
                    ) : (
                      <span className="w-3 h-3 rounded-full border border-[#8C928E]" />
                    )}
                    <span>{isSelected ? 'Pour cette vidéo' : 'Choisir'}</span>
                  </span>

                  <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-[#1F2421]/75 text-white text-[10px] font-bold backdrop-blur-xs">
                    {item.kind === 'video' ? 'Vidéo' : 'Image'}
                  </span>

                  {item.kind === 'video' && item.durationSec ? (
                    <span className="absolute bottom-2 right-2.5 px-2 py-0.5 rounded-full bg-black/70 text-white text-[10px] font-mono font-bold tabular-nums">
                      {formatVideoDuration(item.durationSec)}
                    </span>
                  ) : null}
                </div>

                <div className="p-3 flex-1 flex flex-col justify-between gap-2.5">
                  <div className="min-w-0">
                    <h3 className="text-xs sm:text-sm font-extrabold text-[#1F2421] truncate">
                      {item.name}
                    </h3>
                    <p className="text-[11px] font-medium text-[#565C58] tabular-nums">
                      {formatStudioBytes(item.sizeBytes)}
                      {item.kind === 'video' && item.durationSec
                        ? ` · ${formatVideoDuration(item.durationSec)}`
                        : ''}
                    </p>
                  </div>

                  {isConfirming ? (
                    <div className="flex items-center gap-1.5 pt-2 border-t border-[#DDDBD2]">
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={async () => {
                          setDeletingId(item.id);
                          try {
                            await onDeleteMedia(item.id);
                            setConfirmDeleteId(null);
                          } finally {
                            setDeletingId(null);
                          }
                        }}
                        className="flex-1 h-8 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        {isDeleting ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                        <span>Supprimer</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="h-8 px-3 rounded-full studio-pill-raised text-[#4F5551] text-xs font-bold cursor-pointer"
                      >
                        Annuler
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 pt-2 border-t border-[#DDDBD2]">
                      <button
                        type="button"
                        onClick={() => onToggleSelect(item.id)}
                        className={`flex-1 h-8 px-3 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                          isSelected ? 'studio-pill-blue-soft' : 'studio-pill-raised text-[#1F2421]'
                        }`}
                      >
                        {isSelected ? <Check className="w-3.5 h-3.5" /> : null}
                        <span>{isSelected ? 'Sélectionné' : 'Amener au studio'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        title="Aperçu"
                        aria-label="Aperçu"
                        className="h-8 w-8 rounded-full studio-pill-raised text-[#3C423E] flex items-center justify-center cursor-pointer shrink-0"
                      >
                        {item.kind === 'video' ? (
                          <Play className="w-3.5 h-3.5" />
                        ) : (
                          <ImageIcon className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        title="Supprimer définitivement"
                        aria-label="Supprimer définitivement"
                        className="h-8 w-8 rounded-full bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] text-[#B91C1C] flex items-center justify-center cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Lightbox Preview */}
      {previewItem && (
        <div
          className="fixed inset-0 z-[10050] bg-[#1F2421]/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="w-full max-w-3xl rounded-2xl studio-surface-raised border border-[#CECBC2] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-2.5 flex items-center justify-between gap-2 bg-[#EAE8E1] border-b border-[#CECBC2]">
              <span className="text-sm font-bold text-[#1F2421] truncate">{previewItem.name}</span>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="w-8 h-8 rounded-full studio-pill-raised flex items-center justify-center cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-black flex items-center justify-center max-h-[75vh]">
              {previewItem.kind === 'video' ? (
                <video
                  src={previewItem.url}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[75vh] w-full object-contain"
                />
              ) : (
                <img
                  src={previewItem.url}
                  alt={previewItem.name}
                  className="max-h-[75vh] w-full object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface HubAudioTabProps {
  audioItems: VoiceAudioLibraryMeta[];
  isLoading: boolean;
  isImporting: boolean;
  importError: string | null;
  selectedAudioIds: string[];
  onImportFiles: (files: FileList) => void;
  onToggleSelect: (id: string) => void;
  onClearSelection: () => void;
  onDeleteAudio: (id: string) => Promise<void>;
  onDismissError: () => void;
}

export const HubAudioTab: React.FC<HubAudioTabProps> = ({
  audioItems,
  isLoading,
  isImporting,
  importError,
  selectedAudioIds,
  onImportFiles,
  onToggleSelect,
  onClearSelection,
  onDeleteAudio,
  onDismissError,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const audioBlobUrlRef = useRef<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [loadingPlayId, setLoadingPlayId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const selectedSet = useMemo(() => new Set(selectedAudioIds), [selectedAudioIds]);

  const stopPreview = () => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current.src = '';
    }
    if (audioBlobUrlRef.current) {
      try {
        URL.revokeObjectURL(audioBlobUrlRef.current);
      } catch {
        // ignore
      }
      audioBlobUrlRef.current = null;
    }
    setPlayingId(null);
  };

  useEffect(() => {
    return () => {
      stopPreview();
    };
  }, []);

  const handleTogglePlay = async (id: string) => {
    if (playingId === id) {
      stopPreview();
      return;
    }
    stopPreview();
    setLoadingPlayId(id);
    try {
      const blob = await getSavedVoiceAudioBlob(id);
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      audioBlobUrlRef.current = url;
      if (!audioPlayerRef.current) {
        audioPlayerRef.current = new Audio();
        audioPlayerRef.current.onended = () => setPlayingId(null);
      }
      audioPlayerRef.current.src = url;
      await audioPlayerRef.current.play();
      setPlayingId(id);
    } catch {
      stopPreview();
    } finally {
      setLoadingPlayId(null);
    }
  };

  return (
    <div data-testid="studio-hub-audio-tab" className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*,video/mp4,.mp3,.wav,.m4a,.ogg,.aac,.flac"
        multiple
        data-testid="studio-hub-audio-file-input"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onImportFiles(e.target.files);
          }
          e.target.value = '';
        }}
      />

      {/* Import Hero Card */}
      <div className="rounded-2xl studio-surface-raised p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <h2 className="text-sm sm:text-base font-extrabold text-[#1F2421]">
            Audios &amp; notes vocales
          </h2>
          <p className="text-xs text-[#565C58] max-w-xl">
            Importez vos fichiers audio (MP3, WAV, M4A, OGG…). Sélectionnez uniquement l’audio que vous souhaitez utiliser dans cette vidéo.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {selectedAudioIds.length > 0 && (
            <button
              type="button"
              onClick={onClearSelection}
              className="h-9 px-3 rounded-full studio-pill-raised text-xs font-bold text-[#4F5551] cursor-pointer"
            >
              Tout décocher ({selectedAudioIds.length})
            </button>
          )}
          <button
            type="button"
            data-testid="studio-hub-import-audio-btn"
            disabled={isImporting}
            onClick={() => fileInputRef.current?.click()}
            className="h-9 px-4 rounded-full studio-pill-mint text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            {isImporting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            <span>{isImporting ? 'Décodage…' : 'Importer un audio'}</span>
          </button>
        </div>
      </div>

      {importError && (
        <div className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-2.5 flex items-center justify-between gap-2 text-xs font-semibold text-[#991B1B]">
          <span>{importError}</span>
          <button
            type="button"
            onClick={onDismissError}
            className="w-6 h-6 rounded-full hover:bg-[#FEE2E2] flex items-center justify-center cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-2 text-[#565C58]">
          <Loader2 className="w-6 h-6 animate-spin text-[#2563EB]" />
          <span className="text-sm font-semibold">Chargement des audios…</span>
        </div>
      ) : audioItems.length === 0 ? (
        <div className="rounded-3xl studio-surface-stacked px-6 py-14 text-center max-w-lg mx-auto space-y-4">
          <div className="w-14 h-14 rounded-2xl studio-pill-blue-soft flex items-center justify-center mx-auto">
            <Mic className="w-6 h-6 text-[#1D4ED8]" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-extrabold text-[#1F2421]">
              Aucun audio importé
            </h3>
            <p className="text-xs text-[#565C58]">
              Importez vos voix, rappels, récitations ou sons ici. Vous pourrez ensuite les écouter et choisir lesquels amener dans le studio.
            </p>
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-9 px-4 rounded-full studio-pill-mint text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Choisir un fichier audio</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {audioItems.map((aud) => {
            const isSelected = selectedSet.has(aud.id);
            const isPlaying = playingId === aud.id;
            const isLoadingPlay = loadingPlayId === aud.id;
            const isConfirming = confirmDeleteId === aud.id;
            const isDeleting = deletingId === aud.id;

            return (
              <div
                key={aud.id}
                data-testid={`studio-hub-audio-card-${aud.id}`}
                className={`rounded-2xl bg-[#F4F2EC] p-3 sm:p-3.5 flex flex-wrap items-center justify-between gap-3 transition-all ${
                  isSelected
                    ? 'border-2 border-[#2563EB] shadow-[0_6px_18px_-8px_rgba(37,99,235,0.3)]'
                    : 'border border-[#D4D1C8] shadow-[0_4px_12px_-6px_rgba(24,28,26,0.14)]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => void handleTogglePlay(aud.id)}
                    aria-label={isPlaying ? 'Mettre en pause' : 'Écouter'}
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-all ${
                      isPlaying ? 'studio-pill-mint' : 'studio-pill-raised text-[#1D4ED8]'
                    }`}
                  >
                    {isLoadingPlay ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : isPlaying ? (
                      <Pause className="w-4 h-4 fill-current" />
                    ) : (
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <h3 className="text-xs sm:text-sm font-extrabold text-[#1F2421] truncate">
                        {aud.name}
                      </h3>
                      {isSelected && (
                        <span className="px-2 py-0.5 rounded-full studio-pill-blue-soft text-[10px] font-bold shrink-0">
                          Pour cette vidéo
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-medium text-[#565C58] tabular-nums">
                      {aud.durationSec > 0 ? `${formatVideoDuration(aud.durationSec)} · ` : ''}
                      {formatStudioBytes(aud.sizeBytes)}
                    </p>
                  </div>
                </div>

                {isConfirming ? (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={async () => {
                        if (playingId === aud.id) stopPreview();
                        setDeletingId(aud.id);
                        try {
                          await onDeleteAudio(aud.id);
                          setConfirmDeleteId(null);
                        } finally {
                          setDeletingId(null);
                        }
                      }}
                      className="h-8 px-3 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      {isDeleting ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                      <span>Supprimer</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="h-8 px-3 rounded-full studio-pill-raised text-[#4F5551] text-xs font-bold cursor-pointer"
                    >
                      Annuler
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleSelect(aud.id)}
                      className={`h-8 px-3 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
                        isSelected ? 'studio-pill-mint' : 'studio-pill-raised text-[#1F2421]'
                      }`}
                    >
                      {isSelected ? <Check className="w-3.5 h-3.5" /> : <Film className="w-3.5 h-3.5 text-[#1D4ED8]" />}
                      <span>{isSelected ? 'Sélectionné' : 'Amener au studio'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(aud.id)}
                      title="Supprimer définitivement"
                      aria-label="Supprimer définitivement"
                      className="h-8 w-8 rounded-full bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] text-[#B91C1C] flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
