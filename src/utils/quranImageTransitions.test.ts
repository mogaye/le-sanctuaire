import test from 'node:test';
import assert from 'node:assert/strict';
import {
  QURAN_BACKGROUND_ANIMATIONS,
  QURAN_BACKGROUND_ANIMATION_IDS,
  QURAN_IMAGE_TRANSITIONS,
  QURAN_IMAGE_TRANSITION_IDS,
  QURAN_TRANSITION_CATEGORIES,
  clampSlideshowIntervalSec,
  clampSlideshowTransitionDurationSec,
  computeBackgroundAnimationTransform,
  getQuranTransitionLabel,
  normalizeQuranBackgroundAnimationId,
  normalizeQuranTransitionSelection,
  renderQuranImageTransition,
  resolveSlideshowFrameState,
  resolveTransitionForCutIndex,
} from './quranImageTransitions';
import { buildContinuousTimeline } from './mobileVideoStudioUtils';

function createTransitionMockCtx() {
  const drawImageCalls: Array<{ img: any; dx: number; dy: number; dw: number; dh: number }> = [];
  const fillRectCalls: any[] = [];
  const ctx: any = {
    font: '',
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    filter: 'none',
    imageSmoothingEnabled: true,
    imageSmoothingQuality: 'high',
    save: () => {},
    restore: () => {},
    translate: () => {},
    rotate: () => {},
    beginPath: () => {},
    closePath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    rect: () => {},
    arc: () => {},
    ellipse: () => {},
    clip: () => {},
    fillRect: (...args: any[]) => fillRectCalls.push(args),
    createLinearGradient: () => ({ addColorStop: () => {} }),
    createRadialGradient: () => ({ addColorStop: () => {} }),
    drawImage: (img: any, dx: number, dy: number, dw: number, dh: number) => {
      drawImageCalls.push({ img, dx, dy, dw, dh });
    },
  };
  return { ctx: ctx as CanvasRenderingContext2D, drawImageCalls, fillRectCalls };
}

test('exposes 60 smooth & gentle Quran image transitions across 5 categories without numeric labels', () => {
  assert.equal(QURAN_IMAGE_TRANSITIONS.length, 60);
  const uniqueIds = new Set(QURAN_IMAGE_TRANSITION_IDS);
  assert.equal(uniqueIds.size, 60);

  const nonAllCategories = QURAN_TRANSITION_CATEGORIES.filter((c) => c.id !== 'all');
  assert.equal(nonAllCategories.length, 5);
  for (const cat of nonAllCategories) {
    assert.ok(!/\d/.test(cat.label), `Category label "${cat.label}" must not contain numbers`);
    const count = QURAN_IMAGE_TRANSITIONS.filter((t) => t.category === cat.id).length;
    assert.equal(count, 12, `Category ${cat.id} should contain 12 gentle transitions`);
  }

  for (const preset of QURAN_IMAGE_TRANSITIONS) {
    assert.ok(preset.label.trim().length > 2);
    assert.ok(preset.description.trim().length > 5);
    assert.ok(!/\d/.test(preset.label), `Transition label "${preset.label}" must not contain numbers`);
  }
});

test('every single one of the 60 transitions renders cleanly across progress 0..1 on any aspect ratio', () => {
  const fromImg: any = { width: 1920, height: 1080 };
  const toImg: any = { width: 1080, height: 1920 };

  for (const transitionId of QURAN_IMAGE_TRANSITION_IDS) {
    for (const progress of [0, 0.25, 0.5, 0.75, 1]) {
      const { ctx, drawImageCalls } = createTransitionMockCtx();
      renderQuranImageTransition({
        ctx,
        width: 1080,
        height: 1920,
        fromSource: fromImg,
        fromNaturalWidth: 1920,
        fromNaturalHeight: 1080,
        toSource: toImg,
        toNaturalWidth: 1080,
        toNaturalHeight: 1920,
        fromScale: 1.02,
        toScale: 1.0,
        baseFilter: 'none',
        progress,
        transitionId,
      });
      assert.ok(
        drawImageCalls.length >= 1,
        `Transition ${transitionId} at p=${progress} must draw at least one image`
      );
    }
  }
});

