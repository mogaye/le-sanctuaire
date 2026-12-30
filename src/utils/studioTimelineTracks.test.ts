import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addElementToTrack,
  canAddKindToTrack,
  computeMaxUniversalTimelineDuration,
  computeSequentialStartSec,
  computeTrackKindSummary,
  copyElementToClipboard,
  createTimelineElement,
  createUniversalTrack,
  deserializeUniversalTracksFromDraft,
  duplicateElementInTrack,
  findAdjacentVisualCuts,
  getElementTrackCategory,
  getTrackCategory,
  moveElementBetweenTracks,
  packElementsIntoSubLanes,
  pasteElementFromClipboard,
  reflowBuiltinContinuityElements,
  removeElementFromTrack,
  reorderBuiltinElementsByCenterSec,
  resolveActiveVisualElements,
  serializeUniversalTracksForDraft,
  splitElementInTrack,
  universalTracksToSerializedAudioTracks,
  updateElementInTrack,
} from './studioTimelineTracks.ts';

test('Track accepts unlimited elements of the same type sequentially without replacing', () => {
  let tracks = [createUniversalTrack('Piste 1', 0)];
  const tId = tracks[0].id;

  // Add 12 videos sequentially on the exact same track
  for (let i = 0; i < 12; i++) {
    const startSec = computeSequentialStartSec(tracks[0]);
    const el = createTimelineElement({
      kind: 'video',
      label: `Vidéo ${i + 1}`,
      url: `https://example.com/v${i + 1}.mp4`,
      startSec,
      durationSec: 5,
    });
    tracks = addElementToTrack(tracks, tId, el);
  }

  assert.equal(tracks.length, 1, 'No track should ever be auto-created');
  assert.equal(tracks[0].elements.length, 12);
  assert.equal(computeMaxUniversalTimelineDuration(tracks), 60);
  assert.equal(computeTrackKindSummary(tracks[0]), 'Vidéo · 12');
});

test('First element kind never restricts subsequent elements (free mixed track)', () => {
  let tracks = [createUniversalTrack('Piste Libre', 0)];
  const tId = tracks[0].id;

  const sequence: Array<'video' | 'image' | 'music' | 'voice' | 'sfx' | 'text'> = [
    'video',
    'image',
    'music',
    'voice',
    'sfx',
    'video',
    'text',
  ];

  for (let i = 0; i < sequence.length; i++) {
    const kind = sequence[i];
    const startSec = computeSequentialStartSec(tracks[0]);
    const el = createTimelineElement({
      kind,
      label: `${kind}-${i + 1}`,
      url: kind === 'video' || kind === 'image' ? `https://example.com/${kind}${i}` : undefined,
      presetId: kind === 'music' ? 'rain_soft' : undefined,
      sfxId: kind === 'sfx' ? 'sfx_crystal_bell' : undefined,
      text: kind === 'text' ? 'Bismillah' : undefined,
      startSec,
      durationSec: 4,
    });
    tracks = addElementToTrack(tracks, tId, el);
  }

  assert.equal(tracks.length, 1, 'Mixing media types must not create new tracks');
  assert.equal(tracks[0].elements.length, 7);
  assert.deepEqual(
    tracks[0].elements.map((e) => e.kind),
    sequence
  );
  assert.match(computeTrackKindSummary(tracks[0]), /^Mixte · 7/);
});

