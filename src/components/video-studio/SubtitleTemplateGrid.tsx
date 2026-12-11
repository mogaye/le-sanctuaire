import React from 'react';
import { Check } from 'lucide-react';
import {
  SUBTITLE_DESIGN_TEMPLATES,
  SubtitleDesignTemplateId,
  SubtitleFontFamily,
  SubtitleStyleConfig,
  applySubtitleDesignTemplate,
  getSubtitleDesignTemplate,
} from '../../utils/subtitleUtils';

interface SubtitleTemplateGridProps {
  style: SubtitleStyleConfig;
  onChangeStyle: (patch: Partial<SubtitleStyleConfig>) => void;
  testId?: string;
  itemTestIdPrefix?: string;
  columnsClassName?: string;
  maxHeightClassName?: string;
}

function getPreviewFontFamily(fontFamily: SubtitleFontFamily): string {
  switch (fontFamily) {
    case 'serif':
      return "'Playfair Display', Georgia, 'Times New Roman', serif";
    case 'editorial':
      return "'Cormorant Garamond', Georgia, serif";
    case 'rounded':
      return "'Nunito', 'Quicksand', 'Plus Jakarta Sans', system-ui, sans-serif";
    case 'mono':
      return "ui-monospace, 'SFMono-Regular', Menlo, monospace";
    default:
      return "'Plus Jakarta Sans', system-ui, sans-serif";
  }
}

