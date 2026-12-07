import React from 'react';
import { Check, Palette, Sparkles } from 'lucide-react';
import {
  VOICE_NOTE_ACCENT_SWATCHES,
  VOICE_NOTE_THEMES,
  VoiceNoteConfig,
  VoiceNoteThemeId,
} from '../../utils/voiceNoteUtils';

interface VoiceNoteDesignPanelProps {
  config: VoiceNoteConfig;
  onChangeConfig: (patch: Partial<VoiceNoteConfig>) => void;
}

export const VoiceNoteDesignPanel: React.FC<VoiceNoteDesignPanelProps> = ({
  config,
  onChangeConfig,
}) => {
  return (
    <div className="space-y-5" data-testid="voice-note-design-panel">
      {/* Theme Presets */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#1F2421]">
            <Sparkles className="w-3.5 h-3.5 text-[#1B573E] shrink-0" />
            <span>Style de Note Audio</span>
          </div>
          <span className="text-[11px] font-mono font-semibold text-[#565C58]">
            {VOICE_NOTE_THEMES.length} styles
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {VOICE_NOTE_THEMES.map((theme) => {
            const active = config.themeId === theme.id;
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
                {/* Mini Theme Preview */}
                <div
                  className="w-12 h-10 rounded-xl shrink-0 border border-black/10 flex flex-col items-center justify-center px-1.5 gap-1 overflow-hidden"
                  style={{
                    backgroundColor:
                      theme.id === 'transparent_glass' ? '#1E293B' : theme.bgColor,
                  }}
                >
                  <div
                    className="w-7 h-1 rounded-full opacity-70"
                    style={{
                      backgroundColor:
                        theme.id === 'transparent_glass' ? '#FFFFFF' : theme.messageColor,
                    }}
                  />
                  <div className="flex items-center gap-0.5 w-8">
                    <span
                      className="w-0.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: theme.defaultAccentColor }}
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
                  <div className="text-xs font-bold text-[#1F2421] truncate flex items-center gap-1.5">
                    <span className="truncate">{theme.name}</span>
                  </div>
                  <div className="text-[10.5px] text-[#565C58] line-clamp-1 mt-0.5">
                    {theme.subtitle}
                  </div>
                </div>

                {active && (
                  <span className="w-5 h-5 rounded-full bg-white/85 flex items-center justify-center shadow-sm shrink-0">
                    <Check className="w-3 h-3 text-[#13251D] stroke-[2.75]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Accent Color + Speed Badge Toggle */}
      <div className="pt-4 border-t border-[#D4D1C8] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#1F2421]">
            <Palette className="w-3.5 h-3.5 text-[#1B573E] shrink-0" />
            <span>Couleur d’onde & barre</span>
          </div>
          <button
            type="button"
            aria-pressed={config.showSpeedBadge}
            onClick={() => onChangeConfig({ showSpeedBadge: !config.showSpeedBadge })}
            className={`h-7 px-3 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
              config.showSpeedBadge ? 'studio-pill-mint' : 'studio-pill-raised text-[#565C58]'
            }`}
          >
            {config.showSpeedBadge && <Check className="w-3 h-3 stroke-[2.5]" />}
            <span>Badge vitesse (1x)</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {VOICE_NOTE_ACCENT_SWATCHES.map((sw) => {
            const active = config.accentColor.toUpperCase() === sw.hex.toUpperCase();
            return (
              <button
                key={sw.hex}
                type="button"
                title={sw.label}
                aria-label={`Couleur ${sw.label}`}
                onClick={() => onChangeConfig({ accentColor: sw.hex })}
                className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                  active
                    ? 'scale-110 border-[#1B573E] ring-2 ring-[#1B573E]/25'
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
              value={config.accentColor}
              onChange={(e) => onChangeConfig({ accentColor: e.target.value })}
              className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
            />
          </label>
        </div>
      </div>
    </div>
  );
};
