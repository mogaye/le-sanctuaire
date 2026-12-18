import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface StudioDaVinciAudioMeterProps {
  isPlaying: boolean;
  muted: boolean;
  volumePct: number;
  onToggleMute: () => void;
  onChangeVolumePct: (pct: number) => void;
  audioPeaks?: number[];
  currentTimeSec?: number;
  totalDurationSec?: number;
}

const DB_MARKS = [0, -5, -10, -15, -20, -30, -40, -50];

/**
 * Right-edge stereo dB VU meter inspired by the DaVinci Resolve Cut page.
 * Renders cleanly with GPU transforms and only animates during active playback.
 */
export const StudioDaVinciAudioMeter: React.FC<StudioDaVinciAudioMeterProps> = ({
  isPlaying,
  muted,
  volumePct,
  onToggleMute,
  onChangeVolumePct,
  audioPeaks,
  currentTimeSec = 0,
  totalDurationSec = 1,
}) => {
  const [levels, setLevels] = useState<[number, number]>([0, 0]);
  const [showSlider, setShowSlider] = useState(false);

  useEffect(() => {
    if (!isPlaying || muted || volumePct <= 0) {
      setLevels([0, 0]);
      return;
    }

    let rafId = 0;
    let lastTs = 0;
    const gain = Math.max(0, Math.min(1, volumePct / 100));

    const tick = (ts: number) => {
      if (ts - lastTs >= 65) {
        lastTs = ts;
        let base = 0.55;
        if (audioPeaks && audioPeaks.length > 0 && totalDurationSec > 0) {
          const idx = Math.min(
            audioPeaks.length - 1,
            Math.max(0, Math.floor((currentTimeSec / totalDurationSec) * audioPeaks.length))
          );
          base = Math.max(0.18, Math.min(1, (audioPeaks[idx] || 0.4) * 1.15));
        }
        const waveL = Math.sin(ts * 0.017) * 0.14 + Math.cos(ts * 0.041) * 0.08;
        const waveR = Math.sin(ts * 0.019 + 0.9) * 0.14 + Math.cos(ts * 0.037 + 0.4) * 0.08;
        const l = Math.max(0.05, Math.min(0.96, (base + waveL) * gain));
        const r = Math.max(0.05, Math.min(0.96, (base + waveR) * gain));
        setLevels([l, r]);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, muted, volumePct, audioPeaks, currentTimeSec, totalDurationSec]);

  const renderChannelBar = (level: number, key: string) => {
    const pct = Math.round(level * 100);
    return (
      <div
        key={key}
        className="relative w-[5px] h-full rounded-[1px] bg-[#141518] overflow-hidden"
      >
        <div
          className="absolute inset-x-0 bottom-0 transition-[height] duration-75 ease-out dv-gpu"
          style={{
            height: `${pct}%`,
            background:
              'linear-gradient(to top, #16a34a 0%, #22c55e 64%, #eab308 64%, #eab308 82%, #dc2626 82%, #ef4444 100%)',
          }}
        />
      </div>
    );
  };

  return (
    <aside
      data-testid="dv-audio-meter"
      aria-label="Vumètre audio stéréo"
      className="hidden lg:flex flex-col items-center w-[36px] shrink-0 bg-[#212227] border-l border-[#141518] py-2.5 select-none relative"
    >
      {/* Mute button */}
      <button
        type="button"
        onClick={onToggleMute}
        onContextMenu={(e) => {
          e.preventDefault();
          setShowSlider((v) => !v);
        }}
        title={muted ? 'Réactiver le son' : 'Couper le son'}
        aria-label={muted ? 'Réactiver le son' : 'Couper le son'}
        className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer transition-colors mb-2 ${
          muted
            ? 'text-[#df5343]'
            : 'text-[#aeb4c0] hover:text-white'
        }`}
      >
        {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
      </button>

      {/* Vertical stereo bars + dB ticks */}
      <button
        type="button"
        onClick={() => setShowSlider((v) => !v)}
        title={`Volume: ${muted ? 0 : volumePct}% (cliquer pour régler)`}
        className="flex-1 min-h-0 w-full flex items-stretch justify-center gap-1 px-1.5 pb-1 cursor-pointer bg-transparent"
      >
        <div className="flex flex-col justify-between items-end pr-0.5 text-[8px] font-mono text-[#6b7280] leading-none">
          {DB_MARKS.map((db) => (
            <span key={db}>{db}</span>
          ))}
        </div>
        <div className="flex items-stretch gap-[2px] h-full py-0.5">
          {renderChannelBar(levels[0], 'L')}
          {renderChannelBar(levels[1], 'R')}
        </div>
      </button>

      {/* Mini volume readout */}
      <button
        type="button"
        onClick={() => setShowSlider((v) => !v)}
        className="mt-1 text-[9px] font-mono text-[#9ca3af] hover:text-white cursor-pointer tabular-nums"
        title="Ajuster le volume principal"
      >
        {muted ? 'MUTE' : `${volumePct}%`}
      </button>

      {showSlider && (
        <div className="absolute right-[44px] top-10 z-50 w-44 p-3 rounded-lg bg-[#1d1f24] border border-[#343841] shadow-2xl space-y-2">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#e5e7eb]">
            <span>Sortie Master</span>
            <span className="font-mono text-[#93c5fd]">{muted ? '0%' : `${volumePct}%`}</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={muted ? 0 : volumePct}
            onChange={(e) => onChangeVolumePct(Number(e.target.value))}
            className="w-full studio-range-mint"
          />
          <div className="flex items-center justify-between text-[10px] text-[#9ca3af]">
            <button
              type="button"
              onClick={onToggleMute}
              className="hover:text-white cursor-pointer"
            >
              {muted ? 'Activer' : 'Muet'}
            </button>
            <button
              type="button"
              onClick={() => onChangeVolumePct(100)}
              className="hover:text-white cursor-pointer"
            >
              0 dB
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};
