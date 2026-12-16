import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Crown,
  Download,
  FilePenLine,
  Film,
  HelpCircle,
  Image as ImageIcon,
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
import { ALL_114_SURAHS } from '../data/quranSurahs';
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
import {
  HydratedStudioMediaItem,
  deleteStudioMediaItem,
  loadStudioMediaLibrary,
  saveStudioMediaFile,
} from '../utils/studioMediaLibrary';
import {
  VoiceAudioLibraryMeta,
  deleteSavedVoiceAudio,
  importAndSaveVoiceAudioFile,
  listSavedVoiceAudioMeta,
} from '../utils/voiceNoteUtils';
import {
  HubQuranSelection,
  HubQuizDraft,
  HubStagingState,
  StudioProjectBundle,
  createEmptyHubStagingState,
  loadHubStagingState,
  pruneSelectedIds,
  saveHubStagingState,
  toggleSelectedId,
} from '../utils/studioProjectSelection';
import { HubAudioTab, HubMediaTab } from './studio-hub/HubMediaAudioTabs';
import { HubQuranTab, HubQuizTab } from './studio-hub/HubQuranQuizTabs';

export interface StudioVideosHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenEditor: (bundle?: StudioProjectBundle) => void;
  onResumeDraft?: (draftId: string) => void;
  onOpenPlansModal?: () => void;
  subscriptionStatus?: SubscriptionStatusDTO | null;
}

