import type {
  PodcastVoiceDspProfile,
  PodcastVoicePreset,
} from '../data/podcastVoicePresets';

/**
 * Deterministic acoustic fingerprint & differentiation engine.
 *
 * Root problem solved:
 * Previously, most of the 547 presets shared almost identical filter frequencies
 * (140 / 360 / 2650 Hz), narrow pitch shifts (-1.5..-2.5 st), identical warmth
 * & compression, and zero chorus/metallic/tremolo/formant differentiation.
 *
 * This module inspects each preset's category, title, description, prompt, and
 * unique ID hash to produce a genuinely distinct, musical, unmistakably audible
 * dry vocal identity while respecting the separation rule (reverb/echo stay 0
 * for dry studio & 300-library presets so the Ambiance Engine owns space FX).
 */

export interface ExtendedVoiceDspProfile extends PodcastVoiceDspProfile {
  formantShiftSemitones?: number;
  midScoopHz?: number;
  midScoopDb?: number;
  airGainDb?: number;
  saturationDrive?: number; // 0..1
  whisperMix?: number; // 0..0.45
  stereoWidth?: number; // 0..1
}

function hashStr(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rand01(seed: number, salt: number): number {
  let x = (seed ^ Math.imul(salt + 1, 2654435761)) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 2246822507) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 3266489909) >>> 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967295;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function hasAny(text: string, words: string[]): boolean {
  for (const w of words) {
    if (text.includes(w)) return true;
  }
  return false;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function buildDistinctDspProfile(
  preset: PodcastVoicePreset
): ExtendedVoiceDspProfile {
  const base = preset.dsp;
  const seed = hashStr(`${preset.id}|${preset.name}|${preset.category}`);
  const r = (salt: number) => rand01(seed, salt);
  const rSym = (salt: number) => rand01(seed, salt) * 2 - 1;

  // Normalized searchable text (accents stripped)
  const text = `${preset.name} ${preset.category} ${preset.description} ${preset.prompt}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const nameNorm = preset.name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  // Start from preset's base profile
  let pitch = base.pitchSemitones;
  let formantShift = 0;
  let lowCutHz = base.lowCutHz || 60;
  let chestHz = base.chestHz || 140;
  let chestGainDb = base.chestGainDb;
  let mouthHz = base.mouthHz || 380;
  let mouthGainDb = base.mouthGainDb;
  let midScoopHz = 780;
  let midScoopDb = 0;
  let presenceHz = base.presenceHz || 2800;
  let presenceGainDb = base.presenceGainDb;
  let highShelfHz = base.highShelfHz || 7200;
  let highShelfGainDb = base.highShelfGainDb;
  let airGainDb = 0;
  let highCutHz = base.highCutHz;
  let compDrive = base.compDrive || 0.3;
  let warmth = base.warmth || 0.16;
  let saturationDrive = 0;
  let subOctaveMix = base.subOctaveMix || 0;
  let chorusMix = base.chorusMix || 0;
  let tremoloHz = base.tremoloHz || 0;
  let tremoloDepth = base.tremoloDepth || 0;
  let metallicHz = base.metallicHz || 0;
  let metallicMix = base.metallicMix || 0;
  let whisperMix = 0;
  let stereoWidth = 0;
  let formantRealism = base.formantRealism ?? 0.72;
  const noiseReduction = base.noiseReduction ?? 0.32;

  // =========================================================================
  // 1. CATEGORY BASELINE CHARACTER (genuinely different tonal worlds!)
  // =========================================================================
  switch (preset.category) {
    case 'deep_baritones':
      pitch = lerp(-5.2, -2.4, r(1));
      formantShift = lerp(-2.6, -1.0, r(2));
      lowCutHz = lerp(34, 58, r(3));
      chestHz = lerp(88, 138, r(4));
      chestGainDb = lerp(5.2, 8.8, r(5));
      mouthHz = lerp(240, 380, r(6));
      mouthGainDb = lerp(0.5, 2.8, r(7));
      midScoopHz = lerp(600, 950, r(8));
      midScoopDb = lerp(-3.5, -1.2, r(9));
      presenceHz = lerp(2100, 3300, r(10));
      presenceGainDb = lerp(0.2, 2.8, r(11));
      highShelfGainDb = lerp(-3.2, -0.4, r(12));
      warmth = lerp(0.24, 0.45, r(13));
      subOctaveMix = Math.max(subOctaveMix, lerp(0.08, 0.24, r(14)));
      formantRealism = 0.48;
      break;

    case 'islamic_spiritual':
      pitch = lerp(-2.2, 0.4, r(1));
      formantShift = lerp(-0.8, 0.3, r(2));
      lowCutHz = lerp(60, 88, r(3));
      chestHz = lerp(130, 195, r(4));
      chestGainDb = lerp(2.0, 4.8, r(5));
      mouthHz = lerp(320, 480, r(6));
      mouthGainDb = lerp(-0.5, 1.8, r(7));
      presenceHz = lerp(2000, 2900, r(8));
      presenceGainDb = lerp(1.5, 3.8, r(9));
      highShelfHz = lerp(6500, 9000, r(10));
      highShelfGainDb = lerp(0.4, 2.8, r(11));
      airGainDb = lerp(1.0, 3.2, r(12));
      warmth = lerp(0.18, 0.34, r(13));
      compDrive = lerp(0.18, 0.32, r(14));
      stereoWidth = lerp(0.08, 0.28, r(15));
      formantRealism = 0.65;
      break;

    case 'historical_epics':
      pitch = lerp(-3.8, -1.2, r(1));
      formantShift = lerp(-1.8, -0.4, r(2));
      lowCutHz = lerp(42, 68, r(3));
      chestHz = lerp(100, 155, r(4));
      chestGainDb = lerp(4.0, 7.2, r(5));
      mouthHz = lerp(280, 420, r(6));
      mouthGainDb = lerp(0.4, 2.4, r(7));
      midScoopHz = lerp(650, 900, r(8));
      midScoopDb = lerp(-2.6, -0.6, r(9));
      presenceHz = lerp(2400, 3600, r(10));
      presenceGainDb = lerp(2.2, 4.8, r(11));
      highShelfGainDb = lerp(-1.8, 1.6, r(12));
      warmth = lerp(0.24, 0.42, r(13));
      saturationDrive = lerp(0.08, 0.22, r(14));
      subOctaveMix = Math.max(subOctaveMix, lerp(0.0, 0.14, r(15)));
      stereoWidth = lerp(0.15, 0.38, r(16));
      formantRealism = 0.55;
      break;

    case 'documentary':
      pitch = lerp(-2.4, 0.9, r(1));
      formantShift = lerp(-0.9, 0.7, r(2));
      lowCutHz = lerp(70, 110, r(3));
      chestHz = lerp(120, 185, r(4));
      chestGainDb = lerp(0.8, 4.2, r(5));
      mouthHz = lerp(340, 520, r(6));
      mouthGainDb = lerp(-2.2, 0.6, r(7));
      presenceHz = lerp(2800, 4400, r(8));
      presenceGainDb = lerp(2.4, 5.2, r(9));
      highShelfHz = lerp(7200, 10200, r(10));
      highShelfGainDb = lerp(1.2, 4.0, r(11));
      airGainDb = lerp(1.2, 3.8, r(12));
      compDrive = lerp(0.28, 0.46, r(13));
      warmth = lerp(0.06, 0.22, r(14));
      formantRealism = 0.72;
      break;

    case 'majestic_authority':
      pitch = lerp(-4.2, -1.6, r(1));
      formantShift = lerp(-2.0, -0.5, r(2));
      lowCutHz = lerp(45, 72, r(3));
      chestHz = lerp(108, 160, r(4));
      chestGainDb = lerp(4.5, 7.6, r(5));
      presenceHz = lerp(1900, 3100, r(6));
      presenceGainDb = lerp(3.0, 6.0, r(7));
      midScoopHz = lerp(580, 820, r(8));
      midScoopDb = lerp(-3.0, -1.0, r(9));
      compDrive = lerp(0.42, 0.62, r(10));
      warmth = lerp(0.22, 0.40, r(11));
      saturationDrive = lerp(0.08, 0.24, r(12));
      subOctaveMix = Math.max(subOctaveMix, lerp(0.05, 0.16, r(13)));
      formantRealism = 0.52;
      break;

    case 'calm_meditative':
      pitch = lerp(-1.4, 1.4, r(1));
      formantShift = lerp(-0.5, 0.8, r(2));
      lowCutHz = lerp(65, 115, r(3));
      chestHz = lerp(145, 220, r(4));
      chestGainDb = lerp(0.8, 3.8, r(5));
      mouthHz = lerp(380, 560, r(6));
      mouthGainDb = lerp(-1.5, 0.8, r(7));
      presenceHz = lerp(2400, 3800, r(8));
      presenceGainDb = lerp(-1.2, 2.0, r(9));
      highShelfHz = lerp(6800, 9600, r(10));
      highShelfGainDb = lerp(1.5, 5.2, r(11));
      airGainDb = lerp(2.2, 5.4, r(12));
      whisperMix = lerp(0.04, 0.16, r(13));
      compDrive = lerp(0.10, 0.24, r(14));
      warmth = lerp(0.14, 0.28, r(15));
      stereoWidth = lerp(0.1, 0.34, r(16));
      formantRealism = 0.72;
      break;

    case 'arabic_oriental':
      pitch = lerp(-2.8, 0.8, r(1));
      formantShift = lerp(-1.2, 0.6, r(2));
      lowCutHz = lerp(55, 85, r(3));
      chestHz = lerp(145, 215, r(4));
      chestGainDb = lerp(2.8, 5.8, r(5));
      mouthHz = lerp(480, 760, r(6));
      mouthGainDb = lerp(1.0, 3.8, r(7)); // characteristic warm oriental throat resonance
      presenceHz = lerp(1750, 2650, r(8));
      presenceGainDb = lerp(2.4, 5.0, r(9));
      highShelfHz = lerp(6200, 8600, r(10));
      highShelfGainDb = lerp(-1.2, 2.0, r(11));
      warmth = lerp(0.24, 0.44, r(12));
      saturationDrive = lerp(0.06, 0.18, r(13));
      stereoWidth = lerp(0.08, 0.25, r(14));
      formantRealism = 0.58;
      break;

    case 'dramatic_cinematic':
      pitch = lerp(-4.5, 0.4, r(1));
      formantShift = lerp(-2.2, 0.4, r(2));
      lowCutHz = lerp(38, 65, r(3));
      chestHz = lerp(92, 145, r(4));
      chestGainDb = lerp(4.2, 8.2, r(5));
      midScoopHz = lerp(540, 860, r(6));
      midScoopDb = lerp(-4.2, -1.5, r(7));
      presenceHz = lerp(2500, 4000, r(8));
      presenceGainDb = lerp(2.8, 5.8, r(9));
      airGainDb = lerp(1.0, 4.0, r(10));
      compDrive = lerp(0.42, 0.65, r(11));
      saturationDrive = lerp(0.10, 0.28, r(12));
      subOctaveMix = Math.max(subOctaveMix, lerp(0.06, 0.22, r(13)));
      stereoWidth = lerp(0.22, 0.52, r(14));
      formantRealism = 0.45;
      break;

    case 'storytellers':
      pitch = lerp(-2.6, 2.2, r(1));
      formantShift = lerp(-1.2, 1.3, r(2));
      lowCutHz = lerp(55, 95, r(3));
      chestHz = lerp(125, 210, r(4));
      chestGainDb = lerp(1.2, 4.8, r(5));
      mouthHz = lerp(350, 620, r(6));
      mouthGainDb = lerp(-1.5, 2.4, r(7));
      presenceHz = lerp(2200, 3900, r(8));
      presenceGainDb = lerp(1.8, 4.8, r(9));
      highShelfGainDb = lerp(-1.0, 3.6, r(10));
      warmth = lerp(0.16, 0.36, r(11));
      stereoWidth = lerp(0.0, 0.22, r(12));
      formantRealism = 0.68;
      break;

    case 'mature_male':
      pitch = lerp(-4.0, -1.4, r(1));
      formantShift = lerp(-1.8, -0.5, r(2));
      lowCutHz = lerp(48, 76, r(3));
      chestHz = lerp(108, 155, r(4));
      chestGainDb = lerp(3.4, 6.4, r(5));
      mouthHz = lerp(300, 440, r(6));
      mouthGainDb = lerp(0.4, 2.6, r(7));
      presenceHz = lerp(1900, 3000, r(8));
      presenceGainDb = lerp(1.5, 4.0, r(9));
      warmth = lerp(0.22, 0.42, r(10));
      saturationDrive = lerp(0.06, 0.20, r(11));
      formantRealism = 0.52;
      break;

    case 'emotional':
      pitch = lerp(-1.8, 2.4, r(1));
      formantShift = lerp(-0.8, 1.2, r(2));
      lowCutHz = lerp(65, 115, r(3));
      chestHz = lerp(140, 225, r(4));
      chestGainDb = lerp(0.8, 4.0, r(5));
      presenceHz = lerp(2200, 3700, r(6));
      presenceGainDb = lerp(1.4, 4.6, r(7));
      highShelfGainDb = lerp(0.5, 4.5, r(8));
      airGainDb = lerp(1.2, 4.5, r(9));
      whisperMix = lerp(0.0, 0.14, r(10));
      tremoloHz = r(11) > 0.62 ? lerp(4.2, 6.4, r(12)) : 0;
      tremoloDepth = tremoloHz > 0 ? lerp(0.06, 0.16, r(13)) : 0;
      warmth = lerp(0.18, 0.36, r(14));
      formantRealism = 0.7;
      break;

    case 'preaching_speech':
      pitch = lerp(-3.0, 0.6, r(1));
      formantShift = lerp(-1.4, 0.3, r(2));
      lowCutHz = lerp(70, 125, r(3));
      chestHz = lerp(135, 195, r(4));
      chestGainDb = lerp(2.2, 5.4, r(5));
      mouthHz = lerp(420, 680, r(6));
      mouthGainDb = lerp(-1.8, 1.2, r(7));
      presenceHz = lerp(1800, 3200, r(8));
      presenceGainDb = lerp(3.6, 6.8, r(9));
      compDrive = lerp(0.45, 0.65, r(10));
      saturationDrive = lerp(0.10, 0.28, r(11));
      formantRealism = 0.62;
      break;

    case 'mysterious_dark':
      pitch = lerp(-5.8, -2.0, r(1));
      formantShift = lerp(-3.2, -1.0, r(2));
      lowCutHz = lerp(35, 62, r(3));
      chestHz = lerp(85, 138, r(4));
      chestGainDb = lerp(4.8, 8.6, r(5));
      presenceHz = lerp(2200, 3600, r(6));
      presenceGainDb = lerp(-1.5, 2.2, r(7));
      highShelfHz = lerp(4800, 7200, r(8));
      highShelfGainDb = lerp(-5.5, -1.5, r(9));
      highCutHz = r(10) > 0.45 ? lerp(5200, 8800, r(11)) : highCutHz;
      whisperMix = lerp(0.05, 0.18, r(12));
      chorusMix = Math.max(chorusMix, lerp(0.08, 0.28, r(13)));
      subOctaveMix = Math.max(subOctaveMix, lerp(0.10, 0.28, r(14)));
      saturationDrive = lerp(0.08, 0.25, r(15));
      stereoWidth = lerp(0.22, 0.55, r(16));
      formantRealism = 0.36;
      break;

    case 'radio_podcast':
      pitch = lerp(-2.6, 1.4, r(1));
      formantShift = lerp(-1.0, 0.8, r(2));
      lowCutHz = lerp(75, 145, r(3));
      chestHz = lerp(110, 175, r(4));
      chestGainDb = lerp(2.0, 6.2, r(5));
      midScoopHz = lerp(520, 860, r(6));
      midScoopDb = lerp(-4.5, -1.5, r(7)); // classic punchy SM7B/RE20 broadcast curve
      presenceHz = lerp(2800, 4600, r(8));
      presenceGainDb = lerp(3.4, 6.6, r(9));
      highShelfHz = lerp(7500, 11000, r(10));
      highShelfGainDb = lerp(1.5, 5.0, r(11));
      airGainDb = lerp(1.8, 4.8, r(12));
      compDrive = lerp(0.45, 0.65, r(13));
      saturationDrive = lerp(0.10, 0.26, r(14));
      formantRealism = 0.68;
      break;

    case 'special_artistic':
      pitch = lerp(-6.5, 4.8, r(1));
      formantShift = lerp(-3.6, 3.0, r(2));
      chestGainDb = lerp(-4.5, 7.5, r(3));
      presenceGainDb = lerp(-2.0, 6.8, r(4));
      chorusMix = Math.max(chorusMix, lerp(0.18, 0.48, r(5)));
      stereoWidth = lerp(0.28, 0.68, r(6));
      saturationDrive = lerp(0.08, 0.32, r(7));
      formantRealism = 0.28;
      break;

    default: {
      // Covers video_studio, bonus_curated, and all 10 library_300 categories!
      // Spread profiles richly using name hash so no two presets cluster identically
      pitch = clamp(pitch + rSym(1) * 1.45, -7.2, 5.8);
      formantShift = rSym(2) * 1.65;
      lowCutHz = clamp(lerp(45, 165, r(3)), 35, 320);
      chestHz = lerp(95, 220, r(4));
      chestGainDb = clamp(chestGainDb + rSym(5) * 3.2, -5.5, 8.2);
      mouthHz = lerp(280, 680, r(6));
      mouthGainDb = clamp(mouthGainDb + rSym(7) * 2.6, -4.2, 4.2);
      midScoopHz = lerp(550, 1100, r(8));
      midScoopDb = lerp(-3.8, 2.2, r(9));
      presenceHz = lerp(1800, 4400, r(10));
      presenceGainDb = clamp(presenceGainDb + rSym(11) * 2.8, -2.5, 6.8);
      highShelfHz = lerp(5600, 10200, r(12));
      highShelfGainDb = clamp(highShelfGainDb + rSym(13) * 3.4, -5.5, 5.5);
      airGainDb = lerp(-1.5, 4.8, r(14));
      warmth = clamp(lerp(0.06, 0.46, r(15)), 0.04, 0.55);
      compDrive = clamp(lerp(0.14, 0.62, r(16)), 0.08, 0.68);
      saturationDrive = r(17) > 0.5 ? lerp(0.06, 0.24, r(18)) : 0;
      stereoWidth = lerp(0.0, 0.42, r(19));
      formantRealism = clamp(0.45 + r(20) * 0.35, 0.3, 0.85);
      break;
    }
  }

  // Match archetype overrides against the preset's own name + short description
  // (never broad prompt boilerplate so substrings like 'reve' inside 'reverb' never misfire!)
  const archText = `${preset.name} ${preset.description}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  // =========================================================================
  // 2. STRONG KEYWORD ARCHETYPE OVERRIDES (so the title matches the ear 100%!)
  // =========================================================================

  // Telephone / Talkie-Walkie / Megaphone / Intercom / Old Phone
  if (
    hasAny(nameNorm, [
      'telephone',
      'phone',
      'walkie',
      'talkie',
      'intercom',
      'megaphone',
      'haut-parleur',
      'dispatch',
      'cockpit',
      'aviation',
      'pilote',
    ])
  ) {
    lowCutHz = lerp(340, 540, r(21));
    highCutHz = lerp(2600, 3800, r(22));
    chestGainDb = lerp(-8.5, -5.0, r(23));
    mouthHz = lerp(900, 1450, r(24));
    mouthGainDb = lerp(5.0, 8.2, r(25));
    presenceHz = lerp(1800, 2600, r(26));
    presenceGainDb = lerp(4.5, 7.5, r(27));
    highShelfGainDb = -6.5;
    airGainDb = -4;
    compDrive = 0.68;
    saturationDrive = lerp(0.28, 0.52, r(28));
    subOctaveMix = 0;
    whisperMix = 0;
    chorusMix = 0;
    stereoWidth = 0;
    pitch = clamp(lerp(-0.6, 0.8, r(29)), -1.0, 1.0);
    formantShift = lerp(0.4, 1.4, r(30));
    formantRealism = 0.2;
  }

  // Vintage Radio / AM / Gramophone / Vinyl / Old Tape / Cassette / Archive
  else if (
    hasAny(nameNorm, [
      'vintage',
      'radio',
      'gramophone',
      'phonographe',
      'vinyle',
      'vinyl',
      'cassette',
      'bande magnetique',
      'tape',
      'archive',
      'annees 50',
      'annees 60',
      'annees 40',
      '1950',
      '1940',
      'retro',
      'old broadcast',
      'am ',
      'old-time',
    ])
  ) {
    lowCutHz = lerp(190, 310, r(31));
    highCutHz = lerp(4100, 5800, r(32));
    chestGainDb = lerp(-4.5, -1.5, r(33));
    mouthHz = lerp(700, 1150, r(34));
    mouthGainDb = lerp(3.4, 6.2, r(35));
    presenceHz = lerp(2100, 3100, r(36));
    presenceGainDb = lerp(3.2, 5.8, r(37));
    highShelfGainDb = lerp(-5.0, -2.5, r(38));
    warmth = lerp(0.38, 0.58, r(39));
    saturationDrive = lerp(0.22, 0.42, r(40));
    compDrive = 0.6;
    chorusMix = 0;
    stereoWidth = 0;
    pitch = clamp(lerp(-1.2, 0.6, r(46)), -1.4, 0.8);
    formantShift = lerp(0.2, 1.2, r(47));
    formantRealism = 0.35;
  }

  // Robot / Cyborg / Android / AI / Synth / Metallic / Droid / Glitch
  if (
    hasAny(nameNorm, [
      'robot',
      'cyborg',
      'android',
      'droid',
      'metalliq',
      'metallic',
      'cyber',
      'synth',
      'vocoder',
      'mecha',
      'machine',
      'alien',
      'extraterrestre',
    ])
  ) {
    metallicHz = lerp(42, 135, r(41));
    metallicMix = lerp(0.28, 0.58, r(42));
    chorusMix = Math.max(chorusMix, lerp(0.22, 0.48, r(43)));
    presenceGainDb = lerp(4.0, 7.2, r(44));
    midScoopDb = -3.0;
    saturationDrive = Math.max(saturationDrive, lerp(0.18, 0.38, r(45)));
    stereoWidth = Math.max(stereoWidth, 0.45);
    formantRealism = 0.12;
  }

  // Whisper / Chuchotement / ASMR / Souffle / Secret / Confidence / Intimate
  if (
    hasAny(nameNorm, [
      'whisper',
      'chuchot',
      'asmr',
      'murmure',
      'souffle',
      'confident',
      'intime',
      'intimate',
      'secret',
      'nuit',
      'minuit',
      'midnight',
      'bedtime',
      'berceuse',
      'douce',
      'tendre',
      'velours',
      'velvet',
    ])
  ) {
    whisperMix = Math.max(whisperMix, lerp(0.14, 0.34, r(51)));
    airGainDb = Math.max(airGainDb, lerp(3.8, 6.8, r(52)));
    highShelfHz = lerp(6200, 8800, r(53));
    highShelfGainDb = Math.max(highShelfGainDb, lerp(2.8, 6.2, r(54)));
    chestGainDb = clamp(chestGainDb, -1.5, 2.5);
    compDrive = Math.min(compDrive, 0.24);
    saturationDrive = 0;
    lowCutHz = Math.max(lowCutHz, 85);
    formantRealism = 0.72;
  }

  // Giant / Monster / Titan / Colosse / Ogre / Demon / Horror / Cavern / Deep Bass
  if (
    hasAny(nameNorm, [
      'geant',
      'giant',
      'monstre',
      'monster',
      'titan',
      'colosse',
      'colossal',
      'ogre',
      'demon',
      'horreur',
      'horror',
      'tombal',
      'abyss',
      'abyssal',
      'deep bass',
      'sub bass',
      'ultra grave',
      'ultra-grave',
      'dark lord',
      'seigneur noir',
      'vador',
      'cave',
      'grotte',
    ])
  ) {
    pitch = Math.min(pitch, lerp(-7.8, -4.8, r(61)));
    formantShift = Math.min(formantShift, lerp(-4.2, -2.4, r(62)));
    subOctaveMix = Math.max(subOctaveMix, lerp(0.24, 0.42, r(63)));
    chestHz = lerp(75, 112, r(64));
    chestGainDb = Math.max(chestGainDb, lerp(6.8, 9.6, r(65)));
    highShelfGainDb = Math.min(highShelfGainDb, -2.5);
    saturationDrive = Math.max(saturationDrive, lerp(0.14, 0.34, r(66)));
    chorusMix = Math.max(chorusMix, lerp(0.14, 0.32, r(67)));
    formantRealism = 0.2;
  }

  // Ghost / Phantom / Spirit / Spectral / Angelic / Celestial / Ethereal / Choir / Dream
  if (
    hasAny(nameNorm, [
      'fantome',
      'ghost',
      'phantom',
      'spectral',
      'angel',
      'celeste',
      'ethere',
      'ethereal',
      'choeur',
      'choir',
      'chorale',
      'onirique',
      'astral',
      'cosmic',
      'cosmique',
    ]) || hasAny(archText, ['voix fantomatique', 'voix celeste', 'voix etheree', 'effet de choeur'])
  ) {
    chorusMix = Math.max(chorusMix, lerp(0.28, 0.56, r(71)));
    stereoWidth = Math.max(stereoWidth, lerp(0.42, 0.78, r(72)));
    airGainDb = Math.max(airGainDb, lerp(3.2, 6.2, r(73)));
    tremoloHz = tremoloHz || lerp(2.6, 5.2, r(74));
    tremoloDepth = Math.max(tremoloDepth, lerp(0.08, 0.22, r(75)));
    whisperMix = Math.max(whisperMix, lerp(0.08, 0.22, r(76)));
    formantRealism = 0.35;
  }

  // Youthful / Child / Boy / Girl / Young / Joyful / Bright / Dynamic / Energetic / Cheerful / Femme / Woman
  if (
    hasAny(nameNorm, [
      'enfant',
      'child',
      'kid',
      'jeune',
      'young',
      'youth',
      'femme',
      'woman',
      'female',
      'fille',
      'girl',
      'femin',
      'soprano',
      'aigu',
      'bright',
      'lumineu',
      'joyeu',
      'optimis',
      'energiq',
      'dynamique',
      'petillant',
      'solaire',
      'crystal',
      'cristallin',
      'clair',
    ])
  ) {
    pitch = Math.max(pitch, lerp(1.1, 4.4, r(81)));
    formantShift = Math.max(formantShift, lerp(0.8, 2.8, r(82)));
    lowCutHz = Math.max(lowCutHz, lerp(115, 200, r(83)));
    chestGainDb = clamp(chestGainDb, -4.2, 0.8);
    presenceHz = lerp(3100, 4800, r(84));
    presenceGainDb = Math.max(presenceGainDb, lerp(2.8, 5.8, r(85)));
    highShelfGainDb = Math.max(highShelfGainDb, lerp(2.4, 5.6, r(86)));
    airGainDb = Math.max(airGainDb, lerp(2.5, 5.6, r(87)));
    subOctaveMix = 0;
    formantRealism = 0.45;
  }

  // Elder / Old / Sage / Ancient / Ancestor / Grandpa / Vieillard
  if (
    hasAny(nameNorm, [
      'vieux',
      'vieil',
      'ancien',
      'elder',
      'old man',
      'grand-pere',
      'grandpa',
      'ancetre',
      'patriarche',
      'sage',
      'centenaire',
    ])
  ) {
    pitch = clamp(pitch, -3.6, -1.2);
    formantShift = lerp(-1.2, -0.3, r(91));
    mouthHz = lerp(520, 820, r(92));
    mouthGainDb = Math.max(mouthGainDb, lerp(1.8, 3.8, r(93)));
    highShelfGainDb = Math.min(highShelfGainDb, -1.5);
    tremoloHz = lerp(4.8, 6.8, r(94));
    tremoloDepth = lerp(0.08, 0.2, r(95));
    saturationDrive = Math.max(saturationDrive, lerp(0.12, 0.28, r(96)));
    whisperMix = Math.max(whisperMix, 0.08);
    formantRealism = 0.48;
  }

  // Gritty / Raspy / Hoarse / Smoke / Gravel / Warrior / Epic Trailer / Intense / Angry / Battle
  if (
    hasAny(nameNorm, [
      'rauque',
      'raspy',
      'gravel',
      'grit',
      'fume',
      'smoky',
      'guerrier',
      'warrior',
      'bataille',
      'battle',
      'colere',
      'angry',
      'rage',
      'feroce',
      'brut',
      'intense',
      'bande-annonce',
      'trailer',
      'epic',
      'epique',
    ])
  ) {
    saturationDrive = Math.max(saturationDrive, lerp(0.22, 0.48, r(101)));
    presenceHz = lerp(1950, 3200, r(102));
    presenceGainDb = Math.max(presenceGainDb, lerp(3.8, 6.8, r(103)));
    chestGainDb = Math.max(chestGainDb, lerp(4.2, 7.6, r(104)));
    compDrive = Math.max(compDrive, 0.54);
    midScoopHz = lerp(600, 900, r(105));
    midScoopDb = -2.4;
    formantRealism = 0.42;
  }

  // Broadcast Mic Signature (SM7B / U87 / RE20 / Condenser / Dynamic / Studio)
  if (hasAny(nameNorm, ['sm7b', 're20', 'u87', 'condenser', 'broadcast', 'podcast', 'studio', 'host', 'animateur'])) {
    if (nameNorm.includes('sm7b')) {
      chestHz = 115; chestGainDb = 4.6; midScoopHz = 620; midScoopDb = -2.8;
      presenceHz = 3600; presenceGainDb = 4.4; highShelfHz = 9500; highShelfGainDb = 2.6;
      compDrive = 0.52; warmth = 0.32; saturationDrive = 0.16;
    } else if (nameNorm.includes('u87')) {
      chestHz = 145; chestGainDb = 2.2; midScoopHz = 820; midScoopDb = -1.6;
      presenceHz = 4200; presenceGainDb = 3.8; highShelfHz = 10500; highShelfGainDb = 4.8;
      airGainDb = 4.5; compDrive = 0.32; warmth = 0.16;
    } else if (nameNorm.includes('re20')) {
      chestHz = 128; chestGainDb = 3.4; midScoopHz = 480; midScoopDb = -2.2;
      presenceHz = 2850; presenceGainDb = 5.2; highShelfHz = 8400; highShelfGainDb = 1.6;
      compDrive = 0.58; saturationDrive = 0.18;
    }
  }

  // Final safety bounds + strict separation rule for Ambiance engine
  return {
    ...base,
    pitchSemitones: Number(clamp(pitch, -8.5, 6.5).toFixed(2)),
    formantShiftSemitones: Number(clamp(formantShift, -4.5, 3.8).toFixed(2)),
    lowCutHz: Math.round(clamp(lowCutHz, 28, 600)),
    chestHz: Math.round(clamp(chestHz, 70, 260)),
    chestGainDb: Number(clamp(chestGainDb, -9.5, 10.0).toFixed(2)),
    mouthHz: Math.round(clamp(mouthHz, 220, 1600)),
    mouthGainDb: Number(clamp(mouthGainDb, -6.0, 9.0).toFixed(2)),
    midScoopHz: Math.round(clamp(midScoopHz, 420, 1300)),
    midScoopDb: Number(clamp(midScoopDb, -5.5, 4.5).toFixed(2)),
    presenceHz: Math.round(clamp(presenceHz, 1600, 5200)),
    presenceGainDb: Number(clamp(presenceGainDb, -3.5, 8.5).toFixed(2)),
    highShelfHz: Math.round(clamp(highShelfHz, 4200, 11500)),
    highShelfGainDb: Number(clamp(highShelfGainDb, -7.5, 7.0).toFixed(2)),
    airGainDb: Number(clamp(airGainDb, -4.5, 7.0).toFixed(2)),
    highCutHz: highCutHz ? Math.round(clamp(highCutHz, 2200, 18000)) : undefined,
    compDrive: Number(clamp(compDrive, 0.06, 0.72).toFixed(2)),
    warmth: Number(clamp(warmth, 0.0, 0.65).toFixed(2)),
    saturationDrive: Number(clamp(saturationDrive, 0.0, 0.58).toFixed(2)),
    subOctaveMix: Number(clamp(subOctaveMix, 0.0, 0.45).toFixed(2)),
    chorusMix: Number(clamp(chorusMix, 0.0, 0.62).toFixed(2)),
    tremoloHz: tremoloHz > 0 ? Number(clamp(tremoloHz, 1.5, 9.5).toFixed(2)) : undefined,
    tremoloDepth: tremoloDepth > 0 ? Number(clamp(tremoloDepth, 0.03, 0.35).toFixed(2)) : undefined,
    metallicHz: metallicHz > 0 ? Number(clamp(metallicHz, 25, 220).toFixed(1)) : undefined,
    metallicMix: metallicMix > 0 ? Number(clamp(metallicMix, 0.05, 0.68).toFixed(2)) : undefined,
    whisperMix: Number(clamp(whisperMix, 0.0, 0.40).toFixed(2)),
    stereoWidth: Number(clamp(stereoWidth, 0.0, 0.85).toFixed(2)),
    formantRealism: Number(clamp(formantRealism, 0.08, 0.88).toFixed(2)),
    noiseReduction: Number(clamp(noiseReduction, 0.1, 0.65).toFixed(2)),
    // Preserve strict dry separation for library_300 so Ambiance owns reverb/echo
    reverbMix: preset.source === 'library_300' ? 0 : base.reverbMix,
    echoMix: preset.source === 'library_300' ? 0 : base.echoMix,
  };
}
