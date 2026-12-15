import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  SUBTITLE_LANGUAGE_OPTIONS,
  SubtitleCue,
  SubtitleStyleConfig,
  ensureSubtitleFontLoaded,
  findActiveSubtitleCues,
  getSubtitleCueWordStates,
  normalizeSubtitleStyle,
  resolveSubtitleFontCssFamily,
  resolveSubtitleFontWeight,
  serializeSubtitlesToVtt,
  splitWordStatesIntoBalancedCharLines,
  wrapWordStatesToMeasuredLines,
} from '../../utils/subtitleUtils';

interface SubtitleOverlayLayerProps {
  cues: SubtitleCue[];
  currentTimeSec: number;
  style: SubtitleStyleConfig;
  liveInterimText?: string;
  compactStage?: boolean;
  videoWidth?: number;
  videoHeight?: number;
}

export const SubtitleOverlayLayer: React.FC<SubtitleOverlayLayerProps> = ({
  cues,
  currentTimeSec,
  style: rawStyle,
  liveInterimText,
  compactStage = false,
  videoWidth,
  videoHeight,
}) => {
  const style = useMemo(() => normalizeSubtitleStyle(rawStyle), [rawStyle]);
  const tpl = style.template;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const measureCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stageDims, setStageDims] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const [fontReadyTick, setFontReadyTick] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const updateDims = () => {
      const w = el.clientWidth || 0;
      const h = el.clientHeight || 0;
      setStageDims((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
    };
    updateDims();
    const ro = new ResizeObserver(updateDims);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const resolvedFontWeight = useMemo(() => resolveSubtitleFontWeight(style), [style]);
  const resolvedCssFontFamily = useMemo(
    () => resolveSubtitleFontCssFamily(style.fontFamily, style.customFontName),
    [style.fontFamily, style.customFontName]
  );

  useEffect(() => {
    let cancelled = false;
    void ensureSubtitleFontLoaded(style.fontFamily, style.customFontName, resolvedFontWeight).then(
      () => {
        if (!cancelled) {
          setFontReadyTick((v) => v + 1);
        }
      }
    );
    return () => {
      cancelled = true;
    };
  }, [style.fontFamily, style.customFontName, resolvedFontWeight]);

  const activeCues = useMemo(
    () => findActiveSubtitleCues(cues, currentTimeSec),
    [cues, currentTimeSec]
  );

  // Native WebVTT Blob URL for HTML5 <track> interoperability
  const vttBlobUrl = useMemo(() => {
    if (typeof URL === 'undefined' || cues.length === 0) return null;
    const vttText = serializeSubtitlesToVtt(cues);
    try {
      return URL.createObjectURL(new Blob([vttText], { type: 'text/vtt;charset=utf-8' }));
    } catch {
      return null;
    }
  }, [cues]);

  useEffect(() => {
    return () => {
      if (vttBlobUrl) {
        try {
          URL.revokeObjectURL(vttBlobUrl);
        } catch {}
      }
    };
  }, [vttBlobUrl]);

  const trackLang =
    SUBTITLE_LANGUAGE_OPTIONS.find((l) => l.code === style.language)?.trackLang || 'fr';

  const interimText = liveInterimText?.trim() || '';
  const hasVisibleCues = interimText.length > 0 || activeCues.length > 0;

  const wordStates = useMemo(() => {
    if (interimText) {
      return interimText.split(/\s+/).filter(Boolean).map((t) => ({
        text: t,
        startSec: currentTimeSec,
        endSec: currentTimeSec + 0.5,
        isActive: false,
        isPast: true,
        progress: 1,
      }));
    }
    if (activeCues.length === 0) return [];
    if (activeCues.length === 1) {
      return getSubtitleCueWordStates(activeCues[0], currentTimeSec);
    }
    return activeCues.flatMap((c) => getSubtitleCueWordStates(c, currentTimeSec));
  }, [interimText, activeCues, currentTimeSec]);

  const sizeScale = style.fontSizePct / 100;
  const isOutlineOnly = style.contrast === 'outline' || tpl.bgColor === 'transparent';
  const isKaraokeMode =
    style.animationStyle === 'karaoke_highlight' ||
    style.animationStyle === 'karaoke_fill' ||
    style.animationStyle === 'pop';

  const hasMeasuredStage = stageDims.width > 0 && stageDims.height > 0;
  const refWidth = hasMeasuredStage ? stageDims.width : videoWidth || 1080;
  const refHeight = hasMeasuredStage ? stageDims.height : videoHeight || 1920;
  const aspectRatio = refHeight > 0 ? refWidth / refHeight : 1;
  const isLandscapeStage = aspectRatio > 1.08;
  const isPortraitStage = aspectRatio < 0.92;
  const maxBoxWidthPct = isLandscapeStage ? 94 : 90;

  const liveFontSizePx = useMemo(() => {
    const minDim = hasMeasuredStage
      ? Math.min(stageDims.width, stageDims.height)
      : compactStage
      ? 320
      : 520;
    const baseStagePx = Math.max(
      compactStage ? 11.2 : 14,
      (isPortraitStage ? 25 : 27) * (minDim / 720) * 1.02
    );
    return Math.max(7, Math.round(baseStagePx * sizeScale * 10) / 10);
  }, [hasMeasuredStage, stageDims, compactStage, sizeScale, isPortraitStage]);

  const padScale = Math.max(0.7, Math.min(1.45, sizeScale));
  const padLeftPx = isOutlineOnly
    ? Math.round(8 * padScale)
    : Math.round((tpl.leftStripeColor ? (compactStage ? 12 : 18) : compactStage ? 9 : 14) * padScale);
  const padRightPx = isOutlineOnly
    ? Math.round(8 * padScale)
    : Math.round((compactStage ? 9 : 14) * padScale);
  const padVertPx = isOutlineOnly
    ? Math.round(3 * padScale)
    : Math.round((compactStage ? 4 : 6) * padScale);
  const padStyle: React.CSSProperties = {
    padding: `${padVertPx}px ${padRightPx}px ${padVertPx}px ${padLeftPx}px`,
  };

  const balancedLines = useMemo(() => {
    if (wordStates.length === 0) return [];

    // Measure actual pixel widths when stage dimensions are known so landscape stays on 1 line
    // whenever it fits and only wraps when strictly necessary, while portrait & square wrap responsively.
    if (stageDims.width > 0 && typeof document !== 'undefined') {
      if (!measureCanvasRef.current) {
        measureCanvasRef.current = document.createElement('canvas');
      }
      const ctx = measureCanvasRef.current.getContext('2d');
      if (ctx) {
        ctx.font = `${resolvedFontWeight} ${liveFontSizePx}px ${resolvedCssFontFamily}`;
        const spaceW = Math.max(ctx.measureText(' ').width, liveFontSizePx * 0.3);
        const safetyMargin = isKaraokeMode ? liveFontSizePx * 0.75 : liveFontSizePx * 0.3;
        const availableTextW = Math.max(
          72,
          stageDims.width * (maxBoxWidthPct / 100) - (padLeftPx + padRightPx) - safetyMargin
        );
        const trackingMult = style.uppercase ? 1.06 : 1.02;
        const wrapped = wrapWordStatesToMeasuredLines(
          wordStates,
          (txt) => ctx.measureText(txt).width * trackingMult,
          spaceW,
          availableTextW,
          style.uppercase
        );
        return wrapped.map((line) => line.words);
      }
    }

    const orientationBaseChars = isLandscapeStage ? 78 : isPortraitStage ? 34 : 40;
    const baseChars = Math.max(
      14,
      Math.min(110, Math.round(orientationBaseChars / Math.pow(sizeScale, 0.72)))
    );
    const maxCharsPerLine = compactStage ? Math.max(14, Math.round(baseChars * 0.92)) : baseChars;
    return splitWordStatesIntoBalancedCharLines(wordStates, maxCharsPerLine, style.uppercase);
  }, [
    wordStates,
    stageDims.width,
    resolvedFontWeight,
    liveFontSizePx,
    resolvedCssFontFamily,
    isKaraokeMode,
    maxBoxWidthPct,
    padLeftPx,
    padRightPx,
    style.uppercase,
    isLandscapeStage,
    isPortraitStage,
    sizeScale,
    compactStage,
    fontReadyTick,
  ]);

  const outlineShadowWidth = Math.max(0.8, Math.round(liveFontSizePx * 0.075 * 10) / 10);
  const outlineShadowStr = `0 2px 4px rgba(0,0,0,0.98), 0 0 8px rgba(0,0,0,0.95), -${outlineShadowWidth}px -${outlineShadowWidth}px 0 #000, ${outlineShadowWidth}px -${outlineShadowWidth}px 0 #000, -${outlineShadowWidth}px ${outlineShadowWidth}px 0 #000, ${outlineShadowWidth}px ${outlineShadowWidth}px 0 #000`;

  const bgStyle: React.CSSProperties = isOutlineOnly
    ? {
        backgroundColor: 'transparent',
        textShadow: tpl.shadowGlow
          ? `0 2px 6px rgba(0,0,0,0.96), 0 0 12px ${style.accentColor}, -${outlineShadowWidth}px -${outlineShadowWidth}px 0 #000, ${outlineShadowWidth}px -${outlineShadowWidth}px 0 #000, -${outlineShadowWidth}px ${outlineShadowWidth}px 0 #000, ${outlineShadowWidth}px ${outlineShadowWidth}px 0 #000`
          : outlineShadowStr,
      }
    : {
        background:
          tpl.id === 'soft_gradient_bar'
            ? 'linear-gradient(135deg, rgba(30, 58, 138, 0.90), rgba(37, 99, 235, 0.80))'
            : style.bgColor && style.bgColor !== 'transparent'
            ? style.bgColor
            : style.contrast === 'high'
            ? 'rgba(10, 14, 18, 0.86)'
            : 'rgba(17, 24, 39, 0.58)',
        border: tpl.bgBorderColor
          ? `1px solid ${tpl.bgBorderColor}`
          : style.contrast === 'soft'
          ? '1px solid rgba(255,255,255,0.22)'
          : '1px solid rgba(255,255,255,0.1)',
        borderRadius: `${compactStage ? Math.max(6, Math.round(tpl.pillRadiusPx * 0.7)) : tpl.pillRadiusPx}px`,
        backdropFilter: style.contrast === 'soft' ? 'blur(6px)' : undefined,
        boxShadow: tpl.shadowGlow
          ? `0 6px 20px rgba(0,0,0,0.45), 0 0 14px ${style.accentColor}40`
          : '0 4px 14px rgba(0,0,0,0.48)',
      };

  const verticalStyle: React.CSSProperties =
    style.position === 'top'
      ? { top: `${Math.max(3, Math.min(46, style.verticalOffsetPct))}%` }
      : { bottom: `${Math.max(3, Math.min(46, style.verticalOffsetPct))}%` };

  const horizontalPct = 50 + (typeof style.offsetX === 'number' ? style.offsetX : 0);

  const effectiveWordTextColor =
    isOutlineOnly &&
    (style.textColor === '#0F172A' || style.textColor === '#111827')
      ? '#FFFFFF'
      : style.textColor;

  return (
    <div
      ref={containerRef}
      data-testid="studio-subtitle-overlay-layer"
      aria-live="polite"
      className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center px-2"
    >
      {/* Hidden HTML5 <track> host ensuring standard WebVTT track compatibility */}
      {vttBlobUrl && (
        <audio aria-hidden="true" className="hidden">
          <track
            kind="subtitles"
            src={vttBlobUrl}
            srcLang={trackLang}
            label={`Sous-titres (${trackLang.toUpperCase()})`}
            default
          />
        </audio>
      )}

      {style.enabled && hasVisibleCues && wordStates.length > 0 && (
        <div
          data-testid="studio-subtitle-active-cue"
          style={{
            ...verticalStyle,
            ...bgStyle,
            ...padStyle,
            left: `${horizontalPct}%`,
            maxWidth: `${maxBoxWidthPct}%`,
            fontFamily: resolvedCssFontFamily,
            fontWeight: resolvedFontWeight,
            fontSize: `${liveFontSizePx}px`,
            lineHeight: 1.32,
          }}
          className={`absolute -translate-x-1/2 w-max text-center break-words overflow-hidden transition-all duration-150 ${
            style.uppercase ? 'uppercase tracking-wide' : ''
          }`}
        >
          {!isOutlineOnly && tpl.leftStripeColor && (
            <span
              aria-hidden="true"
              style={{ backgroundColor: tpl.leftStripeColor }}
              className="absolute left-0 top-0 bottom-0 w-1"
            />
          )}
          <span className="inline-flex flex-col items-center gap-y-[0.12em]">
            {balancedLines.map((lineWords, lineIdx) => (
              <span
                key={`line-${lineIdx}`}
                className="inline-flex flex-wrap items-center justify-center gap-x-[0.3em] gap-y-[0.1em]"
              >
                {lineWords.map((w, idx) => {
                  const highlight = isKaraokeMode && w.isActive;
                  const isPast = style.animationStyle === 'karaoke_fill' && w.isPast;
                  const isKaraokeBlock = highlight && style.animationStyle === 'karaoke_highlight';
                  const isPop = highlight && style.animationStyle === 'pop';

                  return (
                    <span
                      key={`${lineIdx}-${w.text}-${idx}`}
                      style={{
                        color: isKaraokeBlock
                          ? '#FFFFFF'
                          : highlight
                          ? style.accentColor
                          : effectiveWordTextColor,
                        backgroundColor: isKaraokeBlock ? style.accentColor : 'transparent',
                        opacity:
                          style.animationStyle === 'karaoke_fill' && !highlight && !isPast
                            ? 0.78
                            : 1,
                        transform: isPop ? 'scale(1.1)' : 'scale(1)',
                        padding: isKaraokeBlock ? '0.06em 0.24em' : undefined,
                        borderRadius: isKaraokeBlock ? '0.28em' : undefined,
                        textShadow:
                          tpl.shadowGlow && highlight
                            ? `0 0 10px ${style.accentColor}`
                            : undefined,
                      }}
                      className={`inline-block transition-transform duration-100 ${
                        isKaraokeBlock ? 'shadow-sm' : ''
                      }`}
                    >
                      {w.text}
                    </span>
                  );
                })}
              </span>
            ))}
          </span>
        </div>
      )}
    </div>
  );
};
