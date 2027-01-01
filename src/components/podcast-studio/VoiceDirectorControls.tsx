import React, { useMemo, useState } from 'react';
import { ShieldCheck, Trash2, Plus } from 'lucide-react';
import {
  BREATH_MODE_METAS,
  DEFAULT_VOICE_DIRECTOR_PARAMS,
  ManualPauseOverride,
  PAUSE_TYPE_METAS,
  PauseDirectorType,
  SmartTimelineAnalysis,
  VOICE_DIRECTOR_PARAM_METAS,
  VOICE_DIRECTOR_STYLES,
  VoiceDirectorMode,
  VoiceDirectorSettings,
  VoiceDirectorStyleGroup,
  applyStyleToDirectorSettings,
} from '../../utils/voiceDirectorEngine';
import { formatAudioTime } from '../../utils/podcastAudioEngine';

interface VoiceDirectorControlsProps {
  settings: VoiceDirectorSettings;
  onChange: (next: VoiceDirectorSettings) => void;
  timelineAnalysis: SmartTimelineAnalysis | null;
  manualPauses: ManualPauseOverride[];
  onChangeManualPauses: (next: ManualPauseOverride[]) => void;
}

const STYLE_GROUPS: Array<{ id: VoiceDirectorStyleGroup; label: string }> = [
  { id: 'narration', label: 'Narration (10)' },
  { id: 'islamic', label: 'Islamique (10)' },
  { id: 'emotion', label: 'Émotions (15)' },
];

const MODE_LABELS: Array<{ id: VoiceDirectorMode; label: string }> = [
  { id: 'natural', label: 'Naturel' },
  { id: 'professional', label: 'Professionnel' },
  { id: 'cinematic', label: 'Cinématographique' },
];

