import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  computeImageOverlaySignature,
  createImageOverlayItem,
  normalizeImageOverlayItem,
  resolveImageOverlayFrameState,
} from './studioImageOverlays';

describe('studioImageOverlays', () => {
  it('creates and clamps normalized overlay properties across full space and timeline', () => {
    const item = createImageOverlayItem({
      url: 'https://example.com/photo.jpg',
      label: 'Vignette',
      startSec: 2.5,
      durationSec: 4.5,
      xPct: 120,
      yPct: -15,
      widthPct: 150,
      opacityPct: 140,
      fitMode: 'cover',
      transition: 'zoom',
      maxTimelineSec: 12,
    });

    assert.equal(item.label, 'Vignette');
    assert.equal(item.startSec, 2.5);
    assert.equal(item.durationSec, 4.5);
    assert.equal(item.xPct, 100);
    assert.equal(item.yPct, 0);
    assert.equal(item.widthPct, 100);
    assert.equal(item.opacityPct, 100);
    assert.equal(item.fitMode, 'cover');
    assert.equal(item.transition, 'zoom');

    const clampedEnd = normalizeImageOverlayItem(
      { ...item, startSec: 10, durationSec: 8 },
      12
    );
    assert.equal(clampedEnd.startSec, 10);
    assert.equal(clampedEnd.durationSec, 2);

    const sig = computeImageOverlaySignature([item]);
    assert.ok(sig.includes('cover'));
    assert.ok(sig.includes('zoom'));
    assert.equal(computeImageOverlaySignature([]), 'noimgov');
  });

  it('computes frame visibility and fade/zoom/slide_up transition envelopes accurately', () => {
    const fadeItem = createImageOverlayItem({
      url: 'https://example.com/a.png',
      startSec: 2,
      durationSec: 4,
      opacityPct: 80,
      transition: 'fade',
    });

    assert.equal(resolveImageOverlayFrameState(fadeItem, 1.99), null);
    assert.equal(resolveImageOverlayFrameState(fadeItem, 6.0), null);

    const entryState = resolveImageOverlayFrameState(fadeItem, 2.02);
    assert.ok(entryState);
    assert.ok(entryState!.alpha > 0 && entryState!.alpha < 0.8);

    const midState = resolveImageOverlayFrameState(fadeItem, 4.0);
    assert.ok(midState);
    assert.ok(Math.abs(midState!.alpha - 0.8) < 1e-6);
    assert.equal(midState!.scaleMultiplier, 1);
    assert.equal(midState!.translateYRatio, 0);

    const zoomItem = createImageOverlayItem({
      url: 'https://example.com/b.png',
      startSec: 1,
      durationSec: 4,
      transition: 'zoom',
    });
    const zoomEntry = resolveImageOverlayFrameState(zoomItem, 1.05);
    assert.ok(zoomEntry);
    assert.ok(zoomEntry!.scaleMultiplier < 1 && zoomEntry!.scaleMultiplier >= 0.86);

    const slideItem = createImageOverlayItem({
      url: 'https://example.com/c.png',
      startSec: 1,
      durationSec: 4,
      transition: 'slide_up',
    });
    const slideEntry = resolveImageOverlayFrameState(slideItem, 1.05);
    assert.ok(slideEntry);
    assert.ok(slideEntry!.translateYRatio > 0);
  });
});
