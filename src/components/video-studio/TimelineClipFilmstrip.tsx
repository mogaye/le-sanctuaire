import React, { useEffect, useMemo, useRef, useState } from 'react';
import { generateAmbientTrackWaveformPeaks } from '../../utils/studioAmbientAudio';
import type { TimelineTrackElement } from '../../utils/studioTimelineTracks';

const videoStripCache = new Map<string, string[]>();
const videoStripInFlight = new Map<string, Promise<string[]>>();

function computeExtractFrameCount(durationSec: number): number {
  return Math.max(4, Math.min(16, Math.round(Math.max(1, durationSec) / 2)));
}

function resamplePeaks(source: number[], targetCount: number): number[] {
  const count = Math.max(4, Math.min(220, Math.round(targetCount)));
  if (source.length === 0) return [];
  if (source.length === count) return source;
  return Array.from({ length: count }, (_, i) => {
    const pos = ((i + 0.5) / count) * source.length - 0.5;
    const idx = Math.max(0, Math.min(source.length - 1, Math.round(pos)));
    return source[idx];
  });
}

async function extractVideoFilmstripFrames(
  url: string,
  trimStartSec: number,
  durationSec: number,
  frameCount: number
): Promise<string[]> {
  const key = `${url}|${trimStartSec.toFixed(1)}|${durationSec.toFixed(1)}|${frameCount}`;
  const cached = videoStripCache.get(key);
  if (cached) return cached;
  const inflight = videoStripInFlight.get(key);
  if (inflight) return inflight;

  const task = new Promise<string[]>((resolve) => {
    if (typeof document === 'undefined' || !url) {
      resolve([]);
      return;
    }

    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    if (!url.startsWith('blob:') && !url.startsWith('data:') && !url.startsWith('/')) {
      video.crossOrigin = 'anonymous';
    }

    const canvas = document.createElement('canvas');
    canvas.width = 96;
    canvas.height = 54;
    const ctx = canvas.getContext('2d');
    const frames: string[] = [];
    let settled = false;

    const finish = (result: string[]) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(safetyTimer);
      video.removeAttribute('src');
      try {
        video.load();
      } catch {
        // Ignore cleanup errors
      }
      if (result.length > 0) {
        videoStripCache.set(key, result);
      }
      videoStripInFlight.delete(key);
      resolve(result);
    };

    const safetyTimer = window.setTimeout(() => finish(frames), 8000);

    video.onerror = () => finish([]);
    video.onloadedmetadata = async () => {
      const natDur =
        Number.isFinite(video.duration) && video.duration > 0.1
          ? video.duration
          : Math.max(1, trimStartSec + durationSec);
      const start = Math.max(0, Math.min(natDur - 0.05, trimStartSec));
      const span = Math.max(0.1, Math.min(natDur - start, durationSec));

      for (let i = 0; i < frameCount; i++) {
        if (settled) break;
        const ratio = frameCount === 1 ? 0 : i / frameCount;
        const targetTime = Math.max(0, Math.min(natDur - 0.02, start + ratio * span));
        await new Promise<void>((resSeek) => {
          let done = false;
          const onSeeked = () => {
            if (done) return;
            done = true;
            window.clearTimeout(seekTimer);
            video.removeEventListener('seeked', onSeeked);
            resSeek();
          };
          const seekTimer = window.setTimeout(onSeeked, 900);
          video.addEventListener('seeked', onSeeked, { once: true });
          try {
            video.currentTime = targetTime;
          } catch {
            onSeeked();
          }
        });

        if (ctx) {
          try {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            frames.push(canvas.toDataURL('image/jpeg', 0.62));
          } catch {
            finish([]);
            return;
          }
        }
      }
      finish(frames);
    };

    video.src = url;
  });

  videoStripInFlight.set(key, task);
  return task;
}

export interface TimelineMediaFilmstripStripProps {
  url?: string | null;
  thumbUrl?: string | null;
  kind: 'video' | 'image' | 'solid';
  trimStartSec?: number;
  durationSec: number;
  slideshowUrls?: string[];
  fallbackColor?: string;
}

/**
 * Renders any video, image, slideshow, or solid scene clip as a seamless joined
 * filmstrip of sequential frames glued side-by-side (like DaVinci Resolve / CapCut).
 */
