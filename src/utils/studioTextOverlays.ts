export type TextOverlayTransitionId = 'none' | 'fade' | 'zoom' | 'slide_up';

export type TextOverlayBgStyleId =
  | 'none'
  | 'dark_pill'
  | 'light_pill'
  | 'accent_pill'
  | 'custom';

export type TextOverlayAlignId = 'center' | 'left' | 'right';

export type TextOverlayAnimInId =
  | 'none'
  | 'fade'
  | 'slide_left'
  | 'slide_right'
  | 'slide_up'
  | 'slide_down'
  | 'zoom_in'
  | 'zoom_out'
  | 'rotate'
  | 'bounce'
  | 'typewriter'
  | 'typing_cursor'
  | 'word_by_word'
  | 'letter_by_letter'
  | 'line_by_line';

export type TextOverlayAnimOutId =
  | 'none'
  | 'fade'
  | 'slide_left'
  | 'slide_right'
  | 'slide_up'
  | 'slide_down'
  | 'zoom_in'
  | 'zoom_out'
  | 'rotate';

export type TextOverlayAnimLoopId = 'none' | 'pulse' | 'float' | 'sway' | 'glow';

export type TextOverlayEasingId = 'linear' | 'ease_in' | 'ease_out' | 'ease_in_out' | 'bounce';

export interface TextOverlayKeyframe {
  id: string;
  /** Time relative to overlay start (seconds, 0..durationSec) */
  timeSec: number;
  xPct?: number;
  yPct?: number;
  scale?: number;
  rotationDeg?: number;
  opacityPct?: number;
}

export const TEXT_OVERLAY_FONTS: Array<{ id: string; label: string; family: string }> = [
  { id: 'inter', label: 'Inter / Sans', family: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif' },
  { id: 'montserrat', label: 'Montserrat', family: '"Montserrat", system-ui, sans-serif' },
  { id: 'poppins', label: 'Poppins', family: '"Poppins", system-ui, sans-serif' },
  { id: 'playfair', label: 'Playfair Serif', family: '"Playfair Display", Georgia, serif' },
  { id: 'cormorant', label: 'Cormorant', family: '"Cormorant Garamond", Georgia, serif' },
  { id: 'cinzel', label: 'Cinzel', family: '"Cinzel", Georgia, serif' },
  { id: 'bebas', label: 'Bebas Neue', family: '"Bebas Neue", Impact, sans-serif' },
  { id: 'oswald', label: 'Oswald', family: '"Oswald", sans-serif' },
  { id: 'caveat', label: 'Caveat Script', family: '"Caveat", cursive' },
  { id: 'mono', label: 'JetBrains Mono', family: '"JetBrains Mono", monospace' },
  { id: 'amiri', label: 'Amiri (Arabe)', family: '"Amiri", serif' },
  { id: 'scheherazade', label: 'Scheherazade', family: '"Scheherazade New", serif' },
  { id: 'kufi', label: 'Noto Kufi', family: '"Noto Kufi Arabic", sans-serif' },
  { id: 'ruqaa', label: 'Aref Ruqaa', family: '"Aref Ruqaa", serif' },
];

export interface StudioTextOverlayItem {
  id: string;
  text: string;
  startSec: number;
  durationSec: number;
  /** Center X position in % of canvas width (5..95) */
  xPct: number;
  /** Center Y position in % of canvas height (5..95) */
  yPct: number;
  /** Font scale relative to min(canvasWidth, canvasHeight): 2.2 .. 12 (% of min dim) */
  fontSizePct: number;
  /** Maximum wrapping box width in % of canvas width (20..94) */
  maxWidthPct: number;
  /** Optional explicit box height in % of canvas height */
  heightPct?: number;
  /** Hex color, e.g. #FFFFFF */
  color: string;
  bgStyle: TextOverlayBgStyleId;
  bold: boolean;
  align: TextOverlayAlignId;
  transition: TextOverlayTransitionId;
  opacityPct: number;
  zIndex: number;
  // Extended typography & styling
  fontFamily?: string;
  fontWeight?: number;
  italic?: boolean;
  underline?: boolean;
  letterSpacingPx?: number;
  lineHeight?: number;
  rotationDeg?: number;
  // Background box
  bgColor?: string;
  bgOpacityPct?: number;
  bgRadiusPx?: number;
  bgBorderWidthPx?: number;
  bgBorderColor?: string;
  bgBlurPx?: number;
  // Stroke / Shadow / Gradient
  strokeWidthPx?: number;
  strokeColor?: string;
  shadowEnabled?: boolean;
  shadowColor?: string;
  shadowBlurPx?: number;
  shadowOffsetX?: number;
  shadowOffsetY?: number;
  gradientEnabled?: boolean;
  gradientFrom?: string;
  gradientTo?: string;
  gradientAngleDeg?: number;
  // Editing state
  locked?: boolean;
  groupId?: string;
  // Animations & Keyframes
  animIn?: TextOverlayAnimInId;
  animOut?: TextOverlayAnimOutId;
  animLoop?: TextOverlayAnimLoopId;
  animSpeed?: number;
  animDurationSec?: number;
  easing?: TextOverlayEasingId;
  keyframes?: TextOverlayKeyframe[];
}

export interface StudioTextOverlayFrameState {
  visible: boolean;
  opacity: number;
  scale: number;
  offsetXPx: number;
  offsetYPx: number;
  rotationDeg: number;
  xPct: number;
  yPct: number;
  /** 0..1 progress for typewriter / word / letter / line reveal */
  revealProgress: number;
  /** Whether blinking typing cursor should be drawn */
  showCursor: boolean;
  glowBoost: number;
}

export function createTextOverlayId(): string {
  return `txt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createTextKeyframeId(): string {
  return `kf_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function clampTextOverlayPct(val: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Number(val.toFixed(2))));
}

