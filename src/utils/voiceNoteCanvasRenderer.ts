import {
  ContinuousTimeline,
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
  formatVoiceNoteElapsedTime,
  getVoiceNoteThemePreset,
  resampleWaveformPeaks,
} from './voiceNoteUtils';

export interface VoiceNoteCanvasRenderConfig {
  voiceNote: VoiceNoteConfig;
  peaks: number[];
  durationSec: number;
  paceMultiplier: number;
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

  const vn = config.voiceNote || DEFAULT_VOICE_NOTE_CONFIG;
  const theme = getVoiceNoteThemePreset(vn.themeId);
  const accentColor = vn.accentColor || theme.defaultAccentColor;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // 1. Background rendering
  if (theme.id === 'transparent_glass') {
    renderVideoBackgroundLayer(ctx, currentSec, opts);
  } else {
    ctx.fillStyle = theme.bgColor;
    ctx.fillRect(0, 0, width, height);

    if (theme.id === 'sanctuary_ivory' || theme.id === 'midnight_gold') {
      const grad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.42,
        Math.min(width, height) * 0.08,
        width * 0.5,
        height * 0.48,
        Math.max(width, height) * 0.72
      );
      if (theme.id === 'sanctuary_ivory') {
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
        grad.addColorStop(1, 'rgba(220, 214, 198, 0.25)');
      } else {
        grad.addColorStop(0, 'rgba(245, 158, 11, 0.09)');
        grad.addColorStop(1, 'rgba(4, 8, 16, 0.35)');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }
  }

  // 2. Responsive geometry across 16:9, 9:16, and 1:1
  const bottomReserve = Math.round(
    (opts.logoImage ? (isPortrait ? 128 : 110) : opts.showWatermark !== false ? 86 : 36) * resScale
  );
  const topReserve = Math.round((isPortrait ? 80 : 42) * resScale);
  const usableH = Math.max(200, height - topReserve - bottomReserve);

  const msgMaxW = Math.round(
    width * (isLandscape ? 0.74 : isPortrait ? 0.84 : 0.82)
  );
  const playerW = Math.round(
    width * (isLandscape ? 0.68 : isPortrait ? 0.86 : 0.82)
  );

  // Measure header
  const headerText = (vn.headerLabel || '').trim().toUpperCase();
  const headerFontPx = Math.round(13.5 * scaleFactor);
  const headerFont = `600 ${headerFontPx}px 'Plus Jakarta Sans', system-ui, sans-serif`;
  const hasHeader = headerText.length > 0;

  // Auto-fit main message
  const rawMessage = (vn.messageText || '').trim();
  const baseMsgPx = Math.round((isLandscape ? 29 : isPortrait ? 25 : 27) * scaleFactor);
  const minMsgPx = Math.round(16 * resScale);
  let msgPx = baseMsgPx;
  let msgLH = Math.round(msgPx * 1.38);
  let msgLines: string[] = [];

  if (rawMessage) {
    const maxMsgBudgetH = usableH * (isLandscape ? 0.42 : 0.46);
    for (let step = 0; step < 6; step++) {
      msgPx = Math.max(minMsgPx, Math.round(baseMsgPx * (1 - step * 0.1)));
      msgLH = Math.round(msgPx * 1.36);
      ctx.font = `500 ${msgPx}px 'Plus Jakarta Sans', system-ui, sans-serif`;
      msgLines = wrapTextLines(rawMessage, msgMaxW, (t) => ctx.measureText(t).width);
      if (msgLines.length * msgLH <= maxMsgBudgetH || msgPx <= minMsgPx) {
        break;
      }
    }
  }

  // Player row metrics
  const playerRowH = Math.round((isLandscape ? 58 : 54) * scaleFactor);
  const transcriptText = vn.showTranscriptLabel ? (vn.transcriptLabel || '').trim() : '';
  const hasTranscript = transcriptText.length > 0;
  const transcriptFontPx = Math.round(18 * scaleFactor);
  const transcriptGapY = hasTranscript ? Math.round(14 * scaleFactor) : 0;
  const transcriptH = hasTranscript ? Math.round(transcriptFontPx * 1.25) : 0;
  const playerBlockH = playerRowH + transcriptGapY + transcriptH;

