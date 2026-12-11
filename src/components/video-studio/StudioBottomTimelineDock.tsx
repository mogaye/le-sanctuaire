import React, { useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Film } from 'lucide-react';
import {
  ContinuousTimeline,
  formatTimeMMSS,
} from '../../utils/mobileVideoStudioUtils';
import { SubtitleCue } from '../../utils/subtitleUtils';

interface StudioBottomTimelineDockProps {
  timeline: ContinuousTimeline;
  simTimeSec: number;
  onSeek: (sec: number) => void;
  audioWaveformPeaks: number[];
  subtitleCues: SubtitleCue[];
  onOpenSubtitleDrawer: () => void;
  isQuizMode: boolean;
  isVoiceNoteMode: boolean;
}

export const StudioBottomTimelineDock: React.FC<StudioBottomTimelineDockProps> = ({
  timeline,
  simTimeSec,
  onSeek,
  audioWaveformPeaks,
  subtitleCues,
  onOpenSubtitleDrawer,
  isQuizMode,
  isVoiceNoteMode,
}) => {
  const [timelineCollapsed, setTimelineCollapsed] = useState(false);
  const [timelineZoom, setTimelineZoom] = useState<1 | 2 | 4>(1);
  const tracksContainerRef = useRef<HTMLDivElement | null>(null);

  const totalDur = Math.max(1, timeline.totalDurationSec || 1);
  const playheadPct = Math.max(0, Math.min(100, (simTimeSec / totalDur) * 100));

  const rulerTicks = useMemo(() => {
    const count = timelineZoom === 1 ? 6 : timelineZoom === 2 ? 10 : 16;
    const list: Array<{ pct: number; label: string }> = [];
    for (let i = 0; i <= count; i++) {
      const ratio = i / count;
      list.push({
        pct: ratio * 100,
        label: formatTimeMMSS(ratio * totalDur),
      });
    }
    return list;
  }, [timelineZoom, totalDur]);

  const effectivePeaks = useMemo(() => {
    if (audioWaveformPeaks.length >= 12) return audioWaveformPeaks;
    const barCount = 84;
    const segs = timeline.segments;
    return Array.from({ length: barCount }, (_, idx) => {
      const t = ((idx + 0.5) / barCount) * totalDur;
      const inside = segs.some((s) => t >= s.startSec && t <= s.endSec);
      const wave =
        0.28 +
        0.48 * Math.abs(Math.sin(idx * 0.42 + 0.7)) * Math.abs(Math.cos(idx * 0.17));
      return inside ? Math.min(1, wave) : 0.14;
    });
  }, [audioWaveformPeaks, timeline.segments, totalDur]);

  const seekFromClientX = (clientX: number) => {
    const el = tracksContainerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    onSeek(ratio * totalDur);
  };

  return (
    <section
      data-testid="studio-bottom-dock"
      aria-label="Timeline multipiste"
      className="shrink-0 border-t border-[#CECBC2] bg-[#E5E2DA]/95 flex flex-col overflow-hidden"
    >
      <div className="flex items-center justify-between gap-2 px-3 py-1 border-b border-[#D8D5CD]">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold text-[#1D4ED8] inline-flex items-center gap-1">
            <Film className="w-3.5 h-3.5" />
            <span>Timeline</span>
          </span>
          <span className="text-[10.5px] font-mono text-[#565C58] tabular-nums">
            {formatTimeMMSS(simTimeSec)} / {formatTimeMMSS(totalDur)}
          </span>
          <span className="hidden sm:inline text-[10px] font-semibold text-[#6D736E] tabular-nums">
            • {timeline.segments.length} scène{timeline.segments.length > 1 ? 's' : ''}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-0.5 p-0.5 rounded-lg studio-well-inset text-[10px] font-mono font-bold">
            {([1, 2, 4] as const).map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => setTimelineZoom(z)}
                className={`h-5 px-1.5 rounded cursor-pointer tabular-nums ${
                  timelineZoom === z
                    ? 'studio-pill-mint'
                    : 'text-[#565C58] hover:text-[#1F2421]'
                }`}
              >
                {z}×
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setTimelineCollapsed((v) => !v)}
            aria-label={timelineCollapsed ? 'Déplier la timeline' : 'Replier la timeline'}
            className="w-6 h-6 rounded-md studio-pill-raised flex items-center justify-center text-[#4F5551] cursor-pointer"
          >
            {timelineCollapsed ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {!timelineCollapsed && (
        <div className="flex min-h-[96px] overflow-x-auto no-scrollbar">
          {/* Track Labels Column */}
          <div className="w-[92px] sm:w-[106px] shrink-0 border-r border-[#D4D1C8] bg-[#EAE8E1] flex flex-col text-[10px] font-bold text-[#4F5551]">
            <div className="h-5 px-2 flex items-center border-b border-[#DCD9D0] text-[9.5px] text-[#6D736E] font-mono">
              TIMECODE
            </div>
            <div className="h-6 px-2 flex items-center justify-between border-b border-[#DCD9D0]">
              <span className="truncate">V2 Sous-titres</span>
              <span className="text-[9px] font-mono text-[#1D4ED8]">{subtitleCues.length}</span>
            </div>
            <div className="h-7 px-2 flex items-center justify-between border-b border-[#DCD9D0]">
              <span className="truncate">V1 Scènes</span>
              <span className="text-[9px] font-mono text-[#565C58]">{timeline.segments.length}</span>
            </div>
            <div className="h-7 px-2 flex items-center justify-between">
              <span className="truncate">A1 Audio</span>
            </div>
          </div>

          {/* Scrollable Multi-Track Canvas */}
          <div className="flex-1 min-w-0 overflow-x-auto no-scrollbar">
            <div
              ref={tracksContainerRef}
              data-testid="studio-timeline-tracks"
              onClick={(e) => seekFromClientX(e.clientX)}
              className="relative h-full cursor-pointer select-none"
              style={{ width: `${timelineZoom * 100}%`, minWidth: '100%' }}
            >
              {/* Ruler Row */}
              <div className="relative h-5 border-b border-[#DCD9D0] bg-[#EFECE5] text-[9px] font-mono text-[#6D736E] tabular-nums">
                {rulerTicks.map((tick, idx) => (
                  <span
                    key={idx}
                    className="absolute top-0.5 -translate-x-1/2 whitespace-nowrap pointer-events-none"
                    style={{
                      left: `${
                        idx === 0 ? 2 : idx === rulerTicks.length - 1 ? 97 : tick.pct
                      }%`,
                    }}
                  >
                    {tick.label}
                  </span>
                ))}
              </div>

              {/* Track V2: Subtitles */}
              <div className="relative h-6 border-b border-[#DCD9D0] bg-[#F5F3EE]">
                {subtitleCues.length === 0 ? (
                  <button
                    type="button"
                    onClick={(ev) => {
                      ev.stopPropagation();
                      onOpenSubtitleDrawer();
                    }}
                    className="absolute inset-y-0.5 left-1.5 px-2 rounded bg-[#EFF6FF] border border-[#BFDBFE] text-[9.5px] font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE] cursor-pointer"
                  >
                    + Ajouter des sous-titres
                  </button>
                ) : (
                  subtitleCues.map((cue) => {
                    const leftPct = (cue.startSec / totalDur) * 100;
                    const widthPct = Math.max(
                      1.4,
                      ((cue.endSec - cue.startSec) / totalDur) * 100
                    );
                    const active =
                      simTimeSec >= cue.startSec && simTimeSec <= cue.endSec;
                    return (
                      <button
                        key={cue.id}
                        type="button"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          onSeek(cue.startSec + 0.02);
                        }}
                        title={cue.text}
                        className={`absolute top-0.5 bottom-0.5 rounded px-1 text-[9px] font-semibold truncate text-left cursor-pointer border ${
                          active
                            ? 'bg-[#2563EB] border-[#1D4ED8] text-white z-10'
                            : 'bg-[#DBEAFE] border-[#93C5FD] text-[#1E3A8A]'
                        }`}
                        style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                      >
                        {cue.text}
                      </button>
                    );
                  })
                )}
              </div>

              {/* Track V1: Scenes / Verses */}
              <div className="relative h-7 border-b border-[#DCD9D0] bg-[#EEECE4]">
                {timeline.segments.map((seg, idx) => {
                  const leftPct = (seg.startSec / totalDur) * 100;
                  const widthPct = Math.max(
                    1.8,
                    ((seg.endSec - seg.startSec) / totalDur) * 100
                  );
                  const active =
                    simTimeSec >= seg.startSec && simTimeSec < seg.endSec;
                  return (
                    <button
                      key={`${seg.index}-${idx}`}
                      type="button"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        onSeek(seg.startSec + 0.05);
                      }}
                      title={`Scène ${idx + 1} (${formatTimeMMSS(seg.startSec)})`}
                      className={`absolute top-0.5 bottom-0.5 rounded-md px-1.5 text-[10px] font-bold truncate text-left cursor-pointer border transition-colors ${
                        active
                          ? 'bg-[#2563EB] border-[#1D4ED8] text-white shadow-sm'
                          : 'bg-white/90 border-[#C8C5BC] text-[#1F2421] hover:border-[#3B82F6]'
                      }`}
                      style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                    >
                      {isQuizMode
                        ? `Q${idx + 1}`
                        : isVoiceNoteMode
                        ? `Note ${idx + 1}`
                        : `V${idx + 1}`}
                    </button>
                  );
                })}
              </div>

              {/* Track A1: Audio Waveform */}
              <div className="relative h-7 bg-[#F3F1EB] flex items-center px-0.5 gap-[1.5px]">
                {effectivePeaks.map((amp, i) => {
                  const barPct = ((i + 0.5) / effectivePeaks.length) * 100;
                  const passed = barPct <= playheadPct;
                  return (
                    <span
                      key={i}
                      aria-hidden="true"
                      className={`flex-1 rounded-full transition-colors ${
                        passed ? 'bg-[#2563EB]' : 'bg-[#93C5FD]/80'
                      }`}
                      style={{
                        height: `${Math.max(16, Math.min(92, Math.round(amp * 92)))}%`,
                      }}
                    />
                  );
                })}
              </div>

              {/* Blue Playhead */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 z-20 w-[2px] bg-[#2563EB]"
                style={{ left: `${playheadPct}%` }}
              >
                <span className="absolute -top-0.5 -left-[4px] w-2.5 h-2.5 rounded-full bg-[#2563EB] ring-2 ring-white shadow" />
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
