import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeTextOverlaySignature,
  createTextOverlayItem,
  normalizeTextOverlayItem,
  renderTextOverlaysOnCanvas,
  resolveTextOverlayFrameState,
} from './studioTextOverlays';

function createMockCtx() {
  const fillTextCalls: Array<{ text: string; x: number; y: number }> = [];
  const ctx = {
    font: '',
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    globalAlpha: 1,
    textBaseline: 'alphabetic',
    textAlign: 'left',
    shadowColor: '',
    shadowBlur: 0,
    shadowOffsetY: 0,
    save: () => {},
    restore: () => {},
    translate: () => {},
    scale: () => {},
    beginPath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    quadraticCurveTo: () => {},
    closePath: () => {},
    fill: () => {},
    stroke: () => {},
    measureText: (txt: string) => ({ width: txt.length * 14 }),
    fillText: (text: string, x: number, y: number) => {
      fillTextCalls.push({ text, x, y });
    },
  } as unknown as CanvasRenderingContext2D;
  return { ctx, fillTextCalls };
}

test('createTextOverlayItem & normalizeTextOverlayItem clamp coordinates and timing safely', () => {
  const item = createTextOverlayItem({
    text: 'Rappel du jour',
    startSec: 9,
    durationSec: 6,
    xPct: 120,
    yPct: -5,
    fontSizePct: 22,
    maxTimelineSec: 12,
  });

  assert.equal(item.text, 'Rappel du jour');
  assert.equal(item.startSec, 9);
  assert.equal(item.durationSec, 3);
  assert.equal(item.xPct, 94);
  assert.equal(item.yPct, 6);
  assert.equal(item.fontSizePct, 12);

  const clamped = normalizeTextOverlayItem({ ...item, durationSec: 0.01 }, 12);
  assert.equal(clamped.durationSec, 0.25);
});

test('resolveTextOverlayFrameState hides outside [startSec, startSec+durationSec] and fades cleanly', () => {
  const item = createTextOverlayItem({
    startSec: 2,
    durationSec: 4,
    transition: 'fade',
    opacityPct: 100,
  });

  assert.equal(resolveTextOverlayFrameState(item, 1.5).visible, false);
  assert.equal(resolveTextOverlayFrameState(item, 6.2).visible, false);

  const mid = resolveTextOverlayFrameState(item, 4);
  assert.equal(mid.visible, true);
  assert.equal(mid.opacity, 1);

  const edge = resolveTextOverlayFrameState(item, 2.05);
  assert.equal(edge.visible, true);
  assert.ok(edge.opacity > 0 && edge.opacity < 1);
});

test('renderTextOverlaysOnCanvas draws only active timed text blocks with wrapping and signature changes', () => {
  const first = createTextOverlayItem({
    id: 't1',
    text: 'Premier texte assez long pour envelopper proprement',
    startSec: 0,
    durationSec: 3,
    bgStyle: 'dark_pill',
  });
  const second = createTextOverlayItem({
    id: 't2',
    text: 'Deuxième texte',
    startSec: 4,
    durationSec: 3,
    bgStyle: 'light_pill',
  });

  const { ctx, fillTextCalls } = createMockCtx();
  const boxesAt1 = renderTextOverlaysOnCanvas(ctx, [first, second], 1.2, 1080, 1920);
  assert.equal(boxesAt1.length, 1);
  assert.equal(boxesAt1[0].id, 't1');
  assert.ok(fillTextCalls.length >= 1);

  const { ctx: ctx2, fillTextCalls: calls2 } = createMockCtx();
  const boxesAt5 = renderTextOverlaysOnCanvas(ctx2, [first, second], 5, 1080, 1920);
  assert.equal(boxesAt5.length, 1);
  assert.equal(boxesAt5[0].id, 't2');
  assert.ok(calls2.some((c) => c.text === 'Deuxième texte'));

  const sigA = computeTextOverlaySignature([first, second]);
  const sigB = computeTextOverlaySignature([{ ...first, text: 'Modifié' }, second]);
  assert.notEqual(sigA, sigB);
});
