import React, { useEffect, useMemo } from 'react';
import {
  SUBTITLE_LANGUAGE_OPTIONS,
  SubtitleCue,
  SubtitleStyleConfig,
  findActiveSubtitleCues,
  serializeSubtitlesToVtt,
} from '../../utils/subtitleUtils';

interface SubtitleOverlayLayerProps {
  cues: SubtitleCue[];
  currentTimeSec: number;
  style: SubtitleStyleConfig;
  liveInterimText?: string;
  compactStage?: boolean;
}

export const SubtitleOverlayLayer: React.FC<SubtitleOverlayLayerProps> = ({
  cues,
  currentTimeSec,
  style,
  liveInterimText,
  compactStage = false,
}) => {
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

  const displayText = liveInterimText?.trim()
    ? liveInterimText.trim()
    : activeCues
        .map((c) => c.text.trim())
        .filter(Boolean)
        .join('\n');

  const sizeClasses = compactStage
    ? style.fontSize === 'sm'
      ? 'text-[10px] leading-snug px-2 py-1'
      : style.fontSize === 'lg'
      ? 'text-[13px] leading-snug px-2.5 py-1.5'
      : 'text-[11.5px] leading-snug px-2 py-1'
    : style.fontSize === 'sm'
    ? 'text-xs sm:text-sm leading-snug px-2.5 py-1'
    : style.fontSize === 'lg'
    ? 'text-base sm:text-lg leading-snug px-3.5 py-2'
    : 'text-sm sm:text-base leading-snug px-3 py-1.5';

  const contrastClasses =
    style.contrast === 'outline'
      ? 'bg-transparent text-white [text-shadow:0_2px_4px_rgba(0,0,0,0.98),0_0_8px_rgba(0,0,0,0.95),-1px_-1px_0_#000,1px_-1px_0_#000,-1px_1px_0_#000,1px_1px_0_#000]'
      : style.contrast === 'soft'
      ? 'bg-slate-950/60 backdrop-blur-sm border border-white/20 text-white shadow-md'
      : 'bg-[#0A0E0C]/88 text-white shadow-[0_4px_14px_rgba(0,0,0,0.55)] border border-white/10';

  const positionClasses =
    style.position === 'top'
      ? compactStage
        ? 'top-2.5'
        : 'top-4 sm:top-6'
      : compactStage
      ? 'bottom-8'
      : 'bottom-11 sm:bottom-14';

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

      {style.enabled && displayText && (
        <div
          data-testid="studio-subtitle-active-cue"
          className={`absolute left-1/2 -translate-x-1/2 w-max max-w-[94%] rounded-xl font-bold text-center whitespace-pre-line break-words transition-all duration-150 ${positionClasses} ${sizeClasses} ${contrastClasses}`}
        >
          {displayText}
        </div>
      )}
    </div>
  );
};
