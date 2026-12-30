import React, { useState } from 'react';
import {
  Check,
  Columns3,
  Download,
  Headphones,
  Loader2,
  Maximize2,
  Minimize2,
  MonitorPlay,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Redo2,
  Save,
  Settings,
  Undo2,
  X,
} from 'lucide-react';
import type { StudioContentMode } from '../../utils/quizVideoUtils';
import {
  VideoFormatId,
  VideoFormatPreset,
  VideoQualityId,
} from '../../utils/mobileVideoStudioUtils';
import { SubscriptionPlanId } from '../../utils/subscriptionPlans';
import { formatStudioBytes } from '../../utils/studioMediaLibrary';
import type { StudioDirectDownloadState } from './StudioLiveMonitor';
import type { StudioLeftToolId } from './StudioLeftToolRail';

export type StudioLayoutPresetId = 'classic' | 'monitor' | 'audio_subs';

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
  canRedo?: boolean;
  onRedo?: () => void;
  hasColorChanges: boolean;
  onResetColor: () => void;
  isAutoSaved: boolean;
  onSaveDraft?: () => void;
  draftSavedLabel?: string | null;
  draftJustSaved?: boolean;
  isInspectorCollapsed: boolean;
  onToggleInspectorCollapsed: () => void;
  isLibraryCollapsed?: boolean;
  onToggleLibraryCollapsed?: () => void;
  layoutPreset?: StudioLayoutPresetId;
  onChangeLayoutPreset?: (preset: StudioLayoutPresetId) => void;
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
  onOpenHub?: () => void;
  onOpenSettings?: () => void;
  onClose: () => void;
  activeLeftTool?: StudioLeftToolId;
  onSelectLeftTool?: (tool: StudioLeftToolId) => void;
  onToggleMixer?: () => void;
  showMixer?: boolean;
  onToggleFullscreen?: () => void;
  isFullscreen?: boolean;
  onOpenTitlesPanel?: () => void;
  isTitlesPanelActive?: boolean;
  onOpenTransitionsPanel?: () => void;
  isTransitionsPanelActive?: boolean;
  isExportPanelActive?: boolean;
  onOpenKeyframes?: () => void;
  onOpenExportPage?: () => void;
}

const LAYOUT_PRESETS: Array<{
  id: StudioLayoutPresetId;
  label: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'classic',
    label: 'Classique',
    title: 'Montage classique (Bibliothèque + Moniteur + Inspecteur + Timeline)',
    icon: Columns3,
  },
  {
    id: 'monitor',
    label: 'Moniteur',
    title: 'Grand moniteur (Bibliothèque et Inspecteur repliés)',
    icon: MonitorPlay,
  },
  {
    id: 'audio_subs',
    label: 'Audio',
    title: 'Audio et sous-titres (Timeline élargie + VU-mètre)',
    icon: Headphones,
  },
];

