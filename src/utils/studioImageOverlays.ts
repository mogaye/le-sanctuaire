export type StudioImageOverlayFitMode = 'contain' | 'cover';
export type StudioImageOverlayTransition = 'none' | 'fade' | 'zoom' | 'slide_up';

export interface StudioImageOverlayItem {
  id: string;
  label: string;
  url: string;
  startSec: number;
  durationSec: number;
  xPct: number;
  yPct: number;
  widthPct: number;
  opacityPct: number;
  fitMode: StudioImageOverlayFitMode;
  cornerRadiusPx: number;
  borderWidthPx: number;
  borderColor: string;
  shadowEnabled: boolean;
  rotationDeg: number;
  transition: StudioImageOverlayTransition;
  zIndex: number;
  naturalWidth?: number;
  naturalHeight?: number;
}

export function createImageOverlayId(): string {
  return `imgov_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function clampNum(val: number | undefined, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, val));
}

export function normalizeImageOverlayItem(
  raw: Partial<StudioImageOverlayItem> & { url: string },
  maxTimelineSec?: number
): StudioImageOverlayItem {
  const minDur = 0.2;
  const rawStart = clampNum(raw.startSec, 0, 36000, 0);
  const rawDur = clampNum(raw.durationSec, minDur, 36000, 4);

  let startSec = rawStart;
  let durationSec = rawDur;
  if (typeof maxTimelineSec === 'number' && Number.isFinite(maxTimelineSec) && maxTimelineSec > minDur) {
    startSec = Math.min(Math.max(0, maxTimelineSec - minDur), rawStart);
    const maxAvail = Math.max(minDur, maxTimelineSec - startSec);
    durationSec = Math.min(maxAvail, rawDur);
  }

  const fitMode: StudioImageOverlayFitMode = raw.fitMode === 'cover' ? 'cover' : 'contain';
  const transition: StudioImageOverlayTransition =
    raw.transition === 'none' ||
    raw.transition === 'zoom' ||
    raw.transition === 'slide_up'
      ? raw.transition
      : 'fade';

  return {
    id: raw.id || createImageOverlayId(),
    label: (raw.label || 'Image').trim() || 'Image',
    url: raw.url,
    startSec: Number(startSec.toFixed(3)),
    durationSec: Number(durationSec.toFixed(3)),
    xPct: Number(clampNum(raw.xPct, 0, 100, 50).toFixed(1)),
    yPct: Number(clampNum(raw.yPct, 0, 100, 50).toFixed(1)),
    widthPct: Number(clampNum(raw.widthPct, 8, 100, 52).toFixed(1)),
    opacityPct: Math.round(clampNum(raw.opacityPct, 5, 100, 100)),
    fitMode,
    cornerRadiusPx: Math.round(clampNum(raw.cornerRadiusPx, 0, 120, 18)),
    borderWidthPx: Math.round(clampNum(raw.borderWidthPx, 0, 20, 0)),
    borderColor: typeof raw.borderColor === 'string' && raw.borderColor.trim() ? raw.borderColor : '#FFFFFF',
    shadowEnabled: raw.shadowEnabled !== false,
    rotationDeg: Math.round(clampNum(raw.rotationDeg, -45, 45, 0)),
    transition,
    zIndex: Math.round(clampNum(raw.zIndex, 1, 999, 1)),
    naturalWidth:
      typeof raw.naturalWidth === 'number' && raw.naturalWidth > 0 ? raw.naturalWidth : undefined,
    naturalHeight:
      typeof raw.naturalHeight === 'number' && raw.naturalHeight > 0 ? raw.naturalHeight : undefined,
  };
}

export function createImageOverlayItem(
  params: {
    url: string;
    label?: string;
    startSec?: number;
    durationSec?: number;
    maxTimelineSec?: number;
  } & Partial<StudioImageOverlayItem>
): StudioImageOverlayItem {
  return normalizeImageOverlayItem(
    {
      id: createImageOverlayId(),
      label: params.label || 'Image',
      url: params.url,
      startSec: params.startSec ?? 0,
      durationSec: params.durationSec ?? 5,
      xPct: params.xPct ?? 50,
      yPct: params.yPct ?? 50,
      widthPct: params.widthPct ?? 54,
      opacityPct: params.opacityPct ?? 100,
      fitMode: params.fitMode ?? 'contain',
      cornerRadiusPx: params.cornerRadiusPx ?? 18,
      borderWidthPx: params.borderWidthPx ?? 0,
      borderColor: params.borderColor ?? '#FFFFFF',
      shadowEnabled: params.shadowEnabled ?? true,
      rotationDeg: params.rotationDeg ?? 0,
      transition: params.transition ?? 'fade',
      zIndex: params.zIndex ?? 1,
      naturalWidth: params.naturalWidth,
      naturalHeight: params.naturalHeight,
    },
    params.maxTimelineSec
  );
}

export function computeImageOverlaySignature(overlays: StudioImageOverlayItem[]): string {
  if (!Array.isArray(overlays) || overlays.length === 0) return 'noimgov';
  return overlays
    .map(
      (o) =>
        `${o.id}:${o.url.slice(0, 48)}:${o.url.length}:${o.startSec.toFixed(2)}-${o.durationSec.toFixed(2)}@${o.xPct.toFixed(1)},${o.yPct.toFixed(1)}w${o.widthPct.toFixed(1)}:o${o.opacityPct}:${o.fitMode}:r${o.cornerRadiusPx}:b${o.borderWidthPx}${o.borderColor}:s${o.shadowEnabled ? 1 : 0}:rot${o.rotationDeg}:${o.transition}:z${o.zIndex}`
    )
    .join('|');
}

export interface ImageOverlayFrameState {
  alpha: number;
  scaleMultiplier: number;
  translateYRatio: number;
}

export function resolveImageOverlayFrameState(
  item: StudioImageOverlayItem,
  currentSec: number
): ImageOverlayFrameState | null {
  const start = Math.max(0, item.startSec || 0);
  const dur = Math.max(0.05, item.durationSec || 0.05);
  const end = start + dur;
  if (!Number.isFinite(currentSec) || currentSec < start || currentSec >= end) {
    return null;
  }

  const baseAlpha = Math.max(0.05, Math.min(1, (item.opacityPct ?? 100) / 100));
  if (item.transition === 'none') {
    return {
      alpha: baseAlpha,
      scaleMultiplier: 1,
      translateYRatio: 0,
    };
  }

  const transDur = Math.min(0.28, dur * 0.25);
  const elapsed = currentSec - start;
  const remaining = end - currentSec;
  let env = 1;
  if (transDur > 0.01) {
    if (elapsed < transDur) {
      env = Math.max(0, Math.min(1, elapsed / transDur));
    } else if (remaining < transDur) {
      env = Math.max(0, Math.min(1, remaining / transDur));
    }
  }
  const eased = env * env * (3 - 2 * env);

  if (item.transition === 'zoom') {
    return {
      alpha: baseAlpha * eased,
      scaleMultiplier: 0.86 + 0.14 * eased,
      translateYRatio: 0,
    };
  }

  if (item.transition === 'slide_up') {
    return {
      alpha: baseAlpha * eased,
      scaleMultiplier: 1,
      translateYRatio: (1 - eased) * 0.06,
    };
  }

  // 'fade'
  return {
    alpha: baseAlpha * eased,
    scaleMultiplier: 1,
    translateYRatio: 0,
  };
}

function traceRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
): void {
  const r = Math.max(0, Math.min(radius, Math.min(w, h) / 2));
  ctx.beginPath();
  if (r <= 0.5) {
    ctx.rect(x, y, w, h);
    return;
  }
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function renderImageOverlaysOnCanvas(
  ctx: CanvasRenderingContext2D,
  overlays: StudioImageOverlayItem[] | undefined | null,
  imageMap: Map<string, HTMLImageElement> | undefined | null,
  currentSec: number,
  canvasWidth: number,
  canvasHeight: number
): void {
  if (!Array.isArray(overlays) || overlays.length === 0 || !imageMap) return;

  const sorted = overlays
    .map((item, idx) => ({ item, idx }))
    .sort((a, b) => (a.item.zIndex - b.item.zIndex) || (a.idx - b.idx));

  for (const { item } of sorted) {
    const frame = resolveImageOverlayFrameState(item, currentSec);
    if (!frame) continue;

    const img = imageMap.get(item.url);
    if (!img || !img.complete || img.naturalWidth <= 0 || img.naturalHeight <= 0) {
      continue;
    }

    const natW = img.naturalWidth;
    const natH = img.naturalHeight;
    const natRatio = natW / natH;

    let boxW: number;
    let boxH: number;

    if (item.fitMode === 'cover' && item.widthPct >= 98) {
      boxW = canvasWidth * (item.widthPct / 100);
      boxH = canvasHeight * (item.widthPct / 100);
    } else if (item.fitMode === 'cover') {
      boxW = canvasWidth * (item.widthPct / 100);
      boxH = Math.min(canvasHeight * 0.92, boxW / Math.max(0.45, Math.min(1.8, natRatio)));
    } else {
      boxW = canvasWidth * (item.widthPct / 100);
      boxH = boxW / natRatio;
      const maxH = canvasHeight * 0.92;
      if (boxH > maxH) {
        const shrink = maxH / boxH;
        boxH = maxH;
        boxW *= shrink;
      }
    }

    const centerX = (item.xPct / 100) * canvasWidth;
    const centerY = (item.yPct / 100) * canvasHeight + frame.translateYRatio * canvasHeight;

    ctx.save();
    ctx.globalAlpha = frame.alpha;
    ctx.translate(centerX, centerY);
    if (item.rotationDeg) {
      ctx.rotate((item.rotationDeg * Math.PI) / 180);
    }
    if (frame.scaleMultiplier !== 1) {
      ctx.scale(frame.scaleMultiplier, frame.scaleMultiplier);
    }

    const left = -boxW / 2;
    const top = -boxH / 2;
    const scaleRadius = Math.max(1, canvasWidth / 1080);
    const radius = item.widthPct >= 99 && item.fitMode === 'cover' ? 0 : item.cornerRadiusPx * scaleRadius;

    if (item.shadowEnabled && !(item.widthPct >= 99 && item.fitMode === 'cover')) {
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.36)';
      ctx.shadowBlur = 24 * scaleRadius;
      ctx.shadowOffsetY = 8 * scaleRadius;
      traceRoundedRectPath(ctx, left, top, boxW, boxH, radius);
      ctx.fillStyle = 'rgba(0,0,0,0.01)';
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    traceRoundedRectPath(ctx, left, top, boxW, boxH, radius);
    ctx.clip();

    if (item.fitMode === 'cover') {
      const boxRatio = boxW / Math.max(1, boxH);
      let drawW = boxW;
      let drawH = boxH;
      let drawX = left;
      let drawY = top;
      if (natRatio > boxRatio) {
        drawH = boxH;
        drawW = boxH * natRatio;
        drawX = left - (drawW - boxW) / 2;
      } else {
        drawW = boxW;
        drawH = boxW / natRatio;
        drawY = top - (drawH - boxH) / 2;
      }
      ctx.drawImage(img, drawX, drawY, drawW, drawH);
    } else {
      ctx.drawImage(img, left, top, boxW, boxH);
    }
    ctx.restore();

    if (item.borderWidthPx > 0) {
      ctx.save();
      traceRoundedRectPath(ctx, left, top, boxW, boxH, radius);
      ctx.lineWidth = item.borderWidthPx * scaleRadius;
      ctx.strokeStyle = item.borderColor || '#FFFFFF';
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }
}
