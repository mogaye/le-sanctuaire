import React, { useEffect, useMemo } from 'react';
import {
  SUBTITLE_LANGUAGE_OPTIONS,
  SubtitleCue,
  SubtitleFontFamily,
  SubtitleStyleConfig,
  findActiveSubtitleCues,
  getSubtitleCueWordStates,
  normalizeSubtitleStyle,
  serializeSubtitlesToVtt,
  splitWordStatesIntoBalancedCharLines,
} from '../../utils/subtitleUtils';

interface SubtitleOverlayLayerProps {
  cues: SubtitleCue[];
  currentTimeSec: number;
  style: SubtitleStyleConfig;
  liveInterimText?: string;
  compactStage?: boolean;
}

function getCssSubtitleFontFamily(fontFamily: SubtitleFontFamily): string {
  switch (fontFamily) {
    case 'serif':
      return "'Playfair Display', Georgia, 'Times New Roman', serif";
    case 'editorial':
      return "'Cormorant Garamond', Georgia, serif";
    case 'rounded':
      return "'Nunito', 'Quicksand', 'Plus Jakarta Sans', system-ui, sans-serif";
    case 'mono':
      return "ui-monospace, 'SFMono-Regular', Menlo, monospace";
    default:
      return "'Plus Jakarta Sans', system-ui, sans-serif";
  }
}

export const SubtitleOverlayLayer: React.FC<SubtitleOverlayLayerProps> = ({
  cues,
  currentTimeSec,
  style: rawStyle,
  liveInterimText,
  compactStage = false,
}) => {
  const style = useMemo(() => normalizeSubtitleStyle(rawStyle), [rawStyle]);
  const tpl = style.template;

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

  const balancedLines = useMemo(() => {
    const baseChars = style.fontSize === 'lg' ? 28 : style.fontSize === 'sm' ? 40 : 34;
    const maxCharsPerLine = compactStage ? Math.round(baseChars * 0.88) : baseChars;
    return splitWordStatesIntoBalancedCharLines(wordStates, maxCharsPerLine, style.uppercase);
  }, [wordStates, style.fontSize, style.uppercase, compactStage]);

  const isOutlineOnly = style.contrast === 'outline' || tpl.bgColor === 'transparent';
  const isKaraokeMode =
    style.animationStyle === 'karaoke_highlight' ||
    style.animationStyle === 'karaoke_fill' ||
    style.animationStyle === 'pop';

  const fontSizeClass = compactStage
    ? style.fontSize === 'sm'
      ? 'text-[10px] leading-snug'
      : style.fontSize === 'lg'
      ? 'text-[13px] leading-snug'
      : 'text-[11.5px] leading-snug'
    : style.fontSize === 'sm'
    ? 'text-xs sm:text-sm leading-snug'
    : style.fontSize === 'lg'
    ? 'text-base sm:text-lg leading-snug'
    : 'text-sm sm:text-base leading-snug';

  const padStyle: React.CSSProperties = isOutlineOnly
    ? { padding: compactStage ? '2px 6px' : '4px 10px' }
    : {
        padding: compactStage
          ? `4px 9px 4px ${tpl.leftStripeColor ? '12px' : '9px'}`
          : `6px 14px 6px ${tpl.leftStripeColor ? '18px' : '14px'}`,
      };

  const bgStyle: React.CSSProperties = isOutlineOnly
    ? {
        backgroundColor: 'transparent',
        textShadow: tpl.shadowGlow
          ? `0 2px 6px rgba(0,0,0,0.96), 0 0 12px ${style.accentColor}, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000`
          : '0 2px 4px rgba(0,0,0,0.98), 0 0 8px rgba(0,0,0,0.95), -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000',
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
      ? { top: `${Math.max(4, Math.min(34, style.verticalOffsetPct))}%` }
      : { bottom: `${Math.max(4, Math.min(34, style.verticalOffsetPct))}%` };

  const effectiveWordTextColor =
    isOutlineOnly &&
    (style.textColor === '#0F172A' || style.textColor === '#111827')
      ? '#FFFFFF'
      : style.textColor;

  return (
    <div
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
            fontFamily: getCssSubtitleFontFamily(style.fontFamily),
            fontWeight: style.fontFamily === 'editorial' ? 600 : 700,
          }}
          className={`absolute left-1/2 -translate-x-1/2 w-max max-w-[92%] text-center break-words overflow-hidden transition-all duration-150 ${fontSizeClass} ${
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
          <span className="inline-flex flex-col items-center gap-y-0.5">
            {balancedLines.map((lineWords, lineIdx) => (
              <span
                key={`line-${lineIdx}`}
                className="inline-flex flex-wrap items-center justify-center gap-x-[0.3em] gap-y-0.5"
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
                        textShadow:
                          tpl.shadowGlow && highlight
                            ? `0 0 10px ${style.accentColor}`
                            : undefined,
                      }}
                      className={`inline-block rounded-md transition-transform duration-100 ${
                        isKaraokeBlock ? 'px-1.5 py-0.25 shadow-sm' : ''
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
