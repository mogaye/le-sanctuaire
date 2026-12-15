import { ContinuousTimeline } from './mobileVideoStudioUtils';

export type SubtitleLanguage = 'fr-FR' | 'en-US' | 'en-GB';
export type SubtitleFontSize = 'sm' | 'md' | 'lg';
export type SubtitleContrastStyle = 'high' | 'soft' | 'outline';
export type SubtitlePosition = 'bottom' | 'top';

export type SubtitleDesignTemplateId =
  | 'classic_cinema'
  | 'karaoke_blue_glow'
  | 'karaoke_emerald_pop'
  | 'tiktok_bold_yellow'
  | 'editorial_serif_ivory'
  | 'minimal_glass'
  | 'sapphire_pill'
  | 'neon_halo_blue'
  | 'gold_sacred'
  | 'typewriter_strip'
  | 'boxed_broadcast'
  | 'impact_outline'
  | 'soft_gradient_bar';

export type SubtitleFontFamily =
  | 'sans'
  | 'montserrat'
  | 'poppins'
  | 'oswald'
  | 'bebas'
  | 'rounded'
  | 'serif'
  | 'editorial'
  | 'cinzel'
  | 'amiri'
  | 'caveat'
  | 'mono'
  | 'custom';

export type SubtitleFontWeight = 400 | 500 | 600 | 700 | 800;

export interface SubtitleFontOption {
  id: Exclude<SubtitleFontFamily, 'custom'>;
  label: string;
  sample: string;
  cssFamily: string;
  googleFamilyName: string;
  defaultWeight: SubtitleFontWeight;
}

export const SUBTITLE_FONT_OPTIONS: SubtitleFontOption[] = [
  {
    id: 'sans',
    label: 'Moderne',
    sample: 'Plus Jakarta',
    cssFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    googleFamilyName: 'Plus Jakarta Sans',
    defaultWeight: 700,
  },
  {
    id: 'montserrat',
    label: 'Montserrat',
    sample: 'Créateur',
    cssFamily: "'Montserrat', 'Plus Jakarta Sans', system-ui, sans-serif",
    googleFamilyName: 'Montserrat',
    defaultWeight: 700,
  },
  {
    id: 'poppins',
    label: 'Poppins',
    sample: 'Doux & net',
    cssFamily: "'Poppins', 'Plus Jakarta Sans', system-ui, sans-serif",
    googleFamilyName: 'Poppins',
    defaultWeight: 700,
  },
  {
    id: 'oswald',
    label: 'Impact',
    sample: 'Condensé',
    cssFamily: "'Oswald', Impact, sans-serif",
    googleFamilyName: 'Oswald',
    defaultWeight: 600,
  },
  {
    id: 'bebas',
    label: 'Ciné Titre',
    sample: 'BEBAS NEUE',
    cssFamily: "'Bebas Neue', Impact, sans-serif",
    googleFamilyName: 'Bebas Neue',
    defaultWeight: 400,
  },
  {
    id: 'rounded',
    label: 'Arrondie',
    sample: 'Nunito',
    cssFamily: "'Nunito', 'Plus Jakarta Sans', system-ui, sans-serif",
    googleFamilyName: 'Nunito',
    defaultWeight: 700,
  },
  {
    id: 'serif',
    label: 'Classique',
    sample: 'Playfair',
    cssFamily: "'Playfair Display', Georgia, 'Times New Roman', serif",
    googleFamilyName: 'Playfair Display',
    defaultWeight: 700,
  },
  {
    id: 'editorial',
    label: 'Éditorial',
    sample: 'Cormorant',
    cssFamily: "'Cormorant Garamond', Georgia, serif",
    googleFamilyName: 'Cormorant Garamond',
    defaultWeight: 600,
  },
  {
    id: 'cinzel',
    label: 'Royal',
    sample: 'CINZEL',
    cssFamily: "'Cinzel', Georgia, serif",
    googleFamilyName: 'Cinzel',
    defaultWeight: 700,
  },
  {
    id: 'amiri',
    label: 'Calligraphie',
    sample: 'Amiri',
    cssFamily: "'Amiri', Georgia, serif",
    googleFamilyName: 'Amiri',
    defaultWeight: 700,
  },
  {
    id: 'caveat',
    label: 'Manuscrit',
    sample: 'Écriture',
    cssFamily: "'Caveat', cursive, sans-serif",
    googleFamilyName: 'Caveat',
    defaultWeight: 700,
  },
  {
    id: 'mono',
    label: 'Tech Mono',
    sample: 'JetBrains',
    cssFamily: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace",
    googleFamilyName: 'JetBrains Mono',
    defaultWeight: 700,
  },
];

export const SUBTITLE_FONT_SIZE_MIN_PCT = 50;
export const SUBTITLE_FONT_SIZE_MAX_PCT = 260;
export const SUBTITLE_FONT_SIZE_PRESETS: Record<SubtitleFontSize, number> = {
  sm: 82,
  md: 100,
  lg: 122,
};

export type SubtitleAnimationStyle =
  | 'none'
  | 'fade'
  | 'pop'
  | 'karaoke_highlight'
  | 'karaoke_fill'
  | 'slide_up';

export interface SubtitleWordToken {
  text: string;
  startSec: number;
  endSec: number;
}

export interface SubtitleCue {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
  words?: SubtitleWordToken[];
}

export interface SubtitleStyleConfig {
  enabled: boolean;
  language: SubtitleLanguage;
  fontSize: SubtitleFontSize;
  fontSizePct?: number;
  contrast: SubtitleContrastStyle;
  position: SubtitlePosition;
  burnIntoExport: boolean;
  templateId?: SubtitleDesignTemplateId;
  fontFamily?: SubtitleFontFamily;
  customFontName?: string;
  fontWeight?: SubtitleFontWeight;
  textColor?: string;
  accentColor?: string;
  bgColor?: string;
  animationStyle?: SubtitleAnimationStyle;
  uppercase?: boolean;
  verticalOffsetPct?: number;
  offsetX?: number;
}

export interface SubtitleDesignTemplatePreset {
  id: SubtitleDesignTemplateId;
  name: string;
  description: string;
  fontFamily: SubtitleFontFamily;
  contrast: SubtitleContrastStyle;
  textColor: string;
  accentColor: string;
  bgColor: string;
  bgBorderColor?: string;
  animationStyle: SubtitleAnimationStyle;
  uppercase: boolean;
  pillRadiusPx: number;
  shadowGlow?: boolean;
  leftStripeColor?: string;
}

export const SUBTITLE_DESIGN_TEMPLATES: SubtitleDesignTemplatePreset[] = [
  {
    id: 'classic_cinema',
    name: 'Cinéma Classique',
    description: 'Fond sombre lisible, blanc pur',
    fontFamily: 'sans',
    contrast: 'high',
    textColor: '#FFFFFF',
    accentColor: '#60A5FA',
    bgColor: 'rgba(10, 14, 18, 0.86)',
    animationStyle: 'fade',
    uppercase: false,
    pillRadiusPx: 12,
  },
  {
    id: 'karaoke_blue_glow',
    name: 'Karaoké Bleu Pro',
    description: 'Mot actif surligné bleu roi',
    fontFamily: 'sans',
    contrast: 'high',
    textColor: '#F8FAFC',
    accentColor: '#2563EB',
    bgColor: 'rgba(15, 23, 42, 0.88)',
    bgBorderColor: 'rgba(96, 165, 250, 0.35)',
    animationStyle: 'karaoke_highlight',
    uppercase: false,
    pillRadiusPx: 14,
    shadowGlow: true,
  },
  {
    id: 'karaoke_emerald_pop',
    name: 'Karaoké Azur Pop',
    description: 'Mot actif cyan avec rebond',
    fontFamily: 'rounded',
    contrast: 'soft',
    textColor: '#FFFFFF',
    accentColor: '#38BDF8',
    bgColor: 'rgba(15, 23, 42, 0.72)',
    bgBorderColor: 'rgba(56, 189, 248, 0.35)',
    animationStyle: 'karaoke_fill',
    uppercase: false,
    pillRadiusPx: 16,
  },
  {
    id: 'tiktok_bold_yellow',
    name: 'Viral Jaune & Noir',
    description: 'Impact fort mot par mot',
    fontFamily: 'rounded',
    contrast: 'outline',
    textColor: '#FFFFFF',
    accentColor: '#FACC15',
    bgColor: 'transparent',
    animationStyle: 'pop',
    uppercase: true,
    pillRadiusPx: 10,
  },
  {
    id: 'editorial_serif_ivory',
    name: 'Éditorial Ivoire',
    description: 'Sérif élégant sur papier clair',
    fontFamily: 'editorial',
    contrast: 'soft',
    textColor: '#0F172A',
    accentColor: '#1D4ED8',
    bgColor: 'rgba(250, 248, 242, 0.94)',
    bgBorderColor: 'rgba(29, 78, 216, 0.22)',
    animationStyle: 'karaoke_fill',
    uppercase: false,
    pillRadiusPx: 12,
  },
  {
    id: 'minimal_glass',
    name: 'Verre Givré',
    description: 'Transparence douce & bordure fine',
    fontFamily: 'sans',
    contrast: 'soft',
    textColor: '#FFFFFF',
    accentColor: '#93C5FD',
    bgColor: 'rgba(15, 23, 42, 0.54)',
    bgBorderColor: 'rgba(255, 255, 255, 0.28)',
    animationStyle: 'fade',
    uppercase: false,
    pillRadiusPx: 14,
  },
  {
    id: 'sapphire_pill',
    name: 'Ruban Saphir',
    description: 'Cartouche bleu profond & blanc',
    fontFamily: 'sans',
    contrast: 'high',
    textColor: '#FFFFFF',
    accentColor: '#BAE6FD',
    bgColor: 'rgba(30, 64, 175, 0.90)',
    bgBorderColor: 'rgba(147, 197, 253, 0.45)',
    animationStyle: 'karaoke_fill',
    uppercase: false,
    pillRadiusPx: 22,
  },
  {
    id: 'neon_halo_blue',
    name: 'Néon Azur',
    description: 'Halo lumineux sans boîte',
    fontFamily: 'rounded',
    contrast: 'outline',
    textColor: '#FFFFFF',
    accentColor: '#60A5FA',
    bgColor: 'transparent',
    animationStyle: 'karaoke_fill',
    uppercase: false,
    pillRadiusPx: 8,
    shadowGlow: true,
  },
  {
    id: 'gold_sacred',
    name: 'Or & Obsidienne',
    description: 'Luxe doré sur fond nuit',
    fontFamily: 'serif',
    contrast: 'high',
    textColor: '#FEFCE8',
    accentColor: '#F59E0B',
    bgColor: 'rgba(12, 10, 9, 0.88)',
    bgBorderColor: 'rgba(245, 158, 11, 0.45)',
    animationStyle: 'karaoke_fill',
    uppercase: false,
    pillRadiusPx: 12,
  },
  {
    id: 'typewriter_strip',
    name: 'Bandeau Studio',
    description: 'Style documentaire monospace',
    fontFamily: 'mono',
    contrast: 'high',
    textColor: '#F8FAFC',
    accentColor: '#3B82F6',
    bgColor: 'rgba(15, 23, 42, 0.92)',
    bgBorderColor: 'rgba(59, 130, 246, 0.4)',
    animationStyle: 'karaoke_highlight',
    uppercase: false,
    pillRadiusPx: 8,
  },
  {
    id: 'boxed_broadcast',
    name: 'Journal TV',
    description: 'Barre bleue latérale & bloc net',
    fontFamily: 'sans',
    contrast: 'high',
    textColor: '#0F172A',
    accentColor: '#2563EB',
    bgColor: 'rgba(255, 255, 255, 0.95)',
    bgBorderColor: 'rgba(15, 23, 42, 0.12)',
    animationStyle: 'slide_up',
    uppercase: false,
    pillRadiusPx: 8,
    leftStripeColor: '#2563EB',
  },
  {
    id: 'impact_outline',
    name: 'Impact Contour',
    description: 'Majuscules nettes contour épais',
    fontFamily: 'sans',
    contrast: 'outline',
    textColor: '#FFFFFF',
    accentColor: '#3B82F6',
    bgColor: 'transparent',
    animationStyle: 'pop',
    uppercase: true,
    pillRadiusPx: 8,
  },
  {
    id: 'soft_gradient_bar',
    name: 'Dégradé Saphir',
    description: 'Fond dégradé bleu nuit doux',
    fontFamily: 'sans',
    contrast: 'soft',
    textColor: '#FFFFFF',
    accentColor: '#FDE047',
    bgColor: 'rgba(30, 58, 138, 0.80)',
    bgBorderColor: 'rgba(191, 219, 254, 0.3)',
    animationStyle: 'karaoke_fill',
    uppercase: false,
    pillRadiusPx: 16,
  },
];

export function getSubtitleDesignTemplate(
  templateId?: SubtitleDesignTemplateId | string | null
): SubtitleDesignTemplatePreset {
  return (
    SUBTITLE_DESIGN_TEMPLATES.find((t) => t.id === templateId) ||
    SUBTITLE_DESIGN_TEMPLATES[0]
  );
}

export interface NormalizedSubtitleStyle extends Required<SubtitleStyleConfig> {
  template: SubtitleDesignTemplatePreset;
}

const VALID_SUBTITLE_FONT_FAMILIES = new Set<SubtitleFontFamily>([
  'sans',
  'montserrat',
  'poppins',
  'oswald',
  'bebas',
  'rounded',
  'serif',
  'editorial',
  'cinzel',
  'amiri',
  'caveat',
  'mono',
  'custom',
]);

export function isValidSubtitleFontFamily(val: unknown): val is SubtitleFontFamily {
  return typeof val === 'string' && VALID_SUBTITLE_FONT_FAMILIES.has(val as SubtitleFontFamily);
}

