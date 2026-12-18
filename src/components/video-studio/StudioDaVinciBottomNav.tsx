import React from 'react';
import {
  AudioLines,
  FolderOpen,
  Gauge,
  Keyboard,
  Moon,
  Palette,
  Rocket,
  Scissors,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Type,
} from 'lucide-react';

export type StudioWorkspacePage =
  | 'media'
  | 'cut'
  | 'edit'
  | 'titles_fx'
  | 'color'
  | 'audio'
  | 'deliver';

interface StudioDaVinciBottomNavProps {
  activePage: StudioWorkspacePage;
  onSelectPage: (page: StudioWorkspacePage) => void;
  proxyScalePct: 100 | 75 | 50;
  onCycleProxyScale: () => void;
  isLightTheme: boolean;
  onToggleTheme: () => void;
  onOpenShortcuts: () => void;
  onOpenProjects: () => void;
  savedLabel: string | null;
}

const WORKSPACE_PAGES: Array<{
  id: StudioWorkspacePage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'media', label: 'Média', icon: FolderOpen },
  { id: 'cut', label: 'Cut', icon: Scissors },
  { id: 'edit', label: 'Montage', icon: SlidersHorizontal },
  { id: 'titles_fx', label: 'Textes & FX', icon: Type },
  { id: 'color', label: 'Couleur', icon: Palette },
  { id: 'audio', label: 'Audio', icon: AudioLines },
  { id: 'deliver', label: 'Export', icon: Rocket },
];

/**
 * Ultra-thin bottom workspace switcher matching the DaVinci Resolve Studio footer bar.
 */
export const StudioDaVinciBottomNav: React.FC<StudioDaVinciBottomNavProps> = ({
  activePage,
  onSelectPage,
  proxyScalePct,
  onCycleProxyScale,
  isLightTheme,
  onToggleTheme,
  onOpenShortcuts,
  onOpenProjects,
  savedLabel,
}) => {
  return (
    <footer
      data-testid="dv-bottom-workspace-nav"
      className="shrink-0 h-[32px] bg-[#1e1f24] border-t border-[#121316] px-3 flex items-center justify-between gap-2 select-none text-[#a8aeb9]"
    >
      {/* Left: Brand badge */}
      <div className="hidden md:flex items-center gap-2 min-w-0 shrink-0">
        <span className="w-2 h-2 rounded-full bg-[#df5343]" />
        <span className="text-[11px] font-medium tracking-tight text-[#d8dce3] whitespace-nowrap">
          Le Sanctuaire Studio
        </span>
        {savedLabel && (
          <span className="text-[9.5px] text-[#6f7582] font-mono hidden xl:inline truncate max-w-[140px]">
            • {savedLabel}
          </span>
        )}
      </div>

      {/* Center: Quiet DaVinci Icon Page Switcher */}
      <nav
        aria-label="Espaces de travail du studio"
        className="flex items-center justify-center gap-1 mx-auto overflow-x-auto no-scrollbar h-full"
      >
        {WORKSPACE_PAGES.map((pg) => {
          const Icon = pg.icon;
          const active = activePage === pg.id;
          return (
            <button
              key={pg.id}
              type="button"
              data-testid={`dv-page-${pg.id}`}
              aria-pressed={active}
              onClick={() => onSelectPage(pg.id)}
              title={pg.label}
              className={`relative h-full px-3.5 sm:px-5 inline-flex items-center gap-1.5 text-[10.5px] font-medium cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'text-[#f3f5f8]'
                  : 'text-[#7e8491] hover:text-[#cfd4de]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#df5343]' : ''}`} />
              <span className="hidden xl:inline">{pg.label}</span>
              {active && (
                <span className="absolute inset-x-1 bottom-0 h-[2px] bg-[#df5343]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Right: Proxy, Shortcuts, Theme, Projects */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onCycleProxyScale}
          title="Résolution Proxy de prévisualisation (l'export reste en qualité originale)"
          className={`h-6 px-2 rounded inline-flex items-center gap-1 text-[10px] font-mono font-semibold cursor-pointer transition-colors ${
            proxyScalePct < 100
              ? 'bg-[#2563eb]/25 text-[#93c5fd] border border-[#3b82f6]/40'
              : 'text-[#8e95a3] hover:text-white hover:bg-[#23262d]'
          }`}
        >
          <Gauge className="w-3 h-3" />
          <span className="hidden sm:inline">Proxy</span>
          <span>{proxyScalePct}%</span>
        </button>

        <button
          type="button"
          onClick={onOpenShortcuts}
          title="Raccourcis clavier & commandes rapides (Ctrl+K)"
          aria-label="Raccourcis clavier"
          className="w-6 h-6 rounded flex items-center justify-center text-[#8e95a3] hover:text-white hover:bg-[#23262d] cursor-pointer"
        >
          <Keyboard className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          title={isLightTheme ? 'Passer en mode sombre studio' : 'Passer en mode clair'}
          aria-label="Changer le thème du studio"
          className="w-6 h-6 rounded flex items-center justify-center text-[#8e95a3] hover:text-white hover:bg-[#23262d] cursor-pointer"
        >
          {isLightTheme ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
        </button>

        <button
          type="button"
          onClick={onOpenProjects}
          title="Gestionnaire de projets et brouillons"
          aria-label="Projets"
          className="hidden sm:flex w-6 h-6 rounded items-center justify-center text-[#8e95a3] hover:text-white hover:bg-[#23262d] cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
        </button>
      </div>
    </footer>
  );
};
