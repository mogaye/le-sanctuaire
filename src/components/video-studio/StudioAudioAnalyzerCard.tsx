import React, { useMemo, useState } from 'react';
import {
  Activity,
  Check,
  Loader2,
  Minus,
  Music,
  PauseCircle,
  Plus,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
  Wand2,
} from 'lucide-react';
import { formatTimeMMSS } from '../../utils/mobileVideoStudioUtils';
import {
  ANALYZER_DENSITY_OPTIONS,
  ANALYZER_STYLE_OPTIONS,
  AnalyzerDensity,
  AnalyzerStagingStyle,
  AudioAnalysisResult,
  AudioPauseMarker,
  SuggestedSfxCue,
  computePausedTotalDuration,
  mapOriginalTimeToPausedTime,
} from '../../utils/studioAudioAnalyzer';
import {
  AmbientSoundPresetId,
  previewAmbientSound,
  stopPreviewAmbientSound,
} from '../../utils/studioAmbientAudio';
import {
  StudioSfxId,
  previewSfxSound,
  stopPreviewSfxSound,
} from '../../utils/studioSoundEffects';

export interface StudioAudioAnalyzerCardProps {
  analysis: AudioAnalysisResult | null;
  isAnalyzing: boolean;
  style: AnalyzerStagingStyle;
  onChangeStyle: (style: AnalyzerStagingStyle) => void;
  density: AnalyzerDensity;
  onChangeDensity: (density: AnalyzerDensity) => void;
  includePausesInAnalysis: boolean;
  onChangeIncludePausesInAnalysis: (include: boolean) => void;
  pauses: AudioPauseMarker[];
  pausesAppliedToAudio: boolean;
  canSpliceAudioPauses: boolean;
  onRunAnalysis: () => void;
  onTogglePause: (pauseId: string) => void;
  onChangePauseDuration: (pauseId: string, durationSec: number) => void;
  onApplyPausesToAudio: () => void;
  onRemovePausesFromAudio: () => void;
  onToggleSfxCue: (cueId: string) => void;
  selectedAmbientPresetId: AmbientSoundPresetId | null;
  onSelectAmbientPresetId: (presetId: AmbientSoundPresetId) => void;
  ambientVolumePct: number;
  onChangeAmbientVolumePct: (vol: number) => void;
  onApplyFullAutoStaging: () => void;
  autoStagingAppliedMessage?: string | null;
  onSeek: (sec: number) => void;
  previewingSfxId: StudioSfxId | null;
  onChangePreviewingSfxId: (id: StudioSfxId | null) => void;
  previewingAmbientId: AmbientSoundPresetId | null;
  onChangePreviewingAmbientId: (id: AmbientSoundPresetId | null) => void;
}

