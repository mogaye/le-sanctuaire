import React, { useMemo, useState } from 'react';
import {
  AudioLines,
  BookOpen,
  Captions,
  Check,
  ChevronLeft,
  Film,
  GripVertical,
  Image as ImageIcon,
  Layers,
  Mic,
  Monitor,
  Music,
  Palette,
  Play,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Square,
  Star,
  Type,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import type { StudioLeftToolId } from './StudioLeftToolRail';
import type { StudioBackgroundCardItem } from './StudioMediaBrowserPanel';
import {
  STUDIO_COLOR_PRESETS,
  type StudioColorGradingConfig,
  type StudioColorPreset,
  buildPresetThumbnailCssFilter,
} from '../../utils/studioColorGrading';
import {
  QURAN_BACKGROUND_ANIMATIONS,
  type QuranBackgroundAnimationId,
} from '../../utils/quranImageTransitions';
import {
  VIDEO_FORMAT_PRESETS,
  type VideoFormatId,
  formatTimeMMSS,
} from '../../utils/mobileVideoStudioUtils';
import type { StudioContentMode } from '../../utils/quizVideoUtils';
import type { ImportedVoiceAudioItem } from '../../utils/voiceNoteUtils';
import type { SubtitleCue } from '../../utils/subtitleUtils';
import type {
  StudioTextOverlayItem,
  TextOverlayAnimInId,
  TextOverlayAnimLoopId,
  TextOverlayAnimOutId,
} from '../../utils/studioTextOverlays';
import {
  setActiveDraggedPoolItem,
  writeDraggedPoolItemToDataTransfer,
} from '../../utils/studioTimelineDrag';

const TOOL_TITLES: Record<StudioLeftToolId, string> = {
  media: 'Médias',
  audio: 'Audio & SFX',
  titles: 'Textes & Titres',
  subtitles: 'Sous-titres',
  effects: 'Effets visuels',
  transitions: 'Transitions',
  animations: 'Animations',
  backgrounds: 'Arrière-plans',
  templates: 'Modèles & Formats',
  color: 'Étalonnage couleur',
  content: 'Contenu',
  layers: 'Calques',
  presets_lut: 'Préréglages LUT',
  branding: 'Logo & Signature',
  logo_overlay: 'Logo & Texte',
};

const TITLE_TEMPLATES: Array<{
  id: string;
  label: string;
  sample: string;
  category: string;
  patch: Partial<StudioTextOverlayItem>;
}> = [
  {
    id: 'main_title',
    label: 'Titre principal',
    sample: 'Le Sanctuaire',
    category: 'Titre',
    patch: { fontSizePct: 6.2, bold: true, fontWeight: 700, yPct: 48, color: '#F8F9FA', bgStyle: 'none' },
  },
  {
    id: 'subtitle_line',
    label: 'Sous-titre',
    sample: 'Rappel apaisant pour le cœur',
    category: 'Sous-titre',
    patch: { fontSizePct: 3.6, bold: false, fontWeight: 400, yPct: 58, color: '#D4D8E1', bgStyle: 'none' },
  },
  {
    id: 'chapter_title',
    label: 'Titre de chapitre',
    sample: 'CHAPITRE I — LA PATIENCE',
    category: 'Structure',
    patch: { fontSizePct: 3.4, bold: true, fontWeight: 700, letterSpacingPx: 3, yPct: 44, color: '#DFC07A', bgStyle: 'none' },
  },
  {
    id: 'quran_quote',
    label: 'Citation coranique',
    sample: '« Certes, après la difficulté vient la facilité. »',
    category: 'Coran',
    patch: { fontSizePct: 4.1, italic: true, yPct: 50, color: '#F8F6EE', bgStyle: 'dark_pill' },
  },
  {
    id: 'surah_ref',
    label: 'Référence de sourate',
    sample: 'Sourate Al-Baqara (2)',
    category: 'Coran',
    patch: { fontSizePct: 3.1, bold: true, yPct: 16, color: '#DFC07A', bgStyle: 'dark_pill' },
  },
  {
    id: 'verse_ref',
    label: 'Référence de verset',
    sample: 'Verset 286',
    category: 'Coran',
    patch: { fontSizePct: 2.8, bold: false, yPct: 84, color: '#E5E7EB', bgStyle: 'dark_pill' },
  },
  {
    id: 'explainer',
    label: 'Texte explicatif',
    sample: 'Contexte et enseignement du verset',
    category: 'Éducatif',
    patch: { fontSizePct: 3.2, bold: false, yPct: 76, color: '#F3F4F6', bgStyle: 'dark_pill' },
  },
  {
    id: 'outro',
    label: 'Texte de conclusion',
    sample: 'Partagez ce rappel autour de vous',
    category: 'Outro',
    patch: { fontSizePct: 3.8, bold: true, yPct: 52, color: '#DFC07A', bgStyle: 'none' },
  },
  {
    id: 'custom',
    label: 'Texte personnalisé',
    sample: 'Nouveau texte',
    category: 'Libre',
    patch: { fontSizePct: 4.0, bold: true, yPct: 50, color: '#FFFFFF', bgStyle: 'none' },
  },
];

const TEXT_ANIM_IN_CARDS: Array<{ id: TextOverlayAnimInId; label: string; desc: string }> = [
  { id: 'fade', label: 'Fondu doux', desc: 'Apparition progressive' },
  { id: 'slide_up', label: 'Glissement haut', desc: 'Remonte avec fluidité' },
  { id: 'slide_down', label: 'Glissement bas', desc: 'Descend en douceur' },
  { id: 'zoom_in', label: 'Zoom avant', desc: 'Mise en avant subtile' },
  { id: 'typewriter', label: 'Machine à écrire', desc: 'Révélation lettre à lettre' },
  { id: 'word_by_word', label: 'Mot par mot', desc: 'Cadence de lecture' },
];

const TEXT_ANIM_LOOP_CARDS: Array<{ id: TextOverlayAnimLoopId; label: string; desc: string }> = [
  { id: 'none', label: 'Fixe', desc: 'Sans mouvement continu' },
  { id: 'pulse', label: 'Pulsation douce', desc: 'Respiration subtile' },
  { id: 'float', label: 'Flottement', desc: 'Lévitation verticale' },
  { id: 'glow', label: 'Lueur continue', desc: 'Halo lumineux discret' },
];

const TEXT_ANIM_OUT_CARDS: Array<{ id: TextOverlayAnimOutId; label: string; desc: string }> = [
  { id: 'fade', label: 'Fondu sortant', desc: 'Disparition progressive' },
  { id: 'slide_down', label: 'Glissement bas', desc: 'Sortie vers le bas' },
  { id: 'slide_up', label: 'Glissement haut', desc: 'Sortie vers le haut' },
  { id: 'zoom_out', label: 'Zoom arrière', desc: 'Retrait cinématographique' },
];

export interface StudioLibraryPanelProps {
  activeTool: StudioLeftToolId;
  onCollapse: () => void;
  /** Rendered inside the `media` tool slot (existing StudioDaVinciMediaPool) */
  mediaPoolNode: React.ReactNode;
  /** Rendered inside the `transitions` tool slot (existing StudioTransitionsPanel) */
  transitionsNode: React.ReactNode;
  /** Rendered inside the `titles` tool slot when user switches to editor sub-view */
  titlesEditorNode: React.ReactNode;
  // Audio
  voiceAudioLibrary: ImportedVoiceAudioItem[];
  activeVoiceAudioId: string | null;
  onTriggerImportAudio: () => void;
  onInsertAudioClip: (item: ImportedVoiceAudioItem) => void;
  onOpenAudioInspector: () => void;
  // Titles
  onAddTextTemplate: (text: string, patch?: Partial<StudioTextOverlayItem>) => void;
  selectedTextOverlay: StudioTextOverlayItem | null;
  onUpdateTextOverlay: (id: string, patch: Partial<StudioTextOverlayItem>) => void;
  // Subtitles
  subtitleCues: SubtitleCue[];
  onTriggerImportSubtitles: () => void;
  onOpenSubtitleDrawer: () => void;
  onSeek: (sec: number) => void;
  // Effects
  bgVeilOpacity: number;
  onChangeBgVeilOpacity: (val: number) => void;
  bgBlackBackdrop: boolean;
  onToggleBgBlackBackdrop: () => void;
  textShadowBoost: number;
  onChangeTextShadowBoost: (val: number) => void;
  textOutlineGlowEnabled: boolean;
  onToggleTextOutlineGlow: () => void;
  bypassColorGrading: boolean;
  onToggleBypassColorGrading: () => void;
  onOpenEffectsInspector: () => void;
  // Animations
  bgImageMotion: boolean;
  bgMotionStyle: QuranBackgroundAnimationId;
  onToggleBgImageMotion: (enabled: boolean) => void;
  onSelectBgMotionStyle: (id: QuranBackgroundAnimationId) => void;
  // Backgrounds
  allBackgroundCards: StudioBackgroundCardItem[];
  activeBgId: string;
  favoriteBgIds: string[];
  onToggleFavoriteBgId: (id: string) => void;
  onSelectSingleBg: (id: string, kind: 'image' | 'video') => void;
  onTriggerUploadMedia: () => void;
  // Templates / modes / formats
  contentMode: StudioContentMode;
  onChangeContentMode: (mode: StudioContentMode) => void;
  activeFormatId: VideoFormatId;
  onSelectFormat: (id: VideoFormatId) => void;
  onOpenSurahPicker: () => void;
  onOpenContentInspector: () => void;
  // Color grading presets
  colorGrading: StudioColorGradingConfig;
  customColorPresets: StudioColorPreset[];
  onApplyColorPreset: (preset: StudioColorPreset) => void;
  onResetColorGrading: () => void;
  onOpenColorInspector: () => void;
}

export const StudioLibraryPanel: React.FC<StudioLibraryPanelProps> = ({
  activeTool,
  onCollapse,
  mediaPoolNode,
  transitionsNode,
  titlesEditorNode,
  voiceAudioLibrary,
  activeVoiceAudioId,
  onTriggerImportAudio,
  onInsertAudioClip,
  onOpenAudioInspector,
  onAddTextTemplate,
  selectedTextOverlay,
  onUpdateTextOverlay,
  subtitleCues,
  onTriggerImportSubtitles,
  onOpenSubtitleDrawer,
  onSeek,
  bgVeilOpacity,
  onChangeBgVeilOpacity,
  bgBlackBackdrop,
  onToggleBgBlackBackdrop,
  textShadowBoost,
  onChangeTextShadowBoost,
  textOutlineGlowEnabled,
  onToggleTextOutlineGlow,
  bypassColorGrading,
  onToggleBypassColorGrading,
  onOpenEffectsInspector,
  bgImageMotion,
  bgMotionStyle,
  onToggleBgImageMotion,
  onSelectBgMotionStyle,
  allBackgroundCards,
  activeBgId,
  favoriteBgIds,
  onToggleFavoriteBgId,
  onSelectSingleBg,
  onTriggerUploadMedia,
  contentMode,
  onChangeContentMode,
  activeFormatId,
  onSelectFormat,
  onOpenSurahPicker,
  onOpenContentInspector,
  colorGrading,
  customColorPresets,
  onApplyColorPreset,
  onResetColorGrading,
  onOpenColorInspector,
}) => {
  const [searchText, setSearchText] = useState('');
  const [titlesView, setTitlesView] = useState<'templates' | 'editor'>('templates');
  const [bgCategory, setBgCategory] = useState<'all' | 'image' | 'video' | 'favorites'>('all');

  const filteredAudio = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return voiceAudioLibrary;
    return voiceAudioLibrary.filter((a) => a.name.toLowerCase().includes(q));
  }, [voiceAudioLibrary, searchText]);

  const filteredBackgrounds = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return allBackgroundCards.filter((item) => {
      if (bgCategory === 'image' && item.kind !== 'image') return false;
      if (bgCategory === 'video' && item.kind !== 'video') return false;
      if (bgCategory === 'favorites' && !favoriteBgIds.includes(item.id)) return false;
      if (q && !item.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [allBackgroundCards, bgCategory, favoriteBgIds, searchText]);

  const allColorPresets = useMemo(
    () => [...STUDIO_COLOR_PRESETS, ...customColorPresets],
    [customColorPresets]
  );

  // Full-panel delegation for Media and Transitions keeps existing specialized UX intact
  if (activeTool === 'media') {
    return (
      <div
        data-testid="studio-library-panel"
        className="w-full h-full flex flex-col bg-[#121317] text-[#e5e7eb] overflow-hidden"
      >
        <div className="shrink-0 h-[36px] px-3 border-b border-[#23252d] bg-[#14151a] flex items-center justify-between gap-2 select-none">
          <span className="text-[11px] font-semibold tracking-wide text-[#e5e7eb] truncate">
            {TOOL_TITLES.media}
          </span>
          <button
            type="button"
            onClick={onCollapse}
            title="Réduire la bibliothèque"
            aria-label="Réduire la bibliothèque"
            className="w-6 h-6 rounded flex items-center justify-center text-[#8e95a3] hover:text-white hover:bg-[#1e2027] cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">{mediaPoolNode}</div>
      </div>
    );
  }

  return (
    <div
      data-testid="studio-library-panel"
      className="w-full h-full flex flex-col bg-[#121317] text-[#e5e7eb] overflow-hidden"
    >
      {/* Unified Header */}
      <div className="shrink-0 h-[36px] px-3 border-b border-[#23252d] bg-[#14151a] flex items-center justify-between gap-2 select-none">
        <span className="text-[11px] font-semibold tracking-wide text-[#e5e7eb] truncate">
          {TOOL_TITLES[activeTool] || 'Bibliothèque'}
        </span>
        <button
          type="button"
          onClick={onCollapse}
          title="Réduire la bibliothèque"
          aria-label="Réduire la bibliothèque"
          className="w-6 h-6 rounded flex items-center justify-center text-[#8e95a3] hover:text-white hover:bg-[#1e2027] cursor-pointer transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Transitions delegates directly to existing StudioTransitionsPanel */}
      {activeTool === 'transitions' && (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">{transitionsNode}</div>
      )}

      {/* Audio Library */}
      {activeTool === 'audio' && (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <div className="shrink-0 p-2.5 border-b border-[#23252d] space-y-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onTriggerImportAudio}
                className="flex-1 h-8 px-2.5 rounded-md bg-[#c8a45d] hover:bg-[#d6b56f] text-[#0e0e11] text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Importer audio</span>
              </button>
              <button
                type="button"
                onClick={onOpenAudioInspector}
                title="Ouvrir le mixage audio et les effets sonores dans l’inspecteur"
                className="h-8 px-2.5 rounded-md bg-[#1c1e24] hover:bg-[#252830] border border-[#2c2f38] text-[10.5px] font-medium text-[#d1d5db] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#c8a45d]" />
                <span>Mix & SFX</span>
              </button>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#6b7280] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Rechercher un audio…"
                className="w-full h-7 pl-8 pr-7 rounded-md bg-[#0d0e12] border border-[#272932] text-[11px] text-[#e5e7eb] placeholder:text-[#6b7280] focus:outline-none focus:border-[#c8a45d]"
              />
              {searchText && (
                <button
                  type="button"
                  onClick={() => setSearchText('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6b7280] hover:text-white cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto p-2.5 space-y-1.5">
            {filteredAudio.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#2b2e37] bg-[#16171d] px-3 py-6 text-center space-y-2">
                <AudioLines className="w-6 h-6 text-[#c8a45d]/70 mx-auto" />
                <p className="text-[11px] text-[#9ca3af] leading-relaxed">
                  {voiceAudioLibrary.length === 0
                    ? 'Aucun fichier audio importé. Ajoutez une voix off, un nasheed ou une ambiance.'
                    : 'Aucun résultat pour cette recherche.'}
                </p>
              </div>
            ) : (
              filteredAudio.map((item) => {
                const isActive = activeVoiceAudioId === item.id;
                return (
                  <div
                    key={item.id}
                    draggable
                    onDragStart={(e) =>
                      writeDraggedPoolItemToDataTransfer(e.dataTransfer, {
                        kind: 'audio',
                        id: item.id,
                        label: item.name,
                        durationSec: item.durationSec,
                      })
                    }
                    onDragEnd={() => setActiveDraggedPoolItem(null)}
                    className={`group rounded-md border px-2.5 py-2 flex items-center gap-2 transition-colors ${
                      isActive
                        ? 'bg-[#c8a45d]/12 border-[#c8a45d]/70 text-white'
                        : 'bg-[#17191f] border-[#252831] text-[#d1d5db] hover:border-[#393d4a]'
                    }`}
                  >
                    <GripVertical className="w-3 h-3 text-[#5b6270] shrink-0 cursor-grab" />
                    <div className="w-7 h-7 rounded bg-[#1f222a] flex items-center justify-center shrink-0">
                      <Music className="w-3.5 h-3.5 text-[#c8a45d]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[11px] font-medium truncate">{item.name}</div>
                      <div className="text-[9.5px] text-[#8e95a3] font-mono tabular-nums">
                        {formatTimeMMSS(item.durationSec)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onInsertAudioClip(item)}
                      title="Ajouter à la timeline"
                      className="h-6 px-2 rounded bg-[#23262e] hover:bg-[#c8a45d] hover:text-[#0e0e11] text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors shrink-0"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Titles & Text Templates */}
      {activeTool === 'titles' && (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <div className="shrink-0 grid grid-cols-2 border-b border-[#23252d] bg-[#14151a]">
            <button
              type="button"
              onClick={() => setTitlesView('templates')}
              className={`h-8 text-[10.5px] font-semibold border-b-2 transition-colors cursor-pointer ${
                titlesView === 'templates'
                  ? 'border-[#c8a45d] text-[#f3f4f6] bg-[#191b22]'
                  : 'border-transparent text-[#8e95a3] hover:text-white'
              }`}
            >
              Modèles ({TITLE_TEMPLATES.length})
            </button>
            <button
              type="button"
              onClick={() => setTitlesView('editor')}
              className={`h-8 text-[10.5px] font-semibold border-b-2 transition-colors cursor-pointer ${
                titlesView === 'editor'
                  ? 'border-[#c8a45d] text-[#f3f4f6] bg-[#191b22]'
                  : 'border-transparent text-[#8e95a3] hover:text-white'
              }`}
            >
              Éditeur de texte
            </button>
          </div>

          {titlesView === 'editor' ? (
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden">{titlesEditorNode}</div>
          ) : (
            <div className="flex-1 min-h-0 overflow-y-auto p-2.5 space-y-2">
              <button
                type="button"
                onClick={() => onAddTextTemplate('Nouveau titre', TITLE_TEMPLATES[0].patch)}
                className="w-full h-8 rounded-md bg-[#c8a45d] hover:bg-[#d6b56f] text-[#0e0e11] text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ajouter un texte</span>
              </button>

              <p className="text-[10px] text-[#8e95a3] leading-relaxed px-0.5">
                Cliquez ou glissez un modèle vers la timeline pour l’ajouter instantanément.
              </p>

              <div className="space-y-1.5">
                {TITLE_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    draggable
                    onDragStart={(e) =>
                      writeDraggedPoolItemToDataTransfer(e.dataTransfer, {
                        kind: 'subtitle',
                        id: `tpl_${tpl.id}`,
                        label: tpl.label,
                        cueCount: 1,
                        previewText: tpl.sample,
                      })
                    }
                    onDragEnd={() => setActiveDraggedPoolItem(null)}
                    onClick={() => onAddTextTemplate(tpl.sample, tpl.patch)}
                    className="w-full rounded-md border border-[#262932] bg-[#17191f] hover:border-[#c8a45d]/70 hover:bg-[#1c1e26] p-2.5 text-left transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[10.5px] font-semibold text-[#e5e7eb] truncate">
                        {tpl.label}
                      </span>
                      <span className="text-[9px] uppercase tracking-wider text-[#9ca3af] shrink-0">
                        {tpl.category}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#c8a45d] truncate font-medium">
                      {tpl.sample}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Subtitles */}
      {activeTool === 'subtitles' && (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <div className="shrink-0 p-2.5 border-b border-[#23252d] space-y-2">
            <button
              type="button"
              onClick={onOpenSubtitleDrawer}
              className="w-full h-8 rounded-md bg-[#c8a45d] hover:bg-[#d6b56f] text-[#0e0e11] text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Captions className="w-3.5 h-3.5" />
              <span>Ouvrir le studio sous-titres</span>
            </button>
            <button
              type="button"
              onClick={onTriggerImportSubtitles}
              className="w-full h-7 rounded-md bg-[#1c1e24] hover:bg-[#252830] border border-[#2c2f38] text-[10.5px] font-medium text-[#d1d5db] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Upload className="w-3 h-3 text-[#c8a45d]" />
              <span>Importer fichier SRT / VTT</span>
            </button>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto p-2.5 space-y-1.5">
            <div className="flex items-center justify-between text-[10px] text-[#8e95a3] px-0.5 mb-1">
              <span>Lignes actives</span>
              <span className="font-mono tabular-nums">{subtitleCues.length}</span>
            </div>
            {subtitleCues.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#2b2e37] bg-[#16171d] px-3 py-6 text-center space-y-2">
                <Captions className="w-6 h-6 text-[#c8a45d]/70 mx-auto" />
                <p className="text-[11px] text-[#9ca3af] leading-relaxed">
                  Importez un fichier SRT/VTT ou ouvrez le studio pour créer et synchroniser vos sous-titres.
                </p>
              </div>
            ) : (
              subtitleCues.slice(0, 80).map((cue, idx) => (
                <button
                  key={cue.id || idx}
                  type="button"
                  onClick={() => onSeek(cue.startSec)}
                  className="w-full rounded-md border border-[#252831] bg-[#17191f] hover:border-[#c8a45d]/60 px-2.5 py-2 text-left cursor-pointer transition-colors"
                >
                  <div className="flex items-center justify-between text-[9.5px] font-mono tabular-nums text-[#c8a45d] mb-0.5">
                    <span>#{idx + 1}</span>
                    <span>
                      {formatTimeMMSS(cue.startSec)} → {formatTimeMMSS(cue.endSec)}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#e5e7eb] line-clamp-2">{cue.text}</div>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {/* Visual Effects */}
      {activeTool === 'effects' && (
        <div className="flex-1 min-h-0 overflow-y-auto p-2.5 space-y-3">
          <div className="rounded-md border border-[#252831] bg-[#17191f] p-2.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-semibold text-[#e5e7eb]">Voile d’assombrissement</span>
              <span className="text-[10px] font-mono tabular-nums text-[#c8a45d]">{bgVeilOpacity}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={95}
              value={bgVeilOpacity}
              onChange={(e) => onChangeBgVeilOpacity(Number(e.target.value))}
              className="w-full studio-range-mint"
            />
          </div>

          <div className="rounded-md border border-[#252831] bg-[#17191f] p-2.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-semibold text-[#e5e7eb]">Ombre du texte</span>
              <span className="text-[10px] font-mono tabular-nums text-[#c8a45d]">{textShadowBoost}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={textShadowBoost}
              onChange={(e) => onChangeTextShadowBoost(Number(e.target.value))}
              className="w-full studio-range-mint"
            />
          </div>

          <div className="space-y-1.5">
            <button
              type="button"
              onClick={onToggleBgBlackBackdrop}
              className={`w-full px-2.5 py-2 rounded-md border flex items-center justify-between text-[11px] cursor-pointer transition-colors ${
                bgBlackBackdrop
                  ? 'bg-[#c8a45d]/12 border-[#c8a45d]/70 text-white'
                  : 'bg-[#17191f] border-[#252831] text-[#cbd5e1] hover:border-[#3b3f4d]'
              }`}
            >
              <span>Fond noir de contraste</span>
              <span className="text-[10px] font-semibold text-[#c8a45d]">
                {bgBlackBackdrop ? 'Actif' : 'Inactif'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleTextOutlineGlow}
              className={`w-full px-2.5 py-2 rounded-md border flex items-center justify-between text-[11px] cursor-pointer transition-colors ${
                textOutlineGlowEnabled
                  ? 'bg-[#c8a45d]/12 border-[#c8a45d]/70 text-white'
                  : 'bg-[#17191f] border-[#252831] text-[#cbd5e1] hover:border-[#3b3f4d]'
              }`}
            >
              <span>Contour & lueur du texte</span>
              <span className="text-[10px] font-semibold text-[#c8a45d]">
                {textOutlineGlowEnabled ? 'Actif' : 'Inactif'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleBypassColorGrading}
              className={`w-full px-2.5 py-2 rounded-md border flex items-center justify-between text-[11px] cursor-pointer transition-colors ${
                bypassColorGrading
                  ? 'bg-[#c8a45d]/12 border-[#c8a45d]/70 text-white'
                  : 'bg-[#17191f] border-[#252831] text-[#cbd5e1] hover:border-[#3b3f4d]'
              }`}
            >
              <span>Comparer avant / après (Bypass)</span>
              <span className="text-[10px] font-semibold text-[#c8a45d]">
                {bypassColorGrading ? 'Original' : 'Étalonné'}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenEffectsInspector}
            className="w-full h-8 rounded-md bg-[#1c1e24] hover:bg-[#252830] border border-[#2c2f38] text-[11px] font-medium text-[#e5e7eb] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#c8a45d]" />
            <span>Réglages complets dans l’inspecteur</span>
          </button>
        </div>
      )}

      {/* Animations (In / Loop / Out + Background Motion) */}
      {activeTool === 'animations' && (
        <div className="flex-1 min-h-0 overflow-y-auto p-2.5 space-y-3.5">
          {/* Background motion */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9ca3af]">
                Arrière-plan (mouvement)
              </span>
              <button
                type="button"
                onClick={() => onToggleBgImageMotion(!bgImageMotion)}
                className="text-[10px] font-semibold text-[#c8a45d] hover:text-[#dfc07a] cursor-pointer"
              >
                {bgImageMotion ? 'Désactiver' : 'Activer'}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {QURAN_BACKGROUND_ANIMATIONS.map((anim) => {
                const active = bgImageMotion && bgMotionStyle === anim.id;
                return (
                  <button
                    key={anim.id}
                    type="button"
                    onClick={() => {
                      onToggleBgImageMotion(true);
                      onSelectBgMotionStyle(anim.id);
                    }}
                    title={anim.description}
                    className={`rounded-md border p-2 text-left cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#c8a45d]/14 border-[#c8a45d] text-white'
                        : 'bg-[#17191f] border-[#252831] text-[#d1d5db] hover:border-[#3b3f4d]'
                    }`}
                  >
                    <div className="text-[10.5px] font-semibold truncate">{anim.label}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Text Animations (if a text overlay is selected) */}
          <div className="space-y-3 pt-2 border-t border-[#23252d]">
            {!selectedTextOverlay ? (
              <p className="text-[10.5px] text-[#8e95a3] leading-relaxed px-0.5">
                Sélectionnez un calque texte sur le moniteur ou la timeline pour régler ses animations d’entrée, de boucle et de sortie.
              </p>
            ) : (
              <>
                <div className="space-y-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9ca3af] px-0.5">
                    Entrée
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {TEXT_ANIM_IN_CARDS.map((a) => {
                      const active = selectedTextOverlay.animIn === a.id;
                      return (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => onUpdateTextOverlay(selectedTextOverlay.id, { animIn: a.id })}
                          className={`rounded-md border p-2 text-left cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#c8a45d]/14 border-[#c8a45d] text-white'
                              : 'bg-[#17191f] border-[#252831] text-[#d1d5db] hover:border-[#3b3f4d]'
                          }`}
                        >
                          <div className="text-[10.5px] font-semibold truncate">{a.label}</div>
                          <div className="text-[9.5px] text-[#8e95a3] truncate">{a.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9ca3af] px-0.5">
                    Pendant l’affichage
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {TEXT_ANIM_LOOP_CARDS.map((a) => {
                      const active = (selectedTextOverlay.animLoop || 'none') === a.id;
                      return (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => onUpdateTextOverlay(selectedTextOverlay.id, { animLoop: a.id })}
                          className={`rounded-md border p-2 text-left cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#c8a45d]/14 border-[#c8a45d] text-white'
                              : 'bg-[#17191f] border-[#252831] text-[#d1d5db] hover:border-[#3b3f4d]'
                          }`}
                        >
                          <div className="text-[10.5px] font-semibold truncate">{a.label}</div>
                          <div className="text-[9.5px] text-[#8e95a3] truncate">{a.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9ca3af] px-0.5">
                    Sortie
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {TEXT_ANIM_OUT_CARDS.map((a) => {
                      const active = selectedTextOverlay.animOut === a.id;
                      return (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => onUpdateTextOverlay(selectedTextOverlay.id, { animOut: a.id })}
                          className={`rounded-md border p-2 text-left cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#c8a45d]/14 border-[#c8a45d] text-white'
                              : 'bg-[#17191f] border-[#252831] text-[#d1d5db] hover:border-[#3b3f4d]'
                          }`}
                        >
                          <div className="text-[10.5px] font-semibold truncate">{a.label}</div>
                          <div className="text-[9.5px] text-[#8e95a3] truncate">{a.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Backgrounds Visual Grid */}
      {activeTool === 'backgrounds' && (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <div className="shrink-0 p-2.5 border-b border-[#23252d] space-y-2">
            <div className="flex items-center gap-1.5">
              <div className="relative flex-1 min-w-0">
                <Search className="w-3.5 h-3.5 text-[#6b7280] absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Filtrer les fonds…"
                  className="w-full h-7 pl-7 pr-2 rounded-md bg-[#0d0e12] border border-[#272932] text-[11px] text-[#e5e7eb] placeholder:text-[#6b7280] focus:outline-none focus:border-[#c8a45d]"
                />
              </div>
              <button
                type="button"
                onClick={onTriggerUploadMedia}
                title="Importer un fond"
                className="h-7 w-7 rounded-md bg-[#c8a45d] hover:bg-[#d6b56f] text-[#0e0e11] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {(
                [
                  { id: 'all', label: 'Tous' },
                  { id: 'image', label: 'Images' },
                  { id: 'video', label: 'Vidéos' },
                  { id: 'favorites', label: 'Favoris' },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setBgCategory(cat.id)}
                  className={`h-6 px-2 rounded text-[10px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    bgCategory === cat.id
                      ? 'bg-[#c8a45d] text-[#0e0e11] font-semibold'
                      : 'bg-[#1b1d24] text-[#9ca3af] hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto p-2.5">
            {filteredBackgrounds.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#2b2e37] bg-[#16171d] px-3 py-6 text-center text-[11px] text-[#9ca3af]">
                Aucun arrière-plan trouvé.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {filteredBackgrounds.map((item) => {
                  const active = activeBgId === item.id;
                  const isFav = favoriteBgIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={(e) =>
                        writeDraggedPoolItemToDataTransfer(e.dataTransfer, {
                          kind: item.kind,
                          id: item.id,
                          label: item.name,
                          url: item.url,
                          thumbUrl: item.thumbUrl,
                          durationSec: item.durationSec,
                        })
                      }
                      onDragEnd={() => setActiveDraggedPoolItem(null)}
                      onClick={() => onSelectSingleBg(item.id, item.kind)}
                      className={`group relative rounded-md overflow-hidden border cursor-pointer transition-colors ${
                        active
                          ? 'border-[#c8a45d] ring-1 ring-[#c8a45d]/60'
                          : 'border-[#252831] hover:border-[#4b5161]'
                      }`}
                    >
                      <div className="aspect-video bg-[#0d0e12] relative overflow-hidden">
                        {item.kind === 'video' ? (
                          <video
                            src={item.url}
                            muted
                            playsInline
                            preload="metadata"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <img
                            src={item.thumbUrl || item.url}
                            alt={item.name}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavoriteBgId(item.id);
                          }}
                          aria-label="Favori"
                          className={`absolute top-1 right-1 w-5 h-5 rounded flex items-center justify-center cursor-pointer transition-opacity ${
                            isFav
                              ? 'bg-black/70 text-[#dfc07a] opacity-100'
                              : 'bg-black/50 text-white/70 opacity-0 group-hover:opacity-100'
                          }`}
                        >
                          <Star className={`w-2.5 h-2.5 ${isFav ? 'fill-current' : ''}`} />
                        </button>
                        {item.durationSec ? (
                          <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-black/75 text-[8.5px] font-mono tabular-nums text-white">
                            {formatTimeMMSS(item.durationSec)}
                          </span>
                        ) : null}
                      </div>
                      <div className="px-1.5 py-1 bg-[#16171d] text-[9.5px] text-[#d1d5db] truncate">
                        {item.name}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Templates, Studio Modes & Formats */}
      {activeTool === 'templates' && (
        <div className="flex-1 min-h-0 overflow-y-auto p-2.5 space-y-4">
          <div className="space-y-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9ca3af] px-0.5">
              Type de création
            </span>
            <div className="space-y-1.5">
              {(
                [
                  { id: 'quran', label: 'Vidéo Coranique', desc: 'Versets, récitation & traduction', icon: BookOpen },
                  { id: 'quiz', label: 'Quiz Islamique', desc: 'Questions animées & compte à rebours', icon: Layers },
                  { id: 'voice_note', label: 'Note Vocale / Podcast', desc: 'Onde audio & rappels parlés', icon: Mic },
                ] as Array<{
                  id: StudioContentMode;
                  label: string;
                  desc: string;
                  icon: React.ComponentType<{ className?: string }>;
                }>
              ).map((m) => {
                const Icon = m.icon;
                const active = contentMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onChangeContentMode(m.id)}
                    className={`w-full rounded-md border p-2.5 flex items-center gap-2.5 text-left cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#c8a45d]/14 border-[#c8a45d] text-white'
                        : 'bg-[#17191f] border-[#252831] text-[#d1d5db] hover:border-[#3b3f4d]'
                    }`}
                  >
                    <div className="w-8 h-8 rounded bg-[#1f222a] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-[#c8a45d]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-semibold truncate">{m.label}</div>
                      <div className="text-[9.5px] text-[#8e95a3] truncate">{m.desc}</div>
                    </div>
                    {active && <Check className="w-3.5 h-3.5 text-[#c8a45d] shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-[#23252d]">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9ca3af] px-0.5">
              Format vidéo
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {VIDEO_FORMAT_PRESETS.map((fmt) => {
                const active = activeFormatId === fmt.id;
                const Icon =
                  fmt.aspectLabel === '9:16'
                    ? Smartphone
                    : fmt.aspectLabel === '1:1'
                    ? Square
                    : Monitor;
                return (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => onSelectFormat(fmt.id)}
                    className={`rounded-md border p-2 text-left cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#c8a45d]/14 border-[#c8a45d] text-white'
                        : 'bg-[#17191f] border-[#252831] text-[#d1d5db] hover:border-[#3b3f4d]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <Icon className="w-3.5 h-3.5 text-[#c8a45d]" />
                      <span className="text-[9.5px] font-mono tabular-nums text-[#9ca3af]">
                        {fmt.aspectLabel}
                      </span>
                    </div>
                    <div className="text-[10.5px] font-semibold truncate">{fmt.label}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-[#23252d]">
            {contentMode === 'quran' && (
              <button
                type="button"
                onClick={onOpenSurahPicker}
                className="w-full h-8 rounded-md bg-[#c8a45d] hover:bg-[#d6b56f] text-[#0e0e11] text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Choisir les sourates</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenContentInspector}
              className="w-full h-8 rounded-md bg-[#1c1e24] hover:bg-[#252830] border border-[#2c2f38] text-[11px] font-medium text-[#e5e7eb] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#c8a45d]" />
              <span>Configurer le contenu</span>
            </button>
          </div>
        </div>
      )}

      {/* Color Presets / Filters */}
      {activeTool === 'color' && (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <div className="shrink-0 p-2.5 border-b border-[#23252d] flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenColorInspector}
              className="flex-1 h-8 rounded-md bg-[#c8a45d] hover:bg-[#d6b56f] text-[#0e0e11] text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
            >
              <Palette className="w-3.5 h-3.5" />
              <span>Roues couleur</span>
            </button>
            <button
              type="button"
              onClick={onResetColorGrading}
              title="Réinitialiser l’étalonnage"
              className="h-8 w-8 rounded-md bg-[#1c1e24] hover:bg-[#252830] border border-[#2c2f38] flex items-center justify-center text-[#9ca3af] hover:text-white cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto p-2.5">
            <div className="grid grid-cols-2 gap-2">
              {allColorPresets.map((preset) => {
                const active = colorGrading.presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onApplyColorPreset(preset)}
                    className={`rounded-md overflow-hidden border text-left cursor-pointer transition-colors ${
                      active
                        ? 'border-[#c8a45d] ring-1 ring-[#c8a45d]/60'
                        : 'border-[#252831] hover:border-[#4b5161]'
                    }`}
                  >
                    <div
                      className="h-12 w-full relative"
                      style={{
                        background: preset.swatchGradient,
                        filter: buildPresetThumbnailCssFilter(preset),
                      }}
                    >
                      {active && (
                        <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#c8a45d] text-[#0e0e11] flex items-center justify-center">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>
                    <div className="px-2 py-1.5 bg-[#16171d]">
                      <div className="text-[10.5px] font-semibold text-[#e5e7eb] truncate">
                        {preset.name}
                      </div>
                      <div className="text-[9px] text-[#8e95a3] truncate">{preset.subtitle}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Fallback for legacy tool IDs (content, layers, presets_lut, branding, logo_overlay) */}
      {!['media', 'audio', 'titles', 'subtitles', 'effects', 'transitions', 'animations', 'backgrounds', 'templates', 'color'].includes(activeTool) && (
        <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3">
          <p className="text-[11px] text-[#9ca3af] leading-relaxed">
            Les réglages détaillés pour <strong className="text-white">{TOOL_TITLES[activeTool]}</strong> sont ouverts dans l’inspecteur à droite.
          </p>
          <button
            type="button"
            onClick={onOpenContentInspector}
            className="w-full h-8 rounded-md bg-[#c8a45d] hover:bg-[#d6b56f] text-[#0e0e11] text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Afficher l’inspecteur</span>
          </button>
        </div>
      )}
    </div>
  );
};