type HubMainTab = 'projects' | 'media' | 'audio' | 'quran' | 'quiz';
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
  const [mainTab, setMainTab] = useState<HubMainTab>('projects');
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

  // Centralized Asset Import Libraries & Per-Video Selection Staging
  const [mediaLibrary, setMediaLibrary] = useState<HydratedStudioMediaItem[]>([]);
  const [isLoadingMedia, setIsLoadingMedia] = useState<boolean>(false);
  const [isImportingMedia, setIsImportingMedia] = useState<boolean>(false);
  const [mediaError, setMediaError] = useState<string | null>(null);

  const [audioLibrary, setAudioLibrary] = useState<VoiceAudioLibraryMeta[]>([]);
  const [isLoadingAudio, setIsLoadingAudio] = useState<boolean>(false);
  const [isImportingAudio, setIsImportingAudio] = useState<boolean>(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  const [staging, setStaging] = useState<HubStagingState>(() => loadHubStagingState());

  const updateStaging = useCallback(
    (updater: (prev: HubStagingState) => HubStagingState) => {
      setStaging((prev) => {
        const next = updater(prev);
        saveHubStagingState(next);
        return next;
      });
    },
    []
  );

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

  const refreshMediaLibrary = useCallback(async () => {
    setIsLoadingMedia(true);
    try {
      const items = await loadStudioMediaLibrary();
      setMediaLibrary((prev) => {
        for (const old of prev) {
          if (!items.some((n) => n.id === old.id)) {
            try {
              URL.revokeObjectURL(old.url);
              if (old.thumbUrl) URL.revokeObjectURL(old.thumbUrl);
            } catch {
              // ignore
            }
          }
        }
        return items;
      });
      const validIds = new Set(items.map((i) => i.id));
      updateStaging((prev) => ({
        ...prev,
        selectedMediaIds: pruneSelectedIds(prev.selectedMediaIds, validIds),
      }));
    } catch {
      // ignore
    } finally {
      setIsLoadingMedia(false);
    }
  }, [updateStaging]);

  const refreshAudioLibrary = useCallback(async () => {
    setIsLoadingAudio(true);
    try {
      const items = await listSavedVoiceAudioMeta();
      setAudioLibrary(items);
      const validIds = new Set(items.map((i) => i.id));
      updateStaging((prev) => ({
        ...prev,
        selectedAudioIds: pruneSelectedIds(prev.selectedAudioIds, validIds),
      }));
    } catch {
      // ignore
    } finally {
      setIsLoadingAudio(false);
    }
  }, [updateStaging]);

  useEffect(() => {
    if (!isOpen) return;
    setIsLoading(true);
    setConfirmDeleteVideoId(null);
    setConfirmDeleteDraftId(null);
    setEditingDraftId(null);
    setPreviewError(null);
    setMediaError(null);
    setAudioError(null);
    refreshDrafts();
    void refreshVideos();
    void refreshMediaLibrary();
    void refreshAudioLibrary();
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
  }, [isOpen, refreshVideos, refreshDrafts, refreshMediaLibrary, refreshAudioLibrary]);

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

  const handleImportMediaFiles = useCallback(
    async (files: FileList) => {
      setMediaError(null);
      setIsImportingMedia(true);
      try {
        const added: HydratedStudioMediaItem[] = [];
        for (let i = 0; i < files.length; i++) {
          const item = await saveStudioMediaFile(files[i], i);
          if (item) {
            added.push(item);
          }
        }
        if (added.length === 0) {
          setMediaError('Format non reconnu. Choisissez des images (JPG, PNG, WebP) ou des vidéos (MP4, MOV, WebM).');
          return;
        }
        setMediaLibrary((prev) => [...added, ...prev]);
        // Automatically check newly imported items for this video so the user is ready right away
        updateStaging((prev) => {
          const nextIds = [...prev.selectedMediaIds];
          for (const a of added) {
            if (!nextIds.includes(a.id)) nextIds.push(a.id);
          }
          return { ...prev, selectedMediaIds: nextIds };
        });
      } catch {
        setMediaError('Impossible d’importer ce fichier média sur cet appareil.');
      } finally {
        setIsImportingMedia(false);
      }
    },
    [updateStaging]
  );

  const handleDeleteMediaItem = useCallback(
    async (id: string) => {
      await deleteStudioMediaItem(id);
      setMediaLibrary((prev) => {
        const target = prev.find((m) => m.id === id);
        if (target) {
          try {
            URL.revokeObjectURL(target.url);
            if (target.thumbUrl) URL.revokeObjectURL(target.thumbUrl);
          } catch {
            // ignore
          }
        }
        return prev.filter((m) => m.id !== id);
      });
      updateStaging((prev) => ({
        ...prev,
        selectedMediaIds: prev.selectedMediaIds.filter((x) => x !== id),
      }));
    },
    [updateStaging]
  );

  const handleImportAudioFiles = useCallback(
    async (files: FileList) => {
      setAudioError(null);
      setIsImportingAudio(true);
      try {
        const added: VoiceAudioLibraryMeta[] = [];
        for (let i = 0; i < files.length; i++) {
          const item = await importAndSaveVoiceAudioFile(files[i]);
          added.push({
            id: item.id,
            name: item.name,
            mimeType: item.mimeType,
            sizeBytes: item.sizeBytes,
            durationSec: item.durationSec,
            createdAt: item.createdAt,
          });
        }
        setAudioLibrary((prev) => [...added, ...prev]);
        // Automatically select the imported audio(s) for this video and hint voice_note mode
        updateStaging((prev) => {
          const nextIds = [...prev.selectedAudioIds];
          for (const a of added) {
            if (!nextIds.includes(a.id)) nextIds.push(a.id);
          }
          return {
            ...prev,
            selectedAudioIds: nextIds,
            preferredMode: 'voice_note',
          };
        });
      } catch (err) {
        setAudioError(
          err instanceof Error && err.message
            ? err.message
            : 'Impossible d’importer ce fichier audio.'
        );
      } finally {
        setIsImportingAudio(false);
      }
    },
    [updateStaging]
  );

  const handleDeleteAudioItem = useCallback(
    async (id: string) => {
      await deleteSavedVoiceAudio(id);
      setAudioLibrary((prev) => prev.filter((a) => a.id !== id));
      updateStaging((prev) => ({
        ...prev,
        selectedAudioIds: prev.selectedAudioIds.filter((x) => x !== id),
      }));
    },
    [updateStaging]
  );

  const buildBundle = useCallback(
    (overrideMode?: CreatedVideoMode): StudioProjectBundle => {
      const hasQuiz = staging.quizDraft.questions.length > 0;
      const mode: CreatedVideoMode =
        overrideMode ||
        (staging.selectedAudioIds.length > 0
          ? 'voice_note'
          : hasQuiz && staging.preferredMode === 'quiz'
          ? 'quiz'
          : staging.preferredMode);

      return {
        projectSelectionActive: true,
        preferredMode: mode,
        selectedMediaIds: [...staging.selectedMediaIds],
        selectedAudioIds: [...staging.selectedAudioIds],
        quranSelection: { ...staging.quranSelection },
        quizDraft: hasQuiz ? { ...staging.quizDraft } : null,
      };
    },
    [staging]
  );

  const handleLaunchEditor = useCallback(
    (overrideMode?: CreatedVideoMode) => {
      handleClosePreview();
      onOpenEditor(buildBundle(overrideMode));
    },
    [buildBundle, onOpenEditor]
  );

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

  const selectedSurahName = useMemo(() => {
    const s = ALL_114_SURAHS.find((x) => x.number === staging.quranSelection.surahNumber);
    return s ? s.name : 'Al-Fatiha';
  }, [staging.quranSelection.surahNumber]);

  const hasBasketItems =
    staging.selectedMediaIds.length > 0 ||
    staging.selectedAudioIds.length > 0 ||
    staging.quizDraft.questions.length > 0;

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

  const handleDeleteDraft = useCallback(
    (id: string) => {
      if (deleteStudioDraft(id)) {
        setDrafts((prev) => prev.filter((d) => d.id !== id));
      }
      setConfirmDeleteDraftId(null);
      if (editingDraftId === id) {
        setEditingDraftId(null);
        setEditingDraftTitle('');
      }
    },
    [editingDraftId]
  );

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
            onClick={() => handleLaunchEditor()}
            className="h-9 px-3.5 sm:px-4 rounded-full studio-pill-mint text-xs sm:text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{hasBasketItems ? 'Ouvrir dans le studio' : 'Nouvelle vidéo'}</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-5 pb-24">
        <div className="max-w-6xl mx-auto space-y-5">
          {/* Primary Hub Preparation Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <div
              role="tablist"
              aria-label="Espace de préparation du studio"
              className="inline-flex items-center gap-0.5 p-1 rounded-full studio-well-inset shrink-0"
            >
              {(
                [
                  { id: 'projects' as const, label: 'Projets', count: totalCount, icon: Film },
                  {
                    id: 'media' as const,
                    label: 'Médias',
                    count: staging.selectedMediaIds.length > 0 ? staging.selectedMediaIds.length : mediaLibrary.length,
                    selected: staging.selectedMediaIds.length > 0,
                    icon: ImageIcon,
                  },
                  {
                    id: 'audio' as const,
                    label: 'Audios',
                    count: staging.selectedAudioIds.length > 0 ? staging.selectedAudioIds.length : audioLibrary.length,
                    selected: staging.selectedAudioIds.length > 0,
                    icon: Mic,
                  },
                  { id: 'quran' as const, label: 'Coran', icon: BookOpen },
                  {
                    id: 'quiz' as const,
                    label: 'Quiz',
                    count: staging.quizDraft.questions.length,
                    selected: staging.quizDraft.questions.length > 0,
                    icon: HelpCircle,
                  },
                ]
              ).map((tab) => {
                const Icon = tab.icon;
                const active = mainTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-testid={`studio-hub-main-tab-${tab.id}`}
                    onClick={() => setMainTab(tab.id)}
                    className={`h-8 px-3 sm:px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
                      active
                        ? 'studio-pill-mint'
                        : 'text-[#4F5551] hover:text-[#1F2421]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{tab.label}</span>
                    {typeof tab.count === 'number' && tab.count > 0 && (
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded-full tabular-nums ${
                          active
                            ? 'bg-white/25 text-white'
                            : tab.selected
                            ? 'bg-[#DBEAFE] text-[#1D4ED8]'
                            : 'bg-black/8 text-[#4F5551]'
                        }`}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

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

          {/* TAB: MÉDIAS */}
          {mainTab === 'media' && (
            <HubMediaTab
              mediaItems={mediaLibrary}
              isLoading={isLoadingMedia}
              isImporting={isImportingMedia}
              importError={mediaError}
              selectedMediaIds={staging.selectedMediaIds}
              onImportFiles={(files) => void handleImportMediaFiles(files)}
              onToggleSelect={(id) =>
                updateStaging((prev) => ({
                  ...prev,
                  selectedMediaIds: toggleSelectedId(prev.selectedMediaIds, id),
                }))
              }
              onSelectAll={(ids) =>
                updateStaging((prev) => ({
                  ...prev,
                  selectedMediaIds: Array.from(new Set([...prev.selectedMediaIds, ...ids])),
                }))
              }
              onClearSelection={() =>
                updateStaging((prev) => ({ ...prev, selectedMediaIds: [] }))
              }
              onDeleteMedia={handleDeleteMediaItem}
              onDismissError={() => setMediaError(null)}
            />
          )}

          {/* TAB: AUDIOS */}
          {mainTab === 'audio' && (
            <HubAudioTab
              audioItems={audioLibrary}
              isLoading={isLoadingAudio}
              isImporting={isImportingAudio}
              importError={audioError}
              selectedAudioIds={staging.selectedAudioIds}
              onImportFiles={(files) => void handleImportAudioFiles(files)}
              onToggleSelect={(id) =>
                updateStaging((prev) => ({
                  ...prev,
                  selectedAudioIds: toggleSelectedId(prev.selectedAudioIds, id),
                }))
              }
              onClearSelection={() =>
                updateStaging((prev) => ({ ...prev, selectedAudioIds: [] }))
              }
              onDeleteAudio={handleDeleteAudioItem}
              onDismissError={() => setAudioError(null)}
            />
          )}

          {/* TAB: CORAN */}
          {mainTab === 'quran' && (
            <HubQuranTab
              selection={staging.quranSelection}
              onChange={(next: HubQuranSelection) =>
                updateStaging((prev) => ({
                  ...prev,
                  quranSelection: next,
                  preferredMode: 'quran',
                }))
              }
              onLaunchQuranInStudio={() => handleLaunchEditor('quran')}
            />
          )}

          {/* TAB: QUIZ */}
          {mainTab === 'quiz' && (
            <HubQuizTab
              quizDraft={staging.quizDraft}
              onChange={(next: HubQuizDraft) =>
                updateStaging((prev) => ({
                  ...prev,
                  quizDraft: next,
                  preferredMode: 'quiz',
                }))
              }
              onLaunchQuizInStudio={() => handleLaunchEditor('quiz')}
            />
          )}

          {/* TAB: PROJETS (Drafts + Exported Videos) */}
          {mainTab === 'projects' && (
            <>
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

              {/* Unified Section & Mode Filters */}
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

              {/* Quick Preparation Shortcut Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  {
                    id: 'media' as const,
                    title: 'Médias de fond',
                    sub: `${mediaLibrary.length} dispo · ${staging.selectedMediaIds.length} choisi${staging.selectedMediaIds.length > 1 ? 's' : ''}`,
                    icon: ImageIcon,
                  },
                  {
                    id: 'audio' as const,
                    title: 'Audios & voix',
                    sub: `${audioLibrary.length} dispo · ${staging.selectedAudioIds.length} choisi${staging.selectedAudioIds.length > 1 ? 's' : ''}`,
                    icon: Mic,
                  },
                  {
                    id: 'quran' as const,
                    title: 'Coran',
                    sub: `${selectedSurahName} (${staging.quranSelection.startAyah}-${staging.quranSelection.endAyah})`,
                    icon: BookOpen,
                  },
                  {
                    id: 'quiz' as const,
                    title: 'Quiz',
                    sub: `${staging.quizDraft.questions.length} question${staging.quizDraft.questions.length > 1 ? 's' : ''}`,
                    icon: HelpCircle,
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => setMainTab(card.id)}
                      className="rounded-2xl bg-[#F4F2EC] hover:border-[#3B82F6]/60 border border-[#D4D1C8] p-3 text-left transition-all cursor-pointer flex items-center gap-2.5 shadow-[0_4px_12px_-6px_rgba(24,28,26,0.14)]"
                    >
                      <span className="w-9 h-9 rounded-xl studio-pill-blue-soft flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 text-[#1D4ED8]" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-[#1F2421] truncate">
                          {card.title}
                        </div>
                        <div className="text-[10.5px] font-medium text-[#565C58] truncate tabular-nums">
                          {card.sub}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {isLoading ? (
                <div className="py-16 flex flex-col items-center justify-center gap-3 text-[#565C58]">
                  <Loader2 className="w-6 h-6 animate-spin text-[#2563EB]" />
                  <span className="text-sm font-semibold">Chargement de vos projets…</span>
                </div>
              ) : visibleCount === 0 ? (
                <div
                  data-testid="studio-hub-empty-state"
                  className="rounded-3xl studio-surface-stacked px-6 py-14 text-center max-w-xl mx-auto space-y-4 mt-4"
                >
                  <div className="w-14 h-14 rounded-2xl studio-pill-blue-soft flex items-center justify-center mx-auto">
                    <Film className="w-6 h-6 text-[#1D4ED8]" />
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="text-lg font-extrabold text-[#1F2421]">
                      {totalCount === 0
                        ? 'Aucun projet pour le moment'
                        : sectionTab === 'drafts'
                        ? 'Aucun brouillon enregistré'
                        : sectionTab === 'videos'
                        ? 'Aucune vidéo exportée'
                        : 'Aucun résultat dans cette catégorie'}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#565C58] max-w-md mx-auto leading-relaxed">
                      Préparez vos médias, audios, sourates ou questions de quiz dans les onglets ci-dessus, puis ouvrez le studio pour monter facilement.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleLaunchEditor()}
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
                      <div className="flex items-center gap-2">
                        <FilePenLine className="w-4 h-4 text-[#1D4ED8]" />
                        <h2 className="text-sm font-extrabold tracking-tight text-[#1F2421]">
                          Brouillons &amp; auto-sauvegarde
                        </h2>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full studio-pill-blue-soft tabular-nums">
                          {filteredDrafts.length}
                        </span>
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
            </>
          )}
        </div>
      </main>

      {/* Sticky Bottom Project Basket Bar */}
      {hasBasketItems && (
        <div
          data-testid="studio-hub-selection-bar"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[10030] w-[calc(100%-2rem)] max-w-3xl rounded-full studio-surface-raised border border-[#CECBC2] shadow-[0_14px_34px_-10px_rgba(24,28,26,0.28)] px-3.5 py-2 flex items-center justify-between gap-2.5"
        >
          <div className="flex items-center gap-2 min-w-0 flex-wrap text-xs font-bold text-[#1F2421]">
            <span className="px-2.5 py-1 rounded-full studio-pill-blue-soft text-[11px] shrink-0">
              Pour cette vidéo
            </span>
            {staging.selectedMediaIds.length > 0 && (
              <span className="text-[11px] text-[#3C423E] whitespace-nowrap">
                {staging.selectedMediaIds.length} média{staging.selectedMediaIds.length > 1 ? 's' : ''}
              </span>
            )}
            {staging.selectedAudioIds.length > 0 && (
              <span className="text-[11px] text-[#3C423E] whitespace-nowrap">
                · {staging.selectedAudioIds.length} audio{staging.selectedAudioIds.length > 1 ? 's' : ''}
              </span>
            )}
            {staging.quizDraft.questions.length > 0 && (
              <span className="text-[11px] text-[#3C423E] whitespace-nowrap">
                · {staging.quizDraft.questions.length} Q. quiz
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => updateStaging(() => createEmptyHubStagingState())}
              className="h-8 px-2.5 rounded-full studio-pill-raised text-[11px] font-bold text-[#565C58] cursor-pointer"
            >
              Vider
            </button>
            <button
              type="button"
              data-testid="studio-hub-open-selected-btn"
              onClick={() => handleLaunchEditor()}
              className="h-8 px-3.5 rounded-full studio-pill-mint text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>Amener au studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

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
