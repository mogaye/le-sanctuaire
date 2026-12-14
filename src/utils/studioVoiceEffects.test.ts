import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  VOICE_EFFECT_CATEGORIES,
  VOICE_EFFECT_PRESETS,
  applyVoiceEffectTimelineToChannels,
  applyVoiceEffectToChannels,
  clampVoicePitchSemitones,
  getVoiceEffectPreset,
  isVoiceEffectNeutral,
  normalizeVoiceEffectSegments,
  resolveEffectiveVoicePitchSemitones,
  serializeVoiceEffectSegments,
} from './studioVoiceEffects';

function makeSyntheticSpeechLikeWave(
  sampleRate: number,
  durationSec: number,
  fundamentalHz: number
): Float32Array {
  const len = Math.floor(sampleRate * durationSec);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    const env = 0.55 + 0.35 * Math.sin(2 * Math.PI * 3.0 * t);
    const s =
      0.55 * Math.sin(2 * Math.PI * fundamentalHz * t) +
      0.28 * Math.sin(2 * Math.PI * fundamentalHz * 2 * t) +
      0.14 * Math.sin(2 * Math.PI * fundamentalHz * 3 * t);
    out[i] = s * env * 0.55;
  }
  return out;
}

function estimateZeroCrossingFreqHz(samples: Float32Array, sampleRate: number): number {
  const start = Math.floor(samples.length * 0.15);
  const end = Math.floor(samples.length * 0.85);
  let crossings = 0;
  for (let i = start + 1; i < end; i++) {
    if (samples[i - 1] < 0 && samples[i] >= 0) {
      crossings++;
    }
  }
  const durSec = (end - start) / sampleRate;
  return crossings / Math.max(0.01, durSec);
}

