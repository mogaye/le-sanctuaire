import {
  ContinuousTimeline,
  StudioAyahItem,
  wrapTextLines,
} from './mobileVideoStudioUtils';
import {
  VideoCanvasRenderOptions,
  drawMandatoryBottomWatermark,
  getEffectiveResScale,
  renderVideoBackgroundLayer,
} from './canvasVideoRenderer';
import {
  DEFAULT_VOICE_NOTE_CONFIG,
  VoiceNoteConfig,
  VoiceNoteFontStyle,
  VoiceNoteThemePreset,
  formatVoiceNoteElapsedTime,
  getVoiceNoteThemePreset,
  normalizeVoiceNoteConfig,
  resampleWaveformPeaks,
  resolveActiveQuranVoiceVerse,
} from './voiceNoteUtils';

export interface VoiceNoteCanvasRenderConfig {
  voiceNote: VoiceNoteConfig;
  peaks: number[];
  durationSec: number;
  paceMultiplier: number;
  quranAyahs?: StudioAyahItem[];
  surahName?: string;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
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

function formatPacePillLabel(paceMultiplier: number): string {
  const safe = Number.isFinite(paceMultiplier) && paceMultiplier > 0 ? paceMultiplier : 1;
  const rounded = Number(safe.toFixed(2));
  return `${rounded}x`;
}

function getLatinFontFamily(fontStyle: VoiceNoteFontStyle): string {
  if (fontStyle === 'serif') {
    return "'Playfair Display', Georgia, 'Times New Roman', serif";
  }
  if (fontStyle === 'rounded') {
    return "'Nunito', 'Quicksand', 'Plus Jakarta Sans', system-ui, sans-serif";
  }
  return "'Plus Jakarta Sans', system-ui, sans-serif";
}

function drawVoiceNoteBackground(
  ctx: CanvasRenderingContext2D,
  theme: VoiceNoteThemePreset,
  width: number,
  height: number,
  currentSec: number,
  opts: VideoCanvasRenderOptions,
  useMediaBackdrop: boolean
) {
  if (useMediaBackdrop) {
    renderVideoBackgroundLayer(ctx, currentSec, {
      ...opts,
      isLightSurface: !theme.isDark,
      bgSurfaceColor: opts.bgSurfaceColor || theme.bgColor,
    });
    return;
  }

  if (theme.bgGradientTo) {
    const bgGrad = ctx.createLinearGradient(0, 0, width * 0.25, height);
    bgGrad.addColorStop(0, theme.bgColor);
    bgGrad.addColorStop(1, theme.bgGradientTo);
    ctx.fillStyle = bgGrad;
  } else {
    ctx.fillStyle = theme.bgColor;
  }
  ctx.fillRect(0, 0, width, height);

  if (theme.radialGlowColor) {
    const rad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.42,
      Math.min(width, height) * 0.06,
      width * 0.5,
      height * 0.48,
      Math.max(width, height) * 0.72
    );
    rad.addColorStop(0, theme.radialGlowColor);
    rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, width, height);
  }
}

interface TextBlockMeasure {
  kind: 'arabic' | 'phonetics' | 'french' | 'message';
  lines: string[];
  fontPx: number;
  lineH: number;
  fontString: string;
  color: string;
  gapAfter: number;
  isRtl?: boolean;
}

