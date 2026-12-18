import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertCircle,
  BookOpen,
  Captions,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Crown,
  Droplets,
  Eye,
  EyeOff,
  FileText,
  Film,
  Headphones,
  Image as ImageIcon,
  Layers,
  Loader2,
  Lock,
  MessageSquareQuote,
  Move,
  Palette,
  Plus,
  RotateCcw,
  Sliders,
  Sparkles,
  Square,
  Sun,
  Trash2,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import type { ScriptSubtitleSyncStatus } from './SubtitleStudioDrawer';
import { ALL_114_SURAHS, CompleteSurahItem } from '../../data/quranSurahs';
import { RECITERS } from '../../data/islamicData';
import { Reciter } from '../../types';
import {
  STUDIO_GLOW_OUTLINE_SWATCHES,
  STUDIO_TEXT_COLOR_SWATCHES,
  StudioTextColorTarget,
} from '../../utils/studioMediaLibrary';
import {
  StudioSurahSelection,
  VIDEO_FORMAT_PRESETS,
  VIDEO_TEMPLATE_PRESETS,
  VideoFormatId,
  VideoTemplateId,
  normalizeVerseRange,
} from '../../utils/mobileVideoStudioUtils';
import type { StudioContentMode } from '../../utils/quizVideoUtils';
import { VideoPlanSpec } from '../../utils/subscriptionPlans';
import { QuizQuestionItem } from '../../data/islamicQuizBank';
import { QuizCategoryId } from '../../data/islamicQuizBank';
import { QuizVisualDesign } from '../../utils/quizDesignPresets';
import { QuizNarratorSettings, QuizNarratorVoiceId } from '../../utils/quizNarration';
import { ParsedQuizTextResult } from '../../utils/quizTextParser';
import {
  ImportedVoiceAudioItem,
  VoiceAudioInterval,
  VoiceNoteConfig,
  VoiceNoteLongTextMode,
  VoiceNoteTextDiscretion,
  isVoiceNotePhotoTheme,
} from '../../utils/voiceNoteUtils';
import {
  SUBTITLE_DESIGN_TEMPLATES,
  SubtitleAnimationStyle,
  SubtitleCue,
  SubtitlePosition,
  SubtitleStyleConfig,
  getSubtitleFontLabel,
  normalizeSubtitleStyle,
} from '../../utils/subtitleUtils';
import {
  DEFAULT_STUDIO_COLOR_GRADING,
  STUDIO_COLOR_PRESETS,
  StudioColorGradingConfig,
  StudioColorPreset,
  buildPresetThumbnailCssFilter,
  isColorGradingModified,
} from '../../utils/studioColorGrading';
import {
  CanvasElementTransform,
  StudioCanvasElementId,
  StudioCanvasElementsConfig,
  getStudioCanvasElementDescriptors,
  hasModifiedCanvasElements,
  normalizeCanvasElementsConfig,
} from '../../utils/studioCanvasElements';
import { StudioTemplateGrid } from './StudioTemplateGrid';
import { QuizBuilderPanel } from './QuizBuilderPanel';
import { QuizDesignPanel } from './QuizDesignPanel';
import { VoiceNoteBuilderPanel } from './VoiceNoteBuilderPanel';
import { VoiceNoteDesignPanel } from './VoiceNoteDesignPanel';
import { StudioCategoryBar } from './StudioCategoryAccordion';
import { SubtitleTemplateGrid } from './SubtitleTemplateGrid';
import { SubtitleTypographyControls } from './SubtitleTypographyControls';
import {
  StudioMediaBrowserPanel,
  StudioMediaBrowserPanelProps,
} from './StudioMediaBrowserPanel';

export type StudioRightInspectorTab =
  | 'content'
  | 'media'
  | 'layers'
  | 'adjustments'
  | 'color'
  | 'effects'
  | 'subtitles';

export type StudioInspectorTier = 'basic' | 'advanced';

function getSurahMetaLocal(surahNumber: number): CompleteSurahItem {
  return ALL_114_SURAHS.find((s) => s.number === surahNumber) || ALL_114_SURAHS[0];
}

interface ColorWheelControlProps {
  label: string;
  hue: number;
  amount: number;
  onChange: (hue: number, amount: number) => void;
  onReset: () => void;
}