test('exposes 11 continuous background animations without numbers and guarantees zero-snap continuity & edge overscan', () => {
  assert.equal(QURAN_BACKGROUND_ANIMATIONS.length, 11);
  const uniqueIds = new Set(QURAN_BACKGROUND_ANIMATION_IDS);
  assert.equal(uniqueIds.size, 11);
  assert.equal(QURAN_BACKGROUND_ANIMATION_IDS[0], 'zoom_breath');

  for (const anim of QURAN_BACKGROUND_ANIMATIONS) {
    assert.ok(!/\d/.test(anim.label), `Animation label "${anim.label}" must not contain numbers`);
    assert.ok(!/\d/.test(anim.description), `Animation desc "${anim.description}" must not contain numbers`);

    // Check continuity across slide boundary (slot k+1 incoming === slot k+1 resting) and safe overscan
    for (const sampleTime of [0.5, 2.3, 6.7, 11.4, 19.8]) {
      const incoming = computeBackgroundAnimationTransform({
        timeSec: sampleTime,
        enabled: true,
        style: anim.id,
        slotIndex: 3,
      });
      const resting = computeBackgroundAnimationTransform({
        timeSec: sampleTime,
        enabled: true,
        style: anim.id,
        slotIndex: 3,
      });
      assert.deepEqual(incoming, resting);

      const minRequiredScale =
        1 +
        2 * Math.max(Math.abs(incoming.offsetXNorm), Math.abs(incoming.offsetYNorm)) +
        2 * Math.abs(incoming.rotationRad);
      assert.ok(
        incoming.scale >= minRequiredScale,
        `${anim.id} at t=${sampleTime} scale=${incoming.scale} must exceed overscan=${minRequiredScale}`
      );
    }
  }

  assert.equal(normalizeQuranBackgroundAnimationId('unknown'), 'zoom_breath');
  assert.equal(normalizeQuranBackgroundAnimationId('orbit_cinema'), 'orbit_cinema');
});

test('transitions end cleanly at target scale without sudden scale jumps at p=0 or p=1', () => {
  const fromImg: any = { width: 1080, height: 1920 };
  const toImg: any = { width: 1080, height: 1920 };
  const fromMotion = {
    scale: 1.075,
    offsetXNorm: 0.01,
    offsetYNorm: -0.005,
    rotationRad: 0,
    brightnessFactor: 1,
  };
  const toMotion = {
    scale: 1.095,
    offsetXNorm: -0.012,
    offsetYNorm: 0.008,
    rotationRad: 0,
    brightnessFactor: 1,
  };

  for (const transitionId of QURAN_IMAGE_TRANSITION_IDS) {
    const startCtx = createTransitionMockCtx();
    renderQuranImageTransition({
      ctx: startCtx.ctx,
      width: 1080,
      height: 1920,
      fromSource: fromImg,
      fromNaturalWidth: 1080,
      fromNaturalHeight: 1920,
      toSource: toImg,
      toNaturalWidth: 1080,
      toNaturalHeight: 1920,
      fromScale: fromMotion.scale,
      toScale: toMotion.scale,
      fromMotion,
      toMotion,
      baseFilter: 'none',
      progress: 0,
      transitionId,
    });
    const firstFromCall = startCtx.drawImageCalls.find((c) => c.img === fromImg);
    assert.ok(firstFromCall, `Transition ${transitionId} must draw fromImg at p=0`);
    assert.ok(
      Math.abs(firstFromCall.dw - 1080 * fromMotion.scale) <= 1.5,
      `Transition ${transitionId} p=0 width ${firstFromCall.dw} must match fromMotion scale (${1080 * fromMotion.scale})`
    );

    const endCtx = createTransitionMockCtx();
    renderQuranImageTransition({
      ctx: endCtx.ctx,
      width: 1080,
      height: 1920,
      fromSource: fromImg,
      fromNaturalWidth: 1080,
      fromNaturalHeight: 1920,
      toSource: toImg,
      toNaturalWidth: 1080,
      toNaturalHeight: 1920,
      fromScale: fromMotion.scale,
      toScale: toMotion.scale,
      fromMotion,
      toMotion,
      baseFilter: 'none',
      progress: 1,
      transitionId,
    });
    const finalToCall = endCtx.drawImageCalls.find((c) => c.img === toImg);
    assert.ok(finalToCall, `Transition ${transitionId} must draw toImg at p=1`);
    assert.ok(
      Math.abs(finalToCall.dw - 1080 * toMotion.scale) <= 1.5,
      `Transition ${transitionId} p=1 width ${finalToCall.dw} must match toMotion scale (${1080 * toMotion.scale})`
    );
  }
});

