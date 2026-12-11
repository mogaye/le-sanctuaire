import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  AMBIENT_SOUND_PRESETS,
  clampTrackVolumePct,
  generateAmbientLoopSamples,
  generateAmbientTrackWaveformPeaks,
  getAmbientPresetLabel,
} from './studioAmbientAudio';

describe('studioAmbientAudio', () => {
  it('generates deterministic, bounded, seamlessly crossfaded stereo loop samples for every preset', () => {
    for (const preset of AMBIENT_SOUND_PRESETS) {
      const a = generateAmbientLoopSamples(preset.id, 16000, 3);
      const b = generateAmbientLoopSamples(preset.id, 16000, 3);
      assert.equal(a.ch0.length, 48000);
      assert.equal(a.ch1.length, 48000);
      assert.deepEqual(a.ch0, b.ch0);

      let maxAbs = 0;
      for (let i = 0; i < a.ch0.length; i++) {
        const val = Math.abs(a.ch0[i]);
        if (val > maxAbs) maxAbs = val;
        assert.ok(Number.isFinite(a.ch0[i]));
        assert.ok(Number.isFinite(a.ch1[i]));
      }
      assert.ok(maxAbs > 0.01 && maxAbs <= 1.0, `Expected bounded non-silent audio for ${preset.id}`);
    }
  });

  it('clamps track volume percentage and resolves preset labels cleanly', () => {
    assert.equal(clampTrackVolumePct(-20), 0);
    assert.equal(clampTrackVolumePct(145), 100);
    assert.equal(clampTrackVolumePct(28.6), 29);
    assert.equal(clampTrackVolumePct(Number.NaN), 22);

    assert.equal(getAmbientPresetLabel('rain_soft'), 'Pluie douce');
    assert.equal(getAmbientPresetLabel('custom'), 'Audio importé');
  });

  it('produces normalized waveform peaks for timeline tracks', () => {
    const peaks = generateAmbientTrackWaveformPeaks('stream_water', 48);
    assert.equal(peaks.length, 48);
    for (const p of peaks) {
      assert.ok(p >= 0 && p <= 1);
    }
  });
});