test('Elements remain independent during update, duplicate, split, copy, paste, move, and delete', () => {
  const t1 = createUniversalTrack('Piste A', 0);
  const t2 = createUniversalTrack('Piste B', 1);
  let tracks = [t1, t2];

  const vid = createTimelineElement({
    kind: 'video',
    label: 'Intro',
    url: 'https://example.com/intro.mp4',
    startSec: 0,
    durationSec: 10,
    trimStartSec: 2,
  });
  tracks = addElementToTrack(tracks, t1.id, vid);

  // Split at 4s => left [0,4] trim 2, right [4,10] trim 6
  const splitRes = splitElementInTrack(tracks, t1.id, vid.id, 4);
  tracks = splitRes.tracks;
  assert.ok(splitRes.rightElementId);
  assert.equal(tracks[0].elements.length, 2);
  assert.equal(tracks[0].elements[0].durationSec, 4);
  assert.equal(tracks[0].elements[0].trimStartSec, 2);
  assert.equal(tracks[0].elements[1].startSec, 4);
  assert.equal(tracks[0].elements[1].durationSec, 6);
  assert.equal(tracks[0].elements[1].trimStartSec, 6);

  // Update right element independently without changing left element
  tracks = updateElementInTrack(tracks, t1.id, splitRes.rightElementId!, {
    label: 'Intro Part 2',
    volumePct: 55,
  });
  assert.equal(tracks[0].elements[0].label, 'Intro');
  assert.equal(tracks[0].elements[1].label, 'Intro Part 2');
  assert.equal(tracks[0].elements[1].volumePct, 55);

  // Duplicate
  const dupRes = duplicateElementInTrack(tracks, t1.id, tracks[0].elements[0].id);
  tracks = dupRes.tracks;
  assert.ok(dupRes.createdElementId);
  assert.equal(tracks[0].elements.length, 3);
  assert.equal(tracks[0].elements[2].startSec, 4);

  // Copy & Paste onto Track B at 12s
  const clipboard = copyElementToClipboard(t1.id, tracks[0].elements[1]);
  const pasteRes = pasteElementFromClipboard(tracks, t2.id, clipboard, 12);
  tracks = pasteRes.tracks;
  assert.ok(pasteRes.createdElementId);
  assert.equal(tracks[1].elements.length, 1);
  assert.equal(tracks[1].elements[0].startSec, 12);
  assert.notEqual(pasteRes.createdElementId, tracks[0].elements[1].id);

  // Move element from Track A to Track B
  tracks = moveElementBetweenTracks(tracks, t1.id, t2.id, dupRes.createdElementId!, 2);
  assert.equal(tracks[0].elements.length, 2);
  assert.equal(tracks[1].elements.length, 2);

  // Delete single element without affecting siblings
  tracks = removeElementFromTrack(tracks, t2.id, pasteRes.createdElementId!);
  assert.equal(tracks[1].elements.length, 1);
  assert.equal(tracks[1].elements[0].id, dupRes.createdElementId);
});

test('Overlapping elements stack into visual sub-lanes without altering timing', () => {
  const e1 = createTimelineElement({ kind: 'video', startSec: 0, durationSec: 10 });
  const e2 = createTimelineElement({ kind: 'image', startSec: 2, durationSec: 6 });
  const e3 = createTimelineElement({ kind: 'text', startSec: 4, durationSec: 4 });
  const e4 = createTimelineElement({ kind: 'image', startSec: 10, durationSec: 3 });

  const packed = packElementsIntoSubLanes([e1, e2, e3, e4]);
  assert.equal(packed.laneCount, 3);
  // Timing unchanged
  assert.equal(e2.startSec, 2);
  assert.equal(e3.startSec, 4);
  // e4 fits back onto lane 0 right after e1
  const e4Lane = packed.lanes.find((l) => l.element.id === e4.id)?.laneIndex;
  assert.equal(e4Lane, 0);
});

