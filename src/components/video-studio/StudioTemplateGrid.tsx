import React from 'react';
import { Check } from 'lucide-react';
import {
  VIDEO_TEMPLATE_PRESETS,
  VideoTemplateId,
} from '../../utils/mobileVideoStudioUtils';

interface StudioTemplateGridProps {
  selectedTemplate: VideoTemplateId;
  onSelect: (id: VideoTemplateId) => void;
  isLandscape?: boolean;
}

const QuranTemplateScene: React.FC<{
  id: VideoTemplateId;
}> = ({ id }) => {
  switch (id) {
    case 'teleprompter':
      return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-0.5 px-2 text-center">
          <div className="font-arabic text-[7.5px] text-white/35 leading-none" dir="rtl">
            ٱلْحَمْدُ لِلَّهِ
          </div>
          <div className="font-arabic text-[11.5px] font-bold text-white leading-tight drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]" dir="rtl">
            بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ
          </div>
          <div className="text-[7.5px] font-medium text-[#93C5FD] leading-tight truncate max-w-full">
            Au nom d’Allah, le Miséricordieux
          </div>
          <div className="font-arabic text-[7.5px] text-white/30 leading-none" dir="rtl">
            رَبِّ ٱلْعَـٰلَمِينَ
          </div>
        </div>
      );

    case 'stream':
      return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-0.5 px-2 text-center">
          <div
            className="text-[10.5px] text-[#FEF3C7] leading-tight"
            dir="rtl"
            style={{ fontFamily: "'Scheherazade New', serif" }}
          >
            ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ
          </div>
          <div className="text-[8px] text-[#F59E0B] leading-none">❖</div>
          <div
            className="text-[10.5px] text-white leading-tight"
            dir="rtl"
            style={{ fontFamily: "'Scheherazade New', serif" }}
          >
            ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
          </div>
        </div>
      );

    case 'arabic_pure_khatt':
      return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-1 px-2.5 text-center">
          <div className="w-12 h-px bg-gradient-to-r from-transparent via-[#FBBF24]/75 to-transparent" />
          <div
            className="font-arabic text-[13.5px] font-bold text-[#FEF3C7] leading-snug drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
            dir="rtl"
          >
            بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ
          </div>
          <div className="w-12 h-px bg-gradient-to-r from-transparent via-[#FBBF24]/75 to-transparent" />
        </div>
      );

    case 'french_pure_poetry':
      return (
        <div className="w-full h-full flex flex-col items-center justify-center px-2.5 text-center">
          <div
            className="text-[9.5px] italic text-white/95 leading-snug drop-shadow"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            « Au nom d’Allah, le Tout Miséricordieux »
          </div>
          <div className="w-6 h-px bg-[#FBBF24]/70 mt-1" />
        </div>
      );

    case 'cinema_subtitles':
      return (
        <div className="w-full h-full flex flex-col items-center justify-between pt-2.5 pb-5 px-2 text-center">
          <div className="font-arabic text-[11px] font-bold text-white/95 leading-tight drop-shadow" dir="rtl">
            بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
          </div>
          <div className="text-[7.5px] font-semibold text-[#FDE047] leading-tight drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
            Au nom d’Allah, le Très Miséricordieux
          </div>
        </div>
      );

    case 'mushaf_split':
      return (
        <div className="w-full h-full grid grid-cols-[1fr_1px_1fr] items-center gap-1.5 px-2 pb-3">
          <div className="text-[7px] text-white/85 leading-tight text-left pr-0.5">
            Au nom d’Allah, le Tout Miséricordieux
          </div>
          <div className="h-9 w-px bg-[#FBBF24]/65" />
          <div className="font-arabic text-[9.5px] font-bold text-[#FEF3C7] leading-tight text-right pl-0.5" dir="rtl">
            بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ
          </div>
        </div>
      );

    case 'meditation_minimal':
      return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-1 px-2 pb-2 text-center">
          <div className="text-[9px] text-[#FBBF24]/85 leading-none">☾</div>
          <div className="font-arabic text-[10.5px] text-white/95 leading-tight" dir="rtl">
            أَلَا بِذِكْرِ ٱللَّهِ
          </div>
          <div className="text-[7px] text-white/70 leading-none">
            C’est par le rappel d’Allah…
          </div>
        </div>
      );

    case 'karaoke_glow':
      return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-0.5 px-2 pb-2 text-center">
          <div className="font-arabic text-[11px] font-bold leading-tight" dir="rtl">
            <span className="text-[#FACC15] drop-shadow-[0_0_6px_rgba(250,204,21,0.75)]">
              بِسْمِ ٱللَّهِ{' '}
            </span>
            <span className="text-white/55">ٱلرَّحْمَـٰنِ</span>
          </div>
          <div className="text-[7.5px] leading-tight">
            <span className="text-[#60A5FA] font-bold">Au nom </span>
            <span className="text-white/65">d’Allah…</span>
          </div>
        </div>
      );

    case 'editorial_magazine':
      return (
        <div className="w-full h-full flex flex-col justify-center gap-0.5 px-2.5 pb-2.5">
          <div className="font-arabic text-[10.5px] font-bold text-white text-right leading-tight" dir="rtl">
            بِسْمِ ٱللَّهِ
          </div>
          <div className="w-7 h-[1.5px] bg-[#60A5FA]" />
          <div
            className="text-[7.5px] text-white/85 text-left leading-tight"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            Au nom d’Allah, le Très Miséricordieux
          </div>
        </div>
      );

    case 'night_lantern':
      return (
        <div
          className="w-full h-full flex flex-col items-center justify-center gap-0.5 px-2 pb-2 text-center"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(245, 158, 11, 0.34) 0%, transparent 65%)',
          }}
        >
          <div className="text-[7px] text-[#FCD34D]/80 tracking-widest leading-none">✦ · ✦</div>
          <div className="font-arabic text-[11px] font-bold text-[#FEF3C7] leading-tight" dir="rtl">
            ٱللَّهُ نُورُ ٱلسَّمَـٰوَٰتِ
          </div>
          <div className="text-[7px] text-white/85 leading-none">
            Allah est la Lumière des cieux
          </div>
        </div>
      );

    case 'dual_ribbon':
      return (
        <div className="w-full h-full flex flex-col justify-center gap-1 px-2.5 pb-2.5">
          <div className="flex items-center justify-end gap-1.5">
            <div className="font-arabic text-[9.5px] text-white/95 leading-none" dir="rtl">
              بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ
            </div>
            <span className="w-0.5 h-3 rounded-full bg-[#FBBF24] shrink-0" />
          </div>
          <div className="flex items-center justify-start gap-1.5">
            <span className="w-0.5 h-3 rounded-full bg-[#38BDF8] shrink-0" />
            <div className="text-[7.5px] text-[#BAE6FD] leading-none truncate">
              Au nom d’Allah, le Miséricordieux
            </div>
          </div>
        </div>
      );

    case 'verse_ticker':
      return (
        <div className="w-full h-full flex items-center justify-center px-3 pb-2.5">
          <div className="relative px-2 py-1 text-center">
            <span className="absolute top-0 left-0 w-2 h-2 border-t border-l border-[#FBBF24]/85" />
            <span className="absolute top-0 right-0 w-2 h-2 border-t border-r border-[#FBBF24]/85" />
            <span className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-[#FBBF24]/85" />
            <span className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-[#FBBF24]/85" />
            <div className="font-arabic text-[10px] font-bold text-white leading-tight" dir="rtl">
              قُلْ هُوَ ٱللَّهُ أَحَدٌ
            </div>
            <div className="text-[7px] text-white/80 leading-tight">
              Dis : Il est Allah, Unique
            </div>
          </div>
        </div>
      );

    case 'arabic_ruqaa_modern':
      return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-0.5 px-2 pb-2 text-center">
          <div
            className="text-[12.5px] text-[#FDE68A] leading-tight"
            dir="rtl"
            style={{ fontFamily: "'Aref Ruqaa', 'Amiri', serif" }}
          >
            بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ
          </div>
          <div className="text-[7px] font-medium text-white/85 leading-none">
            Au nom d’Allah
          </div>
        </div>
      );

    case 'kufi_editorial':
      return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-0.5 px-2 pb-2 text-center">
          <div
            className="text-[9.5px] font-bold text-white leading-tight"
            dir="rtl"
            style={{ fontFamily: "'Noto Kufi Arabic', sans-serif" }}
          >
            بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ
          </div>
          <div className="w-10 h-px bg-[#93C5FD]/60" />
          <div
            className="text-[6.5px] tracking-widest uppercase text-[#93C5FD] leading-none"
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            Al-Fātiḥah • 1
          </div>
        </div>
      );

    case 'phonetics_focus':
      return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-0.5 px-2 pb-2 text-center">
          <div className="font-arabic text-[8px] text-white/60 leading-none" dir="rtl">
            بِسْمِ ٱللَّهِ
          </div>
          <div
            className="text-[9px] italic font-bold text-[#93C5FD] leading-tight"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            Bismillāhi r-Raḥmāni
          </div>
          <div className="text-[6.5px] text-white/75 leading-none">
            Au nom d’Allah
          </div>
        </div>
      );

    case 'arabic_giant_whisper_fr':
      return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-0.5 px-1.5 pb-2 text-center">
          <div className="font-arabic text-[15px] font-bold text-white leading-none drop-shadow" dir="rtl">
            بِسْمِ ٱللَّهِ
          </div>
          <div className="text-[6.5px] text-white/60 leading-none">
            Au nom d’Allah
          </div>
        </div>
      );
  }
};

