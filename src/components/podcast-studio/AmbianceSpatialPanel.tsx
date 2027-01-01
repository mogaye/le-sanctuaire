import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Trash2,
  Copy,
  Power,
  ChevronDown,
  ChevronUp,
  ArrowUp,
  ArrowDown,
  GripVertical,
  Save,
  Headphones,
  Square,
  Sparkles,
  RotateCcw,
  Check,
} from 'lucide-react';
import {
  ACOUSTIC_ENVIRONMENTS,
  ALL_AMBIANCE_EFFECT_PRESETS,
  AMBIANCE_MASTER_PRESETS,
  AMBIANCE_MODULE_MAP,
  AMBIANCE_MODULE_METAS,
  AmbianceChainNode,
  AmbianceEffectPreset,
  AmbianceMasterPreset,
  AmbianceModuleType,
  createNodeFromEffectPreset,
  createNodeFromModuleType,
  deleteCustomAmbiancePreset,
  loadCustomAmbiancePresets,
  makeNodeId,
  saveCustomAmbiancePreset,
} from '../../utils/ambianceSpatialEngine';

type SubTab = 'presets' | 'environments' | 'effects' | 'chain';
type EffectFilter = 'all' | 'reverbs' | 'echoes' | 'spatial_spaces' | 'spatial_voices' | 'textures';

interface AmbianceSpatialPanelProps {
  chain: AmbianceChainNode[];
  onChangeChain: (next: AmbianceChainNode[], immediate?: boolean) => void;
  bypassed: boolean;
  onToggleBypass: (val: boolean) => void;
  hasSourceAudio: boolean;
  isLivePreviewing: boolean;
  onToggleLivePreview: () => void;
}

const EFFECT_FILTERS: Array<{ id: EffectFilter; label: string }> = [
  { id: 'all', label: 'Tous (100)' },
  { id: 'reverbs', label: 'Réverbérations (20)' },
  { id: 'echoes', label: 'Échos & Delays (20)' },
  { id: 'spatial_spaces', label: 'Espaces (20)' },
  { id: 'spatial_voices', label: 'Voix spatialisées (20)' },
  { id: 'textures', label: 'Textures (20)' },
];