function resolveFontFamilyCss(fontId?: string): string {
  if (!fontId) return '"Inter", "Segoe UI", system-ui, sans-serif';
  const preset = TEXT_OVERLAY_FONTS.find((f) => f.id === fontId);
  return preset ? preset.family : fontId;
}

export function applyEasing(t: number, easing: TextOverlayEasingId = 'ease_out'): number {
  const x = Math.max(0, Math.min(1, t));
  switch (easing) {
    case 'linear':
      return x;
    case 'ease_in':
      return x * x * x;
    case 'ease_out':
      return 1 - Math.pow(1 - x, 3);
    case 'bounce': {
      const n1 = 7.5625;
      const d1 = 2.75;
      if (x < 1 / d1) return n1 * x * x;
      if (x < 2 / d1) {
        const y = x - 1.5 / d1;
        return n1 * y * y + 0.75;
      }
      if (x < 2.5 / d1) {
        const y = x - 2.25 / d1;
        return n1 * y * y + 0.9375;
      }
      const y = x - 2.625 / d1;
      return n1 * y * y + 0.984375;
    }
    case 'ease_in_out':
    default:
      return x * x * (3 - 2 * x);
  }
}

export function interpolateTextKeyframes(
  item: StudioTextOverlayItem,
  elapsedSec: number
): {
  xPct: number;
  yPct: number;
  scale: number;
  rotationDeg: number;
  opacityPct: number;
} {
  const base = {
    xPct: item.xPct,
    yPct: item.yPct,
    scale: 1,
    rotationDeg: item.rotationDeg ?? 0,
    opacityPct: item.opacityPct,
  };
  const kfs = item.keyframes;
  if (!Array.isArray(kfs) || kfs.length === 0) return base;

  const sorted = [...kfs].sort((a, b) => a.timeSec - b.timeSec);
  const easing = item.easing || 'ease_in_out';

  const pickVal = <K extends keyof TextOverlayKeyframe>(
    field: K,
    fallback: number
  ): number => {
    const withField = sorted.filter((k) => typeof k[field] === 'number' && Number.isFinite(k[field] as number));
    if (withField.length === 0) return fallback;
    if (elapsedSec <= withField[0].timeSec) return withField[0][field] as number;
    const last = withField[withField.length - 1];
    if (elapsedSec >= last.timeSec) return last[field] as number;
    for (let i = 0; i < withField.length - 1; i++) {
      const a = withField[i];
      const b = withField[i + 1];
      if (elapsedSec >= a.timeSec && elapsedSec <= b.timeSec) {
        const span = Math.max(0.0001, b.timeSec - a.timeSec);
        const eased = applyEasing((elapsedSec - a.timeSec) / span, easing);
        const va = a[field] as number;
        const vb = b[field] as number;
        return va + (vb - va) * eased;
      }
    }
    return fallback;
  };

  return {
    xPct: pickVal('xPct', base.xPct),
    yPct: pickVal('yPct', base.yPct),
    scale: Math.max(0.15, Math.min(4, pickVal('scale', base.scale))),
    rotationDeg: pickVal('rotationDeg', base.rotationDeg),
    opacityPct: Math.max(0, Math.min(100, pickVal('opacityPct', base.opacityPct))),
  };
}

