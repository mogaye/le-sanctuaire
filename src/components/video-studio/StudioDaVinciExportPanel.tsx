import React, { useState } from 'react';
import {
  Camera,
  Check,
  Download,
  FileText,
  Film,
  Loader2,
  Lock,
  Monitor,
  Share2,
  Smartphone,
  Square,
  X,
} from 'lucide-react';
import {
  VIDEO_QUALITY_PRESETS,
  VideoFormatId,
  VideoFormatPreset,
  VideoQualityId,
  formatTimeMMSS,
} from '../../utils/mobileVideoStudioUtils';
import {
  SubscriptionPlanId,
  isQualityAllowedForPlan,
} from '../../utils/subscriptionPlans';
import { formatStudioBytes } from '../../utils/studioMediaLibrary';
import type { SubtitleCue } from '../../utils/subtitleUtils';
import type { StudioDirectDownloadState } from './StudioLiveMonitor';

interface StudioDaVinciExportPanelProps {
  projectTitle: string;
  format: VideoFormatPreset;
  onSelectFormat: (id: VideoFormatId) => void;
  qualityId: VideoQualityId;
  onSelectQuality: (id: VideoQualityId) => void;
  totalDurationSec: number;
  planId: SubscriptionPlanId;
  userEmail: string | null;
  requiresAuth: boolean;
  remainingVideos: number | null;
  downloadState: StudioDirectDownloadState;
  hasPlayableContent: boolean;
  isLoadingSource: boolean;
  onStartDownload: () => void;
  onCancelDownload: () => void;
  onDirectLinkClicked: () => void;
  onShareVideo: () => void;
  onRequestAuth?: () => void;
  onRequestUpgrade?: () => void;
  subtitleCues: SubtitleCue[];
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

const SOCIAL_PRESETS: Array<{
  id: string;
  label: string;
  subtitle: string;
  formatId: VideoFormatId;
  qualityId: VideoQualityId;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'yt_1080', label: 'YouTube 1080p', subtitle: '16:9 • Full HD MP4', formatId: 'youtube_1080p', qualityId: '1080p', icon: Monitor },
  { id: 'yt_4k', label: 'YouTube 4K Master', subtitle: '16:9 • Ultra HD MP4', formatId: 'youtube_1080p', qualityId: '4k', icon: Film },
  { id: 'shorts', label: 'Shorts / TikTok / Reels', subtitle: '9:16 • Vertical MP4', formatId: 'shorts_916', qualityId: '1080p', icon: Smartphone },
  { id: 'insta_sq', label: 'Instagram / Facebook', subtitle: '1:1 • Carré MP4', formatId: 'square_1080', qualityId: '1080p', icon: Square },
  { id: 'whatsapp', label: 'WhatsApp Rapide', subtitle: '9:16 • Léger 720p', formatId: 'shorts_916', qualityId: '720p', icon: Smartphone },
];

