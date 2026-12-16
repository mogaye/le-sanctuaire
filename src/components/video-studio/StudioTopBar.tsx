import React from 'react';
import {
  AudioLines,
  BookOpen,
  Check,
  Download,
  Film,
  HelpCircle,
  Loader2,
  Lock,
  Monitor,
  PanelRightClose,
  PanelRightOpen,
  RotateCcw,
  Save,
  Share2,
  Smartphone,
  Square,
  Undo2,
  X,
} from 'lucide-react';
import type { StudioContentMode } from '../../utils/quizVideoUtils';
import {
  VIDEO_QUALITY_PRESETS,
  VideoFormatId,
  VideoFormatPreset,
  VideoQualityId,
} from '../../utils/mobileVideoStudioUtils';
import {
  SubscriptionPlanId,
  isQualityAllowedForPlan,
} from '../../utils/subscriptionPlans';
import { formatStudioBytes } from '../../utils/studioMediaLibrary';
import type { StudioDirectDownloadState } from './StudioLiveMonitor';

interface StudioTopBarProps {
  contentMode: StudioContentMode;
  onChangeContentMode: (mode: StudioContentMode) => void;
  summaryLabel: string;
  format: VideoFormatPreset;
  onSelectFormat: (id: VideoFormatId) => void;
  qualityId: VideoQualityId;
  onSelectQuality: (id: VideoQualityId) => void;
  canUndoColor: boolean;
  onUndoColor: () => void;
  hasColorChanges: boolean;
  onResetColor: () => void;
  isAutoSaved: boolean;
  onSaveDraft?: () => void;
  draftSavedLabel?: string | null;
  draftJustSaved?: boolean;
  isInspectorCollapsed: boolean;
  onToggleInspectorCollapsed: () => void;
  downloadState: StudioDirectDownloadState;
  isLoadingSource: boolean;
  hasPlayableContent: boolean;
  planId: SubscriptionPlanId;
  userEmail: string | null;
  planName: string;
  remainingVideos: number | null;
  monthlyLimit: number | null;
  requiresAuth: boolean;
  onRequestAuth?: () => void;
  onRequestUpgrade?: () => void;
  onStartDownload: () => void;
  onCancelDownload: () => void;
  onDirectLinkClicked: () => void;
  onShareVideo: () => void;
  onClose: () => void;
}