export function normalizeTextOverlayItem(
  item: StudioTextOverlayItem,
  maxTimelineSec?: number
): StudioTextOverlayItem {
  const minDur = 0.25;
  const rawStart = Number.isFinite(item.startSec) ? Math.max(0, item.startSec) : 0;
  const rawDur = Number.isFinite(item.durationSec) ? Math.max(minDur, item.durationSec) : 3;

  let startSec = Number(rawStart.toFixed(3));
  let durationSec = Number(rawDur.toFixed(3));

  if (typeof maxTimelineSec === 'number' && Number.isFinite(maxTimelineSec) && maxTimelineSec > minDur) {
    startSec = Number(Math.min(Math.max(0, maxTimelineSec - minDur), rawStart).toFixed(3));
    const maxAvail = Math.max(minDur, maxTimelineSec - startSec);
    durationSec = Number(Math.min(maxAvail, rawDur).toFixed(3));
  }

  const transition: TextOverlayTransitionId =
    item.transition === 'fade' || item.transition === 'zoom' || item.transition === 'slide_up'
      ? item.transition
      : 'fade';

  const bgStyle: TextOverlayBgStyleId =
    item.bgStyle === 'none' ||
    item.bgStyle === 'light_pill' ||
    item.bgStyle === 'accent_pill' ||
    item.bgStyle === 'custom'
      ? item.bgStyle
      : 'dark_pill';

  const align: TextOverlayAlignId =
    item.align === 'left' || item.align === 'right' ? item.align : 'center';

  const normalizedKeyframes = Array.isArray(item.keyframes)
    ? item.keyframes
        .filter((k) => k && Number.isFinite(k.timeSec))
        .map((k) => ({
          ...k,
          id: k.id || createTextKeyframeId(),
          timeSec: Number(Math.max(0, Math.min(durationSec, k.timeSec)).toFixed(3)),
        }))
        .sort((a, b) => a.timeSec - b.timeSec)
    : undefined;

  return {
    ...item,
    text: typeof item.text === 'string' ? item.text : '',
    startSec,
    durationSec,
    xPct: clampTextOverlayPct(item.xPct, 6, 94, 50),
    yPct: clampTextOverlayPct(item.yPct, 6, 94, 50),
    fontSizePct: clampTextOverlayPct(item.fontSizePct, 2.2, 12, 4.4),
    maxWidthPct: clampTextOverlayPct(item.maxWidthPct, 24, 94, 82),
    color:
      typeof item.color === 'string' && /^#[0-9a-f]{3,8}$/i.test(item.color.trim())
        ? item.color.trim()
        : '#FFFFFF',
    bgStyle,
    bold: item.bold !== false,
    align,
    transition,
    opacityPct: Math.max(10, Math.min(100, Math.round(Number.isFinite(item.opacityPct) ? item.opacityPct : 100))),
    zIndex: Number.isFinite(item.zIndex) ? Math.round(item.zIndex) : 1,
    rotationDeg: Number.isFinite(item.rotationDeg) ? Number(((item.rotationDeg as number) % 360).toFixed(1)) : undefined,
    letterSpacingPx: Number.isFinite(item.letterSpacingPx)
      ? Math.max(-4, Math.min(24, Number(item.letterSpacingPx)))
      : undefined,
    lineHeight: Number.isFinite(item.lineHeight)
      ? Math.max(0.8, Math.min(3, Number(item.lineHeight)))
      : undefined,
    animSpeed: Number.isFinite(item.animSpeed)
      ? Math.max(0.25, Math.min(3, Number(item.animSpeed)))
      : undefined,
    animDurationSec: Number.isFinite(item.animDurationSec)
      ? Math.max(0.1, Math.min(5, Number(item.animDurationSec)))
      : undefined,
    keyframes: normalizedKeyframes,
  };
}

