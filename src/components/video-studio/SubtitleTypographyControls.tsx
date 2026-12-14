import React, { useEffect, useState } from 'react';
import { Check, Minus, Plus, RotateCcw, Sparkles, Type } from 'lucide-react';
import {
  SUBTITLE_FONT_OPTIONS,
  SUBTITLE_FONT_SIZE_MAX_PCT,
  SUBTITLE_FONT_SIZE_MIN_PCT,
  SUBTITLE_FONT_SIZE_PRESETS,
  SubtitleFontSize,
  SubtitleFontWeight,
  SubtitleStyleConfig,
  clampSubtitleFontSizePct,
  ensureSubtitleFontLoaded,
  normalizeSubtitleStyle,
  resolveSubtitleFontCssFamily,
  resolveSubtitleFontWeight,
  sanitizeCustomSubtitleFontName,
} from '../../utils/subtitleUtils';

interface SubtitleTypographyControlsProps {
  style: SubtitleStyleConfig;
  onChangeStyle: (patch: Partial<SubtitleStyleConfig>) => void;
  compact?: boolean;
}

const FONT_WEIGHT_OPTIONS: Array<{ value: SubtitleFontWeight; label: string }> = [
  { value: 400, label: 'Normal' },
  { value: 600, label: 'Semi-gras' },
  { value: 700, label: 'Gras' },
  { value: 800, label: 'Extra' },
];

const QUICK_SIZE_PRESETS: Array<{
  id: SubtitleFontSize | 'xl';
  label: string;
  pct: number;
  bucket: SubtitleFontSize;
}> = [
  { id: 'sm', label: 'S', pct: SUBTITLE_FONT_SIZE_PRESETS.sm, bucket: 'sm' },
  { id: 'md', label: 'M', pct: SUBTITLE_FONT_SIZE_PRESETS.md, bucket: 'md' },
  { id: 'lg', label: 'L', pct: SUBTITLE_FONT_SIZE_PRESETS.lg, bucket: 'lg' },
  { id: 'xl', label: 'XL', pct: 155, bucket: 'lg' },
];

