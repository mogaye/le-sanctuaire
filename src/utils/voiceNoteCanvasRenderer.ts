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
import { renderColorGradingCompositeOverlays } from './studioColorGrading';
import {
  DEFAULT_VOICE_NOTE_CONFIG,
  VoiceNoteConfig,
  VoiceNoteFontStyle,
  VoiceNoteLiveAudioEnvelope,
  VoiceNoteThemePreset,
  formatVoiceNoteElapsedTime,
  getVoiceNoteThemePreset,
  normalizeVoiceNoteConfig,
  resampleWaveformPeaks,
  resolveActiveQuranVoiceVerse,
  resolvePagedTextFrame,
  sampleLiveAudioEnvelope,
  splitLongTextIntoTimedPages,
  wrapUnlimitedVideoTextLines,
} from './voiceNoteUtils';
import {
  normalizeCanvasElementsConfig,
  resolveElementTranslationPx,
} from './studioCanvasElements';

export interface VoiceNoteCanvasRenderConfig {
  voiceNote: VoiceNoteConfig;
  peaks: number[];
  durationSec: number;
  paceMultiplier: number;
  quranAyahs?: StudioAyahItem[];
  surahName?: string;
  liveEnvelope?: VoiceNoteLiveAudioEnvelope | null;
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
  alpha?: number;
  scrollViewportH?: number;
  scrollProgress?: number;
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

  const totalDurSec =
    timeline?.totalDurationSec > 0
      ? timeline.totalDurationSec
      : config.durationSec > 0
      ? config.durationSec
      : 12;
  const clampedTimeSec = Math.max(0, Math.min(totalDurSec, currentSec));
  const progress = totalDurSec > 0 ? Math.max(0, Math.min(1, clampedTimeSec / totalDurSec)) : 0;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // 1. Background rendering
  drawVoiceNoteBackground(ctx, theme, width, height, currentSec, opts, useMediaBackdrop);
  if (!useMediaBackdrop && opts.colorGrading) {
    renderColorGradingCompositeOverlays(ctx, width, height, opts.colorGrading, resScale);
  }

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

  // Discretion & Non-intrusive placement multipliers for custom text
  const discretionMult =
    vn.textDiscretion === 'discreet' ? 0.78 : vn.textDiscretion === 'large' ? 1.15 : 1.0;
  const customTextAlphaBase = vn.textDiscretion === 'discreet' ? 0.9 : 1.0;
  const isEdgeTextPlacement =
    !useQuranVerseDisplay && (vn.textPosition === 'top' || vn.textPosition === 'bottom');

  // Measure text blocks (either Quran synchronized verse OR unlimited-length custom message)
  const textBlocks: TextBlockMeasure[] = [];
  const maxTextBudgetH = isEdgeTextPlacement
    ? usableH * (isLandscape ? 0.28 : 0.25)
    : usableH * (isCompactBottom ? 0.34 : isLandscape ? 0.44 : 0.46);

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
      const heroBoost = isEditorialHero && vn.textDiscretion !== 'discreet' ? 1.18 : 1.0;
      const baseMsgPx = Math.round(
        (isLandscape ? 28 : isPortrait ? 24 : 26) * scaleFactor * heroBoost * discretionMult
      );
      const minMsgPx = Math.round((vn.textDiscretion === 'discreet' ? 13 : 15) * resScale);
      const fontWeight = vn.textDiscretion === 'discreet' ? '500' : isEditorialHero ? '600' : '500';

      // Start at a balanced readable size and check if it fits naturally
      let chosenPx = Math.max(minMsgPx, baseMsgPx);
      let chosenLH = Math.round(chosenPx * 1.36);
      let chosenFont = `${fontWeight} ${chosenPx}px ${latinFamily}`;
      ctx.font = chosenFont;
      let allLines = wrapUnlimitedVideoTextLines(
        rawMessage,
        msgMaxW,
        (t) => ctx.measureText(t).width
      );

      // Gentle 2-step size reduction for medium-length messages before engaging long-text pagination/scroll
      for (let step = 1; step <= 2; step++) {
        if (allLines.length * chosenLH <= maxTextBudgetH) break;
        const nextPx = Math.max(minMsgPx, Math.round(baseMsgPx * (1 - step * 0.11)));
        const nextLH = Math.round(nextPx * 1.35);
        const nextFont = `${fontWeight} ${nextPx}px ${latinFamily}`;
        ctx.font = nextFont;
        const nextLines = wrapUnlimitedVideoTextLines(
          rawMessage,
          msgMaxW,
          (t) => ctx.measureText(t).width
        );
        chosenPx = nextPx;
        chosenLH = nextLH;
        chosenFont = nextFont;
        allLines = nextLines;
      }

      const fitsNaturally = allLines.length * chosenLH <= maxTextBudgetH;

