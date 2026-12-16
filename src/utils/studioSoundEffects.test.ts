import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  STUDIO_SFX_CATEGORIES,
  STUDIO_SFX_PRESETS,
  generateSfxSamples,
  generateSfxWaveformPeaks,
  getSfxPresetById,
} from './studioSoundEffects';

describe('studioSoundEffects', () => {
  it('provides exactly 180 distinct SFX presets across 12 categories', () => {
    assert.equal(STUDIO_SFX_PRESETS.length, 180);
    const ids = new Set(STUDIO_SFX_PRESETS.map((p) => p.id));
    const labels = new Set(STUDIO_SFX_PRESETS.map((p) => p.label));
    assert.equal(ids.size, 180);
    assert.equal(labels.size, 180);
    assert.ok(STUDIO_SFX_CATEGORIES.length >= 13);
    assert.equal(STUDIO_SFX_CATEGORIES[0].label, 'Tous (180)');
  });

  it('synthesizes bounded, non-silent, distinct stereo PCM waveforms for all 180 SFX', () => {
    const fingerprints = new Set<string>();

    for (const preset of STUDIO_SFX_PRESETS) {
      assert.ok(getSfxPresetById(preset.id));
      const { ch0, ch1, durationSec } = generateSfxSamples(preset.id, 16000);
      assert.equal(durationSec, preset.durationSec);
      assert.equal(ch0.length, ch1.length);
      assert.ok(ch0.length > 1000);

      let maxAbs = 0;
      let energy = 0;
      for (let i = 0; i < ch0.length; i++) {
        assert.ok(Number.isFinite(ch0[i]));
        assert.ok(Number.isFinite(ch1[i]));
        const a = Math.abs(ch0[i]);
        if (a > maxAbs) maxAbs = a;
        energy += ch0[i] * ch0[i];
      }

      assert.ok(maxAbs > 0.05 && maxAbs <= 0.96, `Expected audible bounded signal for ${preset.id}, got max=${maxAbs}`);

      // Edge frames should be soft (click-free fade-in/out)
      assert.ok(Math.abs(ch0[0]) < 0.05);
      assert.ok(Math.abs(ch0[ch0.length - 1]) < 0.05);

      const peaks = generateSfxWaveformPeaks(preset.id, 16);
      assert.equal(peaks.length, 16);
      const fp = `${ch0.length}:${energy.toFixed(2)}:${peaks.slice(0, 6).join(',')}`;
      assert.ok(!fingerprints.has(fp), `Expected distinct audio signature for ${preset.id}`);
      fingerprints.add(fp);
    }
  });
});