export const SubtitleTypographyControls: React.FC<SubtitleTypographyControlsProps> = ({
  style,
  onChangeStyle,
  compact = false,
}) => {
  const normalized = normalizeSubtitleStyle(style);
  const [sizeInputDraft, setSizeInputDraft] = useState<string>(String(normalized.fontSizePct));
  const [customFontDraft, setCustomFontDraft] = useState<string>(normalized.customFontName || '');

  useEffect(() => {
    setSizeInputDraft(String(normalized.fontSizePct));
  }, [normalized.fontSizePct]);

  useEffect(() => {
    if (normalized.customFontName) {
      setCustomFontDraft(normalized.customFontName);
    }
  }, [normalized.customFontName]);

  const applyFontSizePct = (rawPct: number) => {
    const clamped = clampSubtitleFontSizePct(rawPct, normalized.fontSize);
    const bucket: SubtitleFontSize = clamped < 92 ? 'sm' : clamped > 112 ? 'lg' : 'md';
    onChangeStyle({ fontSizePct: clamped, fontSize: bucket });
  };

  const commitSizeInput = () => {
    const parsed = Number(sizeInputDraft.replace(/[^0-9.]/g, ''));
    if (Number.isFinite(parsed) && parsed > 0) {
      applyFontSizePct(parsed);
    } else {
      setSizeInputDraft(String(normalized.fontSizePct));
    }
  };

  const applyCustomFont = (rawName: string) => {
    const clean = sanitizeCustomSubtitleFontName(rawName);
    if (!clean) return;
    void ensureSubtitleFontLoaded('custom', clean, normalized.fontWeight);
    onChangeStyle({
      fontFamily: 'custom',
      customFontName: clean,
    });
  };

  const activeWeight = resolveSubtitleFontWeight(normalized);

  return (
    <div className="space-y-3">
      {/* Free Font Size Control */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10.5px] font-semibold text-[#565C58]">
            Taille des sous-titres
          </span>
          <div className="flex items-center gap-1">
            {QUICK_SIZE_PRESETS.map((preset) => {
              const isMatch = Math.abs(normalized.fontSizePct - preset.pct) <= 2;
              return (
                <button
                  key={preset.id}
                  type="button"
                  data-testid={`subtitle-size-preset-${preset.id}`}
                  onClick={() =>
                    onChangeStyle({ fontSize: preset.bucket, fontSizePct: preset.pct })
                  }
                  className={`h-5 px-2 rounded-full text-[9.5px] font-bold cursor-pointer transition-all ${
                    isMatch ? 'studio-pill-mint' : 'studio-pill-raised text-[#565C58]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
            {normalized.fontSizePct !== 100 && (
              <button
                type="button"
                title="Réinitialiser à 100%"
                aria-label="Réinitialiser la taille des sous-titres à 100%"
                onClick={() => applyFontSizePct(100)}
                className="w-5 h-5 rounded-full studio-pill-raised flex items-center justify-center text-[#565C58] hover:text-[#1F2421] cursor-pointer"
              >
                <RotateCcw className="w-2.5 h-2.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Réduire la taille des sous-titres"
            data-testid="subtitle-size-minus-btn"
            onClick={() => applyFontSizePct(normalized.fontSizePct - 5)}
            className="w-6 h-6 rounded-full studio-pill-raised flex items-center justify-center text-[#4F5551] hover:text-[#1F2421] shrink-0 cursor-pointer"
          >
            <Minus className="w-3 h-3" />
          </button>

          <input
            type="range"
            aria-label="Taille libre des sous-titres"
            data-testid="subtitle-font-size-slider"
            min={SUBTITLE_FONT_SIZE_MIN_PCT}
            max={SUBTITLE_FONT_SIZE_MAX_PCT}
            step={1}
            value={normalized.fontSizePct}
            onChange={(e) => applyFontSizePct(Number(e.target.value))}
            className="flex-1 min-w-0 studio-range-mint cursor-pointer"
          />

          <button
            type="button"
            aria-label="Agrandir la taille des sous-titres"
            data-testid="subtitle-size-plus-btn"
            onClick={() => applyFontSizePct(normalized.fontSizePct + 5)}
            className="w-6 h-6 rounded-full studio-pill-raised flex items-center justify-center text-[#4F5551] hover:text-[#1F2421] shrink-0 cursor-pointer"
          >
            <Plus className="w-3 h-3" />
          </button>

          <div className="flex items-center rounded-lg studio-input-inset px-1.5 h-6 shrink-0">
            <input
              type="number"
              aria-label="Taille exacte en pourcentage"
              data-testid="subtitle-font-size-input"
              min={SUBTITLE_FONT_SIZE_MIN_PCT}
              max={SUBTITLE_FONT_SIZE_MAX_PCT}
              value={sizeInputDraft}
              onChange={(e) => {
                setSizeInputDraft(e.target.value);
                const val = Number(e.target.value);
                if (
                  Number.isFinite(val) &&
                  val >= SUBTITLE_FONT_SIZE_MIN_PCT &&
                  val <= SUBTITLE_FONT_SIZE_MAX_PCT
                ) {
                  applyFontSizePct(val);
                }
              }}
              onBlur={commitSizeInput}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  commitSizeInput();
                }
              }}
              className="w-10 bg-transparent text-[10.5px] font-mono font-bold text-[#1F2421] text-right outline-none tabular-nums"
            />
            <span className="text-[10px] font-bold text-[#565C58] ml-0.5">%</span>
          </div>
        </div>
      </div>

      {/* Expanded Font Family Picker (rendered in real typeface) */}
      <div className="space-y-1.5 pt-1 border-t border-[#D4D1C8]/80">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10.5px] font-semibold text-[#565C58] inline-flex items-center gap-1">
            <Type className="w-3 h-3 text-[#1D4ED8]" />
            <span>Police d’écriture</span>
          </span>
          <span
            className="text-[10px] font-bold text-[#1D4ED8] truncate max-w-[140px]"
            style={{
              fontFamily: resolveSubtitleFontCssFamily(
                normalized.fontFamily,
                normalized.customFontName
              ),
            }}
          >
            {normalized.fontFamily === 'custom'
              ? normalized.customFontName || 'Personnalisée'
              : SUBTITLE_FONT_OPTIONS.find((f) => f.id === normalized.fontFamily)?.label}
          </span>
        </div>

        <div
          data-testid="subtitle-font-family-grid"
          className={`grid gap-1 ${compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}
        >
          {SUBTITLE_FONT_OPTIONS.map((fontOpt) => {
            const active = normalized.fontFamily === fontOpt.id;
            return (
              <button
                key={fontOpt.id}
                type="button"
                data-testid={`subtitle-font-btn-${fontOpt.id}`}
                onClick={() => {
                  void ensureSubtitleFontLoaded(fontOpt.id, null, fontOpt.defaultWeight);
                  onChangeStyle({
                    fontFamily: fontOpt.id,
                    fontWeight: fontOpt.defaultWeight,
                  });
                }}
                className={`h-9 px-2 rounded-xl flex items-center justify-between gap-1 text-left cursor-pointer transition-all ${
                  active ? 'studio-pill-mint' : 'studio-pill-raised text-[#1F2421] hover:opacity-95'
                }`}
              >
                <span className="min-w-0 flex-1">
                  <span
                    className="block text-[11.5px] leading-tight truncate"
                    style={{
                      fontFamily: fontOpt.cssFamily,
                      fontWeight: fontOpt.defaultWeight,
                    }}
                  >
                    {fontOpt.label}
                  </span>
                  <span
                    className={`block text-[9px] leading-tight truncate ${
                      active ? 'text-[#1E3A8A]/85' : 'text-[#565C58]'
                    }`}
                    style={{ fontFamily: fontOpt.cssFamily }}
                  >
                    {fontOpt.sample}
                  </span>
                </span>
                {active && <Check className="w-3 h-3 shrink-0 text-[#1D4ED8]" />}
              </button>
            );
          })}
        </div>

        {/* Free Custom Font Name Input (Google Fonts / System Fonts) */}
        <div className="pt-1">
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              data-testid="subtitle-custom-font-input"
              aria-label="Nom d'une police personnalisée (Google Fonts ou système)"
              placeholder="Autre police (ex: Roboto, Lora, Georgia)…"
              value={customFontDraft}
              onChange={(e) => setCustomFontDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  applyCustomFont(customFontDraft);
                }
              }}
              className="flex-1 min-w-0 h-7 px-2.5 rounded-full studio-input-inset text-[10.5px] font-medium text-[#1F2421] placeholder:text-[#7A807C] outline-none"
            />
            <button
              type="button"
              data-testid="subtitle-custom-font-apply-btn"
              disabled={!sanitizeCustomSubtitleFontName(customFontDraft)}
              onClick={() => applyCustomFont(customFontDraft)}
              className={`h-7 px-2.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-45 shrink-0 ${
                normalized.fontFamily === 'custom' &&
                normalized.customFontName.toLowerCase() ===
                  sanitizeCustomSubtitleFontName(customFontDraft).toLowerCase()
                  ? 'studio-pill-mint'
                  : 'studio-pill-raised text-[#1F2421]'
              }`}
            >
              <Sparkles className="w-2.5 h-2.5 text-[#1D4ED8]" />
              <span>Appliquer</span>
            </button>
          </div>
        </div>
      </div>

      {/* Font Weight Selector */}
      <div className="space-y-1">
        <span className="text-[10px] font-semibold text-[#565C58] block">
          Épaisseur du texte
        </span>
        <div className="grid grid-cols-4 gap-1 p-0.5 rounded-full studio-well-inset text-[10px] font-bold">
          {FONT_WEIGHT_OPTIONS.map((w) => (
            <button
              key={w.value}
              type="button"
              data-testid={`subtitle-weight-btn-${w.value}`}
              onClick={() => {
                void ensureSubtitleFontLoaded(
                  normalized.fontFamily,
                  normalized.customFontName,
                  w.value
                );
                onChangeStyle({ fontWeight: w.value });
              }}
              className={`h-6 rounded-full cursor-pointer truncate px-1 transition-all ${
                activeWeight === w.value ? 'studio-pill-mint' : 'text-[#565C58]'
              }`}
            >
              {w.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
