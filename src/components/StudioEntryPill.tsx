import React, { useEffect, useRef, useState } from 'react';
import { Film } from 'lucide-react';

interface StudioEntryPillProps {
  onOpenStudio: () => void;
  className?: string;
  compact?: boolean;
  testId?: string;
}

/**
 * Small, discreet Studio entry button tucked away from the center.
 * Plays a smooth disappearing animation before opening the Studio Videos Hub.
 */
export const StudioEntryPill: React.FC<StudioEntryPillProps> = ({
  onOpenStudio,
  className = '',
  compact = false,
  testId = 'studio-discreet-entry-btn',
}) => {
  const [vanishing, setVanishing] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const reset = () => setVanishing(false);
    window.addEventListener('sanctuaire-studio-hub-closed', reset);
    return () => {
      window.removeEventListener('sanctuaire-studio-hub-closed', reset);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleClick = () => {
    if (vanishing) return;
    setVanishing(true);
    timerRef.current = window.setTimeout(() => {
      onOpenStudio();
      // Safety reset in case the parent closes without dispatching event
      window.setTimeout(() => setVanishing(false), 600);
    }, 320);
  };

  return (
    <button
      type="button"
      data-testid={testId}
      aria-label="Ouvrir mes vidéos et le Studio"
      title="Mes vidéos · Studio"
      onClick={handleClick}
      className={`group inline-flex items-center gap-1.5 rounded-full bg-emerald-800/95 hover:bg-emerald-700 text-white border border-emerald-400/40 shadow-lg shadow-emerald-950/25 backdrop-blur-md cursor-pointer select-none transition-all ease-out ${
        compact ? 'h-9 px-3 text-[11px]' : 'h-9 px-3.5 text-xs'
      } font-bold ${
        vanishing
          ? 'opacity-0 scale-50 -translate-y-3 blur-[4px] pointer-events-none duration-300'
          : 'opacity-95 hover:opacity-100 scale-100 translate-y-0 blur-0 hover:-translate-y-0.5 active:scale-95 duration-200'
      } ${className}`}
    >
      <Film className="w-3.5 h-3.5 text-amber-300 transition-transform group-hover:rotate-[-6deg]" />
      <span>Studio</span>
    </button>
  );
};
