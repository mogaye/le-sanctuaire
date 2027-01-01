import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { Film, Mic, Sparkles, Headphones } from 'lucide-react';

interface FloatingStudioPodcastButtonsProps {
  hasLibrary: boolean;
  onOpenStudio: () => void;
  onOpenPodcast: () => void;
}

/**
 * Floating draggable circular buttons for Studio (Vidéo) and Podcast (Audio/Voix),
 * matching FloatingThemeButton and FloatingInteractiveWidgets in every visual and interactive property.
 */
export const FloatingStudioPodcastButtons: React.FC<FloatingStudioPodcastButtonsProps> = ({
  hasLibrary,
  onOpenStudio,
  onOpenPodcast,
}) => {
  const isDraggingStudioRef = useRef(false);
  const isDraggingPodcastRef = useRef(false);

  const studioPosClass = hasLibrary
    ? 'bottom-[242px] right-2.5 sm:bottom-[192px] sm:right-6'
    : 'bottom-[196px] right-2.5 sm:bottom-[136px] sm:right-6';

  const podcastPosClass = hasLibrary
    ? 'bottom-[288px] right-2.5 sm:bottom-[248px] sm:right-6'
    : 'bottom-[242px] right-2.5 sm:bottom-[192px] sm:right-6';

  return (
    <>
      {/* BOUTON FLOTTANT : STUDIO VIDÉO */}
      <motion.div
        drag
        dragMomentum={false}
        dragElastic={0.1}
        onDragStart={() => {
          isDraggingStudioRef.current = true;
        }}
        onDragEnd={() => {
          setTimeout(() => {
            isDraggingStudioRef.current = false;
          }, 200);
        }}
        whileDrag={{ scale: 1.05, cursor: 'grabbing', zIndex: 60 }}
        initial={{ opacity: 0, scale: 0.8, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.8, y: 10 }}
        transition={{ duration: 0.3, delay: 0.08 }}
        className={`fixed z-40 ${studioPosClass} cursor-grab select-none touch-none group`}
      >
        <div className="relative flex items-center">
          {/* Bulle info dépliante au survol (desktop) */}
          <div className="hidden sm:block absolute right-full mr-2.5 pointer-events-none opacity-0 group-hover:opacity-100 group-hover:pointer-events-auto translate-x-1.5 group-hover:translate-x-0 transition-all duration-300 ease-out whitespace-nowrap z-50">
            <div className="bg-[#0B1E13]/95 backdrop-blur-md text-white px-3 py-1.5 rounded-xl border border-teal-400/35 shadow-[0_6px_20px_rgba(0,0,0,0.35)] flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-ping" />
              <div>
                <p className="text-[11px] font-bold text-teal-200">Studio Vidéo</p>
                <p className="text-[9px] text-emerald-100/70">Créer des vidéos Coran, Quiz & Rappels</p>
              </div>
              <div className="text-[9px] bg-teal-400/20 text-teal-300 px-1 py-0.5 rounded font-mono">
                Glisser ↔
              </div>
            </div>
          </div>

          <motion.button
            id="btn-floating-studio"
            data-testid="floating-studio-btn"
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={(e) => {
              if (isDraggingStudioRef.current) {
                e.preventDefault();
                e.stopPropagation();
                return;
              }
              onOpenStudio();
            }}
            className="relative w-[36px] h-[36px] sm:w-[44px] sm:h-[44px] rounded-full p-[1.5px] bg-gradient-to-br from-teal-300 via-emerald-400 to-cyan-500 shadow-md sm:shadow-[0_4px_16px_rgba(45,212,191,0.45),0_0_0_1px_rgba(255,255,255,0.25)] hover:shadow-[0_6px_22px_rgba(45,212,191,0.62)] hover:scale-105 active:scale-95 transition-transform flex items-center justify-center cursor-pointer select-none opacity-95 hover:opacity-100"
            title="Studio Vidéo"
            aria-label="Ouvrir mes vidéos et le Studio"
          >
            <span className="hidden sm:block absolute inset-0 rounded-full bg-teal-300/35 animate-ping pointer-events-none opacity-25" />

            <div className="w-full h-full rounded-full bg-gradient-to-br from-[#0F3025] via-[#071D15] to-[#04100C] flex items-center justify-center border border-teal-300/40">
              <Film className="w-[15px] h-[15px] sm:w-[18px] sm:h-[18px] text-teal-200 stroke-[1.85] group-hover:scale-110 group-hover:text-white transition-transform" />
            </div>

            <span className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 w-[14px] h-[14px] sm:w-[16px] sm:h-[16px] rounded-full bg-gradient-to-r from-teal-300 to-cyan-200 text-[#05231C] font-black flex items-center justify-center shadow-xs border border-white">
              <Sparkles className="w-[7px] h-[7px] sm:w-[8px] sm:h-[8px]" />
            </span>
          </motion.button>
        </div>
      </motion.div>

      {/* BOUTON FLOTTANT : PODCAST (Studio Audio & Voix) */}
      <motion.div
        drag
        dragMomentum={false}
        dragElastic={0.1}
        onDragStart={() => {
          isDraggingPodcastRef.current = true;
        }}
        onDragEnd={() => {
          setTimeout(() => {
            isDraggingPodcastRef.current = false;
          }, 200);
        }}
        whileDrag={{ scale: 1.05, cursor: 'grabbing', zIndex: 60 }}
        initial={{ opacity: 0, scale: 0.8, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.8, y: 10 }}
        transition={{ duration: 0.3, delay: 0.12 }}
        className={`fixed z-40 ${podcastPosClass} cursor-grab select-none touch-none group`}
      >
        <div className="relative flex items-center">
          {/* Bulle info dépliante au survol (desktop) */}
          <div className="hidden sm:block absolute right-full mr-2.5 pointer-events-none opacity-0 group-hover:opacity-100 group-hover:pointer-events-auto translate-x-1.5 group-hover:translate-x-0 transition-all duration-300 ease-out whitespace-nowrap z-50">
            <div className="bg-[#0B1E13]/95 backdrop-blur-md text-white px-3 py-1.5 rounded-xl border border-violet-400/35 shadow-[0_6px_20px_rgba(0,0,0,0.35)] flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-ping" />
              <div>
                <p className="text-[11px] font-bold text-violet-200">Podcast</p>
                <p className="text-[9px] text-emerald-100/70">Studio voix · 247 effets & sons de fond</p>
              </div>
              <div className="text-[9px] bg-violet-400/20 text-violet-300 px-1 py-0.5 rounded font-mono">
                Glisser ↔
              </div>
            </div>
          </div>

          <motion.button
            id="btn-floating-podcast"
            data-testid="floating-podcast-btn"
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={(e) => {
              if (isDraggingPodcastRef.current) {
                e.preventDefault();
                e.stopPropagation();
                return;
              }
              onOpenPodcast();
            }}
            className="relative w-[36px] h-[36px] sm:w-[44px] sm:h-[44px] rounded-full p-[1.5px] bg-gradient-to-br from-violet-300 via-indigo-400 to-fuchsia-500 shadow-md sm:shadow-[0_4px_16px_rgba(167,139,250,0.48),0_0_0_1px_rgba(255,255,255,0.25)] hover:shadow-[0_6px_22px_rgba(167,139,250,0.68)] hover:scale-105 active:scale-95 transition-transform flex items-center justify-center cursor-pointer select-none opacity-95 hover:opacity-100"
            title="Podcast — Studio Audio & Voix"
            aria-label="Ouvrir le studio Podcast"
          >
            <span className="hidden sm:block absolute inset-0 rounded-full bg-violet-300/35 animate-ping pointer-events-none opacity-25" />

            <div className="w-full h-full rounded-full bg-gradient-to-br from-[#1C1635] via-[#0F1327] to-[#070B18] flex items-center justify-center border border-violet-300/40">
              <Mic className="w-[15px] h-[15px] sm:w-[18px] sm:h-[18px] text-violet-200 stroke-[1.85] group-hover:scale-110 group-hover:text-white transition-transform" />
            </div>

            <span className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 w-[14px] h-[14px] sm:w-[16px] sm:h-[16px] rounded-full bg-gradient-to-r from-violet-300 to-fuchsia-200 text-[#1D0D36] font-black flex items-center justify-center shadow-xs border border-white">
              <Headphones className="w-[7px] h-[7px] sm:w-[8px] sm:h-[8px]" />
            </span>
          </motion.button>
        </div>
      </motion.div>
    </>
  );
};
