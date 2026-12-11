import React, { useState } from 'react';
import { Check, Palette, Plus, Sparkles, Trash2 } from 'lucide-react';
import {
  QuizBadgeShape,
  QuizFontStyle,
  QuizOptionShape,
  QuizQuestionBoxStyle,
  QuizTemplateStyle,
  QuizTimerStyle,
  QuizVisualDesign,
  hexToRgba,
  isHexColorDark,
} from '../../utils/quizDesignPresets';
import { StudioCategoryBar } from './StudioCategoryAccordion';

interface QuizDesignPanelProps {
  designs: QuizVisualDesign[];
  activeDesign: QuizVisualDesign;
  onSelectDesign: (design: QuizVisualDesign) => void;
  onChangeActiveDesign: (patch: Partial<QuizVisualDesign>) => void;
  onSaveAsNewDesign: (name: string) => void;
  onDeleteCustomDesign: (id: string) => void;
  openCategoryId?: string | null;
  onToggleCategory?: (id: string) => void;
}

const ACCENT_SWATCHES = ['#10B981', '#D4AF37', '#22D3EE', '#F59E0B', '#EC4899', '#6366F1', '#EF4444'];
const CARD_BG_SWATCHES = ['#0F172A', '#14110B', '#08202C', '#240B14', '#18181B', '#FFFFFF'];
const TEXT_SWATCHES = ['#F8FAFC', '#FEF9E7', '#F0FDFA', '#111827', '#FBBF24'];