export function createTextOverlayItem(
  opts: Partial<StudioTextOverlayItem> & { maxTimelineSec?: number } = {}
): StudioTextOverlayItem {
  const { maxTimelineSec, ...rest } = opts;
  return normalizeTextOverlayItem(
    {
      id: rest.id || createTextOverlayId(),
      text: typeof rest.text === 'string' && rest.text.length > 0 ? rest.text : 'Votre texte ici',
      startSec: rest.startSec ?? 0,
      durationSec: rest.durationSec ?? 4,
      xPct: rest.xPct ?? 50,
      yPct: rest.yPct ?? 50,
      fontSizePct: rest.fontSizePct ?? 4.4,
      maxWidthPct: rest.maxWidthPct ?? 82,
      color: rest.color ?? '#FFFFFF',
      bgStyle: rest.bgStyle ?? 'dark_pill',
      bold: rest.bold ?? true,
      align: rest.align ?? 'center',
      transition: rest.transition ?? 'fade',
      opacityPct: rest.opacityPct ?? 100,
      zIndex: rest.zIndex ?? 1,
      fontFamily: rest.fontFamily,
      fontWeight: rest.fontWeight,
      italic: rest.italic,
      underline: rest.underline,
      letterSpacingPx: rest.letterSpacingPx,
      lineHeight: rest.lineHeight,
      rotationDeg: rest.rotationDeg,
      bgColor: rest.bgColor,
      bgOpacityPct: rest.bgOpacityPct,
      bgRadiusPx: rest.bgRadiusPx,
      bgBorderWidthPx: rest.bgBorderWidthPx,
      bgBorderColor: rest.bgBorderColor,
      bgBlurPx: rest.bgBlurPx,
      strokeWidthPx: rest.strokeWidthPx,
      strokeColor: rest.strokeColor,
      shadowEnabled: rest.shadowEnabled,
      shadowColor: rest.shadowColor,
      shadowBlurPx: rest.shadowBlurPx,
      shadowOffsetX: rest.shadowOffsetX,
      shadowOffsetY: rest.shadowOffsetY,
      gradientEnabled: rest.gradientEnabled,
      gradientFrom: rest.gradientFrom,
      gradientTo: rest.gradientTo,
      gradientAngleDeg: rest.gradientAngleDeg,
      locked: rest.locked,
      groupId: rest.groupId,
      animIn: rest.animIn,
      animOut: rest.animOut,
      animLoop: rest.animLoop,
      animSpeed: rest.animSpeed,
      animDurationSec: rest.animDurationSec,
      easing: rest.easing,
      keyframes: rest.keyframes,
    },
    maxTimelineSec
  );
}

