import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  AMBIENT_SOUND_CATEGORIES,
  AMBIENT_SOUND_PRESETS,
  clampTrackVolumePct,
  computeClipSchedulePlan,
  computeExtraAudioSignature,
  createClipFromAmbientPreset,
  createClipFromCustomAudio,
  createClipFromSfx,
  generateAmbientLoopSamples,
  generateAmbientTrackWaveformPeaks,
  getAmbientPresetLabel,
  normalizeClipTiming,
  serializeExtraAudioTrack,
} from './studioAmbientAudio';

describe('studioAmbientAudio', () => {
  it('generates deterministic, bounded, seamlessly crossfaded stereo loop samples for every preset', () => {
    assert.ok(AMBIENT_SOUND_PRESETS.length >= 60);
    const ids = new Set(AMBIENT_SOUND_PRESETS.map((p) => p.id));
    const labels = new Set(AMBIENT_SOUND_PRESETS.map((p) => p.label));
    assert.equal(ids.size, AMBIENT_SOUND_PRESETS.length);
    assert.equal(labels.size, AMBIENT_SOUND_PRESETS.length);
    assert.equal(AMBIENT_SOUND_CATEGORIES[0].label, `Tous (${AMBIENT_SOUND_PRESETS.length})`);

    const fingerprints = new Set<string>();
    for (const preset of AMBIENT_SOUND_PRESETS) {
      const a = generateAmbientLoopSamples(preset.id, 16000, 3);
      const b = generateAmbientLoopSamples(preset.id, 16000, 3);
      assert.equal(a.ch0.length, 48000);
      assert.equal(a.ch1.length, 48000);
      assert.deepEqual(a.ch0, b.ch0);

      let maxAbs = 0;
      let energy = 0;
      for (let i = 0; i < a.ch0.length; i++) {
        const val = Math.abs(a.ch0[i]);
        if (val > maxAbs) maxAbs = val;
        energy += a.ch0[i] * a.ch0[i];
        assert.ok(Number.isFinite(a.ch0[i]));
        assert.ok(Number.isFinite(a.ch1[i]));
      }
      assert.ok(maxAbs > 0.01 && maxAbs <= 1.0, `Expected bounded non-silent audio for ${preset.id}`);
      const fp = `${energy.toFixed(3)}:${maxAbs.toFixed(3)}:${a.ch0[1234].toFixed(4)}`;
      assert.ok(!fingerprints.has(fp), `Expected distinct ambient signature for ${preset.id}`);
      fingerprints.add(fp);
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

  it('supports multi-clip interval timing, clamping, looping, and seek scheduling', () => {
    const sfxClip = createClipFromSfx('sfx_vintage_alarm_bell', 3.5, 90, 20);
    assert.equal(sfxClip.startSec, 3.5);
    assert.equal(sfxClip.loop, false);
    assert.equal(sfxClip.kind, 'sfx');

    // Non-looping clip starting in the future
    const futurePlan = computeClipSchedulePlan(sfxClip, 1.25, 20, 1.0);
    assert.ok(futurePlan);
    assert.equal(futurePlan!.delayFromNowSec, 2.5);
    assert.equal(futurePlan!.bufferOffsetSec, 0);
    assert.equal(futurePlan!.playDurationSec, 1.25);
    assert.equal(futurePlan!.loop, false);

    // Seeking into the middle of the clip
    const midSeekPlan = computeClipSchedulePlan(sfxClip, 1.25, 20, 4.0);
    assert.ok(midSeekPlan);
    assert.equal(midSeekPlan!.delayFromNowSec, 0);
    assert.equal(midSeekPlan!.bufferOffsetSec, 0.5);
    assert.equal(midSeekPlan!.playDurationSec, 0.75);

    // Seeking past the clip end skips scheduling
    assert.equal(computeClipSchedulePlan(sfxClip, 1.25, 20, 5.0), null);

    // Shortened non-looping clip respects user-configured clip length
    const trimmed = normalizeClipTiming({ ...sfxClip, durationSec: 0.45 }, 20);
    const trimmedPlan = computeClipSchedulePlan(trimmed, 1.25, 20, 0);
    assert.ok(trimmedPlan);
    assert.equal(trimmedPlan!.playDurationSec, 0.45);

    // Looping ambient clip spans custom interval accurately
    const ambClip = createClipFromAmbientPreset('rain_soft', 2.0, 10.0, 60);
    const ambSeek = computeClipSchedulePlan(ambClip, 6.0, 20, 9.5);
    assert.ok(ambSeek);
    assert.equal(ambSeek!.loop, true);
    assert.equal(ambSeek!.delayFromNowSec, 0);
    assert.equal(ambSeek!.playDurationSec, 2.5);
    assert.ok(Math.abs(ambSeek!.bufferOffsetSec - 1.5) < 1e-6);

    // Custom audio clip creation & signature tracking
    const customSamples = new Float32Array(16000 * 4);
    const customClip = createClipFromCustomAudio(
      'Mon Son',
      [customSamples, customSamples],
      16000,
      [0.4, 0.8],
      5.0,
      20
    );
    assert.equal(customClip.startSec, 5.0);
    assert.equal(customClip.durationSec, 4.0);

    const modAmbient = {
      ...ambClip,
      voiceEffectId: 'gentle_grave_3' as const,
      voicePitchSemitones: -2,
      voiceEffectSegments: [
        {
          id: 'seg_1',
          startSec: 4.0,
          endSec: 7.5,
          voiceEffectId: 'deep_bass' as const,
          voicePitchSemitones: null,
        },
      ],
    };
    const modSfx = {
      ...sfxClip,
      voiceEffectId: 'ultra_deep' as const,
      voicePitchSemitones: -4,
    };

    const track = {
      id: 'trk_1',
      label: 'Piste A2',
      presetId: 'rain_soft' as const,
      volumePct: 80,
      muted: false,
      clips: [modSfx, customClip, modAmbient],
    };

    const sig = computeExtraAudioSignature([track]);
    assert.ok(sig.includes('sfx_vintage_alarm_bell'));
    assert.ok(sig.includes('Mon Son'));
    assert.ok(sig.includes('gentle_grave_3'));
    assert.ok(sig.includes('ultra_deep'));
    assert.ok(sig.includes('4.00-7.50:deep_bass'));

    const serialized = serializeExtraAudioTrack(track);
    assert.equal(serialized.clips?.length, 3);
    assert.equal(serialized.clips?.[0].voiceEffectId, 'ultra_deep');
    assert.equal(serialized.clips?.[0].voicePitchSemitones, -4);
    assert.equal(serialized.clips?.[2].voiceEffectId, 'gentle_grave_3');
    assert.equal(serialized.clips?.[2].voiceEffectSegments?.length, 1);
  });
});
