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

const TemplateWireframe: React.FC<{
  id: VideoTemplateId;
  active: boolean;
  isLandscape?: boolean;
}> = ({ id, active, isLandscape }) => {
  const accent = active ? '#136F4E' : '#5E6460';
  const muted = active ? 'rgba(19, 111, 78, 0.28)' : 'rgba(94, 100, 96, 0.24)';
  const line = active ? '#1F2421' : '#737975';
  const soft = active ? 'rgba(19, 111, 78, 0.14)' : 'rgba(94, 100, 96, 0.13)';

  return (
    <div
      className={`relative rounded-xl overflow-hidden transition-all ${
        isLandscape ? 'w-16 h-10' : 'w-12 h-14'
      } shrink-0 flex items-center justify-center ${
        active
          ? 'bg-[#EAE8E2] shadow-[inset_0_1px_3px_rgba(19,37,29,0.14)] ring-1 ring-emerald-700/20'
          : 'bg-[#DCDAD2] shadow-[inset_0_1.5px_3px_rgba(24,28,26,0.13)]'
      }`}
    >
      <svg viewBox="0 0 64 44" className="w-full h-full" aria-hidden="true">
        {id === 'teleprompter' && (
          <>
            <rect x="16" y="6" width="32" height="3" rx="1.5" fill={muted} />
            <circle cx="8" cy="20" r="2" fill={accent} />
            <rect x="13" y="17.5" width="41" height="5" rx="2" fill={accent} />
            <rect x="18" y="25" width="28" height="2.8" rx="1.4" fill={line} />
            <rect x="18" y="34" width="28" height="3" rx="1.5" fill={muted} />
          </>
        )}
        {id === 'stream' && (
          <>
            <rect x="12" y="6" width="40" height="4" rx="2" fill={line} />
            <polygon points="32,12.5 34.5,15 32,17.5 29.5,15" fill={accent} />
            <rect x="10" y="20" width="44" height="4.5" rx="2" fill={accent} />
            <polygon points="32,27 34.5,29.5 32,32 29.5,29.5" fill={accent} />
            <rect x="13" y="34.5" width="38" height="4" rx="2" fill={muted} />
          </>
        )}
        {id === 'arabic_pure_khatt' && (
          <>
            <line x1="16" y1="8" x2="48" y2="8" stroke={accent} strokeWidth="1.2" opacity="0.55" />
            <circle cx="32" cy="8" r="2" fill={accent} />
            <rect x="11" y="15" width="42" height="6.5" rx="3" fill={accent} />
            <rect x="17" y="24.5" width="30" height="4.5" rx="2.2" fill={line} />
            <line x1="16" y1="35" x2="48" y2="35" stroke={accent} strokeWidth="1.2" opacity="0.55" />
          </>
        )}
        {id === 'french_pure_poetry' && (
          <>
            <path d="M13 13 C11 16 11 19 13 21" stroke={accent} strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <path d="M17 13 C15 16 15 19 17 21" stroke={accent} strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <rect x="21" y="13.5" width="26" height="3.2" rx="1.6" fill={accent} />
            <rect x="15" y="20.5" width="34" height="2.8" rx="1.4" fill={line} />
            <rect x="20" y="26.5" width="24" height="2.6" rx="1.3" fill={muted} />
            <line x1="25" y1="34" x2="39" y2="34" stroke={accent} strokeWidth="1.4" />
          </>
        )}
        {id === 'cinema_subtitles' && (
          <>
            <rect x="12" y="10" width="40" height="7" rx="2.5" fill={accent} />
            <rect x="0" y="24" width="64" height="20" fill={soft} />
            <rect x="11" y="28" width="42" height="3.2" rx="1.6" fill={line} />
            <rect x="18" y="34" width="28" height="2.5" rx="1.25" fill={muted} />
          </>
        )}
        {id === 'mushaf_split' && (
          <>
            <rect x="7" y="13" width="20" height="3" rx="1.5" fill={muted} />
            <rect x="7" y="19.5" width="21" height="3.5" rx="1.5" fill={line} />
            <rect x="7" y="26.5" width="16" height="3" rx="1.5" fill={muted} />
            <line x1="32" y1="8" x2="32" y2="36" stroke={accent} strokeWidth="1.4" opacity="0.7" />
            <rect x="36" y="13.5" width="21" height="6" rx="2" fill={accent} />
            <rect x="39" y="23" width="18" height="4" rx="1.5" fill={muted} />
          </>
        )}
        {id === 'meditation_minimal' && (
          <>
            <line x1="16" y1="11" x2="26" y2="11" stroke={muted} strokeWidth="1.2" />
            <path d="M33 7.5 A4 4 0 1 0 33 14.5 A3 3 0 1 1 33 7.5 Z" fill={accent} />
            <line x1="38" y1="11" x2="48" y2="11" stroke={muted} strokeWidth="1.2" />
            <rect x="14" y="20" width="36" height="5" rx="2.5" fill={accent} />
            <rect x="19" y="29" width="26" height="2.8" rx="1.4" fill={muted} />
          </>
        )}
        {id === 'karaoke_glow' && (
          <>
            <rect x="14" y="7" width="36" height="2.5" rx="1.2" fill={muted} />
            <rect x="14" y="7" width="22" height="2.5" rx="1.2" fill={accent} />
            <rect x="12" y="14.5" width="40" height="4.8" rx="2" fill={accent} />
            <rect x="15" y="22.5" width="34" height="4" rx="2" fill={accent} opacity="0.58" />
            <rect x="18" y="30" width="28" height="3.2" rx="1.6" fill={muted} />
          </>
        )}
        {id === 'editorial_magazine' && (
          <>
            <rect x="22" y="8" width="31" height="5.5" rx="1.8" fill={accent} />
            <line x1="11" y1="18" x2="36" y2="18" stroke={accent} strokeWidth="1.6" />
            <rect x="11" y="23" width="34" height="3.2" rx="1.5" fill={line} />
            <rect x="11" y="29" width="26" height="2.8" rx="1.4" fill={muted} />
            <rect x="11" y="34.5" width="19" height="2.6" rx="1.3" fill={muted} />
          </>
        )}
        {id === 'night_lantern' && (
          <>
            <circle cx="32" cy="22" r="16" fill={soft} />
            <circle cx="32" cy="22" r="10.5" fill={muted} />
            <polygon points="32,7 34,9 32,11 30,9" fill={accent} />
            <rect x="14" y="16" width="36" height="5.5" rx="2.5" fill={accent} />
            <rect x="18" y="25" width="28" height="3.2" rx="1.6" fill={line} />
            <polygon points="32,33 34,35 32,37 30,35" fill={accent} />
          </>
        )}
        {id === 'dual_ribbon' && (
          <>
            <rect x="10" y="9" width="2.8" height="11" rx="1.4" fill={line} />
            <rect x="15.5" y="10" width="36" height="3.6" rx="1.5" fill={line} />
            <rect x="15.5" y="15.5" width="28" height="2.8" rx="1.4" fill={muted} />
            <rect x="51.2" y="24" width="2.8" height="11" rx="1.4" fill={accent} />
            <rect x="14" y="25" width="34.5" height="5.2" rx="1.8" fill={accent} />
            <rect x="22" y="32" width="26.5" height="2.6" rx="1.3" fill={muted} />
          </>
        )}
        {id === 'verse_ticker' && (
          <>
            <path d="M11 14 L11 8 L18 8" stroke={accent} strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <path d="M46 8 L53 8 L53 14" stroke={accent} strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <path d="M11 30 L11 36 L18 36" stroke={accent} strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <path d="M46 36 L53 36 L53 30" stroke={accent} strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <rect x="17" y="15.5" width="30" height="5.5" rx="2" fill={accent} />
            <rect x="20" y="24.5" width="24" height="3.2" rx="1.6" fill={line} />
          </>
        )}
        {id === 'arabic_ruqaa_modern' && (
          <>
            <path
              d="M15 20 Q24 11 33 18 T50 14"
              stroke={accent}
              strokeWidth="2.8"
              fill="none"
              strokeLinecap="round"
            />
            <circle cx="29" cy="11" r="1.4" fill={accent} />
            <circle cx="43" cy="21" r="1.4" fill={accent} />
            <rect x="15" y="27.5" width="34" height="2.5" rx="1.25" fill={line} />
            <rect x="21" y="33" width="22" height="2.2" rx="1.1" fill={muted} />
          </>
        )}
        {id === 'kufi_editorial' && (
          <>
            <line x1="14" y1="8" x2="50" y2="8" stroke={accent} strokeWidth="1.3" />
            <line x1="18" y1="11" x2="46" y2="11" stroke={accent} strokeWidth="1" opacity="0.6" />
            <rect x="12" y="16" width="40" height="5.5" rx="0" fill={accent} />
            <rect x="16" y="25" width="32" height="3" rx="0" fill={line} />
            <line x1="18" y1="34" x2="46" y2="34" stroke={accent} strokeWidth="1" opacity="0.6" />
          </>
        )}
        {id === 'phonetics_focus' && (
          <>
            <rect x="20" y="8.5" width="24" height="3" rx="1.5" fill={muted} />
            <circle cx="10.5" cy="21" r="1.8" fill={accent} />
            <rect x="15" y="18" width="34" height="6" rx="3" fill={accent} />
            <circle cx="53.5" cy="21" r="1.8" fill={accent} />
            <rect x="17" y="29.5" width="30" height="3" rx="1.5" fill={line} />
          </>
        )}
        {id === 'arabic_giant_whisper_fr' && (
          <>
            <rect x="8" y="8" width="48" height="10" rx="3" fill={accent} />
            <rect x="12" y="21" width="40" height="6" rx="2.5" fill={accent} opacity="0.72" />
            <rect x="20" y="34" width="24" height="2" rx="1" fill={muted} />
          </>
        )}
      </svg>
    </div>
  );
};