export const TimelineMediaFilmstripStrip: React.FC<TimelineMediaFilmstripStripProps> = ({
  url,
  thumbUrl,
  kind,
  trimStartSec = 0,
  durationSec,
  slideshowUrls,
  fallbackColor,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    setContainerWidth(el.clientWidth);
    const observer = new ResizeObserver((entries) => {
      const next = entries[0]?.contentRect?.width ?? 0;
      if (next > 0) setContainerWidth(next);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const extractCount = useMemo(() => computeExtractFrameCount(durationSec), [durationSec]);
  const visibleTileCount = useMemo(() => {
    if (containerWidth > 0) {
      return Math.max(1, Math.min(28, Math.round(containerWidth / 52)));
    }
    return Math.max(2, Math.min(12, extractCount));
  }, [containerWidth, extractCount]);

  const effectiveUrl = url || '';
  const cacheKey = `${effectiveUrl}|${trimStartSec.toFixed(1)}|${durationSec.toFixed(1)}|${extractCount}`;
  const [frames, setFrames] = useState<string[]>(() =>
    kind === 'video' && effectiveUrl ? videoStripCache.get(cacheKey) || [] : []
  );

  useEffect(() => {
    if (kind !== 'video' || !effectiveUrl) {
      setFrames([]);
      return;
    }
    const cached = videoStripCache.get(cacheKey);
    if (cached && cached.length > 0) {
      setFrames(cached);
      return;
    }
    let cancelled = false;
    extractVideoFilmstripFrames(effectiveUrl, trimStartSec, durationSec, extractCount).then(
      (extracted) => {
        if (!cancelled && extracted.length > 0) {
          setFrames(extracted);
        }
      }
    );
    return () => {
      cancelled = true;
    };
  }, [cacheKey, durationSec, effectiveUrl, extractCount, kind, trimStartSec]);

  const displaySources = useMemo(() => {
    if (slideshowUrls && slideshowUrls.length > 0) {
      return Array.from(
        { length: visibleTileCount },
        (_, i) => slideshowUrls[i % slideshowUrls.length]
      );
    }
    if (kind === 'video' && frames.length > 0) {
      return Array.from({ length: visibleTileCount }, (_, i) => {
        const idx =
          visibleTileCount === 1
            ? 0
            : Math.min(
                frames.length - 1,
                Math.floor((i / visibleTileCount) * frames.length)
              );
        return frames[idx];
      });
    }
    const fallbackSrc = thumbUrl || effectiveUrl;
    if (fallbackSrc && kind !== 'solid') {
      return Array.from({ length: visibleTileCount }, () => fallbackSrc);
    }
    return [];
  }, [effectiveUrl, frames, kind, slideshowUrls, thumbUrl, visibleTileCount]);

  if (displaySources.length === 0) {
    return (
      <div
        ref={containerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex h-full w-full overflow-hidden"
      >
        {Array.from({ length: visibleTileCount }, (_, idx) => (
          <span
            key={idx}
            className="h-full min-w-0 flex-1 border-r border-white/10 last:border-r-0"
            style={{
              background: fallbackColor
                ? `linear-gradient(180deg, ${fallbackColor} 0%, rgba(15,23,42,0.88) 100%)`
                : 'linear-gradient(180deg, #25364a 0%, #1a2635 100%)',
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex h-full w-full overflow-hidden bg-[#141518]"
    >
      {displaySources.map((src, idx) => (
        <img
          key={idx}
          src={src}
          alt=""
          loading="lazy"
          draggable={false}
          className="h-full min-w-0 flex-1 object-cover border-r border-black/35 last:border-r-0"
        />
      ))}
    </div>
  );
};

interface TimelineVisualFilmstripProps {
  element: TimelineTrackElement;
}

/**
 * Renders universal video and image timeline clips as glued sequential frames.
 */
export const TimelineVisualFilmstrip: React.FC<TimelineVisualFilmstripProps> = ({
  element,
}) => (
  <TimelineMediaFilmstripStrip
    url={element.url}
    thumbUrl={element.thumbUrl}
    kind={element.kind === 'video' ? 'video' : 'image'}
    trimStartSec={element.trimStartSec || 0}
    durationSec={element.durationSec}
  />
);

interface TimelineAudioWaveformStripProps {
  element: TimelineTrackElement;
  playheadPct?: number;
  displayDur?: number;
  baseBarCount?: number;
  baseDurationSec?: number;
}

/**
 * Renders audio clips (music, voice, sfx) with the exact same emerald-green waveform
 * bars, spacing, height, and playhead progress coloring as the main A1 Audio principal track.
 */
export const TimelineAudioWaveformStrip: React.FC<TimelineAudioWaveformStripProps> = ({
  element,
  playheadPct,
  displayDur,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    setContainerWidth(el.clientWidth);
    const observer = new ResizeObserver((entries) => {
      const next = entries[0]?.contentRect?.width ?? 0;
      if (next > 0) setContainerWidth(next);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const peaks = useMemo(() => {
    const targetCount =
      containerWidth > 0
        ? Math.max(8, Math.min(260, Math.floor(containerWidth / 3.2)))
        : Math.max(24, Math.min(140, Math.round(element.durationSec * 2.5)));

    if (element.peaks && element.peaks.length >= 8) {
      return resamplePeaks(element.peaks, targetCount);
    }
    if (element.presetId) {
      return resamplePeaks(
        generateAmbientTrackWaveformPeaks(element.presetId, Math.max(24, targetCount)),
        targetCount
      );
    }
    return Array.from({ length: targetCount }, (_, idx) => {
      const seed = (element.id.charCodeAt(idx % element.id.length) || 37) * 0.13;
      const amp =
        0.22 +
        0.62 *
          Math.abs(Math.sin(idx * 0.41 + seed)) *
          (0.55 + 0.45 * Math.abs(Math.cos(idx * 0.19)));
      return Math.min(1, Math.max(0.14, amp));
    });
  }, [containerWidth, element.durationSec, element.id, element.peaks, element.presetId]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center px-0.5 gap-[1.5px] bg-[#131917]"
    >
      {peaks.map((amp, i) => {
        const barPct =
          displayDur && displayDur > 0
            ? ((element.startSec + ((i + 0.5) / peaks.length) * element.durationSec) /
                displayDur) *
              100
            : 101;
        const passed = typeof playheadPct === 'number' && barPct <= playheadPct;
        return (
          <span
            key={i}
            className={`flex-1 max-w-[2.5px] rounded-[1px] transition-colors ${
              passed ? 'bg-[#4fd16e]' : 'bg-[#3b8f50]/80'
            }`}
            style={{
              height: `${Math.max(14, Math.min(92, Math.round(amp * 92)))}%`,
            }}
          />
        );
      })}
    </div>
  );
};