function DesignCardPreview({
  design,
  isSelected,
  onDelete,
}: {
  design: QuizVisualDesign;
  isSelected: boolean;
  onDelete?: () => void;
}) {
  const darkCard = isHexColorDark(design.cardBgColor);
  const backdropStyle: React.CSSProperties = {
    background:
      'radial-gradient(circle at 75% 22%, rgba(245, 158, 11, 0.24) 0%, transparent 48%), linear-gradient(160deg, #0D1724 0%, #192A3D 55%, #0A1018 100%)',
  };

  return (
    <div
      style={backdropStyle}
      className="relative aspect-[4/3] w-full rounded-xl overflow-hidden flex flex-col justify-between p-2 pb-6"
    >
      {design.templateStyle === 'flash_list' ? (
        <div className="space-y-1 my-auto">
          <div
            className="px-2 py-0.5 mx-auto w-fit rounded text-[7.5px] font-black text-white tracking-wider shadow-sm"
            style={{ backgroundColor: design.accentColor || '#EF4444' }}
          >
            QUIZ FLASH
          </div>
          <div className="text-[8.5px] font-bold text-white text-center leading-tight drop-shadow">
            Qui a bâti la Kaaba ?
          </div>
          <div className="space-y-0.5 text-[7.5px] font-bold leading-tight px-1">
            <div className="text-[#86EFAC] truncate">1) Ibrahim (as)</div>
            <div className="text-white/80 truncate">2) Moussa (as)</div>
          </div>
        </div>
      ) : design.templateStyle === 'carte_blanche' ? (
        <div className="space-y-1 my-auto">
          <div className="relative pt-1">
            <div className="w-3.5 h-3.5 rounded-full bg-[#1E293B] border border-white text-white text-[7px] font-black flex items-center justify-center mx-auto -mb-1.5 relative z-10">
              ?
            </div>
            <div
              className="rounded-md py-1 px-1.5 text-center text-[8px] font-bold leading-tight shadow-sm"
              style={{
                backgroundColor: design.cardBgColor || '#FFFFFF',
                color: design.questionTextColor || '#111827',
              }}
            >
              Qui a bâti la Kaaba ?
            </div>
          </div>
          <div className="space-y-0.5 px-1">
            <div
              className="px-1.5 py-0.5 rounded-full text-[7px] font-bold text-white truncate"
              style={{ backgroundColor: design.accentColor || '#22C55E' }}
            >
              A · Ibrahim (as)
            </div>
            <div
              className="px-1.5 py-0.5 rounded-full text-[7px] font-semibold truncate opacity-90"
              style={{
                backgroundColor: design.cardBgColor || '#FFFFFF',
                color: design.questionTextColor || '#111827',
              }}
            >
              B · Moussa (as)
            </div>
          </div>
        </div>
      ) : design.templateStyle === 'emeraude_cadre' ? (
        <div className="space-y-1 my-auto">
          <div
            className="rounded-md py-1 px-1.5 text-center text-[8px] font-bold leading-tight border"
            style={{
              backgroundColor: design.cardBgColor || '#FFFFFF',
              borderColor: design.borderColor || '#2DD4BF',
              color: design.questionTextColor || '#0F172A',
            }}
          >
            Qui a bâti la Kaaba ?
          </div>
          <div className="space-y-0.5 px-1">
            <div
              className="px-1.5 py-0.5 rounded-full text-[7px] font-bold text-white border border-white/80 truncate"
              style={{ backgroundColor: design.accentColor || '#14B8A6' }}
            >
              A · Ibrahim (as)
            </div>
            <div
              className="px-1.5 py-0.5 rounded-full text-[7px] font-semibold border truncate"
              style={{
                backgroundColor: design.cardBgColor || '#FFFFFF',
                borderColor: design.borderColor || '#2DD4BF',
                color: design.questionTextColor || '#0F172A',
              }}
            >
              B · Moussa (as)
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-1 my-auto">
          <div
            className={`px-1.5 py-1 text-center text-[8px] font-bold leading-tight ${
              design.questionBoxStyle === 'minimal'
                ? ''
                : design.questionBoxStyle === 'double_gold'
                ? 'rounded-md border-2'
                : 'rounded-md border'
            }`}
            style={{
              backgroundColor:
                design.questionBoxStyle === 'minimal'
                  ? 'transparent'
                  : hexToRgba(design.cardBgColor, Math.min(0.92, design.cardOpacity)),
              borderColor: hexToRgba(design.borderColor, 0.55),
              color:
                design.questionBoxStyle === 'minimal' && !darkCard
                  ? '#FFFFFF'
                  : design.questionTextColor,
            }}
          >
            Qui a bâti la Kaaba ?
          </div>
          <div className="space-y-0.5">
            <div
              className={`px-1.5 py-0.5 text-[7px] font-bold truncate ${
                design.optionShape === 'pill'
                  ? 'rounded-full'
                  : design.optionShape === 'sharp'
                  ? 'rounded-sm'
                  : 'rounded'
              }`}
              style={{
                backgroundColor: design.accentColor,
                color: isHexColorDark(design.accentColor) ? '#FFFFFF' : '#0F172A',
              }}
            >
              A · Ibrahim (as)
            </div>
            <div
              className={`px-1.5 py-0.5 text-[7px] font-semibold border truncate ${
                design.optionShape === 'pill'
                  ? 'rounded-full'
                  : design.optionShape === 'sharp'
                  ? 'rounded-sm'
                  : 'rounded'
              }`}
              style={{
                borderColor: hexToRgba(design.borderColor, 0.45),
                backgroundColor: darkCard
                  ? 'rgba(255,255,255,0.08)'
                  : 'rgba(255,255,255,0.88)',
                color: darkCard ? '#F8FAFC' : '#111827',
              }}
            >
              B · Moussa (as)
            </div>
          </div>
        </div>
      )}

      {/* Bottom Name Overlay Scrim (No outer white card box) */}
      <div
        className="absolute inset-x-0 bottom-0 px-2 py-1 flex items-center justify-between gap-1"
        style={{
          background:
            'linear-gradient(to top, rgba(4, 8, 14, 0.92) 0%, rgba(4, 8, 14, 0.50) 70%, transparent 100%)',
        }}
      >
        <span className="text-[10px] font-semibold text-white truncate drop-shadow">
          {design.name}
        </span>
        {onDelete ? (
          <button
            type="button"
            aria-label={`Supprimer le design ${design.name}`}
            onClick={(ev) => {
              ev.stopPropagation();
              onDelete();
            }}
            className="w-4 h-4 rounded-full bg-white/90 hover:bg-[#EE9B98] text-[#9B3431] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <Trash2 className="w-2.5 h-2.5" />
          </button>
        ) : isSelected ? (
          <span className="w-4 h-4 rounded-full bg-[#2563EB] text-white flex items-center justify-center shrink-0 shadow">
            <Check className="w-2.5 h-2.5 stroke-[3]" />
          </span>
        ) : null}
      </div>
    </div>
  );
}