  // Optional footer
  const footerText = (vn.footerLabel || '').trim();
  const hasFooter = footerText.length > 0;
  const footerFontPx = Math.round(13.5 * scaleFactor);
  const footerGapY = hasFooter ? Math.round(28 * scaleFactor) : 0;
  const footerH = hasFooter ? Math.round(footerFontPx * 1.3) : 0;

  // Vertical spacing between blocks
  const headerGapY = hasHeader ? Math.round((isLandscape ? 20 : 24) * scaleFactor) : 0;
  const headerH = hasHeader ? Math.round(headerFontPx * 1.25) : 0;
  const msgH = msgLines.length * msgLH;
  const msgToPlayerGapY =
    msgLines.length > 0 ? Math.round((isLandscape ? 28 : 30) * scaleFactor) : 0;

  const totalContentH =
    headerH +
    headerGapY +
    msgH +
    msgToPlayerGapY +
    playerBlockH +
    footerGapY +
    footerH;

  const stageCenterY = topReserve + usableH / 2;
  let yCursor = Math.round(stageCenterY - totalContentH / 2);

  // Optional elevated card backdrop when transparent_glass over image/video
  if (theme.id === 'transparent_glass') {
    const cardPadX = Math.round(28 * resScale);
    const cardPadY = Math.round(26 * resScale);
    const cardW = Math.min(width - Math.round(28 * resScale), Math.max(msgMaxW, playerW) + cardPadX * 2);
    const cardH = totalContentH + cardPadY * 2;
    const cardX = Math.round((width - cardW) / 2);
    const cardY = Math.round(yCursor - cardPadY);

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.24)';
    ctx.shadowBlur = Math.round(28 * resScale);
    ctx.shadowOffsetY = Math.round(10 * resScale);
    ctx.fillStyle = theme.cardBgColor || 'rgba(255, 255, 255, 0.94)';
    drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, Math.round(24 * resScale));
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    if (theme.cardBorderColor) {
      ctx.strokeStyle = theme.cardBorderColor;
      ctx.lineWidth = Math.max(1, Math.round(1.5 * resScale));
      ctx.stroke();
    }
    ctx.restore();
  }

  const centerX = width / 2;

  // Draw Header
  if (hasHeader) {
    ctx.font = headerFont;
    ctx.fillStyle = theme.headerColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(headerText, centerX, yCursor + headerH / 2);
    yCursor += headerH + headerGapY;
  }

  // Draw Main Quote / Message
  if (msgLines.length > 0) {
    ctx.font = `500 ${msgPx}px 'Plus Jakarta Sans', system-ui, sans-serif`;
    ctx.fillStyle = theme.messageColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < msgLines.length; i++) {
      ctx.fillText(msgLines[i], centerX, yCursor + i * msgLH + msgLH / 2);
    }
    yCursor += msgH + msgToPlayerGapY;
  }

  // Draw Voice Note Player Block
  const playerLeft = Math.round((width - playerW) / 2);
  const playerRight = playerLeft + playerW;
  const barThickness = Math.max(3, Math.round(4.5 * resScale));
  const barTop = yCursor + Math.round(4 * resScale);
  const barBottom = yCursor + playerBlockH - Math.round(2 * resScale);

  // Left vertical accent bar (matching Snapchat-style voice note indicator)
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

  const rowCenterY = yCursor + playerRowH / 2;
  const innerLeft = playerLeft + barThickness + Math.round((isLandscape ? 20 : 16) * resScale);

  // Pause Icon `||`
  const pauseBarW = Math.max(3, Math.round(4.5 * resScale));
  const pauseBarH = Math.round(22 * scaleFactor);
  const pauseGap = Math.max(3, Math.round(5 * resScale));
  const pauseY = Math.round(rowCenterY - pauseBarH / 2);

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
  const timerFont = `500 ${timerFontPx}px 'Plus Jakarta Sans', system-ui, sans-serif`;
  ctx.font = timerFont;
  const timerReserveW = Math.ceil(
    Math.max(ctx.measureText(sampleTimerStr).width, ctx.measureText(elapsedFormatted).width)
  );
  const timerX = playerRight - Math.round(4 * resScale);

  let speedRightEdge = timerX - timerReserveW - Math.round(12 * resScale);
  let waveRightEdge = speedRightEdge;

  if (vn.showSpeedBadge) {
    const speedLabel = formatPacePillLabel(config.paceMultiplier);
    const speedFontPx = Math.round(15 * scaleFactor);
    const speedFont = `600 ${speedFontPx}px 'Plus Jakarta Sans', system-ui, sans-serif`;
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
  ctx.font = timerFont;
  ctx.fillStyle = theme.timerColor;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(elapsedFormatted, timerX, rowCenterY + Math.round(0.5 * resScale));

  // Draw Live Audio Waveform
  const waveLeft = pauseRight + Math.round((isLandscape ? 18 : 14) * resScale);
  const availableWaveW = Math.max(80, waveRightEdge - waveLeft);
  const waveBarW = Math.max(2, Math.round(3.8 * resScale));
  const waveGap = Math.max(2, Math.round(4.4 * resScale));
  const stepPx = waveBarW + waveGap;
  const barCount = Math.max(16, Math.min(64, Math.floor((availableWaveW + waveGap) / stepPx)));
  const totalWaveUsedW = barCount * waveBarW + (barCount - 1) * waveGap;
  const waveStartX = Math.round(waveLeft + Math.max(0, (availableWaveW - totalWaveUsedW) / 2));

  const resampledPeaks = resampleWaveformPeaks(config.peaks, barCount);
  const progress = totalDurSec > 0 ? Math.max(0, Math.min(1, clampedTimeSec / totalDurSec)) : 0;
  const playheadFloat = progress * (barCount - 1);
  const activeIdx = Math.floor(playheadFloat);
  const activeFrac = Math.max(0, Math.min(1, playheadFloat - activeIdx));
  const isActivelyMoving = clampedTimeSec > 0.01 && clampedTimeSec < totalDurSec - 0.01;

  const minBarH = Math.max(5, Math.round(6 * scaleFactor));
  const maxBarH = Math.round(38 * scaleFactor);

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
    const radius = waveBarW / 2;

    if (i < activeIdx || (progress >= 0.999 && i <= barCount - 1)) {
      ctx.fillStyle = accentColor;
      drawRoundedRectPath(ctx, bx, by, waveBarW, barH, radius);
      ctx.fill();
    } else if (i === activeIdx && progress > 0) {
      // Unplayed base
      ctx.fillStyle = theme.unplayedWaveColor;
      drawRoundedRectPath(ctx, bx, by, waveBarW, barH, radius);
      ctx.fill();
      // Smooth partial sweep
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
  }

  // Draw `Show transcript` / subtitle inside player block
  if (hasTranscript) {
    const transcriptCenterX = innerLeft + (playerRight - innerLeft) / 2;
    const transcriptY = yCursor + playerRowH + transcriptGapY + transcriptH / 2;
    ctx.font = `500 ${transcriptFontPx}px 'Plus Jakarta Sans', system-ui, sans-serif`;
    ctx.fillStyle = theme.transcriptColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(transcriptText, transcriptCenterX, transcriptY);
  }

  yCursor += playerBlockH + footerGapY;

  // Draw Optional Footer Mention
  if (hasFooter) {
    ctx.font = `500 ${footerFontPx}px 'Plus Jakarta Sans', system-ui, sans-serif`;
    ctx.fillStyle = theme.footerColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(footerText, centerX, yCursor + footerH / 2);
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