export const AmbianceSpatialPanel: React.FC<AmbianceSpatialPanelProps> = ({
  chain,
  onChangeChain,
  bypassed,
  onToggleBypass,
  hasSourceAudio,
  isLivePreviewing,
  onToggleLivePreview,
}) => {
  const [subTab, setSubTab] = useState<SubTab>('presets');
  const [effectFilter, setEffectFilter] = useState<EffectFilter>('all');
  const [query, setQuery] = useState('');
  const [expandedNodeId, setExpandedNodeId] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [customPresets, setCustomPresets] = useState<AmbianceMasterPreset[]>(() =>
    loadCustomAmbiancePresets()
  );
  const [presetNameInput, setPresetNameInput] = useState('');
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [selectedMasterPresetId, setSelectedMasterPresetId] = useState<string | null>(null);

  const activeCount = chain.filter((n) => n.enabled).length;

  const filteredEffects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_AMBIANCE_EFFECT_PRESETS.filter((ef) => {
      if (effectFilter !== 'all' && ef.category !== effectFilter) return false;
      if (!q) return true;
      return ef.name.toLowerCase().includes(q) || ef.description.toLowerCase().includes(q);
    });
  }, [effectFilter, query]);

  const filteredEnvs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ACOUSTIC_ENVIRONMENTS;
    return ACOUSTIC_ENVIRONMENTS.filter(
      (e) => e.name.toLowerCase().includes(q) || e.description.toLowerCase().includes(q)
    );
  }, [query]);

  const allMasterPresets = useMemo(
    () => [...customPresets, ...AMBIANCE_MASTER_PRESETS],
    [customPresets]
  );

  const filteredMasterPresets = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allMasterPresets;
    return allMasterPresets.filter(
      (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
    );
  }, [allMasterPresets, query]);

  const handleLoadMasterPreset = (preset: AmbianceMasterPreset) => {
    const next = preset.chain.map((item) => ({
      ...item,
      id: makeNodeId(item.type),
      params: { ...item.params },
    }));
    setSelectedMasterPresetId(preset.id);
    onChangeChain(next, true);
    onToggleBypass(false);
    setExpandedNodeId(next[0]?.id ?? null);
  };

  const handleApplyEnvironment = (envId: string) => {
    const env = ACOUSTIC_ENVIRONMENTS.find((e) => e.id === envId);
    if (!env) return;
    const revNode: AmbianceChainNode = {
      id: makeNodeId('reverb'),
      type: 'reverb',
      label: env.name,
      enabled: true,
      sourcePresetId: env.id,
      params: {
        ...env.reverbParams,
        irType: env.irType,
      },
    };
    const extras: AmbianceChainNode[] = (env.extraNodes || []).map((ex) => ({
      ...ex,
      id: makeNodeId(ex.type),
      params: { ...ex.params },
    }));
    const next = [revNode, ...extras];
    setSelectedMasterPresetId(null);
    onChangeChain(next, true);
    onToggleBypass(false);
    setExpandedNodeId(revNode.id);
  };

  const handleAddEffectPreset = (preset: AmbianceEffectPreset) => {
    const node = createNodeFromEffectPreset(preset);
    setSelectedMasterPresetId(null);
    onChangeChain([...chain, node], true);
    onToggleBypass(false);
    setExpandedNodeId(node.id);
  };

  const handleAddModule = (type: AmbianceModuleType) => {
    const node = createNodeFromModuleType(type);
    setSelectedMasterPresetId(null);
    onChangeChain([...chain, node], true);
    onToggleBypass(false);
    setExpandedNodeId(node.id);
    setSubTab('chain');
  };

  const handleUpdateParam = (nodeId: string, key: string, val: number | string) => {
    setSelectedMasterPresetId(null);
    onChangeChain(
      chain.map((n) =>
        n.id === nodeId ? { ...n, params: { ...n.params, [key]: val } } : n
      ),
      false
    );
  };

  const handleMove = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= chain.length || fromIdx === toIdx) return;
    const next = [...chain];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setSelectedMasterPresetId(null);
    onChangeChain(next, true);
  };

  const handleDuplicate = (idx: number) => {
    const item = chain[idx];
    if (!item) return;
    const copy: AmbianceChainNode = {
      ...item,
      id: makeNodeId(item.type),
      label: `${item.label} (copie)`,
      params: { ...item.params },
    };
    const next = [...chain];
    next.splice(idx + 1, 0, copy);
    setSelectedMasterPresetId(null);
    onChangeChain(next, true);
  };

  const handleSavePreset = () => {
    const trimmed = presetNameInput.trim();
    if (!trimmed || chain.length === 0) return;
    const newPreset: AmbianceMasterPreset = {
      id: `custom_${Date.now()}`,
      name: trimmed,
      description: `${chain.length} effet${chain.length > 1 ? 's' : ''} personnalisé${chain.length > 1 ? 's' : ''}`,
      isCustom: true,
      chain: chain.map(({ id: _id, ...rest }) => ({ ...rest, params: { ...rest.params } })),
    };
    const updated = saveCustomAmbiancePreset(newPreset);
    setCustomPresets(updated);
    setPresetNameInput('');
    setSaveFeedback('Preset enregistré');
    window.setTimeout(() => setSaveFeedback(null), 2200);
  };

  const handleDeleteCustom = (id: string) => {
    setCustomPresets(deleteCustomAmbiancePreset(id));
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Compact top control bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-900/[0.06]">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-semibold text-neutral-900">
              Ambiance & Spatial Audio Engine
            </h3>
            <span className="text-[11px] font-mono text-neutral-400">
              {activeCount} actif{activeCount > 1 ? 's' : ''}
            </span>
          </div>
          <p className="text-[11px] text-neutral-400 mt-0.5">
            Indépendant de la voix et du fond sonore. Réverbération à convolution réelle (IR).
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={!hasSourceAudio}
            onClick={onToggleLivePreview}
            className={`inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-xs font-semibold transition cursor-pointer disabled:opacity-35 ${
              isLivePreviewing
                ? 'bg-neutral-900 text-white'
                : 'bg-white/90 hover:bg-white text-neutral-800 shadow-[0_4px_14px_rgba(15,23,42,0.06)]'
            }`}
            title="Écouter l'ambiance en temps réel sur votre voix"
          >
            {isLivePreviewing ? (
              <>
                <Square className="w-3 h-3 fill-current" />
                <span>Stop direct</span>
              </>
            ) : (
              <>
                <Headphones className="w-3.5 h-3.5" />
                <span>Écouter en direct</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onToggleBypass(!bypassed)}
            className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-semibold transition cursor-pointer ${
              bypassed
                ? 'bg-amber-100/80 text-amber-900'
                : 'bg-neutral-900/[0.05] hover:bg-neutral-900/[0.09] text-neutral-700'
            }`}
          >
            <Power className="w-3 h-3" />
            <span>{bypassed ? 'A/B : Sec' : 'A/B : Actif'}</span>
          </button>
        </div>
      </div>

      {/* Sub-navigation pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1 p-1 rounded-full bg-neutral-900/[0.045]">
          {[
            { id: 'presets' as const, label: `Presets (${allMasterPresets.length})` },
            { id: 'environments' as const, label: 'Environnements (15)' },
            { id: 'effects' as const, label: 'Effets (100)' },
            { id: 'chain' as const, label: `Chaîne (${chain.length})` },
          ].map((tab) => {
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setSubTab(tab.id);
                  setQuery('');
                }}
                className={`h-8 px-3.5 rounded-full text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white text-neutral-900 shadow-[0_3px_12px_rgba(15,23,42,0.08)]'
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {chain.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setSelectedMasterPresetId(null);
              onChangeChain([], true);
              setExpandedNodeId(null);
            }}
            className="inline-flex items-center gap-1 text-xs font-medium text-neutral-400 hover:text-neutral-900 cursor-pointer transition"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Vider la chaîne</span>
          </button>
        )}
      </div>

      {/* Search bar (for presets, environments, effects) */}
      {subTab !== 'chain' && (
        <div className="relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              subTab === 'presets'
                ? 'Chercher un preset (Islamic Cinematic, Cathédrale, Studio…)'
                : subTab === 'environments'
                  ? 'Chercher un lieu (Mosquée, Palais, Grotte, Désert…)'
                  : 'Chercher un effet (Shimmer, Ping Pong, 3D, Tape, Drone…)'
            }
            className="w-full h-10 pl-11 pr-4 rounded-full bg-white/80 shadow-[0_4px_18px_rgba(15,23,42,0.04)] text-xs text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10"
          />
        </div>
      )}

      {/* SUBTAB 1: 20 MASTER PRESETS + PERSONAL */}
      {subTab === 'presets' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
          {filteredMasterPresets.map((preset) => {
            const isSelected = selectedMasterPresetId === preset.id && chain.length > 0 && !bypassed;
            return (
              <div
                key={preset.id}
                className={`group flex items-center justify-between gap-3 px-4 py-3 rounded-2xl transition ${
                  isSelected
                    ? 'bg-white shadow-[0_10px_28px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,1)]'
                    : 'bg-transparent hover:bg-white/75'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleLoadMasterPreset(preset)}
                  className="min-w-0 flex-1 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs sm:text-[13px] truncate ${
                        isSelected
                          ? 'font-bold text-neutral-950'
                          : 'font-semibold text-neutral-900'
                      }`}
                    >
                      {preset.name}
                    </span>
                    {preset.isCustom && (
                      <span className="text-[10px] font-medium text-emerald-700/80 shrink-0">
                        Perso
                      </span>
                    )}
                    <span className="text-[10px] font-mono text-neutral-400 shrink-0">
                      {preset.chain.length} fx
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-400 line-clamp-1 mt-0.5">
                    {preset.description}
                  </p>
                </button>
                <div className="flex items-center gap-1.5 shrink-0">
                  {preset.isCustom && (
                    <button
                      type="button"
                      onClick={() => handleDeleteCustom(preset.id)}
                      className="p-1.5 rounded-full text-neutral-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer transition"
                      title="Supprimer ce preset"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {isSelected && (
                    <span className="w-6 h-6 rounded-full bg-neutral-900 text-white flex items-center justify-center shrink-0 shadow-sm">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SUBTAB 2: 15 ACOUSTIC ENVIRONMENTS */}
      {subTab === 'environments' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
          {filteredEnvs.map((env) => {
            const isActive = chain.some((n) => n.sourcePresetId === env.id && n.enabled) && !bypassed;
            return (
              <button
                key={env.id}
                type="button"
                onClick={() => handleApplyEnvironment(env.id)}
                className={`text-left px-4 py-3 rounded-2xl transition cursor-pointer flex items-center justify-between gap-3 ${
                  isActive
                    ? 'bg-white shadow-[0_10px_28px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,1)]'
                    : 'bg-transparent hover:bg-white/75'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs sm:text-[13px] truncate ${
                        isActive ? 'font-bold text-neutral-950' : 'font-semibold text-neutral-900'
                      }`}
                    >
                      {env.name}
                    </span>
                    <span className="text-[10px] font-mono text-neutral-400 shrink-0">
                      {env.reverbParams.decay.toFixed(1)}s
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-400 line-clamp-1 mt-0.5">
                    {env.description}
                  </p>
                </div>
                {isActive && (
                  <span className="w-6 h-6 rounded-full bg-neutral-900 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* SUBTAB 3: 100 EFFECTS LIBRARY */}
      {subTab === 'effects' && (
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {EFFECT_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setEffectFilter(f.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-medium whitespace-nowrap cursor-pointer shrink-0 transition ${
                  effectFilter === f.id
                    ? 'bg-neutral-900 text-white'
                    : 'text-neutral-500 hover:text-neutral-900 hover:bg-white/70'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
            {filteredEffects.map((ef) => {
              const countInChain = chain.filter((n) => n.sourcePresetId === ef.id).length;
              return (
                <div
                  key={ef.id}
                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl hover:bg-white/80 transition"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-neutral-900 truncate">
                        {ef.name}
                      </span>
                      {countInChain > 0 && (
                        <span className="text-[10px] font-mono text-emerald-700/80">
                          ×{countInChain}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-neutral-400 line-clamp-1">
                      {ef.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAddEffectPreset(ef)}
                    className="inline-flex items-center gap-1 h-7 px-2.5 rounded-full bg-neutral-900/[0.05] hover:bg-neutral-900 hover:text-white text-[11px] font-semibold text-neutral-700 cursor-pointer transition shrink-0"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Ajouter</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 4: CUSTOM EFFECTS CHAIN BUILDER (DRAG & DROP + 15 MODULES) */}
      {subTab === 'chain' && (
        <div className="space-y-5">
          {/* Save personal preset row */}
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={presetNameInput}
              onChange={(e) => setPresetNameInput(e.target.value)}
              placeholder="Nom de votre preset personnalisé…"
              className="flex-1 min-w-[180px] h-9 px-4 rounded-full bg-white/80 shadow-[0_4px_14px_rgba(15,23,42,0.04)] text-xs text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10"
            />
            <button
              type="button"
              disabled={!presetNameInput.trim() || chain.length === 0}
              onClick={handleSavePreset}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-neutral-900 hover:bg-neutral-800 disabled:opacity-35 text-white text-xs font-semibold cursor-pointer transition"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Enregistrer</span>
            </button>
            {saveFeedback && (
              <span className="text-xs font-medium text-emerald-700">{saveFeedback}</span>
            )}
          </div>

          {/* Active chain stack */}
          {chain.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <Sparkles className="w-5 h-5 text-neutral-300 mx-auto" />
              <p className="text-xs font-medium text-neutral-500">
                Aucun effet dans la chaîne. Ajoutez un module ci-dessous ou choisissez un preset.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {chain.map((node, idx) => {
                const meta = AMBIANCE_MODULE_MAP.get(node.type);
                const expanded = expandedNodeId === node.id;
                return (
                  <div
                    key={node.id}
                    draggable
                    onDragStart={() => setDragIndex(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragIndex !== null) handleMove(dragIndex, idx);
                      setDragIndex(null);
                    }}
                    onDragEnd={() => setDragIndex(null)}
                    className={`rounded-2xl transition ${
                      node.enabled
                        ? 'bg-white/90 shadow-[0_6px_22px_rgba(15,23,42,0.05)]'
                        : 'bg-neutral-900/[0.03] opacity-65'
                    }`}
                  >
                    <div className="flex items-center gap-2 px-3 py-2.5">
                      <span
                        className="text-neutral-300 hover:text-neutral-500 cursor-grab shrink-0"
                        title="Glisser pour réordonner"
                      >
                        <GripVertical className="w-4 h-4" />
                      </span>
                      <span className="text-[10px] font-mono text-neutral-400 w-4 shrink-0">
                        {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => setExpandedNodeId(expanded ? null : node.id)}
                        className="min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <p className="text-xs font-semibold text-neutral-900 truncate">
                          {node.label}
                        </p>
                        <p className="text-[10px] text-neutral-400 truncate">
                          {meta?.label || node.type}
                        </p>
                      </button>

                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMove(idx, idx - 1)}
                          className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-900 disabled:opacity-25 cursor-pointer"
                          title="Monter"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === chain.length - 1}
                          onClick={() => handleMove(idx, idx + 1)}
                          className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-900 disabled:opacity-25 cursor-pointer"
                          title="Descendre"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedMasterPresetId(null);
                            onChangeChain(
                              chain.map((n) =>
                                n.id === node.id ? { ...n, enabled: !n.enabled } : n
                              ),
                              true
                            );
                          }}
                          className={`p-1.5 rounded-full cursor-pointer transition ${
                            node.enabled
                              ? 'text-emerald-700 hover:bg-emerald-50'
                              : 'text-neutral-400 hover:text-neutral-700'
                          }`}
                          title={node.enabled ? 'Désactiver' : 'Activer'}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(idx)}
                          className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-900 cursor-pointer"
                          title="Dupliquer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedMasterPresetId(null);
                            onChangeChain(chain.filter((n) => n.id !== node.id), true);
                          }}
                          className="p-1.5 rounded-full text-neutral-400 hover:text-rose-600 cursor-pointer"
                          title="Supprimer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setExpandedNodeId(expanded ? null : node.id)}
                          className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-900 cursor-pointer"
                          aria-label="Réglages"
                        >
                          {expanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {expanded && meta && (
                      <div className="px-4 pb-4 pt-2 border-t border-neutral-900/[0.05] grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {meta.controls.map((ctrl) => {
                          const raw = Number(node.params[ctrl.key] ?? meta.defaultParams[ctrl.key] ?? 0);
                          return (
                            <div key={ctrl.key} className="space-y-1.5">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-medium text-neutral-700">{ctrl.label}</span>
                                <span className="font-mono font-semibold text-neutral-500">
                                  {ctrl.step < 1 ? raw.toFixed(ctrl.step <= 0.01 ? 2 : 1) : Math.round(raw)}
                                  {ctrl.suffix}
                                </span>
                              </div>
                              <input
                                type="range"
                                min={ctrl.min}
                                max={ctrl.max}
                                step={ctrl.step}
                                value={raw}
                                onChange={(e) =>
                                  handleUpdateParam(node.id, ctrl.key, Number(e.target.value))
                                }
                                className="w-full h-1.5 rounded-full accent-neutral-900 bg-neutral-900/[0.08] cursor-pointer"
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Add one of the 15 real DSP modules */}
          <div className="pt-4 border-t border-neutral-900/[0.06] space-y-2.5">
            <h4 className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
              Ajouter un module ({AMBIANCE_MODULE_METAS.length})
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {AMBIANCE_MODULE_METAS.map((mod) => (
                <button
                  key={mod.type}
                  type="button"
                  onClick={() => handleAddModule(mod.type)}
                  className="inline-flex items-center gap-1 h-8 px-3 rounded-full bg-white/80 hover:bg-neutral-900 hover:text-white shadow-[0_2px_10px_rgba(15,23,42,0.04)] text-[11px] font-medium text-neutral-700 cursor-pointer transition"
                  title={mod.description}
                >
                  <Plus className="w-3 h-3" />
                  <span>{mod.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
