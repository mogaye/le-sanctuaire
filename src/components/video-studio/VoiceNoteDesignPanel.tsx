import React, { useState } from 'react';
import {
  AudioLines,
  Check,
  Eye,
  EyeOff,
  Image as ImageIcon,
  LayoutTemplate,
  Move,
  Palette,
  RotateCcw,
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
  VOICE_NOTE_PLAYER_BUTTON_STYLES,
  VOICE_NOTE_THEMES,
  VOICE_NOTE_WAVE_STYLES,
  VoiceNoteConfig,
  VoiceNoteThemeId,
  normalizeVoiceNoteConfig,
} from '../../utils/voiceNoteUtils';
import {
  CanvasElementTransform,
  StudioCanvasElementId,
  StudioCanvasElementsConfig,
  getStudioCanvasElementDescriptors,
  hasModifiedCanvasElements,
  normalizeCanvasElementsConfig,
} from '../../utils/studioCanvasElements';
import { StudioCategoryBar } from './StudioCategoryAccordion';

interface VoiceNoteDesignPanelProps {
  config: VoiceNoteConfig;
  onChangeConfig: (patch: Partial<VoiceNoteConfig>) => void;
  isUsingMediaBackdrop?: boolean;
  customMediaCount?: number;
  onUseCustomMedia?: () => void;
  onImportMedia?: () => void;
  showSoundBar?: boolean;
  onToggleSoundBar?: () => void;
  openCategoryId?: string | null;
  onToggleCategory?: (id: string) => void;
  canvasElements?: StudioCanvasElementsConfig;
  isCanvasEditMode?: boolean;
  onToggleCanvasEditMode?: () => void;
  onUpdateCanvasElement?: (
    id: StudioCanvasElementId,
    patch: Partial<CanvasElementTransform>
  ) => void;
  onResetCanvasElements?: () => void;
  selectedCanvasElementId?: StudioCanvasElementId | 'subtitles' | null;
  onSelectCanvasElement?: (id: StudioCanvasElementId | 'subtitles' | null) => void;
}

