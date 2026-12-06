import test from 'node:test';
import assert from 'node:assert/strict';
import {
  QURAN_IMAGE_TRANSITIONS,
  QURAN_IMAGE_TRANSITION_IDS,
  QURAN_TRANSITION_CATEGORIES,
  clampSlideshowIntervalSec,
  clampSlideshowTransitionDurationSec,
  getQuranTransitionLabel,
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

test('exposes exactly 40 distinct smooth & gentle Quran image transitions across 5 categories', () => {
  assert.equal(QURAN_IMAGE_TRANSITIONS.length, 40);
  const uniqueIds = new Set(QURAN_IMAGE_TRANSITION_IDS);
  assert.equal(uniqueIds.size, 40);

  const nonAllCategories = QURAN_TRANSITION_CATEGORIES.filter((c) => c.id !== 'all');
  assert.equal(nonAllCategories.length, 5);
  for (const cat of nonAllCategories) {
    const count = QURAN_IMAGE_TRANSITIONS.filter((t) => t.category === cat.id).length;
    assert.equal(count, 8, `Category ${cat.id} should contain 8 gentle transitions`);
  }

  for (const preset of QURAN_IMAGE_TRANSITIONS) {
    assert.ok(preset.label.trim().length > 2);
    assert.ok(preset.description.trim().length > 5);
  }
});

test('every single one of the 40 transitions renders cleanly across progress 0..1 on any aspect ratio', () => {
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

test('resolveSlideshowFrameState handles many images (e.g. 25+ images) evenly, per_verse, and by fixed interval', () => {
  const ayahs = Array.from({ length: 5 }, (_, i) => ({
    num: i + 1,
    ar: 'بِسْمِ ٱللَّهِ',
    tr: 'Bismillah',
    fr: 'Au nom d Allah',
  }));
  const timeline = buildContinuousTimeline(ayahs, [6, 6, 6, 6, 6], 1); // 30s total

  // 25 images spread evenly across 30s -> 1.2s per image, transition auto-clamped safely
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

  const evenCut = resolveSlideshowFrameState({
    imageCount: 25,
    currentSec: 1.0, // inside 1.2s * 0.45 = 0.54s window before 1.2s
    timeline,
    timingMode: 'even',
    transitionDurationSec: 2.0,
    transitionMode: 'auto_cycle',
  });
  assert.equal(evenCut.currentIndex, 0);
  assert.equal(evenCut.nextIndex, 1);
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

  // Per-verse mode transitions right before verse boundaries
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
  assert.ok(perVerseCut.transitionProgress > 0);

  // Interval mode cycles seamlessly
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
  assert.ok(getQuranTransitionLabel('auto_cycle').includes('40'));

  // auto_cycle visits all 40 transitions sequentially
  const visited = new Set(
    Array.from({ length: 40 }, (_, i) => resolveTransitionForCutIndex(i, 'auto_cycle'))
  );
  assert.equal(visited.size, 40);

  // auto_random is deterministic per cut index
  assert.equal(
    resolveTransitionForCutIndex(7, 'auto_random'),
    resolveTransitionForCutIndex(7, 'auto_random')
  );
});