test('Audio conversion, active visuals resolution, and draft round-trip preserve all tracks', () => {
  let tracks = [createUniversalTrack('Mixte', 0)];
  const tId = tracks[0].id;
  tracks = addElementToTrack(
    tracks,
    tId,
    createTimelineElement({
      kind: 'image',
      label: 'Photo',
      url: 'https://example.com/p.jpg',
      startSec: 1,
      durationSec: 5,
    })
  );
  tracks = addElementToTrack(
    tracks,
    tId,
    createTimelineElement({
      kind: 'music',
      label: 'Pluie',
      presetId: 'rain_soft',
      startSec: 0,
      durationSec: 8,
      loop: true,
    })
  );
  tracks = addElementToTrack(
    tracks,
    tId,
    createTimelineElement({
      kind: 'sfx',
      label: 'Cloche',
      sfxId: 'sfx_crystal_bell',
      startSec: 3,
      durationSec: 2,
    })
  );

  assert.equal(resolveActiveVisualElements(tracks, 2).length, 1);
  assert.equal(resolveActiveVisualElements(tracks, 7).length, 0);

  const audioTracks = universalTracksToSerializedAudioTracks(tracks);
  assert.equal(audioTracks.length, 1);
  assert.equal(audioTracks[0].clips.length, 2);

  const serialized = serializeUniversalTracksForDraft(tracks);
  const restored = deserializeUniversalTracksFromDraft(serialized);
  assert.equal(restored.length, 1);
  assert.equal(restored[0].elements.length, 3);
  assert.deepEqual(
    restored[0].elements.map((e) => e.kind),
    ['image', 'music', 'sfx']
  );
});

test('Built-in V1/A1 continuity reflow places clips strictly before or after base clip with zero overlap', () => {
  const baseDur = 30;
  const intro = createTimelineElement({
    kind: 'image',
    label: 'Intro',
    durationSec: 5,
    continuitySlot: 'before',
    continuityOrder: 0,
  });
  const outro1 = createTimelineElement({
    kind: 'video',
    label: 'Suite 1',
    durationSec: 8,
    continuitySlot: 'after',
    continuityOrder: 0,
  });
  const outro2 = createTimelineElement({
    kind: 'image',
    label: 'Suite 2',
    durationSec: 4,
    continuitySlot: 'after',
    continuityOrder: 1,
  });

  const packed = reflowBuiltinContinuityElements([outro2, intro, outro1], baseDur);
  assert.equal(packed.beforeTotalSec, 5);
  assert.equal(packed.afterTotalSec, 12);
  assert.equal(packed.totalSec, 47);
  const byLabel = new Map(packed.elements.map((e) => [e.label, e]));
  assert.equal(byLabel.get('Intro')?.startSec, 0);
  // Base clip occupies [5, 35) — after clips start right at 35
  assert.equal(byLabel.get('Suite 1')?.startSec, 35);
  assert.equal(byLabel.get('Suite 2')?.startSec, 43);

  // Removing intro shifts base back to 0 and outro clips back by 5s
  const withoutIntro = reflowBuiltinContinuityElements([outro1, outro2], baseDur);
  assert.equal(withoutIntro.beforeTotalSec, 0);
  assert.equal(withoutIntro.totalSec, 42);
  assert.equal(withoutIntro.elements[0].startSec, 30);
  assert.equal(withoutIntro.elements[1].startSec, 38);
});