export function resolveTextOverlayFrameState(
  item: StudioTextOverlayItem,
  currentSec: number
): StudioTextOverlayFrameState {
  const start = Math.max(0, item.startSec);
  const dur = Math.max(0.25, item.durationSec);
  const end = start + dur;

  if (currentSec < start - 0.0001 || currentSec > end + 0.0001) {
    return {
      visible: false,
      opacity: 0,
      scale: 1,
      offsetXPx: 0,
      offsetYPx: 0,
      rotationDeg: item.rotationDeg ?? 0,
      xPct: item.xPct,
      yPct: item.yPct,
      revealProgress: 0,
      showCursor: false,
      glowBoost: 0,
    };
  }

  const elapsed = Math.max(0, currentSec - start);
  const remaining = Math.max(0, end - currentSec);
  const kf = interpolateTextKeyframes(item, elapsed);
  const baseOpacity = Math.max(0, Math.min(1, kf.opacityPct / 100));

  // Backward compatibility: fall back to legacy `transition` if `animIn` is unset
  const legacyNone = item.transition === 'none' && !item.animIn && !item.animOut;
  const speed = Math.max(0.25, Math.min(3, item.animSpeed ?? 1));
  const rawAnimDur = item.animDurationSec ?? (item.animIn === 'typewriter' || item.animIn === 'typing_cursor' || item.animIn === 'word_by_word' || item.animIn === 'letter_by_letter' || item.animIn === 'line_by_line' ? Math.min(dur * 0.65, 1.8) : Math.min(0.45, dur * 0.28));
  const animInDur = Math.min(dur * 0.85, Math.max(0.08, rawAnimDur / speed));
  const animOutDur = Math.min(dur * 0.45, Math.max(0.08, (item.animDurationSec ?? 0.35) / speed));
  const easing: TextOverlayEasingId = item.easing || 'ease_in_out';

  const resolvedAnimIn: TextOverlayAnimInId =
    item.animIn ??
    (item.transition === 'none'
      ? 'none'
      : item.transition === 'zoom'
      ? 'zoom_in'
      : item.transition === 'slide_up'
      ? 'slide_up'
      : 'fade');

  const resolvedAnimOut: TextOverlayAnimOutId =
    item.animOut ??
    (item.transition === 'none'
      ? 'none'
      : item.transition === 'zoom'
      ? 'zoom_out'
      : item.transition === 'slide_up'
      ? 'slide_down'
      : 'fade');

  let opacity = baseOpacity;
  let scale = kf.scale;
  let offsetXPx = 0;
  let offsetYPx = 0;
  let rotationDeg = kf.rotationDeg;
  let revealProgress = 1;
  let showCursor = false;
  let glowBoost = 0;

  if (!legacyNone) {
    // Entry animation
    if (resolvedAnimIn !== 'none' && elapsed < animInDur) {
      const p = Math.max(0, Math.min(1, elapsed / animInDur));
      const e = applyEasing(p, resolvedAnimIn === 'bounce' ? 'bounce' : easing);
      switch (resolvedAnimIn) {
        case 'fade':
          opacity *= e;
          break;
        case 'slide_up':
          opacity *= e;
          offsetYPx += (1 - e) * 32;
          break;
        case 'slide_down':
          opacity *= e;
          offsetYPx -= (1 - e) * 32;
          break;
        case 'slide_left':
          opacity *= e;
          offsetXPx += (1 - e) * 48;
          break;
        case 'slide_right':
          opacity *= e;
          offsetXPx -= (1 - e) * 48;
          break;
        case 'zoom_in':
          opacity *= e;
          scale *= 0.82 + 0.18 * e;
          break;
        case 'zoom_out':
          opacity *= e;
          scale *= 1.25 - 0.25 * e;
          break;
        case 'rotate':
          opacity *= e;
          rotationDeg += (1 - e) * -18;
          scale *= 0.9 + 0.1 * e;
          break;
        case 'bounce':
          opacity *= Math.min(1, p * 2.2);
          scale *= 0.72 + 0.28 * e;
          break;
        case 'typewriter':
        case 'typing_cursor':
        case 'word_by_word':
        case 'letter_by_letter':
        case 'line_by_line':
          revealProgress = p;
          showCursor = resolvedAnimIn === 'typing_cursor' && Math.floor(elapsed * 4) % 2 === 0;
          break;
      }
    }

    // Exit animation
    if (resolvedAnimOut !== 'none' && remaining < animOutDur) {
      const p = Math.max(0, Math.min(1, remaining / animOutDur));
      const e = applyEasing(p, easing);
      switch (resolvedAnimOut) {
        case 'fade':
          opacity *= e;
          break;
        case 'slide_up':
          opacity *= e;
          offsetYPx -= (1 - e) * 28;
          break;
        case 'slide_down':
          opacity *= e;
          offsetYPx += (1 - e) * 28;
          break;
        case 'slide_left':
          opacity *= e;
          offsetXPx -= (1 - e) * 42;
          break;
        case 'slide_right':
          opacity *= e;
          offsetXPx += (1 - e) * 42;
          break;
        case 'zoom_in':
          opacity *= e;
          scale *= 1.2 - 0.2 * e;
          break;
        case 'zoom_out':
          opacity *= e;
          scale *= 0.84 + 0.16 * e;
          break;
        case 'rotate':
          opacity *= e;
          rotationDeg += (1 - e) * 16;
          break;
      }
    }
  }

  // Continuous loop animation
  const loop = item.animLoop || 'none';
  if (loop !== 'none') {
    const phase = elapsed * speed * Math.PI * 2;
    if (loop === 'pulse') {
      scale *= 1 + Math.sin(phase * 0.6) * 0.04;
    } else if (loop === 'float') {
      offsetYPx += Math.sin(phase * 0.45) * 6;
    } else if (loop === 'sway') {
      rotationDeg += Math.sin(phase * 0.4) * 2.5;
    } else if (loop === 'glow') {
      glowBoost = 0.5 + 0.5 * Math.sin(phase * 0.75);
    }
  }

  return {
    visible: true,
    opacity: Math.max(0, Math.min(1, opacity)),
    scale,
    offsetXPx,
    offsetYPx,
    rotationDeg,
    xPct: kf.xPct,
    yPct: kf.yPct,
    revealProgress,
    showCursor,
    glowBoost,
  };
}