export const SubtitleTemplateGrid: React.FC<SubtitleTemplateGridProps> = ({
  style,
  onChangeStyle,
  testId = 'inspector-subtitle-templates-grid',
  itemTestIdPrefix = 'subtitle-template',
  columnsClassName = 'grid-cols-2 gap-2',
  maxHeightClassName = '',
}) => {
  const isFrameless = style.contrast === 'outline' || style.bgColor === 'transparent';
  const activeTpl = getSubtitleDesignTemplate(style.templateId);

  const handleToggleFraming = (framed: boolean) => {
    if (!framed) {
      onChangeStyle({
        contrast: 'outline',
        bgColor: 'transparent',
        textColor:
          activeTpl.textColor === '#0F172A' || activeTpl.textColor === '#111827'
            ? '#FFFFFF'
            : activeTpl.textColor,
      });
    } else {
      onChangeStyle({
        contrast: activeTpl.contrast === 'outline' ? 'high' : activeTpl.contrast,
        bgColor:
          activeTpl.bgColor !== 'transparent'
            ? activeTpl.bgColor
            : 'rgba(10, 14, 18, 0.86)',
        textColor: activeTpl.textColor,
      });
    }
  };

  return (
    <div className="space-y-2">
      {/* Framing Preference Toggle: Frameless by default, Framed only if desired */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10.5px] font-semibold text-[#565C58]">
          Encadrement du texte
        </span>
        <div
          role="group"
          aria-label="Encadrement des sous-titres"
          className="grid grid-cols-2 gap-0.5 p-0.5 rounded-full studio-well-inset text-[10px] font-bold"
        >
          <button
            type="button"
            data-testid="subtitle-framing-none-btn"
            onClick={() => handleToggleFraming(false)}
            className={`h-6 px-2.5 rounded-full cursor-pointer transition-all whitespace-nowrap ${
              isFrameless ? 'studio-pill-mint' : 'text-[#4F5551] hover:text-[#1F2421]'
            }`}
          >
            Sans cadre
          </button>
          <button
            type="button"
            data-testid="subtitle-framing-box-btn"
            onClick={() => handleToggleFraming(true)}
            className={`h-6 px-2.5 rounded-full cursor-pointer transition-all whitespace-nowrap ${
              !isFrameless ? 'studio-pill-mint' : 'text-[#4F5551] hover:text-[#1F2421]'
            }`}
          >
            Avec cadre
          </button>
        </div>
      </div>

      {/* Borderless Visual In-Video Preview Grid */}
      <div
        data-testid={testId}
        className={`grid ${columnsClassName} ${maxHeightClassName} ${
          maxHeightClassName ? 'overflow-y-auto no-scrollbar pr-0.5' : ''
        }`}
      >
        {SUBTITLE_DESIGN_TEMPLATES.map((tpl) => {
          const active = activeTpl.id === tpl.id;
          const showBoxInPreview = !isFrameless;
          const effectivePreviewBg =
            tpl.id === 'soft_gradient_bar'
              ? 'linear-gradient(135deg, rgba(30, 58, 138, 0.90), rgba(37, 99, 235, 0.80))'
              : tpl.bgColor !== 'transparent'
              ? tpl.bgColor
              : 'rgba(10, 14, 18, 0.86)';

          const previewTextColor =
            !showBoxInPreview &&
            (tpl.textColor === '#0F172A' || tpl.textColor === '#111827')
              ? '#FFFFFF'
              : tpl.textColor;

          const isHighlightPill = tpl.animationStyle === 'karaoke_highlight';

          return (
            <button
              key={tpl.id}
              type="button"
              data-testid={`${itemTestIdPrefix}-${tpl.id}`}
              title={`${tpl.name} — ${tpl.description}`}
              onClick={() =>
                onChangeStyle(
                  applySubtitleDesignTemplate(
                    style,
                    tpl.id as SubtitleDesignTemplateId,
                    { preserveBoxPreference: true }
                  )
                )
              }
              className={`group relative aspect-[16/10] rounded-xl overflow-hidden text-left cursor-pointer transition-all border-0 p-0 ${
                active
                  ? 'ring-[2.5px] ring-[#2563EB] shadow-md'
                  : 'opacity-95 hover:opacity-100 hover:scale-[1.015]'
              }`}
              style={{
                background:
                  'radial-gradient(circle at 74% 26%, rgba(212, 175, 55, 0.28) 0%, rgba(15, 36, 48, 0) 48%), linear-gradient(165deg, #0D1724 0%, #192A3D 52%, #0B111A 100%)',
              }}
            >
              {/* Subtle Video Horizon Silhouette */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2"
                style={{
                  background:
                    'linear-gradient(to top, rgba(4, 8, 14, 0.82) 0%, rgba(4, 8, 14, 0.25) 60%, transparent 100%)',
                }}
              />

              {/* Template Title + Selection Check */}
              <div className="relative z-10 flex items-center justify-between gap-1 px-2 pt-1.5">
                <span className="text-[9.5px] font-semibold text-white/85 truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                  {tpl.name}
                </span>
                {active && (
                  <span className="w-4 h-4 rounded-full bg-[#2563EB] text-white flex items-center justify-center shadow shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                )}
              </div>

              {/* Actual In-Video Subtitle Visual Preview */}
              <div className="relative z-10 flex items-end justify-center h-[calc(100%-24px)] pb-2.5 px-2">
                <div
                  style={{
                    fontFamily: getPreviewFontFamily(tpl.fontFamily),
                    fontWeight: tpl.fontFamily === 'editorial' ? 600 : 700,
                    background: showBoxInPreview ? effectivePreviewBg : 'transparent',
                    borderRadius: showBoxInPreview
                      ? `${Math.max(5, Math.round(tpl.pillRadiusPx * 0.55))}px`
                      : undefined,
                    border: showBoxInPreview
                      ? `1px solid ${tpl.bgBorderColor || 'rgba(255,255,255,0.18)'}`
                      : undefined,
                    borderLeft:
                      showBoxInPreview && tpl.leftStripeColor
                        ? `3px solid ${tpl.leftStripeColor}`
                        : undefined,
                    padding: showBoxInPreview ? '3px 8px' : '2px 4px',
                    boxShadow:
                      showBoxInPreview && tpl.shadowGlow
                        ? `0 2px 10px ${tpl.accentColor}45`
                        : showBoxInPreview
                        ? '0 2px 8px rgba(0,0,0,0.5)'
                        : undefined,
                    textShadow: !showBoxInPreview
                      ? tpl.shadowGlow
                        ? `0 1px 4px rgba(0,0,0,0.98), 0 0 10px ${tpl.accentColor}, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000`
                        : '0 1.5px 4px rgba(0,0,0,0.98), -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000'
                      : undefined,
                  }}
                  className={`inline-flex items-center justify-center gap-1 text-[11px] leading-tight max-w-full truncate ${
                    tpl.uppercase ? 'uppercase tracking-wide text-[10px]' : ''
                  }`}
                >
                  <span style={{ color: previewTextColor }}>Au nom</span>
                  <span
                    style={{
                      color: isHighlightPill ? '#FFFFFF' : tpl.accentColor,
                      backgroundColor: isHighlightPill ? tpl.accentColor : 'transparent',
                      textShadow:
                        !showBoxInPreview && tpl.shadowGlow
                          ? `0 0 10px ${tpl.accentColor}`
                          : undefined,
                    }}
                    className={
                      isHighlightPill ? 'px-1.5 py-0.5 rounded font-bold' : 'font-bold'
                    }
                  >
                    d’Allah
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