export const StudioAudioAnalyzerCard: React.FC<StudioAudioAnalyzerCardProps> = ({
  analysis,
  isAnalyzing,
  style,
  onChangeStyle,
  density,
  onChangeDensity,
  includePausesInAnalysis,
  onChangeIncludePausesInAnalysis,
  pauses,
  pausesAppliedToAudio,
  canSpliceAudioPauses,
  onRunAnalysis,
  onTogglePause,
  onChangePauseDuration,
  onApplyPausesToAudio,
  onRemovePausesFromAudio,
  onToggleSfxCue,
  selectedAmbientPresetId,
  onSelectAmbientPresetId,
  ambientVolumePct,
  onChangeAmbientVolumePct,
  onApplyFullAutoStaging,
  autoStagingAppliedMessage,
  onSeek,
  previewingSfxId,
  onChangePreviewingSfxId,
  previewingAmbientId,
  onChangePreviewingAmbientId,
}) => {
  const [resultTab, setResultTab] = useState<'pauses' | 'sfx' | 'ambient'>('pauses');

  const enabledPauses = useMemo(() => pauses.filter((p) => p.enabled), [pauses]);
  const totalAddedPauseSec = useMemo(
    () => enabledPauses.reduce((acc, p) => acc + p.durationSec, 0),
    [enabledPauses]
  );

  const enabledSfxCount = useMemo(
    () => (analysis ? analysis.suggestedSfx.filter((c) => c.enabled).length : 0),
    [analysis]
  );

  const ambientOptions = useMemo(() => {
    if (!analysis) return [];
    return [analysis.recommendedAmbient, ...analysis.alternativeAmbients];
  }, [analysis]);

  const activeAmbientId =
    selectedAmbientPresetId ?? analysis?.recommendedAmbient.presetId ?? null;

  const curvePointsPath = useMemo(() => {
    if (!analysis || analysis.energyCurve.length === 0) return '';
    const curve = analysis.energyCurve;
    const width = 100;
    const height = 34;
    const step = curve.length > 1 ? width / (curve.length - 1) : width;
    const topPts = curve.map((v, idx) => {
      const x = (idx * step).toFixed(2);
      const y = (height - Math.max(2, v * (height - 4))).toFixed(2);
      return `${x},${y}`;
    });
    return `M 0,${height} L ${topPts.join(' L ')} L ${width},${height} Z`;
  }, [analysis]);

  const handlePreviewSfx = (cue: SuggestedSfxCue) => {
    if (previewingSfxId === cue.sfxId) {
      stopPreviewSfxSound();
      onChangePreviewingSfxId(null);
      return;
    }
    stopPreviewAmbientSound();
    onChangePreviewingAmbientId(null);
    onChangePreviewingSfxId(cue.sfxId);
    previewSfxSound(cue.sfxId, null, () => {
      onChangePreviewingSfxId(null);
    }).catch(() => onChangePreviewingSfxId(null));
  };

  const handlePreviewAmbient = (presetId: AmbientSoundPresetId) => {
    if (previewingAmbientId === presetId) {
      stopPreviewAmbientSound();
      onChangePreviewingAmbientId(null);
      return;
    }
    stopPreviewSfxSound();
    onChangePreviewingSfxId(null);
    onChangePreviewingAmbientId(presetId);
    previewAmbientSound(presetId, null, () => {
      onChangePreviewingAmbientId(null);
    }).catch(() => onChangePreviewingAmbientId(null));
  };

  const effectiveDuration = analysis
    ? pausesAppliedToAudio
      ? computePausedTotalDuration(analysis.durationSec, pauses)
      : analysis.durationSec
    : 0;

  return (
    <div
      data-testid="studio-audio-analyzer-card"
      className="rounded-2xl studio-input-inset p-2.5 space-y-2.5 border border-[#3B82F6]/25"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="w-6 h-6 rounded-lg bg-[#EFF6FF] ring-1 ring-[#3B82F6]/40 flex items-center justify-center shrink-0">
            <Activity className="w-3.5 h-3.5 text-[#1D4ED8]" />
          </span>
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-[#1F2421] leading-tight truncate">
              Analyseur audio automatique
            </div>
            <div className="text-[9.5px] text-[#565C58] truncate">
              Détecte les moments forts, pauses & sons sans IA
            </div>
          </div>
        </div>
        {analysis && (
          <span className="text-[9.5px] font-mono font-bold text-[#1D4ED8] bg-[#EFF6FF] ring-1 ring-[#3B82F6]/30 px-1.5 py-0.5 rounded-full shrink-0 tabular-nums">
            {analysis.analysisTimeMs} ms
          </span>
        )}
      </div>

      {/* Style selector */}
      <div className="space-y-1">
        <div className="text-[10px] font-semibold text-[#4F5551]">
          Ambiance de montage
        </div>
        <div className="flex flex-wrap gap-1">
          {ANALYZER_STYLE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              data-testid={`studio-analyzer-style-${opt.id}`}
              title={opt.description}
              onClick={() => onChangeStyle(opt.id)}
              className={`h-6 px-2 rounded-full text-[10px] font-semibold cursor-pointer transition-all ${
                style === opt.id
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'bg-white/85 text-[#4F5551] ring-1 ring-[#D4D1C8] hover:bg-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Density + Pauses toggle */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-0.5 p-0.5 rounded-full bg-white/80 ring-1 ring-[#D4D1C8]">
          {ANALYZER_DENSITY_OPTIONS.map((d) => (
            <button
              key={d.id}
              type="button"
              data-testid={`studio-analyzer-density-${d.id}`}
              onClick={() => onChangeDensity(d.id)}
              className={`h-5 px-2 rounded-full text-[9.5px] font-bold cursor-pointer transition-all ${
                density === d.id
                  ? 'bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-[#3B82F6]/50'
                  : 'text-[#565C58] hover:text-[#1F2421]'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#3C423E] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={includePausesInAnalysis}
            onChange={(e) => onChangeIncludePausesInAnalysis(e.target.checked)}
            className="w-3.5 h-3.5 accent-[#2563EB] rounded cursor-pointer"
          />
          <span>Ajouter des pauses</span>
        </label>
      </div>

      {/* Main Analyze CTA */}
      <button
        type="button"
        data-testid="studio-analyzer-run-btn"
        disabled={isAnalyzing}
        onClick={onRunAnalysis}
        className="w-full h-8 px-3 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-[11px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition-colors"
      >
        {isAnalyzing ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Analyse en cours…</span>
          </>
        ) : (
          <>
            <Wand2 className="w-3.5 h-3.5" />
            <span>{analysis ? 'Réanalyser l’audio' : 'Analyser l’audio'}</span>
          </>
        )}
      </button>

      {/* Results View */}
      {analysis && (
        <div
          data-testid="studio-analyzer-results"
          className="rounded-xl bg-white/90 ring-1 ring-[#D4D1C8] p-2 space-y-2"
        >
          {/* Summary */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[10.5px] font-bold text-[#1D4ED8] truncate">
                {analysis.profileLabel}
              </span>
              <span className="text-[9.5px] font-mono text-[#565C58] tabular-nums shrink-0">
                {formatTimeMMSS(effectiveDuration)}
              </span>
            </div>
            <p className="text-[10px] text-[#3C423E] leading-snug">
              {analysis.summary}
            </p>
          </div>

          {/* Interactive Energy Curve with Highlights & Pauses */}
          <div className="relative rounded-lg bg-[#F3F1EB] ring-1 ring-[#DCD9D0] p-1.5">
            <div className="flex items-center justify-between text-[9px] font-semibold text-[#565C58] mb-1">
              <span>Courbe d’énergie & repères</span>
              <span className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                  <span>Fort</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-sm bg-[#64748B]" />
                  <span>Pause</span>
                </span>
              </span>
            </div>
            <div
              className="relative h-10 cursor-pointer"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                if (rect.width <= 0) return;
                const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                onSeek(pct * effectiveDuration);
              }}
            >
              <svg
                viewBox="0 0 100 34"
                preserveAspectRatio="none"
                className="w-full h-full"
              >
                <path d={curvePointsPath} fill="#93C5FD" fillOpacity="0.65" />
                {analysis.durationSec > 0 &&
                  enabledPauses.map((p) => {
                    const mappedAt = pausesAppliedToAudio
                      ? mapOriginalTimeToPausedTime(
                          p.atSec,
                          pauses,
                          analysis.durationSec,
                          'before'
                        )
                      : p.atSec;
                    const x = Math.max(
                      0,
                      Math.min(99, (mappedAt / Math.max(0.1, effectiveDuration)) * 100)
                    );
                    const w = Math.max(
                      0.9,
                      (p.durationSec / Math.max(0.1, effectiveDuration)) * 100
                    );
                    return (
                      <rect
                        key={p.id}
                        x={x}
                        y={0}
                        width={w}
                        height={34}
                        fill="#475569"
                        fillOpacity="0.32"
                      />
                    );
                  })}
              </svg>
              {/* Highlight Pins */}
              {analysis.highlights.map((hl) => {
                const mappedAt = pausesAppliedToAudio
                  ? mapOriginalTimeToPausedTime(
                      hl.atSec,
                      pauses,
                      analysis.durationSec,
                      'after'
                    )
                  : hl.atSec;
                const leftPct = Math.max(
                  1,
                  Math.min(99, (mappedAt / Math.max(0.1, effectiveDuration)) * 100)
                );
                const isClimax = hl.kind === 'climax';
                const isPeak = hl.kind === 'peak';
                if (!isClimax && !isPeak) return null;
                return (
                  <button
                    key={hl.id}
                    type="button"
                    title={`${hl.label} (${formatTimeMMSS(mappedAt)})`}
                    onClick={(ev) => {
                      ev.stopPropagation();
                      onSeek(mappedAt);
                    }}
                    className={`absolute top-1 -translate-x-1/2 rounded-full cursor-pointer ring-1 ring-white ${
                      isClimax
                        ? 'w-2.5 h-2.5 bg-[#D97706]'
                        : 'w-2 h-2 bg-[#2563EB]'
                    }`}
                    style={{ left: `${leftPct}%` }}
                  />
                );
              })}
            </div>
          </div>

          {/* Result Inner Tabs */}
          <div className="grid grid-cols-3 gap-1 p-0.5 rounded-full bg-[#EEECE4] text-[9.5px] font-bold">
            <button
              type="button"
              data-testid="studio-analyzer-tab-pauses"
              onClick={() => setResultTab('pauses')}
              className={`h-6 rounded-full cursor-pointer transition-all truncate ${
                resultTab === 'pauses'
                  ? 'bg-white text-[#1D4ED8] shadow-xs'
                  : 'text-[#565C58]'
              }`}
            >
              Pauses ({enabledPauses.length})
            </button>
            <button
              type="button"
              data-testid="studio-analyzer-tab-sfx"
              onClick={() => setResultTab('sfx')}
              className={`h-6 rounded-full cursor-pointer transition-all truncate ${
                resultTab === 'sfx'
                  ? 'bg-white text-[#1D4ED8] shadow-xs'
                  : 'text-[#565C58]'
              }`}
            >
              Effets ({enabledSfxCount})
            </button>
            <button
              type="button"
              data-testid="studio-analyzer-tab-ambient"
              onClick={() => setResultTab('ambient')}
              className={`h-6 rounded-full cursor-pointer transition-all truncate ${
                resultTab === 'ambient'
                  ? 'bg-white text-[#1D4ED8] shadow-xs'
                  : 'text-[#565C58]'
              }`}
            >
              Ambiance
            </button>
          </div>

          {/* Tab: Pauses */}
          {resultTab === 'pauses' && (
            <div className="space-y-1.5">
              {pauses.length === 0 ? (
                <div className="py-2.5 text-center text-[10px] text-[#565C58]">
                  Aucune pause suggérée (audio court ou option désactivée).
                </div>
              ) : (
                <div className="space-y-1 max-h-[156px] overflow-y-auto no-scrollbar pr-0.5">
                  {pauses.map((p) => {
                    const displayAt = pausesAppliedToAudio
                      ? mapOriginalTimeToPausedTime(
                          p.atSec,
                          pauses,
                          analysis.durationSec,
                          'before'
                        )
                      : p.atSec;
                    return (
                      <div
                        key={p.id}
                        className={`rounded-lg px-2 py-1.5 flex items-center gap-1.5 ring-1 transition-all ${
                          p.enabled
                            ? 'bg-[#F8FAFC] ring-[#CBD5E1]'
                            : 'bg-[#F4F3EF] ring-[#E2DFD7] opacity-60'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={p.enabled}
                          onChange={() => onTogglePause(p.id)}
                          className="w-3.5 h-3.5 accent-[#2563EB] shrink-0 cursor-pointer"
                        />
                        <button
                          type="button"
                          onClick={() => onSeek(displayAt)}
                          className="flex-1 min-w-0 text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-1 text-[10px] font-bold text-[#1F2421]">
                            <PauseCircle className="w-3 h-3 text-[#475569] shrink-0" />
                            <span className="font-mono tabular-nums text-[#1D4ED8]">
                              {formatTimeMMSS(p.atSec)}
                            </span>
                            <span className="truncate font-semibold text-[#3C423E]">
                              {p.reason}
                            </span>
                          </div>
                        </button>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            aria-label="Raccourcir la pause"
                            onClick={() =>
                              onChangePauseDuration(
                                p.id,
                                Math.max(0.2, Number((p.durationSec - 0.1).toFixed(2)))
                              )
                            }
                            className="w-5 h-5 rounded bg-white ring-1 ring-[#D4D1C8] flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-2.5 h-2.5" />
                          </button>
                          <span className="w-8 text-center font-mono text-[9.5px] font-bold tabular-nums text-[#1F2421]">
                            {p.durationSec.toFixed(1)}s
                          </span>
                          <button
                            type="button"
                            aria-label="Allonger la pause"
                            onClick={() =>
                              onChangePauseDuration(
                                p.id,
                                Math.min(2.5, Number((p.durationSec + 0.1).toFixed(2)))
                              )
                            }
                            className="w-5 h-5 rounded bg-white ring-1 ring-[#D4D1C8] flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {pauses.length > 0 && (
                <div className="flex items-center gap-1.5 pt-1">
                  {canSpliceAudioPauses ? (
                    <>
                      <button
                        type="button"
                        data-testid="studio-analyzer-apply-pauses-btn"
                        disabled={enabledPauses.length === 0}
                        onClick={onApplyPausesToAudio}
                        className="flex-1 h-7 px-2.5 rounded-full studio-pill-mint text-[10px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <Check className="w-3 h-3" />
                        <span>
                          {pausesAppliedToAudio
                            ? `Pauses actives (+${totalAddedPauseSec.toFixed(1)}s)`
                            : `Insérer les pauses (+${totalAddedPauseSec.toFixed(1)}s)`}
                        </span>
                      </button>
                      {pausesAppliedToAudio && (
                        <button
                          type="button"
                          data-testid="studio-analyzer-clear-pauses-btn"
                          onClick={onRemovePausesFromAudio}
                          title="Revenir à l’audio d’origine sans pauses ajoutées"
                          className="h-7 px-2.5 rounded-full studio-pill-raised text-[10px] font-bold text-[#991B1B] inline-flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Origine</span>
                        </button>
                      )}
                    </>
                  ) : (
                    <div className="text-[9.5px] text-[#565C58] bg-[#F3F1EB] rounded-lg px-2 py-1 w-full">
                      Les repères de pause sont affichés sur la timeline. L’insertion audio directe est active en mode Note Vocale.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Tab: SFX cues */}
          {resultTab === 'sfx' && (
            <div className="space-y-1 max-h-[180px] overflow-y-auto no-scrollbar pr-0.5">
              {analysis.suggestedSfx.length === 0 ? (
                <div className="py-2.5 text-center text-[10px] text-[#565C58]">
                  Aucun effet suggéré pour cette durée.
                </div>
              ) : (
                analysis.suggestedSfx.map((cue) => {
                  const isPrev = previewingSfxId === cue.sfxId;
                  const mappedAt = pausesAppliedToAudio
                    ? mapOriginalTimeToPausedTime(
                        cue.atSec,
                        pauses,
                        analysis.durationSec,
                        cue.anchor ?? 'after'
                      )
                    : cue.atSec;
                  return (
                    <div
                      key={cue.id}
                      className={`rounded-lg px-2 py-1.5 flex items-center gap-1.5 ring-1 transition-all ${
                        cue.enabled
                          ? 'bg-[#F8FAFC] ring-[#CBD5E1]'
                          : 'bg-[#F4F3EF] ring-[#E2DFD7] opacity-60'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={cue.enabled}
                        onChange={() => onToggleSfxCue(cue.id)}
                        className="w-3.5 h-3.5 accent-[#2563EB] shrink-0 cursor-pointer"
                      />
                      <button
                        type="button"
                        aria-label={`Écouter ${cue.label}`}
                        onClick={() => handlePreviewSfx(cue)}
                        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 cursor-pointer ${
                          isPrev
                            ? 'bg-[#2563EB] text-white'
                            : 'studio-pill-raised text-[#1D4ED8]'
                        }`}
                      >
                        {isPrev ? (
                          <Square className="w-2.5 h-2.5 fill-current" />
                        ) : (
                          <Volume2 className="w-3 h-3" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSeek(mappedAt)}
                        className="flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-1 text-[10px] font-bold text-[#1F2421]">
                          <span className="truncate">{cue.label}</span>
                          <span className="font-mono text-[#1D4ED8] tabular-nums shrink-0">
                            {formatTimeMMSS(mappedAt)}
                          </span>
                        </div>
                        <div className="text-[9px] text-[#565C58] truncate">
                          {cue.reason} · {cue.volumePct}%
                        </div>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* Tab: Recommended Ambient */}
          {resultTab === 'ambient' && (
            <div className="space-y-2">
              <div className="space-y-1">
                {ambientOptions.map((amb, idx) => {
                  const selected = activeAmbientId === amb.presetId;
                  const isPrev = previewingAmbientId === amb.presetId;
                  return (
                    <div
                      key={amb.presetId}
                      className={`rounded-lg px-2 py-1.5 flex items-center gap-1.5 ring-1 transition-all ${
                        selected
                          ? 'bg-[#EFF6FF] ring-[#3B82F6]'
                          : 'bg-[#F8FAFC] ring-[#D4D1C8]'
                      }`}
                    >
                      <button
                        type="button"
                        aria-label={`Écouter ${amb.label}`}
                        onClick={() => handlePreviewAmbient(amb.presetId)}
                        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 cursor-pointer ${
                          isPrev
                            ? 'bg-[#2563EB] text-white'
                            : 'studio-pill-raised text-[#1D4ED8]'
                        }`}
                      >
                        {isPrev ? (
                          <Square className="w-2.5 h-2.5 fill-current" />
                        ) : (
                          <Volume2 className="w-3 h-3" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectAmbientPresetId(amb.presetId)}
                        className="flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-1 text-[10px] font-bold text-[#1F2421]">
                          <span className="truncate flex items-center gap-1">
                            <Music className="w-3 h-3 text-[#1D4ED8] shrink-0" />
                            <span className="truncate">{amb.label}</span>
                          </span>
                          <span className="text-[8.5px] font-bold text-[#1D4ED8] shrink-0">
                            {idx === 0 ? 'Recommandé' : amb.tone}
                          </span>
                        </div>
                        <div className="text-[9px] text-[#565C58] truncate">
                          {amb.reason}
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>

              <label className="flex items-center justify-between gap-2 text-[10px] font-semibold text-[#4F5551]">
                <span>Volume de fond</span>
                <input
                  type="range"
                  min={5}
                  max={45}
                  value={ambientVolumePct}
                  onChange={(e) => onChangeAmbientVolumePct(Number(e.target.value))}
                  className="flex-1 accent-[#2563EB] cursor-pointer"
                />
                <span className="w-8 text-right font-mono font-bold tabular-nums text-[#1D4ED8]">
                  {ambientVolumePct}%
                </span>
              </label>
            </div>
          )}

          {/* One-Click Full Staging Apply */}
          <button
            type="button"
            data-testid="studio-analyzer-apply-all-btn"
            onClick={onApplyFullAutoStaging}
            className="w-full h-8 px-3 rounded-full studio-pill-mint text-[10.5px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Appliquer tout le montage auto</span>
          </button>

          {autoStagingAppliedMessage && (
            <div
              data-testid="studio-analyzer-applied-msg"
              className="rounded-lg bg-[#ECFDF5] ring-1 ring-[#10B981]/40 px-2 py-1 text-[9.5px] font-semibold text-[#065F46] flex items-center gap-1.5"
            >
              <Check className="w-3 h-3 shrink-0" />
              <span className="truncate">{autoStagingAppliedMessage}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