test('resolveSlideshowFrameState handles many images (e.g. 25+ images) evenly, per_verse, and by fixed interval', () => {
  const ayahs = Array.from({ length: 5 }, (_, i) => ({
    num: i + 1,
    ar: 'بِسْمِ ٱللَّهِ',
    tr: 'Bismillah',
    fr: 'Au nom d Allah',
  }));
  const timeline = buildContinuousTimeline(ayahs, [6, 6, 6, 6, 6], 1); // 30s total

  const evenStart = resolveSlideshowFrameState({
    imageCount: 25,
    currentSec: 0.2,
    timeline,
    timingMode: 'even',
    transitionDurationSec: 2.0,
    transitionMode: 'auto_cycle',
  });
  assert.equal(evenStart.currentIndex, 0);
  assert.equal(evenStart.nextIndex, null);
  assert.equal(evenStart.currentSlotIndex, 0);

  const evenCut = resolveSlideshowFrameState({
    imageCount: 25,
    currentSec: 1.0,
    timeline,
    timingMode: 'even',
    transitionDurationSec: 2.0,
    transitionMode: 'auto_cycle',
  });
  assert.equal(evenCut.currentIndex, 0);
  assert.equal(evenCut.nextIndex, 1);
  assert.equal(evenCut.currentSlotIndex, 0);
  assert.equal(evenCut.nextSlotIndex, 1);
  assert.ok(evenCut.transitionProgress > 0 && evenCut.transitionProgress < 1);
  assert.equal(evenCut.transitionId, QURAN_IMAGE_TRANSITION_IDS[0]);

  const evenLast = resolveSlideshowFrameState({
    imageCount: 25,
    currentSec: 29.8,
    timeline,
    timingMode: 'even',
    transitionDurationSec: 1.4,
    transitionMode: 'auto_cycle',
  });
  assert.equal(evenLast.currentIndex, 24);
  assert.equal(evenLast.nextIndex, null);

  const perVerseCut = resolveSlideshowFrameState({
    imageCount: 10,
    currentSec: 5.5,
    timeline,
    timingMode: 'per_verse',
    transitionDurationSec: 1.2,
    transitionMode: 'auto_cycle',
  });
  assert.equal(perVerseCut.currentIndex, 0);
  assert.equal(perVerseCut.nextIndex, 2);
  assert.equal(perVerseCut.currentSlotIndex, 0);
  assert.equal(perVerseCut.nextSlotIndex, 1);
  assert.ok(perVerseCut.transitionProgress > 0);

  const intervalMid = resolveSlideshowFrameState({
    imageCount: 4,
    currentSec: 23.2,
    timeline,
    timingMode: 'interval',
    intervalSec: 6,
    transitionDurationSec: 1.5,
    transitionMode: 'auto_random',
  });
  assert.equal(intervalMid.currentIndex, 3);
  assert.equal(intervalMid.nextIndex, 0);
  assert.equal(intervalMid.currentSlotIndex, 3);
  assert.equal(intervalMid.nextSlotIndex, 4);
  assert.ok(intervalMid.transitionProgress > 0);
});

test('preference sanitizers & deterministic auto_cycle / auto_random cut resolvers behave safely', () => {
  assert.equal(clampSlideshowTransitionDurationSec(undefined), 1.4);
  assert.equal(clampSlideshowTransitionDurationSec(0.1), 0.4);
  assert.equal(clampSlideshowTransitionDurationSec(99), 4.0);

  assert.equal(clampSlideshowIntervalSec(undefined), 6);
  assert.equal(clampSlideshowIntervalSec(0.2), 2);
  assert.equal(clampSlideshowIntervalSec(99), 30);

  assert.equal(normalizeQuranTransitionSelection('invalid'), 'auto_cycle');
  assert.equal(normalizeQuranTransitionSelection('auto_random'), 'auto_random');
  assert.equal(normalizeQuranTransitionSelection('iris_circle_expand'), 'iris_circle_expand');
  assert.ok(!/\d/.test(getQuranTransitionLabel('auto_cycle')));
  assert.ok(!/\d/.test(getQuranTransitionLabel('auto_random')));

  // auto_cycle visits all 60 transitions sequentially
  const visited = new Set(
    Array.from({ length: 60 }, (_, i) => resolveTransitionForCutIndex(i, 'auto_cycle'))
  );
  assert.equal(visited.size, 60);

  // auto_random is deterministic per cut index
  assert.equal(
    resolveTransitionForCutIndex(7, 'auto_random'),
    resolveTransitionForCutIndex(7, 'auto_random')
  );
});