export const StudioTopBar: React.FC<StudioTopBarProps> = ({
  contentMode,
  onChangeContentMode,
  summaryLabel,
  format,
  onSelectFormat,
  qualityId,
  onSelectQuality,
  canUndoColor,
  onUndoColor,
  hasColorChanges,
  onResetColor,
  isAutoSaved,
  onSaveDraft,
  draftSavedLabel,
  draftJustSaved,
  isInspectorCollapsed,
  onToggleInspectorCollapsed,
  downloadState,
  isLoadingSource,
  hasPlayableContent,
  planId,
  userEmail,
  planName,
  remainingVideos,
  monthlyLimit,
  requiresAuth,
  onRequestAuth,
  onRequestUpgrade,
  onStartDownload,
  onCancelDownload,
  onDirectLinkClicked,
  onShareVideo,
  onClose,
}) => {
  const isPreparingDownload = downloadState.status === 'preparing';
  const isDownloadReady =
    downloadState.status === 'ready' && Boolean(downloadState.url);

  return (
    <header
      data-testid="studio-nle-topbar"
      className="shrink-0 border-b border-[#CECBC2] bg-[#EAE8E1]/95 backdrop-blur-sm shadow-[0_2px_10px_rgba(24,28,26,0.06)] px-3 md:px-4 pt-[calc(env(safe-area-inset-top)+0.45rem)] pb-2 space-y-1.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Left: Brand + Mode Switcher + Summary */}
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-xl studio-pill-mint flex items-center justify-center shrink-0">
              <Film className="w-4 h-4 text-white" />
            </div>
            <div className="hidden sm:block leading-tight">
              <h2 className="text-[13.5px] font-bold tracking-tight text-[#1F2421] whitespace-nowrap">
                Studio Le Sanctuaire
              </h2>
            </div>
          </div>

          {/* Mode Switcher */}
          <div
            role="group"
            aria-label="Type de vidéo"
            className="flex items-center gap-0.5 p-0.5 rounded-full studio-well-inset"
          >
            <button
              type="button"
              data-testid="studio-mode-quran"
              aria-pressed={contentMode === 'quran'}
              onClick={() => onChangeContentMode('quran')}
              className={`h-7 px-2.5 rounded-full inline-flex items-center gap-1 text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                contentMode === 'quran'
                  ? 'studio-pill-mint'
                  : 'text-[#4F5551] hover:text-[#1F2421]'
              }`}
            >
              <BookOpen className="w-3 h-3 shrink-0" />
              <span>Coran</span>
            </button>

            <button
              type="button"
              data-testid="studio-mode-quiz"
              aria-pressed={contentMode === 'quiz'}
              onClick={() => onChangeContentMode('quiz')}
              className={`h-7 px-2.5 rounded-full inline-flex items-center gap-1 text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                contentMode === 'quiz'
                  ? 'studio-pill-mint'
                  : 'text-[#4F5551] hover:text-[#1F2421]'
              }`}
            >
              <HelpCircle className="w-3 h-3 shrink-0" />
              <span>Quiz Islam</span>
            </button>

            <button
              type="button"
              data-testid="studio-mode-voice-note"
              aria-pressed={contentMode === 'voice_note'}
              onClick={() => onChangeContentMode('voice_note')}
              className={`h-7 px-2.5 rounded-full inline-flex items-center gap-1 text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                contentMode === 'voice_note'
                  ? 'studio-pill-mint'
                  : 'text-[#4F5551] hover:text-[#1F2421]'
              }`}
            >
              <AudioLines className="w-3 h-3 shrink-0" />
              <span>Note Audio</span>
            </button>
          </div>

          <span
            title={summaryLabel}
            className="hidden xl:inline-flex items-center h-7 px-2.5 rounded-full bg-[#F4F2EC] border border-[#D4D1C8] text-[11px] font-semibold text-[#3C423E] max-w-[200px] truncate"
          >
            {summaryLabel}
          </span>
        </div>

        {/* Center/Right: Undo/Reset + Format + Quality + Quota + Export + Close */}
        <div className="flex flex-wrap items-center gap-1.5 ml-auto">
          {/* Undo & Reset Color */}
          <div className="hidden md:flex items-center gap-1 pr-1 border-r border-[#CFCBC2]">
            <button
              type="button"
              data-testid="studio-undo-color-btn"
              disabled={!canUndoColor}
              onClick={onUndoColor}
              title="Annuler le dernier réglage couleur (Ctrl+Z)"
              aria-label="Annuler le dernier réglage couleur"
              className="w-7 h-7 rounded-full studio-pill-raised disabled:opacity-35 flex items-center justify-center text-[#1F2421] cursor-pointer transition-all"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              data-testid="studio-reset-color-btn"
              disabled={!hasColorChanges}
              onClick={onResetColor}
              title="Réinitialiser l'étalonnage couleur"
              aria-label="Réinitialiser l'étalonnage couleur"
              className="w-7 h-7 rounded-full studio-pill-raised disabled:opacity-35 flex items-center justify-center text-[#1F2421] cursor-pointer transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            {onSaveDraft && (
              <button
                type="button"
                data-testid="studio-save-draft-btn"
                onClick={onSaveDraft}
                title="Enregistrer comme brouillon"
                className={`h-7 px-2.5 rounded-full text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer transition-all whitespace-nowrap ${
                  draftJustSaved
                    ? 'studio-pill-blue-soft text-[#1D4ED8]'
                    : 'studio-pill-raised text-[#1F2421]'
                }`}
              >
                {draftJustSaved ? (
                  <Check className="w-3 h-3 shrink-0" />
                ) : (
                  <Save className="w-3 h-3 shrink-0" />
                )}
                <span>{draftJustSaved ? 'Enregistré' : 'Brouillon'}</span>
              </button>
            )}
            {isAutoSaved && (
              <span
                data-testid="studio-autosave-status"
                className="hidden 2xl:inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#1D4ED8] px-1.5 whitespace-nowrap tabular-nums"
              >
                <Check className="w-3 h-3 shrink-0" />
                <span>{draftSavedLabel || 'Auto-sauvegarde'}</span>
              </span>
            )}
          </div>

          {/* Aspect Format Switcher */}
          <div
            data-testid="studio-format-selector"
            role="group"
            aria-label="Format vidéo"
            className="flex items-center gap-0.5 p-0.5 rounded-full studio-well-inset"
          >
            {[
              { id: 'youtube_1080p' as VideoFormatId, aspect: '16:9' as const, icon: Monitor },
              { id: 'shorts_916' as VideoFormatId, aspect: '9:16' as const, icon: Smartphone },
              { id: 'square_1080' as VideoFormatId, aspect: '1:1' as const, icon: Square },
            ].map((fmt) => {
              const active = format.aspectLabel === fmt.aspect;
              const Icon = fmt.icon;
              return (
                <button
                  key={fmt.id}
                  type="button"
                  data-testid={`studio-format-${fmt.id}`}
                  aria-label={`Format ${fmt.aspect}`}
                  title={`Format ${fmt.aspect}`}
                  disabled={isPreparingDownload}
                  onClick={() => onSelectFormat(fmt.id)}
                  className={`h-7 px-2 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-all whitespace-nowrap disabled:opacity-45 ${
                    active ? 'studio-pill-mint' : 'text-[#4F5551] hover:text-[#1F2421]'
                  }`}
                >
                  <Icon className="w-3 h-3 shrink-0" />
                  <span>{fmt.aspect}</span>
                </button>
              );
            })}
          </div>

          {/* Quality Selector */}
          <div
            data-testid="studio-quality-selector"
            role="group"
            aria-label="Qualité vidéo"
            className="flex items-center gap-0.5 p-0.5 rounded-full studio-well-inset"
          >
            {VIDEO_QUALITY_PRESETS.map((q) => {
              const active = qualityId === q.id;
              const allowed = isQualityAllowedForPlan(q.id, planId, userEmail);
              return (
                <button
                  key={q.id}
                  type="button"
                  data-testid={`studio-quality-${q.id}`}
                  aria-pressed={active}
                  aria-label={
                    allowed
                      ? `Qualité ${q.label}`
                      : `Qualité ${q.label} — forfait supérieur requis`
                  }
                  title={
                    allowed
                      ? q.label
                      : `${q.label} réservé aux forfaits supérieurs`
                  }
                  disabled={isPreparingDownload}
                  onClick={() => {
                    if (!allowed) {
                      onRequestUpgrade?.();
                      return;
                    }
                    onSelectQuality(q.id);
                  }}
                  className={`h-7 px-2 rounded-full text-[10.5px] font-bold cursor-pointer transition-all whitespace-nowrap inline-flex items-center gap-0.5 disabled:opacity-45 ${
                    active && allowed
                      ? 'studio-pill-mint'
                      : !allowed
                      ? 'text-[#8C928E] opacity-75 hover:opacity-100'
                      : 'text-[#4F5551] hover:text-[#1F2421]'
                  }`}
                >
                  <span>{q.shortLabel}</span>
                  {!allowed && <Lock className="w-2.5 h-2.5 shrink-0" />}
                </button>
              );
            })}
          </div>

          <span
            data-testid="studio-active-resolution-label"
            className="hidden lg:inline text-[10.5px] font-mono font-semibold text-[#565C58] tabular-nums px-1.5"
          >
            {format.width}×{format.height}
          </span>

          {/* Auth / Quota Badge */}
          {requiresAuth ? (
            <button
              type="button"
              data-testid="studio-auth-required-btn"
              onClick={() => onRequestAuth?.()}
              className="h-7 px-2.5 rounded-full bg-[#FFF7ED] border border-[#FDBA74] text-[#9A3412] text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap hover:bg-[#FFEDD5] transition-colors"
            >
              <Lock className="w-3 h-3 shrink-0" />
              <span>Compte requis</span>
            </button>
          ) : (
            <button
              type="button"
              data-testid="studio-plan-quota-badge"
              onClick={() => {
                if (planId !== 'admin') onRequestUpgrade?.();
              }}
              className={`h-7 px-2.5 rounded-full text-[10.5px] font-bold inline-flex items-center gap-1 whitespace-nowrap tabular-nums transition-colors ${
                remainingVideos === 0
                  ? 'bg-[#FEE2E2] border border-[#EF4444]/35 text-[#B91C1C] cursor-pointer'
                  : 'studio-pill-raised text-[#1D4ED8] cursor-pointer'
              }`}
              title={
                planId === 'admin'
                  ? 'Accès Super Admin illimité'
                  : 'Gérer mon forfait vidéo'
              }
            >
              <span>{planName}</span>
              <span>•</span>
              <span>
                {remainingVideos === null || remainingVideos === undefined
                  ? 'Illimité'
                  : `${remainingVideos}/${monthlyLimit ?? remainingVideos}`}
              </span>
            </button>
          )}

          {/* Share Button */}
          {isDownloadReady && downloadState.canShare && (
            <button
              type="button"
              onClick={onShareVideo}
              aria-label="Partager la vidéo"
              title="Partager"
              className="w-8 h-8 rounded-full studio-pill-raised flex items-center justify-center cursor-pointer transition-all"
            >
              <Share2 className="w-3.5 h-3.5 text-[#1F2421]" />
            </button>
          )}

          {/* Primary Export / Download CTA */}
          {isDownloadReady && downloadState.url && downloadState.filename ? (
            <a
              data-testid="download-exported-video-link"
              href={downloadState.url}
              download={downloadState.filename}
              aria-label={`Télécharger ${downloadState.filename}`}
              onClick={onDirectLinkClicked}
              className="h-8 px-3.5 rounded-full studio-pill-mint font-bold text-[11.5px] inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap no-underline"
            >
              {downloadState.downloaded ? (
                <Check className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
              ) : (
                <Download className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>
                {downloadState.sizeBytes
                  ? `MP4 • ${formatStudioBytes(downloadState.sizeBytes)}`
                  : 'Télécharger MP4'}
              </span>
            </a>
          ) : (
            <button
              type="button"
              data-testid="studio-create-video-btn"
              aria-label={`Télécharger la vidéo MP4 (${qualityId.toUpperCase()})`}
              disabled={isLoadingSource || !hasPlayableContent || isPreparingDownload}
              onClick={() => {
                if (requiresAuth) {
                  onRequestAuth?.();
                  return;
                }
                if (remainingVideos === 0) {
                  onRequestUpgrade?.();
                  return;
                }
                onStartDownload();
              }}
              className="h-8 px-3.5 rounded-full studio-pill-mint font-bold text-[11.5px] inline-flex items-center gap-1.5 cursor-pointer transition-all disabled:opacity-45 whitespace-nowrap"
            >
              {isPreparingDownload ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              ) : requiresAuth || remainingVideos === 0 ? (
                <Lock className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Download className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>
                {isPreparingDownload
                  ? `${downloadState.progressPct}%`
                  : requiresAuth
                  ? 'Se connecter'
                  : remainingVideos === 0
                  ? 'Forfaits'
                  : 'Exporter MP4'}
              </span>
            </button>
          )}

          {/* Inspector Toggle on Desktop */}
          <button
            type="button"
            onClick={onToggleInspectorCollapsed}
            title={
              isInspectorCollapsed
                ? 'Afficher l’inspecteur droit'
                : 'Masquer l’inspecteur droit'
            }
            aria-label="Basculer l'inspecteur droit"
            className="hidden lg:flex w-8 h-8 rounded-full studio-pill-raised text-[#3C423E] items-center justify-center cursor-pointer transition-all"
          >
            {isInspectorCollapsed ? (
              <PanelRightOpen className="w-4 h-4" />
            ) : (
              <PanelRightClose className="w-4 h-4" />
            )}
          </button>

          {/* Close Studio */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le studio"
            className="w-8 h-8 rounded-full studio-pill-raised text-[#1F2421] flex items-center justify-center cursor-pointer shrink-0 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Inline Export Progress Strip */}
      {isPreparingDownload && (
        <div
          data-testid="studio-download-progress"
          className="flex items-center gap-2.5 pt-1"
        >
          <span className="text-[10.5px] font-semibold text-[#1D4ED8] truncate max-w-[200px]">
            {downloadState.statusLabel || 'Encodage vidéo…'}
          </span>
          <div className="flex-1 h-2 rounded-full studio-well-inset overflow-hidden p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#3B82F6] to-[#2563EB] transition-all duration-200"
              style={{ width: `${downloadState.progressPct}%` }}
            />
          </div>
          <span className="text-[11px] font-mono font-bold text-[#1D4ED8] tabular-nums shrink-0">
            {downloadState.progressPct}%
          </span>
          <button
            type="button"
            onClick={onCancelDownload}
            aria-label="Annuler le téléchargement"
            className="w-6 h-6 rounded-full studio-pill-raised text-[#565C58] hover:text-[#1F2421] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {downloadState.status === 'error' && downloadState.errorMsg && (
        <div className="px-3 py-1 rounded-full bg-[#FEE2E2] border border-[#EF4444]/30 text-[#991B1B] text-[11px] font-semibold truncate">
          {downloadState.errorMsg}
        </div>
      )}
    </header>
  );
};
