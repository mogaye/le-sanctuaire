import React, { useMemo, useState } from 'react';
import {
  Cpu,
  Gauge,
  Keyboard,
  Search,
  Trash2,
  X,
} from 'lucide-react';

interface ShortcutCommand {
  id: string;
  label: string;
  category: string;
  keys: string;
  onRun?: () => void;
}

interface StudioDaVinciShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
  proxyScalePct: 100 | 75 | 50;
  onChangeProxyScale: (pct: 100 | 75 | 50) => void;
  onClearPreviewCache: () => void;
  commands: ShortcutCommand[];
}

export const StudioDaVinciShortcutsModal: React.FC<StudioDaVinciShortcutsModalProps> = ({
  isOpen,
  onClose,
  proxyScalePct,
  onChangeProxyScale,
  onClearPreviewCache,
  commands,
}) => {
  const [query, setQuery] = useState('');
  const [cacheCleared, setCacheCleared] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.keys.toLowerCase().includes(q)
    );
  }, [commands, query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[10090] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        data-testid="dv-shortcuts-modal"
        className="w-full max-w-2xl max-h-[82vh] rounded-xl bg-[#1b1d22] border border-[#30343d] shadow-2xl flex flex-col overflow-hidden text-[#e4e7ec]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-[#2b2e35] flex items-center justify-between bg-[#16181c]">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-[#e04f3e]" />
            <h3 className="text-sm font-semibold">Commandes rapides, Raccourcis & Performances</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="w-7 h-7 rounded flex items-center justify-center text-[#9ca3af] hover:text-white hover:bg-[#282b33] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Performance / Proxy controls */}
        <div className="px-4 py-3 border-b border-[#2b2e35] bg-[#181a1f] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-[#60a5fa]" />
            <span className="text-xs font-medium text-[#d1d5db]">Résolution Proxy montage :</span>
            <div className="flex items-center gap-1 p-0.5 rounded bg-[#121316] border border-[#2a2d34]">
              {([100, 75, 50] as const).map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => onChangeProxyScale(pct)}
                  className={`px-2 py-1 rounded text-[11px] font-mono font-semibold cursor-pointer ${
                    proxyScalePct === pct
                      ? 'bg-[#e04f3e] text-white'
                      : 'text-[#9ca3af] hover:text-white'
                  }`}
                >
                  {pct === 100 ? '100% (Orig)' : `${pct}% (Rapide)`}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#22c55e]/15 text-[#86efac] text-[10px] font-mono">
              <Cpu className="w-3 h-3" />
              GPU Actif
            </span>
            <button
              type="button"
              onClick={() => {
                onClearPreviewCache();
                setCacheCleared(true);
                setTimeout(() => setCacheCleared(false), 1800);
              }}
              className="px-2.5 py-1 rounded bg-[#262932] hover:bg-[#313540] border border-[#363a45] text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>{cacheCleared ? 'Cache vidé' : 'Vider le cache'}</span>
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-[#2b2e35]">
          <div className="relative">
            <Search className="w-4 h-4 text-[#7c8492] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher une commande ou un raccourci..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#121316] border border-[#30343d] text-xs text-white placeholder:text-[#6b7280] focus:outline-none focus:border-[#e04f3e]"
            />
          </div>
        </div>

        {/* Command list */}
        <div className="flex-1 overflow-y-auto no-scrollbar divide-y divide-[#262931] p-2">
          {filtered.map((cmd) => (
            <button
              key={cmd.id}
              type="button"
              onClick={() => {
                cmd.onRun?.();
                onClose();
              }}
              className="w-full px-3 py-2 rounded-lg hover:bg-[#252830] flex items-center justify-between gap-3 text-left cursor-pointer transition-colors"
            >
              <div className="min-w-0">
                <div className="text-xs font-medium text-[#e5e7eb] truncate">{cmd.label}</div>
                <div className="text-[10px] text-[#7c8492]">{cmd.category}</div>
              </div>
              <kbd className="px-2 py-0.5 rounded bg-[#121316] border border-[#343841] text-[10px] font-mono text-[#d1d5db] shrink-0">
                {cmd.keys}
              </kbd>
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="py-10 text-center text-xs text-[#7c8492]">
              Aucune commande ne correspond à « {query} ».
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