export const StudioTopBar: React.FC<StudioTopBarProps> = ({
  summaryLabel,
  format,
  onSelectFormat,
  canUndoColor,
  onUndoColor,
  canRedo = false,
  onRedo,
  onSaveDraft,
  draftSavedLabel,
  draftJustSaved = false,
  isInspectorCollapsed,
  onToggleInspectorCollapsed,
  isLibraryCollapsed = false,
  onToggleLibraryCollapsed,
  layoutPreset = 'classic',
  onChangeLayoutPreset,
  downloadState,
  isLoadingSource,
  hasPlayableContent,
  remainingVideos,
  requiresAuth,
  onRequestAuth,
  onRequestUpgrade,
  onStartDownload,
  onCancelDownload,
  onDirectLinkClicked,
  onOpenSettings,
  onToggleFullscreen,
  isFullscreen = false,
  isExportPanelActive = false,
  onOpenExportPage,
  onClose,
}) => {
  const [logoError, setLogoError] = useState(false);
  const isPreparingDownload = downloadState.status === 'preparing';
  const isDownloadReady =
    downloadState.status === 'ready' && Boolean(downloadState.url);

  const cycleFormat = () => {
    const order: VideoFormatId[] = ['youtube_1080p', 'shorts_916', 'square_1080'];
    const idx = order.indexOf(format.id);
    const next = order[(idx + 1) % order.length];
    onSelectFormat(next);
  };

  return (
    <header
      data-testid="studio-nle-topbar"
      className="shrink-0 bg-[#0d0e12] border-b border-[#23252d] text-[#e5e7eb] px-3 pt-[env(safe-area-inset-top)] select-none"
    >
      <div className="flex items-center justify-between gap-3 h-[50px] sm:h-[58px]">
        {/* Left Zone: Brand, project title, save status */}
        <div className="flex items-center gap-2.5 min-w-0">
          {onToggleLibraryCollapsed && (
            <button
              type="button"
              onClick={onToggleLibraryCollapsed}
              title={isLibraryCollapsed ? 'Afficher la bibliothèque' : 'Masquer la bibliothèque'}
              aria-label={isLibraryCollapsed ? 'Afficher la bibliothèque' : 'Masquer la bibliothèque'}
              className="hidden lg:flex w-7 h-7 rounded-md text-[#9ca3b0] hover:text-[#f3f4f6] hover:bg-[#1d1f26] items-center justify-center cursor-pointer transition-colors shrink-0"
            >
              {isLibraryCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          )}

          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-md overflow-hidden bg-[#18191f] border border-[#2d303a] flex items-center justify-center shrink-0">
              {!logoError ? (
                <img
                  src="/images/sanctuaire_logo.jpg"
                  alt="Le Sanctuaire"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-[11px] font-semibold text-[#c8a45d]">S</span>
              )}
            </div>

            <div className="min-w-0 flex items-center gap-2">
              <span className="text-[13px] font-semibold tracking-tight text-[#f3f4f6] whitespace-nowrap shrink-0">
                Le Sanctuaire
              </span>
              <span className="hidden sm:inline text-[#3a3e4b]" aria-hidden="true">
                /
              </span>
              <span
                className="hidden sm:inline text-[12px] text-[#9ca3b0] truncate max-w-[160px] xl:max-w-[240px]"
                title={summaryLabel || 'Nouveau projet'}
              >
                {summaryLabel || 'Nouveau projet'}
              </span>
            </div>

            {draftSavedLabel && (
              <span
                className={`hidden xl:inline-flex items-center gap-1 text-[11px] whitespace-nowrap shrink-0 ml-1 ${
                  draftJustSaved ? 'text-[#dfc07a]' : 'text-[#6f7582]'
                }`}
              >
                {draftJustSaved && <Check className="w-3 h-3" />}
                <span>{draftJustSaved ? 'Enregistré' : draftSavedLabel}</span>
              </span>
            )}
          </div>
        </div>

        {/* Center Zone: History, Layout presets, Format */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-0.5 pr-2 border-r border-[#23252d]">
            <button
              type="button"
              disabled={!canUndoColor}
              onClick={onUndoColor}
              title="Annuler (Ctrl+Z)"
              aria-label="Annuler"
              className="w-7 h-7 rounded-md flex items-center justify-center text-[#9ca3b0] hover:text-[#f3f4f6] hover:bg-[#1d1f26] disabled:opacity-30 disabled:pointer-events-none cursor-pointer transition-colors"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={!canRedo}
              onClick={onRedo}
              title="Rétablir (Ctrl+Shift+Z)"
              aria-label="Rétablir"
              className="w-7 h-7 rounded-md flex items-center justify-center text-[#9ca3b0] hover:text-[#f3f4f6] hover:bg-[#1d1f26] disabled:opacity-30 disabled:pointer-events-none cursor-pointer transition-colors"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {onChangeLayoutPreset && (
            <div
              role="group"
              aria-label="Disposition du studio"
              className="hidden lg:flex items-center gap-0.5 p-0.5 rounded-md bg-[#15161b] border border-[#23252d]"
            >
              {LAYOUT_PRESETS.map((preset) => {
                const Icon = preset.icon;
                const active = layoutPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    data-testid={`studio-layout-${preset.id}`}
                    aria-pressed={active}
                    title={preset.title}
                    onClick={() => onChangeLayoutPreset(preset.id)}
                    className={`h-6 px-2 rounded text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[#23252e] text-[#f3f4f6]'
                        : 'text-[#848a97] hover:text-[#d6dae2]'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#c8a45d]' : ''}`} />
                    <span className="hidden xl:inline">{preset.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={cycleFormat}
            title="Changer le format vidéo du projet"
            className="h-7 px-2.5 rounded-md bg-[#15161b] hover:bg-[#1d1f26] border border-[#23252d] text-[11px] font-mono tabular-nums text-[#b8beca] hover:text-[#f3f4f6] cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          >
            {format.aspectLabel} · {format.width}×{format.height}
          </button>
        </div>

        {/* Right Zone: Save, Settings, Fullscreen, Inspector toggle, Export, Close */}
        <div className="flex items-center gap-1.5 shrink-0">
          {onSaveDraft && (
            <button
              type="button"
              onClick={onSaveDraft}
              title="Enregistrer le projet (Ctrl+S)"
              aria-label="Enregistrer"
              className="hidden sm:flex h-8 px-2.5 rounded-md text-[#b8beca] hover:text-[#f3f4f6] hover:bg-[#1d1f26] items-center gap-1.5 text-[11.5px] font-medium cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Enregistrer</span>
            </button>
          )}

          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              title="Paramètres et raccourcis (Ctrl+K)"
              aria-label="Paramètres"
              className="hidden sm:flex w-8 h-8 rounded-md text-[#9ca3b0] hover:text-[#f3f4f6] hover:bg-[#1d1f26] items-center justify-center cursor-pointer transition-colors shrink-0"
            >
              <Settings className="w-4 h-4" />
            </button>
          )}

          {onToggleFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              title={isFullscreen ? 'Quitter le plein écran' : 'Plein écran'}
              aria-label={isFullscreen ? 'Quitter le plein écran' : 'Plein écran'}
              className="hidden md:flex w-8 h-8 rounded-md text-[#9ca3b0] hover:text-[#f3f4f6] hover:bg-[#1d1f26] items-center justify-center cursor-pointer transition-colors shrink-0"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onToggleInspectorCollapsed}
            title={isInspectorCollapsed ? 'Afficher l’inspecteur' : 'Masquer l’inspecteur'}
            aria-label={isInspectorCollapsed ? 'Afficher l’inspecteur' : 'Masquer l’inspecteur'}
            className={`hidden lg:flex w-8 h-8 rounded-md items-center justify-center cursor-pointer transition-colors shrink-0 ${
              !isInspectorCollapsed && !isExportPanelActive
                ? 'text-[#dfc07a] bg-[#c8a45d]/12'
                : 'text-[#9ca3b0] hover:text-[#f3f4f6] hover:bg-[#1d1f26]'
            }`}
          >
            {isInspectorCollapsed ? (
              <PanelRightOpen className="w-4 h-4" />
            ) : (
              <PanelRightClose className="w-4 h-4" />
            )}
          </button>

          {isDownloadReady && downloadState.url && downloadState.filename ? (
            <a
              data-testid="download-exported-video-link"
              href={downloadState.url}
              download={downloadState.filename}
              onClick={onDirectLinkClicked}
              className="h-8 px-3.5 rounded-md bg-[#235b4c] hover:bg-[#2c705e] text-[#ecfdf5] text-[12px] font-semibold inline-flex items-center gap-1.5 no-underline cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>
                Télécharger{downloadState.sizeBytes ? ` · ${formatStudioBytes(downloadState.sizeBytes)}` : ''}
              </span>
            </a>
          ) : (
            <button
              type="button"
              data-testid="studio-create-video-btn"
              disabled={isLoadingSource || !hasPlayableContent || isPreparingDownload}
              onClick={() => {
                if (onOpenExportPage && !requiresAuth && remainingVideos !== 0) {
                  onOpenExportPage();
                  return;
                }
                if (requiresAuth) return onRequestAuth?.();
                if (remainingVideos === 0) return onRequestUpgrade?.();
                onStartDownload();
              }}
              className="h-8 px-3.5 rounded-md bg-[#c8a45d] hover:bg-[#d7b673] disabled:opacity-40 text-[#0e0e11] text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              {isPreparingDownload ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>
                {isPreparingDownload ? `${downloadState.progressPct}%` : 'Exporter'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            title="Fermer le studio"
            aria-label="Fermer le studio"
            className="w-8 h-8 rounded-md text-[#8c92a0] hover:text-[#f87171] hover:bg-[#261618] flex items-center justify-center cursor-pointer transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isPreparingDownload && (
        <div
          data-testid="studio-download-progress"
          className="flex items-center gap-2.5 pb-2"
        >
          <span className="text-[11px] text-[#a6adb9] truncate max-w-[200px]">
            {downloadState.statusLabel || 'Encodage vidéo…'}
          </span>
          <div className="flex-1 h-[3px] rounded-full bg-[#1a1b22] overflow-hidden">
            <div
              className="h-full bg-[#c8a45d] transition-all duration-200"
              style={{ width: `${downloadState.progressPct}%` }}
            />
          </div>
          <span className="text-[11px] font-mono text-[#e5e7eb] tabular-nums">
            {downloadState.progressPct}%
          </span>
          <button
            type="button"
            onClick={onCancelDownload}
            aria-label="Annuler l'exportation"
            className="text-[#8e94a1] hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {downloadState.status === 'error' && downloadState.errorMsg && (
        <div className="px-2.5 py-1.5 mb-2 rounded-md bg-[#3c191c] border border-[#6e282e] text-[#fca5a5] text-[11px] truncate">
          {downloadState.errorMsg}
        </div>
      )}
    </header>
  );
};
