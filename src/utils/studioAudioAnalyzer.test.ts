import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTO_AMB_TRACK_ID,
  AUTO_SFX_TRACK_ID,
  analyzeAudioChannelsForStaging,
  analyzePeaksForStaging,
  buildAutoStagingTracks,
  computePausedTotalDuration,
  insertPausesIntoChannels,
  mapOriginalTimeToPausedTime,
  mapPausedTimeToOriginalTime,
} from './studioAudioAnalyzer';
import { getSfxPresetById } from './studioSoundEffects';
import { getAmbientPresetById } from './studioAmbientAudio';

function buildSyntheticSpeechLikeSignal(sampleRate = 16000, durationSec = 24): Float32Array {
  const len = Math.floor(sampleRate * durationSec);
  const out = new Float32Array(len);
  const phrases: Array<{ start: number; end: number; amp: number; freq: number }> = [
    { start: 0.4, end: 3.8, amp: 0.25, freq: 210 },
    { start: 4.5, end: 8.2, amp: 0.32, freq: 240 },
    { start: 9.0, end: 12.6, amp: 0.72, freq: 310 }, // climax #1
    { start: 13.4, end: 17.5, amp: 0.30, freq: 220 },
    { start: 18.2, end: 22.8, amp: 0.62, freq: 290 }, // climax #2
  ];
  for (const ph of phrases) {
    const s = Math.floor(ph.start * sampleRate);
    const e = Math.min(len, Math.floor(ph.end * sampleRate));
    for (let i = s; i < e; i++) {
      const t = (i - s) / sampleRate;
      const env =
        Math.min(1, t / 0.12) * Math.min(1, (e - i) / (sampleRate * 0.12));
      out[i] =
        env *
        ph.amp *
        (0.65 * Math.sin(2 * Math.PI * ph.freq * t) +
          0.35 * Math.sin(2 * Math.PI * ph.freq * 2.5 * t));
    }
  }
  return out;
}

describe('studioAudioAnalyzer', () => {
  it('detects highlights, silences, pauses, valid SFX and ambient quickly without AI', () => {
    const sr = 16000;
    const mono = buildSyntheticSpeechLikeSignal(sr, 24);
    const res = analyzeAudioChannelsForStaging([mono], sr, {
      style: 'spirituel',
      density: 'balanced',
      includePauses: true,
    });

    assert.equal(res.source, 'pcm');
    assert.ok(res.analysisTimeMs < 1500, `Expected fast DSP analysis, got ${res.analysisTimeMs}ms`);
    assert.ok(res.metrics.silenceCount >= 3);
    assert.ok(res.highlights.some((h) => h.kind === 'climax'));
    assert.ok(res.suggestedPauses.length >= 2);
    assert.ok(res.suggestedSfx.length >= 3);
    assert.ok(getAmbientPresetById(res.recommendedAmbient.presetId));
    assert.equal(res.alternativeAmbients.length, 2);

    // Every suggested SFX must exist in our real 180-preset library
    for (const cue of res.suggestedSfx) {
      assert.ok(getSfxPresetById(cue.sfxId), `Unknown SFX preset: ${cue.sfxId}`);
    }
    assert.equal(res.energyCurve.length, 108);
  });

  it('produces distinct style-matched palettes for spirituel, cinema, and dynamique', () => {
    const sr = 16000;
    const mono = buildSyntheticSpeechLikeSignal(sr, 24);
    const sp = analyzeAudioChannelsForStaging([mono], sr, { style: 'spirituel' });
    const ci = analyzeAudioChannelsForStaging([mono], sr, { style: 'cinema' });
    const dy = analyzeAudioChannelsForStaging([mono], sr, { style: 'dynamique' });

    assert.notEqual(sp.recommendedAmbient.presetId, ci.recommendedAmbient.presetId);
    assert.notEqual(ci.recommendedAmbient.presetId, dy.recommendedAmbient.presetId);
    const spSfx = sp.suggestedSfx.map((c) => c.sfxId).join(',');
    const ciSfx = ci.suggestedSfx.map((c) => c.sfxId).join(',');
    assert.notEqual(spSfx, ciSfx);
  });

  it('splices click-free silence pauses and maps timestamps accurately', () => {
    const sr = 16000;
    const orig = new Float32Array(sr * 6).fill(0.4);
    const pauses = [
      { id: 'p1', atSec: 2.0, durationSec: 0.8, kind: 'breath' as const, reason: 'r1', enabled: true },
      { id: 'p2', atSec: 4.0, durationSec: 0.5, kind: 'section' as const, reason: 'r2', enabled: true },
    ];
    const spliced = insertPausesIntoChannels([orig], sr, pauses);
    assert.equal(spliced.channels[0].length, orig.length + Math.round(sr * 1.3));
    assert.ok(Math.abs(spliced.durationSec - 7.3) < 0.01);

    // Silence gap after first pause at sample 2.0 * sr must be exact zeros
    const gapStart = Math.round(2.0 * sr);
    assert.equal(spliced.channels[0][gapStart + 100], 0);
    assert.equal(spliced.channels[0][gapStart + Math.round(0.4 * sr)], 0);

    // Micro-fade entering silence must be close to zero (click-free)
    assert.ok(Math.abs(spliced.channels[0][gapStart - 1]) < 0.05);

    // Original buffer untouched (non-destructive)
    assert.ok(Math.abs(orig[gapStart] - 0.4) < 1e-6);

    // Timestamp mapping checks
    assert.equal(computePausedTotalDuration(6, pauses), 7.3);
    assert.equal(mapOriginalTimeToPausedTime(1.0, pauses, 6), 1.0);
    assert.equal(mapOriginalTimeToPausedTime(2.0, pauses, 6, 'before'), 2.0);
    assert.equal(mapOriginalTimeToPausedTime(2.0, pauses, 6, 'after'), 2.8);
    assert.equal(mapOriginalTimeToPausedTime(5.0, pauses, 6, 'after'), 6.3);
    assert.ok(Math.abs(mapPausedTimeToOriginalTime(6.3, pauses, 6) - 5.0) < 1e-6);
  });

  it('supports peaks fallback and builds idempotent auto-staging tracks', () => {
    const peaks = Array.from({ length: 100 }, (_, i) => {
      if ((i > 20 && i < 28) || (i > 60 && i < 68)) return 0.05;
      if (i > 40 && i < 48) return 0.96;
      if (i > 78 && i < 85) return 0.88;
      return 0.42;
    });
    const res = analyzePeaksForStaging(peaks, 20, { style: 'naturel', density: 'rich' });
    assert.equal(res.source, 'peaks');
    assert.ok(res.suggestedSfx.length >= 2);

    const tracks = buildAutoStagingTracks(res, {
      pausesForMapping: res.suggestedPauses,
    });
    assert.equal(tracks.length, 2);
    assert.equal(tracks[0].id, AUTO_SFX_TRACK_ID);
    assert.equal(tracks[1].id, AUTO_AMB_TRACK_ID);
    assert.ok(tracks[0].clips.length >= 2);
    assert.equal(tracks[1].clips.length, 1);
    assert.equal(tracks[1].clips[0].loop, true);
  });
});
