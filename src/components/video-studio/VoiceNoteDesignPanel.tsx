import React, { useState } from 'react';
import {
  AudioLines,
  Check,
  Image as ImageIcon,
  LayoutTemplate,
  Palette,
  Sparkles,
  Square,
  Type,
  Upload,
} from 'lucide-react';
import {
  VOICE_NOTE_ACCENT_SWATCHES,
  VOICE_NOTE_CARD_STYLES,
  VOICE_NOTE_FONT_STYLES,
  VOICE_NOTE_LAYOUT_STYLES,
  VOICE_NOTE_THEMES,
  VOICE_NOTE_WAVE_STYLES,
  VoiceNoteConfig,
  VoiceNoteThemeId,
  normalizeVoiceNoteConfig,
} from '../../utils/voiceNoteUtils';
import { StudioCategoryBar } from './StudioCategoryAccordion';

interface VoiceNoteDesignPanelProps {
  config: VoiceNoteConfig;
  onChangeConfig: (patch: Partial<VoiceNoteConfig>) => void;
  isUsingMediaBackdrop?: boolean;
  customMediaCount?: number;
  onUseCustomMedia?: () => void;
  onImportMedia?: () => void;
  openCategoryId?: string | null;
  onToggleCategory?: (id: string) => void;
}

export const VoiceNoteDesignPanel: React.FC<VoiceNoteDesignPanelProps> = ({
  config,
  onChangeConfig,
  isUsingMediaBackdrop = true,
  customMediaCount = 0,
  onUseCustomMedia,
  onImportMedia,
  openCategoryId,
  onToggleCategory,
}) => {
  const [localOpenId, setLocalOpenId] = useState<string | null>(null);
  const currentOpenId = openCategoryId !== undefined ? openCategoryId : localOpenId;
  const toggleCategory = (id: string) => {
    if (onToggleCategory) {
      onToggleCategory(id);
    } else {
      setLocalOpenId((prev) => (prev === id ? null : id));
    }
  };

  const vn = normalizeVoiceNoteConfig(config);
  const activeTheme =
    VOICE_NOTE_THEMES.find((t) => t.id === vn.themeId) || VOICE_NOTE_THEMES[0];
  const activeWaveLabel =
    VOICE_NOTE_WAVE_STYLES.find((w) => w.id === vn.waveStyle)?.label || vn.waveStyle;
  const activeCardLabel =
    VOICE_NOTE_CARD_STYLES.find((c) => c.id === vn.cardStyle)?.label || vn.cardStyle;
  const activeLayoutLabel =
    VOICE_NOTE_LAYOUT_STYLES.find((l) => l.id === vn.layoutStyle)?.label || vn.layoutStyle;

  return (
    <div className="space-y-2.5" data-testid="voice-note-design-panel">
      {/* 1. Backdrop choice */}
      <StudioCategoryBar
        id="fx_vn_backdrop"
        title="Choisir l’arrière-plan (vos photos ou couleur unie)"
        summary={
          isUsingMediaBackdrop
            ? `Images / Photos en fond${customMediaCount > 0 ? ` · ${customMediaCount} importées` : ''}`
            : 'Couleur de fond du thème choisi'
        }
        icon={ImageIcon}
        isOpen={currentOpenId === 'fx_vn_backdrop'}
        onToggle={() => toggleCategory('fx_vn_backdrop')}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-[#565C58]">
            Afficher vos photos derrière la carte ou garder la couleur unie du design.
          </span>
          <div className="flex items-center gap-1.5">
            {customMediaCount > 0 && onUseCustomMedia && (
              <button
                type="button"
                data-testid="voice-note-use-custom-media-btn"
                onClick={onUseCustomMedia}
                className="h-7 px-2.5 rounded-full studio-pill-mint text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <ImageIcon className="w-3 h-3 shrink-0" />
                <span>Mes images ({customMediaCount})</span>
              </button>
            )}
            {onImportMedia && (
              <button
                type="button"
                data-testid="voice-note-quick-import-bg-btn"
                onClick={onImportMedia}
                className="h-7 px-2.5 rounded-full studio-pill-raised text-[10.5px] font-semibold text-[#1D4ED8] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3 h-3 shrink-0" />
                <span>Importer</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 rounded-full studio-well-inset text-[11px] font-semibold">
          <button
            type="button"
            data-testid="voice-note-backdrop-media-btn"
            onClick={() => onChangeConfig({ backdropMode: 'media' })}
            className={`h-7 px-2 rounded-full cursor-pointer transition-all truncate ${
              isUsingMediaBackdrop
                ? 'studio-pill-mint'
                : 'text-[#4F5551] hover:text-[#1F2421]'
            }`}
          >
            Images / Photos
          </button>
          <button
            type="button"
            data-testid="voice-note-backdrop-theme-btn"
            onClick={() => onChangeConfig({ backdropMode: 'theme' })}
            className={`h-7 px-2 rounded-full cursor-pointer transition-all truncate ${
              !isUsingMediaBackdrop
                ? 'studio-pill-mint'
                : 'text-[#4F5551] hover:text-[#1F2421]'
            }`}
          >
            Couleur du design
          </button>
        </div>
      </StudioCategoryBar>

      {/* 2. 14 Distinct Themes */}
      <StudioCategoryBar
        id="fx_vn_themes"
        title="Choisir le style visuel complet de la Note Audio"
        summary={`Style actif : ${activeTheme.name} · ${VOICE_NOTE_THEMES.length} thèmes`}
        icon={Sparkles}
        isOpen={currentOpenId === 'fx_vn_themes'}
        onToggle={() => toggleCategory('fx_vn_themes')}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[280px] overflow-y-auto no-scrollbar pr-0.5 py-0.5">
          {VOICE_NOTE_THEMES.map((theme) => {
            const active = vn.themeId === theme.id;
            const previewBg = theme.isPhotoBackdrop
              ? theme.isDark
                ? 'linear-gradient(135deg, #1E293B 0%, #0F172A 55%, #334155 100%)'
                : 'linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 55%, #F1F5F9 100%)'
              : theme.bgGradientTo
              ? `linear-gradient(145deg, ${theme.bgColor} 0%, ${theme.bgGradientTo} 100%)`
              : theme.bgColor;

            return (
              <button
                key={theme.id}
                type="button"
                data-testid={`voice-note-theme-${theme.id}`}
                onClick={() =>
                  onChangeConfig({
                    themeId: theme.id as VoiceNoteThemeId,
                    accentColor: theme.defaultAccentColor,
                  })
                }
                className={`p-2.5 rounded-2xl flex items-center gap-2.5 text-left cursor-pointer transition-all ${
                  active ? 'studio-pill-mint' : 'studio-pill-raised'
                }`}
              >
                <div
                  className="w-12 h-10 rounded-xl shrink-0 border border-black/10 flex flex-col items-center justify-center px-1.5 gap-1 overflow-hidden relative"
                  style={{ background: previewBg }}
                >
                  {theme.isPhotoBackdrop && (
                    <span
                      className="absolute top-0.5 right-1 text-[7px] font-bold uppercase tracking-wider opacity-75"
                      style={{ color: theme.messageColor }}
                    >
                      Photo
                    </span>
                  )}
                  <div
                    className="w-7 h-1 rounded-full opacity-80"
                    style={{ backgroundColor: theme.messageColor }}
                  />
                  <div className="flex items-center gap-0.5 w-8">
                    <span
                      className="w-0.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: theme.defaultAccentColor,
                        boxShadow: theme.neonGlow
                          ? `0 0 6px ${theme.defaultAccentColor}`
                          : undefined,
                      }}
                    />
                    <div className="flex items-center gap-[1.5px] flex-1">
                      {[0.4, 0.9, 0.6, 1, 0.5, 0.7].map((h, i) => (
                        <span
                          key={i}
                          className="flex-1 rounded-full"
                          style={{
                            height: `${Math.round(h * 8)}px`,
                            backgroundColor:
                              i < 3 ? theme.defaultAccentColor : theme.unplayedWaveColor,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div
                    className={`text-xs font-bold truncate flex items-center gap-1.5 ${
                      active ? 'text-white' : 'text-[#1F2421]'
                    }`}
                  >
                    <span className="truncate">{theme.name}</span>
                  </div>
                  <div
                    className={`text-[10.5px] line-clamp-1 mt-0.5 ${
                      active ? 'text-white/85' : 'text-[#565C58]'
                    }`}
                  >
                    {theme.subtitle}
                  </div>
                </div>

                {active && (
                  <span className="w-5 h-5 rounded-full bg-white/95 flex items-center justify-center shadow-sm shrink-0">
                    <Check className="w-3 h-3 text-[#1D4ED8] stroke-[2.75]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </StudioCategoryBar>

      {/* 3. Frame, Font & Layout */}
      <StudioCategoryBar
        id="fx_vn_card_font"
        title="Changer le contour du bloc, la police et le placement"
        summary={`Contour ${activeCardLabel} · Disposition ${activeLayoutLabel}`}
        icon={LayoutTemplate}
        isOpen={currentOpenId === 'fx_vn_card_font'}
        onToggle={() => toggleCategory('fx_vn_card_font')}
      >
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#1F2421]">
            <Square className="w-3.5 h-3.5 text-[#1D4ED8]" />
            <span>Contour &amp; Fond du bloc</span>
          </div>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-full studio-well-inset text-[11px] font-semibold">
            {VOICE_NOTE_CARD_STYLES.map((cs) => (
              <button
                key={cs.id}
                type="button"
                data-testid={`voice-note-card-${cs.id}`}
                onClick={() => onChangeConfig({ cardStyle: cs.id })}
                className={`h-7 px-1.5 rounded-full cursor-pointer transition-all truncate ${
                  vn.cardStyle === cs.id
                    ? 'studio-pill-mint'
                    : 'text-[#4F5551] hover:text-[#1F2421]'
                }`}
              >
                {cs.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#1F2421]">
            <Type className="w-3.5 h-3.5 text-[#1D4ED8]" />
            <span>Police d’écriture</span>
          </div>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-full studio-well-inset text-[11px] font-semibold">
            {VOICE_NOTE_FONT_STYLES.map((fs) => (
              <button
                key={fs.id}
                type="button"
                data-testid={`voice-note-font-${fs.id}`}
                onClick={() => onChangeConfig({ fontStyle: fs.id })}
                className={`h-7 px-1.5 rounded-full cursor-pointer transition-all truncate ${
                  vn.fontStyle === fs.id
                    ? 'studio-pill-mint'
                    : 'text-[#4F5551] hover:text-[#1F2421]'
                }`}
              >
                {fs.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#1F2421]">
            <LayoutTemplate className="w-3.5 h-3.5 text-[#1D4ED8]" />
            <span>Disposition sur l’écran</span>
          </div>
          <div className="grid grid-cols-4 gap-1 p-1 rounded-full studio-well-inset text-[10.5px] font-semibold">
            {VOICE_NOTE_LAYOUT_STYLES.map((ls) => (
              <button
                key={ls.id}
                type="button"
                data-testid={`voice-note-layout-${ls.id}`}
                onClick={() => onChangeConfig({ layoutStyle: ls.id })}
                className={`h-7 px-1 rounded-full cursor-pointer transition-all truncate ${
                  vn.layoutStyle === ls.id
                    ? 'studio-pill-mint'
                    : 'text-[#4F5551] hover:text-[#1F2421]'
                }`}
              >
                {ls.label}
              </button>
            ))}
          </div>
        </div>
      </StudioCategoryBar>

      {/* 4. Waveform Style, Accent Color & Speed Badge */}
      <StudioCategoryBar
        id="fx_vn_wave_color"
        title="Personnaliser l’onde sonore, sa couleur et le badge vitesse"
        summary={`Onde ${activeWaveLabel} · Couleur ${vn.accentColor.toUpperCase()}`}
        icon={AudioLines}
        isOpen={currentOpenId === 'fx_vn_wave_color'}
        onToggle={() => toggleCategory('fx_vn_wave_color')}
      >
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#1F2421]">
            <AudioLines className="w-3.5 h-3.5 text-[#1D4ED8]" />
            <span>Style d’onde sonore</span>
          </div>
          <div className="grid grid-cols-5 gap-1 p-1 rounded-full studio-well-inset text-[10.5px] font-semibold">
            {VOICE_NOTE_WAVE_STYLES.map((ws) => (
              <button
                key={ws.id}
                type="button"
                data-testid={`voice-note-wave-${ws.id}`}
                onClick={() => onChangeConfig({ waveStyle: ws.id })}
                className={`h-7 px-1 rounded-full cursor-pointer transition-all truncate ${
                  vn.waveStyle === ws.id
                    ? 'studio-pill-mint'
                    : 'text-[#4F5551] hover:text-[#1F2421]'
                }`}
              >
                {ws.label}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t border-[#E4E1D8] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1F2421]">
              <Palette className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
              <span>Couleur d’onde &amp; barre</span>
            </div>
            <button
              type="button"
              aria-pressed={vn.showSpeedBadge}
              onClick={() => onChangeConfig({ showSpeedBadge: !vn.showSpeedBadge })}
              className={`h-7 px-3 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                vn.showSpeedBadge ? 'studio-pill-mint' : 'studio-pill-raised text-[#565C58]'
              }`}
            >
              {vn.showSpeedBadge && <Check className="w-3 h-3 stroke-[2.5]" />}
              <span>Badge vitesse (1x)</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {VOICE_NOTE_ACCENT_SWATCHES.map((sw) => {
              const active = vn.accentColor.toUpperCase() === sw.hex.toUpperCase();
              return (
                <button
                  key={sw.hex}
                  type="button"
                  title={sw.label}
                  aria-label={`Couleur ${sw.label}`}
                  onClick={() => onChangeConfig({ accentColor: sw.hex })}
                  className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                    active
                      ? 'scale-110 border-[#2563EB] ring-2 ring-[#2563EB]/25'
                      : 'border-white/80 hover:scale-105'
                  }`}
                  style={{ backgroundColor: sw.hex }}
                />
              );
            })}

            <label
              title="Couleur personnalisée"
              className="w-7 h-7 rounded-full border-2 border-white shadow-sm cursor-pointer overflow-hidden relative flex items-center justify-center"
              style={{
                background:
                  'conic-gradient(from 0deg, #EF4444, #F59E0B, #10B981, #3B82F6, #8B5CF6, #EC4899, #EF4444)',
              }}
            >
              <input
                type="color"
                aria-label="Choisir une couleur personnalisée"
                value={vn.accentColor}
                onChange={(e) => onChangeConfig({ accentColor: e.target.value })}
                className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
              />
            </label>
          </div>
        </div>
      </StudioCategoryBar>
    </div>
  );
};