export const StudioTemplateGrid: React.FC<StudioTemplateGridProps> = ({
  selectedTemplate,
  onSelect,
  isLandscape = true,
}) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5" data-testid="studio-template-grid">
      {VIDEO_TEMPLATE_PRESETS.map((tpl) => {
        const active = selectedTemplate === tpl.id;
        return (
          <button
            key={tpl.id}
            type="button"
            data-testid={`studio-template-${tpl.id}`}
            title={tpl.subtitle}
            onClick={() => onSelect(tpl.id)}
            className={`group text-left p-2.5 rounded-2xl transition-all duration-150 cursor-pointer flex flex-col gap-2 ${
              active
                ? 'studio-pill-mint ring-2 ring-[#9CE2C5]/60'
                : 'studio-pill-raised'
            }`}
          >
            <div className="w-full flex items-center justify-between gap-2">
              <TemplateWireframe id={tpl.id} active={active} isLandscape={isLandscape} />
              {active && (
                <span className="w-5 h-5 rounded-full bg-white/85 flex items-center justify-center shadow-sm shrink-0">
                  <Check className="w-3 h-3 text-[#13251D] stroke-[2.75]" />
                </span>
              )}
            </div>
            <span
              className={`text-xs font-semibold leading-tight truncate w-full ${
                active ? 'text-[#13251D]' : 'text-[#1F2421]'
              }`}
            >
              {tpl.name}
            </span>
          </button>
        );
      })}
    </div>
  );
};