test('Empty-base V1 packs images and videos together with zero gap, supports slide reorder and per-cut transitions', () => {
  const img1 = createTimelineElement({
    kind: 'image',
    label: 'Photo 1',
    url: 'https://example.com/1.jpg',
    durationSec: 4,
    continuityOrder: 0,
    outTransitionId: 'silk_crossfade',
    outTransitionDurationSec: 0.9,
  });
  const vid1 = createTimelineElement({
    kind: 'video',
    label: 'Clip 1',
    url: 'https://example.com/1.mp4',
    durationSec: 6,
    continuityOrder: 1,
  });
  const img2 = createTimelineElement({
    kind: 'image',
    label: 'Photo 2',
    url: 'https://example.com/2.jpg',
    durationSec: 5,
    continuityOrder: 2,
  });

  const packed = reflowBuiltinContinuityElements([img1, vid1, img2], 0);
  assert.equal(packed.beforeTotalSec, 0);
  assert.equal(packed.totalSec, 15);
  assert.deepEqual(
    packed.elements.map((e) => e.startSec),
    [0, 4, 10]
  );

  // Adjacent cuts between (Photo 1 -> Clip 1) and (Clip 1 -> Photo 2)
  const cuts = findAdjacentVisualCuts(packed.elements);
  assert.equal(cuts.length, 2);
  assert.equal(cuts[0].cutSec, 4);
  assert.equal(cuts[0].transitionId, 'silk_crossfade');
  assert.equal(cuts[0].durationSec, 0.9);
  assert.equal(cuts[1].cutSec, 10);
  assert.equal(cuts[1].transitionId, 'none');

  // Slide-to-reorder: drag Photo 2 to start (centerSec = 1s)
  const reordered = reorderBuiltinElementsByCenterSec(packed.elements, img2.id, 1, 0);
  assert.deepEqual(
    reordered.map((e) => e.label),
    ['Photo 2', 'Photo 1', 'Clip 1']
  );
  assert.deepEqual(
    reordered.map((e) => e.startSec),
    [0, 5, 9]
  );

  // Draft round-trip preserves per-cut transition fields
  const track = { ...createUniversalTrack('V1 Médias', 0), elements: packed.elements };
  const restored = deserializeUniversalTracksFromDraft(serializeUniversalTracksForDraft([track]));
  assert.equal(restored[0].elements[0].outTransitionId, 'silk_crossfade');
  assert.equal(restored[0].elements[0].outTransitionDurationSec, 0.9);
});

test('Strict track categories keep images+videos together while separating audio, SFX, and text', () => {
  assert.equal(getElementTrackCategory('image'), 'media');
  assert.equal(getElementTrackCategory('video'), 'media');
  assert.equal(getElementTrackCategory('voice'), 'audio');
  assert.equal(getElementTrackCategory('music'), 'audio');
  assert.equal(getElementTrackCategory('sfx'), 'sfx');
  assert.equal(getElementTrackCategory('text'), 'text');

  const emptyTrack = createUniversalTrack('Piste 1', 0);
  assert.equal(getTrackCategory(emptyTrack), 'empty');
  assert.equal(canAddKindToTrack(emptyTrack, 'image'), true);
  assert.equal(canAddKindToTrack(emptyTrack, 'voice'), true);
  assert.equal(canAddKindToTrack(emptyTrack, 'sfx'), true);

  const mediaTrack = {
    ...emptyTrack,
    elements: [createTimelineElement({ kind: 'image', label: 'Photo' })],
  };
  assert.equal(getTrackCategory(mediaTrack), 'media');
  assert.equal(canAddKindToTrack(mediaTrack, 'image'), true);
  assert.equal(canAddKindToTrack(mediaTrack, 'video'), true);
  assert.equal(canAddKindToTrack(mediaTrack, 'voice'), false);
  assert.equal(canAddKindToTrack(mediaTrack, 'music'), false);
  assert.equal(canAddKindToTrack(mediaTrack, 'sfx'), false);
  assert.equal(canAddKindToTrack(mediaTrack, 'text'), false);

  const audioTrack = {
    ...createUniversalTrack('Audio 1', 1),
    elements: [createTimelineElement({ kind: 'voice', label: 'Voix' })],
  };
  assert.equal(getTrackCategory(audioTrack), 'audio');
  assert.equal(canAddKindToTrack(audioTrack, 'voice'), true);
  assert.equal(canAddKindToTrack(audioTrack, 'music'), true);
  assert.equal(canAddKindToTrack(audioTrack, 'image'), false);
  assert.equal(canAddKindToTrack(audioTrack, 'video'), false);
  assert.equal(canAddKindToTrack(audioTrack, 'sfx'), false);

  const sfxTrack = {
    ...createUniversalTrack('SFX 1', 2),
    elements: [createTimelineElement({ kind: 'sfx', label: 'Pluie' })],
  };
  assert.equal(getTrackCategory(sfxTrack), 'sfx');
  assert.equal(canAddKindToTrack(sfxTrack, 'sfx'), true);
  assert.equal(canAddKindToTrack(sfxTrack, 'voice'), false);
  assert.equal(canAddKindToTrack(sfxTrack, 'image'), false);
});