export function computeTextOverlaySignature(items: StudioTextOverlayItem[]): string {
  if (!Array.isArray(items) || items.length === 0) return 'txt:0';
  return items
    .map((t) =>
      [
        t.id,
        t.text,
        t.startSec.toFixed(2),
        t.durationSec.toFixed(2),
        t.xPct.toFixed(1),
        t.yPct.toFixed(1),
        t.fontSizePct.toFixed(1),
        t.maxWidthPct.toFixed(0),
        t.color,
        t.bgStyle,
        t.bold ? 1 : 0,
        t.align,
        t.transition,
        t.opacityPct,
        t.zIndex,
        t.fontFamily || '',
        t.fontWeight || '',
        t.italic ? 1 : 0,
        t.underline ? 1 : 0,
        t.letterSpacingPx ?? 0,
        t.lineHeight ?? 1.28,
        t.rotationDeg ?? 0,
        t.bgColor || '',
        t.bgOpacityPct ?? '',
        t.bgRadiusPx ?? '',
        t.bgBorderWidthPx ?? '',
        t.bgBorderColor || '',
        t.strokeWidthPx ?? 0,
        t.strokeColor || '',
        t.shadowEnabled ? 1 : 0,
        t.gradientEnabled ? `${t.gradientFrom}-${t.gradientTo}` : '',
        t.animIn || '',
        t.animOut || '',
        t.animLoop || '',
        t.animSpeed ?? 1,
        t.easing || '',
        t.keyframes?.length || 0,
      ].join(':')
    )
    .join('|');
}

