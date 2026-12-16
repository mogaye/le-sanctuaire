export interface StudioColorGradingConfig {
  presetId: string;
  // Light
  exposure: number; // -100 .. 100
  contrast: number; // -100 .. 100
  highlights: number; // -100 .. 100
  shadows: number; // -100 .. 100
  whites: number; // -100 .. 100
  blacks: number; // -100 .. 100
  // Color
  temperature: number; // -100 .. 100 (cool blue .. warm gold)
  tint: number; // -100 .. 100 (green .. magenta)
  vibrance: number; // -100 .. 100
  saturation: number; // -100 .. 100
  // 3-Way Color Grading Wheels
  shadowsHue: number; // 0 .. 360
  shadowsAmount: number; // 0 .. 100
  midtonesHue: number; // 0 .. 360
  midtonesAmount: number; // 0 .. 100
  highlightsHue: number; // 0 .. 360
  highlightsAmount: number; // 0 .. 100
  gradingBalance: number; // -100 .. 100
  // Effects & Transform
  blur: number; // 0 .. 100
  vignette: number; // 0 .. 100
  grain: number; // 0 .. 100
  dehaze: number; // -100 .. 100
  bgZoomScale: number; // 100 .. 160 (%)
  bgRotationDeg: number; // -15 .. 15
}

export interface StudioColorPreset {
  id: string;
  name: string;
  subtitle: string;
  swatchGradient: string;
  isCustom?: boolean;
  config: Partial<StudioColorGradingConfig>;
}

export const DEFAULT_STUDIO_COLOR_GRADING: StudioColorGradingConfig = {
  presetId: 'natural',
  exposure: 0,
  contrast: 0,
  highlights: 0,
  shadows: 0,
  whites: 0,
  blacks: 0,
  temperature: 0,
  tint: 0,
  vibrance: 0,
  saturation: 0,
  shadowsHue: 220,
  shadowsAmount: 0,
  midtonesHue: 205,
  midtonesAmount: 0,
  highlightsHue: 40,
  highlightsAmount: 0,
  gradingBalance: 0,
  blur: 0,
  vignette: 0,
  grain: 0,
  dehaze: 0,
  bgZoomScale: 100,
  bgRotationDeg: 0,
};

