import React, { useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Bold,
  Copy,
  Diamond,
  Italic,
  Lock,
  Plus,
  Trash2,
  Type,
  Underline,
  Unlock,
} from 'lucide-react';
import {
  StudioTextOverlayItem,
  TEXT_OVERLAY_FONTS,
  TextOverlayAnimInId,
  TextOverlayAnimLoopId,
  TextOverlayAnimOutId,
  TextOverlayBgStyleId,
  TextOverlayEasingId,
  createTextKeyframeId,
} from '../../utils/studioTextOverlays';

interface StudioDaVinciTextEditorPanelProps {
  textOverlays: StudioTextOverlayItem[];
  selectedTextId: string | null;
  currentTimeSec: number;
  onSelectText: (id: string | null) => void;
  onAddText: (initialText?: string) => string | null;
  onUpdateText: (id: string, patch: Partial<StudioTextOverlayItem>) => void;
  onDuplicateText: (id: string) => void;
  onRemoveText: (id: string) => void;
  onSeek: (sec: number) => void;
  initialSubTab?: 'style' | 'motion' | 'keyframes';
}

const ANIM_IN_OPTIONS: Array<{ id: TextOverlayAnimInId; label: string }> = [
  { id: 'none', label: 'Aucune' },
  { id: 'fade', label: 'Fondu progressif' },
  { id: 'slide_up', label: 'Glissement haut' },
  { id: 'slide_down', label: 'Glissement bas' },
  { id: 'slide_left', label: 'Glissement gauche' },
  { id: 'slide_right', label: 'Glissement droite' },
  { id: 'zoom_in', label: 'Zoom avant' },
  { id: 'zoom_out', label: 'Zoom arrière' },
  { id: 'rotate', label: 'Rotation' },
  { id: 'bounce', label: 'Rebond' },
  { id: 'typewriter', label: 'Machine à écrire' },
  { id: 'typing_cursor', label: 'Effet de frappe |' },
  { id: 'word_by_word', label: 'Mot par mot' },
  { id: 'letter_by_letter', label: 'Lettre par lettre' },
  { id: 'line_by_line', label: 'Ligne par ligne' },
];

const ANIM_OUT_OPTIONS: Array<{ id: TextOverlayAnimOutId; label: string }> = [
  { id: 'none', label: 'Aucune' },
  { id: 'fade', label: 'Fondu sortant' },
  { id: 'slide_up', label: 'Glissement haut' },
  { id: 'slide_down', label: 'Glissement bas' },
  { id: 'slide_left', label: 'Glissement gauche' },
  { id: 'slide_right', label: 'Glissement droite' },
  { id: 'zoom_in', label: 'Zoom avant' },
  { id: 'zoom_out', label: 'Zoom arrière' },
  { id: 'rotate', label: 'Rotation' },
];

const ANIM_LOOP_OPTIONS: Array<{ id: TextOverlayAnimLoopId; label: string }> = [
  { id: 'none', label: 'Aucune' },
  { id: 'pulse', label: 'Pulsation douce' },
  { id: 'float', label: 'Flottement vertical' },
  { id: 'sway', label: 'Balancement' },
  { id: 'glow', label: 'Lueur continue' },
];

const EASING_OPTIONS: Array<{ id: TextOverlayEasingId; label: string }> = [
  { id: 'linear', label: 'Linéaire' },
  { id: 'ease_in', label: 'Accélération' },
  { id: 'ease_out', label: 'Ralentissement' },
  { id: 'ease_in_out', label: 'Fluide (In/Out)' },
  { id: 'bounce', label: 'Rebond' },
];

