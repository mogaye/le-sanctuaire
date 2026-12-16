import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Crown,
  Download,
  FilePenLine,
  Film,
  Loader2,
  Mic,
  Pencil,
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
import {
  StudioDraftSnapshot,
  deleteStudioDraft,
  duplicateStudioDraft,
  formatRelativeDraftTime,
  listStudioDrafts,
  renameStudioDraft,
  subscribeStudioDraftsUpdated,
} from '../utils/studioDrafts';

export interface StudioVideosHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenEditor: () => void;
  onResumeDraft?: (draftId: string) => void;
  onOpenPlansModal?: () => void;
  subscriptionStatus?: SubscriptionStatusDTO | null;
}

type HubSectionTab = 'all' | 'drafts' | 'videos';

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
  onResumeDraft,
  onOpenPlansModal,
  subscriptionStatus,
}) => {
  const [videos, setVideos] = useState<CreatedVideoEntry[]>([]);
  const [drafts, setDrafts] = useState<StudioDraftSnapshot[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [sectionTab, setSectionTab] = useState<HubSectionTab>('all');
  const [modeFilter, setModeFilter] = useState<'all' | CreatedVideoMode>('all');
  const [confirmDeleteVideoId, setConfirmDeleteVideoId] = useState<string | null>(null);
  const [deletingVideoId, setDeletingVideoId] = useState<string | null>(null);
  const [confirmDeleteDraftId, setConfirmDeleteDraftId] = useState<string | null>(null);
  const [editingDraftId, setEditingDraftId] = useState<string | null>(null);
  const [editingDraftTitle, setEditingDraftTitle] = useState<string>('');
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

  const refreshVideos = useCallback(async () => {
    try {
      const items = await listCreatedVideosFromLibrary();
      setVideos(items);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshDrafts = useCallback(() => {
    setDrafts(listStudioDrafts());
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    setIsLoading(true);
    setConfirmDeleteVideoId(null);
    setConfirmDeleteDraftId(null);
    setEditingDraftId(null);
    setPreviewError(null);
    refreshDrafts();
    void refreshVideos();
    const unsubVideos = subscribeVideoLibraryUpdated(() => {
      void refreshVideos();
    });
    const unsubDrafts = subscribeStudioDraftsUpdated(() => {
      refreshDrafts();
    });
    return () => {
      unsubVideos();
      unsubDrafts();
    };
  }, [isOpen, refreshVideos, refreshDrafts]);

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

  const filteredDrafts = useMemo(() => {
    if (modeFilter === 'all') return drafts;
    return drafts.filter((d) => d.mode === modeFilter);
  }, [drafts, modeFilter]);

  const showDraftsSection = sectionTab === 'all' || sectionTab === 'drafts';
  const showVideosSection = sectionTab === 'all' || sectionTab === 'videos';
  const totalCount = drafts.length + videos.length;
  const visibleCount =
    (showDraftsSection ? filteredDrafts.length : 0) +
    (showVideosSection ? filteredVideos.length : 0);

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
      setDeletingVideoId(id);
      setPreviewError(null);
      try {
        if (previewVideo?.entry.id === id) {
          handleClosePreview();
        }
        await deleteCreatedVideoFromLibrary(id);
        setVideos((prev) => prev.filter((v) => v.id !== id));
        setConfirmDeleteVideoId(null);
      } finally {
        setDeletingVideoId(null);
      }
    },
    [previewVideo?.entry.id, handleClosePreview]
  );

  const handleDeleteDraft = useCallback((id: string) => {
    if (deleteStudioDraft(id)) {
      setDrafts((prev) => prev.filter((d) => d.id !== id));
    }
    setConfirmDeleteDraftId(null);
    if (editingDraftId === id) {
      setEditingDraftId(null);
      setEditingDraftTitle('');
    }
  }, [editingDraftId]);

  const handleDuplicateDraft = useCallback((id: string) => {
    const dup = duplicateStudioDraft(id);
    if (dup) {
      setDrafts(listStudioDrafts());
    }
  }, []);

  const handleCommitRenameDraft = useCallback(
    (id: string) => {
      const trimmed = editingDraftTitle.trim();
      if (trimmed) {
        renameStudioDraft(id, trimmed);
        setDrafts(listStudioDrafts());
      }
      setEditingDraftId(null);
      setEditingDraftTitle('');
    },
    [editingDraftTitle]
  );

  const handleResumeDraftClick = useCallback(
    (id: string) => {
      handleClosePreview();
      if (onResumeDraft) {
        onResumeDraft(id);
      } else {
        onOpenEditor();
      }
    },
    [handleClosePreview, onResumeDraft, onOpenEditor]
  );

  if (!isOpen) return null;

  return (
    <div
      data-testid="studio-videos-hub"
      className="fixed inset-0 z-[10020] studio-paper-canvas text-[#1F2421] flex flex-col overflow-hidden animate-in fade-in duration-200"
    >
      {/* Top Header matching StudioTopBar tactile stone-white & royal blue palette */}
      <header className="shrink-0 bg-[#EAE8E1]/95 backdrop-blur-sm border-b border-[#CECBC2] shadow-[0_2px_10px_rgba(24,28,26,0.06)] px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            type="button"
            data-testid="studio-hub-back-btn"
            onClick={() => {
              handleClosePreview();
              onClose();
            }}
            className="w-9 h-9 rounded-full studio-pill-raised flex items-center justify-center text-[#1F2421] cursor-pointer transition-all shrink-0"
            aria-label="Retour"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="w-9 h-9 rounded-xl studio-pill-mint flex items-center justify-center shrink-0">
            <Film className="w-4 h-4 text-white" />
          </div>

          <div className="min-w-0 leading-tight">
            <h1 className="text-[15px] sm:text-[17px] font-bold tracking-tight text-[#1F2421] truncate">
              Mes vidéos · Studio
            </h1>
            <p className="text-[11px] sm:text-xs font-medium text-[#565C58] truncate tabular-nums">
              {videos.length} vidéo{videos.length > 1 ? 's' : ''} · {drafts.length} brouillon{drafts.length > 1 ? 's' : ''} · {quotaText}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onOpenPlansModal && (
            <button
              type="button"
              onClick={onOpenPlansModal}
              className="hidden sm:inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[#FFF7ED] hover:bg-[#FFEDD5] text-[#9A3412] border border-[#FDBA74] text-xs font-bold cursor-pointer transition-colors"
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
            className="h-9 px-3.5 sm:px-4 rounded-full studio-pill-mint text-xs sm:text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle vidéo</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-6xl mx-auto space-y-5">
          {/* Active background export indicator */}
          {bgExport.status === 'preparing' && (
            <div className="rounded-2xl studio-surface-raised p-4 flex items-center gap-3.5">
              <Loader2 className="w-5 h-5 text-[#2563EB] animate-spin shrink-0" />
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#1F2421]">
                  <span className="truncate">{bgExport.summaryLabel || 'Exportation en cours…'}</span>
                  <span className="font-mono text-[#1D4ED8] tabular-nums shrink-0">
                    {Math.round(bgExport.progressPct)}%
                  </span>
                </div>
                <div className="h-2 rounded-full studio-well-inset overflow-hidden p-0.5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#3B82F6] to-[#2563EB] transition-all duration-300"
                    style={{ width: `${Math.max(4, Math.min(100, bgExport.progressPct))}%` }}
                  />
                </div>
                <p className="text-[11px] text-[#565C58] truncate">
                  {bgExport.statusLabel}
                </p>
              </div>
            </div>
          )}

          {previewError && (
            <div className="rounded-2xl bg-[#FEF2F2] border border-[#EF4444]/35 px-4 py-2.5 flex items-center justify-between gap-2 text-xs font-semibold text-[#991B1B]">
              <span>{previewError}</span>
              <button
                type="button"
                onClick={() => setPreviewError(null)}
                className="w-6 h-6 rounded-full hover:bg-[#FEE2E2] flex items-center justify-center cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Unified Section & Mode Filters in tactile recessed well */}
          {totalCount > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Afficher les projets"
                className="inline-flex items-center gap-0.5 p-1 rounded-full studio-well-inset"
              >
                {(
                  [
                    { id: 'all' as const, label: `Tout (${totalCount})` },
                    { id: 'drafts' as const, label: `Brouillons (${drafts.length})` },
                    { id: 'videos' as const, label: `Vidéos (${videos.length})` },
                  ]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={sectionTab === tab.id}
                    data-testid={`studio-hub-tab-${tab.id}`}
                    onClick={() => setSectionTab(tab.id)}
                    className={`h-7 px-3 rounded-full text-xs font-bold cursor-pointer transition-all whitespace-nowrap ${
                      sectionTab === tab.id
                        ? 'studio-pill-mint'
                        : 'text-[#4F5551] hover:text-[#1F2421]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {(
                  [
                    { id: 'all' as const, label: 'Tous types' },
                    { id: 'quran' as const, label: 'Coran' },
                    { id: 'quiz' as const, label: 'Quiz' },
                    { id: 'voice_note' as const, label: 'Note Audio' },
                  ]
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setModeFilter(m.id)}
                    className={`h-7 px-3 rounded-full text-[11px] font-bold cursor-pointer transition-all whitespace-nowrap ${
                      modeFilter === m.id
                        ? 'studio-pill-blue-soft'
                        : 'studio-pill-raised text-[#4F5551]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Loading State */}
          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-[#565C58]">
              <Loader2 className="w-6 h-6 animate-spin text-[#2563EB]" />
              <span className="text-sm font-semibold">Chargement de vos projets…</span>
            </div>
          ) : visibleCount === 0 ? (
            <div
              data-testid="studio-hub-empty-state"
              className="rounded-3xl studio-surface-stacked px-6 py-16 text-center max-w-xl mx-auto space-y-5 mt-6"
            >
              <div className="w-16 h-16 rounded-2xl studio-pill-blue-soft flex items-center justify-center mx-auto">
                <Film className="w-7 h-7 text-[#1D4ED8]" />
              </div>
              <div className="space-y-2">
                <h2 className="text-lg sm:text-xl font-extrabold text-[#1F2421]">
                  {totalCount === 0
                    ? 'Aucun projet pour le moment'
                    : sectionTab === 'drafts'
                    ? 'Aucun brouillon enregistré'
                    : sectionTab === 'videos'
                    ? 'Aucune vidéo exportée'
                    : 'Aucun résultat dans cette catégorie'}
                </h2>
                <p className="text-sm text-[#565C58] max-w-md mx-auto leading-relaxed">
                  Vos montages sont sauvegardés automatiquement en brouillon pendant l’édition, et toutes les vidéos exportées apparaissent ici.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenEditor}
                className="inline-flex items-center gap-2 h-10 px-5 rounded-full studio-pill-mint text-sm font-bold cursor-pointer transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Ouvrir le studio de montage</span>
              </button>
            </div>
          ) : (
            <div className="space-y-7">
              {/* Drafts Section */}
              {showDraftsSection && filteredDrafts.length > 0 && (
                <section data-testid="studio-hub-drafts-section" className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FilePenLine className="w-4 h-4 text-[#1D4ED8]" />
                      <h2 className="text-sm font-extrabold tracking-tight text-[#1F2421]">
                        Brouillons &amp; auto-sauvegarde
                      </h2>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full studio-pill-blue-soft tabular-nums">
                        {filteredDrafts.length}
                      </span>
                    </div>
                  </div>

                  <div
                    data-testid="studio-hub-draft-grid"
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                  >
                    {filteredDrafts.map((draft) => {
                      const isConfirming = confirmDeleteDraftId === draft.id;
                      const isRenaming = editingDraftId === draft.id;
                      const ModeIcon =
                        draft.mode === 'quiz'
                          ? Trophy
                          : draft.mode === 'voice_note'
                          ? Mic
                          : Film;

                      return (
                        <article
                          key={draft.id}
                          data-testid={`studio-hub-draft-card-${draft.id}`}
                          className="rounded-2xl bg-[#F4F2EC] border border-[#D4D1C8] shadow-[0_6px_18px_-8px_rgba(24,28,26,0.16),inset_0_1px_0_rgba(255,255,255,0.85)] overflow-hidden flex flex-col hover:border-[#3B82F6]/50 transition-colors"
                        >
                          {/* Preview Thumbnail */}
                          <div
                            onClick={() => handleResumeDraftClick(draft.id)}
                            className="relative aspect-video bg-gradient-to-br from-[#DCE8FB] via-[#E8E6DF] to-[#D4D1C8] flex items-center justify-center overflow-hidden cursor-pointer group border-b border-[#D4D1C8]"
                          >
                            {draft.thumbnailUrl ? (
                              <img
                                src={draft.thumbnailUrl}
                                alt={draft.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-2xl studio-pill-raised flex items-center justify-center">
                                <ModeIcon className="w-6 h-6 text-[#1D4ED8]" />
                              </div>
                            )}

                            <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/45 to-transparent pointer-events-none" />

                            <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                              <span className="px-2 py-0.5 rounded-full bg-[#EFF6FF]/95 border border-[#93C5FD] text-[#1D4ED8] text-[10px] font-bold shadow-xs">
                                {draft.savedKind === 'manual' ? 'Brouillon' : 'Auto'}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-[#1F2421]/75 text-white text-[10px] font-bold backdrop-blur-xs">
                                {MODE_LABELS[draft.mode]}
                              </span>
                            </div>

                            <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-[#1F2421]/75 text-white text-[10px] font-mono font-bold backdrop-blur-xs">
                              {draft.aspectLabel}
                            </span>

                            <span className="absolute bottom-2 left-2.5 px-2 py-0.5 rounded-full bg-white/90 text-[#1F2421] text-[10px] font-semibold shadow-xs">
                              {formatRelativeDraftTime(draft.updatedAt)}
                            </span>
                          </div>

                          {/* Card Body */}
                          <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                            <div className="space-y-1 min-w-0">
                              {isRenaming ? (
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="text"
                                    value={editingDraftTitle}
                                    onChange={(e) => setEditingDraftTitle(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') handleCommitRenameDraft(draft.id);
                                      if (e.key === 'Escape') {
                                        setEditingDraftId(null);
                                        setEditingDraftTitle('');
                                      }
                                    }}
                                    autoFocus
                                    maxLength={90}
                                    aria-label="Nouveau titre du brouillon"
                                    className="flex-1 min-w-0 h-8 px-2.5 rounded-lg studio-input-inset text-xs font-bold text-[#1F2421]"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleCommitRenameDraft(draft.id)}
                                    aria-label="Valider le nom"
                                    className="w-8 h-8 rounded-full studio-pill-mint flex items-center justify-center cursor-pointer shrink-0"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center justify-between gap-1.5 min-w-0">
                                  <h3 className="text-sm font-extrabold text-[#1F2421] truncate">
                                    {draft.title}
                                  </h3>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingDraftId(draft.id);
                                      setEditingDraftTitle(draft.title);
                                    }}
                                    title="Renommer le brouillon"
                                    aria-label="Renommer le brouillon"
                                    className="w-6 h-6 rounded-full hover:bg-[#E3E1DA] text-[#565C58] hover:text-[#1F2421] flex items-center justify-center cursor-pointer shrink-0"
                                  >
                                    <Pencil className="w-3 h-3" />
                                  </button>
                                </div>
                              )}
                              <p className="text-[11px] font-medium text-[#565C58] truncate tabular-nums">
                                {draft.summary} · {draft.qualityId.toUpperCase()}
                              </p>
                            </div>

                            {isConfirming ? (
                              <div className="flex items-center gap-1.5 pt-2 border-t border-[#DDDBD2]">
                                <button
                                  type="button"
                                  data-testid={`studio-hub-confirm-delete-draft-${draft.id}`}
                                  onClick={() => handleDeleteDraft(draft.id)}
                                  className="flex-1 h-8 px-2.5 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Supprimer</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteDraftId(null)}
                                  className="h-8 px-3 rounded-full studio-pill-raised text-[#4F5551] text-xs font-bold cursor-pointer"
                                >
                                  Annuler
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5 pt-2 border-t border-[#DDDBD2]">
                                <button
                                  type="button"
                                  data-testid={`studio-hub-resume-draft-${draft.id}`}
                                  onClick={() => handleResumeDraftClick(draft.id)}
                                  className="flex-1 h-8 px-3 rounded-full studio-pill-mint text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                                >
                                  <Play className="w-3 h-3 fill-current" />
                                  <span>Reprendre</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDuplicateDraft(draft.id)}
                                  title="Dupliquer le brouillon"
                                  aria-label="Dupliquer le brouillon"
                                  className="h-8 w-8 rounded-full studio-pill-raised text-[#3C423E] flex items-center justify-center cursor-pointer transition-all shrink-0"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  data-testid={`studio-hub-delete-draft-${draft.id}`}
                                  onClick={() => setConfirmDeleteDraftId(draft.id)}
                                  title="Supprimer définitivement"
                                  aria-label="Supprimer définitivement"
                                  className="h-8 w-8 rounded-full bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] text-[#B91C1C] flex items-center justify-center cursor-pointer transition-colors shrink-0"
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
                </section>
              )}

              {/* Exported Videos Section */}
              {showVideosSection && filteredVideos.length > 0 && (
                <section data-testid="studio-hub-videos-section" className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Film className="w-4 h-4 text-[#1D4ED8]" />
                    <h2 className="text-sm font-extrabold tracking-tight text-[#1F2421]">
                      Vidéos exportées
                    </h2>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full studio-pill-raised text-[#4F5551] tabular-nums">
                      {filteredVideos.length}
                    </span>
                  </div>

                  <div
                    data-testid="studio-hub-video-grid"
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                  >
                    {filteredVideos.map((vid) => {
                      const isConfirming = confirmDeleteVideoId === vid.id;
                      const isDeleting = deletingVideoId === vid.id;
                      const ModeIcon =
                        vid.mode === 'quiz'
                          ? Trophy
                          : vid.mode === 'voice_note'
                          ? Mic
                          : Film;

                      return (
                        <article
                          key={vid.id}
                          data-testid={`studio-hub-video-card-${vid.id}`}
                          className="rounded-2xl bg-[#F4F2EC] border border-[#D4D1C8] shadow-[0_6px_18px_-8px_rgba(24,28,26,0.16),inset_0_1px_0_rgba(255,255,255,0.85)] overflow-hidden flex flex-col hover:border-[#3B82F6]/50 transition-colors"
                        >
                          {/* Thumbnail / Poster */}
                          <div
                            onClick={() => vid.hasBlob && void handlePlayVideo(vid)}
                            className={`relative aspect-video bg-gradient-to-br from-[#2B3340] via-[#1F2421] to-[#111512] flex items-center justify-center overflow-hidden border-b border-[#D4D1C8] ${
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
                              <ModeIcon className="w-10 h-10 text-white/55" />
                            )}

                            <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/65 to-transparent pointer-events-none" />

                            <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-[#1F2421]/75 text-white text-[10px] font-bold backdrop-blur-xs">
                              {MODE_LABELS[vid.mode]}
                            </span>
                            <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-[#1F2421]/75 text-[#DBEAFE] text-[10px] font-mono font-bold backdrop-blur-xs">
                              {vid.aspectLabel}
                            </span>
                            <span className="absolute bottom-2 right-2.5 px-2 py-0.5 rounded-full bg-black/70 text-white text-[10px] font-mono font-bold tabular-nums">
                              {formatVideoDuration(vid.durationSec)}
                            </span>

                            {vid.hasBlob && (
                              <div className="absolute inset-0 flex items-center justify-center opacity-90 group-hover:opacity-100 transition-opacity">
                                <span className="w-11 h-11 rounded-full studio-pill-mint flex items-center justify-center group-hover:scale-105 transition-transform">
                                  <Play className="w-5 h-5 fill-current ml-0.5" />
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Details & Actions */}
                          <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                            <div className="space-y-1 min-w-0">
                              <h3 className="text-sm font-extrabold text-[#1F2421] truncate">
                                {vid.title}
                              </h3>
                              <p className="text-[11px] font-medium text-[#565C58] tabular-nums truncate">
                                {formatCreatedDate(vid.createdAt)} · {vid.qualityLabel} · {formatVideoBytes(vid.sizeBytes)}
                              </p>
                            </div>

                            {isConfirming ? (
                              <div className="flex items-center gap-1.5 pt-2 border-t border-[#DDDBD2]">
                                <button
                                  type="button"
                                  data-testid={`studio-hub-confirm-delete-${vid.id}`}
                                  disabled={isDeleting}
                                  onClick={() => void handleDeleteVideo(vid.id)}
                                  className="flex-1 h-8 px-2.5 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-1"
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
                                  onClick={() => setConfirmDeleteVideoId(null)}
                                  className="h-8 px-3 rounded-full studio-pill-raised text-[#4F5551] text-xs font-bold cursor-pointer"
                                >
                                  Annuler
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5 pt-2 border-t border-[#DDDBD2]">
                                <button
                                  type="button"
                                  disabled={!vid.hasBlob}
                                  onClick={() => void handlePlayVideo(vid)}
                                  className="flex-1 h-8 px-3 rounded-full studio-pill-mint disabled:opacity-45 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed transition-all"
                                >
                                  <Play className="w-3 h-3 fill-current" />
                                  <span>Lire</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={!vid.hasBlob}
                                  onClick={() => void handleDownloadVideo(vid)}
                                  title="Télécharger la vidéo"
                                  aria-label="Télécharger la vidéo"
                                  className="h-8 w-8 rounded-full studio-pill-raised disabled:opacity-45 text-[#1F2421] flex items-center justify-center cursor-pointer disabled:cursor-not-allowed transition-all shrink-0"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  data-testid={`studio-hub-delete-btn-${vid.id}`}
                                  onClick={() => setConfirmDeleteVideoId(vid.id)}
                                  title="Supprimer définitivement"
                                  aria-label="Supprimer définitivement"
                                  className="h-8 w-8 rounded-full bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] text-[#B91C1C] flex items-center justify-center cursor-pointer transition-colors shrink-0"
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
                </section>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Inline Video Preview Modal styled in Studio warm stone-white palette */}
      {previewVideo && (
        <div
          className="fixed inset-0 z-[10040] bg-[#1F2421]/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={handleClosePreview}
        >
          <div
            className="w-full max-w-3xl rounded-2xl studio-surface-raised border border-[#CECBC2] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 flex items-center justify-between gap-2 bg-[#EAE8E1] border-b border-[#CECBC2]">
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[#1F2421] truncate">
                  {previewVideo.entry.title}
                </h3>
                <p className="text-[11px] font-medium text-[#565C58] tabular-nums">
                  {previewVideo.entry.qualityLabel} · {previewVideo.entry.aspectLabel} · {formatVideoDuration(previewVideo.entry.durationSec)}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleDownloadVideo(previewVideo.entry)}
                  className="h-8 px-3 rounded-full studio-pill-mint text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Télécharger</span>
                </button>
                <button
                  type="button"
                  onClick={handleClosePreview}
                  aria-label="Fermer la lecture"
                  className="w-8 h-8 rounded-full studio-pill-raised text-[#1F2421] flex items-center justify-center cursor-pointer"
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