describe('studioVoiceEffects', () => {
  it('provides 77 unique voice presets including realistic HD presets, mystery_grave, sound FX, echo, grand hall, mic, and gentle_deep models', () => {
    assert.equal(VOICE_EFFECT_PRESETS.length, 77);
    const uniqueIds = new Set(VOICE_EFFECT_PRESETS.map((p) => p.id));
    assert.equal(uniqueIds.size, 77);
    assert.equal(VOICE_EFFECT_PRESETS[0].id, 'original');
    assert.ok(VOICE_EFFECT_PRESETS.some((p) => p.id === 'real_deep_human'));
    assert.ok(VOICE_EFFECT_PRESETS.some((p) => p.id === 'real_cinematic_narrator'));
    assert.ok(VOICE_EFFECT_PRESETS.some((p) => p.id === 'real_mystery_storyteller'));
    assert.ok(VOICE_EFFECT_PRESETS.some((p) => p.id === 'real_studio_neumann'));
    assert.ok(VOICE_EFFECT_PRESETS.some((p) => p.id === 'real_intimate_whisper'));
    assert.ok(VOICE_EFFECT_PRESETS.some((p) => p.id === 'real_mosque_natural'));
    assert.ok(VOICE_EFFECT_PRESETS.some((p) => p.id === 'deep_bass'));
    assert.ok(VOICE_EFFECT_PRESETS.some((p) => p.id === 'ultra_deep'));
    assert.ok(VOICE_EFFECT_PRESETS.some((p) => p.id === 'mystery_grave'));
    assert.ok(VOICE_EFFECT_PRESETS.some((p) => p.id === 'fx_robot_ia'));
    assert.ok(VOICE_EFFECT_PRESETS.some((p) => p.id === 'fx_spectral_ghost'));
    assert.ok(VOICE_EFFECT_PRESETS.some((p) => p.id === 'fx_titan_giant'));
    assert.ok(VOICE_EFFECT_PRESETS.some((p) => p.id === 'mosque_echo'));
    assert.ok(VOICE_EFFECT_PRESETS.some((p) => p.id === 'echo_classic'));
    assert.ok(VOICE_EFFECT_PRESETS.some((p) => p.id === 'grand_hall'));
    assert.ok(VOICE_EFFECT_PRESETS.some((p) => p.id === 'cathedral_hall'));
    assert.ok(VOICE_EFFECT_PRESETS.some((p) => p.id === 'mic_podcast_pro'));
    assert.ok(VOICE_EFFECT_PRESETS.some((p) => p.id === 'mic_stage'));
    assert.ok(VOICE_EFFECT_PRESETS.some((p) => p.id === 'mic_megaphone'));

    const gentlePresets = VOICE_EFFECT_PRESETS.filter((p) => p.category === 'gentle_deep');
    assert.equal(gentlePresets.length, 11);
    for (const gp of gentlePresets) {
      assert.ok(
        gp.defaultPitchSemitones <= -0.5 && gp.defaultPitchSemitones >= -2.5,
        `expected gentle_deep preset ${gp.id} pitch (${gp.defaultPitchSemitones}) in [-2.5, -0.5]`
      );
    }

    const nonAllCats = new Set(
      VOICE_EFFECT_CATEGORIES.filter((c) => c.id !== 'all').map((c) => c.id)
    );
    for (const p of VOICE_EFFECT_PRESETS) {
      assert.ok(nonAllCats.has(p.category), `unknown category on ${p.id}`);
    }

    assert.ok(isVoiceEffectNeutral('original', null));
    assert.equal(isVoiceEffectNeutral('deep_bass', null), false);
    assert.equal(clampVoicePitchSemitones(-25), -10);
    assert.equal(clampVoicePitchSemitones(18), 10);
    assert.equal(
      resolveEffectiveVoicePitchSemitones('deep_bass', null),
      getVoiceEffectPreset('deep_bass').defaultPitchSemitones
    );
  });

  it('lowers pitch gently for gentle_grave_2 and more strongly for deep_bass/ultra_deep while preserving exact duration', () => {
    const sampleRate = 24000;
    const input = makeSyntheticSpeechLikeWave(sampleRate, 1.5, 220);

    const origOut = applyVoiceEffectToChannels([input], sampleRate, 'original');
    assert.equal(origOut.channels[0].length, input.length);

    const gentleOut = applyVoiceEffectToChannels([input], sampleRate, 'gentle_grave_2');
    assert.equal(gentleOut.channels[0].length, input.length);

    const deepOut = applyVoiceEffectToChannels([input, input], sampleRate, 'deep_bass');
    assert.equal(deepOut.channels.length, 2);
    assert.equal(deepOut.channels[0].length, input.length);
    assert.equal(deepOut.channels[1].length, input.length);

    const ultraOut = applyVoiceEffectToChannels([input], sampleRate, 'ultra_deep');
    assert.equal(ultraOut.channels[0].length, input.length);

    const brightOut = applyVoiceEffectToChannels([input], sampleRate, 'bright_high');
    assert.equal(brightOut.channels[0].length, input.length);

    const origHz = estimateZeroCrossingFreqHz(origOut.channels[0], sampleRate);
    const gentleHz = estimateZeroCrossingFreqHz(gentleOut.channels[0], sampleRate);
    const deepHz = estimateZeroCrossingFreqHz(deepOut.channels[0], sampleRate);
    const ultraHz = estimateZeroCrossingFreqHz(ultraOut.channels[0], sampleRate);
    const brightHz = estimateZeroCrossingFreqHz(brightOut.channels[0], sampleRate);

    assert.ok(gentleHz < origHz * 0.96, `expected gentleHz (${gentleHz}) < origHz (${origHz})`);
    assert.ok(gentleHz > deepHz, `expected gentleHz (${gentleHz}) > deepHz (${deepHz})`);
    assert.ok(deepHz < origHz * 0.88, `expected deepHz (${deepHz}) < origHz (${origHz})`);
    assert.ok(ultraHz < deepHz, `expected ultraHz (${ultraHz}) < deepHz (${deepHz})`);
    assert.ok(brightHz > origHz * 1.12, `expected brightHz (${brightHz}) > origHz (${origHz})`);

    // Ensure all samples are bounded and non-NaN across every single one of the 40 presets
    for (const preset of VOICE_EFFECT_PRESETS) {
      const res = applyVoiceEffectToChannels([input], sampleRate, preset.id);
      assert.equal(res.channels[0].length, input.length);
      let peak = 0;
      for (let i = 0; i < res.channels[0].length; i++) {
        const v = res.channels[0][i];
        assert.ok(Number.isFinite(v));
        const av = Math.abs(v);
        if (av > peak) peak = av;
      }
      assert.ok(peak > 0.02 && peak <= 0.975, `${preset.id} peak out of range: ${peak}`);
    }
  });

  it('applies timed VoiceEffectSegments strictly inside [startSec, endSec] while keeping outside audio unchanged', () => {
    const sampleRate = 24000;
    const input = makeSyntheticSpeechLikeWave(sampleRate, 3.0, 220);

    const segs = normalizeVoiceEffectSegments(
      [
        {
          id: 'seg_b',
          startSec: 1.0,
          endSec: 2.0,
          voiceEffectId: 'deep_bass',
          voicePitchSemitones: null,
        },
      ],
      3.0
    );
    assert.equal(segs.length, 1);
    assert.ok(serializeVoiceEffectSegments(segs).includes('1.00-2.00:deep_bass'));

    const res = applyVoiceEffectTimelineToChannels(
      [input],
      sampleRate,
      'original',
      null,
      segs
    );
    assert.equal(res.channels[0].length, input.length);

    // Samples strictly before 1.0s and strictly after 2.0s must be bit-identical to input
    const beforeEnd = Math.floor(0.95 * sampleRate);
    for (let i = 0; i < beforeEnd; i++) {
      assert.equal(res.channels[0][i], input[i], `expected unchanged sample at ${i}`);
    }
    const afterStart = Math.floor(2.05 * sampleRate);
    for (let i = afterStart; i < input.length; i++) {
      assert.equal(res.channels[0][i], input[i], `expected unchanged sample at ${i}`);
    }

    // Samples inside [1.1s, 1.9s] must have lower pitch than the original wave
    const midSliceOrig = input.slice(Math.floor(1.1 * sampleRate), Math.floor(1.9 * sampleRate));
    const midSliceMod = res.channels[0].slice(Math.floor(1.1 * sampleRate), Math.floor(1.9 * sampleRate));
    const origMidHz = estimateZeroCrossingFreqHz(midSliceOrig, sampleRate);
    const modMidHz = estimateZeroCrossingFreqHz(midSliceMod, sampleRate);
    assert.ok(modMidHz < origMidHz * 0.88, `expected lower Hz inside segment (${modMidHz} vs ${origMidHz})`);
  });

  it('produces audible echo repeats and grande salle reverb tail after a short vocal burst', () => {
    const sampleRate = 24000;
    const totalLen = Math.floor(sampleRate * 2.0);
    const impulse = new Float32Array(totalLen);
    // 180ms speech burst at start followed by silence
    for (let i = 0; i < Math.floor(sampleRate * 0.18); i++) {
      impulse[i] = 0.55 * Math.sin((2 * Math.PI * 240 * i) / sampleRate);
    }

    const measureTailRms = (samples: Float32Array, fromSec: number, toSec: number) => {
      const a = Math.floor(fromSec * sampleRate);
      const b = Math.floor(toSec * sampleRate);
      let sum = 0;
      for (let i = a; i < b; i++) sum += samples[i] * samples[i];
      return Math.sqrt(sum / Math.max(1, b - a));
    };

    const echoOut = applyVoiceEffectToChannels([impulse], sampleRate, 'echo_classic');
    const hallOut = applyVoiceEffectToChannels([impulse], sampleRate, 'grand_hall');
    const dryOut = applyVoiceEffectToChannels([impulse], sampleRate, 'studio_clear');

    // Echo & Grande salle should retain strong tail energy in [0.40s, 1.10s], unlike dry studio
    const dryTail = measureTailRms(dryOut.channels[0], 0.4, 1.1);
    const echoTail = measureTailRms(echoOut.channels[0], 0.4, 1.1);
    const hallTail = measureTailRms(hallOut.channels[0], 0.4, 1.1);

    assert.ok(dryTail < 0.005, `expected near-silent dry tail, got ${dryTail}`);
    assert.ok(echoTail > 0.03, `expected clear echo repeat energy, got ${echoTail}`);
    assert.ok(hallTail > 0.015 && hallTail > dryTail * 10, `expected rich grande salle reverb tail, got ${hallTail} (dry ${dryTail})`);

    const mysteryOut = applyVoiceEffectToChannels([impulse], sampleRate, 'mystery_grave');
    const mysteryTail = measureTailRms(mysteryOut.channels[0], 0.4, 1.1);
    assert.equal(mysteryOut.channels[0].length, impulse.length);
    assert.ok(mysteryTail > 0.015, `expected mysterious dark reverb/echo tail, got ${mysteryTail}`);

    const mosqueHdOut = applyVoiceEffectToChannels([impulse], sampleRate, 'real_mosque_natural');
    const mosqueHdTail = measureTailRms(mosqueHdOut.channels[0], 0.35, 1.0);
    assert.ok(mosqueHdTail > 0.012, `expected realistic mosque reverb tail, got ${mosqueHdTail}`);
  });

  it('keeps high-frequency sibilants clean without sub-octave rumble and lowers natural baritone pitch smoothly', () => {
    const sampleRate = 24000;
    const voiced = makeSyntheticSpeechLikeWave(sampleRate, 1.0, 175);
    const sibilant = new Float32Array(voiced.length);
    for (let i = 0; i < sibilant.length; i++) {
      sibilant[i] = 0.22 * Math.sin((2 * Math.PI * 6200 * i) / sampleRate);
    }

    const baritoneOut = applyVoiceEffectToChannels([voiced], sampleRate, 'real_deep_human');
    const origHz = estimateZeroCrossingFreqHz(voiced, sampleRate);
    const baritoneHz = estimateZeroCrossingFreqHz(baritoneOut.channels[0], sampleRate);
    assert.ok(
      baritoneHz < origHz * 0.94,
      `expected real_deep_human (${baritoneHz}) lower than original (${origHz})`
    );

    const sibMysteryOut = applyVoiceEffectToChannels([sibilant], sampleRate, 'real_mystery_storyteller');
    const voicedMysteryOut = applyVoiceEffectToChannels([voiced], sampleRate, 'real_mystery_storyteller');

    // Compute simple low-passed RMS (~<300Hz) to confirm sibilant does not trigger heavy sub-octave rumble
    const lowRms = (arr: Float32Array) => {
      let lp = 0;
      let sum = 0;
      const start = Math.floor(arr.length * 0.2);
      const end = Math.floor(arr.length * 0.8);
      for (let i = start; i < end; i++) {
        lp = lp * 0.94 + arr[i] * 0.06;
        sum += lp * lp;
      }
      return Math.sqrt(sum / Math.max(1, end - start));
    };

    const sibSubEnergy = lowRms(sibMysteryOut.channels[0]);
    const voicedSubEnergy = lowRms(voicedMysteryOut.channels[0]);
    assert.ok(
      voicedSubEnergy > sibSubEnergy * 4,
      `expected voiced sub-bass (${voicedSubEnergy}) >> sibilant sub-rumble (${sibSubEnergy})`
    );
  });
});

