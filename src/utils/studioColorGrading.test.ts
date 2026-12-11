import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_STUDIO_COLOR_GRADING,
  STUDIO_COLOR_PRESETS,
  applyColorPresetToGrading,
  buildAdvancedCanvasFilter,
  buildPresetThumbnailCssFilter,
  isColorGradingModified,
  normalizeStudioColorGrading,
  serializeColorGradingSignature,
} from './studioColorGrading';

test('STUDIO_COLOR_PRESETS includes natural and cinematic presets and applies cleanly', () => {
  assert.ok(STUDIO_COLOR_PRESETS.length >= 6);
  const natural = STUDIO_COLOR_PRESETS.find((p) => p.id === 'natural');
  assert.ok(natural);
  const appliedNatural = applyColorPresetToGrading(natural!);
  assert.equal(appliedNatural.presetId, 'natural');
  assert.equal(isColorGradingModified(appliedNatural), false);

  const gold = STUDIO_COLOR_PRESETS.find((p) => p.id === 'cinematic_gold');
  assert.ok(gold);
  const appliedGold = applyColorPresetToGrading(gold!);
  assert.equal(appliedGold.presetId, 'cinematic_gold');
  assert.equal(isColorGradingModified(appliedGold), true);
  assert.ok(appliedGold.temperature > 0);
});

test('normalizeStudioColorGrading clamps out-of-range values reliably', () => {
  const norm = normalizeStudioColorGrading({
    exposure: 250,
    contrast: -500,
    saturation: 999,
    vignette: -12,
    bgZoomScale: 400,
    bgRotationDeg: 80,
  });
  assert.equal(norm.exposure, 100);
  assert.equal(norm.contrast, -100);
  assert.equal(norm.saturation, 100);
  assert.equal(norm.vignette, 0);
  assert.equal(norm.bgZoomScale, 160);
  assert.equal(norm.bgRotationDeg, 15);
});

test('buildAdvancedCanvasFilter combines base sliders with advanced exposure/contrast/saturation/blur', () => {
  const neutral = buildAdvancedCanvasFilter(50, 50, 50, DEFAULT_STUDIO_COLOR_GRADING, 1);
  assert.equal(neutral.cssFilter, 'none');
  assert.equal(neutral.blurPx, 0);
  assert.equal(neutral.sharpenAmount, 0);

  const graded = buildAdvancedCanvasFilter(
    50,
    50,
    70,
    { ...DEFAULT_STUDIO_COLOR_GRADING, exposure: 30, contrast: 25, saturation: -100, blur: 50 },
    1
  );
  assert.ok(graded.cssFilter.includes('brightness('));
  assert.ok(graded.cssFilter.includes('contrast('));
  assert.ok(graded.cssFilter.includes('saturate(0.00)'));
  assert.ok(graded.cssFilter.includes('blur('));
  assert.ok(graded.sharpenAmount > 0);
  assert.ok(graded.blurPx > 0);
});

test('serializeColorGradingSignature reflects any grading change', () => {
  const a = serializeColorGradingSignature(DEFAULT_STUDIO_COLOR_GRADING);
  const b = serializeColorGradingSignature({
    ...DEFAULT_STUDIO_COLOR_GRADING,
    temperature: 22,
  });
  assert.notEqual(a, b);
  const thumbFilter = buildPresetThumbnailCssFilter(STUDIO_COLOR_PRESETS[1]);
  assert.ok(thumbFilter.length > 0);
});
