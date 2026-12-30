import React from 'react';
import {
  ArrowLeftRight,
  AudioLines,
  BookOpen,
  Captions,
  Download,
  Film,
  Loader2,
  PanelRightClose,
  PanelRightOpen,
  Sparkles,
  Type,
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
  onOpenHub?: () => void;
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

const TOP_TOOL_TABS: Array<{
  id: 'media' | 'content' | 'titles' | 'transitions' | 'effects' | 'audio' | 'subtitles';
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'media', label: 'Le Sanctuaire', icon: Film },
  { id: 'content', label: 'Contenu', icon: BookOpen },
  { id: 'titles', label: 'Titres', icon: Type },
  { id: 'transitions', label: 'Transitions', icon: ArrowLeftRight },
  { id: 'effects', label: 'Effets', icon: Sparkles },
  { id: 'audio', label: 'Audio', icon: AudioLines },
  { id: 'subtitles', label: 'Sous-titres', icon: Captions },
];

/**
 * Ultra-minimal, non-overlapping top header bar.
 */
export const StudioTopBar: React.FC<StudioTopBarProps> = ({
  isInspectorCollapsed,
  onToggleInspectorCollapsed,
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
  onClose,
  activeLeftTool,
  onSelectLeftTool,
  onOpenTitlesPanel,
  isTitlesPanelActive = false,
  onOpenTransitionsPanel,
  isTransitionsPanelActive = false,
  isExportPanelActive = false,
  onOpenExportPage,
}) => {
  const isPreparingDownload = downloadState.status === 'preparing';
  const isDownloadReady =
    downloadState.status === 'ready' && Boolean(downloadState.url);

  const handleTopTabClick = (id: typeof TOP_TOOL_TABS[number]['id']) => {
    if (id === 'titles') return onOpenTitlesPanel?.();
    if (id === 'transitions') return onOpenTransitionsPanel?.();
    if (id === 'media') return onSelectLeftTool?.('media');
    if (id === 'content') return onSelectLeftTool?.('content');
    if (id === 'effects') return onSelectLeftTool?.('effects');
    if (id === 'audio') return onSelectLeftTool?.('audio');
    if (id === 'subtitles') return onSelectLeftTool?.('subtitles');
  };

  const isTopTabActive = (id: typeof TOP_TOOL_TABS[number]['id']) => {
    if (id === 'media') return isInspectorCollapsed;
    if (isInspectorCollapsed) return false;
    if (id === 'titles') return isTitlesPanelActive;
    if (id === 'transitions') return isTransitionsPanelActive;
    if (isExportPanelActive) return false;
    if (id === 'content') return activeLeftTool === 'content' && !isTitlesPanelActive && !isTransitionsPanelActive;
    if (id === 'effects')
      return (activeLeftTool === 'effects' || activeLeftTool === 'animations') && !isTitlesPanelActive && !isTransitionsPanelActive;
    if (id === 'audio') return activeLeftTool === 'audio' && !isTitlesPanelActive && !isTransitionsPanelActive;
    if (id === 'subtitles') return activeLeftTool === 'subtitles' && !isTitlesPanelActive && !isTransitionsPanelActive;
    return false;
  };

  return (
    <header
      data-testid="studio-nle-topbar"
      className="shrink-0 bg-[#232429] border-b border-[#141518] text-[#c8ccd6] px-3 pt-[env(safe-area-inset-top)] select-none"
    >
      <div className="flex items-center justify-between gap-4 h-[38px]">
        {/* Left: Brand + Minimal Navigation Tabs (no overlap possible) */}
        <div className="flex items-center gap-1 sm:gap-2 min-w-0 overflow-x-auto no-scrollbar">
          {TOP_TOOL_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = isTopTabActive(tab.id);
            const isBrand = tab.id === 'media';
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`dv-top-tab-${tab.id}`}
                onClick={() => handleTopTabClick(tab.id)}
                className={`h-7 px-2 rounded inline-flex items-center gap-1.5 text-[11.5px] cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  isBrand
                    ? active
                      ? 'font-semibold text-[#f3f5f8] mr-1'
                      : 'font-semibold text-[#d8dce3] hover:text-white mr-1'
                    : active
                    ? 'font-medium text-[#f3f5f8]'
                    : 'font-medium text-[#8e94a1] hover:text-[#e1e4eb]'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${
                    active || isBrand ? 'text-[#df5343]' : 'opacity-75'
                  }`}
                />
                <span className={isBrand ? 'inline' : 'hidden md:inline'}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Minimal Export, Inspector & Close */}
        <div className="flex items-center gap-2 shrink-0">
          {isDownloadReady && downloadState.url && downloadState.filename ? (
            <a
              data-testid="download-exported-video-link"
              href={downloadState.url}
              download={downloadState.filename}
              onClick={onDirectLinkClicked}
              className="h-7 px-2.5 rounded text-[#4ade80] hover:text-[#86efac] text-[11.5px] font-medium inline-flex items-center gap-1.5 no-underline cursor-pointer whitespace-nowrap transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{downloadState.sizeBytes ? formatStudioBytes(downloadState.sizeBytes) : 'MP4'}</span>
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
              className="h-7 px-2 rounded text-[#d8dce3] hover:text-white disabled:opacity-40 text-[11.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
            >
              {isPreparingDownload ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#df5343]" />
              ) : (
                <Download className="w-3.5 h-3.5 opacity-80" />
              )}
              <span className="hidden sm:inline">
                {isPreparingDownload ? `${downloadState.progressPct}%` : 'Export'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleInspectorCollapsed}
            title="Inspecteur"
            className={`flex h-7 px-2 rounded items-center gap-1.5 text-[11.5px] font-medium cursor-pointer whitespace-nowrap transition-colors ${
              !isInspectorCollapsed && !isTitlesPanelActive && !isTransitionsPanelActive && !isExportPanelActive
                ? 'text-[#f3f5f8]'
                : 'text-[#8e94a1] hover:text-white'
            }`}
          >
            {isInspectorCollapsed ? (
              <PanelRightOpen className="w-3.5 h-3.5 opacity-80" />
            ) : (
              <PanelRightClose className="w-3.5 h-3.5 opacity-80" />
            )}
            <span className="hidden xl:inline">Inspector</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le studio"
            className="w-7 h-7 rounded text-[#858b98] hover:text-[#f87171] flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isPreparingDownload && (
        <div
          data-testid="studio-download-progress"
          className="flex items-center gap-2.5 pb-1.5"
        >
          <span className="text-[10px] text-[#a6adb9] truncate max-w-[180px]">
            {downloadState.statusLabel || 'Encodage vidéo…'}
          </span>
          <div className="flex-1 h-[3px] rounded-full bg-[#15161a] overflow-hidden">
            <div
              className="h-full bg-[#df5343] transition-all duration-200"
              style={{ width: `${downloadState.progressPct}%` }}
            />
          </div>
          <span className="text-[10px] font-mono text-[#d8dce3] tabular-nums">
            {downloadState.progressPct}%
          </span>
          <button
            type="button"
            onClick={onCancelDownload}
            aria-label="Annuler"
            className="text-[#8e94a1] hover:text-white cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {downloadState.status === 'error' && downloadState.errorMsg && (
        <div className="px-2 py-1 mb-1 rounded bg-[#7f1d1d]/35 text-[#fca5a5] text-[10.5px] truncate">
          {downloadState.errorMsg}
        </div>
      )}
    </header>
  );
};
