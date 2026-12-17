export type TextOverlayTransitionId = 'none' | 'fade' | 'zoom' | 'slide_up';

export type TextOverlayBgStyleId =
  | 'none'
  | 'dark_pill'
  | 'light_pill'
  | 'accent_pill';

export type TextOverlayAlignId = 'center' | 'left' | 'right';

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
  /** Hex color, e.g. #FFFFFF */
  color: string;
  bgStyle: TextOverlayBgStyleId;
  bold: boolean;
  align: TextOverlayAlignId;
  transition: TextOverlayTransitionId;
  opacityPct: number;
  zIndex: number;
}

export interface StudioTextOverlayFrameState {
  visible: boolean;
  opacity: number;
  scale: number;
  offsetYPx: number;
}

export function createTextOverlayId(): string {
  return `txt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function clampTextOverlayPct(val: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Number(val.toFixed(2))));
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
    item.bgStyle === 'accent_pill'
      ? item.bgStyle
      : 'dark_pill';

  const align: TextOverlayAlignId =
    item.align === 'left' || item.align === 'right' ? item.align : 'center';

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
    return { visible: false, opacity: 0, scale: 1, offsetYPx: 0 };
  }

  const baseOpacity = Math.max(0, Math.min(1, item.opacityPct / 100));
  if (item.transition === 'none') {
    return { visible: true, opacity: baseOpacity, scale: 1, offsetYPx: 0 };
  }

  const fadeDur = Math.min(0.32, dur * 0.25);
  const elapsed = currentSec - start;
  const remaining = end - currentSec;

  let env = 1;
  if (fadeDur > 0.01) {
    if (elapsed < fadeDur) {
      env = Math.max(0, Math.min(1, elapsed / fadeDur));
    } else if (remaining < fadeDur) {
      env = Math.max(0, Math.min(1, remaining / fadeDur));
    }
  }

  const eased = env * env * (3 - 2 * env);

  if (item.transition === 'zoom') {
    return {
      visible: true,
      opacity: baseOpacity * eased,
      scale: 0.88 + 0.12 * eased,
      offsetYPx: 0,
    };
  }

  if (item.transition === 'slide_up') {
    return {
      visible: true,
      opacity: baseOpacity * eased,
      scale: 1,
      offsetYPx: (1 - eased) * 26,
    };
  }

  return {
    visible: true,
    opacity: baseOpacity * eased,
    scale: 1,
    offsetYPx: 0,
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
  const lineHeight = fontSizePx * 1.28;

  ctx.save();
  ctx.font = `${item.bold ? '700' : '500'} ${fontSizePx}px "Inter", "Segoe UI", system-ui, sans-serif`;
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
    const lineHeight = fontSizePx * 1.28;

    ctx.save();
    ctx.font = `${item.bold ? '700' : '500'} ${fontSizePx}px "Inter", "Segoe UI", system-ui, sans-serif`;
    const lines = wrapTextParagraphsForCanvas(ctx, item.text, maxBoxW - padX * 2);
    let longestLineW = 0;
    for (const line of lines) {
      longestLineW = Math.max(longestLineW, ctx.measureText(line || ' ').width);
    }

    const boxW = Math.min(maxBoxW, Math.max(fontSizePx * 2.2, longestLineW + padX * 2));
    const boxH = Math.max(lineHeight, lines.length * lineHeight) + padY * 2;
    const cx = (item.xPct / 100) * canvasWidth;
    const cy = (item.yPct / 100) * canvasHeight + state.offsetYPx;

    ctx.globalAlpha = state.opacity;
    ctx.translate(cx, cy);
    if (state.scale !== 1) {
      ctx.scale(state.scale, state.scale);
    }

    const left = -boxW / 2;
    const top = -boxH / 2;

    if (item.bgStyle !== 'none') {
      const radius = Math.min(18, Math.max(10, fontSizePx * 0.42));
      drawRoundedRectPath(ctx, left, top, boxW, boxH, radius);
      if (item.bgStyle === 'dark_pill') {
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

    if (item.bgStyle === 'none') {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
      ctx.shadowBlur = Math.max(4, fontSizePx * 0.22);
      ctx.shadowOffsetY = Math.max(1, fontSizePx * 0.06);
    }

    ctx.fillStyle = effectiveColor;
    const startY = top + padY + lineHeight / 2;
    lines.forEach((line, idx) => {
      if (!line) return;
      ctx.fillText(line, textX, startY + idx * lineHeight, maxBoxW - padX * 2);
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
