import React, { useRef } from 'react';
import { Flag } from 'lucide-react';
import type { StudioTextOverlayItem } from '../../utils/studioTextOverlays';
import type { StudioImageOverlayItem } from '../../utils/studioImageOverlays';
import type { StudioExtraAudioTrack } from '../../utils/studioAmbientAudio';
import type { SubtitleCue } from '../../utils/subtitleUtils';
import {
  type StudioUniversalTrack,
  TIMELINE_ELEMENT_KIND_META,
} from '../../utils/studioTimelineTracks';

export interface TimelineMarkerItem {
  id: string;
  timeSec: number;
  label: string;
  color: string;
}

interface StudioDaVinciOverviewTimelineProps {
  totalDurationSec: number;
  currentTimeSec: number;
  onSeek: (sec: number) => void;
  textOverlays: StudioTextOverlayItem[];
  imageOverlays: StudioImageOverlayItem[];
  extraAudioTracks: StudioExtraAudioTrack[];
  universalTracks?: StudioUniversalTrack[];
  subtitleCues: SubtitleCue[];
  markers: TimelineMarkerItem[];
  onRemoveMarker?: (id: string) => void;
}

function formatSmpteShort(sec: number): string {
  const s = Math.max(0, sec);
  const hh = Math.floor(s / 3600);
  const mm = Math.floor((s % 3600) / 60);
  const ss = Math.floor(s % 60);
  const ff = Math.floor((s - Math.floor(s)) * 30);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}:${String(ff).padStart(2, '0')}`;
}

export const StudioDaVinciOverviewTimeline: React.FC<StudioDaVinciOverviewTimelineProps> = ({
  totalDurationSec,
  currentTimeSec,
  onSeek,
  textOverlays,
  imageOverlays,
  extraAudioTracks,
  universalTracks = [],
  subtitleCues,
  markers,
  onRemoveMarker,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const scrubbingRef = useRef(false);
  const safeDur = Math.max(1, totalDurationSec);
  const playheadPct = Math.max(0, Math.min(100, (currentTimeSec / safeDur) * 100));

  const seekFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
    onSeek(ratio * safeDur);
  };

  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div
      data-testid="dv-overview-timeline"
      className="shrink-0 bg-[#202126] border-b border-[#16171b] px-3 pt-1.5 pb-1.5 select-none"
    >
      <div className="flex items-stretch gap-1.5">
        {/* Left track index labels (matching screenshot V4 / V3 / V2 / V1) */}
        <div className="w-[30px] shrink-0 flex flex-col justify-between pt-[14px] pb-[2px] text-[8px] font-mono text-[#7a808e] text-right pr-1 leading-none">
          <span className="text-[#cfc5a1]">V4</span>
          <span className="text-[#92c938]">V3</span>
          <span className="text-[#5c94cc]">V2</span>
          <span className="text-[#e04f3e]">V1</span>
        </div>

        {/* Full-sequence interactive scrub rail */}
        <div
          ref={trackRef}
          onPointerDown={(e) => {
            scrubbingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            seekFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (!scrubbingRef.current) return;
            seekFromClientX(e.clientX);
          }}
          onPointerUp={() => {
            scrubbingRef.current = false;
          }}
          className="relative flex-1 min-w-0 cursor-ew-resize"
        >
          {/* Ruler */}
          <div className="relative h-[14px] text-[8.5px] font-mono text-[#727885] leading-none">
            {ticks.map((r) => (
              <span
                key={r}
                className="absolute top-0 whitespace-nowrap"
                style={{
                  left: `${r * 100}%`,
                  transform:
                    r === 0 ? 'translateX(0%)' : r === 1 ? 'translateX(-100%)' : 'translateX(-50%)',
                }}
              >
                {formatSmpteShort(r * safeDur)}
              </span>
            ))}
          </div>

          {/* Overview lanes (including universal tracks when present) */}
          <div className="relative min-h-[50px] bg-[#141518] border border-[#262930] flex flex-col justify-between py-[3px] gap-[2px] overflow-hidden">
            {/* V4: Titles / Texts (Warm Beige #cfc5a1 like DaVinci screenshot) */}
            <div className="relative h-[9px] w-full">
              {textOverlays.map((t) => {
                const left = (t.startSec / safeDur) * 100;
                const width = Math.max(1.5, (t.durationSec / safeDur) * 100);
                return (
                  <div
                    key={t.id}
                    title={t.text}
                    className="absolute top-0 h-full rounded-[1.5px] bg-[#cfc5a1]"
                    style={{ left: `${left}%`, width: `${Math.min(100 - left, width)}%` }}
                  />
                );
              })}
            </div>

            {/* V3: Images (lime green) + Subtitles (purple/orange) */}
            <div className="relative h-[9px] w-full">
              {imageOverlays.map((img) => {
                const left = (img.startSec / safeDur) * 100;
                const width = Math.max(1.4, (img.durationSec / safeDur) * 100);
                return (
                  <div
                    key={img.id}
                    className="absolute top-0 h-full rounded-[1.5px] bg-[#92c938]"
                    style={{ left: `${left}%`, width: `${Math.min(100 - left, width)}%` }}
                  />
                );
              })}
              {subtitleCues.slice(0, 60).map((cue, idx) => {
                const left = (cue.startSec / safeDur) * 100;
                const width = Math.max(1, ((cue.endSec - cue.startSec) / safeDur) * 100);
                const bg = idx % 3 === 0 ? 'bg-[#e09145]' : idx % 3 === 1 ? 'bg-[#a976c3]' : 'bg-[#d95f8c]';
                return (
                  <div
                    key={cue.id}
                    className={`absolute top-0 h-full rounded-[1.5px] ${bg}`}
                    style={{ left: `${left}%`, width: `${Math.min(100 - left, width)}%` }}
                  />
                );
              })}
            </div>

            {/* V2: Extra Audio Clips (Steel Blue) */}
            <div className="relative h-[9px] w-full">
              {extraAudioTracks.flatMap((tr) =>
                (tr.clips || []).map((c) => {
                  const left = (c.startSec / safeDur) * 100;
                  const width = Math.max(1.2, (c.durationSec / safeDur) * 100);
                  return (
                    <div
                      key={c.id}
                      className="absolute top-0 h-full rounded-[1.5px] bg-[#4f83b8]"
                      style={{ left: `${left}%`, width: `${Math.min(100 - left, width)}%` }}
                    />
                  );
                })
              )}
            </div>

            {/* V1: Primary Sequence Base Bar (Wide Steel Blue) */}
            <div className="relative h-[10px] w-full px-[1px]">
              <div className="w-full h-full rounded-[1.5px] bg-[#3d76ad] border border-[#5f97cc]/70" />
            </div>

            {/* Universal multi-element tracks overview */}
            {universalTracks.length > 0 && (
              <div className="relative flex flex-col gap-[1.5px] w-full pt-[1px]">
                {universalTracks.slice(0, 6).map((tr) => (
                  <div
                    key={tr.id}
                    className={`relative h-[4px] w-full ${tr.hidden ? 'opacity-40' : ''}`}
                  >
                    {(tr.elements || []).map((el) => {
                      const left = (el.startSec / safeDur) * 100;
                      const width = Math.max(0.8, (el.durationSec / safeDur) * 100);
                      const color = TIMELINE_ELEMENT_KIND_META[el.kind]?.overviewColor || '#4f8fd0';
                      return (
                        <div
                          key={el.id}
                          title={`${tr.name} · ${el.label}`}
                          className="absolute top-0 h-full rounded-[1px]"
                          style={{
                            left: `${left}%`,
                            width: `${Math.min(100 - left, width)}%`,
                            backgroundColor: color,
                          }}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            )}

            {/* User Markers */}
            {markers.map((m) => (
              <button
                key={m.id}
                type="button"
                title={`${m.label} (${m.timeSec.toFixed(1)}s) — clic droit pour supprimer`}
                onClick={(e) => {
                  e.stopPropagation();
                  onSeek(m.timeSec);
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onRemoveMarker?.(m.id);
                }}
                className="absolute top-0 z-10 -translate-x-1/2 cursor-pointer"
                style={{ left: `${(m.timeSec / safeDur) * 100}%`, color: m.color }}
              >
                <Flag className="w-2.5 h-2.5 fill-current" />
              </button>
            ))}

            {/* Red Playhead */}
            <div
              className="pointer-events-none absolute top-0 bottom-0 w-[1.5px] bg-[#e04f3e] z-20 dv-gpu"
              style={{ left: `${playheadPct}%` }}
            >
              <div className="w-2.5 h-2 -ml-[4.25px] bg-[#e04f3e] [clip-path:polygon(0_0,100%_0,50%_100%)]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