function formatSrtTime(sec: number): string {
  const s = Math.max(0, sec);
  const hh = Math.floor(s / 3600);
  const mm = Math.floor((s % 3600) / 60);
  const ss = Math.floor(s % 60);
  const ms = Math.floor((s - Math.floor(s)) * 1000);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

export const StudioDaVinciExportPanel: React.FC<StudioDaVinciExportPanelProps> = ({
  projectTitle,
  format,
  onSelectFormat,
  qualityId,
  onSelectQuality,
  totalDurationSec,
  planId,
  userEmail,
  requiresAuth,
  remainingVideos,
  downloadState,
  hasPlayableContent,
  isLoadingSource,
  onStartDownload,
  onCancelDownload,
  onDirectLinkClicked,
  onShareVideo,
  onRequestAuth,
  onRequestUpgrade,
  subtitleCues,
  canvasRef,
}) => {
  const [selectedPresetId, setSelectedPresetId] = useState('yt_1080');
  const [fpsChoice, setFpsChoice] = useState<24 | 30 | 60>(30);
  const [snapshotDone, setSnapshotDone] = useState(false);

  const isPreparing = downloadState.status === 'preparing';
  const isReady = downloadState.status === 'ready' && Boolean(downloadState.url);

  const estMb = Math.max(
    1,
    Math.round(
      totalDurationSec *
        (qualityId === '4k' ? 1.8 : qualityId === '1080p' ? 0.65 : 0.3) *
        (fpsChoice === 60 ? 1.35 : 1)
    )
  );

  const handleExportSrt = () => {
    if (!subtitleCues.length) return;
    const body = subtitleCues
      .map(
        (c, i) =>
          `${i + 1}\n${formatSrtTime(c.startSec)} --> ${formatSrtTime(c.endSec)}\n${c.text}\n`
      )
      .join('\n');
    const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectTitle.replace(/[^a-z0-9_-]+/gi, '_') || 'sous-titres'}.srt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleExportVtt = () => {
    if (!subtitleCues.length) return;
    const body =
      'WEBVTT\n\n' +
      subtitleCues
        .map(
          (c) =>
            `${formatSrtTime(c.startSec).replace(',', '.')} --> ${formatSrtTime(c.endSec).replace(',', '.')}\n${c.text}\n`
        )
        .join('\n');
    const blob = new Blob([body], { type: 'text/vtt;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectTitle.replace(/[^a-z0-9_-]+/gi, '_') || 'sous-titres'}.vtt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleExportFramePng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `${projectTitle.replace(/[^a-z0-9_-]+/gi, '_') || 'capture'}_frame.png`;
      a.click();
      setSnapshotDone(true);
      setTimeout(() => setSnapshotDone(false), 1800);
    } catch {
      // ignore tainted canvas
    }
  };

  return (
    <div
      data-testid="dv-deliver-panel"
      className="h-full overflow-y-auto no-scrollbar bg-[#121317] text-[#e5e7eb] p-3 space-y-4"
    >
      <div>
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#9ca3af] mb-2">
          Préréglages de livraison
        </div>
        <div className="space-y-1.5">
          {SOCIAL_PRESETS.map((p) => {
            const Icon = p.icon;
            const allowed = isQualityAllowedForPlan(p.qualityId, planId, userEmail);
            const active = selectedPresetId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  if (!allowed) {
                    onRequestUpgrade?.();
                    return;
                  }
                  setSelectedPresetId(p.id);
                  onSelectFormat(p.formatId);
                  onSelectQuality(p.qualityId);
                }}
                className={`w-full px-2.5 py-2 rounded-lg border flex items-center justify-between gap-2 text-left cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#c8a45d]/14 border-[#c8a45d] text-white'
                    : 'bg-[#17191f] border-[#262932] text-[#d1d5db] hover:border-[#4b5160]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#c8a45d]' : 'text-[#9ca3af]'}`} />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{p.label}</div>
                    <div className="text-[10px] text-[#8e95a3]">{p.subtitle}</div>
                  </div>
                </div>
                {!allowed && <Lock className="w-3.5 h-3.5 text-[#9ca3af] shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Encoding summary */}
      <div className="rounded-lg bg-[#14161a] border border-[#2b2e35] p-3 space-y-2.5">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#9ca3af]">
          Paramètres d’exportation
        </div>

        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <div className="rounded bg-[#1d2026] px-2.5 py-1.5 border border-[#2c3038]">
            <div className="text-[9.5px] text-[#8e95a3]">Résolution</div>
            <div className="font-mono font-semibold">{format.width} × {format.height}</div>
          </div>
          <div className="rounded bg-[#1d2026] px-2.5 py-1.5 border border-[#2c3038]">
            <div className="text-[9.5px] text-[#8e95a3]">Durée</div>
            <div className="font-mono font-semibold">{formatTimeMMSS(totalDurationSec)}</div>
          </div>
          <div className="rounded bg-[#1d2026] px-2.5 py-1.5 border border-[#2c3038]">
            <div className="text-[9.5px] text-[#8e95a3]">Format / Codec</div>
            <div className="font-mono font-semibold">MP4 • H.264</div>
          </div>
          <div className="rounded bg-[#1d2026] px-2.5 py-1.5 border border-[#2c3038]">
            <div className="text-[9.5px] text-[#8e95a3]">Taille estimée</div>
            <div className="font-mono font-semibold">~{estMb} Mo</div>
          </div>
        </div>

        <div>
          <div className="text-[10px] text-[#9ca3af] mb-1">Cadence (FPS)</div>
          <div className="grid grid-cols-3 gap-1">
            {([24, 30, 60] as const).map((fps) => (
              <button
                key={fps}
                type="button"
                onClick={() => setFpsChoice(fps)}
                className={`h-7 rounded text-[11px] font-mono font-semibold cursor-pointer ${
                  fpsChoice === fps
                    ? 'bg-[#c8a45d] text-[#0e0e11]'
                    : 'bg-[#17191f] text-[#b4bac6] border border-[#282b34] hover:text-white'
                }`}
              >
                {fps} fps
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="text-[10px] text-[#9ca3af] mb-1">Qualité vidéo</div>
          <div className="flex items-center gap-1">
            {VIDEO_QUALITY_PRESETS.map((q) => {
              const allowed = isQualityAllowedForPlan(q.id, planId, userEmail);
              const active = qualityId === q.id;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    if (!allowed) {
                      onRequestUpgrade?.();
                      return;
                    }
                    onSelectQuality(q.id);
                  }}
                  className={`flex-1 h-7 rounded text-[10.5px] font-mono font-semibold inline-flex items-center justify-center gap-1 cursor-pointer ${
                    active && allowed
                      ? 'bg-[#c8a45d] text-[#0e0e11]'
                      : 'bg-[#17191f] text-[#b4bac6] border border-[#282b34] hover:text-white'
                  }`}
                >
                  <span>{q.shortLabel}</span>
                  {!allowed && <Lock className="w-2.5 h-2.5" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Primary render action */}
      <div className="space-y-2">
        {isReady && downloadState.url && downloadState.filename ? (
          <div className="flex items-center gap-2">
            <a
              href={downloadState.url}
              download={downloadState.filename}
              onClick={onDirectLinkClicked}
              className="flex-1 h-10 rounded-lg bg-[#22c55e] hover:bg-[#16a34a] text-[#052e16] font-bold text-xs inline-flex items-center justify-center gap-2 no-underline cursor-pointer"
            >
              {downloadState.downloaded ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
              <span>
                Télécharger MP4 {downloadState.sizeBytes ? `(${formatStudioBytes(downloadState.sizeBytes)})` : ''}
              </span>
            </a>
            {downloadState.canShare && (
              <button
                type="button"
                onClick={onShareVideo}
                aria-label="Partager"
                className="w-10 h-10 rounded-lg bg-[#252830] hover:bg-[#313540] border border-[#363a45] flex items-center justify-center cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ) : (
          <button
            type="button"
            disabled={isLoadingSource || !hasPlayableContent || isPreparing}
            onClick={() => {
              if (requiresAuth) return onRequestAuth?.();
              if (remainingVideos === 0) return onRequestUpgrade?.();
              onStartDownload();
            }}
            className="w-full h-10 rounded-lg bg-[#c8a45d] hover:bg-[#d6b56f] disabled:opacity-45 text-[#0e0e11] font-bold text-xs inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {isPreparing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Rendu en cours… {downloadState.progressPct}%</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Ajouter & Exporter MP4</span>
              </>
            )}
          </button>
        )}

        {isPreparing && (
          <div className="space-y-1.5 rounded-lg bg-[#14161a] border border-[#2b2e35] p-2.5">
            <div className="flex items-center justify-between text-[10.5px]">
              <span className="text-[#dfc07a] truncate">{downloadState.statusLabel || 'Encodage…'}</span>
              <button
                type="button"
                onClick={onCancelDownload}
                className="text-[#9ca3af] hover:text-white inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3 h-3" /> Annuler
              </button>
            </div>
            <div className="h-1.5 rounded-full bg-[#24272f] overflow-hidden">
              <div
                className="h-full bg-[#c8a45d] transition-all duration-200"
                style={{ width: `${downloadState.progressPct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Extra exports: Subtitles & PNG frame */}
      <div className="pt-2 border-t border-[#2b2e35] space-y-2">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#9ca3af]">
          Exports séparés
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={handleExportFramePng}
            className="h-8 rounded bg-[#23262d] hover:bg-[#2c3039] border border-[#32363f] text-[10.5px] font-medium inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5 text-[#93c5fd]" />
            <span>{snapshotDone ? 'Enreg.' : 'Image PNG'}</span>
          </button>
          <button
            type="button"
            disabled={!subtitleCues.length}
            onClick={handleExportSrt}
            className="h-8 rounded bg-[#23262d] hover:bg-[#2c3039] disabled:opacity-35 border border-[#32363f] text-[10.5px] font-medium inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-[#d8b4fe]" />
            <span>SRT</span>
          </button>
          <button
            type="button"
            disabled={!subtitleCues.length}
            onClick={handleExportVtt}
            className="h-8 rounded bg-[#23262d] hover:bg-[#2c3039] disabled:opacity-35 border border-[#32363f] text-[10.5px] font-medium inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-[#86efac]" />
            <span>VTT</span>
          </button>
        </div>
      </div>
    </div>
  );
};
