import React from 'react';
import {
  ArrowLeftRight,
  Captions,
  Film,
  HelpCircle,
  Image as ImageIcon,
  LayoutTemplate,
  Music,
  Palette,
  Play,
  Settings,
  Sparkles,
  Type,
} from 'lucide-react';

export type StudioLeftToolId =
  | 'content'
  | 'media'
  | 'audio'
  | 'titles'
  | 'subtitles'
  | 'effects'
  | 'transitions'
  | 'animations'
  | 'backgrounds'
  | 'templates'
  | 'color'
  | 'layers'
  | 'presets_lut'
  | 'branding'
  | 'logo_overlay';

interface StudioLeftToolRailProps {
  activeTool: StudioLeftToolId;
  onSelectTool: (tool: StudioLeftToolId) => void;
  subtitleCount: number;
  allMediaCount: number;
  onOpenSettings?: () => void;
  onOpenHelp?: () => void;
}

interface ToolDef {
  id: StudioLeftToolId;
  label: string;
  title: string;
  testId?: string;
  count?: number;
  icon: React.ComponentType<{ className?: string }>;
}

const RAIL_TOOLS: ToolDef[] = [
  { id: 'media', label: 'Médias', title: 'Médias importés (M)', testId: 'studio-rail-media', icon: Film },
  { id: 'audio', label: 'Audio', title: 'Audio, musiques et effets sonores (A)', testId: 'studio-rail-audio', icon: Music },
  { id: 'titles', label: 'Textes', title: 'Textes et titres (T)', testId: 'studio-rail-titles', icon: Type },
  { id: 'subtitles', label: 'Sous-titres', title: 'Sous-titres SRT / VTT (S)', testId: 'studio-rail-subtitles', icon: Captions },
  { id: 'effects', label: 'Effets', title: 'Effets visuels (F)', testId: 'studio-jump-style-bg-btn', icon: Sparkles },
  { id: 'transitions', label: 'Transitions', title: 'Transitions entre plans', testId: 'studio-rail-transitions', icon: ArrowLeftRight },
  { id: 'animations', label: 'Anims', title: 'Animations d’entrée, boucle et sortie', testId: 'studio-rail-animations', icon: Play },
  { id: 'backgrounds', label: 'Fonds', title: 'Arrière-plans et textures', testId: 'studio-rail-backgrounds', icon: ImageIcon },
  { id: 'templates', label: 'Modèles', title: 'Modèles et scènes (Coran, Quiz, Note vocale)', testId: 'studio-jump-verses-audio-btn', icon: LayoutTemplate },
  { id: 'color', label: 'Couleur', title: 'Étalonnage et couleurs (C)', testId: 'studio-rail-color', icon: Palette },
];

export const StudioLeftToolRail: React.FC<StudioLeftToolRailProps> = ({
  activeTool,
  onSelectTool,
  subtitleCount,
  allMediaCount,
  onOpenSettings,
  onOpenHelp,
}) => {
  const isToolActive = (id: StudioLeftToolId) => {
    if (activeTool === id) return true;
    if (id === 'templates' && activeTool === 'content') return true;
    if (id === 'color' && activeTool === 'presets_lut') return true;
    if (id === 'effects' && (activeTool === 'branding' || activeTool === 'logo_overlay' || activeTool === 'layers')) return true;
    return false;
  };

  return (
    <>
      {/* Desktop 58px Vertical Tool Rail */}
      <aside
        data-testid="studio-left-tool-rail"
        aria-label="Barre d'outils du studio"
        className="hidden lg:flex lg:flex-col justify-between w-[58px] shrink-0 border-r border-[#23252d] bg-[#0d0e12] py-1.5 select-none overflow-y-auto no-scrollbar"
      >
        <div className="flex flex-col items-center gap-0.5 px-1">
          {RAIL_TOOLS.map((item) => {
            const Icon = item.icon;
            const active = isToolActive(item.id);
            const badgeCount =
              item.id === 'subtitles' && subtitleCount > 0
                ? subtitleCount
                : item.id === 'media' && allMediaCount > 0
                ? allMediaCount
                : undefined;

            return (
              <button
                key={item.id}
                type="button"
                data-testid={item.testId || `studio-rail-${item.id}`}
                aria-pressed={active}
                title={
                  typeof badgeCount === 'number'
                    ? `${item.title} (${badgeCount})`
                    : item.title
                }
                onClick={() => onSelectTool(item.id)}
                className={`relative w-full h-[50px] rounded-md flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#c8a45d]/14 text-[#dfc07a]'
                    : 'text-[#8c92a0] hover:text-[#f3f4f6] hover:bg-[#191b22]'
                }`}
              >
                <Icon className="w-[17px] h-[17px] shrink-0" />
                <span className="text-[9px] font-medium leading-none truncate max-w-[50px]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bottom Utility Actions */}
        <div className="flex flex-col items-center gap-0.5 px-1 pt-2 mt-2 border-t border-[#1e2028]">
          <button
            type="button"
            onClick={onOpenSettings}
            title="Paramètres du studio (Ctrl+K)"
            aria-label="Paramètres"
            className="w-full h-[44px] rounded-md flex flex-col items-center justify-center gap-1 text-[#8c92a0] hover:text-[#f3f4f6] hover:bg-[#191b22] cursor-pointer transition-colors"
          >
            <Settings className="w-[16px] h-[16px]" />
            <span className="text-[8.5px] font-medium leading-none">Réglages</span>
          </button>
          <button
            type="button"
            onClick={onOpenHelp}
            title="Aide et raccourcis clavier"
            aria-label="Aide"
            className="w-full h-[44px] rounded-md flex flex-col items-center justify-center gap-1 text-[#8c92a0] hover:text-[#f3f4f6] hover:bg-[#191b22] cursor-pointer transition-colors"
          >
            <HelpCircle className="w-[16px] h-[16px]" />
            <span className="text-[8.5px] font-medium leading-none">Aide</span>
          </button>
        </div>
      </aside>

      {/* Mobile Compact Horizontal Tool Bar */}
      <nav
        aria-label="Navigation rapide du studio"
        className="flex lg:hidden shrink-0 items-center gap-1 overflow-x-auto no-scrollbar px-2.5 py-1.5 border-b border-[#23252d] bg-[#0d0e12]"
      >
        {RAIL_TOOLS.map((item) => {
          const Icon = item.icon;
          const active = isToolActive(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTool(item.id)}
              className={`h-8 px-2.5 rounded-md inline-flex items-center gap-1.5 text-[11px] font-medium cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#c8a45d]/16 text-[#dfc07a] border border-[#c8a45d]/40'
                  : 'text-[#9ca3b0] hover:text-[#f3f4f6] hover:bg-[#1a1c23] border border-transparent'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
