import React from 'react';
import {
  ArrowLeftRight,
  AudioLines,
  BookOpen,
  Captions,
  Clock,
  Film,
  Image as ImageIcon,
  Layers,
  Palette,
  Play,
  Sliders,
  Sparkles,
  Star,
  Upload,
  Wand2,
} from 'lucide-react';

export type StudioLeftToolId =
  | 'content'
  | 'media'
  | 'model_text'
  | 'color'
  | 'effects'
  | 'subtitles'
  | 'logo_overlay'
  | 'audio_pace'
  | 'presets_lut'
  | 'transitions'
  | 'animations'
  | 'my_media'
  | 'library'
  | 'favorites'
  | 'recent';

interface StudioLeftToolRailProps {
  activeTool: StudioLeftToolId;
  onSelectTool: (tool: StudioLeftToolId) => void;
  subtitleCount: number;
  allMediaCount: number;
  customMediaCount: number;
  favoritesCount: number;
}

interface ToolDef {
  id: StudioLeftToolId;
  label: string;
  shortcut?: string;
  testId?: string;
  badge?: number;
  icon: React.ComponentType<{ className?: string }>;
}

export const StudioLeftToolRail: React.FC<StudioLeftToolRailProps> = ({
  activeTool,
  onSelectTool,
  subtitleCount,
  allMediaCount,
  customMediaCount,
  favoritesCount,
}) => {
  const groups: Array<{ title: string; items: ToolDef[] }> = [
    {
      title: 'Workspace',
      items: [
        {
          id: 'content',
          label: 'Contenu',
          shortcut: 'V',
          testId: 'studio-jump-verses-audio-btn',
          icon: BookOpen,
        },
        {
          id: 'media',
          label: 'Média',
          shortcut: 'M',
          badge: allMediaCount > 0 ? allMediaCount : undefined,
          testId: 'studio-rail-media',
          icon: Film,
        },
        {
          id: 'model_text',
          label: 'Modèle & Texte',
          shortcut: 'T',
          testId: 'studio-jump-style-bg-btn',
          icon: Layers,
        },
        {
          id: 'color',
          label: 'Couleur',
          shortcut: 'C',
          icon: Palette,
        },
        {
          id: 'effects',
          label: 'Effets',
          shortcut: 'F',
          icon: Sparkles,
        },
        {
          id: 'subtitles',
          label: 'Sous-titres',
          shortcut: 'S',
          badge: subtitleCount > 0 ? subtitleCount : undefined,
          icon: Captions,
        },
        {
          id: 'logo_overlay',
          label: 'Logo & Overlay',
          icon: ImageIcon,
        },
        {
          id: 'audio_pace',
          label: 'Audio & Rythme',
          icon: AudioLines,
        },
      ],
    },
    {
      title: 'Créatif',
      items: [
        {
          id: 'presets_lut',
          label: 'Presets / LUTs',
          shortcut: 'E',
          icon: Wand2,
        },
        {
          id: 'transitions',
          label: 'Transitions',
          icon: ArrowLeftRight,
        },
        {
          id: 'animations',
          label: 'Animations',
          icon: Play,
        },
      ],
    },
    {
      title: 'Assets',
      items: [
        {
          id: 'my_media',
          label: 'Mes médias',
          badge: customMediaCount > 0 ? customMediaCount : undefined,
          icon: Upload,
        },
        {
          id: 'library',
          label: 'Bibliothèque',
          icon: Sliders,
        },
        {
          id: 'favorites',
          label: 'Favoris',
          badge: favoritesCount > 0 ? favoritesCount : undefined,
          icon: Star,
        },
        {
          id: 'recent',
          label: 'Récents',
          icon: Clock,
        },
      ],
    },
  ];

  const mobileFlatItems: ToolDef[] = [
    ...groups[0].items.slice(0, 6),
    groups[1].items[0],
    groups[2].items[0],
    groups[2].items[1],
  ];

  return (
    <>
      {/* Desktop Vertical Tool Rail */}
      <aside
        data-testid="studio-left-tool-rail"
        aria-label="Barre d'outils du studio"
        className="hidden lg:flex lg:flex-col w-[166px] shrink-0 border-r border-[#CECBC2] bg-[#EAE8E1]/90 overflow-y-auto no-scrollbar px-2 py-2.5 space-y-3"
      >
        {groups.map((grp) => (
          <div key={grp.title} className="space-y-1">
            <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-[#6D736E]">
              {grp.title}
            </div>
            <div className="space-y-0.5">
              {grp.items.map((item) => {
                const Icon = item.icon;
                const active = activeTool === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={item.testId || `studio-rail-${item.id}`}
                    aria-pressed={active}
                    onClick={() => onSelectTool(item.id)}
                    className={`w-full h-8 px-2 rounded-xl flex items-center justify-between gap-1.5 text-[11.5px] font-semibold cursor-pointer transition-all ${
                      active
                        ? 'studio-pill-mint'
                        : 'text-[#3B413D] hover:bg-white/75 hover:text-[#1F2421]'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Icon
                        className={`w-3.5 h-3.5 shrink-0 ${
                          active ? 'text-white' : 'text-[#1D4ED8]'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' ? (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[9.5px] font-mono font-bold tabular-nums shrink-0 ${
                          active
                            ? 'bg-white/25 text-white'
                            : 'bg-[#EFF6FF] text-[#1D4ED8]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    ) : item.shortcut ? (
                      <span
                        className={`w-4 h-4 rounded text-[9px] font-mono font-bold flex items-center justify-center shrink-0 ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-[#DFDDD5] text-[#565C58]'
                        }`}
                      >
                        {item.shortcut}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </aside>

      {/* Mobile Compact Horizontal Tool Bar */}
      <nav
        aria-label="Navigation rapide du studio"
        className="flex lg:hidden shrink-0 items-center gap-1.5 overflow-x-auto no-scrollbar px-3 py-1.5 border-b border-[#CECBC2] bg-[#EAE8E1]/95"
      >
        {mobileFlatItems.map((item) => {
          const Icon = item.icon;
          const active = activeTool === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTool(item.id)}
              className={`h-7 px-2.5 rounded-full inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-all ${
                active
                  ? 'studio-pill-mint'
                  : 'studio-pill-raised text-[#3B413D]'
              }`}
            >
              <Icon
                className={`w-3 h-3 shrink-0 ${
                  active ? 'text-white' : 'text-[#1D4ED8]'
                }`}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