export const STUDIO_COLOR_PRESETS: StudioColorPreset[] = [
  {
    id: 'natural',
    name: 'Naturel',
    subtitle: 'Rendu fidèle d’origine',
    swatchGradient: 'linear-gradient(135deg, #F8FAFC 0%, #CBD5E1 100%)',
    config: {},
  },
  {
    id: 'cinematic_gold',
    name: 'Cinéma Doré',
    subtitle: 'Chaleur solaire & contraste doux',
    swatchGradient: 'linear-gradient(135deg, #F59E0B 0%, #78350F 100%)',
    config: {
      exposure: 4,
      contrast: 18,
      highlights: -16,
      shadows: 18,
      temperature: 28,
      vibrance: 16,
      vignette: 26,
      highlightsHue: 42,
      highlightsAmount: 24,
      shadowsHue: 225,
      shadowsAmount: 14,
    },
  },
  {
    id: 'sapphire_night',
    name: 'Nuit Saphir',
    subtitle: 'Bleu profond contemplatif',
    swatchGradient: 'linear-gradient(135deg, #2563EB 0%, #0F172A 100%)',
    config: {
      exposure: -6,
      contrast: 16,
      shadows: -12,
      temperature: -34,
      tint: -6,
      saturation: -8,
      vignette: 32,
      shadowsHue: 222,
      shadowsAmount: 30,
      midtonesHue: 210,
      midtonesAmount: 16,
    },
  },
  {
    id: 'ivory_sacred',
    name: 'Ivoire Sacré',
    subtitle: 'Lumière douce & aérienne',
    swatchGradient: 'linear-gradient(135deg, #FFFBEB 0%, #E2E8F0 100%)',
    config: {
      exposure: 14,
      contrast: -8,
      shadows: 24,
      whites: 10,
      temperature: 14,
      saturation: -18,
      dehaze: -10,
      highlightsHue: 45,
      highlightsAmount: 14,
    },
  },
  {
    id: 'emerald_soft',
    name: 'Émeraude Doux',
    subtitle: 'Atmosphère sereine & pure',
    swatchGradient: 'linear-gradient(135deg, #0EA5E9 0%, #0F766E 100%)',
    config: {
      contrast: 12,
      highlights: -14,
      shadows: 14,
      temperature: -12,
      tint: -24,
      vibrance: 22,
      midtonesHue: 175,
      midtonesAmount: 20,
      vignette: 18,
    },
  },
  {
    id: 'twilight_amber',
    name: 'Crépuscule',
    subtitle: 'Coucher de soleil ambré',
    swatchGradient: 'linear-gradient(135deg, #FB7185 0%, #D97706 100%)',
    config: {
      exposure: 2,
      contrast: 20,
      highlights: -10,
      temperature: 36,
      tint: 14,
      saturation: 14,
      vignette: 30,
      highlightsHue: 32,
      highlightsAmount: 26,
      shadowsHue: 270,
      shadowsAmount: 16,
    },
  },
  {
    id: 'deep_contrast',
    name: 'Contraste Pro',
    subtitle: 'Noirs denses & clarté',
    swatchGradient: 'linear-gradient(135deg, #334155 0%, #020617 100%)',
    config: {
      contrast: 34,
      whites: 16,
      blacks: -24,
      dehaze: 24,
      vibrance: 14,
      vignette: 24,
    },
  },
  {
    id: 'crisp_bw',
    name: 'Monochrome',
    subtitle: 'Noir & blanc éditorial',
    swatchGradient: 'linear-gradient(135deg, #F1F5F9 0%, #1E293B 100%)',
    config: {
      contrast: 26,
      whites: 14,
      blacks: -14,
      saturation: -100,
      grain: 18,
      vignette: 24,
    },
  },
];

const CUSTOM_PRESETS_KEY = 'sanctuaire_studio_custom_luts_v1';

export function clampGradingValue(
  value: unknown,
  min: number,
  max: number,
  fallback: number
): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function normalizeStudioColorGrading(
  raw?: Partial<StudioColorGradingConfig> | null
): StudioColorGradingConfig {
  const src = raw || {};
  return {
    presetId: typeof src.presetId === 'string' && src.presetId ? src.presetId : 'natural',
    exposure: clampGradingValue(src.exposure, -100, 100, 0),
    contrast: clampGradingValue(src.contrast, -100, 100, 0),
    highlights: clampGradingValue(src.highlights, -100, 100, 0),
    shadows: clampGradingValue(src.shadows, -100, 100, 0),
    whites: clampGradingValue(src.whites, -100, 100, 0),
    blacks: clampGradingValue(src.blacks, -100, 100, 0),
    temperature: clampGradingValue(src.temperature, -100, 100, 0),
    tint: clampGradingValue(src.tint, -100, 100, 0),
    vibrance: clampGradingValue(src.vibrance, -100, 100, 0),
    saturation: clampGradingValue(src.saturation, -100, 100, 0),
    shadowsHue: clampGradingValue(src.shadowsHue, 0, 360, 220),
    shadowsAmount: clampGradingValue(src.shadowsAmount, 0, 100, 0),
    midtonesHue: clampGradingValue(src.midtonesHue, 0, 360, 205),
    midtonesAmount: clampGradingValue(src.midtonesAmount, 0, 100, 0),
    highlightsHue: clampGradingValue(src.highlightsHue, 0, 360, 40),
    highlightsAmount: clampGradingValue(src.highlightsAmount, 0, 100, 0),
    gradingBalance: clampGradingValue(src.gradingBalance, -100, 100, 0),
    blur: clampGradingValue(src.blur, 0, 100, 0),
    vignette: clampGradingValue(src.vignette, 0, 100, 0),
    grain: clampGradingValue(src.grain, 0, 100, 0),
    dehaze: clampGradingValue(src.dehaze, -100, 100, 0),
    bgZoomScale: clampGradingValue(src.bgZoomScale, 100, 160, 100),
    bgRotationDeg: clampGradingValue(src.bgRotationDeg, -15, 15, 0),
  };
}

