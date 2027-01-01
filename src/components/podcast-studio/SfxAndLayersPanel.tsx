import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2, Volume2 } from 'lucide-react';
import {
  AMBIENT_SOUND_CATEGORIES,
  AMBIENT_SOUND_PRESETS,
  AmbientSoundCategory,
  AmbientSoundPresetId,
} from '../../utils/studioAmbientAudio';
import { PodcastStackedLayer } from '../../utils/podcastAudioEngine';

interface SfxAndLayersPanelProps {
  stackedLayers: PodcastStackedLayer[];
  onChangeStackedLayers: (next: PodcastStackedLayer[]) => void;
}

export const SfxAndLayersPanel: React.FC<SfxAndLayersPanelProps> = ({
  stackedLayers,
  onChangeStackedLayers,
}) => {
  const [layerCat, setLayerCat] = useState<'all' | AmbientSoundCategory>('all');
  const [layerQuery, setLayerQuery] = useState('');

  const filteredLayers = useMemo(() => {
    const q = layerQuery.trim().toLowerCase();
    return AMBIENT_SOUND_PRESETS.filter((a) => {
      if (layerCat !== 'all' && a.category !== layerCat) return false;
      if (!q) return true;
      return a.label.toLowerCase().includes(q) || a.description.toLowerCase().includes(q);
    }).slice(0, 24);
  }, [layerCat, layerQuery]);

  const handleAddLayer = (id: AmbientSoundPresetId, label: string) => {
    if (stackedLayers.some((l) => l.ambientId === id)) return;
    onChangeStackedLayers([
      ...stackedLayers,
      {
        id: `lay_${Date.now()}_${id}`,
        ambientId: id,
        label,
        volumePct: 16,
        enabled: true,
      },
    ]);
  };

  return (
    <div className="space-y-4 pt-6 border-t border-neutral-900/[0.06]">
      <div>
        <h4 className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
          Couches atmosphériques empilables
          {stackedLayers.length > 0 ? ` (${stackedLayers.length})` : ''}
        </h4>
        <p className="text-[11px] text-neutral-400 mt-0.5">
          Superposez plusieurs textures et environnements avec volume individuel.
        </p>
      </div>

      {/* Active stacked layers */}
      {stackedLayers.length > 0 && (
        <div className="space-y-2">
          {stackedLayers.map((layer) => (
            <div
              key={layer.id}
              className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white/85 shadow-[0_4px_14px_rgba(15,23,42,0.04)]"
            >
              <Volume2 className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
              <span className="text-xs font-semibold text-neutral-900 truncate min-w-[100px]">
                {layer.label}
              </span>
              <input
                type="range"
                min={0}
                max={80}
                step={1}
                value={layer.volumePct}
                onChange={(e) =>
                  onChangeStackedLayers(
                    stackedLayers.map((l) =>
                      l.id === layer.id ? { ...l, volumePct: Number(e.target.value) } : l
                    )
                  )
                }
                className="flex-1 h-1.5 rounded-full accent-neutral-900 bg-neutral-900/[0.08] cursor-pointer"
              />
              <span className="font-mono text-[11px] text-neutral-500 w-9 text-right">
                {layer.volumePct}%
              </span>
              <button
                type="button"
                onClick={() =>
                  onChangeStackedLayers(stackedLayers.filter((l) => l.id !== layer.id))
                }
                className="p-1 text-neutral-400 hover:text-rose-600 cursor-pointer"
                title="Retirer cette couche"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="relative">
        <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={layerQuery}
          onChange={(e) => setLayerQuery(e.target.value)}
          placeholder="Empiler une ambiance (vent, pluie, forêt, oud, mosquée…)"
          className="w-full h-9 pl-9 pr-4 rounded-full bg-white/80 text-xs text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10"
        />
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {AMBIENT_SOUND_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setLayerCat(c.id)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap cursor-pointer shrink-0 transition ${
              layerCat === c.id
                ? 'bg-neutral-900 text-white'
                : 'text-neutral-500 hover:text-neutral-900 hover:bg-white/70'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {filteredLayers.map((a) => {
          const added = stackedLayers.some((l) => l.ambientId === a.id);
          return (
            <button
              key={a.id}
              type="button"
              disabled={added}
              onClick={() => handleAddLayer(a.id, a.label)}
              className={`inline-flex items-center gap-1 h-7 px-3 rounded-full text-[11px] font-medium transition cursor-pointer ${
                added
                  ? 'bg-emerald-50 text-emerald-700 cursor-default'
                  : 'bg-white/80 hover:bg-neutral-900 hover:text-white text-neutral-700'
              }`}
            >
              <Plus className="w-2.5 h-2.5" />
              <span>{a.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
