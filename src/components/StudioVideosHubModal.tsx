import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Crown,
  Download,
  Film,
  Loader2,
  Mic,
  Play,
  Plus,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { SubscriptionStatusDTO } from '../lib/supabase';
import { getPlanRules, getRemainingVideos } from '../utils/subscriptionPlans';
import { useBackgroundVideoExport } from '../utils/backgroundVideoExportManager';
import {
  CreatedVideoEntry,
  CreatedVideoMode,
  deleteCreatedVideoFromLibrary,
  formatVideoBytes,
  formatVideoDuration,
  getCreatedVideoBlob,
  listCreatedVideosFromLibrary,
  subscribeVideoLibraryUpdated,
} from '../utils/studioVideoLibrary';

export interface StudioVideosHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenEditor: () => void;
  onOpenPlansModal?: () => void;
  subscriptionStatus?: SubscriptionStatusDTO | null;
}

const MODE_LABELS: Record<CreatedVideoMode, string> = {
  quran: 'Coran',
  quiz: 'Quiz',
  voice_note: 'Note Audio',
};

function formatCreatedDate(ts: number): string {
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  } catch {
    return '';
  }
}

export const StudioVideosHubModal: React.FC<StudioVideosHubModalProps> = ({
  isOpen,
  onClose,
  onOpenEditor,
  onOpenPlansModal,
  subscriptionStatus,
}) => {
  const [videos, setVideos] = useState<CreatedVideoEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [modeFilter, setModeFilter] = useState<'all' | CreatedVideoMode>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [previewVideo, setPreviewVideo] = useState<{
    entry: CreatedVideoEntry;
    url: string;
  } | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);

  const bgExport = useBackgroundVideoExport();
  const planId = subscriptionStatus?.planId || 'free';
  const planRules = useMemo(
    () => getPlanRules(planId, subscriptionStatus?.email),
    [planId, subscriptionStatus?.email]
  );
  const remainingVideos = useMemo(
    () =>
      getRemainingVideos(
        planId,
        subscriptionStatus?.videosUsedThisMonth ?? 0,
        subscriptionStatus?.email
      ),
    [planId, subscriptionStatus?.videosUsedThisMonth, subscriptionStatus?.email]
  );
  const quotaText = !Number.isFinite(remainingVideos)
    ? `Forfait ${planRules.name} · Illimité`
    : `Forfait ${planRules.name} · ${remainingVideos} restante${remainingVideos > 1 ? 's' : ''}`;

  const refreshList = useCallback(async () => {
    try {
      const items = await listCreatedVideosFromLibrary();
      setVideos(items);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    setIsLoading(true);
    setConfirmDeleteId(null);
    setPreviewError(null);
    void refreshList();
    const unsubscribe = subscribeVideoLibraryUpdated(() => {
      void refreshList();
    });
    return () => {
      unsubscribe();
    };
  }, [isOpen, refreshList]);

  useEffect(() => {
    return () => {
      if (previewVideo?.url) {
        try {
          URL.revokeObjectURL(previewVideo.url);
        } catch {
          // ignore
        }
      }
    };
  }, [previewVideo?.url]);

  const filteredVideos = useMemo(() => {
    if (modeFilter === 'all') return videos;
    return videos.filter((v) => v.mode === modeFilter);
  }, [videos, modeFilter]);

  const handleClosePreview = useCallback(() => {
    setPreviewVideo((prev) => {
      if (prev?.url) {
        try {
          URL.revokeObjectURL(prev.url);
        } catch {
          // ignore
        }
      }
      return null;
    });
    setPreviewError(null);
  }, []);

  const handlePlayVideo = useCallback(async (entry: CreatedVideoEntry) => {
    setPreviewError(null);
    const blob = await getCreatedVideoBlob(entry.id);
    if (!blob) {
      setPreviewError(
        'Le fichier vidéo n’est plus stocké localement sur cet appareil.'
      );
      return;
    }
    const url = URL.createObjectURL(blob);
    setPreviewVideo((prev) => {
      if (prev?.url) {
        try {
          URL.revokeObjectURL(prev.url);
        } catch {
          // ignore
        }
      }
      return { entry, url };
    });
  }, []);

  const handleDownloadVideo = useCallback(async (entry: CreatedVideoEntry) => {
    setPreviewError(null);
    const blob = await getCreatedVideoBlob(entry.id);
    if (!blob) {
      setPreviewError(
        'Le fichier vidéo n’est plus disponible localement pour le téléchargement.'
      );
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = entry.filename || 'video-sanctuaire.mp4';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // ignore
      }
    }, 3000);
  }, []);

  const handleDeleteVideo = useCallback(
    async (id: string) => {
      setDeletingId(id);
      setPreviewError(null);
      try {
        if (previewVideo?.entry.id === id) {
          handleClosePreview();
        }
        await deleteCreatedVideoFromLibrary(id);
        setVideos((prev) => prev.filter((v) => v.id !== id));
        setConfirmDeleteId(null);
      } finally {
        setDeletingId(null);
      }
    },
    [previewVideo?.entry.id, handleClosePreview]
  );

  if (!isOpen) return null;

  return (
    <div
      data-testid="studio-videos-hub"
      className="fixed inset-0 z-[10020] bg-[#F4F7F5] dark:bg-[#0F1E16] text-neutral-900 dark:text-neutral-100 flex flex-col overflow-hidden animate-in fade-in duration-200"
    >
      {/* Top Header */}
      <header className="shrink-0 bg-white/95 dark:bg-[#15281E]/95 backdrop-blur-md border-b border-neutral-200/90 dark:border-emerald-500/20 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            data-testid="studio-hub-back-btn"
            onClick={() => {
              handleClosePreview();
              onClose();
            }}
            className="w-9 h-9 rounded-xl bg-neutral-100 dark:bg-emerald-950/70 hover:bg-neutral-200 dark:hover:bg-emerald-900/80 border border-neutral-200/80 dark:border-emerald-500/25 flex items-center justify-center text-neutral-800 dark:text-emerald-100 cursor-pointer transition shrink-0"
            aria-label="Retour"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-neutral-900 dark:text-white truncate">
              Mes vidéos · Studio
            </h1>
            <p className="text-[11px] sm:text-xs font-medium text-neutral-600 dark:text-emerald-200/75 truncate tabular-nums">
              {videos.length} vidéo{videos.length > 1 ? 's' : ''} créée{videos.length > 1 ? 's' : ''} · {quotaText}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onOpenPlansModal && (
            <button
              type="button"
              onClick={onOpenPlansModal}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 text-amber-900 dark:text-amber-200 border border-amber-300/60 dark:border-amber-600/40 text-xs font-bold cursor-pointer transition"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Forfaits</span>
            </button>
          )}
          <button
            type="button"
            data-testid="studio-hub-new-video-btn"
            onClick={() => {
              handleClosePreview();
              onOpenEditor();
            }}
            className="h-9 px-3.5 sm:px-4 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition active:scale-95 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle vidéo</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-6xl mx-auto space-y-5">
          {/* Active background export indicator if running */}
          {bgExport.status === 'preparing' && (
            <div className="rounded-2xl bg-white dark:bg-[#193226] border border-emerald-500/35 p-4 flex items-center gap-3.5 shadow-sm">
              <Loader2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 animate-spin shrink-0" />
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="truncate">{bgExport.summaryLabel || 'Exportation en cours…'}</span>
                  <span className="font-mono text-emerald-700 dark:text-emerald-300 tabular-nums shrink-0">
                    {Math.round(bgExport.progressPct)}%
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-neutral-200 dark:bg-emerald-950 overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 transition-all duration-300"
                    style={{ width: `${Math.max(4, Math.min(100, bgExport.progressPct))}%` }}
                  />
                </div>
                <p className="text-[11px] text-neutral-600 dark:text-emerald-200/75 truncate">
                  {bgExport.statusLabel}
                </p>
              </div>
            </div>
          )}

          {previewError && (
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300/70 dark:border-rose-700/50 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs text-rose-800 dark:text-rose-200">
              <span>{previewError}</span>
              <button
                type="button"
                onClick={() => setPreviewError(null)}
                className="w-6 h-6 rounded-lg hover:bg-black/10 flex items-center justify-center cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Filter Pills */}
          {videos.length > 0 && (
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                {(
                  [
                    { id: 'all' as const, label: `Toutes (${videos.length})` },
                    {
                      id: 'quran' as const,
                      label: `Coran (${videos.filter((v) => v.mode === 'quran').length})`,
                    },
                    {
                      id: 'quiz' as const,
                      label: `Quiz (${videos.filter((v) => v.mode === 'quiz').length})`,
                    },
                    {
                      id: 'voice_note' as const,
                      label: `Notes Audio (${videos.filter((v) => v.mode === 'voice_note').length})`,
                    },
                  ]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setModeFilter(tab.id)}
                    className={`h-8 px-3 rounded-xl text-xs font-bold cursor-pointer transition border ${
                      modeFilter === tab.id
                        ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                        : 'bg-white dark:bg-[#193226] text-neutral-700 dark:text-emerald-100 border-neutral-200 dark:border-emerald-500/25 hover:border-emerald-500/50'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Loading State */}
          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-neutral-500 dark:text-emerald-200/70">
              <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
              <span className="text-sm font-medium">Chargement de vos vidéos…</span>
            </div>
          ) : filteredVideos.length === 0 ? (
            <div
              data-testid="studio-hub-empty-state"
              className="rounded-3xl bg-white dark:bg-[#193226] border border-neutral-200/90 dark:border-emerald-500/25 px-6 py-16 text-center max-w-xl mx-auto shadow-xs space-y-4"
            >
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-300/60 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 flex items-center justify-center mx-auto">
                <Film className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-lg font-extrabold text-neutral-900 dark:text-white">
                  {videos.length === 0
                    ? 'Aucune vidéo créée pour le moment'
                    : 'Aucune vidéo dans cette catégorie'}
                </h2>
                <p className="text-sm text-neutral-600 dark:text-emerald-100/75">
                  Toutes les vidéos exportées depuis le studio apparaîtront ici automatiquement. Vous pourrez les revoir, les télécharger ou les supprimer définitivement.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenEditor}
                className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-sm font-extrabold cursor-pointer shadow-sm transition active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Ouvrir le studio de montage</span>
              </button>
            </div>
          ) : (
            <div
              data-testid="studio-hub-video-grid"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {filteredVideos.map((vid) => {
                const isConfirming = confirmDeleteId === vid.id;
                const isDeleting = deletingId === vid.id;
                const ModeIcon =
                  vid.mode === 'quiz' ? Trophy : vid.mode === 'voice_note' ? Mic : Film;

                return (
                  <article
                    key={vid.id}
                    data-testid={`studio-hub-video-card-${vid.id}`}
                    className="rounded-2xl bg-white dark:bg-[#193226] border border-neutral-200/90 dark:border-emerald-500/25 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
                  >
                    {/* Thumbnail / Poster */}
                    <div
                      onClick={() => vid.hasBlob && void handlePlayVideo(vid)}
                      className={`relative aspect-video bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#042F2E] flex items-center justify-center overflow-hidden ${
                        vid.hasBlob ? 'cursor-pointer group' : ''
                      }`}
                    >
                      {vid.thumbnailDataUrl ? (
                        <img
                          src={vid.thumbnailDataUrl}
                          alt={vid.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <ModeIcon className="w-10 h-10 text-emerald-200/60" />
                      )}

                      <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/65 to-transparent pointer-events-none" />

                      {/* Corner metadata */}
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/55 text-white text-[10px] font-bold backdrop-blur-xs">
                        {MODE_LABELS[vid.mode]}
                      </span>
                      <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/55 text-amber-200 text-[10px] font-mono font-bold backdrop-blur-xs">
                        {vid.aspectLabel}
                      </span>
                      <span className="absolute bottom-2 right-2.5 px-1.5 py-0.5 rounded bg-black/65 text-white text-[10px] font-mono font-bold tabular-nums">
                        {formatVideoDuration(vid.durationSec)}
                      </span>

                      {vid.hasBlob && (
                        <div className="absolute inset-0 flex items-center justify-center opacity-90 group-hover:opacity-100 transition-opacity">
                          <span className="w-11 h-11 rounded-full bg-white/90 text-emerald-900 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                            <Play className="w-5 h-5 fill-current ml-0.5" />
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Details & Actions */}
                    <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <h3 className="text-sm font-extrabold text-neutral-900 dark:text-white truncate">
                          {vid.title}
                        </h3>
                        <p className="text-[11px] font-medium text-neutral-600 dark:text-emerald-200/75 tabular-nums truncate">
                          {formatCreatedDate(vid.createdAt)} · {vid.qualityLabel} · {formatVideoBytes(vid.sizeBytes)}
                        </p>
                      </div>

                      {isConfirming ? (
                        <div className="flex items-center gap-1.5 pt-2 border-t border-neutral-200/80 dark:border-emerald-500/20">
                          <button
                            type="button"
                            data-testid={`studio-hub-confirm-delete-${vid.id}`}
                            disabled={isDeleting}
                            onClick={() => void handleDeleteVideo(vid.id)}
                            className="flex-1 h-8 px-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-1"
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
                            className="h-8 px-3 rounded-lg bg-neutral-100 dark:bg-emerald-950/70 hover:bg-neutral-200 text-neutral-700 dark:text-emerald-100 text-xs font-semibold cursor-pointer"
                          >
                            Annuler
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 pt-2 border-t border-neutral-200/80 dark:border-emerald-500/20">
                          <button
                            type="button"
                            disabled={!vid.hasBlob}
                            onClick={() => void handlePlayVideo(vid)}
                            className="flex-1 h-8 px-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:bg-neutral-200 dark:disabled:bg-emerald-950/50 disabled:text-neutral-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer disabled:cursor-not-allowed transition"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Lire</span>
                          </button>
                          <button
                            type="button"
                            disabled={!vid.hasBlob}
                            onClick={() => void handleDownloadVideo(vid)}
                            title="Télécharger la vidéo"
                            className="h-8 px-2.5 rounded-lg bg-neutral-100 dark:bg-emerald-950/70 hover:bg-neutral-200 dark:hover:bg-emerald-900 disabled:opacity-45 text-neutral-800 dark:text-emerald-100 text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer disabled:cursor-not-allowed transition"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            data-testid={`studio-hub-delete-btn-${vid.id}`}
                            onClick={() => setConfirmDeleteId(vid.id)}
                            title="Supprimer définitivement"
                            className="h-8 px-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 text-xs font-bold inline-flex items-center justify-center cursor-pointer transition"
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
        </div>
      </main>

      {/* Inline Video Preview Modal */}
      {previewVideo && (
        <div
          className="fixed inset-0 z-[10040] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={handleClosePreview}
        >
          <div
            className="w-full max-w-3xl rounded-2xl bg-[#0D1A13] border border-emerald-500/30 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 flex items-center justify-between gap-2 border-b border-emerald-500/20">
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-white truncate">
                  {previewVideo.entry.title}
                </h3>
                <p className="text-[11px] text-emerald-200/75 tabular-nums">
                  {previewVideo.entry.qualityLabel} · {previewVideo.entry.aspectLabel} · {formatVideoDuration(previewVideo.entry.durationSec)}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleDownloadVideo(previewVideo.entry)}
                  className="h-8 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Télécharger</span>
                </button>
                <button
                  type="button"
                  onClick={handleClosePreview}
                  aria-label="Fermer la lecture"
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="bg-black flex items-center justify-center max-h-[75vh]">
              <video
                src={previewVideo.url}
                controls
                autoPlay
                playsInline
                className="max-h-[75vh] w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