export function renderVoiceNoteCanvasFrame(
  ctx: CanvasRenderingContext2D,
  config: VoiceNoteCanvasRenderConfig,
  timeline: ContinuousTimeline,
  currentSec: number,
  opts: VideoCanvasRenderOptions
): void {
  const { width, height } = opts;
  const resScale = getEffectiveResScale(width, height);
  const isLandscape = width > height;
  const isPortrait = height > width;
  const textScaleMult =
    opts.textScale === 'compact' ? 0.88 : opts.textScale === 'grand' ? 1.12 : 1.0;
  const scaleFactor = resScale * textScaleMult;

  const vn = normalizeVoiceNoteConfig(config.voiceNote || DEFAULT_VOICE_NOTE_CONFIG);
  const theme = getVoiceNoteThemePreset(vn.themeId);
  const accentColor = vn.accentColor || theme.defaultAccentColor;
  const latinFamily = getLatinFontFamily(vn.fontStyle);
  const hasVisualMedia = Boolean(
    opts.bgVideo ||
      opts.bgImage ||
      (opts.bgSlideshowImages && opts.bgSlideshowImages.length > 0)
  );
  const useMediaBackdrop =
    vn.backdropMode === 'theme'
      ? false
      : vn.backdropMode === 'media'
      ? true
      : Boolean(theme.isPhotoBackdrop) || hasVisualMedia;
  const isBorderlessPhoto = Boolean(useMediaBackdrop && vn.cardStyle === 'none');
  const needsBackdropShadow = isBorderlessPhoto;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // 1. Background rendering
  drawVoiceNoteBackground(ctx, theme, width, height, currentSec, opts, useMediaBackdrop);

  // 2. Responsive geometry across 16:9, 9:16, and 1:1
  const bottomReserve = Math.round(
    (opts.logoImage ? (isPortrait ? 128 : 110) : opts.showWatermark !== false ? 86 : 36) * resScale
  );
  const topReserve = Math.round((isPortrait ? 80 : 42) * resScale);
  const usableH = Math.max(200, height - topReserve - bottomReserve);

  const isEditorialHero = vn.layoutStyle === 'editorial_hero';
  const isCompactBottom = vn.layoutStyle === 'compact_bottom';
  const isMinimal = vn.layoutStyle === 'centered_minimal';

  const msgMaxW = Math.round(
    width * (isLandscape ? 0.76 : isPortrait ? 0.86 : 0.84)
  );
  const playerW = Math.round(
    width * (isLandscape ? (isMinimal ? 0.6 : 0.68) : isPortrait ? 0.86 : 0.82)
  );

  // Determine Quran active verse if audioSource === 'quran'
  const isQuranMode = vn.audioSource === 'quran';
  const { ayah: activeAyah } = isQuranMode
    ? resolveActiveQuranVoiceVerse(config.quranAyahs, timeline, currentSec)
    : { ayah: null };
  const useQuranVerseDisplay = isQuranMode && vn.quranDisplayMode === 'verses' && Boolean(activeAyah);

  // Measure Header
  const rawHeader = (vn.headerLabel || '').trim();
  const autoQuranHeader =
    useQuranVerseDisplay && activeAyah && config.surahName
      ? `${config.surahName.toUpperCase()} • VERSET ${activeAyah.num}`
      : '';
  const headerText =
    rawHeader.toUpperCase() === 'TODAY' && autoQuranHeader
      ? autoQuranHeader
      : rawHeader.toUpperCase();
  const headerFontPx = Math.round(13.5 * scaleFactor);
  const headerFont = `600 ${headerFontPx}px ${latinFamily}`;
  const hasHeader = headerText.length > 0;

  // Measure text blocks (either Quran synchronized verse OR custom message)
  const textBlocks: TextBlockMeasure[] = [];
  const maxTextBudgetH = usableH * (isCompactBottom ? 0.34 : isLandscape ? 0.44 : 0.48);

  if (useQuranVerseDisplay && activeAyah) {
    const showAr = vn.showQuranArabic && Boolean(activeAyah.ar?.trim());
    const showTr = vn.showQuranPhonetics && Boolean(activeAyah.tr?.trim());
    const showFr = vn.showQuranFrench && Boolean(activeAyah.fr?.trim());
    const activeLangCount = (showAr ? 1 : 0) + (showTr ? 1 : 0) + (showFr ? 1 : 0);
    const multiLangShrink = activeLangCount >= 3 ? 0.84 : activeLangCount === 2 ? 0.92 : 1;

    for (let shrinkStep = 0; shrinkStep < 6; shrinkStep++) {
      const stepFactor = (1 - shrinkStep * 0.1) * multiLangShrink;
      textBlocks.length = 0;

      if (showAr) {
        const arPx = Math.max(Math.round(20 * resScale), Math.round((isLandscape ? 36 : 33) * scaleFactor * stepFactor));
        const arLH = Math.round(arPx * 1.48);
        const fontStr = `700 ${arPx}px 'Amiri', 'Scheherazade New', serif`;
        ctx.font = fontStr;
        const lines = wrapTextLines(activeAyah.ar.trim(), msgMaxW, (t) => ctx.measureText(t).width);
        textBlocks.push({
          kind: 'arabic',
          lines,
          fontPx: arPx,
          lineH: arLH,
          fontString: fontStr,
          color: theme.messageColor,
          gapAfter: showTr || showFr ? Math.round(10 * scaleFactor) : 0,
          isRtl: true,
        });
      }

      if (showTr) {
        const trPx = Math.max(Math.round(13 * resScale), Math.round((isLandscape ? 19 : 17.5) * scaleFactor * stepFactor));
        const trLH = Math.round(trPx * 1.38);
        const fontStr = `italic 500 ${trPx}px ${latinFamily}`;
        ctx.font = fontStr;
        const lines = wrapTextLines(activeAyah.tr.trim(), msgMaxW, (t) => ctx.measureText(t).width);
        textBlocks.push({
          kind: 'phonetics',
          lines,
          fontPx: trPx,
          lineH: trLH,
          fontString: fontStr,
          color: theme.transcriptColor,
          gapAfter: showFr ? Math.round(9 * scaleFactor) : 0,
        });
      }

      if (showFr) {
        const frPx = Math.max(Math.round(14 * resScale), Math.round((isLandscape ? 21 : 19) * scaleFactor * stepFactor));
        const frLH = Math.round(frPx * 1.38);
        const fontStr = `500 ${frPx}px ${latinFamily}`;
        ctx.font = fontStr;
        const lines = wrapTextLines(activeAyah.fr.trim(), msgMaxW, (t) => ctx.measureText(t).width);
        textBlocks.push({
          kind: 'french',
          lines,
          fontPx: frPx,
          lineH: frLH,
          fontString: fontStr,
          color: theme.messageColor,
          gapAfter: 0,
        });
      }

      const measuredH = textBlocks.reduce(
        (acc, b) => acc + b.lines.length * b.lineH + b.gapAfter,
        0
      );
      if (measuredH <= maxTextBudgetH || shrinkStep === 5) {
        break;
      }
    }
  } else {
    const rawMessage = (vn.messageText || '').trim();
    if (rawMessage) {
      const heroBoost = isEditorialHero ? 1.18 : 1.0;
      const baseMsgPx = Math.round(
        (isLandscape ? 29 : isPortrait ? 25 : 27) * scaleFactor * heroBoost
      );
      const minMsgPx = Math.round(15.5 * resScale);
      for (let step = 0; step < 6; step++) {
        const msgPx = Math.max(minMsgPx, Math.round(baseMsgPx * (1 - step * 0.1)));
        const msgLH = Math.round(msgPx * 1.36);
        const fontStr = `${isEditorialHero ? '600' : '500'} ${msgPx}px ${latinFamily}`;
        ctx.font = fontStr;
        const msgLines = wrapTextLines(rawMessage, msgMaxW, (t) => ctx.measureText(t).width);
        textBlocks.length = 0;
        textBlocks.push({
          kind: 'message',
          lines: msgLines,
          fontPx: msgPx,
          lineH: msgLH,
          fontString: fontStr,
          color: theme.messageColor,
          gapAfter: 0,
        });
        if (msgLines.length * msgLH <= maxTextBudgetH || msgPx <= minMsgPx) {
          break;
        }
      }
    }
  }

  const totalTextH = textBlocks.reduce(
    (acc, b) => acc + b.lines.length * b.lineH + b.gapAfter,
    0
  );

  // Player row metrics
  const playerRowH = Math.round((isLandscape ? 58 : 54) * scaleFactor);
  const transcriptText = vn.showTranscriptLabel ? (vn.transcriptLabel || '').trim() : '';
  const hasTranscript = transcriptText.length > 0;
  const transcriptFontPx = Math.round(17 * scaleFactor);
  const transcriptGapY = hasTranscript ? Math.round(12 * scaleFactor) : 0;
  const transcriptH = hasTranscript ? Math.round(transcriptFontPx * 1.25) : 0;
  const playerBlockH = playerRowH + transcriptGapY + transcriptH;

  // Optional footer
  const footerText = (vn.footerLabel || '').trim();
  const hasFooter = footerText.length > 0;
  const footerFontPx = Math.round(13.5 * scaleFactor);
  const footerGapY = hasFooter ? Math.round(24 * scaleFactor) : 0;
  const footerH = hasFooter ? Math.round(footerFontPx * 1.3) : 0;

  // Vertical spacing between blocks
  const headerGapY = hasHeader ? Math.round((isLandscape ? 18 : 22) * scaleFactor) : 0;
  const headerH = hasHeader ? Math.round(headerFontPx * 1.25) : 0;
  const msgToPlayerGapY =
    totalTextH > 0 ? Math.round((isLandscape ? 26 : 28) * scaleFactor) : 0;

  const totalContentH =
    headerH +
    headerGapY +
    totalTextH +
    msgToPlayerGapY +
    playerBlockH +
    footerGapY +
    footerH;

  const stageCenterY = isCompactBottom
    ? height - bottomReserve - Math.round(30 * resScale) - totalContentH / 2
    : topReserve + usableH / 2;
  let yCursor = Math.max(topReserve, Math.round(stageCenterY - totalContentH / 2));

  // Optional subtle backdrop ONLY if user explicitly picked 'frosted' or 'soft_card' (never forced border/contour)
  if (vn.cardStyle === 'frosted' || vn.cardStyle === 'soft_card') {
    const cardPadX = Math.round(28 * resScale);
    const cardPadY = Math.round(24 * resScale);
    const cardW = Math.min(
      width - Math.round(28 * resScale),
      Math.max(msgMaxW, playerW) + cardPadX * 2
    );
    const cardH = totalContentH + cardPadY * 2;
    const cardX = Math.round((width - cardW) / 2);
    const cardY = Math.round(yCursor - cardPadY);

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
    ctx.shadowBlur = Math.round(24 * resScale);
    ctx.shadowOffsetY = Math.round(8 * resScale);
    ctx.fillStyle =
      vn.cardStyle === 'frosted' ? theme.frostedBgColor : theme.softCardBgColor;
    drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, Math.round(24 * resScale));
    ctx.fill();
    ctx.restore();
  }

  const applyLegibilityShadow = (enable: boolean) => {
    if (enable) {
      ctx.shadowColor = theme.isDark ? 'rgba(0, 0, 0, 0.72)' : 'rgba(255, 255, 255, 0.85)';
      ctx.shadowBlur = Math.round(12 * resScale);
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = Math.round(2 * resScale);
    } else {
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
    }
  };

  const centerX = width / 2;

  // Draw Header
  if (hasHeader) {
    ctx.save();
    applyLegibilityShadow(needsBackdropShadow);
    ctx.font = headerFont;
    ctx.fillStyle = theme.headerColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(headerText, centerX, yCursor + headerH / 2);
    ctx.restore();
    yCursor += headerH + headerGapY;
  }

  // Draw Message or Synchronized Quran Verses
  if (textBlocks.length > 0) {
    for (const block of textBlocks) {
      ctx.save();
      applyLegibilityShadow(needsBackdropShadow);
      ctx.font = block.fontString;
      ctx.fillStyle = block.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (block.isRtl) {
        (ctx as any).direction = 'rtl';
      }
      for (let i = 0; i < block.lines.length; i++) {
        ctx.fillText(block.lines[i], centerX, yCursor + i * block.lineH + block.lineH / 2);
      }
      ctx.restore();
      yCursor += block.lines.length * block.lineH + block.gapAfter;
    }
    yCursor += msgToPlayerGapY;
  }

  // Draw Voice Note Player Block
  const playerLeft = Math.round((width - playerW) / 2);
  const playerRight = playerLeft + playerW;
  const barThickness = Math.max(3, Math.round(4.5 * resScale));
  const barTop = yCursor + Math.round(4 * resScale);
  const barBottom = yCursor + playerBlockH - Math.round(2 * resScale);

  // Left vertical accent bar
  ctx.save();
  if (theme.neonGlow) {
    ctx.shadowColor = accentColor;
    ctx.shadowBlur = Math.round(16 * resScale);
  } else if (needsBackdropShadow) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = Math.round(8 * resScale);
  }
  ctx.fillStyle = accentColor;
  drawRoundedRectPath(
    ctx,
    playerLeft,
    barTop,
    barThickness,
    Math.max(20, barBottom - barTop),
    barThickness / 2
  );
  ctx.fill();
  ctx.restore();

  const rowCenterY = yCursor + playerRowH / 2;
  const innerLeft = playerLeft + barThickness + Math.round((isLandscape ? 20 : 16) * resScale);

  // Pause Icon `||`
  const pauseBarW = Math.max(3, Math.round(4.5 * resScale));
  const pauseBarH = Math.round(22 * scaleFactor);
  const pauseGap = Math.max(3, Math.round(5 * resScale));
  const pauseY = Math.round(rowCenterY - pauseBarH / 2);

  ctx.save();
  if (theme.neonGlow) {
    ctx.shadowColor = accentColor;
    ctx.shadowBlur = Math.round(12 * resScale);
  } else if (needsBackdropShadow) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = Math.round(8 * resScale);
  }
  ctx.fillStyle = accentColor;
  drawRoundedRectPath(ctx, innerLeft, pauseY, pauseBarW, pauseBarH, pauseBarW / 2);
  ctx.fill();
  drawRoundedRectPath(
    ctx,
    innerLeft + pauseBarW + pauseGap,
    pauseY,
    pauseBarW,
    pauseBarH,
    pauseBarW / 2
  );
  ctx.fill();
  ctx.restore();

  const pauseRight = innerLeft + pauseBarW * 2 + pauseGap;

  // Measure right-side controls: Speed Pill (`1x`) + Elapsed Time (`0:01`)
  const totalDurSec =
    timeline?.totalDurationSec > 0
      ? timeline.totalDurationSec
      : config.durationSec > 0
      ? config.durationSec
      : 12;
  const clampedTimeSec = Math.max(0, Math.min(totalDurSec, currentSec));
  const elapsedFormatted = formatVoiceNoteElapsedTime(clampedTimeSec);
  const sampleTimerStr =
    totalDurSec >= 3600 ? '0:00:00' : totalDurSec >= 600 ? '00:00' : '0:00';

  const timerFontPx = Math.round(17 * scaleFactor);
  const timerFont = `500 ${timerFontPx}px ${latinFamily}`;
  ctx.font = timerFont;
  const timerReserveW = Math.ceil(
    Math.max(ctx.measureText(sampleTimerStr).width, ctx.measureText(elapsedFormatted).width)
  );
  const timerX = playerRight - Math.round(4 * resScale);

  const speedRightEdge = timerX - timerReserveW - Math.round(12 * resScale);
  let waveRightEdge = speedRightEdge;

  if (vn.showSpeedBadge) {
    const speedLabel = formatPacePillLabel(config.paceMultiplier);
    const speedFontPx = Math.round(15 * scaleFactor);
    const speedFont = `600 ${speedFontPx}px ${latinFamily}`;
    ctx.font = speedFont;
    const speedTextW = ctx.measureText(speedLabel).width;
    const pillPadX = Math.round(12 * scaleFactor);
    const pillW = Math.round(speedTextW + pillPadX * 2);
    const pillH = Math.round(30 * scaleFactor);
    const pillX = Math.round(speedRightEdge - pillW);
    const pillY = Math.round(rowCenterY - pillH / 2);

    ctx.fillStyle = theme.speedPillBg;
    drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, Math.round(10 * scaleFactor));
    ctx.fill();

    ctx.fillStyle = theme.speedPillText;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(speedLabel, pillX + pillW / 2, rowCenterY + Math.round(0.5 * resScale));

    waveRightEdge = pillX - Math.round(14 * resScale);
  } else {
    waveRightEdge = timerX - timerReserveW - Math.round(14 * resScale);
  }

  // Draw Elapsed Timer
  ctx.save();
  applyLegibilityShadow(needsBackdropShadow);
  ctx.font = timerFont;
  ctx.fillStyle = theme.timerColor;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(elapsedFormatted, timerX, rowCenterY + Math.round(0.5 * resScale));
  ctx.restore();

  // Draw Live Audio Waveform across 5 distinct wave styles
  const waveLeft = pauseRight + Math.round((isLandscape ? 18 : 14) * resScale);
  const availableWaveW = Math.max(80, waveRightEdge - waveLeft);

  const isDense = vn.waveStyle === 'dense_eq';
  const isDots = vn.waveStyle === 'dots';
  const isBlocks = vn.waveStyle === 'blocks';
  const isMirrorLine = vn.waveStyle === 'mirror_line';

  const waveBarW = isDense
    ? Math.max(2, Math.round(2.4 * resScale))
    : isDots
    ? Math.max(3, Math.round(5.5 * resScale))
    : isBlocks
    ? Math.max(4, Math.round(6.5 * resScale))
    : Math.max(2, Math.round(3.8 * resScale));
  const waveGap = isDense
    ? Math.max(1.5, Math.round(2.4 * resScale))
    : isDots
    ? Math.max(3, Math.round(5 * resScale))
    : isBlocks
    ? Math.max(2, Math.round(3.5 * resScale))
    : Math.max(2, Math.round(4.4 * resScale));

  const stepPx = waveBarW + waveGap;
  const maxBarsCap = isDense ? 88 : 64;
  const barCount = Math.max(
    16,
    Math.min(maxBarsCap, Math.floor((availableWaveW + waveGap) / stepPx))
  );
  const totalWaveUsedW = barCount * waveBarW + (barCount - 1) * waveGap;
  const waveStartX = Math.round(waveLeft + Math.max(0, (availableWaveW - totalWaveUsedW) / 2));

  const resampledPeaks = resampleWaveformPeaks(config.peaks, barCount);
  const progress = totalDurSec > 0 ? Math.max(0, Math.min(1, clampedTimeSec / totalDurSec)) : 0;
  const playheadFloat = progress * (barCount - 1);
  const activeIdx = Math.floor(playheadFloat);
  const activeFrac = Math.max(0, Math.min(1, playheadFloat - activeIdx));
  const isActivelyMoving = clampedTimeSec > 0.01 && clampedTimeSec < totalDurSec - 0.01;

  const minBarH = Math.max(5, Math.round(6 * scaleFactor));
  const maxBarH = Math.round((isDense ? 42 : 38) * scaleFactor);

  if (isMirrorLine) {
    // Fluid symmetrical ribbon waveform (split cleanly at playhead)
    const drawMirrorCurve = (clipRightX: number, fillCol: string, useGlow: boolean) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(waveStartX - 4, rowCenterY - maxBarH, clipRightX - waveStartX + 4, maxBarH * 2);
      ctx.clip();
      if (useGlow) {
        ctx.shadowColor = accentColor;
        ctx.shadowBlur = Math.round(12 * resScale);
      }
      ctx.beginPath();
      for (let i = 0; i < barCount; i++) {
        const px = waveStartX + (i / Math.max(1, barCount - 1)) * totalWaveUsedW;
        const amp = Math.max(minBarH * 0.6, (maxBarH * 0.55) * (resampledPeaks[i] ?? 0.3));
        if (i === 0) ctx.moveTo(px, rowCenterY - amp);
        else ctx.lineTo(px, rowCenterY - amp);
      }
      for (let i = barCount - 1; i >= 0; i--) {
        const px = waveStartX + (i / Math.max(1, barCount - 1)) * totalWaveUsedW;
        const amp = Math.max(minBarH * 0.6, (maxBarH * 0.55) * (resampledPeaks[i] ?? 0.3));
        ctx.lineTo(px, rowCenterY + amp);
      }
      ctx.closePath();
      ctx.fillStyle = fillCol;
      ctx.fill();
      ctx.restore();
    };

    drawMirrorCurve(waveStartX + totalWaveUsedW + 8, theme.unplayedWaveColor, false);
    const playX = waveStartX + progress * totalWaveUsedW;
    if (progress > 0) {
      drawMirrorCurve(playX, accentColor, Boolean(theme.neonGlow));
    }
  } else {
    for (let i = 0; i < barCount; i++) {
      const basePeak = resampledPeaks[i] ?? 0.3;
      let rippleBoost = 1;
      if (isActivelyMoving) {
        const dist = Math.abs(i - playheadFloat);
        if (dist < 4.5) {
          const proximity = 1 - dist / 4.5;
          rippleBoost = 1 + proximity * 0.16 * Math.sin(clampedTimeSec * 11 + i * 0.85);
        }
      }
      const barH = Math.min(
        maxBarH,
        Math.max(minBarH, Math.round((minBarH + (maxBarH - minBarH) * basePeak) * rippleBoost))
      );
      const bx = waveStartX + i * stepPx;
      const by = Math.round(rowCenterY - barH / 2);
      const radius = isBlocks ? Math.max(1, Math.round(1.5 * resScale)) : waveBarW / 2;

      const isPlayed = i < activeIdx || (progress >= 0.999 && i <= barCount - 1);
      const isActiveBar = i === activeIdx && progress > 0;

      ctx.save();
      if (theme.neonGlow && (isPlayed || isActiveBar)) {
        ctx.shadowColor = accentColor;
        ctx.shadowBlur = Math.round(10 * resScale);
      } else if (needsBackdropShadow && !isPlayed) {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
        ctx.shadowBlur = Math.round(4 * resScale);
      }

      if (isDots) {
        const dotR = Math.max(2, waveBarW / 2);
        const offsetH = Math.round((barH - dotR * 2) * 0.38);
        const drawDotPair = (col: string) => {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(bx + dotR, rowCenterY - offsetH, dotR, 0, Math.PI * 2);
          ctx.arc(bx + dotR, rowCenterY + offsetH, dotR, 0, Math.PI * 2);
          ctx.fill();
        };
        drawDotPair(isPlayed || isActiveBar ? accentColor : theme.unplayedWaveColor);
      } else if (isPlayed) {
        ctx.fillStyle = accentColor;
        drawRoundedRectPath(ctx, bx, by, waveBarW, barH, radius);
        ctx.fill();
      } else if (isActiveBar) {
        ctx.fillStyle = theme.unplayedWaveColor;
        drawRoundedRectPath(ctx, bx, by, waveBarW, barH, radius);
        ctx.fill();
        ctx.save();
        drawRoundedRectPath(ctx, bx, by, waveBarW, barH, radius);
        ctx.clip();
        ctx.fillStyle = accentColor;
        ctx.fillRect(bx, by, Math.max(1, waveBarW * Math.max(0.25, activeFrac)), barH);
        ctx.restore();
      } else {
        ctx.fillStyle = theme.unplayedWaveColor;
        drawRoundedRectPath(ctx, bx, by, waveBarW, barH, radius);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Draw `Show transcript` / subtitle inside player block
  if (hasTranscript) {
    const transcriptCenterX = innerLeft + (playerRight - innerLeft) / 2;
    const transcriptY = yCursor + playerRowH + transcriptGapY + transcriptH / 2;
    ctx.save();
    applyLegibilityShadow(needsBackdropShadow);
    ctx.font = `500 ${transcriptFontPx}px ${latinFamily}`;
    ctx.fillStyle = theme.transcriptColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(transcriptText, transcriptCenterX, transcriptY);
    ctx.restore();
  }

  yCursor += playerBlockH + footerGapY;

  // Draw Optional Footer Mention
  if (hasFooter) {
    ctx.save();
    applyLegibilityShadow(needsBackdropShadow);
    ctx.font = `500 ${footerFontPx}px ${latinFamily}`;
    ctx.fillStyle = theme.footerColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(footerText, centerX, yCursor + footerH / 2);
    ctx.restore();
  }

  // Watermark & Custom Logo
  drawMandatoryBottomWatermark(
    ctx,
    width,
    height,
    resScale,
    !theme.isDark,
    opts.logoImage,
    opts.showWatermark !== false
  );

  ctx.restore();
}