export function sanitizeCustomSubtitleFontName(val: unknown): string {
  if (typeof val !== 'string') return '';
  return val
    .replace(/["';{}<>\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 64);
}

export function clampSubtitleFontSizePct(
  val: unknown,
  fallbackFontSize: SubtitleFontSize = 'md'
): number {
  if (typeof val === 'number' && Number.isFinite(val)) {
    return Math.max(
      SUBTITLE_FONT_SIZE_MIN_PCT,
      Math.min(SUBTITLE_FONT_SIZE_MAX_PCT, Math.round(val))
    );
  }
  return SUBTITLE_FONT_SIZE_PRESETS[fallbackFontSize] ?? 100;
}

export function subtitleFontSizeBucketFromPct(pct: number): SubtitleFontSize {
  if (pct < 92) return 'sm';
  if (pct > 112) return 'lg';
  return 'md';
}

export function getSubtitleFontOption(
  family?: SubtitleFontFamily | string | null
): SubtitleFontOption {
  return SUBTITLE_FONT_OPTIONS.find((f) => f.id === family) || SUBTITLE_FONT_OPTIONS[0];
}

export function resolveSubtitleFontCssFamily(
  family?: SubtitleFontFamily | string | null,
  customFontName?: string | null
): string {
  if (family === 'custom') {
    const clean = sanitizeCustomSubtitleFontName(customFontName);
    if (clean) {
      return `'${clean}', 'Plus Jakarta Sans', system-ui, sans-serif`;
    }
    return SUBTITLE_FONT_OPTIONS[0].cssFamily;
  }
  return getSubtitleFontOption(family).cssFamily;
}

export function resolveSubtitleFontWeight(
  style: Pick<SubtitleStyleConfig, 'fontFamily' | 'fontWeight'>
): SubtitleFontWeight {
  if (
    style.fontWeight === 400 ||
    style.fontWeight === 500 ||
    style.fontWeight === 600 ||
    style.fontWeight === 700 ||
    style.fontWeight === 800
  ) {
    return style.fontWeight;
  }
  if (style.fontFamily === 'custom') return 700;
  return getSubtitleFontOption(style.fontFamily).defaultWeight;
}

export function getSubtitleFontLabel(
  style: Pick<SubtitleStyleConfig, 'fontFamily' | 'customFontName'>
): string {
  if (style.fontFamily === 'custom') {
    const clean = sanitizeCustomSubtitleFontName(style.customFontName);
    return clean || 'Personnalisée';
  }
  return getSubtitleFontOption(style.fontFamily).label;
}

const injectedGoogleFontLinks = new Set<string>();

export async function ensureSubtitleFontLoaded(
  family?: SubtitleFontFamily | string | null,
  customFontName?: string | null,
  fontWeight: number = 700
): Promise<void> {
  if (typeof document === 'undefined') return;
  const cleanCustom = sanitizeCustomSubtitleFontName(customFontName);
  const googleName =
    family === 'custom'
      ? cleanCustom
      : getSubtitleFontOption(family).googleFamilyName;

  if (family === 'custom' && cleanCustom && !injectedGoogleFontLinks.has(cleanCustom.toLowerCase())) {
    injectedGoogleFontLinks.add(cleanCustom.toLowerCase());
    try {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(cleanCustom).replace(
        /%20/g,
        '+'
      )}:wght@400;500;600;700;800&display=swap`;
      document.head.appendChild(link);
    } catch {}
  }

  if (document.fonts && googleName) {
    try {
      await Promise.allSettled([
        document.fonts.load(`${fontWeight} 32px '${googleName}'`, "Au nom d'Allah"),
        document.fonts.load(`700 32px '${googleName}'`, "Au nom d'Allah"),
      ]);
      await document.fonts.ready;
    } catch {}
  }
}

export function normalizeSubtitleStyle(
  raw?: Partial<SubtitleStyleConfig> | null
): NormalizedSubtitleStyle {
  const base = raw || {};
  const template = getSubtitleDesignTemplate(base.templateId);
  const contrast: SubtitleContrastStyle =
    base.contrast === 'soft' || base.contrast === 'outline' || base.contrast === 'high'
      ? base.contrast
      : template.contrast;
  const rawBucket: SubtitleFontSize =
    base.fontSize === 'sm' || base.fontSize === 'lg' || base.fontSize === 'md'
      ? base.fontSize
      : 'md';
  const fontSizePct = clampSubtitleFontSizePct(base.fontSizePct, rawBucket);
  const fontSize: SubtitleFontSize =
    typeof base.fontSizePct === 'number' && Number.isFinite(base.fontSizePct)
      ? subtitleFontSizeBucketFromPct(fontSizePct)
      : rawBucket;
  const fontFamily: SubtitleFontFamily = isValidSubtitleFontFamily(base.fontFamily)
    ? base.fontFamily
    : template.fontFamily;
  const customFontName = sanitizeCustomSubtitleFontName(base.customFontName);
  const defaultWeight =
    fontFamily === 'custom' ? 700 : getSubtitleFontOption(fontFamily).defaultWeight;
  const fontWeight: SubtitleFontWeight =
    base.fontWeight === 400 ||
    base.fontWeight === 500 ||
    base.fontWeight === 600 ||
    base.fontWeight === 700 ||
    base.fontWeight === 800
      ? base.fontWeight
      : defaultWeight;

  return {
    enabled: typeof base.enabled === 'boolean' ? base.enabled : true,
    language:
      base.language === 'en-US' || base.language === 'en-GB' || base.language === 'fr-FR'
        ? base.language
        : 'fr-FR',
    fontSize,
    fontSizePct,
    contrast,
    position: base.position === 'top' || base.position === 'bottom' ? base.position : 'bottom',
    burnIntoExport: typeof base.burnIntoExport === 'boolean' ? base.burnIntoExport : true,
    templateId: template.id,
    fontFamily,
    customFontName,
    fontWeight,
    textColor: base.textColor || template.textColor,
    accentColor: base.accentColor || template.accentColor,
    bgColor: base.bgColor || template.bgColor,
    animationStyle: base.animationStyle || template.animationStyle,
    uppercase: typeof base.uppercase === 'boolean' ? base.uppercase : template.uppercase,
    verticalOffsetPct:
      typeof base.verticalOffsetPct === 'number' && Number.isFinite(base.verticalOffsetPct)
        ? Math.max(3, Math.min(46, Math.round(base.verticalOffsetPct)))
        : 10,
    offsetX:
      typeof base.offsetX === 'number' && Number.isFinite(base.offsetX)
        ? Math.max(-45, Math.min(45, Math.round(base.offsetX * 10) / 10))
        : 0,
    template,
  };
}

export function applySubtitleDesignTemplate(
  current: SubtitleStyleConfig,
  templateId: SubtitleDesignTemplateId,
  options?: { preserveBoxPreference?: boolean; preserveFontFamily?: boolean }
): SubtitleStyleConfig {
  const tpl = getSubtitleDesignTemplate(templateId);
  const preserveBox = options?.preserveBoxPreference ?? true;
  const keepFrameless = preserveBox && current.contrast === 'outline';
  const keepBoxed =
    preserveBox && current.contrast !== 'outline' && tpl.bgColor === 'transparent';
  const nextFontFamily = options?.preserveFontFamily && current.fontFamily
    ? current.fontFamily
    : tpl.fontFamily;
  const nextFontWeight = options?.preserveFontFamily && current.fontWeight
    ? current.fontWeight
    : getSubtitleFontOption(nextFontFamily).defaultWeight;

  return {
    ...current,
    enabled: true,
    templateId: tpl.id,
    contrast: keepFrameless
      ? 'outline'
      : keepBoxed
      ? current.contrast
      : tpl.contrast,
    fontFamily: nextFontFamily,
    fontWeight: nextFontWeight,
    textColor:
      keepFrameless && (tpl.textColor === '#0F172A' || tpl.textColor === '#111827')
        ? '#FFFFFF'
        : tpl.textColor,
    accentColor: tpl.accentColor,
    bgColor: keepFrameless
      ? 'transparent'
      : keepBoxed
      ? 'rgba(10, 14, 18, 0.86)'
      : tpl.bgColor,
    animationStyle: tpl.animationStyle,
    uppercase: tpl.uppercase,
  };
}

export interface VadAnalysisOptions {
  /** Normalized RMS threshold (0.01 = very sensitive, 0.25 = loud speech only) */
  threshold: number;
  /** Minimum contiguous speech duration in seconds */
  minSpeechSec: number;
  /** Minimum silence duration in seconds before closing a speech segment */
  minSilenceSec: number;
  /** Maximum silent gap between two speech segments to merge together */
  mergeGapSec: number;
}

export interface SpeechSegmentRange {
  startSec: number;
  endSec: number;
}

export const DEFAULT_SUBTITLE_STYLE: SubtitleStyleConfig = {
  enabled: true,
  language: 'fr-FR',
  fontSize: 'md',
  fontSizePct: 100,
  contrast: 'outline',
  position: 'bottom',
  burnIntoExport: true,
  templateId: 'classic_cinema',
  fontFamily: 'sans',
  customFontName: '',
  fontWeight: 700,
  textColor: '#FFFFFF',
  accentColor: '#3B82F6',
  bgColor: 'transparent',
  animationStyle: 'karaoke_highlight',
  uppercase: false,
  verticalOffsetPct: 10,
  offsetX: 0,
};

export const DEFAULT_VAD_OPTIONS: VadAnalysisOptions = {
  threshold: 0.035,
  minSpeechSec: 0.25,
  minSilenceSec: 0.25,
  mergeGapSec: 0.22,
};

export const SUBTITLE_LANGUAGE_OPTIONS: Array<{
  code: SubtitleLanguage;
  shortLabel: string;
  label: string;
  trackLang: string;
}> = [
  { code: 'fr-FR', shortLabel: 'FR', label: 'Français (FR)', trackLang: 'fr' },
  { code: 'en-US', shortLabel: 'EN (US)', label: 'Anglais (US)', trackLang: 'en' },
  { code: 'en-GB', shortLabel: 'EN (UK)', label: 'Anglais (UK)', trackLang: 'en' },
];

export function createSubtitleCueId(): string {
  return `sub_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function clampNonNegativeSec(sec: number): number {
  if (!Number.isFinite(sec)) return 0;
  return Number(Math.max(0, sec).toFixed(3));
}

function normalizeWordsWithinRange(
  words: SubtitleWordToken[] | undefined,
  startSec: number,
  endSec: number
): SubtitleWordToken[] | undefined {
  if (!Array.isArray(words) || words.length === 0) return undefined;
  return words
    .map((w) => {
      const ws = Math.max(startSec, Math.min(endSec, clampNonNegativeSec(w.startSec)));
      const we = Math.max(ws + 0.03, Math.min(endSec, clampNonNegativeSec(w.endSec)));
      return {
        text: String(w.text || '').trim(),
        startSec: Number(ws.toFixed(3)),
        endSec: Number(Math.min(endSec, Math.max(ws, we)).toFixed(3)),
      };
    })
    .filter((w) => w.text.length > 0);
}

export function sortAndNormalizeSubtitleCues(cues: SubtitleCue[]): SubtitleCue[] {
  return [...cues]
    .map((cue) => {
      const startSec = clampNonNegativeSec(cue.startSec);
      const rawEnd = clampNonNegativeSec(cue.endSec);
      const endSec = rawEnd > startSec + 0.08 ? rawEnd : Number((startSec + 0.1).toFixed(3));
      const cleanText = typeof cue.text === 'string' ? cue.text : '';
      const words = normalizeWordsWithinRange(cue.words, startSec, endSec);
      return {
        id: cue.id || createSubtitleCueId(),
        startSec,
        endSec,
        text: cleanText,
        ...(words ? { words } : {}),
      };
    })
    .sort((a, b) => a.startSec - b.startSec || a.endSec - b.endSec);
}

export function findActiveSubtitleCues(
  cues: SubtitleCue[],
  currentTimeSec: number
): SubtitleCue[] {
  if (!Array.isArray(cues) || cues.length === 0 || !Number.isFinite(currentTimeSec)) {
    return [];
  }
  const t = Math.max(0, currentTimeSec);
  return cues.filter(
    (cue) => cue.text.trim().length > 0 && t >= cue.startSec && t <= cue.endSec
  );
}

export function applySubtitleTimeOffset(
  cues: SubtitleCue[],
  deltaSec: number
): SubtitleCue[] {
  if (!Number.isFinite(deltaSec) || Math.abs(deltaSec) < 0.0005) {
    return cues;
  }
  return sortAndNormalizeSubtitleCues(
    cues.map((cue) => {
      const duration = Math.max(0.1, cue.endSec - cue.startSec);
      const nextStart = Math.max(0, cue.startSec + deltaSec);
      const nextEnd = Math.max(nextStart + 0.1, cue.endSec + deltaSec);
      return {
        ...cue,
        startSec: Number(nextStart.toFixed(3)),
        endSec: Number(
          (nextStart === 0 && cue.startSec + deltaSec < 0
            ? Math.max(0.1, cue.endSec + deltaSec)
            : Math.max(nextStart + 0.1, Math.min(nextStart + duration + 0.001, nextEnd))
          ).toFixed(3)
        ),
      };
    })
  );
}

export function mergeSubtitleCueWithNext(
  cues: SubtitleCue[],
  cueId: string
): SubtitleCue[] {
  const sorted = sortAndNormalizeSubtitleCues(cues);
  const idx = sorted.findIndex((c) => c.id === cueId);
  if (idx === -1 || idx >= sorted.length - 1) return sorted;
  const current = sorted[idx];
  const next = sorted[idx + 1];
  const mergedText = [current.text.trim(), next.text.trim()].filter(Boolean).join(' ');
  const mergedWords =
    current.words && next.words
      ? [...current.words, ...next.words]
      : undefined;
  const merged: SubtitleCue = {
    id: current.id,
    startSec: current.startSec,
    endSec: Math.max(current.endSec, next.endSec),
    text: mergedText,
    ...(mergedWords ? { words: mergedWords } : {}),
  };
  const copy = [...sorted];
  copy.splice(idx, 2, merged);
  return sortAndNormalizeSubtitleCues(copy);
}

export function refineSubtitleCuesWithVad(
  cues: SubtitleCue[],
  speechSegments: SpeechSegmentRange[],
  maxSnapSec: number = 0.35
): SubtitleCue[] {
  const sorted = sortAndNormalizeSubtitleCues(cues);
  if (!Array.isArray(speechSegments) || speechSegments.length === 0 || sorted.length === 0) {
    return sorted;
  }
  const snapWindow = Math.max(0.05, Math.min(1.0, maxSnapSec));

  const refined = sorted.map((cue, idx) => {
    const prevEnd = idx > 0 ? sorted[idx - 1].endSec : 0;
    const nextStart = idx < sorted.length - 1 ? sorted[idx + 1].startSec : Infinity;

    let bestStart = cue.startSec;
    let bestStartDist = snapWindow;
    let bestEnd = cue.endSec;
    let bestEndDist = snapWindow;

    for (const seg of speechSegments) {
      const distStart = Math.abs(seg.startSec - cue.startSec);
      if (distStart < bestStartDist && seg.startSec >= prevEnd - 0.02 && seg.startSec < cue.endSec - 0.18) {
        bestStartDist = distStart;
        bestStart = seg.startSec;
      }
      const distEnd = Math.abs(seg.endSec - cue.endSec);
      if (distEnd < bestEndDist && seg.endSec <= nextStart + 0.02 && seg.endSec > bestStart + 0.2) {
        bestEndDist = distEnd;
        bestEnd = seg.endSec;
      }
    }

    const oldDur = Math.max(0.1, cue.endSec - cue.startSec);
    const newDur = Math.max(0.15, bestEnd - bestStart);
    const words =
      cue.words && cue.words.length > 0
        ? cue.words.map((w) => {
            const relS = (w.startSec - cue.startSec) / oldDur;
            const relE = (w.endSec - cue.startSec) / oldDur;
            return {
              text: w.text,
              startSec: Number((bestStart + Math.max(0, Math.min(1, relS)) * newDur).toFixed(3)),
              endSec: Number((bestStart + Math.max(0, Math.min(1, relE)) * newDur).toFixed(3)),
            };
          })
        : undefined;

    return {
      ...cue,
      startSec: Number(bestStart.toFixed(3)),
      endSec: Number(Math.max(bestStart + 0.15, bestEnd).toFixed(3)),
      ...(words ? { words } : {}),
    };
  });

  // Ensure strictly non-overlapping sequential cues after snapping
  for (let i = 1; i < refined.length; i++) {
    if (refined[i].startSec < refined[i - 1].endSec) {
      const mid = Number(((refined[i - 1].endSec + refined[i].startSec) / 2).toFixed(3));
      refined[i - 1].endSec = Math.max(refined[i - 1].startSec + 0.1, mid);
      refined[i].startSec = Math.min(refined[i].endSec - 0.1, mid);
    }
  }
  return sortAndNormalizeSubtitleCues(refined);
}

export interface SubtitleWordState {
  text: string;
  startSec: number;
  endSec: number;
  isActive: boolean;
  isPast: boolean;
  progress: number;
}

export function getSubtitleWordTokens(cue: SubtitleCue): SubtitleWordToken[] {
  const clean = (cue.text || '').trim();
  if (!clean) return [];
  if (Array.isArray(cue.words) && cue.words.length > 0) {
    return cue.words;
  }
  const rawWords = clean.split(/\s+/).filter(Boolean);
  if (rawWords.length === 0) return [];
  const weights = rawWords.map((w) => Math.max(1.5, w.replace(/[.,!?;:…'’"()-]/g, '').length + 1));
  const totalW = weights.reduce((a, b) => a + b, 0);
  const span = Math.max(0.15, cue.endSec - cue.startSec);
  let cursor = cue.startSec;
  return rawWords.map((w, i) => {
    const dur = (weights[i] / totalW) * span;
    const startSec = Number(cursor.toFixed(3));
    const endSec = Number((i === rawWords.length - 1 ? cue.endSec : cursor + dur).toFixed(3));
    cursor += dur;
    return { text: w, startSec, endSec };
  });
}

export function getSubtitleCueWordStates(
  cue: SubtitleCue,
  currentTimeSec: number
): SubtitleWordState[] {
  const tokens = getSubtitleWordTokens(cue);
  if (tokens.length === 0) return [];
  const t = Number.isFinite(currentTimeSec) ? currentTimeSec : cue.startSec;
  return tokens.map((tok, idx) => {
    const nextStart = idx < tokens.length - 1 ? tokens[idx + 1].startSec : cue.endSec;
    const effEnd = Math.max(tok.endSec, nextStart);
    const isActive = t >= tok.startSec - 0.01 && t <= effEnd + 0.01;
    const isPast = t > effEnd + 0.01;
    const span = Math.max(0.05, effEnd - tok.startSec);
    const progress = isPast ? 1 : t < tok.startSec ? 0 : Math.max(0, Math.min(1, (t - tok.startSec) / span));
    return {
      text: tok.text,
      startSec: tok.startSec,
      endSec: tok.endSec,
      isActive,
      isPast,
      progress,
    };
  });
}

export function splitSubtitleCueAtMidpoint(
  cues: SubtitleCue[],
  cueId: string
): SubtitleCue[] {
  const out: SubtitleCue[] = [];
  for (const cue of cues) {
    if (cue.id !== cueId) {
      out.push(cue);
      continue;
    }
    const dur = cue.endSec - cue.startSec;
    if (dur < 0.25) {
      out.push(cue);
      continue;
    }
    const mid = Number((cue.startSec + dur / 2).toFixed(3));
    const words = cue.text.trim().split(/\s+/).filter(Boolean);
    let firstText = cue.text.trim();
    let secondText = '';
    if (words.length >= 2) {
      const splitIdx = Math.ceil(words.length / 2);
      firstText = words.slice(0, splitIdx).join(' ');
      secondText = words.slice(splitIdx).join(' ');
    }
    out.push({
      id: cue.id,
      startSec: cue.startSec,
      endSec: mid,
      text: firstText,
    });
    out.push({
      id: createSubtitleCueId(),
      startSec: mid,
      endSec: cue.endSec,
      text: secondText,
    });
  }
  return sortAndNormalizeSubtitleCues(out);
}

// =========================================================================
// TIMESTAMP FORMATTING & PARSING (.SRT / .VTT)
// =========================================================================

function splitSecToHmsMs(sec: number): {
  hh: string;
  mm: string;
  ss: string;
  ms: string;
} {
  const safe = Math.max(0, Number.isFinite(sec) ? sec : 0);
  const totalMs = Math.round(safe * 1000);
  const ms = totalMs % 1000;
  const totalSec = Math.floor(totalMs / 1000);
  const ss = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const mm = totalMin % 60;
  const hh = Math.floor(totalMin / 60);
  return {
    hh: String(hh).padStart(2, '0'),
    mm: String(mm).padStart(2, '0'),
    ss: String(ss).padStart(2, '0'),
    ms: String(ms).padStart(3, '0'),
  };
}

export function formatSubtitleTimestampSrt(sec: number): string {
  const { hh, mm, ss, ms } = splitSecToHmsMs(sec);
  return `${hh}:${mm}:${ss},${ms}`;
}

export function formatSubtitleTimestampVtt(sec: number): string {
  const { hh, mm, ss, ms } = splitSecToHmsMs(sec);
  return `${hh}:${mm}:${ss}.${ms}`;
}

export function formatSubtitleCompactTime(sec: number): string {
  const safe = Math.max(0, Number.isFinite(sec) ? sec : 0);
  const tenths = Math.floor((Math.round(safe * 10) % 10));
  const totalWhole = Math.floor(Math.round(safe * 10) / 10);
  const ss = totalWhole % 60;
  const totalMin = Math.floor(totalWhole / 60);
  const mm = totalMin % 60;
  const hh = Math.floor(totalMin / 60);
  const base =
    hh > 0
      ? `${hh}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`
      : `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
  return `${base}.${tenths}`;
}

export function parseSubtitleTimestamp(raw: string): number | null {
  if (!raw || typeof raw !== 'string') return null;
  const clean = raw.trim().replace(',', '.');
  if (!clean) return null;

  // Support plain seconds like "12.5" or "12"
  if (/^\d+(\.\d+)?$/.test(clean)) {
    const val = Number(clean);
    return Number.isFinite(val) ? val : null;
  }

  const parts = clean.split(':');
  if (parts.length < 2 || parts.length > 3) return null;

  const secPart = Number(parts[parts.length - 1]);
  const minPart = Number(parts[parts.length - 2]);
  const hrPart = parts.length === 3 ? Number(parts[0]) : 0;

  if (
    !Number.isFinite(secPart) ||
    !Number.isFinite(minPart) ||
    !Number.isFinite(hrPart) ||
    secPart < 0 ||
    minPart < 0 ||
    hrPart < 0
  ) {
    return null;
  }

  return Number((hrPart * 3600 + minPart * 60 + secPart).toFixed(3));
}

export function serializeSubtitlesToSrt(cues: SubtitleCue[]): string {
  const normalized = sortAndNormalizeSubtitleCues(cues);
  return normalized
    .map((cue, idx) => {
      const text = cue.text.trim() || '...';
      return `${idx + 1}\n${formatSubtitleTimestampSrt(cue.startSec)} --> ${formatSubtitleTimestampSrt(cue.endSec)}\n${text}`;
    })
    .join('\n\n')
    .concat(normalized.length > 0 ? '\n' : '');
}

export function serializeSubtitlesToVtt(cues: SubtitleCue[]): string {
  const normalized = sortAndNormalizeSubtitleCues(cues);
  const body = normalized
    .map((cue, idx) => {
      const text = cue.text.trim() || '...';
      return `${idx + 1}\n${formatSubtitleTimestampVtt(cue.startSec)} --> ${formatSubtitleTimestampVtt(cue.endSec)}\n${text}`;
    })
    .join('\n\n');
  return body ? `WEBVTT\n\n${body}\n` : 'WEBVTT\n\n';
}

function stripBasicCueMarkup(raw: string): string {
  return raw
    .replace(/<\/?(?:b|i|u|c|v|lang|ruby|rt)(?:\.[^>\s]*)?[^>]*>/gi, '')
    .trim();
}

export function parseSubtitleFileContent(content: string): {
  format: 'srt' | 'vtt' | 'unknown';
  cues: SubtitleCue[];
} {
  if (!content || typeof content !== 'string') {
    return { format: 'unknown', cues: [] };
  }

  const normalizedText = content.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const isVtt = /^\s*WEBVTT(?:\s|$)/i.test(normalizedText);
  const blocks = normalizedText.split(/\n{2,}/);
  const parsed: SubtitleCue[] = [];

  for (const rawBlock of blocks) {
    const lines = rawBlock
      .split('\n')
      .map((l) => l.trimEnd())
      .filter((l, idx, arr) => !(idx === 0 && !l.trim()) || arr.length > 1);

    if (lines.length === 0) continue;

    const firstTrimmed = lines[0].trim();
    if (
      /^WEBVTT/i.test(firstTrimmed) ||
      /^NOTE(?:\s|$)/i.test(firstTrimmed) ||
      /^STYLE(?:\s|$)/i.test(firstTrimmed) ||
      /^REGION(?:\s|$)/i.test(firstTrimmed)
    ) {
      continue;
    }

    const timingLineIdx = lines.findIndex((l) => l.includes('-->'));
    if (timingLineIdx === -1) continue;

    const timingLine = lines[timingLineIdx];
    const arrowParts = timingLine.split('-->');
    if (arrowParts.length < 2) continue;

    const startRaw = arrowParts[0].trim().split(/\s+/)[0] || '';
    const endRaw = arrowParts[1].trim().split(/\s+/)[0] || '';
    const startSec = parseSubtitleTimestamp(startRaw);
    const endSec = parseSubtitleTimestamp(endRaw);
    if (startSec === null || endSec === null) continue;

    const textLines = lines
      .slice(timingLineIdx + 1)
      .map((line) => stripBasicCueMarkup(line))
      .filter((line) => line.length > 0);
    const text = textLines.join('\n').trim();
    if (!text) continue;

    parsed.push({
      id: createSubtitleCueId(),
      startSec,
      endSec: Math.max(startSec + 0.1, endSec),
      text,
    });
  }

  const detectedFormat: 'srt' | 'vtt' | 'unknown' = isVtt
    ? 'vtt'
    : parsed.length > 0
    ? 'srt'
    : 'unknown';

  return {
    format: detectedFormat,
    cues: sortAndNormalizeSubtitleCues(parsed),
  };
}

// =========================================================================
// WEB AUDIO API VOICE ACTIVITY DETECTION (VAD) — ZERO AI, PURE SIGNAL MATH
// =========================================================================

export function detectSpeechSegmentsFromPcm(
  samples: Float32Array,
  sampleRate: number,
  options?: Partial<VadAnalysisOptions>,
  timeOffsetSec: number = 0,
  maxDurationSec?: number
): SpeechSegmentRange[] {
  if (!samples || samples.length === 0 || !Number.isFinite(sampleRate) || sampleRate <= 0) {
    return [];
  }

  const opts: VadAnalysisOptions = {
    threshold: Math.max(0.005, Math.min(0.45, options?.threshold ?? DEFAULT_VAD_OPTIONS.threshold)),
    minSpeechSec: Math.max(0.1, Math.min(3, options?.minSpeechSec ?? DEFAULT_VAD_OPTIONS.minSpeechSec)),
    minSilenceSec: Math.max(0.08, Math.min(3, options?.minSilenceSec ?? DEFAULT_VAD_OPTIONS.minSilenceSec)),
    mergeGapSec: Math.max(0, Math.min(2, options?.mergeGapSec ?? DEFAULT_VAD_OPTIONS.mergeGapSec)),
  };

  const frameSec = 0.02; // 20ms analysis window
  const frameLen = Math.max(64, Math.round(sampleRate * frameSec));
  const totalSamples =
    typeof maxDurationSec === 'number' && maxDurationSec > 0
      ? Math.min(samples.length, Math.floor(maxDurationSec * sampleRate))
      : samples.length;

  const frameCount = Math.floor(totalSamples / frameLen);
  if (frameCount === 0) return [];

  const rmsValues = new Float32Array(frameCount);
  const sortedRms: number[] = [];

  for (let f = 0; f < frameCount; f++) {
    const start = f * frameLen;
    const end = Math.min(totalSamples, start + frameLen);
    let sumSq = 0;
    for (let i = start; i < end; i++) {
      const s = samples[i];
      sumSq += s * s;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, end - start));
    rmsValues[f] = rms;
    sortedRms.push(rms);
  }

  sortedRms.sort((a, b) => a - b);
  const noiseFloor = sortedRms[Math.floor(sortedRms.length * 0.15)] || 0;
  const p95Rms = sortedRms[Math.min(sortedRms.length - 1, Math.floor(sortedRms.length * 0.95))] || 0;

  // Pure digital silence guard: never hallucinate speech in completely silent files
  if (p95Rms < 0.0012) {
    return [];
  }

  // Scale threshold relative to the recording's actual peak speech RMS so quiet phone memos
  // (e.g. 0.015-0.04 RMS) still trigger cleanly while respecting the user's sensitivity slider.
  const referenceScale = Math.min(1, p95Rms / 0.25);
  const scaledThreshold = Math.max(0.002, opts.threshold * referenceScale);
  const onsetThreshold = Math.max(
    scaledThreshold,
    noiseFloor * 1.55 + scaledThreshold * 0.35
  );
  const releaseThreshold = onsetThreshold * 0.65;

  const minSilenceFrames = Math.max(1, Math.round(opts.minSilenceSec / frameSec));
  const rawSegments: SpeechSegmentRange[] = [];

  let inSpeech = false;
  let speechStartFrame = 0;
  let lastActiveFrame = 0;
  let silentFrames = 0;

  for (let f = 0; f < frameCount; f++) {
    const rms = rmsValues[f];
    if (!inSpeech) {
      if (rms >= onsetThreshold) {
        inSpeech = true;
        speechStartFrame = f;
        lastActiveFrame = f;
        silentFrames = 0;
      }
    } else {
      if (rms >= releaseThreshold) {
        lastActiveFrame = f;
        silentFrames = 0;
      } else {
        silentFrames++;
        if (silentFrames >= minSilenceFrames) {
          const startSec = speechStartFrame * frameSec;
          const endSec = (lastActiveFrame + 1) * frameSec;
          if (endSec - startSec >= opts.minSpeechSec) {
            rawSegments.push({
              startSec: Number((timeOffsetSec + startSec).toFixed(3)),
              endSec: Number((timeOffsetSec + endSec).toFixed(3)),
            });
          }
          inSpeech = false;
          silentFrames = 0;
        }
      }
    }
  }

  if (inSpeech) {
    const startSec = speechStartFrame * frameSec;
    const endSec = (lastActiveFrame + 1) * frameSec;
    if (endSec - startSec >= opts.minSpeechSec) {
      rawSegments.push({
        startSec: Number((timeOffsetSec + startSec).toFixed(3)),
        endSec: Number((timeOffsetSec + endSec).toFixed(3)),
      });
    }
  }

  if (rawSegments.length <= 1 || opts.mergeGapSec <= 0) {
    return rawSegments;
  }

  const merged: SpeechSegmentRange[] = [rawSegments[0]];
  for (let i = 1; i < rawSegments.length; i++) {
    const prev = merged[merged.length - 1];
    const curr = rawSegments[i];
    if (curr.startSec - prev.endSec <= opts.mergeGapSec) {
      prev.endSec = Math.max(prev.endSec, curr.endSec);
    } else {
      merged.push({ ...curr });
    }
  }
  return merged;
}

export function detectSpeechSegmentsFromAudioBuffer(
  buffer: AudioBuffer,
  options?: Partial<VadAnalysisOptions>,
  trimStartSec: number = 0,
  timelineOffsetSec: number = 0,
  maxPlaybackDurationSec?: number,
  paceMultiplier: number = 1
): SpeechSegmentRange[] {
  if (!buffer || buffer.length === 0 || buffer.sampleRate <= 0) {
    return [];
  }

  const numChannels = Math.max(1, buffer.numberOfChannels);
  const sr = buffer.sampleRate;
  const startSample = Math.max(0, Math.floor(Math.max(0, trimStartSec) * sr));
  const len = Math.max(0, buffer.length - startSample);
  if (len === 0) return [];

  const mono = new Float32Array(len);
  for (let c = 0; c < numChannels; c++) {
    const ch = buffer.getChannelData(c);
    for (let i = 0; i < len; i++) {
      mono[i] += ch[startSample + i] / numChannels;
    }
  }

  const rawDurationLimit =
    typeof maxPlaybackDurationSec === 'number' && maxPlaybackDurationSec > 0
      ? maxPlaybackDurationSec * Math.max(0.25, paceMultiplier || 1)
      : undefined;

  const rawSegments = detectSpeechSegmentsFromPcm(
    mono,
    sr,
    options,
    0,
    rawDurationLimit
  );

  const safePace = Math.max(0.25, paceMultiplier || 1);
  return rawSegments.map((seg) => ({
    startSec: Number((timelineOffsetSec + seg.startSec / safePace).toFixed(3)),
    endSec: Number((timelineOffsetSec + seg.endSec / safePace).toFixed(3)),
  }));
}

export function detectSpeechSegmentsFromDecodedSequence(
  items: Array<{
    buffer: AudioBuffer | null;
    trimStartSec?: number;
    effectiveDurationSec?: number;
  }>,
  timeline: ContinuousTimeline,
  paceMultiplier: number = 1,
  options?: Partial<VadAnalysisOptions>
): SpeechSegmentRange[] {
  const allSegments: SpeechSegmentRange[] = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!item?.buffer) continue;
    const segMeta = timeline.segments[i];
    const timelineOffset = segMeta ? segMeta.startSec : 0;
    const playbackCap = segMeta ? segMeta.durationSec : undefined;

    const detected = detectSpeechSegmentsFromAudioBuffer(
      item.buffer,
      options,
      item.trimStartSec || 0,
      timelineOffset,
      playbackCap,
      paceMultiplier
    );
    allSegments.push(...detected);
  }

  const mergeGap = Math.max(0, options?.mergeGapSec ?? DEFAULT_VAD_OPTIONS.mergeGapSec);
  if (allSegments.length <= 1) return allSegments;

  allSegments.sort((a, b) => a.startSec - b.startSec);
  const merged: SpeechSegmentRange[] = [allSegments[0]];
  for (let i = 1; i < allSegments.length; i++) {
    const prev = merged[merged.length - 1];
    const curr = allSegments[i];
    if (curr.startSec - prev.endSec <= mergeGap) {
      prev.endSec = Math.max(prev.endSec, curr.endSec);
    } else {
      merged.push({ ...curr });
    }
  }
  return merged;
}

export function detectEnergyValleysFromPcm(
  samples: Float32Array,
  sampleRate: number,
  timeOffsetSec: number = 0,
  maxDurationSec?: number,
  paceMultiplier: number = 1
): number[] {
  if (!samples || samples.length === 0 || !Number.isFinite(sampleRate) || sampleRate <= 0) {
    return [];
  }

  const frameSec = 0.025; // 25ms window
  const frameLen = Math.max(80, Math.round(sampleRate * frameSec));
  const totalSamples =
    typeof maxDurationSec === 'number' && maxDurationSec > 0
      ? Math.min(samples.length, Math.floor(maxDurationSec * sampleRate))
      : samples.length;

  const frameCount = Math.floor(totalSamples / frameLen);
  if (frameCount < 12) return [];

  const rms = new Float32Array(frameCount);
  let maxRms = 0;
  for (let f = 0; f < frameCount; f++) {
    const start = f * frameLen;
    const end = Math.min(totalSamples, start + frameLen);
    let sumSq = 0;
    for (let i = start; i < end; i++) {
      const s = samples[i];
      sumSq += s * s;
    }
    const val = Math.sqrt(sumSq / Math.max(1, end - start));
    rms[f] = val;
    if (val > maxRms) maxRms = val;
  }

  if (maxRms < 0.0012) return [];

  // Smooth over 3 frames (75ms) to suppress single-cycle consonant dips
  const smooth = new Float32Array(frameCount);
  for (let f = 0; f < frameCount; f++) {
    const prev = f > 0 ? rms[f - 1] : rms[f];
    const next = f < frameCount - 1 ? rms[f + 1] : rms[f];
    smooth[f] = (prev + rms[f] * 2 + next) / 4;
  }

  // Local neighborhood average (+/- 14 frames ~ 0.7s) to detect relative breath/pause dips
  const valleys: number[] = [];
  const halfWin = 14;
  const minValleyGapFrames = Math.round(0.45 / frameSec);
  let lastValleyFrame = -minValleyGapFrames;
  const safePace = Math.max(0.25, paceMultiplier || 1);

  for (let f = 3; f < frameCount - 3; f++) {
    if (f - lastValleyFrame < minValleyGapFrames) continue;
    const cur = smooth[f];
    if (cur > smooth[f - 1] || cur > smooth[f + 1]) continue;

    const wStart = Math.max(0, f - halfWin);
    const wEnd = Math.min(frameCount - 1, f + halfWin);
    let sum = 0;
    let localPeak = 0;
    for (let k = wStart; k <= wEnd; k++) {
      sum += smooth[k];
      if (smooth[k] > localPeak) localPeak = smooth[k];
    }
    const localAvg = sum / Math.max(1, wEnd - wStart + 1);
    if (localPeak < maxRms * 0.08) continue;

    // A dip below 52% of surrounding speech energy indicates a micro-pause / clause boundary
    if (cur <= localAvg * 0.52) {
      const tSec = timeOffsetSec + ((f + 0.5) * frameSec) / safePace;
      valleys.push(Number(tSec.toFixed(3)));
      lastValleyFrame = f;
    }
  }

  return valleys;
}

export function detectEnergyValleysFromAudioBuffer(
  buffer: AudioBuffer,
  trimStartSec: number = 0,
  timelineOffsetSec: number = 0,
  maxPlaybackDurationSec?: number,
  paceMultiplier: number = 1
): number[] {
  if (!buffer || buffer.length === 0 || buffer.sampleRate <= 0) {
    return [];
  }
  const numChannels = Math.max(1, buffer.numberOfChannels);
  const sr = buffer.sampleRate;
  const startSample = Math.max(0, Math.floor(Math.max(0, trimStartSec) * sr));
  const len = Math.max(0, buffer.length - startSample);
  if (len === 0) return [];

  const mono = new Float32Array(len);
  for (let c = 0; c < numChannels; c++) {
    const ch = buffer.getChannelData(c);
    for (let i = 0; i < len; i++) {
      mono[i] += ch[startSample + i] / numChannels;
    }
  }

  const safePace = Math.max(0.25, paceMultiplier || 1);
  const rawDurationLimit =
    typeof maxPlaybackDurationSec === 'number' && maxPlaybackDurationSec > 0
      ? maxPlaybackDurationSec * safePace
      : undefined;

  return detectEnergyValleysFromPcm(
    mono,
    sr,
    timelineOffsetSec,
    rawDurationLimit,
    safePace
  );
}

export function detectEnergyValleysFromDecodedSequence(
  items: Array<{
    buffer: AudioBuffer | null;
    trimStartSec?: number;
    effectiveDurationSec?: number;
  }>,
  timeline: ContinuousTimeline,
  paceMultiplier: number = 1
): number[] {
  const valleys: number[] = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!item?.buffer) continue;
    const segMeta = timeline.segments[i];
    const timelineOffset = segMeta ? segMeta.startSec : 0;
    const playbackCap = segMeta ? segMeta.durationSec : undefined;
    valleys.push(
      ...detectEnergyValleysFromAudioBuffer(
        item.buffer,
        item.trimStartSec || 0,
        timelineOffset,
        playbackCap,
        paceMultiplier
      )
    );
  }
  return valleys.sort((a, b) => a - b);
}

export async function decodeAudioBufferFromMediaUrl(
  url: string,
  audioCtx?: AudioContext | null
): Promise<AudioBuffer | null> {
  if (!url || typeof window === 'undefined') return null;
  const AudioContextCtor =
    window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor && !audioCtx) return null;

  let localCtx: AudioContext | null = null;
  const ctx =
    audioCtx && audioCtx.state !== 'closed'
      ? audioCtx
      : ((localCtx = new AudioContextCtor()), localCtx);

  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const arr = await res.arrayBuffer();
    if (!arr || arr.byteLength === 0) return null;
    return await ctx.decodeAudioData(arr.slice(0));
  } catch {
    return null;
  } finally {
    if (localCtx) {
      localCtx.close().catch(() => {});
    }
  }
}

// =========================================================================
// SCRIPT-TO-VAD TEXT SPLITTING & AUTOMATIC TIMELINE ALIGNMENT
// =========================================================================

const PHRASE_START_CONNECTORS = new Set([
  'et', 'ou', 'mais', 'car', 'donc', 'or', 'ni', 'puis', 'alors', 'ensuite',
  'cependant', 'pourtant', 'toutefois', 'parce', 'puisque', 'quand', 'lorsque',
  'comme', 'si', 'que', 'qui', 'quoi', 'dont', 'où', 'pour', 'avec', 'sans',
  'dans', 'sur', 'sous', 'vers', 'chez', 'entre', 'par', 'depuis', 'pendant',
  'avant', 'après', 'malgré', 'envers', 'selon', 'afin',
  'and', 'but', 'or', 'so', 'yet', 'because', 'since', 'when', 'while', 'if',
  'that', 'which', 'who', 'whom', 'whose', 'where', 'for', 'with', 'without',
  'from', 'into', 'upon', 'about', 'after', 'before', 'until', 'unless', 'although',
]);

const INSEPARABLE_LEADING_WORDS = new Set([
  'le', 'la', 'les', 'l', 'un', 'une', 'des', 'du', 'de', 'd', 'au', 'aux',
  'ce', 'cet', 'cette', 'ces', 'mon', 'ton', 'son', 'ma', 'ta', 'sa', 'mes',
  'tes', 'ses', 'notre', 'votre', 'leur', 'leurs', 'nos', 'vos', 'je', 'tu',
  'il', 'elle', 'on', 'nous', 'vous', 'ils', 'elles', 'ne', 'se', 'me', 'te',
  'y', 'en', 'à', 'a', 'an', 'the', 'my', 'your', 'his', 'her', 'its', 'our',
  'their', 'this', 'that', 'these', 'those', 'in', 'on', 'at', 'to', 'of', 'by',
  'is', 'are', 'was', 'were',
]);

function normalizeEdgeWordKey(word: string): string {
  return (word || '')
    .toLowerCase()
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
}

function getLinguisticBreakCost(prevWord: string, nextWord: string | null, scaleUnit: number): number {
  let adjustment = 0;
  if (/[.!?…؛؟]["'»)]*$/.test(prevWord)) {
    adjustment -= scaleUnit * 0.35;
  } else if (/[,;:]["'»)]*$/.test(prevWord)) {
    adjustment -= scaleUnit * 0.22;
  } else if (/[)"»]$/.test(prevWord)) {
    adjustment -= scaleUnit * 0.08;
  }

  const prevKey = normalizeEdgeWordKey(prevWord);
  if (/['’]$/.test(prevWord) || (prevKey && INSEPARABLE_LEADING_WORDS.has(prevKey))) {
    adjustment += scaleUnit * 0.2;
  }

  if (nextWord) {
    const nextKey = normalizeEdgeWordKey(nextWord);
    if (nextKey && PHRASE_START_CONNECTORS.has(nextKey)) {
      adjustment -= scaleUnit * 0.1;
    }
  }
  return adjustment;
}

export function cleanSubtitleTokenText(raw: string): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u200B-\u200D\u2060\uFEFF\u00AD\uFFFD]/g, '')
    .replace(/[\u00A0\u2000-\u200A\u202F\u205F\u3000\t]+/g, ' ')
    .replace(/_+/g, ' ')
    .replace(/[`*~^|\\•▪▸◦●○■□◆◇★☆►◄▲▼♪♫♬✦✧❖➤➔➜➝➞➡]+/g, ' ')
    .replace(/#+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function sanitizeSubtitleScriptText(raw: string): string {
  if (typeof raw !== 'string') return '';
  let text = raw
    .replace(/\r\n?/g, '\n')
    .replace(/[\u200B-\u200D\u2060\uFEFF\u00AD\uFFFD]/g, '')
    .replace(/[\u00A0\u2000-\u200A\u202F\u205F\u3000\t]+/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;|&rsquo;/gi, '’')
    .replace(/&lsquo;/gi, '‘')
    .replace(/&ldquo;/gi, '“')
    .replace(/&rdquo;/gi, '”')
    .replace(/<\/?[a-z][^>]*>/gi, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, ' $1 ')
    .replace(/\[([^\]]+)\]\((?:https?:\/\/|mailto:|www\.)[^)]+\)/gi, '$1')
    .replace(/```[\s\S]*?```/g, (block) =>
      block.replace(/^```[^\n]*\n?/, '').replace(/```$/, '')
    )
    .replace(/\[(?:\d{1,2}:)?\d{1,2}:\d{2}(?:[.,]\d+)?\]/g, ' ')
    .replace(/\((?:\d{1,2}:)?\d{1,2}:\d{2}(?:[.,]\d+)?\)/g, ' ')
    .replace(
      /\[(?:musique|music|silence|applause|applaudissements|bruit|rires|laughter|inaudible|soupir|respiration|sfx|intro|outro)\]/gi,
      ' '
    )
    .replace(/\(\s*\)|\[\s*\]|\{\s*\}/g, ' ')
    // Remove underscores, markdown formatting, decorative symbols, backticks
    .replace(/_+/g, ' ')
    .replace(/[`*~^|\\•▪▸◦●○■□◆◇★☆►◄▲▼♪♫♬✦✧❖➤➔➜➝➞➡]+/g, ' ');

  const cleanedLines = text
    .split('\n')
    .map((rawLine) => {
      let line = rawLine
        .replace(/^\s*#{1,6}\s*/g, '')
        .replace(/(^|\s)#+(?=\s|$)/g, ' ')
        .replace(/^\s*(?:>+|[-–—]+(?=\s))\s*/g, '')
        .replace(/[-–—=]{2,}/g, ' ')
        .replace(/\.{4,}/g, '...')
        .replace(/\s+[-–—/+=]+\s+/g, ' ')
        .replace(/,{2,}/g, ',')
        .replace(/;{2,}/g, ';')
        .replace(/:{2,}/g, ':')
        .replace(/!{2,}/g, '!')
        .replace(/\?{2,}/g, '?')
        .replace(/\b([cdjlmnstquCDJLMNSTQU])\s+(['’])\s+([\p{L}])/gu, '$1$2$3')
        .replace(/\s+([,;])/g, '$1')
        .replace(/([^\s.])\s+\.(?!\.)/g, '$1.')
        .replace(/[ ]{2,}/g, ' ')
        .trim();

      // Remove stray leading/trailing bare punctuation separators not attached to words
      line = line.replace(/^[-–—/,;:.]+\s+/, '').trim();
      return line;
    })
    .filter((line) => line.length > 0 && /[\p{L}\p{N}]/u.test(line));

  return cleanedLines.join('\n').trim();
}

function countChunkWords(text: string): number {
  return (text || '').trim().split(/\s+/).filter(Boolean).length;
}

function wrapWordsToMaxChars(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const totalJoinedLen = words.reduce((acc, w, idx) => acc + w.length + (idx > 0 ? 1 : 0), 0);
  if (totalJoinedLen <= maxChars || words.length <= 2) {
    return [words.join(' ')];
  }

  let greedyLines = 1;
  let curLen = 0;
  for (const w of words) {
    const add = curLen > 0 ? 1 + w.length : w.length;
    if (curLen > 0 && curLen + add > maxChars) {
      greedyLines++;
      curLen = w.length;
    } else {
      curLen += add;
    }
  }

  const n = words.length;
  const targetWidth = Math.min(maxChars, Math.max(20, Math.round(totalJoinedLen / greedyLines)));
  const prefixLens = new Array<number>(n + 1).fill(0);
  for (let i = 0; i < n; i++) {
    prefixLens[i + 1] = prefixLens[i] + words[i].length;
  }
  const lineLen = (i: number, j: number) =>
    prefixLens[j] - prefixLens[i] + (j - i - 1);

  const INF = 1e12;
  const dp = new Array<number>(n + 1).fill(INF);
  const nextIdx = new Array<number>(n + 1).fill(n);
  dp[n] = 0;

  for (let i = n - 1; i >= 0; i--) {
    for (let j = i + 1; j <= n; j++) {
      const len = lineLen(i, j);
      const wordCount = j - i;
      const allowOverForPair = wordCount === 2 && len <= Math.round(maxChars * 1.35);
      if (len > maxChars && wordCount > 1 && !allowOverForPair) break;

      const diff = targetWidth - len;
      const overflowPenalty = len > maxChars ? (len - maxChars) * (len - maxChars) * 20 : 0;
      // Strongly forbid 1-word chunks whenever more than 1 word exists
      const singleWordPenalty = wordCount === 1 ? 1_000_000 : 0;
      const lingCost =
        j < n
          ? getLinguisticBreakCost(words[j - 1], words[j], Math.max(400, targetWidth * targetWidth))
          : 0;
      const cost = diff * diff + overflowPenalty + singleWordPenalty + lingCost + dp[j];
      if (cost < dp[i]) {
        dp[i] = cost;
        nextIdx[i] = j;
      }
    }
  }

  const chunks: string[] = [];
  let cursor = 0;
  while (cursor < n) {
    const end = Math.max(cursor + 1, nextIdx[cursor]);
    chunks.push(words.slice(cursor, end).join(' '));
    cursor = end;
  }
  return chunks;
}

function mergeOrRebalanceSingleWordChunks(rawChunks: string[], maxChars: number): string[] {
  const chunks = rawChunks.map((c) => c.trim()).filter((c) => countChunkWords(c) > 0);
  if (chunks.length <= 1) return chunks;

  let guard = 0;
  const maxPasses = chunks.length * 4 + 8;
  while (chunks.length > 1 && guard < maxPasses) {
    guard++;
    const singleIdx = chunks.findIndex((c) => countChunkWords(c) < 2);
    if (singleIdx === -1) break;

    const cur = chunks[singleIdx];
    const hasPrev = singleIdx > 0;
    const hasNext = singleIdx < chunks.length - 1;
    const prev = hasPrev ? chunks[singleIdx - 1] : '';
    const next = hasNext ? chunks[singleIdx + 1] : '';
    const prevEndsSentence = hasPrev && /[.!?…؛؟]["'»)]*$/.test(prev);
    const curEndsSentence = /[.!?…؛؟]["'»)]*$/.test(cur);

    // Prefer forward merge when preceded by a sentence boundary or at index 0
    const preferNext =
      hasNext && (!hasPrev || prevEndsSentence || (!curEndsSentence && next.length + 1 <= prev.length));

    if (preferNext) {
      const combined = `${cur} ${next}`.trim();
      const combinedWords = countChunkWords(combined);
      if (combined.length <= Math.round(maxChars * 1.38) || combinedWords <= 3) {
        chunks.splice(singleIdx, 2, combined);
      } else {
        const rebalanced = wrapWordsToMaxChars(combined, Math.max(maxChars, cur.length + 26));
        if (rebalanced.length >= 2 && rebalanced.every((part) => countChunkWords(part) >= 2)) {
          chunks.splice(singleIdx, 2, ...rebalanced);
        } else {
          chunks.splice(singleIdx, 2, combined);
        }
      }
      continue;
    }

    if (hasPrev) {
      const combined = `${prev} ${cur}`.trim();
      const prevWords = countChunkWords(prev);
      if (!prevEndsSentence && combined.length > Math.round(maxChars * 1.28) && prevWords >= 4) {
        const rebalanced = wrapWordsToMaxChars(combined, maxChars);
        if (rebalanced.length >= 2 && rebalanced.every((part) => countChunkWords(part) >= 2)) {
          chunks.splice(singleIdx - 1, 2, ...rebalanced);
          continue;
        }
      }
      chunks.splice(singleIdx - 1, 2, combined);
      continue;
    }

    break;
  }

  return chunks;
}

export function splitScriptIntoReadableChunks(
  scriptText: string,
  maxCharsPerCue: number = 76
): string[] {
  const clean = sanitizeSubtitleScriptText(scriptText || '');
  if (!clean) return [];

  const maxChars = Math.max(24, Math.min(130, maxCharsPerCue));
  const rawLines = clean
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  const chunks: string[] = [];

  for (const line of rawLines) {
    const sentences = line
      .split(/(?<=[.!?…؛؟])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    for (const sentence of sentences) {
      if (sentence.length <= maxChars) {
        chunks.push(sentence);
        continue;
      }

      const clauses = sentence
        .split(/(?<=[,;:])\s+/)
        .map((c) => c.trim())
        .filter(Boolean);

      const sentenceChunks: string[] = [];
      let buffer = '';
      for (const clause of clauses) {
        if (clause.length > maxChars) {
          if (buffer) {
            sentenceChunks.push(buffer);
            buffer = '';
          }
          sentenceChunks.push(...wrapWordsToMaxChars(clause, maxChars));
        } else {
          const joined = buffer ? `${buffer} ${clause}` : clause;
          if (joined.length <= maxChars) {
            buffer = joined;
          } else {
            if (buffer) sentenceChunks.push(buffer);
            buffer = clause;
          }
        }
      }
      if (buffer) sentenceChunks.push(buffer);

      chunks.push(...mergeOrRebalanceSingleWordChunks(sentenceChunks, maxChars));
    }
  }

  return mergeOrRebalanceSingleWordChunks(chunks, maxChars);
}

function estimateSpokenChunkWeight(text: string): number {
  const clean = (text || '').trim();
  if (!clean) return 1;
  const vowelClusters = clean.match(/[aeiouyàâäéèêëîïôöùûüœæ]+/gi)?.length ?? 0;
  const alphaChars = clean.replace(/[^\p{L}\p{N}]/gu, '').length;
  const sentencePauseBonus = /[.!?…؛؟]$/.test(clean)
    ? 2.4
    : /[,;:]$/.test(clean)
    ? 1.1
    : 0;
  return Math.max(1.5, vowelClusters * 1.45 + alphaChars * 0.28 + sentencePauseBonus);
}

function buildProportionalWordsForChunk(
  text: string,
  startSec: number,
  endSec: number
): SubtitleWordToken[] {
  const rawWords = text.trim().split(/\s+/).filter(Boolean);
  if (rawWords.length === 0) return [];
  const weights = rawWords.map((w) => {
    const letters = w.replace(/[.,!?;:…'’"()[\]-]/g, '');
    const vowels = letters.match(/[aeiouyàâäéèêëîïôöùûüœæ]+/gi)?.length ?? 0;
    const pauseAfter = /[.!?…؛؟]$/.test(w) ? 1.6 : /[,;:]$/.test(w) ? 0.7 : 0;
    return Math.max(1.2, vowels * 1.3 + letters.length * 0.35 + pauseAfter);
  });
  const totalW = weights.reduce((a, b) => a + b, 0);
  const span = Math.max(0.12, endSec - startSec);
  let cursor = startSec;
  return rawWords.map((w, idx) => {
    const dur = (weights[idx] / totalW) * span;
    const ws = Number(cursor.toFixed(3));
    const we = Number((idx === rawWords.length - 1 ? endSec : cursor + dur).toFixed(3));
    cursor += dur;
    return {
      text: w,
      startSec: ws,
      endSec: Math.max(ws + 0.03, we),
    };
  });
}

function splitLongSpeechSegment(
  seg: SpeechSegmentRange,
  targetChunkSec: number = 4.2,
  valleys?: number[]
): SpeechSegmentRange[] {
  const dur = seg.endSec - seg.startSec;
  if (dur <= targetChunkSec * 1.45) {
    return [seg];
  }
  const count = Math.max(2, Math.round(dur / targetChunkSec));
  const step = dur / count;
  const parts: SpeechSegmentRange[] = [];
  let cursor = seg.startSec;
  for (let i = 0; i < count; i++) {
    const s = Number(cursor.toFixed(3));
    let rawEnd = i === count - 1 ? seg.endSec : seg.startSec + (i + 1) * step;
    if (i < count - 1 && valleys && valleys.length > 0) {
      const snapped = findNearestEnergyValley(
        valleys,
        rawEnd,
        s + Math.max(0.4, step * 0.45),
        seg.endSec - (count - 1 - i) * 0.4,
        Math.min(0.65, step * 0.32)
      );
      if (snapped !== null) rawEnd = snapped;
    }
    const e = Number(Math.max(s + 0.15, rawEnd).toFixed(3));
    parts.push({ startSec: s, endSec: e });
    cursor = e;
  }
  return parts;
}

function findNearestEnergyValley(
  valleys: number[] | undefined,
  targetSec: number,
  minSec: number,
  maxSec: number,
  maxRadiusSec: number = 0.55
): number | null {
  if (!valleys || valleys.length === 0) return null;
  let best: number | null = null;
  let bestDist = maxRadiusSec;
  for (const v of valleys) {
    if (v <= minSec || v >= maxSec) continue;
    const dist = Math.abs(v - targetSec);
    if (dist < bestDist) {
      bestDist = dist;
      best = v;
    }
  }
  return best;
}

function distributeChunkCountsBalancedByWeight(
  chunks: string[],
  segDurations: number[]
): number[] {
  const S = segDurations.length;
  const C = chunks.length;
  if (S === 0) return [];
  if (S === 1) return [C];

  const chunkWeights = chunks.map((c) => estimateSpokenChunkWeight(c));
  const prefixW = new Array<number>(C + 1).fill(0);
  for (let i = 0; i < C; i++) {
    prefixW[i + 1] = prefixW[i] + chunkWeights[i];
  }
  const totalWeight = Math.max(0.1, prefixW[C]);
  const totalDur = Math.max(0.2, segDurations.reduce((a, b) => a + b, 0));

  // Monotonic DP: assign contiguous chunk groups [prev..cur) to segment sIdx (at least 1 chunk per segment)
  const INF = 1e12;
  const dp: number[][] = Array.from({ length: S + 1 }, () => new Array<number>(C + 1).fill(INF));
  const parent: number[][] = Array.from({ length: S + 1 }, () => new Array<number>(C + 1).fill(0));
  dp[0][0] = 0;

  for (let s = 1; s <= S; s++) {
    const segShare = segDurations[s - 1] / totalDur;
    const targetW = Math.max(0.5, segShare * totalWeight);
    const minEnd = s;
    const maxEnd = C - (S - s);

    for (let endC = minEnd; endC <= maxEnd; endC++) {
      const minStart = s - 1;
      const maxStart = endC - 1;
      for (let startC = minStart; startC <= maxStart; startC++) {
        if (dp[s - 1][startC] >= INF) continue;
        const groupW = prefixW[endC] - prefixW[startC];
        const ratioErr = (groupW - targetW) / targetW;
        const cost = dp[s - 1][startC] + ratioErr * ratioErr;
        if (cost < dp[s][endC]) {
          dp[s][endC] = cost;
          parent[s][endC] = startC;
        }
      }
    }
  }

  const counts = new Array<number>(S).fill(1);
  let curC = C;
  for (let s = S; s >= 1; s--) {
    const prevC = parent[s][curC];
    counts[s - 1] = Math.max(1, curC - prevC);
    curC = prevC;
  }
  return counts;
}

export function alignScriptToSpeechSegments(
  scriptText: string,
  speechSegments: SpeechSegmentRange[],
  totalDurationSec: number,
  maxCharsPerCue: number = 76,
  options?: {
    energyValleysSec?: number[];
  }
): SubtitleCue[] {
  const safeTotal = Math.max(1, Number.isFinite(totalDurationSec) ? totalDurationSec : 12);
  const chunks = splitScriptIntoReadableChunks(scriptText, maxCharsPerCue);
  const valleys = options?.energyValleysSec;

  // Case 1: No script provided -> generate empty timestamped slots ready to fill
  if (chunks.length === 0) {
    const baseRanges =
      speechSegments.length > 0
        ? speechSegments.flatMap((s) => splitLongSpeechSegment(s, 4.5, valleys))
        : splitLongSpeechSegment({ startSec: 0, endSec: safeTotal }, 4, valleys);

    return sortAndNormalizeSubtitleCues(
      baseRanges.map((seg, idx) => ({
        id: createSubtitleCueId(),
        startSec: seg.startSec,
        endSec: seg.endSec,
        text: `Segment ${idx + 1}`,
      }))
    );
  }

  // Case 2: Script provided, no speech regions detected -> progressive spoken-weight + energy valleys
  if (speechSegments.length === 0) {
    const weights = chunks.map((c) => estimateSpokenChunkWeight(c));
    let cursor = 0;
    const cues: SubtitleCue[] = chunks.map((text, idx) => {
      const remainingWeight = weights.slice(idx).reduce((a, b) => a + b, 0);
      const remainingSpan = Math.max(0.25 * (chunks.length - idx), safeTotal - cursor);
      const sliceDur = (weights[idx] / Math.max(0.1, remainingWeight)) * remainingSpan;
      const startSec = Number(cursor.toFixed(3));
      let rawEnd = idx === chunks.length - 1 ? safeTotal : cursor + sliceDur;
      if (idx < chunks.length - 1 && valleys && valleys.length > 0) {
        const snapped = findNearestEnergyValley(
          valleys,
          rawEnd,
          startSec + Math.max(0.3, sliceDur * 0.45),
          safeTotal - (chunks.length - 1 - idx) * 0.25,
          0.55
        );
        if (snapped !== null) rawEnd = snapped;
      }
      const endSec = Number(Math.max(startSec + 0.25, Math.min(safeTotal, rawEnd)).toFixed(3));
      cursor = endSec;
      return {
        id: createSubtitleCueId(),
        startSec,
        endSec,
        text,
        words: buildProportionalWordsForChunk(text, startSec, endSec),
      };
    });
    return sortAndNormalizeSubtitleCues(cues);
  }

  // Case 3: Align script chunks across detected VAD speech segments balanced by spoken syllable weight
  const targetSegments = speechSegments.map((s) => ({ ...s }));
  if (chunks.length < targetSegments.length) {
    while (targetSegments.length > chunks.length && targetSegments.length > 1) {
      let bestIdx = 0;
      let bestGap = Infinity;
      for (let i = 0; i < targetSegments.length - 1; i++) {
        const gap = targetSegments[i + 1].startSec - targetSegments[i].endSec;
        if (gap < bestGap) {
          bestGap = gap;
          bestIdx = i;
        }
      }
      targetSegments.splice(bestIdx, 2, {
        startSec: targetSegments[bestIdx].startSec,
        endSec: targetSegments[bestIdx + 1].endSec,
      });
    }
  }

  const segDurations = targetSegments.map((s) => Math.max(0.2, s.endSec - s.startSec));
  const counts = distributeChunkCountsBalancedByWeight(chunks, segDurations);

  const aligned: SubtitleCue[] = [];
  let chunkCursor = 0;

  for (let sIdx = 0; sIdx < targetSegments.length; sIdx++) {
    const seg = targetSegments[sIdx];
    const count = counts[sIdx];
    const segChunks = chunks.slice(chunkCursor, chunkCursor + count);
    chunkCursor += count;

    const segWeights = segChunks.map((c) => estimateSpokenChunkWeight(c));
    const segDur = Math.max(0.25, seg.endSec - seg.startSec);
    let innerCursor = seg.startSec;

    for (let j = 0; j < segChunks.length; j++) {
      const remainingWeight = segWeights.slice(j).reduce((a, b) => a + b, 0);
      const remainingDur = Math.max(0.18 * (segChunks.length - j), seg.endSec - innerCursor);
      const partDur = (segWeights[j] / Math.max(0.01, remainingWeight)) * remainingDur;
      const startSec = Number(innerCursor.toFixed(3));
      let rawEnd = j === segChunks.length - 1 ? seg.endSec : innerCursor + partDur;

      if (j < segChunks.length - 1 && valleys && valleys.length > 0) {
        const minBoundary = startSec + Math.max(0.24, partDur * 0.45);
        const maxBoundary = seg.endSec - (segChunks.length - 1 - j) * 0.24;
        const snapped = findNearestEnergyValley(
          valleys,
          rawEnd,
          minBoundary,
          maxBoundary,
          Math.min(0.6, Math.max(0.25, segDur * 0.14))
        );
        if (snapped !== null) {
          rawEnd = snapped;
        }
      }

      const endSec = Number(Math.max(startSec + 0.18, Math.min(seg.endSec, rawEnd)).toFixed(3));
      innerCursor = endSec;
      aligned.push({
        id: createSubtitleCueId(),
        startSec,
        endSec,
        text: segChunks[j],
        words: buildProportionalWordsForChunk(segChunks[j], startSec, endSec),
      });
    }
  }

  return sortAndNormalizeSubtitleCues(aligned);
}

// =========================================================================
// FORCED SCRIPT-TO-AUDIO ALIGNMENT (EXACT PASTED SCRIPT + AUDIO WORD TIMESTAMPS)
// =========================================================================

export function extractRecognizedWordsFromCues(
  cues: SubtitleCue[]
): SubtitleWordToken[] {
  if (!Array.isArray(cues) || cues.length === 0) return [];
  const words: SubtitleWordToken[] = [];
  const sorted = sortAndNormalizeSubtitleCues(cues);
  for (const cue of sorted) {
    const tokens = getSubtitleWordTokens(cue);
    for (const tok of tokens) {
      const cleaned = cleanSubtitleTokenText(tok.text);
      if (cleaned && /[\p{L}\p{N}]/u.test(cleaned)) {
        words.push({
          text: cleaned,
          startSec: tok.startSec,
          endSec: tok.endSec,
        });
      }
    }
  }
  return words.sort((a, b) => a.startSec - b.startSec || a.endSec - b.endSec);
}

function normalizeWordForAlignment(raw: string): string {
  return (raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');
}

function buildPhoneticKey(norm: string): string {
  if (!norm) return '';
  let k = norm
    .replace(/ph/g, 'f')
    .replace(/qu/g, 'k')
    .replace(/q/g, 'k')
    .replace(/eau/g, 'o')
    .replace(/au/g, 'o')
    .replace(/ai|ei|ay|ey|et$/g, 'e')
    .replace(/ou/g, 'u')
    .replace(/ch/g, 'sh')
    .replace(/gn/g, 'n')
    .replace(/([a-z0-9])\1+/g, '$1');
  if (k.length > 3) {
    k = k.replace(/[stdezx]+$/, '');
  }
  return k;
}

function normalizedLevenshteinSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const la = a.length;
  const lb = b.length;
  const maxLen = Math.max(la, lb);
  if (Math.abs(la - lb) > Math.ceil(maxLen * 0.6)) return 0;

  let prev = new Array<number>(lb + 1);
  let curr = new Array<number>(lb + 1);
  for (let j = 0; j <= lb; j++) prev[j] = j;

  for (let i = 1; i <= la; i++) {
    curr[0] = i;
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= lb; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }

  return Math.max(0, 1 - prev[lb] / maxLen);
}

function scoreAlignmentTokenPair(
  aNorm: string,
  aPhon: string,
  bNorm: string,
  bPhon: string
): number {
  if (!aNorm || !bNorm) return -1.5;
  if (aNorm === bNorm) return 3.6;
  if (aPhon && aPhon === bPhon) return 2.9;

  const sim = normalizedLevenshteinSimilarity(aNorm, bNorm);
  if (sim >= 0.72) return 2.3 * sim;

  const phonSim =
    aPhon && bPhon ? normalizedLevenshteinSimilarity(aPhon, bPhon) : 0;
  if (phonSim >= 0.72) return 1.9 * phonSim;

  if (
    Math.min(aNorm.length, bNorm.length) >= 4 &&
    (aNorm.startsWith(bNorm) || bNorm.startsWith(aNorm))
  ) {
    return 1.6;
  }

  if (sim >= 0.5) return 0.75 * sim;
  return -1.35;
}

interface MatchSubToken {
  norm: string;
  phon: string;
  parentIdx: number;
}

function expandDisplayWordToSubTokens(
  rawText: string,
  parentIdx: number
): MatchSubToken[] {
  const parts = rawText
    .split(/['’\-–—/]+/)
    .map((p) => normalizeWordForAlignment(p))
    .filter(Boolean);
  if (parts.length === 0) {
    const fallback = normalizeWordForAlignment(rawText);
    return fallback
      ? [{ norm: fallback, phon: buildPhoneticKey(fallback), parentIdx }]
      : [];
  }
  return parts.map((norm) => ({
    norm,
    phon: buildPhoneticKey(norm),
    parentIdx,
  }));
}

export function alignScriptToRecognizedWords(
  scriptText: string,
  recognizedWords: SubtitleWordToken[],
  options?: {
    speechSegments?: SpeechSegmentRange[];
    totalDurationSec?: number;
    maxCharsPerCue?: number;
    vadSnapMaxSec?: number;
    energyValleysSec?: number[];
  }
): SubtitleCue[] {
  const maxChars = options?.maxCharsPerCue ?? 76;
  const sanitizedScript = sanitizeSubtitleScriptText(scriptText);
  const chunks = splitScriptIntoReadableChunks(sanitizedScript, maxChars);
  if (chunks.length === 0) return [];

  const speechSegments = options?.speechSegments || [];
  const lastSpeechEnd =
    speechSegments.length > 0 ? speechSegments[speechSegments.length - 1].endSec : 0;
  const lastRecEnd =
    recognizedWords.length > 0 ? recognizedWords[recognizedWords.length - 1].endSec : 0;
  const safeTotal = Math.max(
    1,
    options?.totalDurationSec || 0,
    lastSpeechEnd,
    lastRecEnd
  );

  const sanitizedRecognizedWords = Array.isArray(recognizedWords)
    ? recognizedWords
        .map((w) => ({
          ...w,
          text: cleanSubtitleTokenText(w.text),
        }))
        .filter((w) => w.text.length > 0 && /[\p{L}\p{N}]/u.test(w.text))
    : [];

  if (sanitizedRecognizedWords.length === 0) {
    return alignScriptToSpeechSegments(sanitizedScript, speechSegments, safeTotal, maxChars, {
      energyValleysSec: options?.energyValleysSec,
    });
  }

  interface ScriptDisplayWord {
    rawText: string;
    chunkIndex: number;
    weight: number;
    matchedStartSec: number | null;
    matchedEndSec: number | null;
    finalStartSec: number;
    finalEndSec: number;
  }

  const displayWords: ScriptDisplayWord[] = [];
  const scriptSubTokens: MatchSubToken[] = [];

  for (let cIdx = 0; cIdx < chunks.length; cIdx++) {
    const wordsInChunk = chunks[cIdx].trim().split(/\s+/).filter(Boolean);
    for (const raw of wordsInChunk) {
      const parentIdx = displayWords.length;
      const letters = raw.replace(/[^\p{L}\p{N}]/gu, '');
      const vowels = letters.match(/[aeiouyàâäéèêëîïôöùûüœæ]+/gi)?.length ?? 0;
      const pauseAfter = /[.!?…؛؟]$/.test(raw) ? 1.5 : /[,;:]$/.test(raw) ? 0.65 : 0;
      displayWords.push({
        rawText: raw,
        chunkIndex: cIdx,
        weight: Math.max(1.2, vowels * 1.3 + letters.length * 0.35 + pauseAfter),
        matchedStartSec: null,
        matchedEndSec: null,
        finalStartSec: 0,
        finalEndSec: 0,
      });
      scriptSubTokens.push(...expandDisplayWordToSubTokens(raw, parentIdx));
    }
  }

  if (displayWords.length === 0) return [];

  // Build normalized sub-tokens for recognized audio words
  const recClean = sanitizedRecognizedWords
    .map((w) => ({
      text: w.text,
      startSec: Math.max(0, w.startSec),
      endSec: Math.max(w.startSec + 0.04, w.endSec),
    }))
    .sort((a, b) => a.startSec - b.startSec || a.endSec - b.endSec);

  const recSubTokens: Array<MatchSubToken & { startSec: number; endSec: number }> = [];
  for (let rIdx = 0; rIdx < recClean.length; rIdx++) {
    const rw = recClean[rIdx];
    const subs = expandDisplayWordToSubTokens(rw.text, rIdx);
    if (subs.length <= 1) {
      for (const s of subs) {
        recSubTokens.push({ ...s, startSec: rw.startSec, endSec: rw.endSec });
      }
    } else {
      const span = Math.max(0.05, rw.endSec - rw.startSec);
      const totalChars = subs.reduce((acc, s) => acc + Math.max(1, s.norm.length), 0);
      let cur = rw.startSec;
      for (let k = 0; k < subs.length; k++) {
        const part = (Math.max(1, subs[k].norm.length) / totalChars) * span;
        const end = k === subs.length - 1 ? rw.endSec : cur + part;
        recSubTokens.push({
          ...subs[k],
          startSec: Number(cur.toFixed(3)),
          endSec: Number(Math.max(cur + 0.03, end).toFixed(3)),
        });
        cur = end;
      }
    }
  }

  // Global sequence alignment (Needleman-Wunsch) between script sub-tokens and recognized audio sub-tokens
  const N = scriptSubTokens.length;
  const M = recSubTokens.length;

  if (N > 0 && M > 0) {
    const GAP_SCRIPT = -0.75;
    const GAP_REC = -0.65;
    const NEG_INF = -1e9;
    // Use banded alignment if matrices would exceed ~1.2M cells so alignment always completes in <15ms
    const useBand = N * M > 1_200_000;
    const bandHalf = useBand ? Math.max(180, Math.abs(N - M) + 140) : Math.max(N, M) + 2;

    const cols = M + 1;
    const dp = new Float32Array((N + 1) * cols);
    const trace = new Uint8Array((N + 1) * cols); // 1: diag, 2: up (skip script), 3: left (skip rec)
    dp.fill(NEG_INF);
    dp[0] = 0;

    for (let i = 1; i <= Math.min(N, bandHalf); i++) {
      dp[i * cols] = i * GAP_SCRIPT;
      trace[i * cols] = 2;
    }
    for (let j = 1; j <= Math.min(M, bandHalf); j++) {
      dp[j] = j * GAP_REC;
      trace[j] = 3;
    }

    for (let i = 1; i <= N; i++) {
      const sTok = scriptSubTokens[i - 1];
      const expectedJ = Math.round((i / N) * M);
      const jMin = Math.max(1, expectedJ - bandHalf);
      const jMax = Math.min(M, expectedJ + bandHalf);
      const rowOffset = i * cols;
      const prevRowOffset = (i - 1) * cols;

      for (let j = jMin; j <= jMax; j++) {
        const rTok = recSubTokens[j - 1];
        const diagScore =
          dp[prevRowOffset + (j - 1)] +
          scoreAlignmentTokenPair(sTok.norm, sTok.phon, rTok.norm, rTok.phon);
        const upScore = dp[prevRowOffset + j] + GAP_SCRIPT;
        const leftScore = dp[rowOffset + (j - 1)] + GAP_REC;

        if (diagScore >= upScore && diagScore >= leftScore) {
          dp[rowOffset + j] = diagScore;
          trace[rowOffset + j] = 1;
        } else if (upScore >= leftScore) {
          dp[rowOffset + j] = upScore;
          trace[rowOffset + j] = 2;
        } else {
          dp[rowOffset + j] = leftScore;
          trace[rowOffset + j] = 3;
        }
      }
    }

    // Backtrack matched pairs (filtering only genuine positive matches)
    let i = N;
    let j = M;
    const rawMatches: Array<{ scriptSubIdx: number; recSubIdx: number }> = [];
    while (i > 0 || j > 0) {
      const dir = trace[i * cols + j];
      if (dir === 1 && i > 0 && j > 0) {
        const sTok = scriptSubTokens[i - 1];
        const rTok = recSubTokens[j - 1];
        if (scoreAlignmentTokenPair(sTok.norm, sTok.phon, rTok.norm, rTok.phon) > 0) {
          rawMatches.push({ scriptSubIdx: i - 1, recSubIdx: j - 1 });
        }
        i--;
        j--;
      } else if (dir === 2 && i > 0) {
        i--;
      } else if (j > 0) {
        j--;
      } else {
        break;
      }
    }

    rawMatches.reverse();
    for (const m of rawMatches) {
      const sTok = scriptSubTokens[m.scriptSubIdx];
      const rTok = recSubTokens[m.recSubIdx];
      const dw = displayWords[sTok.parentIdx];
      if (dw.matchedStartSec === null || rTok.startSec < dw.matchedStartSec) {
        dw.matchedStartSec = rTok.startSec;
      }
      if (dw.matchedEndSec === null || rTok.endSec > dw.matchedEndSec) {
        dw.matchedEndSec = rTok.endSec;
      }
    }
  }

  // Enforce monotonic anchors in case sub-token merging created an inversion
  let anchorIndices: number[] = [];
  for (let k = 0; k < displayWords.length; k++) {
    if (displayWords[k].matchedStartSec !== null && displayWords[k].matchedEndSec !== null) {
      if (anchorIndices.length > 0) {
        const prevIdx = anchorIndices[anchorIndices.length - 1];
        const prevWord = displayWords[prevIdx];
        const curWord = displayWords[k];
        if ((curWord.matchedStartSec as number) < (prevWord.matchedStartSec as number)) {
          curWord.matchedStartSec = null;
          curWord.matchedEndSec = null;
          continue;
        }
      }
      anchorIndices.push(k);
    }
  }

  // If almost nothing matched (e.g., wrong language selected or completely different text),
  // fall back cleanly to VAD + speech span alignment while preserving every pasted chunk
  if (anchorIndices.length === 0) {
    const recSpanSegments: SpeechSegmentRange[] =
      speechSegments.length > 0
        ? speechSegments
        : [
            {
              startSec: recClean[0].startSec,
              endSec: Math.max(recClean[0].startSec + 0.5, recClean[recClean.length - 1].endSec),
            },
          ];
    return alignScriptToSpeechSegments(sanitizedScript, recSpanSegments, safeTotal, maxChars, {
      energyValleysSec: options?.energyValleysSec,
    });
  }

  // Estimate average sec per weight unit from matched anchors
  const firstAnchorIdx = anchorIndices[0];
  const lastAnchorIdx = anchorIndices[anchorIndices.length - 1];
  const firstAnchorStart = displayWords[firstAnchorIdx].matchedStartSec as number;
  const lastAnchorEnd = displayWords[lastAnchorIdx].matchedEndSec as number;
  let anchoredWeight = 0;
  for (let k = firstAnchorIdx; k <= lastAnchorIdx; k++) {
    anchoredWeight += displayWords[k].weight;
  }
  const avgSecPerWeight = Math.max(
    0.04,
    Math.min(
      0.24,
      (lastAnchorEnd - firstAnchorStart) / Math.max(1, anchoredWeight)
    )
  );

  // Fill anchored word timings directly
  for (const idx of anchorIndices) {
    const dw = displayWords[idx];
    dw.finalStartSec = dw.matchedStartSec as number;
    dw.finalEndSec = Math.max(dw.finalStartSec + 0.06, dw.matchedEndSec as number);
  }

  // Leading unmatched words before first anchor
  if (firstAnchorIdx > 0) {
    const earliestFloor = Math.max(
      0,
      Math.min(
        firstAnchorStart,
        speechSegments[0]?.startSec ?? recClean[0]?.startSec ?? 0
      )
    );
    const leadingWords = displayWords.slice(0, firstAnchorIdx);
    const leadingWeight = leadingWords.reduce((a, w) => a + w.weight, 0);
    const desiredDur = leadingWeight * avgSecPerWeight;
    const availSpan = Math.max(0.08 * leadingWords.length, firstAnchorStart - earliestFloor);
    const useSpan = Math.min(availSpan, Math.max(0.08 * leadingWords.length, desiredDur));
    let cur = Math.max(0, firstAnchorStart - useSpan);
    for (let k = 0; k < leadingWords.length; k++) {
      const dur = (leadingWords[k].weight / Math.max(0.1, leadingWeight)) * useSpan;
      leadingWords[k].finalStartSec = Number(cur.toFixed(3));
      leadingWords[k].finalEndSec = Number(
        (k === leadingWords.length - 1 ? firstAnchorStart : cur + dur).toFixed(3)
      );
      cur += dur;
    }
  }

  // Gaps between consecutive anchors
  for (let a = 0; a < anchorIndices.length - 1; a++) {
    const leftIdx = anchorIndices[a];
    const rightIdx = anchorIndices[a + 1];
    if (rightIdx - leftIdx <= 1) {
      if (displayWords[leftIdx].finalEndSec > displayWords[rightIdx].finalStartSec) {
        displayWords[leftIdx].finalEndSec = displayWords[rightIdx].finalStartSec;
      }
      continue;
    }
    const gapStart = displayWords[leftIdx].finalEndSec;
    const gapEnd = Math.max(
      gapStart + 0.04 * (rightIdx - leftIdx - 1),
      displayWords[rightIdx].finalStartSec
    );
    const span = gapEnd - gapStart;
    const gapWords = displayWords.slice(leftIdx + 1, rightIdx);
    const leftChunk = displayWords[leftIdx].chunkIndex;
    const rightChunk = displayWords[rightIdx].chunkIndex;

    const effectiveWeights = gapWords.map((w) => {
      const hasAlnum = /[\p{L}\p{N}]/u.test(w.rawText);
      return hasAlnum ? w.weight : 0.08;
    });
    const gapWeight = effectiveWeights.reduce((sum, w) => sum + w, 0);
    const expectedNaturalDur = gapWords.reduce((sum, w) => {
      const hasAlnum = /[\p{L}\p{N}]/u.test(w.rawText);
      return sum + (hasAlnum ? w.weight * avgSecPerWeight : 0.04);
    }, 0);

    // If there is a real pause between two different cues (e.g. silent gap between sentences),
    // anchor left-chunk trailing words near gapStart and right-chunk leading words near gapEnd
    // instead of stretching trailing punctuation/words across the entire silence.
    if (leftChunk !== rightChunk && span > expectedNaturalDur * 1.45 + 0.25) {
      const leftTail = gapWords.filter((w) => w.chunkIndex === leftChunk);
      const rightHead = gapWords.filter((w) => w.chunkIndex === rightChunk);
      const middle = gapWords.filter(
        (w) => w.chunkIndex !== leftChunk && w.chunkIndex !== rightChunk
      );

      let leftCur = gapStart;
      for (const w of leftTail) {
        const hasAlnum = /[\p{L}\p{N}]/u.test(w.rawText);
        const dur = hasAlnum
          ? Math.min(span * 0.45, Math.max(0.08, w.weight * avgSecPerWeight))
          : 0.03;
        w.finalStartSec = Number(leftCur.toFixed(3));
        w.finalEndSec = Number(Math.min(gapEnd, leftCur + dur).toFixed(3));
        leftCur = w.finalEndSec;
      }

      const rightDurs = rightHead.map((w) => {
        const hasAlnum = /[\p{L}\p{N}]/u.test(w.rawText);
        return hasAlnum
          ? Math.min(span * 0.45, Math.max(0.08, w.weight * avgSecPerWeight))
          : 0.03;
      });
      const totalRightDur = rightDurs.reduce((acc, d) => acc + d, 0);
      const maxRightSpan = Math.max(0.04 * rightHead.length, gapEnd - leftCur);
      const rightScale = totalRightDur > maxRightSpan ? maxRightSpan / totalRightDur : 1;
      let rightCur = Math.max(leftCur, gapEnd - totalRightDur * rightScale);
      for (let k = 0; k < rightHead.length; k++) {
        const w = rightHead[k];
        const dur = rightDurs[k] * rightScale;
        w.finalStartSec = Number(rightCur.toFixed(3));
        w.finalEndSec = Number(
          (k === rightHead.length - 1 ? gapEnd : rightCur + dur).toFixed(3)
        );
        rightCur += dur;
      }

      if (middle.length > 0) {
        const midStart = leftCur;
        const midEnd = Math.max(midStart + 0.06 * middle.length, rightCur - totalRightDur * rightScale);
        const midSpan = Math.max(0.06 * middle.length, midEnd - midStart);
        const midW = middle.reduce(
          (acc, w) => acc + (/[\p{L}\p{N}]/u.test(w.rawText) ? w.weight : 0.08),
          0
        );
        let midCur = midStart;
        for (let k = 0; k < middle.length; k++) {
          const w = middle[k];
          const ww = /[\p{L}\p{N}]/u.test(w.rawText) ? w.weight : 0.08;
          const dur = (ww / Math.max(0.08, midW)) * midSpan;
          w.finalStartSec = Number(midCur.toFixed(3));
          w.finalEndSec = Number(
            (k === middle.length - 1 ? midEnd : midCur + dur).toFixed(3)
          );
          midCur += dur;
        }
      }
      continue;
    }

    let cur = gapStart;
    for (let k = 0; k < gapWords.length; k++) {
      const dur = (effectiveWeights[k] / Math.max(0.08, gapWeight)) * span;
      gapWords[k].finalStartSec = Number(cur.toFixed(3));
      gapWords[k].finalEndSec = Number(
        (k === gapWords.length - 1 ? gapEnd : cur + dur).toFixed(3)
      );
      cur += dur;
    }
  }

  // Trailing unmatched words after last anchor
  if (lastAnchorIdx < displayWords.length - 1) {
    const trailingCeiling = Math.max(
      lastAnchorEnd + 0.1,
      safeTotal,
      lastSpeechEnd,
      lastRecEnd
    );
    const trailingWords = displayWords.slice(lastAnchorIdx + 1);
    const trailingWeight = trailingWords.reduce((a, w) => a + w.weight, 0);
    const desiredDur = trailingWeight * avgSecPerWeight;
    const availSpan = Math.max(0.08 * trailingWords.length, trailingCeiling - lastAnchorEnd);
    const useSpan = Math.min(availSpan, Math.max(0.08 * trailingWords.length, desiredDur));
    let cur = lastAnchorEnd;
    for (let k = 0; k < trailingWords.length; k++) {
      const dur = (trailingWords[k].weight / Math.max(0.1, trailingWeight)) * useSpan;
      trailingWords[k].finalStartSec = Number(cur.toFixed(3));
      trailingWords[k].finalEndSec = Number(
        (k === trailingWords.length - 1 ? lastAnchorEnd + useSpan : cur + dur).toFixed(3)
      );
      cur += dur;
    }
  }

  // Assemble SubtitleCue[] per chunk with word-level timestamps
  const cues: SubtitleCue[] = [];
  for (let cIdx = 0; cIdx < chunks.length; cIdx++) {
    const chunkWords = displayWords.filter((w) => w.chunkIndex === cIdx);
    if (chunkWords.length === 0) continue;

    const startSec = Number(Math.max(0, chunkWords[0].finalStartSec).toFixed(3));
    const endSec = Number(
      Math.max(startSec + 0.22, chunkWords[chunkWords.length - 1].finalEndSec).toFixed(3)
    );

    const words: SubtitleWordToken[] = chunkWords.map((w, idx) => {
      const ws = Number(Math.max(startSec, Math.min(endSec - 0.03, w.finalStartSec)).toFixed(3));
      const we = Number(
        Math.max(
          ws + 0.03,
          Math.min(endSec, idx === chunkWords.length - 1 ? endSec : w.finalEndSec)
        ).toFixed(3)
      );
      return {
        text: w.rawText,
        startSec: ws,
        endSec: we,
      };
    });

    cues.push({
      id: createSubtitleCueId(),
      startSec,
      endSec,
      text: chunks[cIdx],
      words,
    });
  }

  // Prevent sequential overlap
  for (let i = 1; i < cues.length; i++) {
    if (cues[i].startSec < cues[i - 1].endSec) {
      cues[i - 1].endSec = Number(
        Math.max(cues[i - 1].startSec + 0.14, cues[i].startSec).toFixed(3)
      );
      if (cues[i - 1].endSec > cues[i].startSec) {
        cues[i].startSec = cues[i - 1].endSec;
      }
    }
  }

  const normalized = sortAndNormalizeSubtitleCues(cues);
  if (speechSegments.length > 0 && (options?.vadSnapMaxSec ?? 0.25) > 0) {
    return refineSubtitleCuesWithVad(
      normalized,
      speechSegments,
      options?.vadSnapMaxSec ?? 0.25
    );
  }
  return normalized;
}

// =========================================================================
// CANVAS SUBTITLE OVERLAY RENDERER (SYNCED TO MP4 EXPORT / CANVAS)
// =========================================================================

export interface MeasuredWrappedWordLine {
  words: Array<SubtitleWordState & { width: number }>;
  totalWidth: number;
}

export function splitWordStatesIntoBalancedCharLines(
  wordStates: SubtitleWordState[],
  maxCharsPerLine: number,
  uppercase: boolean = false
): SubtitleWordState[][] {
  if (wordStates.length === 0) return [];
  const safeMax = Math.max(14, Math.round(maxCharsPerLine));
  const texts = wordStates.map((w) => (uppercase ? w.text.toUpperCase() : w.text));
  const n = texts.length;
  const totalLen = texts.reduce((acc, t, idx) => acc + t.length + (idx > 0 ? 1 : 0), 0);
  if (totalLen <= safeMax || n <= 1) {
    return [wordStates];
  }

  let greedyLines = 1;
  let curLen = 0;
  for (const t of texts) {
    const add = curLen > 0 ? 1 + t.length : t.length;
    if (curLen > 0 && curLen + add > safeMax) {
      greedyLines++;
      curLen = t.length;
    } else {
      curLen += add;
    }
  }

  const targetWidth = Math.min(safeMax, Math.max(12, totalLen / greedyLines));
  const prefix = new Array<number>(n + 1).fill(0);
  for (let i = 0; i < n; i++) prefix[i + 1] = prefix[i] + texts[i].length;
  const lineLen = (i: number, j: number) => prefix[j] - prefix[i] + (j - i - 1);

  const INF = 1e12;
  const dp = new Array<number>(n + 1).fill(INF);
  const nextIdx = new Array<number>(n + 1).fill(n);
  dp[n] = 0;

  for (let i = n - 1; i >= 0; i--) {
    for (let j = i + 1; j <= n; j++) {
      const len = lineLen(i, j);
      if (len > safeMax && j > i + 1) break;
      const diff = targetWidth - len;
      const orphanPenalty = j - i === 1 && len < safeMax * 0.78 ? Math.max(600, targetWidth * targetWidth * 1.4) : 0;
      const lingCost =
        j < n ? getLinguisticBreakCost(texts[j - 1], texts[j], Math.max(144, targetWidth * targetWidth)) : 0;
      const cost = diff * diff + orphanPenalty + lingCost + dp[j];
      if (cost < dp[i]) {
        dp[i] = cost;
        nextIdx[i] = j;
      }
    }
  }

  const lines: SubtitleWordState[][] = [];
  let cursor = 0;
  while (cursor < n) {
    const end = Math.max(cursor + 1, nextIdx[cursor]);
    lines.push(wordStates.slice(cursor, end));
    cursor = end;
  }
  return lines;
}

export function wrapWordStatesToMeasuredLines(
  wordStates: SubtitleWordState[],
  measureWordWidth: (displayText: string) => number,
  spaceWidth: number,
  maxWidth: number,
  uppercase: boolean = false
): MeasuredWrappedWordLine[] {
  const n = wordStates.length;
  if (n === 0) return [];
  const safeMaxWidth = Math.max(40, maxWidth);
  const measured = wordStates.map((w) => {
    const displayText = uppercase ? w.text.toUpperCase() : w.text;
    return {
      ...w,
      text: displayText,
      width: Math.max(0, measureWordWidth(displayText)),
    };
  });

  const prefixW = new Array<number>(n + 1).fill(0);
  for (let i = 0; i < n; i++) {
    prefixW[i + 1] = prefixW[i] + measured[i].width;
  }
  const lineWidth = (i: number, j: number) =>
    prefixW[j] - prefixW[i] + Math.max(0, j - i - 1) * spaceWidth;

  const fullWidth = lineWidth(0, n);
  if (fullWidth <= safeMaxWidth || n === 1) {
    return [{ words: measured, totalWidth: fullWidth }];
  }

  let greedyLines = 1;
  let curW = 0;
  for (let i = 0; i < n; i++) {
    const w = measured[i].width;
    const needed = curW > 0 ? spaceWidth + w : w;
    if (curW > 0 && curW + needed > safeMaxWidth) {
      greedyLines++;
      curW = w;
    } else {
      curW += needed;
    }
  }

  const targetW = Math.min(safeMaxWidth, fullWidth / greedyLines);
  const INF = 1e15;
  const dp = new Array<number>(n + 1).fill(INF);
  const nextIdx = new Array<number>(n + 1).fill(n);
  dp[n] = 0;

  for (let i = n - 1; i >= 0; i--) {
    for (let j = i + 1; j <= n; j++) {
      const w = lineWidth(i, j);
      if (w > safeMaxWidth && j > i + 1) break;
      const diff = targetW - w;
      const orphanPenalty =
        j - i === 1 && w < safeMaxWidth * 0.85 ? targetW * targetW * 4.5 : 0;
      const lingCost =
        j < n
          ? getLinguisticBreakCost(measured[j - 1].text, measured[j].text, targetW * targetW)
          : 0;
      const cost = diff * diff + orphanPenalty + lingCost + dp[j];
      if (cost < dp[i]) {
        dp[i] = cost;
        nextIdx[i] = j;
      }
    }
  }

  const lines: MeasuredWrappedWordLine[] = [];
  let cursor = 0;
  while (cursor < n) {
    const end = Math.max(cursor + 1, nextIdx[cursor]);
    lines.push({
      words: measured.slice(cursor, end),
      totalWidth: lineWidth(cursor, end),
    });
    cursor = end;
  }
  return lines;
}

function wrapWordStatesToCanvasLines(
  ctx: CanvasRenderingContext2D,
  wordStates: SubtitleWordState[],
  maxWidth: number,
  uppercase: boolean
): MeasuredWrappedWordLine[] {
  const spaceW = ctx.measureText(' ').width;
  return wrapWordStatesToMeasuredLines(
    wordStates,
    (txt) => ctx.measureText(txt).width,
    spaceW,
    maxWidth,
    uppercase
  );
}

export function renderSubtitleOverlayOnCanvas(
  ctx: CanvasRenderingContext2D,
  cues: SubtitleCue[],
  currentTimeSec: number,
  rawStyle: SubtitleStyleConfig,
  width: number,
  height: number
): void {
  const style = normalizeSubtitleStyle(rawStyle);
  if (!style.enabled || !style.burnIntoExport || !Array.isArray(cues) || cues.length === 0) return;
  const normalizedCues = sortAndNormalizeSubtitleCues(cues);
  const active = findActiveSubtitleCues(normalizedCues, currentTimeSec);
  if (active.length === 0) return;

  const primaryCue = active[0];
  const combinedWordStates: SubtitleWordState[] =
    active.length === 1
      ? getSubtitleCueWordStates(primaryCue, currentTimeSec)
      : active.flatMap((c) => getSubtitleCueWordStates(c, currentTimeSec));

  if (combinedWordStates.length === 0) return;

  const tpl = style.template;
  const resScale = Math.max(0.5, Math.min(width, height) / 720);
  const aspect = height > 0 ? width / height : 1;
  const isLandscape = aspect > 1.08;
  const isPortrait = aspect < 0.92;
  const sizeMult = (style.fontSizePct / 100) * 1.02;
  const fontScale = style.fontSizePct / 100;
  const fontPx = Math.max(10, Math.round((isPortrait ? 25 : 27) * resScale * sizeMult));
  const lineH = Math.round(fontPx * 1.36);
  const maxBoxW = Math.round(width * (isLandscape ? 0.92 : 0.9));
  const fontFamilyStr = resolveSubtitleFontCssFamily(style.fontFamily, style.customFontName);
  const fontWeight = String(resolveSubtitleFontWeight(style));

  ctx.save();
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  if ('filter' in ctx) ctx.filter = 'none';
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  if (typeof ctx.setLineDash === 'function') ctx.setLineDash([]);
  (ctx as unknown as { direction?: string }).direction = 'ltr';
  ctx.font = `${fontWeight} ${fontPx}px ${fontFamilyStr}`;
  ctx.textBaseline = 'middle';

  const padX = Math.max(10, Math.round((tpl.leftStripeColor ? 22 : 18) * resScale * Math.max(0.75, Math.min(1.45, fontScale))));
  const padY = Math.max(6, Math.round(11 * resScale * Math.max(0.75, Math.min(1.45, fontScale))));

  const lines = wrapWordStatesToCanvasLines(
    ctx,
    combinedWordStates,
    maxBoxW - padX * 2,
    style.uppercase
  );
  if (lines.length === 0) {
    ctx.restore();
    return;
  }

  let widestLine = 0;
  for (const l of lines) {
    widestLine = Math.max(widestLine, l.totalWidth);
  }

  const boxW = Math.min(maxBoxW, Math.round(widestLine + padX * 2));
  const boxH = lines.length * lineH + padY * 2;
  const subOffsetXPx = Math.round(((style.offsetX || 0) / 100) * width);
  const boxX = Math.round((width - boxW) / 2) + subOffsetXPx;

  const offsetMargin = Math.round((style.verticalOffsetPct / 100) * height);
  const minEdgeMargin = Math.round((isPortrait ? 56 : 36) * resScale);
  const bottomAnchor = Math.max(minEdgeMargin, offsetMargin);
  const topAnchor = Math.max(minEdgeMargin, offsetMargin);
  const baseBoxY =
    style.position === 'top'
      ? topAnchor
      : Math.max(topAnchor, height - bottomAnchor - boxH);

  // Subtle cue entry animation (fade / slide_up / pop)
  const cueElapsed = Math.max(0, currentTimeSec - primaryCue.startSec);
  const entryProgress = Math.min(1, cueElapsed / 0.14);
  const slideOffsetY =
    style.animationStyle === 'slide_up' ? Math.round((1 - entryProgress) * 10 * resScale) : 0;
  const cueAlpha =
    style.animationStyle === 'fade' || style.animationStyle === 'slide_up'
      ? 0.35 + 0.65 * entryProgress
      : 1;
  const boxY = baseBoxY + slideOffsetY;

  ctx.globalAlpha = cueAlpha;

  const isOutlineOnly = style.contrast === 'outline' || tpl.bgColor === 'transparent';
  if (!isOutlineOnly) {
    const radius = Math.round(tpl.pillRadiusPx * resScale);
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(boxX, boxY, boxW, boxH, radius);
    } else {
      ctx.rect(boxX, boxY, boxW, boxH);
    }

    if (tpl.id === 'soft_gradient_bar') {
      const grad = ctx.createLinearGradient(boxX, boxY, boxX + boxW, boxY + boxH);
      grad.addColorStop(0, 'rgba(30, 58, 138, 0.88)');
      grad.addColorStop(1, 'rgba(37, 99, 235, 0.78)');
      ctx.fillStyle = grad;
    } else if (style.bgColor && style.bgColor !== 'transparent') {
      ctx.fillStyle = style.bgColor;
    } else {
      ctx.fillStyle =
        style.contrast === 'high'
          ? 'rgba(10, 14, 18, 0.86)'
          : 'rgba(17, 24, 39, 0.58)';
    }
    ctx.fill();

    if (tpl.bgBorderColor || style.contrast === 'soft') {
      ctx.strokeStyle = tpl.bgBorderColor || 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = Math.max(1, Math.round(1.3 * resScale));
      ctx.stroke();
    }

    if (tpl.leftStripeColor) {
      ctx.save();
      ctx.clip();
      ctx.fillStyle = tpl.leftStripeColor;
      ctx.fillRect(boxX, boxY, Math.round(5 * resScale), boxH);
      ctx.restore();
    }
  }

  const spaceW = ctx.measureText(' ').width;
  const isKaraokeMode =
    style.animationStyle === 'karaoke_highlight' ||
    style.animationStyle === 'karaoke_fill' ||
    style.animationStyle === 'pop';

  ctx.textAlign = 'left';
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const ly = boxY + padY + i * lineH + lineH / 2;
    let cursorX = Math.round((width - line.totalWidth) / 2) + subOffsetXPx;

    for (let wIdx = 0; wIdx < line.words.length; wIdx++) {
      const w = line.words[wIdx];
      const highlightWord = isKaraokeMode && w.isActive;
      const pastWord = style.animationStyle === 'karaoke_fill' && w.isPast;

      // Active word background pill for karaoke_highlight
      if (highlightWord && style.animationStyle === 'karaoke_highlight') {
        const pillPadX = Math.max(3, Math.round(fontPx * 0.2));
        const pillPadY = Math.max(2, Math.round(fontPx * 0.11));
        ctx.save();
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(
            cursorX - pillPadX,
            ly - fontPx * 0.54 - pillPadY,
            w.width + pillPadX * 2,
            fontPx * 1.08 + pillPadY * 2,
            Math.max(4, Math.round(fontPx * 0.28))
          );
        } else {
          ctx.rect(
            cursorX - pillPadX,
            ly - fontPx * 0.54 - pillPadY,
            w.width + pillPadX * 2,
            fontPx * 1.08 + pillPadY * 2
          );
        }
        ctx.fillStyle = style.accentColor;
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      if (highlightWord && style.animationStyle === 'pop') {
        const cx = cursorX + w.width / 2;
        ctx.translate(cx, ly);
        ctx.scale(1.11, 1.11);
        ctx.translate(-cx, -ly);
      }

      if (isOutlineOnly) {
        ctx.lineJoin = 'round';
        ctx.miterLimit = 2;
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.94)';
        ctx.lineWidth = Math.max(2.5, Math.round(fontPx * 0.21));
        ctx.shadowColor = tpl.shadowGlow ? style.accentColor : 'rgba(0, 0, 0, 0.85)';
        ctx.shadowBlur = Math.round((tpl.shadowGlow ? 12 : 8) * resScale);
        ctx.strokeText(w.text, cursorX, ly);
      } else if (tpl.shadowGlow) {
        ctx.shadowColor = style.accentColor;
        ctx.shadowBlur = Math.round((highlightWord ? 10 : 4) * resScale);
      } else {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
        ctx.shadowBlur = Math.round(3 * resScale);
      }

      const effectiveTextColor =
        isOutlineOnly &&
        (style.textColor === '#0F172A' || style.textColor === '#111827')
          ? '#FFFFFF'
          : style.textColor;

      if (highlightWord && style.animationStyle === 'karaoke_highlight') {
        ctx.fillStyle = '#FFFFFF';
      } else if (highlightWord) {
        ctx.fillStyle = style.accentColor;
      } else if (pastWord) {
        ctx.fillStyle = effectiveTextColor;
      } else {
        ctx.fillStyle = effectiveTextColor;
        if (style.animationStyle === 'karaoke_fill') {
          ctx.globalAlpha = cueAlpha * 0.78;
        }
      }

      ctx.fillText(w.text, cursorX, ly);
      ctx.restore();

      cursorX += w.width + spaceW;
    }
  }

  ctx.restore();
}

// =========================================================================
// WEB SPEECH API SUPPORT DETECTION
// =========================================================================

export interface BrowserSpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

export interface BrowserSpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  [index: number]: BrowserSpeechRecognitionAlternative;
}

export interface BrowserSpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: BrowserSpeechRecognitionResult;
  };
}

export interface BrowserSpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

export interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives?: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

export type BrowserSpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

export function getSpeechRecognitionConstructor(): BrowserSpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: BrowserSpeechRecognitionConstructor;
    webkitSpeechRecognition?: BrowserSpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

// =========================================================================
// DIRECT AUDIO 16kHz EXTRACTION & WHISPER WORD-TIMESTAMP SUBTITLE GROUPING
// =========================================================================

export const WHISPER_TARGET_SAMPLE_RATE = 16000;

export interface TimelineAudioSlice {
  samples16k: Float32Array;
  timelineStartSec: number;
  paceMultiplier: number;
  maxDurationSec: number;
}

export interface WhisperWindowChunk {
  offsetTimelineSec: number;
  paceMultiplier: number;
  maxTimelineEndSec: number;
  samples16k: Float32Array;
}

export interface WhisperWordChunkInput {
  text: string;
  timestamp: [number | null, number | null] | number[];
}

export function resampleChannelArraysToMono16k(
  channelArrays: Float32Array[],
  sourceSampleRate: number,
  trimStartSec: number = 0,
  maxRawDurationSec?: number
): Float32Array {
  if (!channelArrays || channelArrays.length === 0 || !Number.isFinite(sourceSampleRate) || sourceSampleRate <= 0) {
    return new Float32Array(0);
  }
  const sourceLength = channelArrays[0]?.length || 0;
  if (sourceLength === 0) return new Float32Array(0);

  const startSample = Math.max(0, Math.min(sourceLength, Math.floor(Math.max(0, trimStartSec) * sourceSampleRate)));
  const maxSamples =
    typeof maxRawDurationSec === 'number' && maxRawDurationSec > 0
      ? Math.floor(maxRawDurationSec * sourceSampleRate)
      : sourceLength - startSample;
  const rawLen = Math.max(0, Math.min(sourceLength - startSample, maxSamples));
  if (rawLen === 0) return new Float32Array(0);

  const numChannels = channelArrays.length;
  const mono = new Float32Array(rawLen);
  for (let c = 0; c < numChannels; c++) {
    const ch = channelArrays[c];
    const chLen = ch.length;
    for (let i = 0; i < rawLen; i++) {
      const srcIdx = startSample + i;
      if (srcIdx < chLen) {
        mono[i] += ch[srcIdx] / numChannels;
      }
    }
  }

  if (Math.round(sourceSampleRate) === WHISPER_TARGET_SAMPLE_RATE) {
    return mono;
  }

  const ratio = sourceSampleRate / WHISPER_TARGET_SAMPLE_RATE;
  const outLen = Math.max(1, Math.round(rawLen / ratio));
  const out = new Float32Array(outLen);

  for (let i = 0; i < outLen; i++) {
    const srcPos = i * ratio;
    const idx0 = Math.floor(srcPos);
    const idx1 = Math.min(rawLen - 1, idx0 + 1);
    const frac = srcPos - idx0;
    out[i] = mono[idx0] * (1 - frac) + mono[idx1] * frac;
  }
  return out;
}

export function extract16kSliceFromAudioBuffer(
  buffer: AudioBuffer,
  trimStartSec: number = 0,
  timelineStartSec: number = 0,
  maxPlaybackDurationSec?: number,
  paceMultiplier: number = 1
): TimelineAudioSlice | null {
  if (!buffer || buffer.length === 0 || buffer.sampleRate <= 0) return null;
  const safePace = Math.max(0.25, paceMultiplier || 1);
  const channels: Float32Array[] = [];
  for (let c = 0; c < Math.max(1, buffer.numberOfChannels); c++) {
    channels.push(buffer.getChannelData(c));
  }
  const rawMaxDur =
    typeof maxPlaybackDurationSec === 'number' && maxPlaybackDurationSec > 0
      ? maxPlaybackDurationSec * safePace
      : undefined;
  const samples16k = resampleChannelArraysToMono16k(
    channels,
    buffer.sampleRate,
    trimStartSec,
    rawMaxDur
  );
  if (samples16k.length === 0) return null;
  const playbackDur = samples16k.length / WHISPER_TARGET_SAMPLE_RATE / safePace;
  return {
    samples16k,
    timelineStartSec: Math.max(0, timelineStartSec),
    paceMultiplier: safePace,
    maxDurationSec:
      typeof maxPlaybackDurationSec === 'number' && maxPlaybackDurationSec > 0
        ? Math.min(maxPlaybackDurationSec, playbackDur)
        : playbackDur,
  };
}

export function extract16kSlicesFromDecodedSequence(
  items: Array<{
    buffer: AudioBuffer | null;
    trimStartSec?: number;
    effectiveDurationSec?: number;
  }>,
  timeline: ContinuousTimeline,
  paceMultiplier: number = 1
): TimelineAudioSlice[] {
  const slices: TimelineAudioSlice[] = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!item?.buffer) continue;
    const segMeta = timeline.segments[i];
    const timelineStartSec = segMeta ? segMeta.startSec : 0;
    const playbackCap = segMeta ? segMeta.durationSec : undefined;
    const slice = extract16kSliceFromAudioBuffer(
      item.buffer,
      item.trimStartSec || 0,
      timelineStartSec,
      playbackCap,
      paceMultiplier
    );
    if (slice) {
      slices.push(slice);
    }
  }
  return slices;
}

function findQuietestSplitSample(
  samples: Float32Array,
  sr: number,
  minSec: number,
  maxSec: number
): number {
  const startIdx = Math.max(0, Math.floor(minSec * sr));
  const endIdx = Math.min(samples.length, Math.floor(maxSec * sr));
  const frameLen = Math.max(160, Math.round(sr * 0.02));
  let bestSample = endIdx;
  let bestEnergy = Infinity;
  for (let pos = startIdx; pos + frameLen <= endIdx; pos += frameLen) {
    let sum = 0;
    for (let j = pos; j < pos + frameLen; j++) {
      const v = samples[j];
      sum += v * v;
    }
    if (sum < bestEnergy) {
      bestEnergy = sum;
      bestSample = pos + Math.floor(frameLen / 2);
    }
  }
  return bestSample;
}

export function buildSpeechRecognitionWindows(
  slices: TimelineAudioSlice[],
  maxWindowSec: number = 27,
  padSec: number = 0.25
): WhisperWindowChunk[] {
  const sr = WHISPER_TARGET_SAMPLE_RATE;
  const maxWin = Math.max(8, Math.min(29, maxWindowSec));
  const windows: WhisperWindowChunk[] = [];

  for (const slice of slices) {
    const { samples16k, timelineStartSec, paceMultiplier, maxDurationSec } = slice;
    if (!samples16k || samples16k.length < sr * 0.12) continue;

    let maxAbs = 0;
    for (let i = 0; i < samples16k.length; i++) {
      const a = Math.abs(samples16k[i]);
      if (a > maxAbs) maxAbs = a;
    }
    if (maxAbs < 0.0012) continue;

    const rawDurSec = samples16k.length / sr;
    const rawSpeech = detectSpeechSegmentsFromPcm(samples16k, sr, {
      threshold: 0.014,
      minSpeechSec: 0.14,
      minSilenceSec: 0.35,
      mergeGapSec: 0.95,
    });

    const paddedRanges: SpeechSegmentRange[] = [];
    const baseRanges =
      rawSpeech.length > 0 ? rawSpeech : [{ startSec: 0, endSec: rawDurSec }];

    for (const seg of baseRanges) {
      const s = Math.max(0, seg.startSec - padSec);
      const e = Math.min(rawDurSec, seg.endSec + padSec);
      if (e - s < 0.15) continue;
      const last = paddedRanges[paddedRanges.length - 1];
      if (last && s <= last.endSec + 0.35) {
        last.endSec = Math.max(last.endSec, e);
      } else {
        paddedRanges.push({ startSec: s, endSec: e });
      }
    }

    const safePace = Math.max(0.25, paceMultiplier || 1);
    const sliceTimelineEnd = timelineStartSec + Math.max(0.1, maxDurationSec || rawDurSec / safePace);

    for (const range of paddedRanges) {
      let cursorSample = Math.max(0, Math.floor(range.startSec * sr));
      const rangeEndSample = Math.min(samples16k.length, Math.ceil(range.endSec * sr));

      while (cursorSample + Math.floor(sr * 0.12) < rangeEndSample) {
        const remainingSec = (rangeEndSample - cursorSample) / sr;
        let splitSample = rangeEndSample;
        if (remainingSec > maxWin) {
          splitSample = findQuietestSplitSample(
            samples16k,
            sr,
            cursorSample / sr + maxWin * 0.72,
            cursorSample / sr + maxWin
          );
          if (splitSample <= cursorSample + sr * 2) {
            splitSample = Math.min(rangeEndSample, cursorSample + Math.floor(maxWin * sr));
          }
        }

        const subSamples = samples16k.slice(cursorSample, splitSample);
        const rawOffsetSec = cursorSample / sr;
        windows.push({
          offsetTimelineSec: Number((timelineStartSec + rawOffsetSec / safePace).toFixed(3)),
          paceMultiplier: safePace,
          maxTimelineEndSec: sliceTimelineEnd,
          samples16k: subSamples,
        });
        cursorSample = splitSample;
      }
    }
  }

  return windows;
}

const WHISPER_HALLUCINATION_PATTERNS: RegExp[] = [
  /^[\s.,!?;:…'"()\[\]{}\-–—_*♪♫~]+$/i,
  /^\[?(?:musique|music|silence|applause|applaudissements|bruit|rires|laughter)\]?$/i,
  /^sous[-\s]?titres\s+r[ée]alis[ée]s/i,
  /^merci\s+d['’]avoir\s+regard[ée]/i,
  /^amara\.org/i,
  /^thank\s+you\s+for\s+watching/i,
  /^thanks\s+for\s+watching/i,
  /^please\s+subscribe/i,
];

export function isLikelyWhisperSilenceHallucination(text: string): boolean {
  const clean = (text || '').trim();
  if (!clean) return true;
  if (!/[\p{L}\p{N}]/u.test(clean)) return true;
  return WHISPER_HALLUCINATION_PATTERNS.some((re) => re.test(clean));
}

function joinSubtitleWordTokens(words: SubtitleWordToken[]): string {
  return words
    .map((w) => w.text)
    .join(' ')
    .replace(/\s+([.,!?;:…])/g, '$1')
    .replace(/(['’])\s+/g, '$1')
    .trim();
}

export function mergeOrphanSubtitleCues(
  inputCues: SubtitleCue[],
  options?: {
    maxCharsPerCue?: number;
    maxWordsPerCue?: number;
    maxCueDurationSec?: number;
  }
): SubtitleCue[] {
  const cues = sortAndNormalizeSubtitleCues(inputCues).map((c) => ({
    ...c,
    words: getSubtitleWordTokens(c),
  }));
  if (cues.length <= 1) return cues;

  const maxChars = options?.maxCharsPerCue ?? 90;
  const maxWords = options?.maxWordsPerCue ?? 14;
  const maxDur = options?.maxCueDurationSec ?? 6.2;

  let guard = 0;
  const maxPasses = cues.length * 4 + 8;
  while (cues.length > 1 && guard < maxPasses) {
    guard++;
    const idx = cues.findIndex((c) => (c.words?.length ?? countChunkWords(c.text)) < 2);
    if (idx === -1) break;

    const cur = cues[idx];
    const curWords = cur.words || [];
    if (curWords.length === 0) {
      cues.splice(idx, 1);
      continue;
    }

    const hasPrev = idx > 0;
    const hasNext = idx < cues.length - 1;
    const prev = hasPrev ? cues[idx - 1] : null;
    const next = hasNext ? cues[idx + 1] : null;
    const prevWords = prev?.words || [];
    const nextWords = next?.words || [];

    const gapToPrev = prev ? Math.max(0, cur.startSec - prev.endSec) : Infinity;
    const gapToNext = next ? Math.max(0, next.startSec - cur.endSec) : Infinity;
    const prevEndsSentence = prev ? /[.!?…؛؟]["'»)]*$/.test(prev.text.trim()) : false;
    const curEndsSentence = /[.!?…؛؟]["'»)]*$/.test(cur.text.trim());

    const preferNext =
      hasNext &&
      (!hasPrev ||
        prevEndsSentence ||
        (!curEndsSentence && gapToNext + 0.15 < gapToPrev));

    if (preferNext && next) {
      const mergedWords = [...curWords, ...nextWords];
      const mergedText = joinSubtitleWordTokens(mergedWords);
      const mergedDur = next.endSec - cur.startSec;
      if (
        !curEndsSentence &&
        nextWords.length >= 4 &&
        (mergedText.length > maxChars * 1.25 || mergedWords.length > maxWords + 2 || mergedDur > maxDur)
      ) {
        const moveCount = nextWords.length >= 6 ? 2 : 1;
        const moved = nextWords.splice(0, moveCount);
        const newCurWords = [...curWords, ...moved];
        cur.words = newCurWords;
        cur.text = joinSubtitleWordTokens(newCurWords);
        cur.endSec = Number(Math.max(cur.startSec + 0.25, moved[moved.length - 1].endSec).toFixed(3));
        next.words = nextWords;
        next.text = joinSubtitleWordTokens(nextWords);
        next.startSec = Number(Math.max(cur.endSec, nextWords[0].startSec).toFixed(3));
      } else {
        next.words = mergedWords;
        next.text = mergedText;
        next.startSec = cur.startSec;
        cues.splice(idx, 1);
      }
      continue;
    }

    if (prev) {
      const mergedWords = [...prevWords, ...curWords];
      const mergedText = joinSubtitleWordTokens(mergedWords);
      const mergedDur = cur.endSec - prev.startSec;
      if (
        !prevEndsSentence &&
        prevWords.length >= 4 &&
        (mergedText.length > maxChars * 1.2 || mergedWords.length > maxWords + 1 || mergedDur > maxDur)
      ) {
        const moveCount = prevWords.length >= 6 ? 2 : 1;
        const moved = prevWords.splice(prevWords.length - moveCount, moveCount);
        const newCurWords = [...moved, ...curWords];
        prev.words = prevWords;
        prev.text = joinSubtitleWordTokens(prevWords);
        prev.endSec = Number(Math.max(prev.startSec + 0.25, prevWords[prevWords.length - 1].endSec).toFixed(3));
        cur.words = newCurWords;
        cur.text = joinSubtitleWordTokens(newCurWords);
        cur.startSec = Number(Math.max(prev.endSec, newCurWords[0].startSec).toFixed(3));
      } else {
        prev.words = mergedWords;
        prev.text = mergedText;
        prev.endSec = Math.max(prev.endSec, cur.endSec);
        cues.splice(idx, 1);
      }
      continue;
    }

    break;
  }

  return sortAndNormalizeSubtitleCues(cues);
}

export function groupWhisperWordChunksIntoSubtitleCues(
  chunks: WhisperWordChunkInput[],
  options?: {
    offsetSec?: number;
    paceMultiplier?: number;
    maxEndSec?: number;
    maxCharsPerCue?: number;
    maxWordsPerCue?: number;
    pauseSplitSec?: number;
    maxCueDurationSec?: number;
  }
): SubtitleCue[] {
  if (!Array.isArray(chunks) || chunks.length === 0) return [];

  const offsetSec = Number.isFinite(options?.offsetSec) ? Number(options!.offsetSec) : 0;
  const safePace = Math.max(0.25, options?.paceMultiplier || 1);
  const maxEndSec =
    typeof options?.maxEndSec === 'number' && options.maxEndSec > 0
      ? options.maxEndSec
      : Infinity;
  const maxCharsPerCue = Math.max(20, Math.min(120, options?.maxCharsPerCue ?? 72));
  const maxWordsPerCue = Math.max(2, Math.min(24, options?.maxWordsPerCue ?? 12));
  const pauseSplitSec = Math.max(0.15, options?.pauseSplitSec ?? 0.55);
  const maxCueDurationSec = Math.max(1.2, options?.maxCueDurationSec ?? 4.8);

  const tokens: Array<{ text: string; startSec: number; endSec: number }> = [];
  for (let i = 0; i < chunks.length; i++) {
    const ch = chunks[i];
    const rawStr = typeof ch?.text === 'string' ? ch.text : '';
    const cleaned = cleanSubtitleTokenText(rawStr);
    if (!cleaned) continue;

    // Allow attaching single trailing punctuation tokens like "," or "." only onto an existing word
    const isAttachablePunct = /^[.,!?;:…)]+$/.test(cleaned) && cleaned !== '...';
    if (!/[\p{L}\p{N}]/u.test(cleaned)) {
      if (!isAttachablePunct || tokens.length === 0) continue;
    }

    const tsStartRaw = Array.isArray(ch.timestamp) ? ch.timestamp[0] : null;
    const tsEndRaw = Array.isArray(ch.timestamp) ? ch.timestamp[1] : null;
    const rawStart =
      typeof tsStartRaw === 'number' && Number.isFinite(tsStartRaw)
        ? Math.max(0, tsStartRaw)
        : tokens.length > 0
        ? (tokens[tokens.length - 1].endSec - offsetSec) * safePace
        : 0;
    const rawEnd =
      typeof tsEndRaw === 'number' && Number.isFinite(tsEndRaw)
        ? Math.max(rawStart + 0.08, tsEndRaw)
        : rawStart + 0.35;

    const startSec = Math.min(maxEndSec, Math.max(0, offsetSec + rawStart / safePace));
    const endSec = Math.min(maxEndSec, Math.max(startSec + 0.08, offsetSec + rawEnd / safePace));

    // Multi-word phrase chunk -> split into clean sub-chunks with proportional word timings
    const spaceWords = cleaned.split(' ').filter(Boolean);
    if (spaceWords.length > 1) {
      const subChunks =
        spaceWords.length > maxWordsPerCue || cleaned.length > maxCharsPerCue
          ? splitScriptIntoReadableChunks(cleaned, maxCharsPerCue)
          : [cleaned];
      const targetPieces = subChunks.length > 1 ? subChunks : [cleaned];
      const totalChars = targetPieces.reduce((acc, s) => acc + Math.max(1, s.length), 0);
      let cur = startSec;
      const span = Math.max(0.25, endSec - startSec);
      for (let k = 0; k < targetPieces.length; k++) {
        const pieceWords = targetPieces[k].split(/\s+/).filter(Boolean);
        const partDur = (Math.max(1, targetPieces[k].length) / totalChars) * span;
        const pieceEnd = k === targetPieces.length - 1 ? endSec : cur + partDur;
        const pieceSpan = Math.max(0.08 * pieceWords.length, pieceEnd - cur);
        const pieceCharSum = pieceWords.reduce((acc, w) => acc + Math.max(1, w.length), 0);
        let wCur = cur;
        for (let wi = 0; wi < pieceWords.length; wi++) {
          const wDur = (Math.max(1, pieceWords[wi].length) / pieceCharSum) * pieceSpan;
          const wEnd = wi === pieceWords.length - 1 ? pieceEnd : wCur + wDur;
          tokens.push({
            text: pieceWords[wi],
            startSec: Number(wCur.toFixed(3)),
            endSec: Number(Math.max(wCur + 0.04, wEnd).toFixed(3)),
          });
          wCur = wEnd;
        }
        cur = pieceEnd;
      }
      continue;
    }

    tokens.push({
      text: cleaned,
      startSec: Number(startSec.toFixed(3)),
      endSec: Number(endSec.toFixed(3)),
    });
  }

  if (tokens.length === 0) return [];

  // Merge punctuation & apostrophe sub-word tokens before running global phrase DP
  const wordTokens: SubtitleWordToken[] = [];
  for (const tok of tokens) {
    const t = tok.text;
    if (wordTokens.length > 0 && /^[.,!?;:…)]+$/.test(t)) {
      const last = wordTokens[wordTokens.length - 1];
      last.text = `${last.text}${t}`;
      last.endSec = Math.max(last.endSec, tok.endSec);
    } else if (
      wordTokens.length > 0 &&
      /['’]$/.test(wordTokens[wordTokens.length - 1].text)
    ) {
      const last = wordTokens[wordTokens.length - 1];
      last.text = `${last.text}${t}`;
      last.endSec = Math.max(last.endSec, tok.endSec);
    } else if (/[\p{L}\p{N}]/u.test(t)) {
      wordTokens.push({ ...tok });
    }
  }

  const n = wordTokens.length;
  if (n === 0) return [];

  // Global DP over all recognized words so cues cut at natural pauses & phrases, never 1-word fragments
  const INF = 1e15;
  const dp = new Array<number>(n + 1).fill(INF);
  const nextIdx = new Array<number>(n + 1).fill(n);
  dp[n] = 0;

  for (let i = n - 1; i >= 0; i--) {
    let charLen = 0;
    for (let j = i + 1; j <= n; j++) {
      const w = wordTokens[j - 1];
      charLen += (j - 1 > i ? 1 : 0) + w.text.length;
      const wordCount = j - i;
      const dur = w.endSec - wordTokens[i].startSec;

      if (wordCount > 1) {
        const prevWord = wordTokens[j - 2];
        const internalPause = w.startSec - prevWord.endSec;
        const internalSentenceEnd = /[.!?…؛؟]["'»)]*$/.test(prevWord.text);
        if (internalPause >= pauseSplitSec) break;
        if (internalSentenceEnd && wordCount > 2) break;
        if (wordCount > maxWordsPerCue || charLen > maxCharsPerCue || dur > maxCueDurationSec) {
          break;
        }
      }

      // Base cost per cue favors fuller phrases over micro-chops
      let segCost = 260;
      if (wordCount === 1 && n > 1) {
        segCost += 12000;
      }

      if (j < n) {
        const nextWord = wordTokens[j];
        const pauseAfter = nextWord.startSec - w.endSec;
        if (pauseAfter >= pauseSplitSec) {
          segCost -= 480;
        } else if (pauseAfter >= pauseSplitSec * 0.55) {
          segCost -= 140;
        }
        segCost += getLinguisticBreakCost(w.text, nextWord.text, 1200);
      }

      // Slight preference for balanced fullness near target range
      const fillRatio = charLen / maxCharsPerCue;
      if (j < n && fillRatio < 0.35 && wordCount < 3) {
        segCost += 180;
      }

      const totalCost = segCost + dp[j];
      if (totalCost < dp[i]) {
        dp[i] = totalCost;
        nextIdx[i] = j;
      }
    }
  }

  const cues: SubtitleCue[] = [];
  let cursor = 0;
  while (cursor < n) {
    const end = Math.max(cursor + 1, nextIdx[cursor]);
    const slice = wordTokens.slice(cursor, end).map((w) => ({ ...w }));
    const joined = joinSubtitleWordTokens(slice);
    if (!isLikelyWhisperSilenceHallucination(joined)) {
      const safeStart = Number(Math.max(0, slice[0].startSec).toFixed(3));
      const safeEnd = Number(
        Math.min(maxEndSec, Math.max(safeStart + 0.25, slice[slice.length - 1].endSec)).toFixed(3)
      );
      if (safeEnd > safeStart + 0.05) {
        cues.push({
          id: createSubtitleCueId(),
          startSec: safeStart,
          endSec: safeEnd,
          text: joined,
          words: slice,
        });
      }
    }
    cursor = end;
  }

  const withoutOrphans = mergeOrphanSubtitleCues(cues, {
    maxCharsPerCue,
    maxWordsPerCue,
    maxCueDurationSec,
  });

  // Prevent sequential overlap between adjacent Whisper cues
  for (let i = 1; i < withoutOrphans.length; i++) {
    if (withoutOrphans[i].startSec < withoutOrphans[i - 1].endSec) {
      const clampedBoundary = Number(
        Math.max(withoutOrphans[i - 1].startSec + 0.12, withoutOrphans[i].startSec).toFixed(3)
      );
      withoutOrphans[i - 1].endSec = clampedBoundary;
    }
  }

  return sortAndNormalizeSubtitleCues(withoutOrphans);
}