      if (fitsNaturally) {
        textBlocks.push({
          kind: 'message',
          lines: allLines,
          fontPx: chosenPx,
          lineH: chosenLH,
          fontString: chosenFont,
          color: theme.messageColor,
          gapAfter: 0,
          alpha: customTextAlphaBase,
        });
      } else if (vn.longTextMode === 'scroll') {
        const fitLinesCount = Math.max(2, Math.floor(maxTextBudgetH / chosenLH));
        const viewportH = fitLinesCount * chosenLH;
        textBlocks.push({
          kind: 'message',
          lines: allLines,
          fontPx: chosenPx,
          lineH: chosenLH,
          fontString: chosenFont,
          color: theme.messageColor,
          gapAfter: 0,
          alpha: customTextAlphaBase,
          scrollViewportH: viewportH,
          scrollProgress: progress,
        });
      } else if (vn.longTextMode === 'static') {
        // Shrink down to minMsgPx and cap to bounded height so player never gets pushed off-screen
        let staticPx = chosenPx;
        let staticLH = chosenLH;
        let staticFont = chosenFont;
        let staticLines = allLines;
        for (let s = 3; s <= 6; s++) {
          if (staticLines.length * staticLH <= maxTextBudgetH || staticPx <= minMsgPx) break;
          staticPx = Math.max(minMsgPx, Math.round(baseMsgPx * (1 - s * 0.1)));
          staticLH = Math.round(staticPx * 1.32);
          staticFont = `${fontWeight} ${staticPx}px ${latinFamily}`;
          ctx.font = staticFont;
          staticLines = wrapUnlimitedVideoTextLines(
            rawMessage,
            msgMaxW,
            (t) => ctx.measureText(t).width
          );
        }
        const fitLinesCount = Math.max(2, Math.floor(maxTextBudgetH / staticLH));
        textBlocks.push({
          kind: 'message',
          lines: staticLines.slice(0, fitLinesCount),
          fontPx: staticPx,
          lineH: staticLH,
          fontString: staticFont,
          color: theme.messageColor,
          gapAfter: 0,
          alpha: customTextAlphaBase,
        });
      } else {
        // 'auto_pages': split arbitrary-length text into balanced, sentence-respecting pages synced to audio
        const maxLinesPerPage = Math.max(
          2,
          Math.min(isEdgeTextPlacement ? 3 : 4, Math.floor(maxTextBudgetH / chosenLH))
        );
        ctx.font = chosenFont;
        const pages = splitLongTextIntoTimedPages(
          rawMessage,
          msgMaxW,
          (t) => ctx.measureText(t).width,
          maxLinesPerPage,
          totalDurSec
        );
        const { activePage, alpha: pageAlpha } = resolvePagedTextFrame(pages, clampedTimeSec);
        textBlocks.push({
          kind: 'message',
          lines: activePage ? activePage.lines : allLines.slice(0, maxLinesPerPage),
          fontPx: chosenPx,
          lineH: chosenLH,
          fontString: chosenFont,
          color: theme.messageColor,
          gapAfter: 0,
          alpha: customTextAlphaBase * pageAlpha,
        });
      }
    }
  }

  const getBlockRenderedH = (b: TextBlockMeasure) =>
    typeof b.scrollViewportH === 'number' ? b.scrollViewportH : b.lines.length * b.lineH;

  const totalTextH = textBlocks.reduce(
    (acc, b) => acc + getBlockRenderedH(b) + b.gapAfter,
    0
  );

  // Player row metrics (generous vertical room for dynamic sound relief)
  const playerRowH = Math.round((isLandscape ? 62 : 58) * scaleFactor);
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
    !isEdgeTextPlacement && totalTextH > 0 ? Math.round((isLandscape ? 26 : 28) * scaleFactor) : 0;

  const playerClusterH =
    headerH +
    headerGapY +
    (isEdgeTextPlacement ? 0 : totalTextH + msgToPlayerGapY) +
    playerBlockH +
    footerGapY +
    footerH;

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

  const drawTextBlocksAt = (blocks: TextBlockMeasure[], startY: number) => {
    let cursor = startY;
    for (const block of blocks) {
      const renderedH = getBlockRenderedH(block);
      ctx.save();
      if (typeof block.alpha === 'number' && block.alpha < 1) {
        ctx.globalAlpha = Math.max(0.05, Math.min(1, block.alpha));
      }
      applyLegibilityShadow(needsBackdropShadow);
      ctx.font = block.fontString;
      ctx.fillStyle = block.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (block.isRtl) {
        (ctx as any).direction = 'rtl';
      }

      if (typeof block.scrollViewportH === 'number') {
        const vpH = block.scrollViewportH;
        const totalLinesH = block.lines.length * block.lineH;
        const maxScroll = Math.max(0, totalLinesH - vpH);
        const scrollOffset = maxScroll * (block.scrollProgress ?? 0);

        ctx.beginPath();
        ctx.rect(centerX - msgMaxW / 2 - 12, cursor, msgMaxW + 24, vpH);
        ctx.clip();

        const edgeFadePx = Math.min(vpH * 0.24, block.lineH * 1.15);
        const baseAlpha = ctx.globalAlpha;

        for (let i = 0; i < block.lines.length; i++) {
          const lineCenterY = cursor + i * block.lineH + block.lineH / 2 - scrollOffset;
          if (lineCenterY < cursor - block.lineH || lineCenterY > cursor + vpH + block.lineH) {
            continue;
          }
          const distFromTop = lineCenterY - cursor;
          const distFromBot = cursor + vpH - lineCenterY;
          let edgeAlpha = 1;
          if (edgeFadePx > 2) {
            if (distFromTop < edgeFadePx) {
              edgeAlpha = Math.max(0.08, distFromTop / edgeFadePx);
            } else if (distFromBot < edgeFadePx) {
              edgeAlpha = Math.max(0.08, distFromBot / edgeFadePx);
            }
          }
          ctx.globalAlpha = baseAlpha * edgeAlpha;
          ctx.fillText(block.lines[i], centerX, lineCenterY);
        }
      } else {
        for (let i = 0; i < block.lines.length; i++) {
          ctx.fillText(block.lines[i], centerX, cursor + i * block.lineH + block.lineH / 2);
        }
      }
      ctx.restore();
      cursor += renderedH + block.gapAfter;
    }
    return cursor;
  };

  // Compute vertical positioning cleanly for center vs edge (top/bottom) placement
  let edgeTextStartY = topReserve;
  let stageTopLimit = topReserve;
  let stageBottomLimit = height - bottomReserve;
  const edgePadGap = Math.round(18 * resScale);

  if (isEdgeTextPlacement && totalTextH > 0) {
    if (vn.textPosition === 'top') {
      edgeTextStartY = topReserve;
      stageTopLimit = topReserve + totalTextH + edgePadGap;
    } else {
      edgeTextStartY = Math.max(
        topReserve,
        height - bottomReserve - Math.round(14 * resScale) - totalTextH
      );
      stageBottomLimit = Math.max(topReserve + playerClusterH, edgeTextStartY - edgePadGap);
    }
  }

  const stageAvailH = Math.max(playerClusterH, stageBottomLimit - stageTopLimit);
  const stageCenterY = isCompactBottom && vn.textPosition !== 'bottom'
    ? stageBottomLimit - Math.round(30 * resScale) - playerClusterH / 2
    : stageTopLimit + stageAvailH / 2;
  let yCursor = Math.max(stageTopLimit, Math.round(stageCenterY - playerClusterH / 2));

  const canvasEls = normalizeCanvasElementsConfig(opts.canvasElements);
  const headerEl = resolveElementTranslationPx(canvasEls.header, width, height);
  const mainEl = resolveElementTranslationPx(canvasEls.main_text, width, height);
  const soundEl = resolveElementTranslationPx(canvasEls.sound_bar, width, height);
  const footerEl = resolveElementTranslationPx(canvasEls.footer, width, height);
  const anyClusterVisible =
    (hasHeader && headerEl.visible) ||
    (!isEdgeTextPlacement && textBlocks.length > 0 && mainEl.visible) ||
    soundEl.visible ||
    (hasFooter && footerEl.visible);

  // Optional subtle backdrop ONLY if user explicitly picked 'frosted' or 'soft_card'
  if (vn.cardStyle === 'frosted' || vn.cardStyle === 'soft_card') {
    if (anyClusterVisible) {
      const cardPadX = Math.round(28 * resScale);
      const cardPadY = Math.round(24 * resScale);
      const cardW = Math.min(
        width - Math.round(28 * resScale),
        Math.max(msgMaxW, playerW) + cardPadX * 2
      );
      const cardH = playerClusterH + cardPadY * 2;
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

    if (isEdgeTextPlacement && totalTextH > 0 && mainEl.visible) {
      const textCardPadX = Math.round(22 * resScale);
      const textCardPadY = Math.round(14 * resScale);
      const textCardW = Math.min(width - Math.round(28 * resScale), msgMaxW + textCardPadX * 2);
      ctx.save();
      if (mainEl.dx !== 0 || mainEl.dy !== 0) {
        ctx.translate(mainEl.dx, mainEl.dy);
      }
      ctx.fillStyle =
        vn.cardStyle === 'frosted' ? theme.frostedBgColor : theme.softCardBgColor;
      drawRoundedRectPath(
        ctx,
        Math.round((width - textCardW) / 2),
        Math.round(edgeTextStartY - textCardPadY),
        textCardW,
        totalTextH + textCardPadY * 2,
        Math.round(18 * resScale)
      );
      ctx.fill();
      ctx.restore();
    }
  }

  // Draw Edge Text first if placed at top or bottom
  if (isEdgeTextPlacement && textBlocks.length > 0 && mainEl.visible) {
    ctx.save();
    if (mainEl.dx !== 0 || mainEl.dy !== 0) {
      ctx.translate(mainEl.dx, mainEl.dy);
    }
    drawTextBlocksAt(textBlocks, edgeTextStartY);
    ctx.restore();
  }

  // Draw Header
  if (hasHeader) {
    if (headerEl.visible) {
      ctx.save();
      if (headerEl.dx !== 0 || headerEl.dy !== 0) {
        ctx.translate(headerEl.dx, headerEl.dy);
      }
      applyLegibilityShadow(needsBackdropShadow);
      ctx.font = headerFont;
      ctx.fillStyle = theme.headerColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(headerText, centerX, yCursor + headerH / 2);
      ctx.restore();
    }
    yCursor += headerH + headerGapY;
  }

  // Draw Center Message or Synchronized Quran Verses
  if (!isEdgeTextPlacement && textBlocks.length > 0) {
    if (mainEl.visible) {
      ctx.save();
      if (mainEl.dx !== 0 || mainEl.dy !== 0) {
        ctx.translate(mainEl.dx, mainEl.dy);
      }
      drawTextBlocksAt(textBlocks, yCursor);
      ctx.restore();
    }
    yCursor += totalTextH + msgToPlayerGapY;
  }

  // Draw Voice Note Player Block (Sound Bar)
  if (soundEl.visible) {
    ctx.save();
    if (soundEl.dx !== 0 || soundEl.dy !== 0) {
      ctx.translate(soundEl.dx, soundEl.dy);
    }
  const showChrome = vn.showPlayerChrome !== false;
  const playerLeft = Math.round((width - playerW) / 2);
  const playerRight = playerLeft + playerW;
  const rowCenterY = yCursor + playerRowH / 2;

  const btnStyle = vn.playerButtonStyle || 'glass_circle';
  const btnDiameter =
    btnStyle === 'minimal_pause'
      ? Math.round(24 * scaleFactor)
      : Math.round(38 * scaleFactor);
  const btnRadius = btnDiameter / 2;
  const btnCx = Math.round(playerLeft + btnRadius);
  const btnCy = Math.round(rowCenterY);
  const innerLeft = Math.round(playerLeft + btnDiameter + Math.round((isLandscape ? 16 : 13) * resScale));

  let waveLeft = playerLeft + Math.round(6 * resScale);
  let waveRightEdge = playerRight - Math.round(6 * resScale);

  const isHexBrightColor = (hex: string): boolean => {
    const clean = (hex || '').replace('#', '');
    if (clean.length !== 6) return true;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b)) return true;
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.62;
  };

  if (showChrome) {
    // Sleek studio Play/Pause circular control (zero stroke() calls so borderless invariant holds)
    ctx.save();
    if (btnStyle === 'accent_orb') {
      if (theme.neonGlow) {
        ctx.shadowColor = accentColor;
        ctx.shadowBlur = Math.round(16 * resScale);
      } else {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
        ctx.shadowBlur = Math.round(10 * resScale);
        ctx.shadowOffsetY = Math.round(2 * resScale);
      }
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.arc(btnCx, btnCy, btnRadius, 0, Math.PI * 2);
      ctx.fill();

      // Subtle upper specular highlight
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      if (typeof ctx.createLinearGradient === 'function') {
        const gloss = ctx.createLinearGradient(btnCx, btnCy - btnRadius, btnCx, btnCy + btnRadius);
        gloss.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
        gloss.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
        gloss.addColorStop(1, 'rgba(0, 0, 0, 0.12)');
        ctx.fillStyle = gloss;
        ctx.beginPath();
        ctx.arc(btnCx, btnCy, btnRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (btnStyle === 'glass_circle') {
      // Soft outer halo ring via slightly larger translucent circle
      ctx.fillStyle = theme.isDark
        ? 'rgba(255, 255, 255, 0.18)'
        : 'rgba(15, 23, 42, 0.14)';
      ctx.beginPath();
      ctx.arc(btnCx, btnCy, btnRadius + Math.max(1, 1.2 * resScale), 0, Math.PI * 2);
      ctx.fill();

      if (needsBackdropShadow) {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
        ctx.shadowBlur = Math.round(10 * resScale);
        ctx.shadowOffsetY = Math.round(2 * resScale);
      }
      ctx.fillStyle = theme.isDark
        ? 'rgba(15, 23, 42, 0.62)'
        : 'rgba(255, 255, 255, 0.78)';
      ctx.beginPath();
      ctx.arc(btnCx, btnCy, btnRadius, 0, Math.PI * 2);
      ctx.fill();

      // Subtle accent tint inside button
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.globalAlpha = 0.14;
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.arc(btnCx, btnCy, btnRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Crisp, well-proportioned Pause icon bars centered cleanly inside button
    const pauseBarW = Math.max(2.4, Math.round((btnStyle === 'minimal_pause' ? 3.8 : 3.2) * scaleFactor));
    const pauseBarH = Math.round((btnStyle === 'minimal_pause' ? 18 : 13.5) * scaleFactor);
    const pauseGap = Math.max(2.6, Math.round((btnStyle === 'minimal_pause' ? 4.8 : 3.8) * scaleFactor));
    const pauseTotalW = pauseBarW * 2 + pauseGap;
    const pauseStartX = Math.round(btnCx - pauseTotalW / 2);
    const pauseTopY = Math.round(btnCy - pauseBarH / 2);

    if (btnStyle !== 'accent_orb' && theme.neonGlow) {
      ctx.shadowColor = accentColor;
      ctx.shadowBlur = Math.round(10 * resScale);
    }
    ctx.fillStyle =
      btnStyle === 'accent_orb'
        ? isHexBrightColor(accentColor)
          ? '#0F172A'
          : '#FFFFFF'
        : accentColor;
    drawRoundedRectPath(ctx, pauseStartX, pauseTopY, pauseBarW, pauseBarH, pauseBarW / 2);
    ctx.fill();
    drawRoundedRectPath(
      ctx,
      pauseStartX + pauseBarW + pauseGap,
      pauseTopY,
      pauseBarW,
      pauseBarH,
      pauseBarW / 2
    );
    ctx.fill();
    ctx.restore();

    // Measure right-side controls: Speed Pill (`1x`) + Elapsed Time (`0:01`)
    const elapsedFormatted = formatVoiceNoteElapsedTime(clampedTimeSec);
    const sampleTimerStr =
      totalDurSec >= 3600 ? '0:00:00' : totalDurSec >= 600 ? '00:00' : '0:00';

    const timerFontPx = Math.round(16 * scaleFactor);
    const timerFont = `500 ${timerFontPx}px ${latinFamily}`;
    ctx.font = timerFont;
    const timerReserveW = Math.ceil(
      Math.max(ctx.measureText(sampleTimerStr).width, ctx.measureText(elapsedFormatted).width)
    );
    const timerX = playerRight - Math.round(4 * resScale);

    const speedRightEdge = timerX - timerReserveW - Math.round(12 * resScale);
    waveRightEdge = speedRightEdge;

    if (vn.showSpeedBadge) {
      const speedLabel = formatPacePillLabel(config.paceMultiplier);
      const speedFontPx = Math.round(14.5 * scaleFactor);
      const speedFont = `600 ${speedFontPx}px ${latinFamily}`;
      ctx.font = speedFont;
      const speedTextW = ctx.measureText(speedLabel).width;
      const pillPadX = Math.round(11 * scaleFactor);
      const pillW = Math.round(speedTextW + pillPadX * 2);
      const pillH = Math.round(28 * scaleFactor);
      const pillX = Math.round(speedRightEdge - pillW);
      const pillY = Math.round(rowCenterY - pillH / 2);

      ctx.fillStyle = theme.speedPillBg;
      drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, pillH / 2);
      ctx.fill();

      ctx.fillStyle = theme.speedPillText;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(speedLabel, pillX + pillW / 2, rowCenterY + Math.round(0.5 * resScale));

      waveRightEdge = pillX - Math.round(12 * resScale);
    } else {
      waveRightEdge = timerX - timerReserveW - Math.round(12 * resScale);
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

    waveLeft = innerLeft;
  }
  const availableWaveW = Math.max(80, waveRightEdge - waveLeft);

  const isDense = vn.waveStyle === 'dense_eq';
  const isDots = vn.waveStyle === 'dots';
  const isBlocks = vn.waveStyle === 'blocks';
  const isMirrorLine = vn.waveStyle === 'mirror_line';
  const isMysteryAura = vn.waveStyle === 'mystery_aura';
  const isEtherealSilk = vn.waveStyle === 'ethereal_silk';
  const isSacredPeaks = vn.waveStyle === 'sacred_peaks';
  const isNeonPulse = vn.waveStyle === 'neon_pulse';
  const isHeartbeatEcg = vn.waveStyle === 'heartbeat_ecg';
  const isOrbitalRings = vn.waveStyle === 'orbital_rings';
  const isMinimalThread = vn.waveStyle === 'minimal_thread';
  const isCrimsonSpectrum = vn.waveStyle === 'crimson_spectrum';
  const isLunarConstellation = vn.waveStyle === 'lunar_constellation';
  const isVelvetBars = vn.waveStyle === 'velvet_bars';
  const isSoundHorizon = vn.waveStyle === 'sound_horizon';
  const isLedVuMeter = vn.waveStyle === 'led_vu_meter';
  const isMysticPendulum = vn.waveStyle === 'mystic_pendulum';

  const waveBarW = isDense || isVelvetBars
    ? Math.max(1.6, Math.round(2.0 * resScale))
    : isDots || isOrbitalRings || isLunarConstellation
    ? Math.max(3, Math.round(4.6 * resScale))
    : isBlocks || isSacredPeaks || isLedVuMeter
    ? Math.max(3.5, Math.round(5.4 * resScale))
    : Math.max(2, Math.round(3.0 * resScale));
  const waveGap = isDense || isVelvetBars
    ? Math.max(1.6, Math.round(2.2 * resScale))
    : isDots || isOrbitalRings || isLunarConstellation
    ? Math.max(2.6, Math.round(4.4 * resScale))
    : isBlocks || isSacredPeaks || isLedVuMeter
    ? Math.max(2.2, Math.round(3.4 * resScale))
    : Math.max(2, Math.round(3.8 * resScale));

  const stepPx = waveBarW + waveGap;
  const maxBarsCap = isDense || isVelvetBars ? 92 : isOrbitalRings || isLunarConstellation ? 26 : 68;
  const barCount = Math.max(
    14,
    Math.min(maxBarsCap, Math.floor((availableWaveW + waveGap) / stepPx))
  );
  const totalWaveUsedW = barCount * waveBarW + (barCount - 1) * waveGap;
  const waveStartX = Math.round(waveLeft + Math.max(0, (availableWaveW - totalWaveUsedW) / 2));

  const resampledPeaks = resampleWaveformPeaks(config.peaks, barCount);
  const playheadFloat = progress * (barCount - 1);
  const activeIdx = Math.floor(playheadFloat);
  const activeFrac = Math.max(0, Math.min(1, playheadFloat - activeIdx));
  const isActivelyMoving = clampedTimeSec > 0.01 && clampedTimeSec < totalDurSec - 0.01;

  // Sample real millisecond-accurate raw audio envelope (6 spectral bands + transient onset)
  const liveSample = sampleLiveAudioEnvelope(config.liveEnvelope, clampedTimeSec);
  const loPeak = resampledPeaks[Math.min(barCount - 1, Math.max(0, activeIdx))] ?? 0.3;
  const hiPeak = resampledPeaks[Math.min(barCount - 1, Math.max(0, activeIdx + 1))] ?? loPeak;
  const instantEnergy = Math.max(0, Math.min(1, loPeak * (1 - activeFrac) + hiPeak * activeFrac));
  const liveEnergy = liveSample ? liveSample.energy : instantEnergy;
  const liveOnset = liveSample ? liveSample.onset : 0;

  const minBarH = Math.max(2, Math.round(2.5 * scaleFactor));
  const maxBarH = Math.round((isDense ? 58 : 54) * scaleFactor);
  const crestRadius = Math.max(8, barCount * 0.22);

  const computeLiveBarRatio = (barIndex: number, basePeak: number): number => {
    const sculpted = Math.pow(basePeak, 1.32) * 0.7;
    if (!isActivelyMoving) {
      return sculpted;
    }

    const dist = Math.abs(barIndex - playheadFloat);
    const prox = dist < crestRadius ? 1 - dist / crestRadius : 0;
    const crestBell = prox > 0 ? 0.5 * (1 - Math.cos(Math.PI * prox)) : 0;

    if (liveSample) {
      const bandIdx = (barIndex * 5 + Math.floor(barIndex / 3)) % 6;
      const bandVal = liveSample.bands[bandIdx];
      const bandDrive = bandVal * 0.62 + liveEnergy * 0.38;
      const wavePhase = Math.sin(clampedTimeSec * 14 - dist * 0.65);
      const acousticRipple =
        Math.max(0, wavePhase) * (0.18 * liveEnergy + 0.2 * liveOnset) * (0.35 + 0.65 * prox);

      const playedRatio =
        sculpted * (0.28 + 0.72 * bandDrive + 0.32 * liveOnset) +
        (0.03 + 0.54 * liveEnergy * bandDrive + 0.28 * liveOnset) * (0.35 + 0.65 * basePeak);
      const unplayedRatio =
        sculpted * (0.48 + 0.55 * liveEnergy + 0.28 * liveOnset * bandDrive) +
        acousticRipple;

      const playedWeight = Math.max(0, Math.min(1, 1 - (barIndex - playheadFloat + 1.2) / 2.4));
      const baseAnimated = unplayedRatio * (1 - playedWeight) + playedRatio * playedWeight;
      const crestBoost = crestBell * (0.52 * bandDrive + 0.38 * liveEnergy + 0.42 * liveOnset);
      return Math.max(0.02, Math.min(1, baseAnimated + crestBoost));
    }

    const fallbackBand = Math.max(
      0.1,
      Math.min(1, 0.75 + 0.25 * Math.sin(clampedTimeSec * 11 + barIndex * 1.1))
    );
    const crestBoost = crestBell * (0.42 * instantEnergy) * (0.35 + 0.65 * basePeak);
    const playedMotion =
      barIndex <= playheadFloat
        ? sculpted * (0.78 + 0.34 * instantEnergy * fallbackBand)
        : sculpted;
    return Math.max(0.02, Math.min(1, playedMotion + crestBoost));
  };

  // Smooth edge-taper envelope so continuous curves enter/exit gracefully at both ends
  const edgeTaperAt = (idx: number): number => {
    const fadeEdge = Math.min(3.5, Math.max(2, barCount * 0.1));
    const leftF = Math.min(1, (idx + 0.35) / fadeEdge);
    const rightF = Math.min(1, (barCount - 1 - idx + 0.35) / fadeEdge);
    const s = Math.min(leftF, rightF);
    return 0.15 + 0.85 * (0.5 - 0.5 * Math.cos(Math.PI * s));
  };

  const traceSmoothSpline = (ptsList: Array<{ x: number; y: number }>) => {
    if (ptsList.length === 0) return;
    ctx.moveTo(ptsList[0].x, ptsList[0].y);
    for (let i = 0; i < ptsList.length - 1; i++) {
      const curr = ptsList[i];
      const next = ptsList[i + 1];
      const midX = (curr.x + next.x) * 0.5;
      const midY = (curr.y + next.y) * 0.5;
      ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
    }
    const lastPt = ptsList[ptsList.length - 1];
    ctx.lineTo(lastPt.x, lastPt.y);
  };

  if (isMirrorLine) {
    const points: Array<{ x: number; amp: number }> = [];
    for (let i = 0; i < barCount; i++) {
      const px = waveStartX + (i / Math.max(1, barCount - 1)) * totalWaveUsedW;
      const basePeak = Math.max(0, Math.min(1, resampledPeaks[i] ?? 0.3));
      const liveRatio = computeLiveBarRatio(i, basePeak);
      const amp = Math.min(
        maxBarH * 0.64,
        Math.max(minBarH * 0.5, maxBarH * 0.56 * liveRatio) * edgeTaperAt(i)
      );
      points.push({ x: px, amp });
    }

    const drawMirrorCurve = (clipRightX: number, fillCol: string, useGlow: boolean) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(waveStartX - 4, rowCenterY - maxBarH, clipRightX - waveStartX + 4, maxBarH * 2);
      ctx.clip();
      if (useGlow) {
        ctx.shadowColor = accentColor;
        ctx.shadowBlur = Math.round((10 + 10 * liveEnergy) * resScale);
      }
      const upper = points.map((p) => ({ x: p.x, y: rowCenterY - p.amp }));
      const lower = [...points].reverse().map((p) => ({ x: p.x, y: rowCenterY + p.amp }));
      ctx.beginPath();
      ctx.moveTo(points[0].x, rowCenterY);
      traceSmoothSpline(upper);
      ctx.lineTo(points[points.length - 1].x, rowCenterY);
      traceSmoothSpline(lower);
      ctx.closePath();
      ctx.fillStyle = fillCol;
      ctx.fill();
      ctx.restore();
    };

    drawMirrorCurve(waveStartX + totalWaveUsedW + 8, theme.unplayedWaveColor, false);
    const playX = waveStartX + progress * totalWaveUsedW;
    if (progress > 0) {
      drawMirrorCurve(playX, accentColor, Boolean(theme.neonGlow) || (isActivelyMoving && liveEnergy > 0.25));
    }
  } else if (isMysteryAura) {
    // Smooth tapered twin-layered atmospheric aura + luminous core ribbon + ember motes
    const playX = waveStartX + progress * totalWaveUsedW;
    const pts: Array<{ x: number; amp: number }> = [];
    for (let i = 0; i < barCount; i++) {
      const px = waveStartX + (i / Math.max(1, barCount - 1)) * totalWaveUsedW;
      const basePeak = Math.max(0, Math.min(1, resampledPeaks[i] ?? 0.3));
      const liveRatio = computeLiveBarRatio(i, basePeak);
      const mistWave = 0.86 + 0.14 * Math.sin(clampedTimeSec * 2.9 + i * 0.38);
      const rawAmp = Math.max(minBarH * 0.7, maxBarH * 0.62 * liveRatio * mistWave);
      const amp = Math.min(maxBarH * 0.72, rawAmp * edgeTaperAt(i));
      pts.push({ x: px, amp });
    }

    if (typeof ctx.createRadialGradient === 'function') {
      ctx.save();
      const auraR = Math.max(availableWaveW * 0.36, maxBarH * 1.3);
      const aura = ctx.createRadialGradient(playX, rowCenterY, 2, playX, rowCenterY, auraR);
      aura.addColorStop(0, 'rgba(0, 0, 0, 0.34)');
      aura.addColorStop(0.55, 'rgba(15, 23, 42, 0.14)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(waveStartX - 10, rowCenterY - maxBarH, totalWaveUsedW + 20, maxBarH * 2);
      ctx.restore();
    }

    const drawAuraLayer = (
      clipRightX: number,
      fillCol: string,
      alpha: number,
      ampScale: number,
      glowBlur: number
    ) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(waveStartX - 4, rowCenterY - maxBarH, clipRightX - waveStartX + 4, maxBarH * 2);
      ctx.clip();
      ctx.globalAlpha = alpha;
      if (glowBlur > 0) {
        ctx.shadowColor = accentColor;
        ctx.shadowBlur = glowBlur;
      }
      const upper = pts.map((p) => ({ x: p.x, y: rowCenterY - p.amp * ampScale }));
      const lower = [...pts].reverse().map((p) => ({ x: p.x, y: rowCenterY + p.amp * ampScale }));
      ctx.beginPath();
      ctx.moveTo(pts[0].x, rowCenterY);
      traceSmoothSpline(upper);
      ctx.lineTo(pts[pts.length - 1].x, rowCenterY);
      traceSmoothSpline(lower);
      ctx.closePath();
      ctx.fillStyle = fillCol;
      ctx.fill();
      ctx.restore();
    };

    drawAuraLayer(waveStartX + totalWaveUsedW + 8, theme.unplayedWaveColor, 0.42, 1.0, 0);
    if (progress > 0) {
      drawAuraLayer(playX, accentColor, 0.28, 1.18, Math.round(16 * resScale));
      drawAuraLayer(playX, accentColor, 0.92, 0.72, Math.round((10 + 10 * liveEnergy) * resScale));
    }

    // Subtle ember motes floating cleanly around the middle crest
    ctx.save();
    for (let i = 3; i < pts.length - 3; i += 3) {
      const pt = pts[i];
      const isBeforeHead = pt.x <= playX;
      const driftY = Math.sin(clampedTimeSec * 2.8 + i * 1.7) * (5 * resScale);
      const side = i % 2 === 0 ? -1 : 1;
      const py = rowCenterY + side * (pt.amp * 0.92 + 4 * resScale) + driftY;
      const pr = Math.max(1.1, (1.4 + liveEnergy * 1.2) * resScale);
      ctx.globalAlpha = isBeforeHead ? 0.76 : 0.24;
      ctx.fillStyle = isBeforeHead ? accentColor : theme.unplayedWaveColor;
      if (isBeforeHead) {
        ctx.shadowColor = accentColor;
        ctx.shadowBlur = Math.round(7 * resScale);
      }
      ctx.beginPath();
      ctx.arc(pt.x, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (isEtherealSilk || isMysticPendulum) {
    // Smooth spline interwoven harmonic ribbons (zero jagged zig-zags)
    const playX = waveStartX + progress * totalWaveUsedW;
    const speedFreq = isMysticPendulum ? 2.6 : 4.4;
    const spatialFreq = isMysticPendulum ? 0.28 : 0.42;
    const buildRibbonPts = (phaseShift: number, ampSign: number) => {
      const list: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < barCount; i++) {
        const px = waveStartX + (i / Math.max(1, barCount - 1)) * totalWaveUsedW;
        const basePeak = Math.max(0, Math.min(1, resampledPeaks[i] ?? 0.3));
        const liveRatio = computeLiveBarRatio(i, basePeak);
        const harmonic = Math.sin(i * spatialFreq - clampedTimeSec * speedFreq + phaseShift);
        const py =
          rowCenterY +
          ampSign * harmonic * (maxBarH * 0.48 * liveRatio + 2 * resScale) * edgeTaperAt(i);
        list.push({ x: px, y: py });
      }
      return list;
    };

    const drawRibbon = (ptsList: Array<{ x: number; y: number }>, col: string, alpha: number, clipRight: number, lineW: number, glow: boolean) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(waveStartX - 4, rowCenterY - maxBarH, clipRight - waveStartX + 4, maxBarH * 2);
      ctx.clip();
      ctx.globalAlpha = alpha;
      if (glow) {
        ctx.shadowColor = accentColor;
        ctx.shadowBlur = Math.round((12 + 10 * liveEnergy) * resScale);
      }
      ctx.strokeStyle = col;
      ctx.lineWidth = lineW;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      traceSmoothSpline(ptsList);
      ctx.stroke();
      ctx.restore();
    };

    const p1 = buildRibbonPts(0, 1);
    const p2 = buildRibbonPts(isMysticPendulum ? Math.PI : Math.PI * 0.72, -1);
    const rightMax = waveStartX + totalWaveUsedW + 8;
    drawRibbon(p1, theme.unplayedWaveColor, 0.5, rightMax, Math.max(1.5, 2.2 * resScale), false);
    drawRibbon(p2, theme.unplayedWaveColor, 0.3, rightMax, Math.max(1.2, 1.8 * resScale), false);
    if (progress > 0) {
      drawRibbon(p1, accentColor, 0.96, playX, Math.max(2, 3.0 * resScale), true);
      drawRibbon(p2, accentColor, 0.58, playX, Math.max(1.5, 2.2 * resScale), true);
      if (isMysticPendulum) {
        ctx.save();
        ctx.shadowColor = accentColor;
        ctx.shadowBlur = Math.round(14 * resScale);
        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.arc(playX, rowCenterY, Math.max(3, (3.6 + liveEnergy * 2.2) * resScale), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  } else if (isCrimsonSpectrum || isSoundHorizon) {
    // Fluid atmospheric horizon wave + subtle bottom mist reflection + crisp glowing crest trace
    const playX = waveStartX + progress * totalWaveUsedW;
    const baselineY = isSoundHorizon
      ? rowCenterY + maxBarH * 0.34
      : rowCenterY + maxBarH * 0.08;
    const upperPts: Array<{ x: number; y: number }> = [];
    const lowerPts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < barCount; i++) {
      const px = waveStartX + (i / Math.max(1, barCount - 1)) * totalWaveUsedW;
      const basePeak = Math.max(0, Math.min(1, resampledPeaks[i] ?? 0.3));
      const liveRatio = computeLiveBarRatio(i, basePeak);
      const hAmp =
        Math.max(minBarH * 0.8, maxBarH * (isSoundHorizon ? 0.78 : 0.62) * liveRatio) *
        edgeTaperAt(i);
      upperPts.push({ x: px, y: baselineY - hAmp });
      lowerPts.push({ x: px, y: baselineY + hAmp * (isSoundHorizon ? 0.22 : 0.42) });
    }

    const drawHorizon = (clipRight: number, fillCol: string, isPlayedLayer: boolean) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(waveStartX - 4, rowCenterY - maxBarH, clipRight - waveStartX + 4, maxBarH * 2);
      ctx.clip();

      // Upper fill
      ctx.beginPath();
      ctx.moveTo(upperPts[0].x, baselineY);
      traceSmoothSpline(upperPts);
      ctx.lineTo(upperPts[upperPts.length - 1].x, baselineY);
      ctx.closePath();
      ctx.globalAlpha = isPlayedLayer ? 0.38 : 0.2;
      ctx.fillStyle = fillCol;
      ctx.fill();

      // Subtle mirror reflection fill below baseline
      ctx.beginPath();
      ctx.moveTo(lowerPts[0].x, baselineY);
      traceSmoothSpline(lowerPts);
      ctx.lineTo(lowerPts[lowerPts.length - 1].x, baselineY);
      ctx.closePath();
      ctx.globalAlpha = isPlayedLayer ? 0.16 : 0.08;
      ctx.fillStyle = fillCol;
      ctx.fill();

      // Glowing crisp crest line
      ctx.globalAlpha = isPlayedLayer ? 0.96 : 0.52;
      if (isPlayedLayer) {
        ctx.shadowColor = accentColor;
        ctx.shadowBlur = Math.round((10 + 10 * liveEnergy) * resScale);
      }
      ctx.strokeStyle = fillCol;
      ctx.lineWidth = Math.max(1.6, (isPlayedLayer ? 2.6 : 1.8) * resScale);
      ctx.lineCap = 'round';
      ctx.beginPath();
      traceSmoothSpline(upperPts);
      ctx.stroke();
      ctx.restore();
    };

    drawHorizon(waveStartX + totalWaveUsedW + 8, theme.unplayedWaveColor, false);
    if (progress > 0) {
      drawHorizon(playX, accentColor, true);
    }
  } else if (isLunarConstellation) {
    // Connected glowing star nodes floating above & below subtle center thread
    const playX = waveStartX + progress * totalWaveUsedW;
    const starPts: Array<{ x: number; y: number; amp: number }> = [];
    for (let i = 0; i < barCount; i++) {
      const px = waveStartX + (i / Math.max(1, barCount - 1)) * totalWaveUsedW;
      const basePeak = Math.max(0, Math.min(1, resampledPeaks[i] ?? 0.3));
      const liveRatio = computeLiveBarRatio(i, basePeak);
      const sign = i % 2 === 0 ? -1 : 1;
      const amp = Math.max(minBarH * 0.8, maxBarH * 0.46 * liveRatio) * edgeTaperAt(i);
      starPts.push({ x: px, y: rowCenterY + sign * amp, amp });
    }

    const drawConstellation = (clipRight: number, col: string, isPlayedLayer: boolean) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(waveStartX - 6, rowCenterY - maxBarH, clipRight - waveStartX + 6, maxBarH * 2);
      ctx.clip();
      ctx.globalAlpha = isPlayedLayer ? 0.55 : 0.25;
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(1, 1.3 * resScale);
      ctx.beginPath();
      traceSmoothSpline(starPts);
      ctx.stroke();

      ctx.globalAlpha = isPlayedLayer ? 0.95 : 0.45;
      if (isPlayedLayer) {
        ctx.shadowColor = accentColor;
        ctx.shadowBlur = Math.round((8 + 8 * liveEnergy) * resScale);
      }
      ctx.fillStyle = col;
      for (let i = 0; i < starPts.length; i++) {
        const pt = starPts[i];
        const r = Math.max(1.8, (2.2 + (pt.amp / Math.max(1, maxBarH)) * 4.2) * resScale);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    drawConstellation(waveStartX + totalWaveUsedW + 8, theme.unplayedWaveColor, false);
    if (progress > 0) {
      drawConstellation(playX, accentColor, true);
    }
  } else if (isHeartbeatEcg) {
    // Dramatic mysterious ECG / seismic pulse line with smooth spline & luminous playhead spark
    const playX = waveStartX + progress * totalWaveUsedW;
    const ecgPts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < barCount; i++) {
      const px = waveStartX + (i / Math.max(1, barCount - 1)) * totalWaveUsedW;
      const basePeak = Math.max(0, Math.min(1, resampledPeaks[i] ?? 0.3));
      const liveRatio = computeLiveBarRatio(i, basePeak);
      const pattern = i % 4 === 1 ? -1 : i % 4 === 2 ? 0.72 : i % 4 === 3 ? -0.35 : 0;
      const py = rowCenterY + pattern * (maxBarH * 0.52 * liveRatio) * edgeTaperAt(i);
      ecgPts.push({ x: px, y: py });
    }
    const drawEcg = (clipRight: number, col: string, lineW: number, glow: boolean) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(waveStartX - 4, rowCenterY - maxBarH, clipRight - waveStartX + 4, maxBarH * 2);
      ctx.clip();
      if (glow) {
        ctx.shadowColor = accentColor;
        ctx.shadowBlur = Math.round((12 + 12 * liveEnergy) * resScale);
      }
      ctx.strokeStyle = col;
      ctx.lineWidth = lineW;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < ecgPts.length; i++) {
        if (i === 0) ctx.moveTo(ecgPts[i].x, rowCenterY);
        else ctx.lineTo(ecgPts[i].x, ecgPts[i].y);
      }
      ctx.stroke();
      ctx.restore();
    };
    drawEcg(waveStartX + totalWaveUsedW + 8, theme.unplayedWaveColor, Math.max(1.5, 2.0 * resScale), false);
    if (progress > 0) {
      drawEcg(playX, accentColor, Math.max(2, 2.7 * resScale), true);
      ctx.save();
      ctx.shadowColor = accentColor;
      ctx.shadowBlur = Math.round(14 * resScale);
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.arc(playX, rowCenterY, Math.max(3, 4.0 * resScale), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (isMinimalThread) {
    // Sleek cinema thread with subtle ambient shimmer + glowing playhead node
    const playX = waveStartX + progress * totalWaveUsedW;
    const trackH = Math.max(2, Math.round(2.4 * resScale));
    ctx.save();
    ctx.fillStyle = theme.unplayedWaveColor;
    drawRoundedRectPath(ctx, waveStartX, rowCenterY - trackH / 2, totalWaveUsedW, trackH, trackH / 2);
    ctx.fill();

    if (progress > 0) {
      ctx.shadowColor = accentColor;
      ctx.shadowBlur = Math.round((8 + 10 * liveEnergy) * resScale);
      ctx.fillStyle = accentColor;
      drawRoundedRectPath(
        ctx,
        waveStartX,
        rowCenterY - trackH / 2,
        Math.max(4, playX - waveStartX),
        trackH,
        trackH / 2
      );
      ctx.fill();

      const orbR = Math.max(4, (4.5 + liveEnergy * 3.5) * resScale);
      ctx.beginPath();
      ctx.arc(playX, rowCenterY, orbR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else {
    for (let i = 0; i < barCount; i++) {
      const basePeak = Math.max(0, Math.min(1, resampledPeaks[i] ?? 0.3));
      const liveRatio = computeLiveBarRatio(i, basePeak);
      const rawBarH = minBarH + (maxBarH - minBarH) * liveRatio;
      const barH = Math.min(maxBarH, Math.max(minBarH, Math.round(rawBarH)));
      const bx = waveStartX + i * stepPx;
      const by = Math.round(rowCenterY - barH / 2);
      const radius = isBlocks ? Math.max(1, Math.round(1.5 * resScale)) : waveBarW / 2;

      const isPlayed = i < activeIdx || (progress >= 0.999 && i <= barCount - 1);
      const isActiveBar = i === activeIdx && progress > 0;
      const distFromHead = Math.abs(i - playheadFloat);

      ctx.save();
      if ((theme.neonGlow || isNeonPulse) && (isPlayed || isActiveBar)) {
        ctx.shadowColor = accentColor;
        ctx.shadowBlur = Math.round((10 + 10 * liveEnergy) * resScale);
      } else if (isActivelyMoving && distFromHead < 4 && (liveEnergy > 0.25 || liveOnset > 0.2)) {
        ctx.shadowColor = accentColor;
        ctx.shadowBlur = Math.round((4 + 8 * Math.max(liveEnergy, liveOnset)) * resScale);
      } else if (needsBackdropShadow && !isPlayed) {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
        ctx.shadowBlur = Math.round(4 * resScale);
      }

      if (isLedVuMeter) {
        // Multi-cell vertical studio LED meter blocks
        const cellH = Math.max(2.5, Math.round(3.6 * resScale));
        const cellGap = Math.max(1.5, Math.round(2.0 * resScale));
        const cellStep = cellH + cellGap;
        const maxCells = Math.max(3, Math.floor(maxBarH / cellStep));
        const litCells = Math.max(1, Math.round(liveRatio * maxCells));
        const activeCol = isPlayed || isActiveBar ? accentColor : theme.unplayedWaveColor;
        const baseBottom = rowCenterY + (maxCells * cellStep) / 2;
        for (let c = 0; c < maxCells; c++) {
          const cy = Math.round(baseBottom - (c + 1) * cellStep);
          const isLit = c < litCells;
          if (isLit) {
            ctx.globalAlpha = c === litCells - 1 && (isPlayed || isActiveBar) ? 1 : 0.85;
            ctx.fillStyle = c === maxCells - 1 && isLit ? '#FFFFFF' : activeCol;
          } else {
            ctx.globalAlpha = 0.16;
            ctx.fillStyle = theme.unplayedWaveColor;
          }
          drawRoundedRectPath(ctx, bx, cy, waveBarW, cellH, Math.max(1, resScale));
          ctx.fill();
        }
      } else if (isVelvetBars) {
        // Ultra-sleek slender studio bars standing above horizon + soft mirror reflection
        const horizonY = rowCenterY + Math.round(maxBarH * 0.22);
        const upH = Math.max(minBarH, Math.round(barH * 0.72));
        const refH = Math.max(2, Math.round(upH * 0.34));
        const activeCol = isPlayed || isActiveBar ? accentColor : theme.unplayedWaveColor;
        ctx.fillStyle = activeCol;
        drawRoundedRectPath(ctx, bx, horizonY - upH, waveBarW, upH, waveBarW / 2);
        ctx.fill();
        ctx.globalAlpha = isPlayed || isActiveBar ? 0.28 : 0.14;
        drawRoundedRectPath(ctx, bx, horizonY + Math.round(2 * resScale), waveBarW, refH, waveBarW / 2);
        ctx.fill();
      } else if (isSacredPeaks) {
        // Crystalline diamond spires
        const cx = bx + waveBarW / 2;
        const hw = Math.max(1.8, waveBarW * 0.58);
        const hh = Math.max(3, barH * 0.55);
        ctx.fillStyle = isPlayed || isActiveBar ? accentColor : theme.unplayedWaveColor;
        ctx.beginPath();
        ctx.moveTo(cx, rowCenterY - hh);
        ctx.lineTo(cx + hw, rowCenterY);
        ctx.lineTo(cx, rowCenterY + hh);
        ctx.lineTo(cx - hw, rowCenterY);
        ctx.closePath();
        ctx.fill();
      } else if (isOrbitalRings) {
        const cx = bx + waveBarW / 2;
        const ringR = Math.max(2.2, Math.min(maxBarH * 0.36, (barH * 0.28) + 1.5 * resScale));
        const activeColor = isPlayed || isActiveBar ? accentColor : theme.unplayedWaveColor;
        ctx.fillStyle = activeColor;
        ctx.beginPath();
        ctx.arc(cx, rowCenterY, Math.max(1.5, ringR * 0.45), 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = isPlayed || isActiveBar ? 0.55 : 0.28;
        ctx.strokeStyle = activeColor;
        ctx.lineWidth = Math.max(1, 1.4 * resScale);
        ctx.beginPath();
        ctx.arc(cx, rowCenterY, ringR, 0, Math.PI * 2);
        ctx.stroke();
      } else if (isDots) {
        const dotR = Math.max(2, waveBarW / 2);
        const offsetH = Math.round((barH - dotR * 2) * 0.42);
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

      if (isNeonPulse && (isPlayed || isActiveBar)) {
        const capH = Math.max(2, Math.round(2.5 * resScale));
        const capY = Math.max(rowCenterY - maxBarH * 0.65, by - Math.round(4.5 * resScale));
        ctx.fillStyle = '#FFFFFF';
        drawRoundedRectPath(ctx, bx, capY, waveBarW, capH, capH / 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Draw `Show transcript` / subtitle inside player block
  if (hasTranscript && showChrome) {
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
  ctx.restore();
  }

  yCursor += playerBlockH + footerGapY;

  // Draw Optional Footer Mention
  if (hasFooter && footerEl.visible) {
    ctx.save();
    if (footerEl.dx !== 0 || footerEl.dy !== 0) {
      ctx.translate(footerEl.dx, footerEl.dy);
    }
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
    opts.showWatermark !== false,
    canvasEls.watermark
  );

  ctx.restore();
}