function wrapTextParagraphsForCanvas(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidthPx: number
): string[] {
  const safeMaxW = Math.max(40, maxWidthPx);
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }
    const words = trimmed.split(/\s+/);
    let currentLine = '';
    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(candidate).width <= safeMaxW || !currentLine) {
        currentLine = candidate;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }
  }

  return lines.length > 0 ? lines : [''];
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return `rgba(15,19,24,${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

export interface TextOverlayMeasuredBox {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export function measureTextOverlayCanvasBox(
  ctx: CanvasRenderingContext2D,
  item: StudioTextOverlayItem,
  canvasWidth: number,
  canvasHeight: number
): TextOverlayMeasuredBox {
  const minDim = Math.max(120, Math.min(canvasWidth, canvasHeight));
  const fontSizePx = Math.max(14, Math.round((item.fontSizePct / 100) * minDim));
  const maxBoxW = Math.max(80, (item.maxWidthPct / 100) * canvasWidth);
  const padX = item.bgStyle === 'none' ? fontSizePx * 0.35 : fontSizePx * 0.65;
  const padY = item.bgStyle === 'none' ? fontSizePx * 0.25 : fontSizePx * 0.42;
  const lineHeight = fontSizePx * (item.lineHeight ?? 1.28);
  const weight = item.fontWeight ?? (item.bold ? 700 : 500);
  const stylePrefix = item.italic ? 'italic ' : '';
  const family = resolveFontFamilyCss(item.fontFamily);

  ctx.save();
  ctx.font = `${stylePrefix}${weight} ${fontSizePx}px ${family}`;
  const lines = wrapTextParagraphsForCanvas(ctx, item.text || 'Votre texte', maxBoxW - padX * 2);
  let longestLineW = 0;
  for (const line of lines) {
    longestLineW = Math.max(longestLineW, ctx.measureText(line || ' ').width);
  }
  ctx.restore();

  const boxW = Math.min(maxBoxW, Math.max(fontSizePx * 2.2, longestLineW + padX * 2));
  const boxH = Math.max(lineHeight, lines.length * lineHeight) + padY * 2;
  const cx = (item.xPct / 100) * canvasWidth;
  const cy = (item.yPct / 100) * canvasHeight;

  return {
    id: item.id,
    x: cx - boxW / 2,
    y: cy - boxH / 2,
    w: boxW,
    h: boxH,
  };
}

function applyTextReveal(
  lines: string[],
  animIn: TextOverlayAnimInId | undefined,
  revealProgress: number
): string[] {
  if (revealProgress >= 0.999) return lines;
  if (animIn === 'word_by_word') {
    const allWords = lines.map((l) => l.split(/\s+/).filter(Boolean));
    const total = allWords.reduce((s, w) => s + w.length, 0);
    let remaining = Math.max(0, Math.ceil(total * revealProgress));
    return allWords.map((words) => {
      if (remaining <= 0) return '';
      const take = Math.min(words.length, remaining);
      remaining -= take;
      return words.slice(0, take).join(' ');
    });
  }
  if (animIn === 'line_by_line') {
    const count = Math.max(0, Math.ceil(lines.length * revealProgress));
    return lines.map((l, i) => (i < count ? l : ''));
  }
  if (animIn === 'typewriter' || animIn === 'typing_cursor' || animIn === 'letter_by_letter') {
    const totalChars = lines.reduce((s, l) => s + l.length, 0);
    let remaining = Math.max(0, Math.ceil(totalChars * revealProgress));
    return lines.map((l) => {
      if (remaining <= 0) return '';
      const take = Math.min(l.length, remaining);
      remaining -= take;
      return l.slice(0, take);
    });
  }
  return lines;
}

export function renderTextOverlaysOnCanvas(
  ctx: CanvasRenderingContext2D,
  overlays: StudioTextOverlayItem[],
  currentSec: number,
  canvasWidth: number,
  canvasHeight: number
): TextOverlayMeasuredBox[] {
  if (!Array.isArray(overlays) || overlays.length === 0) return [];

  const sorted = [...overlays].sort((a, b) => a.zIndex - b.zIndex);
  const minDim = Math.max(120, Math.min(canvasWidth, canvasHeight));
  const drawnBoxes: TextOverlayMeasuredBox[] = [];

  for (const item of sorted) {
    if (!item.text || !item.text.trim()) continue;
    const state = resolveTextOverlayFrameState(item, currentSec);
    if (!state.visible || state.opacity <= 0.005) continue;

    const fontSizePx = Math.max(14, Math.round((item.fontSizePct / 100) * minDim));
    const maxBoxW = Math.max(80, (item.maxWidthPct / 100) * canvasWidth);
    const padX = item.bgStyle === 'none' ? fontSizePx * 0.35 : fontSizePx * 0.65;
    const padY = item.bgStyle === 'none' ? fontSizePx * 0.25 : fontSizePx * 0.42;
    const lineHeight = fontSizePx * (item.lineHeight ?? 1.28);
    const weight = item.fontWeight ?? (item.bold ? 700 : 500);
    const stylePrefix = item.italic ? 'italic ' : '';
    const family = resolveFontFamilyCss(item.fontFamily);

    ctx.save();
    ctx.font = `${stylePrefix}${weight} ${fontSizePx}px ${family}`;
    if (typeof (ctx as any).letterSpacing === 'string' && item.letterSpacingPx) {
      (ctx as any).letterSpacing = `${item.letterSpacingPx}px`;
    }

    const rawLines = wrapTextParagraphsForCanvas(ctx, item.text, maxBoxW - padX * 2);
    const lines = applyTextReveal(rawLines, item.animIn, state.revealProgress);

    let longestLineW = 0;
    for (const line of rawLines) {
      longestLineW = Math.max(longestLineW, ctx.measureText(line || ' ').width);
    }

    const boxW = Math.min(maxBoxW, Math.max(fontSizePx * 2.2, longestLineW + padX * 2));
    const boxH = Math.max(lineHeight, rawLines.length * lineHeight) + padY * 2;
    const cx = (state.xPct / 100) * canvasWidth + state.offsetXPx;
    const cy = (state.yPct / 100) * canvasHeight + state.offsetYPx;

    ctx.globalAlpha = state.opacity;
    ctx.translate(cx, cy);
    if (state.rotationDeg && typeof ctx.rotate === 'function') {
      ctx.rotate((state.rotationDeg * Math.PI) / 180);
    }
    if (state.scale !== 1) {
      ctx.scale(state.scale, state.scale);
    }

    const left = -boxW / 2;
    const top = -boxH / 2;

    if (item.bgStyle !== 'none') {
      const radius = item.bgRadiusPx ?? Math.min(18, Math.max(10, fontSizePx * 0.42));
      drawRoundedRectPath(ctx, left, top, boxW, boxH, radius);
      if (item.bgStyle === 'custom') {
        const bgAlpha = Math.max(0, Math.min(1, (item.bgOpacityPct ?? 75) / 100));
        ctx.fillStyle = hexToRgba(item.bgColor || '#0F1318', bgAlpha);
        ctx.fill();
        if ((item.bgBorderWidthPx ?? 0) > 0) {
          ctx.strokeStyle = item.bgBorderColor || 'rgba(255,255,255,0.3)';
          ctx.lineWidth = Math.max(1, item.bgBorderWidthPx || 1);
          ctx.stroke();
        }
      } else if (item.bgStyle === 'dark_pill') {
        ctx.fillStyle = 'rgba(15, 19, 24, 0.72)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.lineWidth = Math.max(1, fontSizePx * 0.04);
        ctx.stroke();
      } else if (item.bgStyle === 'light_pill') {
        ctx.fillStyle = 'rgba(248, 246, 240, 0.92)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
        ctx.lineWidth = Math.max(1, fontSizePx * 0.04);
        ctx.stroke();
      } else if (item.bgStyle === 'accent_pill') {
        ctx.fillStyle = 'rgba(37, 99, 235, 0.9)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.lineWidth = Math.max(1, fontSizePx * 0.04);
        ctx.stroke();
      }
    }

    ctx.textBaseline = 'middle';
    ctx.textAlign = item.align;
    const textX =
      item.align === 'left'
        ? left + padX
        : item.align === 'right'
        ? left + boxW - padX
        : 0;

    let effectiveColor = item.color;
    if (
      item.bgStyle === 'light_pill' &&
      (item.color.toUpperCase() === '#FFFFFF' || item.color.toUpperCase() === '#FFF')
    ) {
      effectiveColor = '#181C1E';
    }

    if (item.shadowEnabled !== false && (item.bgStyle === 'none' || item.shadowEnabled || state.glowBoost > 0)) {
      ctx.shadowColor = state.glowBoost > 0 ? item.color : item.shadowColor || 'rgba(0, 0, 0, 0.65)';
      ctx.shadowBlur = Math.max(4, item.shadowBlurPx ?? fontSizePx * 0.22) + state.glowBoost * 18;
      if ('shadowOffsetX' in ctx) {
        (ctx as any).shadowOffsetX = item.shadowOffsetX ?? 0;
      }
      ctx.shadowOffsetY = item.shadowOffsetY ?? Math.max(1, fontSizePx * 0.06);
    }

    let fillStyle: string | CanvasGradient = effectiveColor;
    if (item.gradientEnabled && typeof ctx.createLinearGradient === 'function') {
      const ang = ((item.gradientAngleDeg ?? 0) * Math.PI) / 180;
      const dx = Math.cos(ang) * (boxW / 2);
      const dy = Math.sin(ang) * (boxH / 2);
      const grad = ctx.createLinearGradient(-dx, -dy, dx, dy);
      grad.addColorStop(0, item.gradientFrom || effectiveColor);
      grad.addColorStop(1, item.gradientTo || '#F59E0B');
      fillStyle = grad;
    }

    ctx.fillStyle = fillStyle;
    const startY = top + padY + lineHeight / 2;
    lines.forEach((line, idx) => {
      if (!line && !(state.showCursor && idx === 0)) return;
      const y = startY + idx * lineHeight;
      const displayLine =
        state.showCursor && idx === Math.max(0, lines.filter((l) => l.length > 0).length - 1)
          ? `${line}|`
          : line;
      if ((item.strokeWidthPx ?? 0) > 0 && typeof ctx.strokeText === 'function') {
        ctx.strokeStyle = item.strokeColor || '#000000';
        ctx.lineWidth = Math.max(1, item.strokeWidthPx || 1);
        ctx.lineJoin = 'round';
        ctx.strokeText(displayLine, textX, y, maxBoxW - padX * 2);
      }
      ctx.fillText(displayLine, textX, y, maxBoxW - padX * 2);

      if (item.underline && displayLine.trim()) {
        const w = Math.min(maxBoxW - padX * 2, ctx.measureText(displayLine).width);
        const ux =
          item.align === 'left'
            ? textX
            : item.align === 'right'
            ? textX - w
            : textX - w / 2;
        ctx.fillRect(ux, y + fontSizePx * 0.42, w, Math.max(1.5, fontSizePx * 0.06));
      }
    });

    ctx.restore();

    drawnBoxes.push({
      id: item.id,
      x: cx - boxW / 2,
      y: cy - boxH / 2,
      w: boxW,
      h: boxH,
    });
  }

  return drawnBoxes;
}