export const StudioDaVinciTextEditorPanel: React.FC<StudioDaVinciTextEditorPanelProps> = ({
  textOverlays,
  selectedTextId,
  currentTimeSec,
  onSelectText,
  onAddText,
  onUpdateText,
  onDuplicateText,
  onRemoveText,
  onSeek,
  initialSubTab = 'style',
}) => {
  const [subTab, setSubTab] = useState<'style' | 'motion' | 'keyframes'>(initialSubTab);

  const selected = textOverlays.find((t) => t.id === selectedTextId) || textOverlays[0] || null;

  const handleAddKeyframe = () => {
    if (!selected) return;
    const relTime = Math.max(0, Math.min(selected.durationSec, currentTimeSec - selected.startSec));
    const existing = selected.keyframes || [];
    const nextKf = {
      id: createTextKeyframeId(),
      timeSec: Number(relTime.toFixed(2)),
      xPct: selected.xPct,
      yPct: selected.yPct,
      scale: 1,
      rotationDeg: selected.rotationDeg ?? 0,
      opacityPct: selected.opacityPct,
    };
    onUpdateText(selected.id, {
      keyframes: [...existing.filter((k) => Math.abs(k.timeSec - nextKf.timeSec) > 0.08), nextKf].sort(
        (a, b) => a.timeSec - b.timeSec
      ),
    });
  };

  return (
    <div
      data-testid="dv-text-editor-panel"
      className="h-full flex flex-col bg-[#121317] text-[#e5e7eb] overflow-hidden"
    >
      {/* Header + Add Title */}
      <div className="shrink-0 p-2.5 border-b border-[#23252d] flex items-center justify-between gap-2 bg-[#14151a]">
        <div className="flex items-center gap-1.5">
          <Type className="w-4 h-4 text-[#c8a45d]" />
          <span className="text-xs font-semibold">Titres & Textes</span>
        </div>
        <button
          type="button"
          onClick={() => onAddText('Nouveau titre')}
          className="h-7 px-2.5 rounded bg-[#c8a45d] hover:bg-[#d6b56f] text-[#0e0e11] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Ajouter</span>
        </button>
      </div>

      {/* Text Layer List */}
      <div className="shrink-0 max-h-[120px] overflow-y-auto no-scrollbar p-2 border-b border-[#2b2e35] space-y-1 bg-[#14161a]">
        {textOverlays.length === 0 ? (
          <div className="py-3 text-center text-[11px] text-[#7c8492]">
            Aucun calque texte. Cliquez sur <strong>+ Ajouter</strong> ou double-cliquez sur la vidéo.
          </div>
        ) : (
          textOverlays.map((t, idx) => {
            const active = selected?.id === t.id;
            return (
              <div
                key={t.id}
                onClick={() => onSelectText(t.id)}
                className={`px-2 py-1.5 rounded flex items-center justify-between gap-2 cursor-pointer text-[11px] ${
                  active
                    ? 'bg-[#cfc5a1]/20 border border-[#cfc5a1]/60 text-white'
                    : 'bg-[#1d1f25] border border-[#2a2d34] text-[#b4bac6] hover:bg-[#24272f]'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="w-4 h-4 rounded bg-[#cfc5a1] text-[#1a1914] font-bold text-[9px] flex items-center justify-center shrink-0">
                    T
                  </span>
                  <span className="truncate font-medium">{t.text || `Texte ${idx + 1}`}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {t.locked && <Lock className="w-3 h-3 text-[#eab308]" />}
                  <span className="font-mono text-[9.5px] text-[#8e95a3]">
                    {t.startSec.toFixed(1)}s
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {selected && (
        <>
          {/* Sub-tabs */}
          <div className="shrink-0 grid grid-cols-3 border-b border-[#2b2e35] bg-[#16181c]">
            {(
              [
                { id: 'style', label: 'Style & Position' },
                { id: 'motion', label: 'Animations' },
                { id: 'keyframes', label: `Clés (${selected.keyframes?.length || 0})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`h-8 text-[10.5px] font-semibold cursor-pointer border-b-2 transition-colors ${
                  subTab === tab.id
                    ? 'border-[#c8a45d] text-white bg-[#191b22]'
                    : 'border-transparent text-[#8e95a3] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto no-scrollbar p-3 space-y-3 text-[11px]">
            {subTab === 'style' && (
              <>
                {/* Layer quick actions */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onUpdateText(selected.id, { locked: !selected.locked })}
                    title={selected.locked ? 'Déverrouiller' : 'Verrouiller la position'}
                    className={`flex-1 h-7 rounded border inline-flex items-center justify-center gap-1 cursor-pointer ${
                      selected.locked
                        ? 'bg-[#eab308]/20 border-[#eab308]/50 text-[#fde047]'
                        : 'bg-[#23262d] border-[#313540] text-[#cbd5e1] hover:text-white'
                    }`}
                  >
                    {selected.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                    <span>{selected.locked ? 'Verrouillé' : 'Libre'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateText(selected.id, { zIndex: selected.zIndex + 1 })}
                    title="Amener au premier plan"
                    className="w-7 h-7 rounded bg-[#23262d] border border-[#313540] flex items-center justify-center hover:text-white cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateText(selected.id, { zIndex: Math.max(0, selected.zIndex - 1) })}
                    title="Envoyer à l'arrière-plan"
                    className="w-7 h-7 rounded bg-[#23262d] border border-[#313540] flex items-center justify-center hover:text-white cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateText(selected.id)}
                    title="Dupliquer"
                    className="w-7 h-7 rounded bg-[#23262d] border border-[#313540] flex items-center justify-center hover:text-white cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveText(selected.id)}
                    title="Supprimer"
                    className="w-7 h-7 rounded bg-[#7f1d1d]/30 border border-[#ef4444]/40 text-[#fca5a5] flex items-center justify-center hover:bg-[#991b1b]/50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Text Content */}
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-[#9ca3af] uppercase">Contenu</label>
                  <textarea
                    rows={2}
                    value={selected.text}
                    onChange={(e) => onUpdateText(selected.id, { text: e.target.value })}
                    className="w-full p-2 rounded bg-[#0d0e12] border border-[#2a2d36] text-xs text-white focus:outline-none focus:border-[#c8a45d] resize-none"
                  />
                </div>

                {/* Font & Weight */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] text-[#9ca3af]">Police</label>
                    <select
                      value={selected.fontFamily || 'inter'}
                      onChange={(e) => onUpdateText(selected.id, { fontFamily: e.target.value })}
                      className="w-full h-7 px-2 rounded bg-[#121316] border border-[#30343d] text-[11px] text-white"
                    >
                      {TEXT_OVERLAY_FONTS.map((f) => (
                        <option key={f.id} value={f.id}>{f.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-[#9ca3af]">Épaisseur</label>
                    <select
                      value={selected.fontWeight ?? (selected.bold ? 700 : 500)}
                      onChange={(e) =>
                        onUpdateText(selected.id, {
                          fontWeight: Number(e.target.value),
                          bold: Number(e.target.value) >= 600,
                        })
                      }
                      className="w-full h-7 px-2 rounded bg-[#121316] border border-[#30343d] text-[11px] text-white"
                    >
                      <option value={300}>Léger (300)</option>
                      <option value={400}>Normal (400)</option>
                      <option value={500}>Moyen (500)</option>
                      <option value={600}>Demi-gras (600)</option>
                      <option value={700}>Gras (700)</option>
                      <option value={800}>Extra-gras (800)</option>
                    </select>
                  </div>
                </div>

                {/* Quick Format buttons */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onUpdateText(selected.id, { bold: !selected.bold, fontWeight: selected.bold ? 400 : 700 })}
                    className={`w-7 h-7 rounded border flex items-center justify-center cursor-pointer ${
                      selected.bold ? 'bg-[#c8a45d] border-[#c8a45d] text-[#0e0e11]' : 'bg-[#1c1e24] border-[#2c2f38]'
                    }`}
                  >
                    <Bold className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateText(selected.id, { italic: !selected.italic })}
                    className={`w-7 h-7 rounded border flex items-center justify-center cursor-pointer ${
                      selected.italic ? 'bg-[#c8a45d] border-[#c8a45d] text-[#0e0e11]' : 'bg-[#1c1e24] border-[#2c2f38]'
                    }`}
                  >
                    <Italic className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateText(selected.id, { underline: !selected.underline })}
                    className={`w-7 h-7 rounded border flex items-center justify-center cursor-pointer ${
                      selected.underline ? 'bg-[#c8a45d] border-[#c8a45d] text-[#0e0e11]' : 'bg-[#1c1e24] border-[#2c2f38]'
                    }`}
                  >
                    <Underline className="w-3.5 h-3.5" />
                  </button>
                  <div className="w-px h-5 bg-[#2e3138] mx-1" />
                  {(['left', 'center', 'right'] as const).map((al) => {
                    const Icon = al === 'left' ? AlignLeft : al === 'right' ? AlignRight : AlignCenter;
                    return (
                      <button
                        key={al}
                        type="button"
                        onClick={() => onUpdateText(selected.id, { align: al })}
                        className={`w-7 h-7 rounded border flex items-center justify-center cursor-pointer ${
                          selected.align === al ? 'bg-[#c8a45d]/22 border-[#c8a45d] text-[#dfc07a]' : 'bg-[#1c1e24] border-[#2c2f38]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </button>
                    );
                  })}
                  <input
                    type="color"
                    value={selected.color}
                    onChange={(e) => onUpdateText(selected.id, { color: e.target.value })}
                    title="Couleur du texte"
                    className="w-7 h-7 rounded ml-auto border border-[#313540] bg-transparent cursor-pointer"
                  />
                </div>

                {/* Size, Opacity, Spacing, Line height, Rotation */}
                <div className="space-y-2 pt-1 border-t border-[#2b2e35]">
                  {[
                    { label: 'Taille', val: selected.fontSizePct, min: 2.2, max: 12, step: 0.2, unit: '%', key: 'fontSizePct' as const },
                    { label: 'Largeur max', val: selected.maxWidthPct, min: 24, max: 94, step: 1, unit: '%', key: 'maxWidthPct' as const },
                    { label: 'Opacité', val: selected.opacityPct, min: 10, max: 100, step: 1, unit: '%', key: 'opacityPct' as const },
                    { label: 'Espac. lettres', val: selected.letterSpacingPx ?? 0, min: -2, max: 16, step: 0.5, unit: 'px', key: 'letterSpacingPx' as const },
                    { label: 'Interligne', val: selected.lineHeight ?? 1.28, min: 0.9, max: 2.5, step: 0.05, unit: '×', key: 'lineHeight' as const },
                    { label: 'Rotation', val: selected.rotationDeg ?? 0, min: -180, max: 180, step: 1, unit: '°', key: 'rotationDeg' as const },
                  ].map((s) => (
                    <div key={s.key} className="space-y-0.5">
                      <div className="flex justify-between text-[10px]">
                        <span className="text-[#9ca3af]">{s.label}</span>
                        <span className="font-mono text-[#e4e7ec]">{s.val}{s.unit}</span>
                      </div>
                      <input
                        type="range"
                        min={s.min}
                        max={s.max}
                        step={s.step}
                        value={s.val}
                        onChange={(e) => onUpdateText(selected.id, { [s.key]: Number(e.target.value) })}
                        className="w-full studio-range-mint"
                      />
                    </div>
                  ))}
                </div>

                {/* Exact X / Y position */}
                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[#2b2e35]">
                  <div>
                    <div className="flex justify-between text-[10px] text-[#9ca3af] mb-0.5">
                      <span>Pos X</span>
                      <span className="font-mono">{selected.xPct.toFixed(1)}%</span>
                    </div>
                    <input
                      type="number"
                      min={6}
                      max={94}
                      step={0.5}
                      value={selected.xPct}
                      onChange={(e) => onUpdateText(selected.id, { xPct: Number(e.target.value) })}
                      className="w-full h-7 px-2 rounded bg-[#121316] border border-[#30343d] font-mono text-[11px]"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] text-[#9ca3af] mb-0.5">
                      <span>Pos Y</span>
                      <span className="font-mono">{selected.yPct.toFixed(1)}%</span>
                    </div>
                    <input
                      type="number"
                      min={6}
                      max={94}
                      step={0.5}
                      value={selected.yPct}
                      onChange={(e) => onUpdateText(selected.id, { yPct: Number(e.target.value) })}
                      className="w-full h-7 px-2 rounded bg-[#121316] border border-[#30343d] font-mono text-[11px]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => onUpdateText(selected.id, { xPct: 50 })}
                    className="h-6 rounded bg-[#23262d] border border-[#313540] text-[10px] hover:text-white cursor-pointer"
                  >
                    Centrer X
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateText(selected.id, { yPct: 50 })}
                    className="h-6 rounded bg-[#23262d] border border-[#313540] text-[10px] hover:text-white cursor-pointer"
                  >
                    Centrer Y
                  </button>
                </div>

                {/* Background / Border / Contour / Shadow / Gradient */}
                <div className="space-y-2 pt-2 border-t border-[#2b2e35]">
                  <div className="text-[10px] font-semibold uppercase text-[#9ca3af]">Fond, Contour & Dégradé</div>
                  <div className="grid grid-cols-5 gap-1">
                    {(
                      [
                        { id: 'none', label: 'Aucun' },
                        { id: 'dark_pill', label: 'Noir' },
                        { id: 'light_pill', label: 'Clair' },
                        { id: 'accent_pill', label: 'Bleu' },
                        { id: 'custom', label: 'Perso' },
                      ] as Array<{ id: TextOverlayBgStyleId; label: string }>
                    ).map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => onUpdateText(selected.id, { bgStyle: b.id })}
                        className={`h-6 rounded text-[9.5px] font-semibold cursor-pointer ${
                          selected.bgStyle === b.id
                            ? 'bg-[#c8a45d] text-[#0e0e11]'
                            : 'bg-[#1c1e24] text-[#9ca3af] border border-[#2c2f38]'
                        }`}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>

                  {selected.bgStyle === 'custom' && (
                    <div className="grid grid-cols-2 gap-2 p-2 rounded bg-[#14161a] border border-[#2b2e35]">
                      <label className="flex items-center justify-between text-[10px]">
                        <span>Couleur fond</span>
                        <input
                          type="color"
                          value={selected.bgColor || '#0F1318'}
                          onChange={(e) => onUpdateText(selected.id, { bgColor: e.target.value })}
                          className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
                        />
                      </label>
                      <label className="flex items-center justify-between text-[10px]">
                        <span>Bordure</span>
                        <input
                          type="color"
                          value={selected.bgBorderColor || '#FFFFFF'}
                          onChange={(e) => onUpdateText(selected.id, { bgBorderColor: e.target.value })}
                          className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
                        />
                      </label>
                      <div>
                        <span className="text-[9.5px] text-[#9ca3af]">Opacité ({selected.bgOpacityPct ?? 75}%)</span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={selected.bgOpacityPct ?? 75}
                          onChange={(e) => onUpdateText(selected.id, { bgOpacityPct: Number(e.target.value) })}
                          className="w-full studio-range-mint"
                        />
                      </div>
                      <div>
                        <span className="text-[9.5px] text-[#9ca3af]">Arrondi ({selected.bgRadiusPx ?? 14}px)</span>
                        <input
                          type="range"
                          min={0}
                          max={48}
                          value={selected.bgRadiusPx ?? 14}
                          onChange={(e) => onUpdateText(selected.id, { bgRadiusPx: Number(e.target.value) })}
                          className="w-full studio-range-mint"
                        />
                      </div>
                      <div className="col-span-2">
                        <span className="text-[9.5px] text-[#9ca3af]">Épaisseur bordure ({selected.bgBorderWidthPx ?? 0}px)</span>
                        <input
                          type="range"
                          min={0}
                          max={10}
                          value={selected.bgBorderWidthPx ?? 0}
                          onChange={(e) => onUpdateText(selected.id, { bgBorderWidthPx: Number(e.target.value) })}
                          className="w-full studio-range-mint"
                        />
                      </div>
                    </div>
                  )}

                  {/* Contour (stroke) */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-[#9ca3af] w-16">Contour</span>
                    <input
                      type="range"
                      min={0}
                      max={10}
                      step={0.5}
                      value={selected.strokeWidthPx ?? 0}
                      onChange={(e) => onUpdateText(selected.id, { strokeWidthPx: Number(e.target.value) })}
                      className="flex-1 studio-range-mint"
                    />
                    <input
                      type="color"
                      value={selected.strokeColor || '#000000'}
                      onChange={(e) => onUpdateText(selected.id, { strokeColor: e.target.value })}
                      className="w-6 h-6 rounded border border-[#313540] bg-transparent cursor-pointer"
                    />
                  </div>

                  {/* Gradient toggle */}
                  <div className="flex items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-1.5 text-[10.5px] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(selected.gradientEnabled)}
                        onChange={(e) =>
                          onUpdateText(selected.id, {
                            gradientEnabled: e.target.checked,
                            gradientFrom: selected.gradientFrom || selected.color,
                            gradientTo: selected.gradientTo || '#F59E0B',
                          })
                        }
                      />
                      <span>Dégradé texte</span>
                    </label>
                    {selected.gradientEnabled && (
                      <div className="flex items-center gap-1">
                        <input
                          type="color"
                          value={selected.gradientFrom || selected.color}
                          onChange={(e) => onUpdateText(selected.id, { gradientFrom: e.target.value })}
                          className="w-6 h-6 rounded border border-[#313540] bg-transparent cursor-pointer"
                        />
                        <input
                          type="color"
                          value={selected.gradientTo || '#F59E0B'}
                          onChange={(e) => onUpdateText(selected.id, { gradientTo: e.target.value })}
                          className="w-6 h-6 rounded border border-[#313540] bg-transparent cursor-pointer"
                        />
                      </div>
                    )}
                  </div>

                  {/* Shadow toggle */}
                  <div className="flex items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-1.5 text-[10.5px] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selected.shadowEnabled !== false}
                        onChange={(e) => onUpdateText(selected.id, { shadowEnabled: e.target.checked })}
                      />
                      <span>Ombre portée</span>
                    </label>
                    <input
                      type="color"
                      value={selected.shadowColor || '#000000'}
                      onChange={(e) => onUpdateText(selected.id, { shadowColor: e.target.value, shadowEnabled: true })}
                      className="w-6 h-6 rounded border border-[#313540] bg-transparent cursor-pointer"
                    />
                  </div>
                </div>
              </>
            )}

            {subTab === 'motion' && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold uppercase text-[#9ca3af]">Animation d’entrée</label>
                  <select
                    value={selected.animIn || 'fade'}
                    onChange={(e) => onUpdateText(selected.id, { animIn: e.target.value as TextOverlayAnimInId })}
                    className="w-full h-8 px-2 rounded bg-[#121316] border border-[#30343d] text-xs text-white"
                  >
                    {ANIM_IN_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>{o.label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold uppercase text-[#9ca3af]">Animation de sortie</label>
                  <select
                    value={selected.animOut || 'fade'}
                    onChange={(e) => onUpdateText(selected.id, { animOut: e.target.value as TextOverlayAnimOutId })}
                    className="w-full h-8 px-2 rounded bg-[#121316] border border-[#30343d] text-xs text-white"
                  >
                    {ANIM_OUT_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>{o.label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold uppercase text-[#9ca3af]">Animation continue</label>
                  <select
                    value={selected.animLoop || 'none'}
                    onChange={(e) => onUpdateText(selected.id, { animLoop: e.target.value as TextOverlayAnimLoopId })}
                    className="w-full h-8 px-2 rounded bg-[#121316] border border-[#30343d] text-xs text-white"
                  >
                    {ANIM_LOOP_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>{o.label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold uppercase text-[#9ca3af]">Courbe d’accélération (Easing)</label>
                  <select
                    value={selected.easing || 'ease_in_out'}
                    onChange={(e) => onUpdateText(selected.id, { easing: e.target.value as TextOverlayEasingId })}
                    className="w-full h-8 px-2 rounded bg-[#121316] border border-[#30343d] text-xs text-white"
                  >
                    {EASING_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>{o.label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-0.5">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-[#9ca3af]">Vitesse</span>
                    <span className="font-mono">{(selected.animSpeed ?? 1).toFixed(2)}×</span>
                  </div>
                  <input
                    type="range"
                    min={0.25}
                    max={3}
                    step={0.05}
                    value={selected.animSpeed ?? 1}
                    onChange={(e) => onUpdateText(selected.id, { animSpeed: Number(e.target.value) })}
                    className="w-full studio-range-mint"
                  />
                </div>

                <div className="space-y-0.5">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-[#9ca3af]">Durée de l’effet</span>
                    <span className="font-mono">{(selected.animDurationSec ?? 0.5).toFixed(2)} s</span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={4}
                    step={0.05}
                    value={selected.animDurationSec ?? 0.5}
                    onChange={(e) => onUpdateText(selected.id, { animDurationSec: Number(e.target.value) })}
                    className="w-full studio-range-mint"
                  />
                </div>
              </div>
            )}

            {subTab === 'keyframes' && (
              <div className="space-y-3">
                <p className="text-[10.5px] text-[#9ca3af] leading-relaxed">
                  Placez la tête de lecture, déplacez ou pivotez le texte, puis ajoutez une image clé (keyframe) pour une interpolation fluide automatique.
                </p>
                <button
                  type="button"
                  onClick={handleAddKeyframe}
                  className="w-full h-8 rounded bg-[#c8a45d] hover:bg-[#d6b56f] text-[#0e0e11] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Diamond className="w-3.5 h-3.5" />
                  <span>Ajouter image clé à {currentTimeSec.toFixed(1)}s</span>
                </button>

                <div className="space-y-1.5">
                  {(selected.keyframes || []).length === 0 ? (
                    <div className="py-4 text-center text-[10.5px] text-[#7c8492]">
                      Aucune image clé définie.
                    </div>
                  ) : (
                    (selected.keyframes || []).map((kf) => (
                      <div
                        key={kf.id}
                        className="px-2.5 py-2 rounded bg-[#14161a] border border-[#2b2e35] flex items-center justify-between gap-2"
                      >
                        <button
                          type="button"
                          onClick={() => onSeek(selected.startSec + kf.timeSec)}
                          className="flex items-center gap-2 text-left cursor-pointer hover:text-white"
                        >
                          <Diamond className="w-3 h-3 text-[#60a5fa] shrink-0" />
                          <span className="font-mono text-[10.5px]">+{kf.timeSec.toFixed(2)}s</span>
                          <span className="text-[9.5px] text-[#8e95a3]">
                            X:{Math.round(kf.xPct ?? selected.xPct)}% Y:{Math.round(kf.yPct ?? selected.yPct)}%
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateText(selected.id, {
                              keyframes: (selected.keyframes || []).filter((k) => k.id !== kf.id),
                            })
                          }
                          aria-label="Supprimer image clé"
                          className="text-[#8e95a3] hover:text-[#fca5a5] cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