export function applyColorPresetToGrading(preset: StudioColorPreset): StudioColorGradingConfig {
  return normalizeStudioColorGrading({
    ...DEFAULT_STUDIO_COLOR_GRADING,
    ...preset.config,
    presetId: preset.id,
  });
}

export function isColorGradingModified(grading?: Partial<StudioColorGradingConfig> | null): boolean {
  const g = normalizeStudioColorGrading(grading);
  return (
    g.presetId !== 'natural' ||
    g.exposure !== 0 ||
    g.contrast !== 0 ||
    g.highlights !== 0 ||
    g.shadows !== 0 ||
    g.whites !== 0 ||
    g.blacks !== 0 ||
    g.temperature !== 0 ||
    g.tint !== 0 ||
    g.vibrance !== 0 ||
    g.saturation !== 0 ||
    g.shadowsAmount !== 0 ||
    g.midtonesAmount !== 0 ||
    g.highlightsAmount !== 0 ||
    g.blur !== 0 ||
    g.vignette !== 0 ||
    g.grain !== 0 ||
    g.dehaze !== 0 ||
    g.bgZoomScale !== 100 ||
    g.bgRotationDeg !== 0
  );
}

export function serializeColorGradingSignature(
  grading?: Partial<StudioColorGradingConfig> | null
): string {
  const g = normalizeStudioColorGrading(grading);
  return [
    g.presetId,
    g.exposure,
    g.contrast,
    g.highlights,
    g.shadows,
    g.whites,
    g.blacks,
    g.temperature,
    g.tint,
    g.vibrance,
    g.saturation,
    g.shadowsHue,
    g.shadowsAmount,
    g.midtonesHue,
    g.midtonesAmount,
    g.highlightsHue,
    g.highlightsAmount,
    g.gradingBalance,
    g.blur,
    g.vignette,
    g.grain,
    g.dehaze,
    g.bgZoomScale,
    g.bgRotationDeg,
  ].join(':');
}

export function loadCustomColorPresets(): StudioColorPreset[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_PRESETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (it): it is StudioColorPreset =>
        Boolean(it && typeof it.id === 'string' && typeof it.name === 'string' && it.config)
    );
  } catch {
    return [];
  }
}

export function saveCustomColorPresets(presets: StudioColorPreset[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(presets));
  } catch {}
}