export const VoiceDirectorControls: React.FC<VoiceDirectorControlsProps> = ({
  settings,
  onChange,
  timelineAnalysis,
  manualPauses,
  onChangeManualPauses,
}) => {
  const [group, setGroup] = useState<VoiceDirectorStyleGroup>('islamic');
  const [showAllSliders, setShowAllSliders] = useState(true);

  const visibleStyles = useMemo(
    () => VOICE_DIRECTOR_STYLES.filter((s) => s.group === group),
    [group]
  );

  const handleToggleEnabled = () => {
    onChange({ ...settings, enabled: !settings.enabled });
  };

  const handleAddDetectedPauseOverride = (atSec: number, endSec: number) => {
    if (manualPauses.some((p) => Math.abs(p.atSec - atSec) < 0.25)) return;
    onChangeManualPauses([
      ...manualPauses,
      {
        id: `mp_${Date.now()}_${Math.round(atSec * 10)}`,
        atSec,
        endSec,
        type: settings.pauseTypeDefault,
        extraSec: 0.45,
        enabled: true,
      },
    ]);
  };

  return (
    <div className="pt-6 border-t border-neutral-900/[0.06] space-y-6">
      {/* Header + Master enable */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
            Voice Director · Interprétation & Nuances
          </h4>
          <p className="text-[11px] text-neutral-400 mt-0.5">
            Mode de jeu, 35 styles d’interprétation, pauses, respirations et 15 réglages indépendants.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={settings.enabled}
          onClick={handleToggleEnabled}
          className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
            settings.enabled ? 'bg-neutral-900' : 'bg-neutral-900/[0.12]'
          }`}
        >
          <span
            className={`block w-5 h-5 rounded-full bg-white shadow-[0_2px_6px_rgba(15,23,42,0.18)] transition-transform ${
              settings.enabled ? 'translate-x-[22px]' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      {/* Mode segmented switch + Quranic protection */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-0.5 rounded-full bg-neutral-900/[0.05]">
          {MODE_LABELS.map((m) => {
            const active = settings.mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onChange({ ...settings, enabled: true, mode: m.id })}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-white text-neutral-900 shadow-[0_2px_8px_rgba(15,23,42,0.08)]'
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() =>
            onChange({ ...settings, quranicProtection: !settings.quranicProtection })
          }
          className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-[11px] font-semibold transition cursor-pointer ${
            settings.quranicProtection
              ? 'bg-emerald-50 text-emerald-800'
              : 'bg-neutral-900/[0.04] text-neutral-500 hover:text-neutral-900'
          }`}
          title="Protège la prononciation arabe et les règles de tajwid"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Protection Coran / Tajwid {settings.quranicProtection ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      {/* 35 Styles Picker */}
      <div className="space-y-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {STYLE_GROUPS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGroup(g.id)}
              className={`px-3 py-1 rounded-full text-[11px] font-medium whitespace-nowrap cursor-pointer shrink-0 transition ${
                group === g.id
                  ? 'bg-neutral-900 text-white'
                  : 'text-neutral-500 hover:text-neutral-900 hover:bg-white/70'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {visibleStyles.map((st) => {
            const active = settings.styleId === st.id && settings.enabled;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => onChange(applyStyleToDirectorSettings(settings, st.id))}
                className={`text-left px-3 py-2 rounded-2xl transition cursor-pointer ${
                  active
                    ? 'bg-white shadow-[0_6px_18px_rgba(15,23,42,0.08)]'
                    : 'bg-transparent hover:bg-white/70'
                }`}
              >
                <p
                  className={`text-xs truncate ${
                    active ? 'font-bold text-neutral-950' : 'font-medium text-neutral-800'
                  }`}
                >
                  {st.label}
                </p>
                <p className="text-[10px] text-neutral-400 line-clamp-1 mt-0.5">
                  {st.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 15 Independent Voice Director Controls */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowAllSliders((v) => !v)}
            className="text-xs font-semibold text-neutral-700 hover:text-neutral-900 cursor-pointer"
          >
            {showAllSliders ? 'Masquer les 15 réglages' : 'Afficher les 15 réglages'}
          </button>
          <button
            type="button"
            onClick={() =>
              onChange({ ...settings, params: { ...DEFAULT_VOICE_DIRECTOR_PARAMS } })
            }
            className="text-[11px] font-medium text-neutral-400 hover:text-neutral-900 cursor-pointer"
          >
            Réinitialiser
          </button>
        </div>

        {showAllSliders && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
            {VOICE_DIRECTOR_PARAM_METAS.map((meta) => {
              const val = settings.params[meta.key];
              return (
                <div key={meta.key} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-neutral-800 truncate">{meta.label}</span>
                    <span className="font-mono font-semibold text-neutral-500 shrink-0">
                      {Math.round(val)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={val}
                    onChange={(e) =>
                      onChange({
                        ...settings,
                        enabled: true,
                        params: { ...settings.params, [meta.key]: Number(e.target.value) },
                      })
                    }
                    className="w-full h-1.5 rounded-full accent-neutral-900 bg-neutral-900/[0.08] cursor-pointer"
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Breath Director */}
      <div className="pt-4 border-t border-neutral-900/[0.06] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h5 className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
            Respirations (Breath Director)
          </h5>
          {timelineAnalysis && (
            <span className="text-[10px] font-mono text-neutral-400">
              {timelineAnalysis.detectedBreaths.length} souffle
              {timelineAnalysis.detectedBreaths.length > 1 ? 's' : ''} détecté
              {timelineAnalysis.detectedBreaths.length > 1 ? 's' : ''}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {BREATH_MODE_METAS.map((bm) => (
            <button
              key={bm.id}
              type="button"
              onClick={() => onChange({ ...settings, enabled: true, breathMode: bm.id })}
              className={`px-3 py-1 rounded-full text-[11px] font-medium cursor-pointer transition ${
                settings.breathMode === bm.id
                  ? 'bg-neutral-900 text-white'
                  : 'bg-white/75 text-neutral-600 hover:text-neutral-900'
              }`}
              title={bm.description}
            >
              {bm.label}
            </button>
          ))}
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-neutral-800">Sensibilité de détection</span>
            <span className="font-mono font-semibold text-neutral-500">
              {settings.breathSensitivity}%
            </span>
          </div>
          <input
            type="range"
            min={10}
            max={100}
            step={1}
            value={settings.breathSensitivity}
            onChange={(e) =>
              onChange({
                ...settings,
                enabled: true,
                breathSensitivity: Number(e.target.value),
              })
            }
            className="w-full h-1.5 rounded-full accent-neutral-900 bg-neutral-900/[0.08] cursor-pointer"
          />
        </div>
      </div>

      {/* Intelligent Pause Director */}
      <div className="pt-4 border-t border-neutral-900/[0.06] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h5 className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
            Pauses intelligentes (Pause Director)
          </h5>
          {timelineAnalysis && (
            <span className="text-[10px] font-mono text-neutral-400">
              {timelineAnalysis.detectedPauses.length} pause
              {timelineAnalysis.detectedPauses.length > 1 ? 's' : ''} détectée
              {timelineAnalysis.detectedPauses.length > 1 ? 's' : ''}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PAUSE_TYPE_METAS.map((pt) => (
            <button
              key={pt.id}
              type="button"
              onClick={() => onChange({ ...settings, enabled: true, pauseTypeDefault: pt.id })}
              className={`px-3 py-1 rounded-full text-[11px] font-medium cursor-pointer transition ${
                settings.pauseTypeDefault === pt.id
                  ? 'bg-neutral-900 text-white'
                  : 'bg-white/75 text-neutral-600 hover:text-neutral-900'
              }`}
              title={`${pt.description} (~${pt.targetSec}s)`}
            >
              {pt.label}
            </button>
          ))}
        </div>

        {/* Quick add from detected pauses */}
        {timelineAnalysis && timelineAnalysis.detectedPauses.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {timelineAnalysis.detectedPauses.slice(0, 8).map((p) => {
              const mid = (p.startSec + p.endSec) / 2;
              const added = manualPauses.some((mp) => Math.abs(mp.atSec - mid) < 0.25);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleAddDetectedPauseOverride(mid, p.endSec)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono cursor-pointer transition ${
                    added
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-neutral-900/[0.04] hover:bg-neutral-900/[0.09] text-neutral-600'
                  }`}
                >
                  <Plus className="w-2.5 h-2.5" />
                  {formatAudioTime(mid)}
                </button>
              );
            })}
          </div>
        )}

        {/* Active manual pause adjustments */}
        {manualPauses.length > 0 && (
          <div className="space-y-2 pt-1">
            {manualPauses.map((mp) => (
              <div
                key={mp.id}
                className="flex flex-wrap items-center gap-2 px-3 py-2 rounded-2xl bg-white/80 text-xs"
              >
                <span className="font-mono text-[11px] font-semibold text-neutral-700 w-10">
                  {formatAudioTime(mp.atSec)}
                </span>
                <select
                  value={mp.type}
                  onChange={(e) =>
                    onChangeManualPauses(
                      manualPauses.map((x) =>
                        x.id === mp.id ? { ...x, type: e.target.value as PauseDirectorType } : x
                      )
                    )
                  }
                  className="bg-transparent text-[11px] font-medium text-neutral-800 focus:outline-none cursor-pointer"
                >
                  {PAUSE_TYPE_METAS.map((pt) => (
                    <option key={pt.id} value={pt.id}>
                      {pt.label}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-2 flex-1 min-w-[120px]">
                  <input
                    type="range"
                    min={-0.3}
                    max={2.2}
                    step={0.05}
                    value={mp.extraSec}
                    onChange={(e) =>
                      onChangeManualPauses(
                        manualPauses.map((x) =>
                          x.id === mp.id ? { ...x, extraSec: Number(e.target.value) } : x
                        )
                      )
                    }
                    className="flex-1 h-1 accent-neutral-900 bg-neutral-900/[0.08] cursor-pointer"
                  />
                  <span className="font-mono text-[10px] text-neutral-500 w-11 text-right">
                    {mp.extraSec >= 0 ? `+${mp.extraSec.toFixed(2)}` : mp.extraSec.toFixed(2)}s
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onChangeManualPauses(manualPauses.filter((x) => x.id !== mp.id))
                  }
                  className="p-1 text-neutral-400 hover:text-rose-600 cursor-pointer"
                  title="Supprimer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
