import React, { useState } from 'react';
import { Sparkles, Trash2 } from 'lucide-react';
import {
  EmphasisZoneOverride,
  SmartTimelineAnalysis,
} from '../../utils/voiceDirectorEngine';
import { formatAudioTime } from '../../utils/podcastAudioEngine';

interface SmartTimelineBarProps {
  peaks: number[];
  durationSec: number;
  currentTime: number;
  isProcessedMode: boolean;
  analysis: SmartTimelineAnalysis | null;
  emphasisZones: EmphasisZoneOverride[];
  onSeek: (sec: number) => void;
  onAddEmphasisZone: (zone: EmphasisZoneOverride) => void;
  onRemoveEmphasisZone: (id: string) => void;
}

export const SmartTimelineBar: React.FC<SmartTimelineBarProps> = ({
  peaks,
  durationSec,
  currentTime,
  isProcessedMode,
  analysis,
  emphasisZones,
  onSeek,
  onAddEmphasisZone,
  onRemoveEmphasisZone,
}) => {
  const [markStartSec, setMarkStartSec] = useState<number | null>(null);
  const [showMarkers, setShowMarkers] = useState(false);

  const handleMarkEmphasis = () => {
    if (!durationSec) return;
    if (markStartSec === null) {
      setMarkStartSec(currentTime);
      return;
    }
    const start = Math.max(0, Math.min(markStartSec, currentTime));
    const end = Math.min(durationSec, Math.max(markStartSec, currentTime));
    if (end - start >= 0.15) {
      onAddEmphasisZone({
        id: `ez_${Date.now()}`,
        startSec: Number(start.toFixed(2)),
        endSec: Number(end.toFixed(2)),
        label: `Emphase ${formatAudioTime(start)}–${formatAudioTime(end)}`,
        gainDb: 2.5,
        slowdownPct: 0,
        presenceBoost: 42,
        extraPauseAfterSec: 0.25,
        enabled: true,
      });
    }
    setMarkStartSec(null);
  };

  return (
    <div className="space-y-2">
      {/* Open Frameless Waveform with subtle speech/pause/breath overlays */}
      <div
        className="relative h-14 sm:h-16 px-1 flex items-center gap-[3px] cursor-pointer overflow-hidden rounded-xl"
        onClick={(e) => {
          if (!durationSec) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          onSeek(ratio * durationSec);
        }}
      >
        {/* Background zone bands (only subtle pastel tints) */}
        {showMarkers && analysis && durationSec > 0 && (
          <>
            {analysis.detectedPauses.map((p) => (
              <div
                key={p.id}
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 bg-amber-400/[0.12]"
                style={{
                  left: `${(p.startSec / durationSec) * 100}%`,
                  width: `${Math.max(0.4, ((p.endSec - p.startSec) / durationSec) * 100)}%`,
                }}
                title="Pause détectée"
              />
            ))}
            {analysis.detectedBreaths.map((b) => (
              <div
                key={b.id}
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 bg-sky-400/[0.14]"
                style={{
                  left: `${(b.startSec / durationSec) * 100}%`,
                  width: `${Math.max(0.35, ((b.endSec - b.startSec) / durationSec) * 100)}%`,
                }}
                title="Souffle détecté"
              />
            ))}
          </>
        )}

        {/* User emphasis zone highlights */}
        {durationSec > 0 &&
          emphasisZones.map((z) => (
            <div
              key={z.id}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 bg-violet-500/[0.18]"
              style={{
                left: `${(z.startSec / durationSec) * 100}%`,
                width: `${Math.max(0.6, ((z.endSec - z.startSec) / durationSec) * 100)}%`,
              }}
            />
          ))}

        {/* Pending A mark line */}
        {markStartSec !== null && durationSec > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 w-[2px] bg-violet-600"
            style={{ left: `${(markStartSec / durationSec) * 100}%` }}
          />
        )}

        {/* Waveform bars */}
        {peaks.map((amp, i) => {
          const pct = durationSec > 0 ? currentTime / durationSec : 0;
          const passed = i / Math.max(1, peaks.length) <= pct;
          return (
            <div
              key={i}
              className={`relative z-10 flex-1 rounded-full transition-colors ${
                passed
                  ? isProcessedMode
                    ? 'bg-neutral-900'
                    : 'bg-neutral-600'
                  : 'bg-neutral-900/[0.14]'
              }`}
              style={{ height: `${Math.max(12, Math.round(amp * 90))}%` }}
            />
          );
        })}
      </div>

      {/* Minimal inline zone legend + A→B Emphasis creator */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-neutral-400">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowMarkers((v) => !v)}
            className="hover:text-neutral-700 cursor-pointer transition"
          >
            {showMarkers ? 'Masquer repères' : 'Afficher repères'}
          </button>
          {showMarkers && analysis && (
            <>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-400/70" />
                Pauses ({analysis.detectedPauses.length})
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-sky-400/70" />
                Souffles ({analysis.detectedBreaths.length})
              </span>
            </>
          )}
        </div>

        {(showMarkers || markStartSec !== null || emphasisZones.length > 0) && (
          <button
            type="button"
            onClick={handleMarkEmphasis}
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-medium cursor-pointer transition ${
              markStartSec !== null
                ? 'bg-violet-600 text-white'
                : 'bg-neutral-900/[0.04] hover:bg-neutral-900/[0.08] text-neutral-600'
            }`}
          >
            <Sparkles className="w-2.5 h-2.5" />
            <span>
              {markStartSec !== null
                ? `Fin emphase (A=${formatAudioTime(markStartSec)})`
                : '+ Zone d’emphase'}
            </span>
          </button>
        )}
      </div>

      {/* Active emphasis zone chips */}
      {emphasisZones.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {emphasisZones.map((ez) => (
            <span
              key={ez.id}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-violet-50 text-violet-800 text-[10px] font-medium"
            >
              <span>{ez.label}</span>
              <button
                type="button"
                onClick={() => onRemoveEmphasisZone(ez.id)}
                className="text-violet-400 hover:text-violet-800 cursor-pointer"
                aria-label="Supprimer cette zone"
              >
                <Trash2 className="w-2.5 h-2.5" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