export const QuizDesignPanel: React.FC<QuizDesignPanelProps> = ({
  designs,
  activeDesign,
  onSelectDesign,
  onChangeActiveDesign,
  onSaveAsNewDesign,
  onDeleteCustomDesign,
  openCategoryId,
  onToggleCategory,
}) => {
  const [localOpenId, setLocalOpenId] = useState<string | null>(null);
  const [newDesignName, setNewDesignName] = useState('');

  const currentOpenId = openCategoryId !== undefined ? openCategoryId : localOpenId;
  const toggleCategory = (id: string) => {
    if (onToggleCategory) {
      onToggleCategory(id);
    } else {
      setLocalOpenId((prev) => (prev === id ? null : id));
    }
  };

  const handleSave = () => {
    const label = newDesignName.trim() || `Design ${designs.length + 1}`;
    onSaveAsNewDesign(label);
    setNewDesignName('');
  };

  return (
    <div data-testid="studio-quiz-design-panel" className="space-y-2.5">
      {/* 1. Choose Preset Quiz Design */}
      <StudioCategoryBar
        id="fx_quiz_designs"
        title="Choisir un modèle visuel prêt pour le Quiz"
        summary={`Modèle actif : ${activeDesign.name} · ${designs.length} modèles`}
        icon={Palette}
        isOpen={currentOpenId === 'fx_quiz_designs'}
        onToggle={() => toggleCategory('fx_quiz_designs')}
      >
        <div
          data-testid="studio-quiz-design-grid"
          className="grid grid-cols-2 gap-2"
        >
          {designs.map((design) => {
            const isSelected = activeDesign.id === design.id;

            return (
              <div
                key={design.id}
                data-testid={`studio-quiz-design-card-${design.id}`}
                onClick={() => onSelectDesign(design)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectDesign(design);
                  }
                }}
                className={`relative rounded-xl overflow-hidden cursor-pointer transition-all text-left p-0 border-0 ${
                  isSelected
                    ? 'ring-[2.5px] ring-[#2563EB] shadow-md'
                    : 'opacity-95 hover:opacity-100 hover:scale-[1.015]'
                }`}
              >
                <DesignCardPreview
                  design={design}
                  isSelected={isSelected}
                  onDelete={
                    design.isCustom ? () => onDeleteCustomDesign(design.id) : undefined
                  }
                />
              </div>
            );
          })}
        </div>
      </StudioCategoryBar>

      {/* 2. Create / Customize Quiz Design */}
      <StudioCategoryBar
        id="fx_quiz_creator"
        title="Personnaliser les couleurs, formes et créer un design"
        summary="Mise en page, boutons, chrono, couleurs et opacité des cartes"
        icon={Sparkles}
        testId="studio-quiz-toggle-design-creator-btn"
        isOpen={currentOpenId === 'fx_quiz_creator'}
        onToggle={() => toggleCategory('fx_quiz_creator')}
      >
        <div
          data-testid="studio-quiz-design-creator"
          className="space-y-3"
        >
          {/* 0. Modèle de mise en page vidéo */}
          <div className="space-y-1">
            <div className="text-[11px] font-semibold text-[#565C58]">
              Modèle de vidéo
            </div>
            <div className="grid grid-cols-4 gap-1 p-1 rounded-xl studio-well-inset text-[10.5px] font-bold">
              {(
                [
                  { id: 'classic', label: 'Classique' },
                  { id: 'flash_list', label: 'Liste 1→N' },
                  { id: 'carte_blanche', label: 'Carte ?' },
                  { id: 'emeraude_cadre', label: 'Émeraude' },
                ] as { id: QuizTemplateStyle; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`studio-quiz-template-style-${item.id}`}
                  onClick={() => onChangeActiveDesign({ templateStyle: item.id })}
                  className={`h-7 rounded-lg cursor-pointer transition-all whitespace-nowrap ${
                    activeDesign.templateStyle === item.id
                      ? 'studio-pill-mint'
                      : 'text-[#4F5551] hover:text-[#1F2421]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {activeDesign.templateStyle === 'classic' && (
            <>
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-[#565C58]">
                  Style espace question
                </div>
                <div className="grid grid-cols-4 gap-1 p-1 rounded-xl studio-well-inset text-[10.5px] font-bold">
                  {(
                    [
                      { id: 'framed', label: 'Encadré' },
                      { id: 'banner', label: 'Bannière' },
                      { id: 'double_gold', label: 'Double Or' },
                      { id: 'minimal', label: 'Épuré' },
                    ] as { id: QuizQuestionBoxStyle; label: string }[]
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      data-testid={`studio-quiz-box-style-${item.id}`}
                      onClick={() => onChangeActiveDesign({ questionBoxStyle: item.id })}
                      className={`h-7 rounded-lg cursor-pointer transition-all whitespace-nowrap ${
                        activeDesign.questionBoxStyle === item.id
                          ? 'studio-pill-mint'
                          : 'text-[#4F5551] hover:text-[#1F2421]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-[#565C58]">
                  Forme des choix
                </div>
                <div className="grid grid-cols-4 gap-1 p-1 rounded-xl studio-well-inset text-[10.5px] font-bold">
                  {(
                    [
                      { id: 'rounded', label: 'Arrondi' },
                      { id: 'pill', label: 'Pilule' },
                      { id: 'sharp', label: 'Carré' },
                      { id: 'outline', label: 'Contour' },
                    ] as { id: QuizOptionShape; label: string }[]
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      data-testid={`studio-quiz-option-shape-${item.id}`}
                      onClick={() => onChangeActiveDesign({ optionShape: item.id })}
                      className={`h-7 rounded-lg cursor-pointer transition-all whitespace-nowrap ${
                        activeDesign.optionShape === item.id
                          ? 'studio-pill-mint'
                          : 'text-[#4F5551] hover:text-[#1F2421]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-[#565C58]">Pastilles</div>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl studio-well-inset text-[10px] font-bold">
                    {(
                      [
                        { id: 'circle', label: 'Rond' },
                        { id: 'rounded_square', label: 'Carré' },
                        { id: 'solid_pill', label: 'Plein' },
                      ] as { id: QuizBadgeShape; label: string }[]
                    ).map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => onChangeActiveDesign({ badgeShape: b.id })}
                        className={`h-6 rounded-lg cursor-pointer transition-all ${
                          activeDesign.badgeShape === b.id
                            ? 'studio-pill-mint'
                            : 'text-[#4F5551]'
                        }`}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-[#565C58]">Chrono</div>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl studio-well-inset text-[10px] font-bold">
                    {(
                      [
                        { id: 'bar_circle', label: 'Anneau' },
                        { id: 'bar_only', label: 'Barre' },
                        { id: 'pill_badge', label: 'Badge' },
                      ] as { id: QuizTimerStyle; label: string }[]
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => onChangeActiveDesign({ timerStyle: t.id })}
                        className={`h-6 rounded-lg cursor-pointer transition-all ${
                          activeDesign.timerStyle === t.id
                            ? 'studio-pill-mint'
                            : 'text-[#4F5551]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-[#565C58]">Police</div>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl studio-well-inset text-[10px] font-bold">
                    {(
                      [
                        { id: 'modern', label: 'Sans' },
                        { id: 'serif', label: 'Serif' },
                        { id: 'bold_display', label: 'Gras' },
                      ] as { id: QuizFontStyle; label: string }[]
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => onChangeActiveDesign({ fontStyle: f.id })}
                        className={`h-6 rounded-lg cursor-pointer transition-all ${
                          activeDesign.fontStyle === f.id
                            ? 'studio-pill-mint'
                            : 'text-[#4F5551]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Color Pickers */}
          <div className="space-y-2 pt-1">
            {[
              {
                label: 'Couleur d’accent',
                value: activeDesign.accentColor,
                swatches: ACCENT_SWATCHES,
                onChange: (hex: string) =>
                  onChangeActiveDesign({ accentColor: hex, borderColor: hex }),
              },
              {
                label: 'Fond des blocs',
                value: activeDesign.cardBgColor,
                swatches: CARD_BG_SWATCHES,
                onChange: (hex: string) => {
                  const isDark = isHexColorDark(hex);
                  onChangeActiveDesign({
                    cardBgColor: hex,
                    questionTextColor: isDark ? '#F8FAFC' : '#111827',
                  });
                },
              },
              {
                label: 'Couleur du texte',
                value: activeDesign.questionTextColor,
                swatches: TEXT_SWATCHES,
                onChange: (hex: string) =>
                  onChangeActiveDesign({ questionTextColor: hex }),
              },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-2"
              >
                <span className="text-[11px] font-semibold text-[#4F5551]">
                  {row.label}
                </span>
                <div className="flex items-center gap-1.5">
                  {row.swatches.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={`${row.label} ${hex}`}
                      onClick={() => row.onChange(hex)}
                      className={`w-5 h-5 rounded-full cursor-pointer transition-transform border border-[#B8B5AC] ${
                        row.value.toLowerCase() === hex.toLowerCase()
                          ? 'ring-2 ring-[#2563EB] scale-110'
                          : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                  <input
                    type="color"
                    aria-label={`Couleur personnalisée ${row.label}`}
                    value={row.value}
                    onChange={(e) => row.onChange(e.target.value)}
                    className="w-6 h-6 rounded-full cursor-pointer border-0 bg-transparent p-0"
                  />
                </div>
              </div>
            ))}
          </div>

          <label className="grid grid-cols-[90px_1fr_36px] items-center gap-2 cursor-pointer">
            <span className="text-[11px] font-semibold text-[#4F5551]">
              Opacité blocs
            </span>
            <input
              type="range"
              min={30}
              max={96}
              step={2}
              value={Math.round(activeDesign.cardOpacity * 100)}
              onChange={(e) =>
                onChangeActiveDesign({
                  cardOpacity: Number(e.target.value) / 100,
                })
              }
              className="w-full studio-range-mint cursor-pointer"
            />
            <span className="text-[11px] font-mono font-bold text-[#1F2421] tabular-nums text-right">
              {Math.round(activeDesign.cardOpacity * 100)}%
            </span>
          </label>

          <div className="pt-2 border-t border-[#E4E1D8] flex items-center gap-2">
            <input
              type="text"
              data-testid="studio-quiz-new-design-name-input"
              maxLength={32}
              value={newDesignName}
              onChange={(e) => setNewDesignName(e.target.value)}
              placeholder="Nom du nouveau design..."
              className="flex-1 min-w-0 h-8 px-3 rounded-xl studio-input-inset text-xs font-semibold text-[#1F2421] placeholder:text-[#787E7A]"
            />
            <button
              type="button"
              data-testid="studio-quiz-save-design-btn"
              onClick={handleSave}
              className="h-8 px-3.5 rounded-full studio-pill-mint text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Enregistrer</span>
            </button>
          </div>
        </div>
      </StudioCategoryBar>
    </div>
  );
};
