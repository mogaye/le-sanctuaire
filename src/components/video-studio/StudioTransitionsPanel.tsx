import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Layers,
  MoveRight,
  Play,
  Sparkles,
  Square,
  ZoomIn,
} from 'lucide-react';
import {
  QURAN_IMAGE_TRANSITIONS,
  QURAN_TRANSITION_CATEGORIES,
  type QuranImageTransitionId,
  type QuranTransitionCategory,
  getQuranTransitionLabel,
} from '../../utils/quranImageTransitions';
import type { VisualClipCut } from '../../utils/studioTimelineTracks';

export interface SelectedVisualCutRef {
  trackId: string;
  fromElementId: string;
}

interface StudioTransitionsPanelProps {
  cuts: Array<{
    trackId: string;
    trackName: string;
    cut: VisualClipCut;
  }>;
  selectedCut: SelectedVisualCutRef | null;
  onSelectCut: (ref: SelectedVisualCutRef) => void;
  onApplyTransition: (
    trackId: string,
    fromElementId: string,
    transitionId: QuranImageTransitionId | 'none',
    durationSec: number
  ) => void;
  onApplyToAllCuts: (
    transitionId: QuranImageTransitionId | 'none',
    durationSec: number
  ) => void;
  onPreviewCut?: (cutSec: number) => void;
}