export const StudioTemplateGrid: React.FC<StudioTemplateGridProps> = ({
  selectedTemplate,
  onSelect,
  isLandscape = true,
}) => {
  return (
    <div className="grid grid-cols-4 gap-1.5" data-testid="studio-template-grid">
      {VIDEO_TEMPLATE_PRESETS.map((tpl) => {
        const active = selectedTemplate === tpl.id;
        return (
          <button
            key={tpl.id}
            type="button"
            data-testid={`studio-template-${tpl.id}`}
            title={tpl.subtitle}
            onClick={() => onSelect(tpl.id)}
            className={`group relative ${
              isLandscape ? 'aspect-[16/10]' : 'aspect-[4/3]'
            } rounded-[5px] overflow-hidden text-left cursor-pointer transition-all border-0 p-0 ${
              active
                ? 'ring-2 ring-[#df5343] opacity-100'
                : 'opacity-90 hover:opacity-100'
            }`}
            style={{
              background:
                'radial-gradient(circle at 25% 22%, rgba(37, 99, 235, 0.22) 0%, transparent 50%), radial-gradient(circle at 80% 30%, rgba(245, 158, 11, 0.22) 0%, transparent 45%), linear-gradient(160deg, #0B1320 0%, #162235 55%, #0A0F18 100%)',
            }}
          >
            {/* Actual In-Video Miniature Scene */}
            <div className="w-full h-full flex items-center justify-center overflow-hidden">
              <div className="w-full h-full scale-[0.72] origin-center">
                <QuranTemplateScene id={tpl.id} />
              </div>
            </div>

            {/* Bottom Title Scrim (No Box Frame) */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 px-1 py-0.5 flex items-center justify-between gap-0.5"
              style={{
                background:
                  'linear-gradient(to top, rgba(4, 8, 14, 0.92) 0%, rgba(4, 8, 14, 0.45) 70%, transparent 100%)',
              }}
            >
              <span className="text-[8px] font-medium text-white/95 truncate drop-shadow">
                {tpl.name}
              </span>
              {active && (
                <span className="w-3 h-3 rounded-full bg-[#df5343] text-white flex items-center justify-center shrink-0">
                  <Check className="w-2 h-2 stroke-[3]" />
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
};
