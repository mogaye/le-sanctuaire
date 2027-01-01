import React from 'react';
import { Play, Pause, Volume2, ChevronDown, Maximize2, Download } from 'lucide-react';
import { CompleteSurahItem } from '../data/quranSurahs';
import {
  buildQuranDownloadFilename,
  getQuranDownloadUrl,
  supportsFullSurahDownload,
} from '../utils/quranAudioUtils';

interface SurahHeaderBannerProps {
  surah: CompleteSurahItem;
  isPlayingAudio: boolean;
  onToggleAudio: () => void;
  reciterName: string;
  reciterId?: string;
  isDark?: boolean;
  onOpenSurahSelector?: () => void;
  onOpenCinematic?: () => void;
}

export const SurahHeaderBanner: React.FC<SurahHeaderBannerProps> = ({
  surah,
  isPlayingAudio,
  onToggleAudio,
  reciterName,
  reciterId,
  isDark = false,
  onOpenSurahSelector,
  onOpenCinematic,
}) => {
  return (
    <div
      className={`relative shrink-0 w-full min-h-[120px] overflow-hidden rounded-2xl md:rounded-3xl border p-5 sm:p-7 md:p-8 mb-8 shadow-xs select-none transition-colors ${
        isDark
          ? 'bg-gradient-to-br from-[#193226] via-[#152A20] to-[#12241B] border-emerald-500/25 shadow-emerald-950/40'
          : 'border-neutral-200/90 bg-gradient-to-br from-[#FAFCFA] via-white to-[#F2F7F4]'
      }`}
    >
      {/* Background Decorative Arabic Watermark */}
      <div
        className={`absolute -right-6 -top-6 select-none pointer-events-none text-7xl sm:text-8xl md:text-9xl font-arabic font-bold leading-none ${
          isDark ? 'text-emerald-400/10' : 'text-neutral-200/60 opacity-30'
        }`}
      >
        {surah.arabicName}
      </div>

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6">
        {/* Left Side: Number, Badges & Titles */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span
              className={`w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center shadow-xs shrink-0 ${
                isDark
                  ? 'bg-emerald-950 border border-emerald-500/30 text-amber-200'
                  : 'bg-neutral-950 text-white'
              }`}
            >
              {surah.number}
            </span>
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full tracking-wide uppercase border ${
                isDark
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/30'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200/80'
              }`}
            >
              {surah.revelationType}
            </span>
            <span className={`text-xs font-medium ${isDark ? 'text-emerald-300/70' : 'text-neutral-500'}`}>
              Juz {surah.juz} • {surah.numberOfAyahs} versets
            </span>
            {onOpenCinematic && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenCinematic();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black transition cursor-pointer shadow-xs bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-neutral-950 active:scale-95 shrink-0"
                title="Lire en mode lecture plein écran immersif"
              >
                <Maximize2 className="w-3.5 h-3.5 stroke-[2.3]" />
                <span className="hidden md:inline">Lecture plein écran</span>
                <span className="md:hidden">Plein écran</span>
              </button>
            )}
            {onOpenSurahSelector && (
              <button
                type="button"
                onClick={onOpenSurahSelector}
                className={`lg:hidden inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer shadow-2xs ${
                  isDark
                    ? 'bg-[#14281E] text-amber-200 border-emerald-500/40 hover:bg-emerald-950'
                    : 'bg-white text-teal-900 border-teal-300 hover:bg-teal-50'
                }`}
              >
                <span>Changer de sourate</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div>
            <h1
              onClick={onOpenSurahSelector}
              className={`text-2xl sm:text-3xl font-extrabold tracking-tight flex items-baseline gap-3 flex-wrap ${
                onOpenSurahSelector ? 'cursor-pointer lg:cursor-default' : ''
              } ${isDark ? 'text-white' : 'text-neutral-900'}`}
            >
              <span>{surah.name}</span>
              <span
                className={`text-base sm:text-lg font-normal font-sans ${
                  isDark ? 'text-emerald-200/70' : 'text-neutral-500'
                }`}
              >
                ({surah.frenchTranslation})
              </span>
            </h1>
          </div>
        </div>

        {/* Right Side: Arabic Calligraphy Badge & Audio Recitation Button */}
        <div
          className={`flex items-center justify-between md:justify-end gap-4 sm:gap-6 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 ${
            isDark ? 'border-emerald-500/20' : 'border-neutral-100'
          }`}
        >
          <div className="text-left md:text-right">
            <div
              className={`text-2xl sm:text-3xl md:text-4xl font-arabic font-bold tracking-wide leading-tight ${
                isDark ? 'text-amber-200' : 'text-neutral-900'
              }`}
              dir="rtl"
            >
              سُورَةُ {surah.arabicName}
            </div>
            <div
              className={`text-xs mt-1 flex items-center gap-1.5 md:justify-end ${
                isDark ? 'text-emerald-300/80' : 'text-neutral-500'
              }`}
            >
              <Volume2 className={`w-3.5 h-3.5 shrink-0 ${isDark ? 'text-emerald-400' : 'text-neutral-400'}`} />
              <span className="truncate max-w-[14rem]">{reciterName}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {reciterId && supportsFullSurahDownload(reciterId) && (
              <a
                href={getQuranDownloadUrl(surah.number, reciterId)}
                download={buildQuranDownloadFilename(surah.number, reciterId)}
                className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center transition-all border shadow-xs cursor-pointer ${
                  isDark
                    ? 'bg-[#14281E] border-emerald-500/35 text-emerald-300 hover:bg-emerald-900/70 hover:text-white hover:scale-105'
                    : 'bg-white border-neutral-200 text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950 hover:scale-105'
                }`}
                title={`Télécharger la sourate ${surah.name} (MP3)`}
                aria-label={`Télécharger la sourate ${surah.name} (MP3)`}
              >
                <Download className="w-4 h-4" />
              </a>
            )}
            <button
              type="button"
              onClick={onToggleAudio}
              className={`w-12 h-12 rounded-full shrink-0 flex items-center justify-center transition-all shadow-md cursor-pointer ${
                isPlayingAudio
                  ? isDark
                    ? 'bg-emerald-600 text-white hover:bg-emerald-500 ring-4 ring-emerald-500/30 scale-105'
                    : 'bg-emerald-600 text-white hover:bg-emerald-700 ring-4 ring-emerald-100 scale-105'
                  : isDark
                  ? 'bg-emerald-800 text-white hover:bg-emerald-700 border border-emerald-500/30 hover:scale-105'
                  : 'bg-neutral-950 text-white hover:bg-neutral-800 hover:scale-105'
              }`}
              title={isPlayingAudio ? 'Mettre en pause' : 'Écouter la récitation'}
            >
              {isPlayingAudio ? (
                <Pause className="w-5 h-5 fill-current" />
              ) : (
                <Play className="w-5 h-5 fill-current ml-0.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