export const VoiceNoteDesignPanel: React.FC<VoiceNoteDesignPanelProps> = ({
  config,
  onChangeConfig,
  isUsingMediaBackdrop = true,
  customMediaCount = 0,
  onUseCustomMedia,
  onImportMedia,
  showSoundBar = true,
  onToggleSoundBar,
  openCategoryId,
  onToggleCategory,
  canvasElements,
  isCanvasEditMode = false,
  onToggleCanvasEditMode,
  onUpdateCanvasElement,
  onResetCanvasElements,
  selectedCanvasElementId = null,
  onSelectCanvasElement,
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
  const normCanvasEls = normalizeCanvasElementsConfig(canvasElements);
  const hasMovedOrHidden = hasModifiedCanvasElements(normCanvasEls);
  const elementDescriptors = getStudioCanvasElementDescriptors({
    mode: 'voice_note',
    voiceNoteLayoutStyle: vn.layoutStyle,
    voiceNoteTextPosition: vn.textPosition,
    hasVoiceHeader: Boolean(vn.headerLabel?.trim()),
    hasVoiceFooter: Boolean(vn.footerLabel?.trim()),
    hasVoiceMessage: Boolean(vn.messageText?.trim()) || vn.audioSource === 'quran',
    hasWatermarkOrLogo: true,
  });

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
        <div className="grid grid-cols-2 gap-2 max-h-[300px] overflow-y-auto no-scrollbar pr-0.5 py-0.5">
          {VOICE_NOTE_THEMES.map((theme) => {
            const active = vn.themeId === theme.id;
            const previewBg = theme.isPhotoBackdrop
              ? theme.isDark
                ? 'radial-gradient(circle at 75% 24%, rgba(245, 158, 11, 0.25) 0%, transparent 50%), linear-gradient(145deg, #162235 0%, #0B1320 60%, #1E293B 100%)'
                : 'radial-gradient(circle at 75% 24%, rgba(56, 189, 248, 0.22) 0%, transparent 50%), linear-gradient(145deg, #E2E8F0 0%, #CBD5E1 55%, #F1F5F9 100%)'
              : theme.bgGradientTo
              ? `linear-gradient(145deg, ${theme.bgColor} 0%, ${theme.bgGradientTo} 100%)`
              : theme.bgColor;

            return (
              <button
                key={theme.id}
                type="button"
                data-testid={`voice-note-theme-${theme.id}`}
                title={theme.subtitle}
                onClick={() =>
                  onChangeConfig({
                    themeId: theme.id as VoiceNoteThemeId,
                    accentColor: theme.defaultAccentColor,
                  })
                }
                style={{ background: previewBg }}
                className={`group relative aspect-[16/10] rounded-xl overflow-hidden text-left cursor-pointer transition-all border-0 p-0 ${
                  active
                    ? 'ring-[2.5px] ring-[#2563EB] shadow-md'
                    : 'opacity-95 hover:opacity-100 hover:scale-[1.015]'
                }`}
              >
                {/* In-Video Sample Message + Live Waveform */}
                <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 px-2.5 pb-4">
                  <div
                    className="text-[8.5px] font-bold truncate max-w-full text-center"
                    style={{ color: theme.messageColor }}
                  >
                    Rappel du vendredi
                  </div>
                  <div className="flex items-center gap-1.5 w-full max-w-[84%]">
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0 flex items-center justify-center gap-[1.5px]"
                      style={{
                        backgroundColor: `${theme.defaultAccentColor}26`,
                        boxShadow: theme.neonGlow
                          ? `0 0 6px ${theme.defaultAccentColor}`
                          : undefined,
                      }}
                    >
                      <span
                        className="w-[1.5px] h-1.5 rounded-full"
                        style={{ backgroundColor: theme.defaultAccentColor }}
                      />
                      <span
                        className="w-[1.5px] h-1.5 rounded-full"
                        style={{ backgroundColor: theme.defaultAccentColor }}
                      />
                    </span>
                    <div className="flex items-center gap-[2px] flex-1 h-4">
                      {[0.45, 0.9, 0.65, 1, 0.55, 0.85, 0.45, 0.75, 0.5].map((h, i) => (
                        <span
                          key={i}
                          className="flex-1 rounded-full"
                          style={{
                            height: `${Math.round(h * 13)}px`,
                            backgroundColor:
                              i < 5 ? theme.defaultAccentColor : theme.unplayedWaveColor,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {theme.isPhotoBackdrop && (
                  <span
                    className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded text-[7.5px] font-bold uppercase tracking-wider bg-black/45 text-white/90"
                  >
                    Photo
                  </span>
                )}

                {/* Bottom Name Overlay */}
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 px-2 py-1 flex items-center justify-between gap-1"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(4, 8, 14, 0.90) 0%, rgba(4, 8, 14, 0.40) 70%, transparent 100%)',
                  }}
                >
                  <span className="text-[10px] font-semibold text-white truncate drop-shadow">
                    {theme.name}
                  </span>
                  {active && (
                    <span className="w-4 h-4 rounded-full bg-[#2563EB] text-white flex items-center justify-center shrink-0 shadow">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                </div>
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

        {onUpdateCanvasElement && (
          <div className="pt-2 border-t border-[#E4E1D8] space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#1F2421]">
                <Move className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <span>Positionnement libre (X / Y)</span>
              </div>
              <div className="flex items-center gap-1.5">
                {onToggleCanvasEditMode && (
                  <button
                    type="button"
                    data-testid="vn-design-toggle-drag-btn"
                    aria-pressed={isCanvasEditMode}
                    onClick={onToggleCanvasEditMode}
                    className={`h-6 px-2.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer transition-all ${
                      isCanvasEditMode
                        ? 'studio-pill-mint'
                        : 'studio-pill-raised text-[#1D4ED8]'
                    }`}
                  >
                    <Move className="w-3 h-3" />
                    <span>{isCanvasEditMode ? 'Terminer' : 'Glisser sur la vidéo'}</span>
                  </button>
                )}
                {hasMovedOrHidden && onResetCanvasElements && (
                  <button
                    type="button"
                    data-testid="vn-design-reset-pos-btn"
                    onClick={onResetCanvasElements}
                    className="h-6 px-2 rounded-full studio-pill-raised text-[10px] font-bold text-[#1D4ED8] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-2.5 h-2.5" />
                    <span>Tout remettre</span>
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              {elementDescriptors.map((desc) => {
                const tr = normCanvasEls[desc.id];
                const isSelected = selectedCanvasElementId === desc.id;
                const isMoved = tr.offsetX !== 0 || tr.offsetY !== 0;
                return (
                  <div
                    key={desc.id}
                    onClick={() => onSelectCanvasElement?.(desc.id)}
                    className={`p-2 rounded-xl transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white ring-1 ring-[#2563EB]'
                        : 'bg-white/75 hover:bg-white ring-1 ring-[#DFDDD5]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#1F2421] truncate">
                        {desc.label}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        {isMoved && (
                          <button
                            type="button"
                            title={`Recentrer ${desc.label}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onUpdateCanvasElement(desc.id, { offsetX: 0, offsetY: 0 });
                            }}
                            className="w-5 h-5 rounded-full bg-[#F3F1EA] hover:bg-[#E2DFD5] text-[#4F5551] flex items-center justify-center cursor-pointer"
                          >
                            <RotateCcw className="w-2.5 h-2.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          title={tr.visible ? 'Masquer' : 'Afficher'}
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdateCanvasElement(desc.id, { visible: !tr.visible });
                          }}
                          className={`w-5 h-5 rounded-full flex items-center justify-center cursor-pointer ${
                            tr.visible
                              ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                              : 'bg-[#FEE2E2] text-[#B91C1C]'
                          }`}
                        >
                          {tr.visible ? <Eye className="w-2.5 h-2.5" /> : <EyeOff className="w-2.5 h-2.5" />}
                        </button>
                      </div>
                    </div>
                    {tr.visible && (
                      <div
                        className="mt-1.5 grid grid-cols-2 gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <label className="block space-y-0.5">
                          <div className="flex justify-between text-[9.5px] font-semibold text-[#565C58]">
                            <span>X</span>
                            <span className="font-mono text-[#1F2421]">
                              {tr.offsetX > 0 ? `+${tr.offsetX}%` : `${tr.offsetX}%`}
                            </span>
                          </div>
                          <input
                            type="range"
                            min={-92}
                            max={92}
                            step={0.5}
                            value={tr.offsetX}
                            aria-label={`Position X ${desc.label}`}
                            onChange={(e) =>
                              onUpdateCanvasElement(desc.id, { offsetX: Number(e.target.value) })
                            }
                            className="w-full studio-range-mint cursor-pointer"
                          />
                        </label>
                        <label className="block space-y-0.5">
                          <div className="flex justify-between text-[9.5px] font-semibold text-[#565C58]">
                            <span>Y</span>
                            <span className="font-mono text-[#1F2421]">
                              {tr.offsetY > 0 ? `+${tr.offsetY}%` : `${tr.offsetY}%`}
                            </span>
                          </div>
                          <input
                            type="range"
                            min={-92}
                            max={92}
                            step={0.5}
                            value={tr.offsetY}
                            aria-label={`Position Y ${desc.label}`}
                            onChange={(e) =>
                              onUpdateCanvasElement(desc.id, { offsetY: Number(e.target.value) })
                            }
                            className="w-full studio-range-mint cursor-pointer"
                          />
                        </label>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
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
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#1F2421]">
              <AudioLines className="w-3.5 h-3.5 text-[#1D4ED8]" />
              <span>Modèles de barre son ({VOICE_NOTE_WAVE_STYLES.length})</span>
            </div>
            {onToggleSoundBar && (
              <button
                type="button"
                data-testid="voice-note-toggle-soundbar-btn"
                aria-pressed={showSoundBar}
                onClick={onToggleSoundBar}
                className={`h-6 px-2.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer transition-all ${
                  showSoundBar
                    ? 'studio-pill-mint'
                    : 'bg-[#FEE2E2] text-[#B91C1C] ring-1 ring-[#FCA5A5]'
                }`}
              >
                <span>{showSoundBar ? 'Barre visible' : 'Barre masquée'}</span>
              </button>
            )}
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-[10.5px] font-semibold">
            {VOICE_NOTE_WAVE_STYLES.map((ws) => {
              const active = vn.waveStyle === ws.id;
              return (
                <button
                  key={ws.id}
                  type="button"
                  data-testid={`voice-note-wave-${ws.id}`}
                  onClick={() => {
                    onChangeConfig({ waveStyle: ws.id });
                    if (!showSoundBar && onToggleSoundBar) {
                      onToggleSoundBar();
                    }
                  }}
                  className={`px-2 py-1.5 rounded-xl cursor-pointer transition-all flex flex-col items-center justify-center gap-0.5 leading-tight ${
                    active
                      ? 'studio-pill-mint shadow-sm'
                      : 'bg-white/80 hover:bg-white text-[#3F4541] ring-1 ring-[#D4D1C8]'
                  }`}
                >
                  <span className="truncate max-w-full">{ws.label}</span>
                  {ws.tag && (
                    <span
                      className={`text-[8.5px] font-bold uppercase tracking-wider ${
                        active ? 'text-white/90' : 'text-[#6D28D9]'
                      }`}
                    >
                      {ws.tag}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-2 border-t border-[#E4E1D8] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1F2421]">
              <Palette className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
              <span>Couleur &amp; options lecteur</span>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                data-testid="voice-note-toggle-chrome-btn"
                aria-pressed={vn.showPlayerChrome}
                onClick={() => onChangeConfig({ showPlayerChrome: !vn.showPlayerChrome })}
                title="Afficher ou masquer le bouton pause et le minuteur pour ne garder que la barre son"
                className={`h-7 px-2.5 rounded-full text-[10.5px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-all ${
                  !vn.showPlayerChrome
                    ? 'studio-pill-mint'
                    : 'studio-pill-raised text-[#565C58]'
                }`}
              >
                {!vn.showPlayerChrome && <Check className="w-3 h-3 stroke-[2.5]" />}
                <span>Onde seule</span>
              </button>
              <button
                type="button"
                aria-pressed={vn.showSpeedBadge}
                onClick={() => onChangeConfig({ showSpeedBadge: !vn.showSpeedBadge })}
                className={`h-7 px-2.5 rounded-full text-[10.5px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-all ${
                  vn.showSpeedBadge ? 'studio-pill-mint' : 'studio-pill-raised text-[#565C58]'
                }`}
              >
                {vn.showSpeedBadge && <Check className="w-3 h-3 stroke-[2.5]" />}
                <span>1x</span>
              </button>
            </div>
          </div>

          {vn.showPlayerChrome && (
            <div className="space-y-1">
              <span className="text-[10.5px] font-semibold text-[#565C58]">
                Style du bouton lecteur
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-full studio-well-inset text-[10.5px] font-semibold">
                {VOICE_NOTE_PLAYER_BUTTON_STYLES.map((pb) => (
                  <button
                    key={pb.id}
                    type="button"
                    data-testid={`voice-note-player-btn-${pb.id}`}
                    onClick={() => onChangeConfig({ playerButtonStyle: pb.id })}
                    className={`h-7 px-1.5 rounded-full cursor-pointer transition-all truncate ${
                      vn.playerButtonStyle === pb.id
                        ? 'studio-pill-mint'
                        : 'text-[#4F5551] hover:text-[#1F2421]'
                    }`}
                  >
                    {pb.label}
                  </button>
                ))}
              </div>
            </div>
          )}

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