const ColorWheelControl: React.FC<ColorWheelControlProps> = ({
  label,
  hue,
  amount,
  onChange,
  onReset,
}) => {
  const wheelRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const updateFromPointer = (clientX: number, clientY: number) => {
    const el = wheelRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const r = rect.width / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.min(r, Math.hypot(dx, dy));
    let deg = Math.round((Math.atan2(dy, dx) * 180) / Math.PI);
    if (deg < 0) deg += 360;
    const pct = Math.max(0, Math.min(100, Math.round((dist / r) * 100)));
    onChange(deg, pct);
  };

  const rad = (hue * Math.PI) / 180;
  const offsetRatio = (amount / 100) * 0.42;
  const dotLeft = 50 + Math.cos(rad) * offsetRatio * 100;
  const dotTop = 50 + Math.sin(rad) * offsetRatio * 100;

  return (
    <div className="flex flex-col items-center gap-1">
      <div
        ref={wheelRef}
        role="slider"
        tabIndex={0}
        aria-label={`Roue couleur ${label}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={amount}
        onPointerDown={(e) => {
          draggingRef.current = true;
          (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
          updateFromPointer(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          updateFromPointer(e.clientX, e.clientY);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onDoubleClick={onReset}
        title="Glisser pour teinter • Double-clic pour réinitialiser"
        className="relative w-16 h-16 rounded-full cursor-crosshair select-none touch-none ring-2 ring-[#CECBC2] shadow-[inset_0_2px_6px_rgba(0,0,0,0.2)]"
        style={{
          background:
            'radial-gradient(circle, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.12) 62%, rgba(255,255,255,0) 74%), conic-gradient(from 90deg, #ef4444, #f59e0b, #eab308, #22c55e, #06b6d4, #3b82f6, #8b5cf6, #ec4899, #ef4444)',
        }}
      >
        <span
          className="pointer-events-none absolute w-3 h-3 -ml-1.5 -mt-1.5 rounded-full border-2 border-white shadow"
          style={{
            left: `${dotLeft}%`,
            top: `${dotTop}%`,
            backgroundColor: `hsl(${hue}, 82%, 52%)`,
          }}
        />
      </div>
      <div className="flex items-center gap-1">
        <span className="text-[10px] font-bold text-[#4F5551]">{label}</span>
        {amount > 0 && (
          <button
            type="button"
            onClick={onReset}
            aria-label={`Réinitialiser ${label}`}
            className="text-[9px] font-mono font-bold text-[#1D4ED8] hover:underline cursor-pointer tabular-nums"
          >
            {amount}%
          </button>
        )}
      </div>
    </div>
  );
};

interface StudioRightInspectorProps {
  activeTab: StudioRightInspectorTab;
  onChangeTab: (tab: StudioRightInspectorTab) => void;
  tier: StudioInspectorTier;
  onChangeTier: (tier: StudioInspectorTier) => void;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  isCollapsed: boolean;
  // Plan & Auth
  requiresAuth: boolean;
  planRules: VideoPlanSpec;
  remainingCountOrNull: number | null;
  monthlyLimitOrNull: number | null;
  isQuizMode: boolean;
  isVoiceNoteMode: boolean;
  contentMode?: StudioContentMode;
  onChangeContentMode?: (mode: StudioContentMode) => void;
  formatId?: VideoFormatId;
  onSelectFormat?: (id: VideoFormatId) => void;
  planRestrictionNotice: string | null;
  onDismissPlanNotice: () => void;
  onOpenAuth?: () => void;
  onOpenPlansModal?: () => void;
  // Coran
  selectedSurahs: StudioSurahSelection[];
  playlistSummaryLabel: string;
  isLoadingVerses: boolean;
  onOpenSurahPicker: () => void;
  onApplySurahCompilation: (nums: number[]) => void;
  onUpdateSurahRange: (id: string, start: number, end: number) => void;
  onMoveSurahItem: (idx: number, delta: -1 | 1) => void;
  onRemoveSurahItem: (id: string) => void;
  reciterId: string;
  selectedReciter: Reciter;
  onSelectReciter: (r: Reciter) => void;
  // Quiz
  quizTitle: string;
  onChangeQuizTitle: (t: string) => void;
  quizQuestions: QuizQuestionItem[];
  onApplyQuizPack: (packId: string) => void;
  onAddQuizBankQuestion: (q: QuizQuestionItem) => void;
  onAddBlankQuizQuestion: () => void;
  onUpdateQuizQuestion: (id: string, patch: Partial<QuizQuestionItem>) => void;
  onMoveQuizQuestion: (idx: number, delta: -1 | 1) => void;
  onRemoveQuizQuestion: (id: string) => void;
  quizThinkSec: number;
  onChangeQuizThinkSec: (n: number) => void;
  quizRevealSec: number;
  onChangeQuizRevealSec: (n: number) => void;
  quizShowExplanation: boolean;
  onToggleQuizShowExplanation: () => void;
  quizSoundEnabled: boolean;
  onToggleQuizSoundEnabled: () => void;
  onJumpToQuizQuestion: (idx: number) => void;
  quizNarrator: QuizNarratorSettings;
  onChangeQuizNarrator: React.Dispatch<React.SetStateAction<QuizNarratorSettings>>;
  onPreviewQuizNarration: (text: string, voiceId: QuizNarratorVoiceId, blockId?: string) => void;
  previewingNarrationId: string | null;
  onJumpToQuizStepId: (stepId: string) => void;
  onAutoFillQuiz: (opts: {
    mode: 'replace' | 'append' | 'fill_blanks';
    category: QuizCategoryId | 'all';
    count: number;
  }) => number;
  onAutoFillSingleQuestion: (id: string, category?: QuizCategoryId | 'all') => void;
  onApplyParsedQuizQuestions: (qs: QuizQuestionItem[], mode: 'replace' | 'append') => number;
  onApplyParsedQuizScript: (
    parsed: ParsedQuizTextResult,
    mode: 'replace' | 'append'
  ) => { questionsCount: number; narrationCount: number };
  voicePreviewError: string | null;
  onClearVoicePreviewError: () => void;
  allQuizDesigns: QuizVisualDesign[];
  activeQuizDesign: QuizVisualDesign;
  onSelectQuizDesign: (d: QuizVisualDesign) => void;
  onChangeActiveQuizDesign: (patch: Partial<QuizVisualDesign>) => void;
  onSaveAsNewQuizDesign: (name: string) => void;
  onDeleteCustomQuizDesign: (id: string) => void;
  // Voice Note
  voiceAudioLibrary: ImportedVoiceAudioItem[];
  activeVoiceAudioId: string | null;
  isImportingVoiceAudio: boolean;
  voiceAudioImportError: string | null;
  onImportVoiceAudioFile: (file: File) => void;
  onSelectVoiceAudioId: (id: string) => void;
  onRemoveVoiceAudioId: (id: string) => void;
  onClearVoiceImportError: () => void;
  voiceNoteConfig: VoiceNoteConfig;
  onChangeVoiceNoteConfig: React.Dispatch<React.SetStateAction<VoiceNoteConfig>>;
  voiceNoteUsesMediaBackdrop: boolean;
  customMediaCount: number;
  onUseImportedMediaForBackdrop: () => void;
  onTriggerMediaImport: () => void;
  activeVoiceTotalRawSec: number;
  activeVoiceRawPeaks: number[];
  activeVoiceIntervals: VoiceAudioInterval[];
  onChangeVoiceIntervals: (ivs: VoiceAudioInterval[]) => void;
  isDecodingVoiceQuranPeaks: boolean;
  isApplyingVoiceEffect?: boolean;
  voiceEffectProgress?: number;
  voiceEffectError?: string | null;
  onClearVoiceEffectError?: () => void;
  simTimeSec?: number;
  // Design & Effects
  flowMode: VideoTemplateId;
  onChangeFlowMode: (id: VideoTemplateId) => void;
  isLandscape: boolean;
  showArabic: boolean;
  onToggleShowArabic: () => void;
  useTajweed: boolean;
  onToggleUseTajweed: () => void;
  showPhonetics: boolean;
  onToggleShowPhonetics: () => void;
  showFrench: boolean;
  onToggleShowFrench: () => void;
  showSurahHeader: boolean;
  onToggleShowSurahHeader: () => void;
  textScale: 'compact' | 'standard' | 'grand';
  onChangeTextScale: (s: 'compact' | 'standard' | 'grand') => void;
  paceMultiplier: number;
  onChangePaceMultiplier: (p: number) => void;
  // Color Grading & Adjustments
  activePreviewThumbUrl: string | null;
  colorGrading: StudioColorGradingConfig;
  onUpdateColorGrading: (patch: Partial<StudioColorGradingConfig>) => void;
  onApplyColorPreset: (preset: StudioColorPreset) => void;
  onResetColorGrading: () => void;
  customColorPresets: StudioColorPreset[];
  onSaveCustomColorPreset: (name: string) => void;
  onDeleteCustomColorPreset: (id: string) => void;
  bypassColorGrading: boolean;
  onToggleBypassColorGrading: () => void;
  bgBrightness: number;
  onChangeBgBrightness: (v: number) => void;
  bgSharpness: number;
  onChangeBgSharpness: (v: number) => void;
  bgContrast: number;
  onChangeBgContrast: (v: number) => void;
  // Readability, Text Colors, Glow, Logo, Custom Overlay
  activeMediaKind: 'video' | 'image' | 'solid';
  isLightSurface: boolean;
  textColorOverride: 'auto' | 'light' | 'dark';
  onChangeTextColorOverride: (v: 'auto' | 'light' | 'dark') => void;
  bgBlackBackdrop: boolean;
  onToggleBlackBackdrop: () => void;
  textShadowBoost: boolean;
  onToggleTextShadowBoost: () => void;
  bgVeilOpacity: number;
  onChangeBgVeilOpacity: (v: number) => void;
  colorTarget: StudioTextColorTarget;
  onChangeColorTarget: (t: StudioTextColorTarget) => void;
  arabicTextColor: string | null;
  phoneticsTextColor: string | null;
  frenchTextColor: string | null;
  hasCustomTextColors: boolean;
  activeTargetColorHex: string;
  onApplyCustomTextColor: (hex: string | null) => void;
  onResetAllCustomTextColors: () => void;
  textOutlineGlowEnabled: boolean;
  onToggleTextOutlineGlow: () => void;
  textOutlineColor: string | null;
  onChangeTextOutlineColor: (hex: string | null) => void;
  textOutlineWidth: number;
  onChangeTextOutlineWidth: (w: number) => void;
  textGlowIntensity: number;
  onChangeTextGlowIntensity: (v: number) => void;
  customLogoUrl: string | null;
  customLogoName: string | null;
  isSavingLogo: boolean;
  onTriggerLogoUpload: () => void;
  onRemoveCustomLogo: () => void;
  customOverlayText: string;
  onChangeCustomOverlayText: (txt: string) => void;
  customOverlayMode: VoiceNoteLongTextMode;
  onChangeCustomOverlayMode: (m: VoiceNoteLongTextMode) => void;
  customOverlayPosition: 'top' | 'bottom';
  onChangeCustomOverlayPosition: (p: 'top' | 'bottom') => void;
  customOverlayDiscretion: VoiceNoteTextDiscretion;
  onChangeCustomOverlayDiscretion: (d: VoiceNoteTextDiscretion) => void;
  isCustomOverlayOpen: boolean;
  onToggleCustomOverlayOpen: () => void;
  // Subtitles
  subtitleCues: SubtitleCue[];
  subtitleStyle: SubtitleStyleConfig;
  onChangeSubtitleStyle: (patch: Partial<SubtitleStyleConfig>) => void;
  onOpenSubtitleDrawer: () => void;
  onJumpToMedia: () => void;
  onJumpToAudio?: () => void;
  defaultVideoScriptText?: string;
  hasAudioForSubtitles?: boolean;
  autoSyncSubtitlesOnPaste?: boolean;
  onToggleAutoSyncSubtitlesOnPaste?: () => void;
  onSyncScriptToSubtitles?: (
    scriptText: string,
    mode: 'auto' | 'vad' | 'ai'
  ) => Promise<void> | void;
  onCancelScriptSync?: () => void;
  scriptSyncStatus?: ScriptSubtitleSyncStatus;
  hasCachedAiWords?: boolean;
  // Interactive canvas elements (visibility + position + reset)
  canvasElements?: StudioCanvasElementsConfig;
  onUpdateCanvasElement?: (
    id: StudioCanvasElementId,
    patch: Partial<CanvasElementTransform>
  ) => void;
  onResetCanvasElements?: () => void;
  isCanvasEditMode?: boolean;
  onToggleCanvasEditMode?: () => void;
  selectedCanvasElementId?: StudioCanvasElementId | 'subtitles' | null;
  onSelectCanvasElement?: (id: StudioCanvasElementId | 'subtitles' | null) => void;
  // Media / Animations / Transitions Panel (Opposite Side Browser)
  mediaBrowserProps: StudioMediaBrowserPanelProps;
}

export const StudioRightInspector: React.FC<StudioRightInspectorProps> = (props) => {
  const {
    activeTab,
    onChangeTab,
    tier,
    onChangeTier,
    scrollContainerRef,
    isCollapsed,
    requiresAuth,
    planRules,
    remainingCountOrNull,
    monthlyLimitOrNull,
    isQuizMode,
    isVoiceNoteMode,
    planRestrictionNotice,
    onDismissPlanNotice,
    onOpenAuth,
    onOpenPlansModal,
    colorGrading,
    onUpdateColorGrading,
    onApplyColorPreset,
    onResetColorGrading,
    customColorPresets,
    onSaveCustomColorPreset,
    onDeleteCustomColorPreset,
    bypassColorGrading,
    onToggleBypassColorGrading,
    bgBrightness,
    onChangeBgBrightness,
    bgSharpness,
    onChangeBgSharpness,
    bgContrast,
    onChangeBgContrast,
    subtitleStyle,
    onChangeSubtitleStyle,
    subtitleCues,
    onOpenSubtitleDrawer,
  } = props;

  const [isSavingPresetOpen, setIsSavingPresetOpen] = useState(false);
  const [newPresetName, setNewPresetName] = useState('');
  const [openCategory, setOpenCategory] = useState<string | null>(null);
  const toggleCategory = (id: string) =>
    setOpenCategory((prev) => (prev === id ? null : id));

  useEffect(() => {
    setOpenCategory(null);
  }, [activeTab, isQuizMode, isVoiceNoteMode]);

  const [inspectorScriptDraft, setInspectorScriptDraft] = useState(
    props.defaultVideoScriptText || ''
  );
  const lastInspectorDefaultRef = useRef<string>(props.defaultVideoScriptText || '');
  const justPastedInspectorSubRef = useRef<boolean>(false);

  useEffect(() => {
    const nextDef = props.defaultVideoScriptText || '';
    const prevDef = lastInspectorDefaultRef.current;
    lastInspectorDefaultRef.current = nextDef;
    if (nextDef && (!inspectorScriptDraft.trim() || inspectorScriptDraft.trim() === prevDef.trim())) {
      setInspectorScriptDraft(nextDef);
    }
  }, [props.defaultVideoScriptText]);

  if (isCollapsed) return null;

  const normalizedSub = normalizeSubtitleStyle(subtitleStyle);
  const allPresets = [...STUDIO_COLOR_PRESETS, ...customColorPresets];
  const hasAnyAdjustment =
    bgBrightness !== 50 ||
    bgSharpness !== 50 ||
    bgContrast !== 50 ||
    isColorGradingModified(colorGrading);

  return (
    <aside
      data-testid="studio-right-inspector"
      aria-label="Inspecteur du studio"
      className="w-full flex-1 bg-[#1e1f23] flex flex-col min-h-0 overflow-hidden"
    >
      {/* Basic/Advanced Tier Switcher (only shown on adjustable inspector panels) */}
      {(activeTab === 'adjustments' || activeTab === 'color' || activeTab === 'effects') && (
        <div className="shrink-0 px-2.5 py-2 border-b border-[#2a2d34] bg-[#1a1b1f]">
          <div
            role="group"
            aria-label="Niveau des réglages"
            className="grid grid-cols-2 gap-1 p-0.5 rounded-full studio-well-inset text-[11px] font-bold"
          >
            <button
              type="button"
              data-testid="studio-tier-basic"
              onClick={() => onChangeTier('basic')}
              className={`h-6 rounded-full cursor-pointer transition-all ${
                tier === 'basic'
                  ? 'studio-pill-mint'
                  : 'text-[#4F5551] hover:text-[#1F2421]'
              }`}
            >
              Basique
            </button>
            <button
              type="button"
              data-testid="studio-tier-advanced"
              onClick={() => onChangeTier('advanced')}
              className={`h-6 rounded-full cursor-pointer transition-all ${
                tier === 'advanced'
                  ? 'studio-pill-mint'
                  : 'text-[#4F5551] hover:text-[#1F2421]'
              }`}
            >
              Avancé
            </button>
          </div>
        </div>
      )}

      {/* Scrollable Inspector Body */}
      <div
        ref={scrollContainerRef}
        data-testid="studio-settings-scroll"
        className="flex-1 min-h-0 overflow-y-auto no-scrollbar overscroll-contain px-3.5 py-3 space-y-4"
      >
        {/* Account & Subscription Quota Strip (hidden on Contenu to keep it frameless & minimal) */}
        {activeTab !== 'content' && (
        <div
          data-testid="studio-subscription-strip"
          className={`rounded-2xl px-3 py-2 border flex items-center justify-between gap-2 ${
            requiresAuth
              ? 'bg-[#FFF8EB] border-[#D4A373]/45 text-[#784A14]'
              : planRules.id === 'admin'
              ? 'bg-[#EFF6FF] border-[#2563EB]/30 text-[#1E3A8A]'
              : 'bg-[#F4F2EC] border-[#CECBC2] text-[#1F2421]'
          }`}
        >
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-bold flex items-center gap-1.5 leading-snug">
              {requiresAuth ? (
                <>
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>Compte requis pour exporter</span>
                </>
              ) : (
                <>
                  <Crown className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                  <span>
                    Forfait {planRules.name}
                    {remainingCountOrNull === null
                      ? ' • Illimité'
                      : ` • ${remainingCountOrNull}/${monthlyLimitOrNull}`}
                  </span>
                </>
              )}
            </div>
            <div className="text-[10px] opacity-80 leading-snug mt-0.5 tabular-nums">
              {requiresAuth
                ? 'Connectez-vous pour 3 vidéos gratuites'
                : `${
                    isQuizMode
                      ? 'Questions illimitées'
                      : Number.isFinite(planRules.maxVerses)
                      ? `Max ${planRules.maxVerses} versets`
                      : 'Versets illimités'
                  } • Max ${planRules.maxQuality.toUpperCase()}`}
            </div>
          </div>
          {requiresAuth ? (
            <button
              type="button"
              data-testid="studio-strip-login-btn"
              onClick={() => onOpenAuth?.()}
              className="h-7 px-2.5 rounded-full bg-[#2563EB] text-white text-[10.5px] font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              Connexion
            </button>
          ) : planRules.id !== 'admin' ? (
            <button
              type="button"
              data-testid="studio-strip-plans-btn"
              onClick={() => onOpenPlansModal?.()}
              className="h-7 px-2.5 rounded-full studio-pill-mint text-[10.5px] font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              Forfaits
            </button>
          ) : null}
        </div>
        )}

        {planRestrictionNotice && (
          <div
            data-testid="studio-plan-notice-banner"
            className="rounded-2xl px-3 py-2 bg-[#FFF4E5] border border-[#D97706]/35 text-[#7C2D12] text-[11px] flex items-center justify-between gap-2"
          >
            <span className="font-medium leading-snug">{planRestrictionNotice}</span>
            <div className="flex items-center gap-1 shrink-0">
              {planRules.id !== 'admin' && (
                <button
                  type="button"
                  onClick={() => onOpenPlansModal?.()}
                  className="h-6 px-2 rounded-full bg-[#2563EB] text-white text-[10px] font-bold cursor-pointer whitespace-nowrap"
                >
                  Forfaits
                </button>
              )}
              <button
                type="button"
                onClick={onDismissPlanNotice}
                aria-label="Fermer l’avertissement"
                className="w-6 h-6 rounded-full hover:bg-black/10 flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* ==================== TAB: MEDIA / ANIMATIONS / TRANSITIONS ==================== */}
        {activeTab === 'media' && (
          <StudioMediaBrowserPanel {...props.mediaBrowserProps} />
        )}

        {/* ==================== TAB: CONTENT ==================== */}
        {activeTab === 'content' && (
          <div className="space-y-4">
            {/* Frameless Type & Format selector */}
            <div className="space-y-3 pb-3 border-b border-[#2b2e35]/70">
              {props.onChangeContentMode && (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] font-medium text-[#8e95a2] shrink-0">
                    Type
                  </span>
                  <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
                    {(
                      [
                        { id: 'quran', label: 'Coran' },
                        { id: 'voice_note', label: 'Vidéo libre' },
                        { id: 'quiz', label: 'Quiz' },
                      ] as const
                    ).map((m) => {
                      const active = (props.contentMode || (isQuizMode ? 'quiz' : isVoiceNoteMode ? 'voice_note' : 'quran')) === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          data-testid={`studio-content-mode-${m.id}`}
                          onClick={() => props.onChangeContentMode?.(m.id)}
                          className={`pb-0.5 text-[11.5px] cursor-pointer whitespace-nowrap border-b transition-colors ${
                            active
                              ? 'text-white font-semibold border-[#df5343]'
                              : 'text-[#8e95a2] hover:text-[#e2e5eb] border-transparent font-medium'
                          }`}
                        >
                          {m.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {props.onSelectFormat && (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] font-medium text-[#8e95a2] shrink-0">
                    Format
                  </span>
                  <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
                    {VIDEO_FORMAT_PRESETS.map((fmt) => {
                      const active = props.formatId === fmt.id;
                      const short =
                        fmt.id === 'youtube_1080p'
                          ? '16:9 HD'
                          : fmt.id === 'youtube_720p'
                          ? '16:9'
                          : fmt.id === 'shorts_916'
                          ? '9:16'
                          : '1:1';
                      return (
                        <button
                          key={fmt.id}
                          type="button"
                          data-testid={`studio-content-format-${fmt.id}`}
                          onClick={() => props.onSelectFormat?.(fmt.id)}
                          className={`pb-0.5 text-[11.5px] cursor-pointer whitespace-nowrap border-b transition-colors ${
                            active
                              ? 'text-white font-semibold border-[#df5343]'
                              : 'text-[#8e95a2] hover:text-[#e2e5eb] border-transparent font-medium'
                          }`}
                        >
                          {short}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {isVoiceNoteMode ? (
              <VoiceNoteBuilderPanel
                audioLibrary={props.voiceAudioLibrary}
                activeAudioId={props.activeVoiceAudioId}
                isImportingAudio={props.isImportingVoiceAudio}
                audioImportError={props.voiceAudioImportError}
                onImportAudioFile={props.onImportVoiceAudioFile}
                onSelectAudioId={props.onSelectVoiceAudioId}
                onRemoveAudioId={props.onRemoveVoiceAudioId}
                onClearImportError={props.onClearVoiceImportError}
                config={props.voiceNoteConfig}
                onChangeConfig={(patch) =>
                  props.onChangeVoiceNoteConfig((prev) => ({ ...prev, ...patch }))
                }
                activeAudioTotalSec={props.activeVoiceTotalRawSec}
                activeRawPeaks={props.activeVoiceRawPeaks}
                activeIntervals={props.activeVoiceIntervals}
                onChangeIntervals={props.onChangeVoiceIntervals}
                selectedSurahs={props.selectedSurahs}
                playlistSummaryLabel={props.playlistSummaryLabel}
                isLoadingVerses={props.isLoadingVerses}
                isDecodingQuranPeaks={props.isDecodingVoiceQuranPeaks}
                isApplyingVoiceEffect={props.isApplyingVoiceEffect}
                voiceEffectProgress={props.voiceEffectProgress}
                voiceEffectError={props.voiceEffectError}
                onClearVoiceEffectError={props.onClearVoiceEffectError}
                reciterId={props.reciterId}
                selectedReciter={props.selectedReciter}
                onOpenSurahPicker={props.onOpenSurahPicker}
                onApplySurahCompilation={props.onApplySurahCompilation}
                onUpdateSurahRange={props.onUpdateSurahRange}
                onSelectReciter={props.onSelectReciter}
                subtitleCount={subtitleCues.length}
                subtitlesEnabled={subtitleStyle.enabled}
                onOpenSubtitlesDrawer={onOpenSubtitleDrawer}
                simTimeSec={props.simTimeSec}
                canvasElements={props.canvasElements}
                isCanvasEditMode={props.isCanvasEditMode}
                onToggleCanvasEditMode={props.onToggleCanvasEditMode}
                onUpdateCanvasElement={props.onUpdateCanvasElement}
                onResetCanvasElements={props.onResetCanvasElements}
              />
            ) : isQuizMode ? (
              <QuizBuilderPanel
                quizTitle={props.quizTitle}
                onChangeQuizTitle={props.onChangeQuizTitle}
                questions={props.quizQuestions}
                onApplyPack={props.onApplyQuizPack}
                onAddBankQuestion={props.onAddQuizBankQuestion}
                onAddBlankQuestion={props.onAddBlankQuizQuestion}
                onUpdateQuestion={props.onUpdateQuizQuestion}
                onMoveQuestion={props.onMoveQuizQuestion}
                onRemoveQuestion={props.onRemoveQuizQuestion}
                thinkSec={props.quizThinkSec}
                onChangeThinkSec={props.onChangeQuizThinkSec}
                revealSec={props.quizRevealSec}
                onChangeRevealSec={props.onChangeQuizRevealSec}
                showExplanation={props.quizShowExplanation}
                onToggleShowExplanation={props.onToggleQuizShowExplanation}
                soundEnabled={props.quizSoundEnabled}
                onToggleSoundEnabled={props.onToggleQuizSoundEnabled}
                maxQuestions={Number.POSITIVE_INFINITY}
                activePlanName={planRules.name}
                onJumpToQuestion={props.onJumpToQuizQuestion}
                narrator={props.quizNarrator}
                onChangeNarrator={props.onChangeQuizNarrator}
                onPreviewVoice={props.onPreviewQuizNarration}
                previewingBlockId={props.previewingNarrationId}
                onJumpToStepId={props.onJumpToQuizStepId}
                onAutoFillQuiz={props.onAutoFillQuiz}
                onAutoFillSingleQuestion={props.onAutoFillSingleQuestion}
                onApplyParsedQuestions={props.onApplyParsedQuizQuestions}
                onApplyParsedScript={props.onApplyParsedQuizScript}
                voicePreviewError={props.voicePreviewError}
                onClearVoicePreviewError={props.onClearVoicePreviewError}
              />
            ) : (
              <div className="space-y-0">
                <StudioCategoryBar
                  id="quran_surahs"
                  title="Sourates et versets"
                  summary={props.playlistSummaryLabel}
                  icon={BookOpen}
                  isOpen={openCategory === 'quran_surahs'}
                  onToggle={() => toggleCategory('quran_surahs')}
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      data-testid="studio-surah-picker-btn"
                      onClick={props.onOpenSurahPicker}
                      className="flex-1 min-w-0 py-1.5 flex items-center justify-between gap-2 text-left cursor-pointer text-[#e6e9ef] hover:text-white transition-colors"
                    >
                      <span className="text-[12px] font-semibold truncate">
                        {props.playlistSummaryLabel}
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#8e95a2] shrink-0" />
                    </button>
                    {props.isLoadingVerses && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#df5343] shrink-0" />
                    )}
                  </div>

                  {/* Preset links (frameless) */}
                  <div className="flex flex-wrap items-center gap-3 text-[11px] pb-1">
                    <button
                      type="button"
                      data-testid="studio-preset-3qul"
                      onClick={() => props.onApplySurahCompilation([112, 113, 114])}
                      className="text-[#9aa2b1] hover:text-white font-medium cursor-pointer"
                    >
                      3 Qul
                    </button>
                    <button
                      type="button"
                      data-testid="studio-preset-fatiha-ikhlas"
                      onClick={() => props.onApplySurahCompilation([1, 112])}
                      className="text-[#9aa2b1] hover:text-white font-medium cursor-pointer"
                    >
                      Fatiha + Ikhlas
                    </button>
                    <button
                      type="button"
                      data-testid="studio-range-full-surah-btn"
                      onClick={() => {
                        const nums = props.selectedSurahs.map((s) => s.surahNumber);
                        props.onApplySurahCompilation(nums);
                      }}
                      className={`font-medium cursor-pointer inline-flex items-center gap-1 ${
                        props.selectedSurahs.every(
                          (s) =>
                            s.startAyah === 1 &&
                            s.endAyah === getSurahMetaLocal(s.surahNumber).numberOfAyahs
                        )
                          ? 'text-white'
                          : 'text-[#9aa2b1] hover:text-white'
                      }`}
                    >
                      <span>Toute</span>
                      {Number.isFinite(planRules.maxVerses) && (
                        <Lock className="w-3 h-3 opacity-70" />
                      )}
                    </button>
                  </div>

                  {/* Playlist */}
                  <div
                    data-testid="studio-playlist-list"
                    className="divide-y divide-[#2b2e35]/70"
                  >
                    {props.selectedSurahs.map((sel, index) => {
                      const meta = getSurahMetaLocal(sel.surahNumber);
                      const maxN = meta.numberOfAyahs;
                      const norm = normalizeVerseRange(sel.startAyah, sel.endAyah, maxN);
                      const presets: Array<{ label: string; s: number; e: number }> = [
                        { label: '1→5', s: 1, e: Math.min(5, maxN) },
                      ];
                      if (maxN > 5 && maxN <= 15) {
                        presets.push({ label: `1→${maxN}`, s: 1, e: maxN });
                      } else if (maxN > 15) {
                        presets.push({ label: '1→15', s: 1, e: Math.min(15, maxN) });
                        presets.push({ label: `1→${maxN}`, s: 1, e: maxN });
                      }

                      return (
                        <div
                          key={sel.id}
                          data-testid={`studio-playlist-item-${sel.surahNumber}`}
                          className="py-2.5 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="text-[11px] font-mono font-bold text-[#1D4ED8] tabular-nums shrink-0">
                                {meta.number}.
                              </span>
                              <span className="text-xs font-bold text-[#1F2421] truncate">
                                {meta.name}
                              </span>
                              <span className="font-arabic text-sm text-[#1D4ED8] shrink-0" dir="rtl">
                                {meta.arabicName}
                              </span>
                            </div>

                            {props.selectedSurahs.length > 1 && (
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => props.onMoveSurahItem(index, -1)}
                                  disabled={index === 0}
                                  aria-label={`Monter ${meta.name}`}
                                  className="w-6 h-6 rounded-full studio-pill-raised flex items-center justify-center disabled:opacity-35 cursor-pointer"
                                >
                                  <ChevronUp className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => props.onMoveSurahItem(index, 1)}
                                  disabled={index === props.selectedSurahs.length - 1}
                                  aria-label={`Descendre ${meta.name}`}
                                  className="w-6 h-6 rounded-full studio-pill-raised flex items-center justify-center disabled:opacity-35 cursor-pointer"
                                >
                                  <ChevronDown className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => props.onRemoveSurahItem(sel.id)}
                                  aria-label={`Retirer ${meta.name}`}
                                  className="w-6 h-6 rounded-full studio-pill-raised text-[#9B3431] flex items-center justify-center cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <select
                              id={`studio-start-ayah-${sel.id}`}
                              aria-label={`Premier verset de ${meta.name}`}
                              value={norm.startAyah}
                              onChange={(e) => {
                                const nextStart = Number(e.target.value);
                                props.onUpdateSurahRange(
                                  sel.id,
                                  nextStart,
                                  Math.max(nextStart, norm.endAyah)
                                );
                              }}
                              className="w-full h-8 px-2.5 rounded-xl studio-input-inset text-[11px] font-semibold text-[#1F2421] tabular-nums cursor-pointer"
                            >
                              {Array.from({ length: maxN }, (_, i) => i + 1).map((n) => (
                                <option key={n} value={n}>
                                  Du verset {n}
                                </option>
                              ))}
                            </select>

                            <select
                              id={`studio-end-ayah-${sel.id}`}
                              aria-label={`Dernier verset de ${meta.name}`}
                              value={norm.endAyah}
                              onChange={(e) =>
                                props.onUpdateSurahRange(
                                  sel.id,
                                  norm.startAyah,
                                  Number(e.target.value)
                                )
                              }
                              className="w-full h-8 px-2.5 rounded-xl studio-input-inset text-[11px] font-semibold text-[#1F2421] tabular-nums cursor-pointer"
                            >
                              {Array.from(
                                { length: maxN - norm.startAyah + 1 },
                                (_, i) => norm.startAyah + i
                              ).map((n) => (
                                <option key={n} value={n}>
                                  Au verset {n}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                            {presets.map((preset) => {
                              const active =
                                norm.startAyah === preset.s && norm.endAyah === preset.e;
                              return (
                                <button
                                  key={preset.label}
                                  type="button"
                                  onClick={() =>
                                    props.onUpdateSurahRange(sel.id, preset.s, preset.e)
                                  }
                                  className={`h-6 px-2.5 rounded-full font-semibold cursor-pointer tabular-nums ${
                                    active ? 'studio-pill-mint' : 'studio-pill-raised'
                                  }`}
                                >
                                  {preset.label}
                                </button>
                              );
                            })}
                            {norm.endAyah < maxN && (
                              <button
                                type="button"
                                onClick={() =>
                                  props.onUpdateSurahRange(
                                    sel.id,
                                    norm.startAyah,
                                    Math.min(maxN, norm.endAyah + 10)
                                  )
                                }
                                aria-label="Ajouter 10 versets"
                                className="h-6 px-2 rounded-full studio-pill-raised text-[#1D4ED8] font-semibold inline-flex items-center gap-0.5 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                                <span>10</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </StudioCategoryBar>

                <StudioCategoryBar
                  id="quran_reciter"
                  title="Récitateur"
                  summary={props.selectedReciter.name}
                  icon={Headphones}
                  isOpen={openCategory === 'quran_reciter'}
                  onToggle={() => toggleCategory('quran_reciter')}
                >
                  <section
                    data-testid="studio-reciter-section"
                    className="space-y-0"
                  >
                    <div className="divide-y divide-[#2b2e35]/60 max-h-[240px] overflow-y-auto no-scrollbar">
                      {RECITERS.map((r) => {
                        const active = r.id === props.reciterId;
                        return (
                          <button
                            key={r.id}
                            type="button"
                            data-testid={`studio-reciter-${r.id}`}
                            onClick={() => props.onSelectReciter(r)}
                            className={`w-full py-2 px-1 flex items-center justify-between gap-2 text-left cursor-pointer transition-colors ${
                              active
                                ? 'text-white'
                                : 'text-[#b4bac6] hover:text-white'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className={`text-[12px] truncate ${active ? 'font-semibold' : 'font-normal'}`}>
                                {r.name}
                              </div>
                              <div className="text-[10px] text-[#7e8593] truncate">
                                {r.style}
                              </div>
                            </div>
                            {active && (
                              <Check className="w-3.5 h-3.5 text-[#df5343] shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                </StudioCategoryBar>
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB: LAYERS ==================== */}
        {activeTab === 'layers' && (() => {
          const normElements = normalizeCanvasElementsConfig(props.canvasElements);
          const studioMode: 'quran' | 'voice_note' | 'quiz' = isVoiceNoteMode
            ? 'voice_note'
            : isQuizMode
            ? 'quiz'
            : 'quran';
          const elementDescriptors = getStudioCanvasElementDescriptors({
            mode: studioMode,
            voiceNoteLayoutStyle: props.voiceNoteConfig.layoutStyle,
            voiceNoteTextPosition: props.voiceNoteConfig.textPosition,
            customOverlayPosition: props.customOverlayPosition,
            hasCustomOverlayText: Boolean(props.customOverlayText.trim()),
            hasVoiceHeader: Boolean(props.voiceNoteConfig.headerLabel?.trim()),
            hasVoiceFooter: Boolean(props.voiceNoteConfig.footerLabel?.trim()),
            hasVoiceMessage:
              Boolean(props.voiceNoteConfig.messageText?.trim()) ||
              props.voiceNoteConfig.audioSource === 'quran',
            showSurahHeader: props.showSurahHeader,
            hasWatermarkOrLogo: Boolean(props.customLogoUrl || planRules.hasWatermark),
          });
          const hasSubtitleOffset =
            (normalizedSub.offsetX || 0) !== 0 ||
            normalizedSub.verticalOffsetPct !== 10 ||
            normalizedSub.position !== 'bottom' ||
            (!subtitleStyle.enabled && subtitleCues.length > 0);
          const anyElementModified =
            hasModifiedCanvasElements(normElements) || hasSubtitleOffset;

          return (
            <div data-testid="studio-layers-panel" className="space-y-2.5">
              {/* Quick toolbar: Drag on monitor + Reset All */}
              <div className="p-2.5 rounded-2xl studio-card-surface flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11.5px] font-bold text-[#1F2421]">
                    Éléments sur la vidéo
                  </div>
                  <div className="text-[10px] text-[#565C58]">
                    Masquer, déplacer librement ou tout remettre à zéro
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {props.onToggleCanvasEditMode && (
                    <button
                      type="button"
                      data-testid="layers-toggle-drag-mode-btn"
                      aria-pressed={Boolean(props.isCanvasEditMode)}
                      onClick={props.onToggleCanvasEditMode}
                      className={`h-7 px-2.5 rounded-full text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer transition-all ${
                        props.isCanvasEditMode
                          ? 'studio-pill-mint shadow-sm'
                          : 'studio-pill-raised text-[#1F2421]'
                      }`}
                    >
                      <Move className="w-3 h-3" />
                      <span>
                        {props.isCanvasEditMode ? 'Terminer' : 'Déplacer sur la vidéo'}
                      </span>
                    </button>
                  )}
                  {props.onResetCanvasElements && (
                    <button
                      type="button"
                      data-testid="layers-reset-all-elements-btn"
                      disabled={!anyElementModified}
                      onClick={props.onResetCanvasElements}
                      className={`h-7 px-2.5 rounded-full text-[10.5px] font-bold inline-flex items-center gap-1 transition-all ${
                        anyElementModified
                          ? 'bg-[#EFF6FF] text-[#1D4ED8] hover:bg-[#DBEAFE] ring-1 ring-[#93C5FD] cursor-pointer'
                          : 'bg-[#EAE8E1] text-[#8C928E] cursor-not-allowed opacity-60'
                      }`}
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Tout remettre</span>
                    </button>
                  )}
                </div>
              </div>

              <StudioCategoryBar
                id="layers_text_ui"
                title="Enlever, déplacer ou remettre chaque élément"
                summary={`${elementDescriptors.filter((d) => normElements[d.id].visible).length}/${elementDescriptors.length} visibles${
                  subtitleStyle.enabled ? ' • CC actifs' : ''
                }`}
                icon={Move}
                isOpen={openCategory === 'layers_text_ui'}
                onToggle={() => toggleCategory('layers_text_ui')}
              >
                <div className="space-y-2">
                  {elementDescriptors.map((desc) => {
                    const tr = normElements[desc.id];
                    const isSelected = props.selectedCanvasElementId === desc.id;
                    const isMoved = tr.offsetX !== 0 || tr.offsetY !== 0;
                    const statusLabel = !tr.visible
                      ? 'Masqué — cliquez sur l’œil pour remettre'
                      : isMoved
                      ? `Déplacé (X ${tr.offsetX > 0 ? `+${tr.offsetX}` : tr.offsetX}%, Y ${
                          tr.offsetY > 0 ? `+${tr.offsetY}` : tr.offsetY
                        }%)`
                      : desc.description;

                    return (
                      <div
                        key={desc.id}
                        data-testid={`layer-element-card-${desc.id}`}
                        onClick={() => props.onSelectCanvasElement?.(desc.id)}
                        className={`p-2.5 rounded-2xl transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-white ring-2 ring-[#2563EB] shadow-sm'
                            : 'bg-white/80 hover:bg-white ring-1 ring-[#D4D1C8]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#1F2421] truncate flex items-center gap-1.5">
                              <span>{desc.label}</span>
                              {isMoved && tr.visible && (
                                <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-[#EFF6FF] text-[#1D4ED8]">
                                  Déplacé
                                </span>
                              )}
                              {!tr.visible && (
                                <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-[#FEE2E2] text-[#B91C1C]">
                                  Enlevé
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-[#565C58] truncate">
                              {statusLabel}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {isMoved && props.onUpdateCanvasElement && (
                              <button
                                type="button"
                                data-testid={`layer-recenter-${desc.id}`}
                                title="Recentrer cet élément"
                                aria-label={`Recentrer ${desc.label}`}
                                onClick={(ev) => {
                                  ev.stopPropagation();
                                  props.onUpdateCanvasElement?.(desc.id, {
                                    offsetX: 0,
                                    offsetY: 0,
                                  });
                                }}
                                className="w-7 h-7 rounded-full flex items-center justify-center bg-[#F3F1EA] hover:bg-[#E2DFD5] text-[#4F5551] cursor-pointer"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              data-testid={`layer-toggle-visible-${desc.id}`}
                              title={tr.visible ? 'Enlever de la vidéo' : 'Remettre sur la vidéo'}
                              aria-label={`Visibilité ${desc.label}`}
                              onClick={(ev) => {
                                ev.stopPropagation();
                                props.onUpdateCanvasElement?.(desc.id, {
                                  visible: !tr.visible,
                                });
                              }}
                              className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer ${
                                tr.visible
                                  ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                                  : 'bg-[#FEE2E2] text-[#B91C1C]'
                              }`}
                            >
                              {tr.visible ? (
                                <Eye className="w-3.5 h-3.5" />
                              ) : (
                                <EyeOff className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>

                        {tr.visible && props.onUpdateCanvasElement && (
                          <div
                            className="mt-2 pt-2 border-t border-[#ECE9E0] grid grid-cols-2 gap-2"
                            onClick={(ev) => ev.stopPropagation()}
                          >
                            <label className="space-y-0.5 block">
                              <div className="flex items-center justify-between text-[9.5px] font-semibold text-[#565C58]">
                                <span>Position X</span>
                                <span className="font-mono text-[#1F2421]">
                                  {tr.offsetX > 0 ? `+${tr.offsetX}%` : `${tr.offsetX}%`}
                                </span>
                              </div>
                              <input
                                type="range"
                                min={-92}
                                max={92}
                                step={0.5}
                                value={tr.offsetX}
                                aria-label={`Position horizontale ${desc.label}`}
                                onChange={(e) =>
                                  props.onUpdateCanvasElement?.(desc.id, {
                                    offsetX: Number(e.target.value),
                                  })
                                }
                                className="w-full studio-range-mint cursor-pointer"
                              />
                            </label>
                            <label className="space-y-0.5 block">
                              <div className="flex items-center justify-between text-[9.5px] font-semibold text-[#565C58]">
                                <span>Position Y</span>
                                <span className="font-mono text-[#1F2421]">
                                  {tr.offsetY > 0 ? `+${tr.offsetY}%` : `${tr.offsetY}%`}
                                </span>
                              </div>
                              <input
                                type="range"
                                min={-92}
                                max={92}
                                step={0.5}
                                value={tr.offsetY}
                                aria-label={`Position verticale ${desc.label}`}
                                onChange={(e) =>
                                  props.onUpdateCanvasElement?.(desc.id, {
                                    offsetY: Number(e.target.value),
                                  })
                                }
                                className="w-full studio-range-mint cursor-pointer"
                              />
                            </label>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Subtitles Layer with Visibility + X/Y positioning */}
                  <div
                    data-testid="layer-element-card-subtitles"
                    onClick={() => props.onSelectCanvasElement?.('subtitles')}
                    className={`p-2.5 rounded-2xl transition-all cursor-pointer ${
                      props.selectedCanvasElementId === 'subtitles'
                        ? 'bg-white ring-2 ring-[#2563EB] shadow-sm'
                        : 'bg-white/80 hover:bg-white ring-1 ring-[#D4D1C8]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#1F2421] truncate flex items-center gap-1.5">
                          <span>Sous-titres (CC)</span>
                          {!subtitleStyle.enabled && (
                            <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-[#FEE2E2] text-[#B91C1C]">
                              Masqués
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-[#565C58] truncate">
                          {subtitleCues.length} segment(s) • X{' '}
                          {(normalizedSub.offsetX || 0) > 0
                            ? `+${normalizedSub.offsetX}`
                            : normalizedSub.offsetX || 0}
                          % • Marge {normalizedSub.verticalOffsetPct}%
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {((normalizedSub.offsetX || 0) !== 0 ||
                          normalizedSub.verticalOffsetPct !== 10 ||
                          normalizedSub.position !== 'bottom') && (
                          <button
                            type="button"
                            title="Recentrer les sous-titres"
                            aria-label="Recentrer Sous-titres"
                            onClick={(ev) => {
                              ev.stopPropagation();
                              onChangeSubtitleStyle({
                                offsetX: 0,
                                position: 'bottom',
                                verticalOffsetPct: 10,
                              });
                            }}
                            className="w-7 h-7 rounded-full flex items-center justify-center bg-[#F3F1EA] hover:bg-[#E2DFD5] text-[#4F5551] cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          data-testid="layer-toggle-visible-subtitles"
                          aria-label="Visibilité Sous-titres (CC)"
                          onClick={(ev) => {
                            ev.stopPropagation();
                            onChangeSubtitleStyle({ enabled: !subtitleStyle.enabled });
                          }}
                          className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer ${
                            subtitleStyle.enabled
                              ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                              : 'bg-[#FEE2E2] text-[#B91C1C]'
                          }`}
                        >
                          {subtitleStyle.enabled ? (
                            <Eye className="w-3.5 h-3.5" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {subtitleStyle.enabled && (
                      <div
                        className="mt-2 pt-2 border-t border-[#ECE9E0] grid grid-cols-2 gap-2"
                        onClick={(ev) => ev.stopPropagation()}
                      >
                        <label className="space-y-0.5 block">
                          <div className="flex items-center justify-between text-[9.5px] font-semibold text-[#565C58]">
                            <span>Position X</span>
                            <span className="font-mono text-[#1F2421]">
                              {(normalizedSub.offsetX || 0) > 0
                                ? `+${normalizedSub.offsetX}%`
                                : `${normalizedSub.offsetX || 0}%`}
                            </span>
                          </div>
                          <input
                            type="range"
                            min={-45}
                            max={45}
                            step={1}
                            value={normalizedSub.offsetX || 0}
                            aria-label="Position horizontale Sous-titres"
                            onChange={(e) =>
                              onChangeSubtitleStyle({ offsetX: Number(e.target.value) })
                            }
                            className="w-full studio-range-mint cursor-pointer"
                          />
                        </label>
                        <label className="space-y-0.5 block">
                          <div className="flex items-center justify-between text-[9.5px] font-semibold text-[#565C58]">
                            <span>Hauteur ({normalizedSub.position})</span>
                            <span className="font-mono text-[#1F2421]">
                              {normalizedSub.verticalOffsetPct}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={3}
                            max={46}
                            step={1}
                            value={normalizedSub.verticalOffsetPct}
                            aria-label="Marge verticale Sous-titres"
                            onChange={(e) =>
                              onChangeSubtitleStyle({
                                verticalOffsetPct: Number(e.target.value),
                              })
                            }
                            className="w-full studio-range-mint cursor-pointer"
                          />
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              </StudioCategoryBar>

            <StudioCategoryBar
              id="layers_visual_bg"
              title="Gérer les calques de fond, lumière et voile"
              summary={`Fond ${props.activeMediaKind.toUpperCase()} • Voile ${Math.round(
                props.bgVeilOpacity * 100
              )}%`}
              icon={Layers}
              isOpen={openCategory === 'layers_visual_bg'}
              onToggle={() => toggleCategory('layers_visual_bg')}
            >
              <div className="space-y-2">
                {[
                  {
                    id: 'color_grade',
                    title: 'Étalonnage & LUT',
                    subtitle: isColorGradingModified(colorGrading)
                      ? `Actif • ${colorGrading.presetId}`
                      : 'Neutre',
                    visible: !bypassColorGrading,
                    onToggleVisible: onToggleBypassColorGrading,
                    onFocus: () => onChangeTab('adjustments'),
                  },
                  {
                    id: 'veil_layer',
                    title: 'Voile & Lisibilité',
                    subtitle: props.bgBlackBackdrop
                      ? `Contre-fond noir (${Math.round(props.bgVeilOpacity * 100)}%)`
                      : `Voile ${Math.round(props.bgVeilOpacity * 100)}%`,
                    visible: props.bgVeilOpacity > 0 || props.bgBlackBackdrop,
                    onToggleVisible: props.onToggleBlackBackdrop,
                    onFocus: () => onChangeTab('effects'),
                  },
                  {
                    id: 'backdrop_layer',
                    title: 'Fond / Média',
                    subtitle: props.activeMediaKind.toUpperCase(),
                    visible: true,
                    onToggleVisible: props.onJumpToMedia,
                    onFocus: props.onJumpToMedia,
                  },
                  {
                    id: 'audio_sfx_layer',
                    title: 'Pistes & Bruits (40 SFX)',
                    subtitle: `${props.mediaBrowserProps.extraAudioTracks.length} piste(s) ajoutée(s)`,
                    visible: props.mediaBrowserProps.extraAudioTracks.length > 0,
                    onToggleVisible: () =>
                      props.onJumpToAudio ? props.onJumpToAudio() : props.onJumpToMedia(),
                    onFocus: () =>
                      props.onJumpToAudio ? props.onJumpToAudio() : props.onJumpToMedia(),
                  },
                  {
                    id: 'image_overlays_layer',
                    title: 'Images libres sur vidéo',
                    subtitle: `${props.mediaBrowserProps.imageOverlaysCount || 0} image(s) incrustée(s)`,
                    visible: (props.mediaBrowserProps.imageOverlaysCount || 0) > 0,
                    onToggleVisible: props.onJumpToMedia,
                    onFocus: props.onJumpToMedia,
                  },
                ].map((layer) => (
                  <div
                    key={layer.id}
                    onClick={layer.onFocus}
                    className="p-2.5 rounded-2xl bg-white/80 hover:bg-white ring-1 ring-[#D4D1C8] hover:ring-[#3B82F6] flex items-center justify-between gap-2 cursor-pointer transition-all"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#1F2421] truncate">
                        {layer.title}
                      </div>
                      <div className="text-[10px] text-[#565C58] truncate">
                        {layer.subtitle}
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Visibilité ${layer.title}`}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        layer.onToggleVisible();
                      }}
                      className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer ${
                        layer.visible
                          ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                          : 'bg-[#EAE8E1] text-[#8C928E]'
                      }`}
                    >
                      {layer.visible ? (
                        <Eye className="w-3.5 h-3.5" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </StudioCategoryBar>
            </div>
          );
        })()}

        {/* ==================== TAB: ADJUSTMENTS ==================== */}
        {activeTab === 'adjustments' && (
          <div data-testid="studio-bg-adjustments-panel" className="space-y-2.5">
            <StudioCategoryBar
              id="adj_presets"
              title="Appliquer un filtre visuel prédéfini (LUT)"
              summary={`${
                allPresets.find((p) => p.id === colorGrading.presetId)?.name || 'Personnalisé'
              }${hasAnyAdjustment ? ' • Réglages modifiés' : ''}`}
              icon={Wand2}
              isOpen={openCategory === 'adj_presets'}
              onToggle={() => toggleCategory('adj_presets')}
            >
              <div className="space-y-2">
                {hasAnyAdjustment && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      data-testid="studio-bg-adjustments-reset-btn"
                      onClick={onResetColorGrading}
                      className="h-6 px-2.5 rounded-full studio-pill-raised text-[10px] font-bold text-[#1D4ED8] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Réinitialiser</span>
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                  {allPresets.map((preset) => {
                    const active = colorGrading.presetId === preset.id;
                    return (
                      <div key={preset.id} className="relative shrink-0 group">
                        <button
                          type="button"
                          data-testid={`studio-lut-preset-${preset.id}`}
                          onClick={() => onApplyColorPreset(preset)}
                          className="flex flex-col items-center gap-1 cursor-pointer"
                        >
                          <div
                            className={`w-12 h-12 rounded-xl overflow-hidden transition-all ${
                              active
                                ? 'ring-[2.5px] ring-[#2563EB] shadow-md scale-105'
                                : 'ring-1 ring-[#C6C3BA] hover:ring-[#3B82F6]'
                            }`}
                          >
                            {props.activePreviewThumbUrl ? (
                              <img
                                src={props.activePreviewThumbUrl}
                                alt={preset.name}
                                className="w-full h-full object-cover"
                                style={{ filter: buildPresetThumbnailCssFilter(preset) }}
                              />
                            ) : (
                              <div
                                className="w-full h-full"
                                style={{ background: preset.swatchGradient }}
                              />
                            )}
                          </div>
                          <span
                            className={`text-[9.5px] font-bold max-w-[54px] truncate ${
                              active ? 'text-[#1D4ED8]' : 'text-[#4F5551]'
                            }`}
                          >
                            {preset.name}
                          </span>
                        </button>
                        {preset.isCustom && (
                          <button
                            type="button"
                            aria-label={`Supprimer ${preset.name}`}
                            onClick={() => onDeleteCustomColorPreset(preset.id)}
                            className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-white text-[#9B3431] shadow flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setIsSavingPresetOpen((v) => !v)}
                    title="Enregistrer mes réglages en préréglage"
                    className="shrink-0 w-12 h-12 mb-4 rounded-xl studio-pill-raised flex items-center justify-center text-[#1D4ED8] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {isSavingPresetOpen && (
                  <div className="flex items-center gap-1.5 pt-1">
                    <input
                      type="text"
                      value={newPresetName}
                      onChange={(e) => setNewPresetName(e.target.value)}
                      placeholder="Nom du préréglage…"
                      className="flex-1 h-7 px-2.5 rounded-full studio-input-inset text-[11px]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        onSaveCustomColorPreset(newPresetName || 'Mon Look');
                        setNewPresetName('');
                        setIsSavingPresetOpen(false);
                      }}
                      className="h-7 px-3 rounded-full studio-pill-mint text-[11px] font-bold cursor-pointer"
                    >
                      Créer
                    </button>
                  </div>
                )}
              </div>
            </StudioCategoryBar>

            <StudioCategoryBar
              id="adj_light"
              title="Régler la luminosité, le contraste et l’exposition"
              summary={`Lum. ${bgBrightness} • Contraste ${bgContrast} • Exp. ${colorGrading.exposure}`}
              icon={Sun}
              isOpen={openCategory === 'adj_light'}
              onToggle={() => toggleCategory('adj_light')}
            >
              <div className="space-y-2">
                {[
                  {
                    id: 'exposure',
                    label: 'Exposition',
                    min: -100,
                    max: 100,
                    val: colorGrading.exposure,
                    onChange: (v: number) => onUpdateColorGrading({ exposure: v }),
                  },
                  {
                    id: 'brightness',
                    testId: 'studio-bg-slider-brightness',
                    label: 'Luminosité',
                    min: 0,
                    max: 100,
                    val: bgBrightness,
                    onChange: onChangeBgBrightness,
                  },
                  {
                    id: 'contrast',
                    testId: 'studio-bg-slider-contrast',
                    label: 'Contraste',
                    min: 0,
                    max: 100,
                    val: bgContrast,
                    onChange: onChangeBgContrast,
                  },
                ].map((ctrl) => (
                  <label
                    key={ctrl.id}
                    className="grid grid-cols-[88px_1fr_34px] items-center gap-2 cursor-pointer"
                  >
                    <span className="text-[11px] font-semibold text-[#4F5551] truncate">
                      {ctrl.label}
                    </span>
                    <input
                      type="range"
                      data-testid={ctrl.testId}
                      min={ctrl.min}
                      max={ctrl.max}
                      step={1}
                      value={ctrl.val}
                      onChange={(e) => ctrl.onChange(Number(e.target.value))}
                      className="w-full studio-range-mint cursor-pointer"
                    />
                    <span className="text-[10.5px] font-mono font-bold text-[#1F2421] tabular-nums text-right">
                      {ctrl.val}
                    </span>
                  </label>
                ))}

                {tier === 'advanced' &&
                  [
                    {
                      id: 'highlights',
                      label: 'Hautes lumières',
                      val: colorGrading.highlights,
                      onChange: (v: number) => onUpdateColorGrading({ highlights: v }),
                    },
                    {
                      id: 'shadows',
                      label: 'Ombres',
                      val: colorGrading.shadows,
                      onChange: (v: number) => onUpdateColorGrading({ shadows: v }),
                    },
                    {
                      id: 'whites',
                      label: 'Blancs',
                      val: colorGrading.whites,
                      onChange: (v: number) => onUpdateColorGrading({ whites: v }),
                    },
                    {
                      id: 'blacks',
                      label: 'Noirs',
                      val: colorGrading.blacks,
                      onChange: (v: number) => onUpdateColorGrading({ blacks: v }),
                    },
                  ].map((ctrl) => (
                    <label
                      key={ctrl.id}
                      className="grid grid-cols-[88px_1fr_34px] items-center gap-2 cursor-pointer"
                    >
                      <span className="text-[11px] font-semibold text-[#4F5551] truncate">
                        {ctrl.label}
                      </span>
                      <input
                        type="range"
                        min={-100}
                        max={100}
                        step={1}
                        value={ctrl.val}
                        onChange={(e) => ctrl.onChange(Number(e.target.value))}
                        className="w-full studio-range-mint cursor-pointer"
                      />
                      <span className="text-[10.5px] font-mono font-bold text-[#1F2421] tabular-nums text-right">
                        {ctrl.val}
                      </span>
                    </label>
                  ))}
              </div>
            </StudioCategoryBar>

            <StudioCategoryBar
              id="adj_detail"
              title="Ajuster la netteté, la clarté et le flou du fond"
              summary={`Netteté ${bgSharpness}${
                tier === 'advanced'
                  ? ` • Flou ${colorGrading.blur} • Grain ${colorGrading.grain}`
                  : ''
              }`}
              icon={Droplets}
              isOpen={openCategory === 'adj_detail'}
              onToggle={() => toggleCategory('adj_detail')}
            >
              <div className="space-y-2">
                <label className="grid grid-cols-[88px_1fr_34px] items-center gap-2 cursor-pointer">
                  <span className="text-[11px] font-semibold text-[#4F5551]">Netteté</span>
                  <input
                    type="range"
                    data-testid="studio-bg-slider-sharpness"
                    min={0}
                    max={100}
                    step={1}
                    value={bgSharpness}
                    onChange={(e) => onChangeBgSharpness(Number(e.target.value))}
                    className="w-full studio-range-mint cursor-pointer"
                  />
                  <span className="text-[10.5px] font-mono font-bold text-[#1F2421] tabular-nums text-right">
                    {bgSharpness}
                  </span>
                </label>

                {tier === 'advanced' && (
                  <>
                    <label className="grid grid-cols-[88px_1fr_34px] items-center gap-2 cursor-pointer">
                      <span className="text-[11px] font-semibold text-[#4F5551]">Clarté</span>
                      <input
                        type="range"
                        min={-100}
                        max={100}
                        step={1}
                        value={colorGrading.dehaze}
                        onChange={(e) =>
                          onUpdateColorGrading({ dehaze: Number(e.target.value) })
                        }
                        className="w-full studio-range-mint cursor-pointer"
                      />
                      <span className="text-[10.5px] font-mono font-bold text-[#1F2421] tabular-nums text-right">
                        {colorGrading.dehaze}
                      </span>
                    </label>
                    <label className="grid grid-cols-[88px_1fr_34px] items-center gap-2 cursor-pointer">
                      <span className="text-[11px] font-semibold text-[#4F5551]">Flou</span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={1}
                        value={colorGrading.blur}
                        onChange={(e) =>
                          onUpdateColorGrading({ blur: Number(e.target.value) })
                        }
                        className="w-full studio-range-mint cursor-pointer"
                      />
                      <span className="text-[10.5px] font-mono font-bold text-[#1F2421] tabular-nums text-right">
                        {colorGrading.blur}
                      </span>
                    </label>
                    <label className="grid grid-cols-[88px_1fr_34px] items-center gap-2 cursor-pointer">
                      <span className="text-[11px] font-semibold text-[#4F5551]">Grain film</span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={1}
                        value={colorGrading.grain}
                        onChange={(e) =>
                          onUpdateColorGrading({ grain: Number(e.target.value) })
                        }
                        className="w-full studio-range-mint cursor-pointer"
                      />
                      <span className="text-[10.5px] font-mono font-bold text-[#1F2421] tabular-nums text-right">
                        {colorGrading.grain}
                      </span>
                    </label>
                  </>
                )}
              </div>
            </StudioCategoryBar>
          </div>
        )}

        {/* ==================== TAB: COLOR ==================== */}
        {activeTab === 'color' && (
          <div className="space-y-2.5">
            <StudioCategoryBar
              id="col_balance"
              title="Équilibrer la chaleur et la saturation de l’image"
              summary={`Temp. ${colorGrading.temperature} • Teinte ${colorGrading.tint} • Sat. ${colorGrading.saturation}`}
              icon={Sliders}
              isOpen={openCategory === 'col_balance'}
              onToggle={() => toggleCategory('col_balance')}
            >
              <div className="space-y-2">
                {[
                  {
                    id: 'temperature',
                    label: 'Température',
                    cls: 'studio-range-temp',
                    val: colorGrading.temperature,
                    onChange: (v: number) => onUpdateColorGrading({ temperature: v }),
                  },
                  {
                    id: 'tint',
                    label: 'Teinte',
                    cls: 'studio-range-tint',
                    val: colorGrading.tint,
                    onChange: (v: number) => onUpdateColorGrading({ tint: v }),
                  },
                  {
                    id: 'vibrance',
                    label: 'Vibrance',
                    cls: 'studio-range-vibrance',
                    val: colorGrading.vibrance,
                    onChange: (v: number) => onUpdateColorGrading({ vibrance: v }),
                  },
                  {
                    id: 'saturation',
                    label: 'Saturation',
                    cls: 'studio-range-saturation',
                    val: colorGrading.saturation,
                    onChange: (v: number) => onUpdateColorGrading({ saturation: v }),
                  },
                ].map((ctrl) => (
                  <label
                    key={ctrl.id}
                    className="grid grid-cols-[84px_1fr_34px] items-center gap-2 cursor-pointer"
                  >
                    <span className="text-[11px] font-semibold text-[#4F5551] truncate">
                      {ctrl.label}
                    </span>
                    <input
                      type="range"
                      min={-100}
                      max={100}
                      step={1}
                      value={ctrl.val}
                      onChange={(e) => ctrl.onChange(Number(e.target.value))}
                      className={`w-full studio-range-spectrum ${ctrl.cls} cursor-pointer`}
                    />
                    <span className="text-[10.5px] font-mono font-bold text-[#1F2421] tabular-nums text-right">
                      {ctrl.val}
                    </span>
                  </label>
                ))}
              </div>
            </StudioCategoryBar>

            {tier === 'advanced' && (
              <StudioCategoryBar
                id="col_wheels"
                title="Teinter séparément les ombres, tons moyens et lumières"
                summary={`Ombres ${colorGrading.shadowsAmount}% • Moyens ${colorGrading.midtonesAmount}% • Lum. ${colorGrading.highlightsAmount}%`}
                icon={Palette}
                isOpen={openCategory === 'col_wheels'}
                onToggle={() => toggleCategory('col_wheels')}
              >
                <div className="space-y-3 rounded-2xl studio-input-inset p-2.5">
                  <div className="grid grid-cols-3 gap-2">
                    <ColorWheelControl
                      label="Ombres"
                      hue={colorGrading.shadowsHue}
                      amount={colorGrading.shadowsAmount}
                      onChange={(hue, amount) =>
                        onUpdateColorGrading({ shadowsHue: hue, shadowsAmount: amount })
                      }
                      onReset={() =>
                        onUpdateColorGrading({
                          shadowsHue: DEFAULT_STUDIO_COLOR_GRADING.shadowsHue,
                          shadowsAmount: 0,
                        })
                      }
                    />
                    <ColorWheelControl
                      label="Tons moyens"
                      hue={colorGrading.midtonesHue}
                      amount={colorGrading.midtonesAmount}
                      onChange={(hue, amount) =>
                        onUpdateColorGrading({
                          midtonesHue: hue,
                          midtonesAmount: amount,
                        })
                      }
                      onReset={() =>
                        onUpdateColorGrading({
                          midtonesHue: DEFAULT_STUDIO_COLOR_GRADING.midtonesHue,
                          midtonesAmount: 0,
                        })
                      }
                    />
                    <ColorWheelControl
                      label="Hautes lum."
                      hue={colorGrading.highlightsHue}
                      amount={colorGrading.highlightsAmount}
                      onChange={(hue, amount) =>
                        onUpdateColorGrading({
                          highlightsHue: hue,
                          highlightsAmount: amount,
                        })
                      }
                      onReset={() =>
                        onUpdateColorGrading({
                          highlightsHue: DEFAULT_STUDIO_COLOR_GRADING.highlightsHue,
                          highlightsAmount: 0,
                        })
                      }
                    />
                  </div>

                  <label className="grid grid-cols-[62px_1fr_32px] items-center gap-2 cursor-pointer">
                    <span className="text-[10.5px] font-semibold text-[#565C58]">
                      Balance
                    </span>
                    <input
                      type="range"
                      min={-100}
                      max={100}
                      step={1}
                      value={colorGrading.gradingBalance}
                      onChange={(e) =>
                        onUpdateColorGrading({ gradingBalance: Number(e.target.value) })
                      }
                      className="w-full studio-range-mint cursor-pointer"
                    />
                    <span className="text-[10px] font-mono font-bold text-[#1F2421] tabular-nums text-right">
                      {colorGrading.gradingBalance}
                    </span>
                  </label>
                </div>
              </StudioCategoryBar>
            )}

            {!isVoiceNoteMode && (
              <StudioCategoryBar
                id="col_text"
                title="Changer la couleur des textes affichés à l’écran"
                summary={
                  props.hasCustomTextColors
                    ? `Couleur personnalisée : ${props.activeTargetColorHex}`
                    : 'Couleur automatique selon le fond'
                }
                icon={Palette}
                isOpen={openCategory === 'col_text'}
                onToggle={() => toggleCategory('col_text')}
              >
                <div className="space-y-2.5">
                  {props.hasCustomTextColors && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        data-testid="studio-text-color-reset-btn"
                        onClick={props.onResetAllCustomTextColors}
                        className="h-6 px-2.5 rounded-full studio-pill-raised text-[10px] font-semibold text-[#1D4ED8] cursor-pointer"
                      >
                        Couleur auto
                      </button>
                    </div>
                  )}

                  {!isQuizMode && (
                    <div
                      data-testid="studio-color-target-group"
                      className="grid grid-cols-4 gap-1 p-1 rounded-full studio-well-inset text-[10.5px] font-semibold"
                    >
                      {[
                        { id: 'all' as const, label: 'Tout', dotColor: null },
                        {
                          id: 'arabic' as const,
                          label: 'Arabe',
                          dotColor: props.arabicTextColor,
                        },
                        {
                          id: 'phonetics' as const,
                          label: 'Transcrit',
                          dotColor: props.phoneticsTextColor,
                        },
                        {
                          id: 'french' as const,
                          label: 'Français',
                          dotColor: props.frenchTextColor,
                        },
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          data-testid={`studio-color-target-${t.id}`}
                          onClick={() => props.onChangeColorTarget(t.id)}
                          className={`h-6 px-1 rounded-full inline-flex items-center justify-center gap-1 cursor-pointer truncate ${
                            props.colorTarget === t.id
                              ? 'studio-pill-mint'
                              : 'text-[#4F5551] hover:text-[#1F2421]'
                          }`}
                        >
                          <span>{t.label}</span>
                          {t.dotColor && (
                            <span
                              className="w-2 h-2 rounded-full ring-1 ring-black/20 shrink-0"
                              style={{ backgroundColor: t.dotColor }}
                            />
                          )}
                        </button>
                      ))}
                    </div>
                  )}

                  <div
                    data-testid="studio-text-color-swatches"
                    className="flex flex-wrap items-center gap-2 pt-0.5"
                  >
                    {STUDIO_TEXT_COLOR_SWATCHES.map((sw, idx) => {
                      const isSelected =
                        props.activeTargetColorHex.toUpperCase() === sw.hex.toUpperCase();
                      return (
                        <button
                          key={sw.hex}
                          type="button"
                          data-testid={`studio-color-swatch-${idx}`}
                          aria-label={`Couleur ${sw.label}`}
                          title={sw.label}
                          onClick={() => props.onApplyCustomTextColor(sw.hex)}
                          className={`w-6 h-6 rounded-full cursor-pointer transition-transform shadow-sm ${
                            isSelected
                              ? 'ring-2 ring-[#2563EB] ring-offset-2 ring-offset-[#EAE8E1] scale-110'
                              : 'ring-1 ring-[#B8B5AC] hover:scale-110'
                          }`}
                          style={{ backgroundColor: sw.hex }}
                        />
                      );
                    })}

                    <label
                      data-testid="studio-color-wheel-label"
                      title="Cercle des couleurs"
                      className="relative w-7 h-7 rounded-full cursor-pointer flex items-center justify-center shadow ring-1 ring-white/70 hover:scale-110 transition-transform shrink-0"
                      style={{
                        background:
                          'conic-gradient(#EF4444, #F59E0B, #EAB308, #22C55E, #06B6D4, #3B82F6, #A855F7, #EC4899, #EF4444)',
                      }}
                    >
                      <span
                        className="w-3 h-3 rounded-full ring-2 ring-white shadow-sm pointer-events-none"
                        style={{ backgroundColor: props.activeTargetColorHex }}
                      />
                      <input
                        type="color"
                        data-testid="studio-color-wheel-input"
                        aria-label="Choisir une couleur dans le cercle"
                        value={props.activeTargetColorHex}
                        onChange={(e) => props.onApplyCustomTextColor(e.target.value)}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>
              </StudioCategoryBar>
            )}

            {!isQuizMode && !isVoiceNoteMode && (
              <StudioCategoryBar
                id="col_glow"
                title="Ajouter un contour lumineux autour des lettres"
                summary={
                  props.textOutlineGlowEnabled
                    ? `Activé • ${props.textOutlineWidth}px • Intensité ${props.textGlowIntensity}%`
                    : 'Désactivé'
                }
                icon={Sparkles}
                isOpen={openCategory === 'col_glow'}
                onToggle={() => toggleCategory('col_glow')}
              >
                <div
                  data-testid="studio-text-glow-contour-panel"
                  className="space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#1F2421]">
                      Contours lumineux
                    </span>
                    <button
                      type="button"
                      data-testid="studio-text-glow-toggle-btn"
                      aria-pressed={props.textOutlineGlowEnabled}
                      onClick={props.onToggleTextOutlineGlow}
                      className={`h-7 px-3 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                        props.textOutlineGlowEnabled
                          ? 'studio-pill-mint'
                          : 'studio-pill-raised text-[#4F5551]'
                      }`}
                    >
                      {props.textOutlineGlowEnabled && <Check className="w-3 h-3" />}
                      <span>{props.textOutlineGlowEnabled ? 'Activés' : 'Ajouter'}</span>
                    </button>
                  </div>

                  <div
                    data-testid="studio-glow-color-swatches"
                    className="flex flex-wrap items-center gap-2"
                  >
                    {STUDIO_GLOW_OUTLINE_SWATCHES.map((sw, idx) => {
                      const resolvedCurrent =
                        props.textOutlineColor ||
                        (props.isLightSurface && !props.bgBlackBackdrop
                          ? '#1D4ED8'
                          : '#FBBF24');
                      const isSelected =
                        props.textOutlineGlowEnabled &&
                        resolvedCurrent.toUpperCase() === sw.hex.toUpperCase();
                      return (
                        <button
                          key={sw.hex}
                          type="button"
                          data-testid={`studio-glow-swatch-${idx}`}
                          aria-label={`Contour lumineux ${sw.label}`}
                          title={sw.label}
                          onClick={() => props.onChangeTextOutlineColor(sw.hex)}
                          className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                            isSelected
                              ? 'ring-2 ring-[#2563EB] ring-offset-2 ring-offset-[#EAE8E1] scale-110'
                              : 'ring-1 ring-white/75 hover:scale-110'
                          }`}
                          style={{
                            backgroundColor: sw.hex,
                            boxShadow: `0 0 8px ${sw.hex}99`,
                          }}
                        />
                      );
                    })}

                    <label
                      data-testid="studio-glow-color-wheel-label"
                      className="relative w-7 h-7 rounded-full cursor-pointer flex items-center justify-center shadow ring-1 ring-white/70 hover:scale-110 transition-transform shrink-0"
                      style={{
                        background:
                          'conic-gradient(#EF4444, #F59E0B, #EAB308, #22C55E, #06B6D4, #3B82F6, #A855F7, #EC4899, #EF4444)',
                      }}
                    >
                      <span
                        className="w-3 h-3 rounded-full ring-2 ring-white shadow-sm pointer-events-none"
                        style={{
                          backgroundColor:
                            props.textOutlineColor ||
                            (props.isLightSurface && !props.bgBlackBackdrop
                              ? '#1D4ED8'
                              : '#FBBF24'),
                        }}
                      />
                      <input
                        type="color"
                        data-testid="studio-glow-color-wheel-input"
                        value={
                          props.textOutlineColor ||
                          (props.isLightSurface && !props.bgBlackBackdrop
                            ? '#1D4ED8'
                            : '#FBBF24')
                        }
                        onChange={(e) => props.onChangeTextOutlineColor(e.target.value)}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  {props.textOutlineGlowEnabled && (
                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10.5px] font-semibold">
                          <span className="text-[#565C58]">Épaisseur</span>
                          <span className="font-mono font-bold tabular-nums">
                            {props.textOutlineWidth}px
                          </span>
                        </div>
                        <input
                          type="range"
                          data-testid="studio-glow-width-slider"
                          min={1}
                          max={8}
                          step={1}
                          value={props.textOutlineWidth}
                          onChange={(e) =>
                            props.onChangeTextOutlineWidth(Number(e.target.value))
                          }
                          className="w-full studio-range-mint cursor-pointer"
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10.5px] font-semibold">
                          <span className="text-[#565C58]">Intensité</span>
                          <span className="font-mono font-bold tabular-nums">
                            {props.textGlowIntensity}%
                          </span>
                        </div>
                        <input
                          type="range"
                          data-testid="studio-glow-intensity-slider"
                          min={10}
                          max={100}
                          step={5}
                          value={props.textGlowIntensity}
                          onChange={(e) =>
                            props.onChangeTextGlowIntensity(Number(e.target.value))
                          }
                          className="w-full studio-range-mint cursor-pointer"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </StudioCategoryBar>
            )}
          </div>
        )}

        {/* ==================== TAB: EFFECTS ==================== */}
        {activeTab === 'effects' && (
          <div className="space-y-0">
            {isVoiceNoteMode && (
              <VoiceNoteDesignPanel
                config={props.voiceNoteConfig}
                isUsingMediaBackdrop={props.voiceNoteUsesMediaBackdrop}
                customMediaCount={props.customMediaCount}
                onUseCustomMedia={props.onUseImportedMediaForBackdrop}
                onImportMedia={props.onTriggerMediaImport}
                showSoundBar={normalizeCanvasElementsConfig(props.canvasElements).sound_bar.visible}
                onToggleSoundBar={() =>
                  props.onUpdateCanvasElement?.('sound_bar', {
                    visible: !normalizeCanvasElementsConfig(props.canvasElements).sound_bar.visible,
                  })
                }
                openCategoryId={openCategory}
                onToggleCategory={toggleCategory}
                canvasElements={props.canvasElements}
                isCanvasEditMode={props.isCanvasEditMode}
                onToggleCanvasEditMode={props.onToggleCanvasEditMode}
                onUpdateCanvasElement={props.onUpdateCanvasElement}
                onResetCanvasElements={props.onResetCanvasElements}
                selectedCanvasElementId={props.selectedCanvasElementId}
                onSelectCanvasElement={props.onSelectCanvasElement}
                onChangeConfig={(patch) =>
                  props.onChangeVoiceNoteConfig((prev) => {
                    const next = { ...prev, ...patch };
                    if (
                      patch.themeId &&
                      !patch.backdropMode &&
                      isVoiceNotePhotoTheme(patch.themeId) &&
                      prev.backdropMode === 'theme'
                    ) {
                      next.backdropMode = 'media';
                    }
                    return next;
                  })
                }
              />
            )}

            {isQuizMode && (
              <QuizDesignPanel
                designs={props.allQuizDesigns}
                activeDesign={props.activeQuizDesign}
                onSelectDesign={props.onSelectQuizDesign}
                onChangeActiveDesign={props.onChangeActiveQuizDesign}
                onSaveAsNewDesign={props.onSaveAsNewQuizDesign}
                onDeleteCustomDesign={props.onDeleteCustomQuizDesign}
                openCategoryId={openCategory}
                onToggleCategory={toggleCategory}
              />
            )}

            {!isQuizMode && !isVoiceNoteMode && (
              <>
                <StudioCategoryBar
                  id="fx_coran_templates"
                  title="Choisir le style d’affichage des versets"
                  summary={`${
                    VIDEO_TEMPLATE_PRESETS.find((t) => t.id === props.flowMode)?.name ||
                    props.flowMode
                  } (${VIDEO_TEMPLATE_PRESETS.length} styles)`}
                  icon={Sparkles}
                  isOpen={openCategory === 'fx_coran_templates'}
                  onToggle={() => toggleCategory('fx_coran_templates')}
                >
                  <StudioTemplateGrid
                    selectedTemplate={props.flowMode}
                    onSelect={props.onChangeFlowMode}
                    isLandscape={props.isLandscape}
                  />
                </StudioCategoryBar>

                <StudioCategoryBar
                  id="fx_coran_langs"
                  title="Choisir les langues et éléments affichés"
                  summary={
                    [
                      props.showArabic && 'Arabe',
                      props.useTajweed && 'Tajweed',
                      props.showPhonetics && 'Phonétique',
                      props.showFrench && 'Français',
                      props.showSurahHeader && 'Titre',
                    ]
                      .filter(Boolean)
                      .join(' • ') || 'Aucun élément actif'
                  }
                  icon={BookOpen}
                  isOpen={openCategory === 'fx_coran_langs'}
                  onToggle={() => toggleCategory('fx_coran_langs')}
                >
                  <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                    {[
                      { label: 'Arabe', val: props.showArabic, toggle: props.onToggleShowArabic },
                      { label: 'Tajweed', val: props.useTajweed, toggle: props.onToggleUseTajweed },
                      {
                        label: 'Phonétique',
                        val: props.showPhonetics,
                        toggle: props.onToggleShowPhonetics,
                      },
                      { label: 'Français', val: props.showFrench, toggle: props.onToggleShowFrench },
                      {
                        label: 'Titre',
                        val: props.showSurahHeader,
                        toggle: props.onToggleShowSurahHeader,
                      },
                    ].map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        aria-pressed={item.val}
                        onClick={item.toggle}
                        className={`h-7 px-3 rounded-full inline-flex items-center gap-1 cursor-pointer ${
                          item.val ? 'studio-pill-mint' : 'studio-pill-raised text-[#565C58]'
                        }`}
                      >
                        {item.val && <Check className="w-3 h-3" />}
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>
                </StudioCategoryBar>
              </>
            )}

            <StudioCategoryBar
              id="fx_scale_speed"
              title={
                isQuizMode
                  ? 'Régler la taille, la vitesse et l’en-tête du quiz'
                  : 'Régler la taille du texte et la vitesse de lecture'
              }
              summary={`Taille ${
                props.textScale === 'compact'
                  ? 'S'
                  : props.textScale === 'standard'
                  ? 'M'
                  : 'L'
              } • Vitesse ${props.paceMultiplier}x${
                isQuizMode
                  ? ` • ${props.showSurahHeader ? 'En-tête visible' : 'Sans en-tête'}`
                  : ''
              }`}
              icon={Sliders}
              isOpen={openCategory === 'fx_scale_speed'}
              onToggle={() => toggleCategory('fx_scale_speed')}
            >
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <div className="text-[10.5px] font-semibold text-[#565C58]">Taille</div>
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-full studio-well-inset text-[11px] font-semibold">
                      {(['compact', 'standard', 'grand'] as const).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          data-testid={`studio-text-scale-${sz}`}
                          onClick={() => props.onChangeTextScale(sz)}
                          className={`h-7 rounded-full cursor-pointer ${
                            props.textScale === sz ? 'studio-pill-mint' : 'text-[#4F5551]'
                          }`}
                        >
                          {sz === 'compact' ? 'S' : sz === 'standard' ? 'M' : 'L'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[10.5px] font-semibold text-[#565C58]">Vitesse</div>
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-full studio-well-inset text-[11px] font-semibold tabular-nums">
                      {([0.9, 1.0, 1.15] as const).map((pace) => (
                        <button
                          key={pace}
                          type="button"
                          data-testid={`studio-pace-${pace}`}
                          onClick={() => props.onChangePaceMultiplier(pace)}
                          className={`h-7 rounded-full cursor-pointer ${
                            props.paceMultiplier === pace ? 'studio-pill-mint' : 'text-[#4F5551]'
                          }`}
                        >
                          {pace}x
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {isQuizMode && (
                  <button
                    type="button"
                    aria-pressed={props.showSurahHeader}
                    onClick={props.onToggleShowSurahHeader}
                    className={`h-8 px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer ${
                      props.showSurahHeader
                        ? 'studio-pill-mint'
                        : 'studio-pill-raised text-[#565C58]'
                    }`}
                  >
                    {props.showSurahHeader && <Check className="w-3.5 h-3.5" />}
                    <span>En-tête du quiz</span>
                  </button>
                )}
              </div>
            </StudioCategoryBar>

            <StudioCategoryBar
              id="fx_framing"
              title="Régler la vignette, le zoom et l’inclinaison du fond"
              summary={`Vignette ${colorGrading.vignette}${
                tier === 'advanced'
                  ? ` • Zoom ${colorGrading.bgZoomScale}% • ${colorGrading.bgRotationDeg}°`
                  : ''
              }`}
              icon={Film}
              isOpen={openCategory === 'fx_framing'}
              onToggle={() => toggleCategory('fx_framing')}
            >
              <div className="space-y-2">
                <label className="grid grid-cols-[84px_1fr_34px] items-center gap-2 cursor-pointer">
                  <span className="text-[11px] font-semibold text-[#4F5551]">Vignette</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={colorGrading.vignette}
                    onChange={(e) =>
                      onUpdateColorGrading({ vignette: Number(e.target.value) })
                    }
                    className="w-full studio-range-mint cursor-pointer"
                  />
                  <span className="text-[10.5px] font-mono font-bold tabular-nums text-right">
                    {colorGrading.vignette}
                  </span>
                </label>

                {tier === 'advanced' && (
                  <>
                    <label className="grid grid-cols-[84px_1fr_34px] items-center gap-2 cursor-pointer">
                      <span className="text-[11px] font-semibold text-[#4F5551]">Zoom fond</span>
                      <input
                        type="range"
                        min={100}
                        max={160}
                        step={1}
                        value={colorGrading.bgZoomScale}
                        onChange={(e) =>
                          onUpdateColorGrading({ bgZoomScale: Number(e.target.value) })
                        }
                        className="w-full studio-range-mint cursor-pointer"
                      />
                      <span className="text-[10.5px] font-mono font-bold tabular-nums text-right">
                        {colorGrading.bgZoomScale}%
                      </span>
                    </label>
                    <label className="grid grid-cols-[84px_1fr_34px] items-center gap-2 cursor-pointer">
                      <span className="text-[11px] font-semibold text-[#4F5551]">Rotation</span>
                      <input
                        type="range"
                        min={-15}
                        max={15}
                        step={1}
                        value={colorGrading.bgRotationDeg}
                        onChange={(e) =>
                          onUpdateColorGrading({ bgRotationDeg: Number(e.target.value) })
                        }
                        className="w-full studio-range-mint cursor-pointer"
                      />
                      <span className="text-[10.5px] font-mono font-bold tabular-nums text-right">
                        {colorGrading.bgRotationDeg}°
                      </span>
                    </label>
                  </>
                )}
              </div>
            </StudioCategoryBar>

            <StudioCategoryBar
              id="fx_readability"
              title="Assombrir le fond et améliorer la lisibilité du texte"
              summary={`${props.bgBlackBackdrop ? 'Contre-fond noir' : 'Voile'} ${Math.round(
                props.bgVeilOpacity * 100
              )}%${!isVoiceNoteMode && props.textShadowBoost ? ' • Ombre texte' : ''}`}
              icon={Eye}
              isOpen={openCategory === 'fx_readability'}
              onToggle={() => toggleCategory('fx_readability')}
            >
              <div data-testid="studio-bottom-readability-panel" className="space-y-3">
                {!isVoiceNoteMode && (
                  <div className="space-y-2">
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-full studio-well-inset text-[11px] font-semibold">
                      {[
                        { id: 'auto' as const, label: 'Auto' },
                        { id: 'light' as const, label: 'Blanc' },
                        { id: 'dark' as const, label: 'Noir' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          data-testid={`studio-text-polarity-${opt.id}`}
                          onClick={() => props.onChangeTextColorOverride(opt.id)}
                          className={`h-7 rounded-full cursor-pointer ${
                            props.textColorOverride === opt.id && !props.hasCustomTextColors
                              ? 'studio-pill-mint'
                              : 'text-[#4F5551]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 text-[11px] font-semibold">
                      <button
                        type="button"
                        data-testid="studio-black-backdrop-btn"
                        aria-pressed={props.bgBlackBackdrop}
                        onClick={props.onToggleBlackBackdrop}
                        className={`h-8 px-2.5 rounded-full cursor-pointer truncate ${
                          props.bgBlackBackdrop
                            ? 'studio-pill-mint'
                            : 'studio-pill-raised text-[#4F5551]'
                        }`}
                      >
                        Contre-fond noir
                      </button>
                      <button
                        type="button"
                        data-testid="studio-text-shadow-btn"
                        aria-pressed={props.textShadowBoost}
                        onClick={props.onToggleTextShadowBoost}
                        className={`h-8 px-2.5 rounded-full cursor-pointer truncate ${
                          props.textShadowBoost
                            ? 'studio-pill-mint'
                            : 'studio-pill-raised text-[#4F5551]'
                        }`}
                      >
                        Ombre texte
                      </button>
                    </div>
                  </div>
                )}

                {(!isQuizMode || props.bgBlackBackdrop) && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-semibold">
                      <span className="text-[#565C58]">
                        {props.bgBlackBackdrop ? 'Contre-fond noir' : 'Voile'}
                      </span>
                      <span className="font-mono font-bold tabular-nums">
                        {Math.round(props.bgVeilOpacity * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      data-testid="studio-veil-slider"
                      min={0}
                      max={90}
                      step={1}
                      value={Math.round(props.bgVeilOpacity * 100)}
                      onChange={(e) =>
                        props.onChangeBgVeilOpacity(Number(e.target.value) / 100)
                      }
                      className="w-full studio-range-mint cursor-pointer"
                    />
                  </div>
                )}
              </div>
            </StudioCategoryBar>

            <StudioCategoryBar
              id="fx_logo"
              title="Ajouter ou modifier votre logo sur la vidéo"
              summary={
                props.customLogoUrl && planRules.allowCustomLogo
                  ? props.customLogoName || 'Logo actif'
                  : planRules.allowCustomLogo
                  ? 'Aucun logo ajouté'
                  : 'Disponible dès le forfait Basique'
              }
              icon={ImageIcon}
              isOpen={openCategory === 'fx_logo'}
              onToggle={() => toggleCategory('fx_logo')}
            >
              <div
                data-testid="studio-logo-panel"
                className="flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {props.customLogoUrl && planRules.allowCustomLogo ? (
                    <div
                      data-testid="studio-logo-preview"
                      className="w-8 h-8 rounded-xl studio-input-inset p-1 flex items-center justify-center shrink-0 overflow-hidden"
                    >
                      <img
                        src={props.customLogoUrl}
                        alt={props.customLogoName || 'Logo'}
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-xl studio-pill-raised flex items-center justify-center shrink-0 text-[#1D4ED8]">
                      {planRules.allowCustomLogo ? (
                        <ImageIcon className="w-4 h-4" />
                      ) : (
                        <Lock className="w-4 h-4 text-[#8A5A19]" />
                      )}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-[#1F2421] truncate">
                      {props.customLogoUrl && planRules.allowCustomLogo
                        ? props.customLogoName || 'Logo personnalisé'
                        : 'Votre logo (image)'}
                    </div>
                    <div className="text-[9.5px] text-[#565C58] truncate">
                      {planRules.allowCustomLogo
                        ? 'Affiché sur la vidéo'
                        : 'Dès le forfait Basique'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {props.customLogoUrl && planRules.allowCustomLogo ? (
                    <button
                      type="button"
                      data-testid="studio-logo-remove-btn"
                      onClick={props.onRemoveCustomLogo}
                      className="w-7 h-7 rounded-full studio-pill-raised text-[#9B3431] flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  ) : (
                    <span className="text-[9.5px] text-[#8e95a2]">
                      Via Le Sanctuaire
                    </span>
                  )}
                </div>
              </div>
            </StudioCategoryBar>

            {!isQuizMode && !isVoiceNoteMode && (
              <StudioCategoryBar
                id="fx_coran_overlay"
                title="Ajouter un texte libre ou un rappel sur la vidéo"
                summary={
                  props.customOverlayText.trim()
                    ? `${props.customOverlayText.trim().length} caractère(s) • ${
                        props.customOverlayPosition === 'top' ? 'Haut' : 'Bas'
                      }`
                    : 'Aucun texte ajouté (optionnel)'
                }
                icon={MessageSquareQuote}
                testId="coran-custom-overlay-toggle"
                isOpen={openCategory === 'fx_coran_overlay'}
                onToggle={() => toggleCategory('fx_coran_overlay')}
              >
                <div className="space-y-2">
                  <textarea
                    rows={3}
                    data-testid="coran-custom-overlay-input"
                    value={props.customOverlayText}
                    onChange={(e) => props.onChangeCustomOverlayText(e.target.value)}
                    placeholder="Ajoutez un rappel ou un texte affiché sur la vidéo..."
                    className="w-full px-2.5 py-2 rounded-xl studio-input-inset text-xs text-[#1F2421]"
                  />
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-full studio-well-inset text-[10px] font-semibold">
                    {(
                      [
                        { id: 'auto_pages', label: 'Pages' },
                        { id: 'scroll', label: 'Défilement' },
                        { id: 'static', label: 'Fixe' },
                      ] as Array<{ id: VoiceNoteLongTextMode; label: string }>
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => props.onChangeCustomOverlayMode(m.id)}
                        className={`h-6 rounded-full cursor-pointer ${
                          props.customOverlayMode === m.id
                            ? 'studio-pill-mint'
                            : 'text-[#4F5551]'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="grid grid-cols-2 gap-1 p-0.5 rounded-full studio-well-inset text-[10px] font-semibold">
                      {(['top', 'bottom'] as const).map((pos) => (
                        <button
                          key={pos}
                          type="button"
                          onClick={() => props.onChangeCustomOverlayPosition(pos)}
                          className={`h-6 rounded-full cursor-pointer ${
                            props.customOverlayPosition === pos
                              ? 'studio-pill-mint'
                              : 'text-[#4F5551]'
                          }`}
                        >
                          {pos === 'top' ? 'Haut' : 'Bas'}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-3 gap-1 p-0.5 rounded-full studio-well-inset text-[10px] font-semibold">
                      {(
                        [
                          { id: 'discreet', label: 'Fin' },
                          { id: 'normal', label: 'Moyen' },
                          { id: 'large', label: 'Grand' },
                        ] as Array<{ id: VoiceNoteTextDiscretion; label: string }>
                      ).map((sz) => (
                        <button
                          key={sz.id}
                          type="button"
                          onClick={() => props.onChangeCustomOverlayDiscretion(sz.id)}
                          className={`h-6 rounded-full cursor-pointer ${
                            props.customOverlayDiscretion === sz.id
                              ? 'studio-pill-mint'
                              : 'text-[#4F5551]'
                          }`}
                        >
                          {sz.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </StudioCategoryBar>
            )}
          </div>
        )}

        {/* ==================== TAB: SUBTITLES ==================== */}
        {activeTab === 'subtitles' && (
          <div className="space-y-2.5">
            <StudioCategoryBar
              id="sub_toggle_editor"
              title="Activer les sous-titres et ouvrir l’éditeur complet"
              summary={`${subtitleStyle.enabled ? 'Affichés' : 'Masqués'} • ${
                subtitleCues.length
              } segment(s)`}
              icon={Captions}
              isOpen={openCategory === 'sub_toggle_editor'}
              onToggle={() => toggleCategory('sub_toggle_editor')}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1F2421]">
                    Visibilité sur la vidéo
                  </span>
                  <button
                    type="button"
                    aria-pressed={subtitleStyle.enabled}
                    onClick={() =>
                      onChangeSubtitleStyle({ enabled: !subtitleStyle.enabled })
                    }
                    className={`h-7 px-3 rounded-full text-[11px] font-bold cursor-pointer ${
                      subtitleStyle.enabled
                        ? 'studio-pill-mint'
                        : 'studio-pill-raised text-[#565C58]'
                    }`}
                  >
                    {subtitleStyle.enabled ? 'Affichés' : 'Masqués'}
                  </button>
                </div>

                <button
                  type="button"
                  data-testid="coran-open-subtitles-btn"
                  onClick={onOpenSubtitleDrawer}
                  className="w-full h-9 px-3 rounded-2xl studio-pill-mint flex items-center justify-between gap-2 text-xs font-bold cursor-pointer"
                >
                  <span>Éditeur complet (Script / Audio / SRT)</span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </StudioCategoryBar>

            {props.onSyncScriptToSubtitles && (
              <StudioCategoryBar
                id="sub_script_sync"
                title="Coller le script pour placer les sous-titres sur l’audio"
                summary={
                  inspectorScriptDraft.trim()
                    ? `Script prêt (${inspectorScriptDraft.trim().split(/\s+/).length} mots)`
                    : 'Collez votre texte pour synchroniser automatiquement'
                }
                icon={FileText}
                isOpen={openCategory === 'sub_script_sync'}
                onToggle={() => toggleCategory('sub_script_sync')}
              >
                <div
                  data-testid="inspector-subtitle-script-card"
                  className="space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#1F2421]">
                      Synchronisation script → audio
                    </span>
                    {props.onToggleAutoSyncSubtitlesOnPaste && (
                      <button
                        type="button"
                        aria-pressed={props.autoSyncSubtitlesOnPaste ?? true}
                        onClick={props.onToggleAutoSyncSubtitlesOnPaste}
                        className={`h-5 px-2 rounded-full text-[9.5px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                          props.autoSyncSubtitlesOnPaste ?? true
                            ? 'studio-pill-mint'
                            : 'studio-pill-raised text-[#565C58]'
                        }`}
                      >
                        {(props.autoSyncSubtitlesOnPaste ?? true) && (
                          <Check className="w-2.5 h-2.5" />
                        )}
                        <span>Auto collage</span>
                      </button>
                    )}
                  </div>

                  <textarea
                    rows={3}
                    data-testid="inspector-subtitle-script-input"
                    value={inspectorScriptDraft}
                    onPaste={() => {
                      justPastedInspectorSubRef.current = true;
                    }}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      setInspectorScriptDraft(nextVal);
                      if (justPastedInspectorSubRef.current) {
                        justPastedInspectorSubRef.current = false;
                        if (
                          (props.autoSyncSubtitlesOnPaste ?? true) &&
                          props.hasAudioForSubtitles &&
                          nextVal.trim().length >= 3
                        ) {
                          void props.onSyncScriptToSubtitles?.(nextVal, 'auto');
                        }
                      }
                    }}
                    placeholder="Collez ici le texte du script : tous les sous-titres seront remplis au bon moment de l’audio..."
                    className="w-full min-h-[70px] max-h-[160px] px-2.5 py-2 rounded-xl studio-input-inset text-[11.5px] text-[#1F2421] leading-relaxed resize-y"
                  />

                  {!props.hasAudioForSubtitles ? (
                    <div className="text-[10.5px] text-[#784A14] bg-[#FFF8EB] border border-[#D4A373]/40 rounded-xl px-2.5 py-1.5">
                      Chargez un audio ou une vidéo sonore pour synchroniser ce script.
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        data-testid="inspector-subtitle-sync-ai-btn"
                        disabled={
                          !inspectorScriptDraft.trim() ||
                          props.scriptSyncStatus?.phase === 'loading_model' ||
                          props.scriptSyncStatus?.phase === 'transcribing' ||
                          props.scriptSyncStatus?.phase === 'syncing_vad'
                        }
                        onClick={() =>
                          void props.onSyncScriptToSubtitles?.(inspectorScriptDraft, 'auto')
                        }
                        className="flex-1 h-8 px-2.5 rounded-xl studio-pill-mint text-[11px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {props.scriptSyncStatus?.phase === 'loading_model' ||
                        props.scriptSyncStatus?.phase === 'transcribing' ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                            <span>{props.scriptSyncStatus.progressPct ?? 0}%...</span>
                          </>
                        ) : (
                          <>
                            <Wand2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Synchroniser sur l’audio</span>
                          </>
                        )}
                      </button>

                      {props.scriptSyncStatus?.phase === 'loading_model' ||
                      props.scriptSyncStatus?.phase === 'transcribing' ? (
                        props.onCancelScriptSync && (
                          <button
                            type="button"
                            onClick={props.onCancelScriptSync}
                            className="h-8 px-2.5 rounded-xl bg-[#FCE8E6] border border-[#DC2626]/25 text-[#991B1B] text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Square className="w-3 h-3 fill-current" />
                          </button>
                        )
                      ) : (
                        <button
                          type="button"
                          data-testid="inspector-subtitle-sync-vad-btn"
                          disabled={
                            !inspectorScriptDraft.trim() ||
                            props.scriptSyncStatus?.phase === 'syncing_vad'
                          }
                          onClick={() =>
                            void props.onSyncScriptToSubtitles?.(inspectorScriptDraft, 'vad')
                          }
                          className="h-8 px-2.5 rounded-xl studio-pill-raised text-[10.5px] font-bold text-[#1F2421] inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <Activity className="w-3 h-3 text-[#1D4ED8] shrink-0" />
                          <span>Rapide</span>
                        </button>
                      )}
                    </div>
                  )}

                  {props.scriptSyncStatus &&
                    props.scriptSyncStatus.phase !== 'idle' &&
                    props.scriptSyncStatus.detail && (
                      <div
                        className={`rounded-xl px-2.5 py-1.5 text-[10.5px] font-semibold flex items-center gap-1.5 ${
                          props.scriptSyncStatus.phase === 'error'
                            ? 'bg-[#FCE8E6] border border-[#DC2626]/25 text-[#991B1B]'
                            : 'bg-[#EFF6FF] border border-[#1D4ED8]/25 text-[#1E3A8A]'
                        }`}
                      >
                        {props.scriptSyncStatus.phase === 'error' ? (
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <Check className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span className="truncate">{props.scriptSyncStatus.detail}</span>
                      </div>
                    )}
                </div>
              </StudioCategoryBar>
            )}

            <StudioCategoryBar
              id="sub_templates"
              title="Choisir le style visuel des sous-titres"
              summary={`Modèle actif : ${
                SUBTITLE_DESIGN_TEMPLATES.find((t) => t.id === normalizedSub.templateId)
                  ?.name || normalizedSub.templateId
              } • ${
                normalizedSub.contrast === 'outline' || normalizedSub.bgColor === 'transparent'
                  ? 'Sans cadre'
                  : 'Avec cadre'
              }`}
              icon={Sparkles}
              isOpen={openCategory === 'sub_templates'}
              onToggle={() => toggleCategory('sub_templates')}
            >
              <SubtitleTemplateGrid
                style={subtitleStyle}
                onChangeStyle={onChangeSubtitleStyle}
                testId="inspector-subtitle-templates-grid"
              />
            </StudioCategoryBar>

            <StudioCategoryBar
              id="sub_typo_anim"
              title="Modifier la taille, la police, l’animation et la position"
              summary={`${getSubtitleFontLabel(normalizedSub)} • ${normalizedSub.fontSizePct}% • Marge ${normalizedSub.verticalOffsetPct}%`}
              icon={Sliders}
              isOpen={openCategory === 'sub_typo_anim'}
              onToggle={() => toggleCategory('sub_typo_anim')}
            >
              <div className="space-y-3">
                <SubtitleTypographyControls
                  style={subtitleStyle}
                  onChangeStyle={onChangeSubtitleStyle}
                  compact
                />

                <div className="space-y-1.5 pt-1 border-t border-[#D4D1C8]/80">
                  <div className="text-[10.5px] font-semibold text-[#565C58]">
                    Animation des mots
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {(
                      [
                        { id: 'karaoke_highlight', label: 'Mot surligné' },
                        { id: 'karaoke_fill', label: 'Mot coloré' },
                        { id: 'pop', label: 'Pop' },
                        { id: 'fade', label: 'Fondu' },
                        { id: 'slide_up', label: 'Glissement' },
                        { id: 'none', label: 'Fixe' },
                      ] as Array<{ id: SubtitleAnimationStyle; label: string }>
                    ).map((anim) => (
                      <button
                        key={anim.id}
                        type="button"
                        onClick={() => onChangeSubtitleStyle({ animationStyle: anim.id })}
                        className={`h-6 px-2.5 rounded-full text-[10.5px] font-bold cursor-pointer ${
                          normalizedSub.animationStyle === anim.id
                            ? 'studio-pill-mint'
                            : 'studio-pill-raised text-[#4F5551]'
                        }`}
                      >
                        {anim.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#D4D1C8]/80">
                  <div className="flex items-center gap-2">
                    <label className="text-[10px] font-semibold text-[#565C58] inline-flex items-center gap-1 cursor-pointer">
                      <span>Texte</span>
                      <input
                        type="color"
                        aria-label="Couleur du texte des sous-titres"
                        value={
                          normalizedSub.textColor.startsWith('#')
                            ? normalizedSub.textColor
                            : '#FFFFFF'
                        }
                        onChange={(e) => onChangeSubtitleStyle({ textColor: e.target.value })}
                        className="w-5 h-5 rounded border border-[#CECBC2] bg-transparent cursor-pointer"
                      />
                    </label>
                    <label className="text-[10px] font-semibold text-[#565C58] inline-flex items-center gap-1 cursor-pointer">
                      <span>Mot actif</span>
                      <input
                        type="color"
                        aria-label="Couleur du mot actif des sous-titres"
                        value={
                          normalizedSub.accentColor.startsWith('#')
                            ? normalizedSub.accentColor
                            : '#2563EB'
                        }
                        onChange={(e) => onChangeSubtitleStyle({ accentColor: e.target.value })}
                        className="w-5 h-5 rounded border border-[#CECBC2] bg-transparent cursor-pointer"
                      />
                    </label>
                  </div>

                  <button
                    type="button"
                    aria-pressed={normalizedSub.uppercase}
                    onClick={() => onChangeSubtitleStyle({ uppercase: !normalizedSub.uppercase })}
                    className={`h-6 px-2.5 rounded-full text-[10px] font-bold cursor-pointer transition-all ${
                      normalizedSub.uppercase
                        ? 'studio-pill-mint'
                        : 'studio-pill-raised text-[#565C58]'
                    }`}
                  >
                    AA Majuscules
                  </button>
                </div>

                <div className="grid grid-cols-[112px_1fr] items-center gap-2 pt-0.5">
                  <div className="grid grid-cols-2 gap-0.5 p-0.5 rounded-full studio-well-inset text-[10px] font-bold">
                    {(
                      [
                        { id: 'bottom', label: 'Bas' },
                        { id: 'top', label: 'Haut' },
                      ] as Array<{ id: SubtitlePosition; label: string }>
                    ).map((pos) => (
                      <button
                        key={pos.id}
                        type="button"
                        onClick={() => onChangeSubtitleStyle({ position: pos.id })}
                        className={`h-6 rounded-full cursor-pointer ${
                          normalizedSub.position === pos.id ? 'studio-pill-mint' : 'text-[#565C58]'
                        }`}
                      >
                        {pos.label}
                      </button>
                    ))}
                  </div>

                  <label className="grid grid-cols-[1fr_34px] items-center gap-1.5 cursor-pointer">
                    <input
                      type="range"
                      aria-label="Marge verticale des sous-titres"
                      min={4}
                      max={32}
                      step={1}
                      value={normalizedSub.verticalOffsetPct}
                      onChange={(e) =>
                        onChangeSubtitleStyle({
                          verticalOffsetPct: Number(e.target.value),
                        })
                      }
                      className="w-full studio-range-mint cursor-pointer"
                    />
                    <span className="text-[10px] font-mono font-bold tabular-nums text-right">
                      {normalizedSub.verticalOffsetPct}%
                    </span>
                  </label>
                </div>
              </div>
            </StudioCategoryBar>
          </div>
        )}
      </div>
    </aside>
  );
};