function renderCategoryPreview(category: QuranTransitionCategory) {
  if (category === 'fades') {
    return (
      <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-gradient-to-r from-[#2c3f59] via-[#5c5a74] to-[#7a4f38]">
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-white/25 to-black/30" />
        <Sparkles className="relative z-10 w-3.5 h-3.5 text-white/90" />
      </div>
    );
  }
  if (category === 'drifts') {
    return (
      <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-[#222833]">
        <div className="absolute inset-y-0 left-0 w-1/2 bg-[#364d68]" />
        <div className="absolute inset-y-0 right-0 w-1/2 bg-[#6d4039]" />
        <MoveRight className="relative z-10 w-4 h-4 text-white drop-shadow" />
      </div>
    );
  }
  if (category === 'zooms') {
    return (
      <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_center,_#c8a45d_0%,_#4d3b1e_52%,_#14161c_100%)]">
        <ZoomIn className="relative z-10 w-3.5 h-3.5 text-white/95" />
      </div>
    );
  }
  if (category === 'wipes') {
    return (
      <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-[#20242d]">
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#3d648c] to-[#1e2d3f]"
          style={{ clipPath: 'polygon(0 0, 58% 0, 42% 100%, 0 100%)' }}
        />
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#b4533b] to-[#47251f]"
          style={{ clipPath: 'polygon(58% 0, 100% 0, 100% 100%, 42% 100%)' }}
        />
        <Layers className="relative z-10 w-3.5 h-3.5 text-white drop-shadow" />
      </div>
    );
  }
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_center,_#f5d08a_0%,_#7e4d29_42%,_#1c1e26_100%)]">
      <div className="w-5 h-5 rotate-45 border border-white/80 bg-white/15" />
    </div>
  );
}

export const StudioTransitionsPanel: React.FC<StudioTransitionsPanelProps> = ({
  cuts,
  selectedCut,
  onSelectCut,
  onApplyTransition,
  onApplyToAllCuts,
  onPreviewCut,
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | QuranTransitionCategory>('all');
  const [fallbackDurationSec, setFallbackDurationSec] = useState<number>(0.8);

  const activeEntry = useMemo(() => {
    if (selectedCut) {
      const found = cuts.find(
        (c) =>
          c.trackId === selectedCut.trackId &&
          c.cut.fromElement.id === selectedCut.fromElementId
      );
      if (found) return found;
    }
    return cuts[0] || null;
  }, [cuts, selectedCut]);

  const currentTransitionId: QuranImageTransitionId | 'none' =
    activeEntry?.cut.transitionId ?? 'none';
  const currentDurationSec: number =
    activeEntry?.cut.durationSec ?? fallbackDurationSec;

  const filteredPresets = useMemo(() => {
    if (activeCategory === 'all') return QURAN_IMAGE_TRANSITIONS;
    return QURAN_IMAGE_TRANSITIONS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const handleSelectPreset = (id: QuranImageTransitionId | 'none') => {
    if (!activeEntry) return;
    onApplyTransition(
      activeEntry.trackId,
      activeEntry.cut.fromElement.id,
      id,
      currentDurationSec
    );
    if (onPreviewCut && id !== 'none') {
      onPreviewCut(Math.max(0, activeEntry.cut.cutSec - currentDurationSec * 0.45));
    }
  };

  const handleChangeDuration = (nextDur: number) => {
    const clamped = Math.max(0.2, Math.min(3.0, Number(nextDur.toFixed(1))));
    setFallbackDurationSec(clamped);
    if (!activeEntry) return;
    onApplyTransition(
      activeEntry.trackId,
      activeEntry.cut.fromElement.id,
      currentTransitionId,
      clamped
    );
  };

  return (
    <div
      data-testid="studio-transitions-panel"
      className="flex-1 min-h-0 flex flex-col bg-[#121317] text-[#e5e7eb] overflow-hidden"
    >
      {/* Active Cut Selector */}
      <div className="shrink-0 px-3 py-2.5 border-b border-[#23252d] bg-[#14151a] space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <ArrowLeftRight className="w-3.5 h-3.5 text-[#c8a45d] shrink-0" />
            <span className="text-[11px] font-semibold text-white truncate">
              Transition entre plans
            </span>
          </div>
          {activeEntry && (
            <span className="text-[9.5px] font-mono text-[#9ca3af] shrink-0">
              {currentTransitionId === 'none'
                ? 'Coupe'
                : getQuranTransitionLabel(currentTransitionId)}
            </span>
          )}
        </div>

        {cuts.length === 0 ? (
          <div className="px-2.5 py-2 rounded-md bg-[#18191d] border border-[#2f323b] text-[10.5px] text-[#9aa1b0] leading-relaxed">
            Ajoutez au moins <strong className="text-white">2 images ou vidéos</strong> côte à côte sur la piste <strong className="text-[#d3e4f5]">V1 Médias</strong>, puis cliquez sur le raccord entre les plans pour appliquer une transition.
          </div>
        ) : (
          <>
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
              {cuts.map((entry, idx) => {
                const isActive =
                  activeEntry?.trackId === entry.trackId &&
                  activeEntry?.cut.fromElement.id === entry.cut.fromElement.id;
                const hasTr = entry.cut.transitionId !== 'none';
                return (
                  <button
                    key={`${entry.trackId}-${entry.cut.fromElement.id}`}
                    type="button"
                    onClick={() => {
                      onSelectCut({
                        trackId: entry.trackId,
                        fromElementId: entry.cut.fromElement.id,
                      });
                      onPreviewCut?.(entry.cut.cutSec);
                    }}
                    className={`h-6 px-2 rounded text-[10px] font-medium whitespace-nowrap shrink-0 cursor-pointer border transition-colors inline-flex items-center gap-1 ${
                      isActive
                        ? 'bg-[#c8a45d]/18 border-[#c8a45d] text-white'
                        : 'bg-[#1a1b20] border-[#292c36] text-[#a5acb9] hover:text-white hover:border-[#4b5160]'
                    }`}
                  >
                    <span className="truncate max-w-[90px]">
                      {idx + 1}. {entry.cut.fromElement.label}
                    </span>
                    <span className="opacity-50">→</span>
                    <span className="truncate max-w-[90px]">
                      {entry.cut.toElement.label}
                    </span>
                    {hasTr && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#c8a45d] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Duration + Apply All */}
            <div className="flex items-center gap-2 pt-0.5">
              <label className="flex items-center gap-2 flex-1 min-w-0 text-[10px] text-[#b4bac7]">
                <span className="shrink-0">Durée</span>
                <input
                  type="range"
                  aria-label="Durée de la transition"
                  min={0.2}
                  max={3.0}
                  step={0.1}
                  value={currentDurationSec}
                  onChange={(e) => handleChangeDuration(Number(e.target.value))}
                  className="flex-1 min-w-[60px] accent-[#c8a45d] cursor-pointer"
                />
                <span className="font-mono tabular-nums text-white w-8 text-right shrink-0">
                  {currentDurationSec.toFixed(1)}s
                </span>
              </label>

              {activeEntry && onPreviewCut && (
                <button
                  type="button"
                  onClick={() =>
                    onPreviewCut(Math.max(0, activeEntry.cut.cutSec - currentDurationSec * 0.5))
                  }
                  title="Positionner le curseur sur ce raccord"
                  className="h-6 px-2 rounded bg-[#2c303a] hover:bg-[#3a3f4d] text-[#e5e7eb] text-[10px] font-medium inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Play className="w-2.5 h-2.5" />
                  <span>Voir</span>
                </button>
              )}
            </div>

            <button
              type="button"
              data-testid="studio-transition-apply-all-btn"
              onClick={() => onApplyToAllCuts(currentTransitionId, currentDurationSec)}
              className="w-full h-7 rounded bg-[#2c303a] hover:bg-[#393f4d] border border-[#3e4351] text-[10.5px] font-medium text-[#e6eaf2] cursor-pointer transition-colors"
            >
              Appliquer à tous les raccords ({cuts.length})
            </button>
          </>
        )}
      </div>

      {/* Category Filter Tabs */}
      <div className="shrink-0 px-2.5 py-2 border-b border-[#23252d] bg-[#14151a] flex items-center gap-1 overflow-x-auto no-scrollbar">
        {QURAN_TRANSITION_CATEGORIES.map((cat) => {
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`h-6 px-2.5 rounded text-[10px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'bg-[#c8a45d] text-[#0e0e11] font-semibold'
                  : 'bg-[#1e2027] text-[#a5acb9] hover:text-white hover:bg-[#272a33]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Transitions Grid */}
      <div className="flex-1 min-h-0 overflow-y-auto p-2.5 space-y-2">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {/* No Transition (Hard Cut) */}
          <button
            type="button"
            disabled={!activeEntry}
            data-testid="studio-transition-option-none"
            onClick={() => handleSelectPreset('none')}
            className={`group rounded-md overflow-hidden border text-left transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              currentTransitionId === 'none'
                ? 'border-[#c8a45d] ring-1 ring-[#c8a45d]/60 bg-[#211d15]'
                : 'border-[#272a33] bg-[#17191f] hover:border-[#4b5161]'
            }`}
          >
            <div className="relative h-12 bg-[#0f1014] flex items-center justify-center">
              <Square className="w-4 h-4 text-[#7c8393]" />
              {currentTransitionId === 'none' && activeEntry && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#c8a45d] text-[#0e0e11] flex items-center justify-center">
                  <Check className="w-2.5 h-2.5" />
                </span>
              )}
            </div>
            <div className="px-1.5 py-1">
              <div className="text-[10px] font-semibold text-[#e6e9f0] truncate">
                Aucune (coupe)
              </div>
            </div>
          </button>

          {filteredPresets.map((preset) => {
            const isSelected = currentTransitionId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={!activeEntry}
                data-testid={`studio-transition-option-${preset.id}`}
                onClick={() => handleSelectPreset(preset.id)}
                title={preset.description}
                className={`group rounded-md overflow-hidden border text-left transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  isSelected
                    ? 'border-[#c8a45d] ring-1 ring-[#c8a45d]/60 bg-[#211d15]'
                    : 'border-[#272a33] bg-[#17191f] hover:border-[#4b5161]'
                }`}
              >
                <div className="relative h-12">
                  {renderCategoryPreview(preset.category)}
                  {isSelected && activeEntry && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#c8a45d] text-[#0e0e11] flex items-center justify-center shadow">
                      <Check className="w-2.5 h-2.5" />
                    </span>
                  )}
                </div>
                <div className="px-1.5 py-1">
                  <div className="text-[10px] font-semibold text-[#e6e9f0] truncate">
                    {preset.label}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