export function createCustomColorPreset(
  name: string,
  config: StudioColorGradingConfig
): StudioColorPreset {
  const cleanName = name.trim().slice(0, 28) || 'Mon préréglage';
  const id = `custom_lut_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const hue = config.temperature >= 0 ? 38 : 215;
  const sat = Math.min(85, Math.max(30, Math.abs(config.temperature) + 35));
  return {
    id,
    name: cleanName,
    subtitle: 'Préréglage personnalisé',
    swatchGradient: `linear-gradient(135deg, hsl(${hue}, ${sat}%, 64%) 0%, hsl(${hue + 18}, ${sat}%, 26%) 100%)`,
    isCustom: true,
    config: { ...config, presetId: id },
  };
}

export function buildAdvancedCanvasFilter(
  bgBrightness: number = 50,
  bgContrast: number = 50,
  bgSharpness: number = 50,
  grading?: Partial<StudioColorGradingConfig> | null,
  blurScale: number = 1
): {
  cssFilter: string;
  sharpenAmount: number;
  blurPx: number;
} {
  const g = normalizeStudioColorGrading(grading);
  const b = Math.max(0, Math.min(100, Number.isFinite(bgBrightness) ? bgBrightness : 50));
  const c = Math.max(0, Math.min(100, Number.isFinite(bgContrast) ? bgContrast : 50));
  const s = Math.max(0, Math.min(100, Number.isFinite(bgSharpness) ? bgSharpness : 50));

  const baseBrightness = b <= 50 ? 0.35 + (b / 50) * 0.65 : 1.0 + ((b - 50) / 50) * 0.75;
  const exposureMult = 1 + (g.exposure / 100) * 0.55 + (g.whites / 100) * 0.14;
  const dehazeDarken = g.dehaze > 0 ? 1 - (g.dehaze / 100) * 0.12 : 1 + (Math.abs(g.dehaze) / 100) * 0.16;
  const totalBrightness = Math.max(0.25, Math.min(2.2, baseBrightness * exposureMult * dehazeDarken));

  const baseContrast = c <= 50 ? 0.4 + (c / 50) * 0.6 : 1.0 + ((c - 50) / 50) * 0.8;
  const gradingContrastMult =
    1 + (g.contrast / 100) * 0.52 + (g.dehaze / 100) * 0.32 - (g.blacks / 100) * 0.14;
  const totalContrast = Math.max(0.35, Math.min(2.3, baseContrast * gradingContrastMult));

  const satFactor = Math.max(
    0,
    Math.min(2.3, 1 + g.saturation / 100 + (g.vibrance / 100) * 0.55 + (g.dehaze > 0 ? (g.dehaze / 100) * 0.14 : 0))
  );

  const sharpnessBlur = s < 50 ? ((50 - s) / 50) * 9 * blurScale : 0;
  const effectBlur = g.blur > 0 ? (g.blur / 100) * 18 * blurScale : 0;
  const blurPx = Number((sharpnessBlur + effectBlur).toFixed(2));
  const sharpenAmount = s > 50 ? Number(((s - 50) / 50).toFixed(2)) : 0;

  const parts: string[] = [];
  if (Math.abs(totalBrightness - 1) > 0.01) {
    parts.push(`brightness(${totalBrightness.toFixed(2)})`);
  }
  if (Math.abs(totalContrast - 1) > 0.01) {
    parts.push(`contrast(${totalContrast.toFixed(2)})`);
  }
  if (Math.abs(satFactor - 1) > 0.01) {
    parts.push(`saturate(${satFactor.toFixed(2)})`);
  }
  if (blurPx > 0.05) {
    parts.push(`blur(${blurPx}px)`);
  }

  return {
    cssFilter: parts.length > 0 ? parts.join(' ') : 'none',
    sharpenAmount,
    blurPx,
  };
}

export function buildPresetThumbnailCssFilter(preset: StudioColorPreset): string {
  const g = applyColorPresetToGrading(preset);
  const { cssFilter } = buildAdvancedCanvasFilter(50, 50, 50, g, 0.5);
  const parts = cssFilter !== 'none' ? [cssFilter] : [];
  if (g.temperature > 10) {
    parts.push(`sepia(${Math.min(0.45, (g.temperature / 100) * 0.6).toFixed(2)})`);
  } else if (g.temperature < -10) {
    parts.push(`hue-rotate(${Math.round((g.temperature / 100) * 24)}deg)`);
  }
  return parts.length > 0 ? parts.join(' ') : 'none';
}

let cachedGrainCanvas: HTMLCanvasElement | null = null;
function getCachedFilmGrainTile(): HTMLCanvasElement | null {
  if (cachedGrainCanvas) return cachedGrainCanvas;
  if (typeof document === 'undefined') return null;
  try {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const gCtx = c.getContext('2d');
    if (!gCtx) return null;
    const imgData = gCtx.createImageData(size, size);
    const d = imgData.data;
    // Deterministic pseudo-random silver-halide grain pattern
    let seed = 133742;
    for (let i = 0; i < d.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const n = (seed >>> 24) & 0xff;
      const val = Math.round(128 + (n - 128) * 0.85);
      d[i] = val;
      d[i + 1] = val;
      d[i + 2] = val;
      d[i + 3] = 255;
    }
    gCtx.putImageData(imgData, 0, 0);
    cachedGrainCanvas = c;
    return c;
  } catch {
    return null;
  }
}

export function hasTonalOrGrainGrading(
  grading?: Partial<StudioColorGradingConfig> | null
): boolean {
  if (!grading) return false;
  const g = normalizeStudioColorGrading(grading);
  return (
    g.shadows > 4 ||
    g.shadows < -4 ||
    g.blacks < -4 ||
    Math.abs(g.highlights) > 4 ||
    Math.abs(g.temperature) > 1 ||
    Math.abs(g.tint) > 1 ||
    g.shadowsAmount > 2 ||
    g.midtonesAmount > 2 ||
    g.highlightsAmount > 2 ||
    g.grain > 2
  );
}

export function renderColorGradingTonalAndGrainOverlays(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  grading?: Partial<StudioColorGradingConfig> | null
): void {
  if (!grading) return;
  const g = normalizeStudioColorGrading(grading);
  if (!hasTonalOrGrainGrading(g)) return;

  ctx.save();

  // 1. Shadows Lift / Crush & Highlights Recovery
  if (g.shadows > 4) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = `rgba(38, 44, 56, ${Math.min(0.32, (g.shadows / 100) * 0.34).toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  } else if (g.shadows < -4 || g.blacks < -4) {
    const darkenAmt = Math.min(0.36, (Math.max(0, -g.shadows) + Math.max(0, -g.blacks)) / 240);
    if (darkenAmt > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = `rgba(18, 22, 32, ${darkenAmt.toFixed(3)})`;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
  }

  if (g.highlights < -4) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = `rgba(222, 226, 232, ${Math.min(0.28, (Math.abs(g.highlights) / 100) * 0.32).toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  } else if (g.highlights > 4) {
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = `rgba(255, 252, 244, ${Math.min(0.26, (g.highlights / 100) * 0.28).toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // 2. White Balance Temperature (Cool Blue <-> Warm Amber Gold)
  if (Math.abs(g.temperature) > 1) {
    const strength = Math.min(0.34, (Math.abs(g.temperature) / 100) * 0.34);
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle =
      g.temperature > 0
        ? `rgba(255, 168, 58, ${strength.toFixed(3)})`
        : `rgba(56, 138, 255, ${strength.toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // 3. Color Tint (Emerald Green <-> Magenta Rose)
  if (Math.abs(g.tint) > 1) {
    const strength = Math.min(0.28, (Math.abs(g.tint) / 100) * 0.28);
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle =
      g.tint > 0
        ? `rgba(232, 68, 180, ${strength.toFixed(3)})`
        : `rgba(46, 204, 138, ${strength.toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // 4. 3-Way Color Grading Wheels (Shadows / Midtones / Highlights + Balance)
  const balNorm = g.gradingBalance / 100; // -1 favors shadows, +1 favors highlights
  const shadowWeight = 1 - balNorm * 0.45;
  const highWeight = 1 + balNorm * 0.45;

  if (g.shadowsAmount > 2) {
    const alpha = Math.min(0.35, (g.shadowsAmount / 100) * 0.28 * shadowWeight);
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = `hsla(${g.shadowsHue}, 68%, 36%, ${alpha.toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  if (g.midtonesAmount > 2) {
    const alpha = Math.min(0.32, (g.midtonesAmount / 100) * 0.26);
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = `hsla(${g.midtonesHue}, 75%, 52%, ${alpha.toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  if (g.highlightsAmount > 2) {
    const alpha = Math.min(0.34, (g.highlightsAmount / 100) * 0.26 * highWeight);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = `hsla(${g.highlightsHue}, 76%, 62%, ${alpha.toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // 5. Film Grain (cached 128x128 silver-halide noise pattern)
  if (g.grain > 2) {
    const tile = getCachedFilmGrainTile();
    if (tile && typeof ctx.createPattern === 'function') {
      const pattern = ctx.createPattern(tile, 'repeat');
      if (pattern) {
        ctx.save();
        ctx.globalCompositeOperation = 'overlay';
        ctx.globalAlpha = Math.min(0.36, (g.grain / 100) * 0.34);
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }
    }
  }

  ctx.restore();
}

let cachedVignetteOverlay: { key: string; canvas: HTMLCanvasElement } | null = null;

function drawVignettePrimitives(
  targetCtx: CanvasRenderingContext2D,
  width: number,
  height: number,
  g: StudioColorGradingConfig,
  resScale: number
): void {
  if (g.vignette > 1 && typeof targetCtx.createRadialGradient === 'function') {
    const cx = width / 2;
    const cy = height / 2;
    const innerR = Math.min(width, height) * 0.28;
    const outerR = Math.hypot(width / 2, height / 2) * 1.02;
    const grad = targetCtx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
    const edgeAlpha = Math.min(0.82, (g.vignette / 100) * 0.78);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    grad.addColorStop(0.55, `rgba(0, 0, 0, ${(edgeAlpha * 0.25).toFixed(3)})`);
    grad.addColorStop(1, `rgba(0, 0, 0, ${edgeAlpha.toFixed(3)})`);
    targetCtx.fillStyle = grad;
    targetCtx.fillRect(0, 0, width, height);
  }

  if (g.dehaze > 35 && resScale > 0 && typeof targetCtx.createRadialGradient === 'function') {
    const cx = width / 2;
    const cy = height / 2;
    const grad = targetCtx.createRadialGradient(
      cx,
      cy,
      Math.min(width, height) * 0.2,
      cx,
      cy,
      Math.max(width, height) * 0.85
    );
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(1, `rgba(2, 6, 23, ${((g.dehaze - 35) / 65 * 0.14).toFixed(3)})`);
    targetCtx.fillStyle = grad;
    targetCtx.fillRect(0, 0, width, height);
  }
}

export function renderColorGradingVignetteOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  grading?: Partial<StudioColorGradingConfig> | null,
  resScale: number = 1
): void {
  if (!grading) return;
  const g = normalizeStudioColorGrading(grading);
  const hasVignette = g.vignette > 1;
  const hasEdgeDehaze = g.dehaze > 35 && resScale > 0;
  if (!hasVignette && !hasEdgeDehaze) return;

  if (typeof document !== 'undefined') {
    const key = `${width}x${height}|${g.vignette}|${g.dehaze}|${resScale > 0 ? 1 : 0}`;
    if (cachedVignetteOverlay && cachedVignetteOverlay.key === key) {
      ctx.drawImage(cachedVignetteOverlay.canvas, 0, 0, width, height);
      return;
    }
    try {
      const c = cachedVignetteOverlay?.canvas || document.createElement('canvas');
      c.width = width;
      c.height = height;
      const vCtx = c.getContext('2d');
      if (vCtx) {
        vCtx.clearRect(0, 0, width, height);
        drawVignettePrimitives(vCtx, width, height, g, resScale);
        cachedVignetteOverlay = { key, canvas: c };
        ctx.drawImage(c, 0, 0, width, height);
        return;
      }
    } catch {
      // fallback to direct draw
    }
  }

  ctx.save();
  drawVignettePrimitives(ctx, width, height, g, resScale);
  ctx.restore();
}

export function renderColorGradingCompositeOverlays(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  grading?: Partial<StudioColorGradingConfig> | null,
  resScale: number = 1
): void {
  if (!grading) return;
  const g = normalizeStudioColorGrading(grading);
  if (!isColorGradingModified(g)) return;
  renderColorGradingTonalAndGrainOverlays(ctx, width, height, g);
  renderColorGradingVignetteOverlay(ctx, width, height, g, resScale);
}
