import {
  AmbientSoundPresetId,
  StudioExtraAudioTrack,
  clampTrackVolumePct,
  createClipFromAmbientPreset,
  createClipFromSfx,
  getAmbientPresetById,
} from './studioAmbientAudio';
import { StudioSfxCategory, StudioSfxId, getSfxPresetById } from './studioSoundEffects';

export type AnalyzerStagingStyle =
  | 'spirituel'
  | 'cinema'
  | 'dynamique'
  | 'minimaliste'
  | 'naturel';

export type AnalyzerDensity = 'light' | 'balanced' | 'rich';

export type AudioHighlightKind =
  | 'opening'
  | 'peak'
  | 'climax'
  | 'transition'
  | 'closing';

export type AudioPauseKind =
  | 'breath'
  | 'pre_climax'
  | 'section'
  | 'outro_breath';

export type AudioProfileKind =
  | 'contemplative'
  | 'narrative'
  | 'dynamic'
  | 'intense'
  | 'quiet';

export const ANALYZER_STYLE_OPTIONS: Array<{
  id: AnalyzerStagingStyle;
  label: string;
  description: string;
}> = [
  {
    id: 'spirituel',
    label: 'Spirituel',
    description: 'Bols, ney, souffles doux, tons orientaux & pauses apaisées',
  },
  {
    id: 'cinema',
    label: 'Cinéma',
    description: 'Impacts graves, montées amples, nappes profondes & silences forts',
  },
  {
    id: 'dynamique',
    label: 'Dynamique',
    description: 'Percussions, whooshes précis & rythme soutenu',
  },
  {
    id: 'minimaliste',
    label: 'Minimaliste',
    description: 'Touches très discrètes, silences naturels & fond subtil',
  },
  {
    id: 'naturel',
    label: 'Naturel',
    description: 'Eau, vent, bois, foley organique & ambiances vivantes',
  },
];

export const ANALYZER_DENSITY_OPTIONS: Array<{
  id: AnalyzerDensity;
  label: string;
}> = [
  { id: 'light', label: 'Léger' },
  { id: 'balanced', label: 'Équilibré' },
  { id: 'rich', label: 'Riche' },
];

export const AUTO_SFX_TRACK_ID = 'auto_sfx_track';
export const AUTO_AMB_TRACK_ID = 'auto_amb_track';

export interface AudioHighlightMoment {
  id: string;
  atSec: number;
  endSec: number;
  kind: AudioHighlightKind;
  label: string;
  intensity: number;
  reason: string;
}

export interface AudioPauseMarker {
  id: string;
  atSec: number;
  durationSec: number;
  kind: AudioPauseKind;
  reason: string;
  enabled: boolean;
}

export interface SuggestedSfxCue {
  id: string;
  atSec: number;
  anchor?: 'before' | 'after';
  sfxId: StudioSfxId;
  label: string;
  category: StudioSfxCategory;
  kind: AudioHighlightKind | 'pause';
  reason: string;
  volumePct: number;
  enabled: boolean;
}

export interface RecommendedAmbientCue {
  presetId: AmbientSoundPresetId;
  label: string;
  tone: string;
  reason: string;
  volumePct: number;
}

export interface AudioAnalysisMetrics {
  avgRms: number;
  peakRms: number;
  dynamicRangeDb: number;
  speechRatio: number;
  pauseRatio: number;
  silenceCount: number;
  peakCount: number;
  brightnessRatio: number;
  warmthRatio: number;
  estimatedCadencePerMin: number;
}

export interface AudioAnalysisResult {
  analyzedAtMs: number;
  analysisTimeMs: number;
  source: 'pcm' | 'peaks';
  durationSec: number;
  style: AnalyzerStagingStyle;
  density: AnalyzerDensity;
  profile: AudioProfileKind;
  profileLabel: string;
  summary: string;
  metrics: AudioAnalysisMetrics;
  energyCurve: number[];
  highlights: AudioHighlightMoment[];
  suggestedPauses: AudioPauseMarker[];
  suggestedSfx: SuggestedSfxCue[];
  recommendedAmbient: RecommendedAmbientCue;
  alternativeAmbients: RecommendedAmbientCue[];
}

export interface AnalyzeAudioOptions {
  style?: AnalyzerStagingStyle;
  density?: AnalyzerDensity;
  includePauses?: boolean;
}

interface FrameStats {
  timeSec: number;
  rms: number;
  smoothRms: number;
  lowRms: number;
  midRms: number;
  highRms: number;
  zcr: number;
  flux: number;
}

interface SilenceInterval {
  startSec: number;
  endSec: number;
  durationSec: number;
  centerSec: number;
  minRms: number;
}

interface StylePalette {
  opening: StudioSfxId[];
  climax: StudioSfxId[];
  peak: StudioSfxId[];
  transition: StudioSfxId[];
  pause: StudioSfxId[];
  closing: StudioSfxId[];
  ambientsWarm: AmbientSoundPresetId[];
  ambientsBright: AmbientSoundPresetId[];
  ambientsDynamic: AmbientSoundPresetId[];
  ambientsQuiet: AmbientSoundPresetId[];
  defaultAmbientVolPct: number;
  defaultSfxVolScale: number;
  pauseDurationScale: number;
}

const STYLE_PALETTES: Record<AnalyzerStagingStyle, StylePalette> = {
  spirituel: {
    opening: ['sfx_acou_ney_sigh', 'sfx_bell_singing_bowl_swell', 'sfx_shim_dawn_chord'],
    climax: ['sfx_bell_tibetan_strike', 'sfx_bell_bronze_gong_deep', 'sfx_shim_golden_halo', 'sfx_brth_meditative_ohm'],
    peak: ['sfx_acou_oud_low', 'sfx_acou_oud_high', 'sfx_acou_harp_arpeggio', 'sfx_perc_bendir_warm'],
    transition: ['sfx_trans_sweep_up_silk', 'sfx_brth_calm_exhale', 'sfx_fol_silk_swipe', 'sfx_shim_mist_reveal'],
    pause: ['sfx_brth_deep_inhale', 'sfx_bell_zen_soft', 'sfx_acou_flute_breath', 'sfx_brth_air_shimmer'],
    closing: ['sfx_bell_singing_bowl_swell', 'sfx_shim_echo_halo', 'sfx_acou_piano_soft_chord'],
    ambientsWarm: ['drone_bayati', 'drone_nahawand', 'courtyard_mosque', 'sanctuary_hall'],
    ambientsBright: ['pad_gold_shimmer', 'bowl_crystal_pair', 'pad_dawn_light', 'drone_rast'],
    ambientsDynamic: ['drone_hijaz', 'drone_saba', 'harmonics_sacred_fifth', 'choir_hum_soft'],
    ambientsQuiet: ['bowl_deep_om', 'bowl_tibetan_calm', 'drone_kurd', 'calm_room'],
    defaultAmbientVolPct: 16,
    defaultSfxVolScale: 0.85,
    pauseDurationScale: 1.15,
  },
  cinema: {
    opening: ['sfx_impact_reverse_boom', 'sfx_tens_slow_bow_rise', 'sfx_trans_deep_passby'],
    climax: ['sfx_impact_taiko_boom', 'sfx_impact_braam_low', 'sfx_impact_cinema_slam', 'sfx_dramatic_boom'],
    peak: ['sfx_sub_drop_punch', 'sfx_impact_kettle_drum', 'sfx_impact_seismic_thud', 'sfx_perc_tom_deep'],
    transition: ['sfx_whoosh_cinema', 'sfx_riser_tension', 'sfx_trans_wind_tunnel', 'sfx_swoosh_reverse'],
    pause: ['sfx_tens_pause_drop', 'sfx_tens_heartbeat_double', 'sfx_tens_suspense_swell', 'sfx_brth_deep_inhale'],
    closing: ['sfx_impact_earth_tremor', 'sfx_bell_cathedral_toll', 'sfx_tens_dark_drone_hit'],
    ambientsWarm: ['pad_deep_d', 'pad_indigo_a', 'pad_horizon_bb', 'organ_breath_soft'],
    ambientsBright: ['pad_rose_eb', 'pad_celestial_e', 'pad_warm_c', 'pad_amber_g'],
    ambientsDynamic: ['thunder_rain_far', 'heartbeat_calm', 'pulse_night_slow', 'pad_sub_bass_calm'],
    ambientsQuiet: ['cosmic_deep_space', 'pad_velvet_f', 'sanctuary_hall', 'night_wind'],
    defaultAmbientVolPct: 19,
    defaultSfxVolScale: 1.0,
    pauseDurationScale: 1.25,
  },
  dynamique: {
    opening: ['sfx_whoosh_fast', 'sfx_vinyl_spin_up', 'sfx_perc_shaker_burst'],
    climax: ['sfx_perc_darbuka_doum', 'sfx_perc_daf_hit', 'sfx_impact_whip_crack', 'sfx_attention_stinger'],
    peak: ['sfx_perc_darbuka_tek', 'sfx_perc_snare_snap', 'sfx_rim_snap', 'sfx_finger_snap'],
    transition: ['sfx_air_swipe_crisp', 'sfx_trans_whip_pan', 'sfx_trans_flutter_cut', 'sfx_fol_page_turn'],
    pause: ['sfx_tens_clock_tick', 'sfx_perc_claves_double', 'sfx_ping_wood_click', 'sfx_perc_bamboo_clack'],
    closing: ['sfx_perc_cymbal_swell', 'sfx_impact_hollow_thump', 'sfx_ping_confirm_warm'],
    ambientsWarm: ['vinyl_warmth', 'fireplace_cozy', 'old_clock_room', 'pad_amber_g'],
    ambientsBright: ['pad_morning_bloom', 'pad_silver_mist', 'forest_day', 'binaural_focus_warm'],
    ambientsDynamic: ['rain_rooftop_warm', 'pulse_night_slow', 'rain_heavy', 'binaural_focus_warm'],
    ambientsQuiet: ['library_quiet', 'calm_room', 'pad_warm_c', 'breathing_guide_waves'],
    defaultAmbientVolPct: 15,
    defaultSfxVolScale: 0.95,
    pauseDurationScale: 0.85,
  },
  minimaliste: {
    opening: ['sfx_fol_silk_swipe', 'sfx_brth_whisper_wind', 'sfx_ping_hover_tick'],
    climax: ['sfx_acou_piano_low_hit', 'sfx_bell_zen_soft', 'sfx_shim_dust_sparkle'],
    peak: ['sfx_acou_kalimba_note', 'sfx_acou_harp_single', 'sfx_ping_wood_click', 'sfx_glass_tap'],
    transition: ['sfx_trans_soft_brush', 'sfx_fol_page_turn', 'sfx_brth_calm_exhale'],
    pause: ['sfx_brth_deep_inhale', 'sfx_fol_cloth_rustle', 'sfx_nat_water_drop'],
    closing: ['sfx_acou_piano_soft_chord', 'sfx_acou_guitar_harmonic', 'sfx_shim_pearl_cascade'],
    ambientsWarm: ['calm_room', 'library_quiet', 'pad_velvet_f', 'vinyl_warmth'],
    ambientsBright: ['pad_crystal_air', 'pad_silver_mist', 'oasis_calm', 'dawn_meadow'],
    ambientsDynamic: ['pad_warm_c', 'binaural_focus_warm', 'pendulum_meditation', 'rain_window'],
    ambientsQuiet: ['calm_room', 'breathing_guide_waves', 'library_quiet', 'night_wind'],
    defaultAmbientVolPct: 12,
    defaultSfxVolScale: 0.65,
    pauseDurationScale: 1.0,
  },
  naturel: {
    opening: ['sfx_nat_breeze_burst', 'sfx_nat_bird_chirp', 'sfx_nat_water_drop'],
    climax: ['sfx_nat_thunder_distant', 'sfx_nat_wave_crash', 'sfx_nat_thunder_roll', 'sfx_nat_wind_gust'],
    peak: ['sfx_nat_brook_burst', 'sfx_nat_campfire_pop', 'sfx_nat_splash_light', 'sfx_fol_wood_knock_single'],
    transition: ['sfx_nat_leaf_rustle', 'sfx_nat_wind_gust', 'sfx_fol_step_gravel', 'sfx_nat_double_drip'],
    pause: ['sfx_nat_cave_drip', 'sfx_nat_pebble_plop', 'sfx_nat_owl_hoot', 'sfx_brth_calm_exhale'],
    closing: ['sfx_nat_wave_crash', 'sfx_nat_fire_crackle', 'sfx_nat_cricket_chirp'],
    ambientsWarm: ['campfire_night', 'fireplace_cozy', 'savanna_dusk', 'desert_dusk'],
    ambientsBright: ['dawn_meadow', 'forest_day', 'stream_water', 'oasis_calm'],
    ambientsDynamic: ['ocean_waves', 'waterfall_distant', 'rain_forest', 'rain_heavy'],
    ambientsQuiet: ['rain_soft', 'mountain_breeze', 'bamboo_wind', 'forest_night_crickets'],
    defaultAmbientVolPct: 17,
    defaultSfxVolScale: 0.85,
    pauseDurationScale: 1.05,
  },
};

// Fix any typo safety at module load so every palette entry maps to a real preset.
const SAFE_FALLBACK_SFX: StudioSfxId = 'sfx_brth_air_shimmer';

function resolveValidSfxId(candidate: StudioSfxId): StudioSfxId {
  if (getSfxPresetById(candidate)) return candidate;
  return SAFE_FALLBACK_SFX;
}

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.max(min, Math.min(max, v));
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = clamp(Math.floor((sorted.length - 1) * p), 0, sorted.length - 1);
  return sorted[idx];
}

function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

function getDensityMultiplier(density: AnalyzerDensity): {
  highlightCapFactor: number;
  minSpacingFactor: number;
  pauseCapFactor: number;
  includeSecondaryPeaks: boolean;
  includePauseCues: boolean;
} {
  if (density === 'light') {
    return {
      highlightCapFactor: 0.6,
      minSpacingFactor: 1.35,
      pauseCapFactor: 0.65,
      includeSecondaryPeaks: false,
      includePauseCues: false,
    };
  }
  if (density === 'rich') {
    return {
      highlightCapFactor: 1.45,
      minSpacingFactor: 0.72,
      pauseCapFactor: 1.35,
      includeSecondaryPeaks: true,
      includePauseCues: true,
    };
  }
  return {
    highlightCapFactor: 1.0,
    minSpacingFactor: 1.0,
    pauseCapFactor: 1.0,
    includeSecondaryPeaks: true,
    includePauseCues: true,
  };
}

function pickUniqueSfx(
  candidates: StudioSfxId[],
  cursor: number,
  lastPickedId: StudioSfxId | null
): StudioSfxId {
  if (candidates.length === 0) return SAFE_FALLBACK_SFX;
  for (let offset = 0; offset < candidates.length; offset++) {
    const id = resolveValidSfxId(candidates[(cursor + offset) % candidates.length]);
    if (id !== lastPickedId || candidates.length === 1) return id;
  }
  return resolveValidSfxId(candidates[0]);
}

function downsampleCurve(values: number[], targetPoints = 112): number[] {
  if (values.length === 0) return Array(targetPoints).fill(0);
  if (values.length <= targetPoints) {
    const peak = Math.max(0.0001, ...values);
    return values.map((v) => clamp(round2(v / peak), 0, 1));
  }
  const out: number[] = [];
  const step = values.length / targetPoints;
  let globalMax = 0.0001;
  for (let i = 0; i < targetPoints; i++) {
    const start = Math.floor(i * step);
    const end = Math.max(start + 1, Math.min(values.length, Math.floor((i + 1) * step)));
    let maxVal = 0;
    for (let j = start; j < end; j++) {
      if (values[j] > maxVal) maxVal = values[j];
    }
    if (maxVal > globalMax) globalMax = maxVal;
    out.push(maxVal);
  }
  return out.map((v) => clamp(round2(v / globalMax), 0, 1));
}

function classifyProfile(metrics: AudioAnalysisMetrics): {
  profile: AudioProfileKind;
  profileLabel: string;
} {
  if (metrics.avgRms < 0.035 && metrics.peakRms < 0.16) {
    return { profile: 'quiet', profileLabel: 'Voix douce & intime' };
  }
  if (metrics.dynamicRangeDb >= 18 && metrics.peakCount >= 3) {
    return { profile: 'intense', profileLabel: 'Récit contrasté & intense' };
  }
  if (metrics.dynamicRangeDb >= 12 || metrics.estimatedCadencePerMin >= 18) {
    return { profile: 'dynamic', profileLabel: 'Rythme dynamique & varié' };
  }
  if (metrics.pauseRatio >= 0.24 || metrics.brightnessRatio < 0.22) {
    return { profile: 'contemplative', profileLabel: 'Ton posé & contemplatif' };
  }
  return { profile: 'narrative', profileLabel: 'Narration fluide & claire' };
}

function chooseAmbients(
  metrics: AudioAnalysisMetrics,
  profile: AudioProfileKind,
  style: AnalyzerStagingStyle
): { primary: RecommendedAmbientCue; alternatives: RecommendedAmbientCue[] } {
  const palette = STYLE_PALETTES[style];
  let primaryPool = palette.ambientsWarm;
  let reason = 'Tonalité chaleureuse adaptée à la présence de votre voix';

  if (profile === 'intense' || profile === 'dynamic') {
    primaryPool = palette.ambientsDynamic;
    reason = 'Assise profonde et vivante qui soutient les variations d’énergie';
  } else if (profile === 'quiet' || profile === 'contemplative') {
    primaryPool = palette.ambientsQuiet;
    reason = 'Fond discret et respirant qui préserve tous les silences';
  } else if (metrics.brightnessRatio > 0.34) {
    primaryPool = palette.ambientsBright;
    reason = 'Texture claire et aérienne équilibrant la brillance de la voix';
  } else if (metrics.warmthRatio > 0.55) {
    primaryPool = palette.ambientsBright;
    reason = 'Voile lumineux léger pour contraster avec une voix chaleureuse';
  }

  const orderedIds: AmbientSoundPresetId[] = [];
  const pushUnique = (id: AmbientSoundPresetId) => {
    if (!orderedIds.includes(id) && getAmbientPresetById(id)) orderedIds.push(id);
  };
  primaryPool.forEach(pushUnique);
  palette.ambientsWarm.forEach(pushUnique);
  palette.ambientsQuiet.forEach(pushUnique);
  palette.ambientsBright.forEach(pushUnique);
  palette.ambientsDynamic.forEach(pushUnique);

  const volumePct = clampTrackVolumePct(
    Math.round(
      palette.defaultAmbientVolPct +
        (profile === 'quiet' ? -4 : profile === 'intense' ? 2 : 0)
    ),
    15
  );

  const toCue = (id: AmbientSoundPresetId, cueReason: string, volOffset = 0): RecommendedAmbientCue => {
    const preset = getAmbientPresetById(id);
    return {
      presetId: id,
      label: preset?.label ?? id,
      tone: preset?.tone ?? 'Équilibré',
      reason: cueReason,
      volumePct: clampTrackVolumePct(volumePct + volOffset, 15),
    };
  };

  const primary = toCue(orderedIds[0] ?? 'rain_soft', reason, 0);
  const alt1 = toCue(orderedIds[1] ?? 'calm_room', 'Alternative douce en accord avec ce style', -1);
  const alt2 = toCue(orderedIds[2] ?? 'night_wind', 'Option plus enveloppante pour un autre ressenti', 1);

  return { primary, alternatives: [alt1, alt2] };
}

function buildHighlightsAndPausesFromFrames(
  frames: FrameStats[],
  durationSec: number,
  source: 'pcm' | 'peaks',
  options: AnalyzeAudioOptions,
  startedAt: number
): AudioAnalysisResult {
  const style = options.style ?? 'spirituel';
  const density = options.density ?? 'balanced';
  const includePauses = options.includePauses !== false;
  const palette = STYLE_PALETTES[style];
  const densityCfg = getDensityMultiplier(density);

  if (frames.length === 0 || durationSec <= 0.2) {
    const { primary, alternatives } = chooseAmbients(
      {
        avgRms: 0.05,
        peakRms: 0.1,
        dynamicRangeDb: 6,
        speechRatio: 0.5,
        pauseRatio: 0.5,
        silenceCount: 0,
        peakCount: 0,
        brightnessRatio: 0.25,
        warmthRatio: 0.4,
        estimatedCadencePerMin: 0,
      },
      'quiet',
      style
    );
    return {
      analyzedAtMs: Date.now(),
      analysisTimeMs: Math.max(1, Math.round(performance.now() - startedAt)),
      source,
      durationSec: Math.max(0, durationSec),
      style,
      density,
      profile: 'quiet',
      profileLabel: 'Signal trop court',
      summary: 'Audio très court : une ambiance douce est prête à être posée.',
      metrics: {
        avgRms: 0,
        peakRms: 0,
        dynamicRangeDb: 0,
        speechRatio: 0,
        pauseRatio: 1,
        silenceCount: 0,
        peakCount: 0,
        brightnessRatio: 0,
        warmthRatio: 0,
        estimatedCadencePerMin: 0,
      },
      energyCurve: downsampleCurve([], 96),
      highlights: [],
      suggestedPauses: [],
      suggestedSfx: [],
      recommendedAmbient: primary,
      alternativeAmbients: alternatives,
    };
  }

  const hopSec = durationSec / frames.length;

  // Compute adaptive statistics
  const smoothValues = frames.map((f) => f.smoothRms);
  const sortedSmooth = [...smoothValues].sort((a, b) => a - b);
  const p10 = percentile(sortedSmooth, 0.1);
  const p50 = percentile(sortedSmooth, 0.5);
  const p72 = percentile(sortedSmooth, 0.72);
  const p95 = percentile(sortedSmooth, 0.95);
  const peakRms = sortedSmooth[sortedSmooth.length - 1] ?? 0;
  const avgRms = smoothValues.reduce((acc, v) => acc + v, 0) / smoothValues.length;

  const noiseFloor = Math.max(0.005, p10);
  const silenceThreshold = clamp(
    Math.max(p10 * 1.85, p50 * 0.42),
    0.008,
    Math.max(0.02, p72 * 0.65)
  );
  const dynamicRangeDb = clamp(
    20 * Math.log10((p95 + 0.0005) / (noiseFloor + 0.0005)),
    0,
    48
  );

  // Spectral balance
  let totalLow = 0;
  let totalMid = 0;
  let totalHigh = 0;
  let maxFlux = 0.0001;
  let activeFrames = 0;
  for (const f of frames) {
    totalLow += f.lowRms;
    totalMid += f.midRms;
    totalHigh += f.highRms;
    if (f.flux > maxFlux) maxFlux = f.flux;
    if (f.smoothRms >= silenceThreshold) activeFrames++;
  }
  const specSum = Math.max(0.0001, totalLow + totalMid + totalHigh);
  const warmthRatio = totalLow / specSum;
  const brightnessRatio = totalHigh / specSum;
  const speechRatio = activeFrames / frames.length;
  const pauseRatio = 1 - speechRatio;

  // Detect natural silences / breath valleys
  const silences: SilenceInterval[] = [];
  let silStartIdx = -1;
  let silMinRms = Infinity;
  for (let i = 0; i < frames.length; i++) {
    const isSilent = frames[i].smoothRms < silenceThreshold;
    if (isSilent) {
      if (silStartIdx < 0) {
        silStartIdx = i;
        silMinRms = frames[i].smoothRms;
      } else if (frames[i].smoothRms < silMinRms) {
        silMinRms = frames[i].smoothRms;
      }
    } else if (silStartIdx >= 0) {
      const startSec = frames[silStartIdx].timeSec;
      const endSec = frames[i].timeSec;
      const dur = endSec - startSec;
      if (dur >= 0.2 && startSec > 0.25 && endSec < durationSec - 0.25) {
        silences.push({
          startSec,
          endSec,
          durationSec: dur,
          centerSec: (startSec + endSec) * 0.5,
          minRms: silMinRms,
        });
      }
      silStartIdx = -1;
      silMinRms = Infinity;
    }
  }

  // First & last active voice timestamps
  let firstActiveIdx = frames.findIndex((f) => f.smoothRms >= silenceThreshold);
  if (firstActiveIdx < 0) firstActiveIdx = 0;
  let lastActiveIdx = frames.length - 1;
  while (lastActiveIdx > firstActiveIdx && frames[lastActiveIdx].smoothRms < silenceThreshold) {
    lastActiveIdx--;
  }
  const firstActiveSec = frames[firstActiveIdx].timeSec;
  const lastActiveSec = frames[lastActiveIdx].timeSec;

  // Composite highlight score per frame (energy + onset punch + high-band presence)
  const normMax = Math.max(0.0001, peakRms);
  const scores = frames.map((f) => {
    const eNorm = f.smoothRms / normMax;
    const fluxNorm = f.flux / maxFlux;
    const brightNorm = f.highRms / (f.lowRms + f.midRms + f.highRms + 0.0001);
    return clamp(eNorm * 0.64 + fluxNorm * 0.24 + brightNorm * 0.12, 0, 1);
  });

  // Candidate local maxima with minimum window radius
  const localWin = Math.max(3, Math.round(0.42 / Math.max(0.005, hopSec)));
  interface PeakCandidate {
    idx: number;
    timeSec: number;
    score: number;
    rms: number;
  }
  const peakCandidates: PeakCandidate[] = [];
  for (let i = localWin; i < frames.length - localWin; i++) {
    const t = frames[i].timeSec;
    if (t < Math.max(0.75, firstActiveSec + 0.5) || t > Math.min(durationSec - 0.85, lastActiveSec - 0.35)) {
      continue;
    }
    const sc = scores[i];
    if (frames[i].smoothRms < Math.max(silenceThreshold * 1.35, p72 * 0.92)) continue;
    let isMax = true;
    for (let k = i - localWin; k <= i + localWin; k++) {
      if (k !== i && scores[k] > sc) {
        isMax = false;
        break;
      }
    }
    if (isMax) {
      peakCandidates.push({
        idx: i,
        timeSec: t,
        score: sc,
        rms: frames[i].smoothRms,
      });
    }
  }

  peakCandidates.sort((a, b) => b.score - a.score);

  const minSpacingSec = clamp(
    Math.max(2.2, durationSec / 10) * densityCfg.minSpacingFactor,
    1.8,
    12
  );
  const maxBodyHighlights = clamp(
    Math.round((durationSec / 6.5) * densityCfg.highlightCapFactor),
    durationSec >= 3.5 ? 1 : 0,
    density === 'rich' ? 14 : density === 'light' ? 5 : 9
  );

  const chosenPeaks: PeakCandidate[] = [];
  for (const cand of peakCandidates) {
    if (chosenPeaks.length >= maxBodyHighlights) break;
    if (chosenPeaks.some((p) => Math.abs(p.timeSec - cand.timeSec) < minSpacingSec)) continue;
    chosenPeaks.push(cand);
  }
  chosenPeaks.sort((a, b) => a.timeSec - b.timeSec);

  // Determine climax indices (top 1-3 strongest peaks)
  const sortedByScore = [...chosenPeaks].sort((a, b) => b.score - a.score);
  const climaxCount = Math.min(
    sortedByScore.length,
    durationSec >= 32 ? 3 : durationSec >= 14 ? 2 : 1
  );
  const climaxIdxSet = new Set(sortedByScore.slice(0, climaxCount).map((p) => p.idx));

  // Build highlights array
  const highlights: AudioHighlightMoment[] = [];
  highlights.push({
    id: 'hl_opening',
    atSec: round2(clamp(firstActiveSec, 0, Math.max(0, durationSec - 0.1))),
    endSec: round2(clamp(firstActiveSec + 1.0, 0.1, durationSec)),
    kind: 'opening',
    label: 'Ouverture',
    intensity: 0.72,
    reason: 'Entrée de la voix détectée',
  });

  // Phrase transitions after long silences (not too close to chosen peaks)
  const transitionCandidates = silences
    .filter((s) => s.durationSec >= 0.42 && s.endSec > firstActiveSec + 1.2 && s.endSec < lastActiveSec - 1.2)
    .filter((s) => !chosenPeaks.some((p) => Math.abs(p.timeSec - s.endSec) < minSpacingSec * 0.65))
    .slice(0, density === 'rich' ? 5 : density === 'light' ? 1 : 3);

  for (const tr of transitionCandidates) {
    highlights.push({
      id: `hl_tr_${Math.round(tr.endSec * 100)}`,
      atSec: round2(tr.endSec),
      endSec: round2(clamp(tr.endSec + 0.9, tr.endSec, durationSec)),
      kind: 'transition',
      label: 'Reprise de phrase',
      intensity: 0.56,
      reason: `Relance après silence naturel (${tr.durationSec.toFixed(1)} s)`,
    });
  }

  chosenPeaks.forEach((p, idx) => {
    const isClimax = climaxIdxSet.has(p.idx);
    highlights.push({
      id: `hl_${isClimax ? 'climax' : 'peak'}_${idx + 1}`,
      atSec: round2(p.timeSec),
      endSec: round2(clamp(p.timeSec + 1.2, p.timeSec, durationSec)),
      kind: isClimax ? 'climax' : 'peak',
      label: isClimax ? 'Moment fort majeur' : 'Accent d’énergie',
      intensity: round2(clamp(p.score, 0.35, 1)),
      reason: isClimax
        ? 'Pic maximal d’intensité et de présence vocale'
        : 'Élévation notable du volume et de l’attaque',
    });
  });

  if (durationSec >= 2.8) {
    highlights.push({
      id: 'hl_closing',
      atSec: round2(clamp(lastActiveSec - 0.15, 0, Math.max(0, durationSec - 0.1))),
      endSec: round2(durationSec),
      kind: 'closing',
      label: 'Conclusion',
      intensity: 0.62,
      reason: 'Fin de phrase principale avant clôture',
    });
  }

  highlights.sort((a, b) => a.atSec - b.atSec);

  // Build smart pause suggestions (non-destructive silence gaps)
  const suggestedPauses: AudioPauseMarker[] = [];
  if (includePauses && durationSec >= 3.5) {
    const maxPauses = clamp(
      Math.round((durationSec / 9.5) * densityCfg.pauseCapFactor),
      1,
      density === 'rich' ? 10 : density === 'light' ? 3 : 6
    );
    const minPauseGapSec = clamp(durationSec / (maxPauses + 1.2), 2.4, 14);
    const addPauseCandidate = (
      atSec: number,
      baseDuration: number,
      kind: AudioPauseKind,
      reason: string
    ) => {
      if (suggestedPauses.length >= maxPauses) return;
      const safeAt = round2(clamp(atSec, 0.6, durationSec - 0.6));
      if (suggestedPauses.some((p) => Math.abs(p.atSec - safeAt) < minPauseGapSec * 0.72)) {
        return;
      }
      const dur = round2(clamp(baseDuration * palette.pauseDurationScale, 0.35, 1.8));
      suggestedPauses.push({
        id: `pause_${suggestedPauses.length + 1}_${Math.round(safeAt * 10)}`,
        atSec: safeAt,
        durationSec: dur,
        kind,
        reason,
        enabled: true,
      });
    };

    // 1) Pre-climax dramatic pauses: locate nearest quietest frame 0.35s–1.8s BEFORE each climax
    for (const climax of sortedByScore.slice(0, climaxCount)) {
      const searchStartIdx = Math.max(
        firstActiveIdx + 2,
        Math.floor((climax.timeSec - 1.85) / hopSec)
      );
      const searchEndIdx = Math.max(
        searchStartIdx + 1,
        Math.floor((climax.timeSec - 0.28) / hopSec)
      );
      let valleyIdx = searchStartIdx;
      let minVal = Infinity;
      for (let i = searchStartIdx; i <= Math.min(frames.length - 1, searchEndIdx); i++) {
        if (frames[i].smoothRms < minVal) {
          minVal = frames[i].smoothRms;
          valleyIdx = i;
        }
      }
      const preTime = frames[valleyIdx]?.timeSec ?? climax.timeSec - 0.6;
      addPauseCandidate(
        preTime,
        0.72,
        'pre_climax',
        'Respiration avant un moment fort majeur'
      );
    }

    // 2) Enhance meaningful natural silences into balanced pauses
    const rankedSilences = [...silences]
      .filter((s) => s.durationSec >= 0.28)
      .sort((a, b) => b.durationSec - a.durationSec);
    for (const s of rankedSilences) {
      if (suggestedPauses.length >= maxPauses) break;
      const isLongSection = s.durationSec >= 0.65;
      addPauseCandidate(
        s.centerSec,
        isLongSection ? 0.85 : 0.58,
        isLongSection ? 'section' : 'breath',
        isLongSection
          ? 'Pause de transition entre deux idées'
          : 'Micro-respiration naturelle prolongée'
      );
    }

    // 3) Fallback if audio is continuous (zero silences detected): pick quietest valleys evenly
    if (suggestedPauses.length === 0 && durationSec >= 6) {
      const segments = Math.min(3, maxPauses);
      for (let sIdx = 1; sIdx <= segments; sIdx++) {
        const targetT = (durationSec * sIdx) / (segments + 1);
        const startI = Math.max(0, Math.floor((targetT - 1.1) / hopSec));
        const endI = Math.min(frames.length - 1, Math.floor((targetT + 1.1) / hopSec));
        let minI = startI;
        let minV = Infinity;
        for (let i = startI; i <= endI; i++) {
          if (frames[i].smoothRms < minV) {
            minV = frames[i].smoothRms;
            minI = i;
          }
        }
        addPauseCandidate(
          frames[minI].timeSec,
          0.6,
          'breath',
          'Pause insérée sur un creux d’énergie pour aérer la parole'
        );
      }
    }

    suggestedPauses.sort((a, b) => a.atSec - b.atSec);
  }

  // Build deterministic SFX cues mapped to highlights & pauses
  const suggestedSfx: SuggestedSfxCue[] = [];
  let lastSfxId: StudioSfxId | null = null;
  let cursorOpening = 0;
  let cursorClimax = 0;
  let cursorPeak = 0;
  let cursorTrans = 0;
  let cursorPause = 0;
  let cursorClosing = 0;

  const pushSfxCue = (
    atSec: number,
    pool: StudioSfxId[],
    cursorVal: number,
    kind: AudioHighlightKind | 'pause',
    baseVol: number,
    reason: string,
    anchor: 'before' | 'after' = 'after'
  ) => {
    const sfxId = pickUniqueSfx(pool, cursorVal, lastSfxId);
    const preset = getSfxPresetById(sfxId);
    if (!preset) return;
    // Prevent SFX pile-up closer than 1.2s
    const safeAt = round2(clamp(atSec, 0, Math.max(0, durationSec - 0.1)));
    if (suggestedSfx.some((c) => Math.abs(c.atSec - safeAt) < 1.15 && c.kind !== 'opening')) {
      return;
    }
    lastSfxId = sfxId;
    const vol = clampTrackVolumePct(Math.round(baseVol * palette.defaultSfxVolScale), 26);
    suggestedSfx.push({
      id: `sfx_auto_${suggestedSfx.length + 1}_${Math.round(safeAt * 10)}`,
      atSec: safeAt,
      anchor,
      sfxId,
      label: preset.label,
      category: preset.category,
      kind,
      reason,
      volumePct: vol,
      enabled: true,
    });
  };

  for (const hl of highlights) {
    if (hl.kind === 'opening') {
      pushSfxCue(
        Math.max(0, hl.atSec - 0.08),
        palette.opening,
        cursorOpening++,
        'opening',
        26,
        'Ouverture douce pour capter l’attention dès la première seconde',
        'after'
      );
    } else if (hl.kind === 'climax') {
      pushSfxCue(
        hl.atSec,
        palette.climax,
        cursorClimax++,
        'climax',
        Math.round(30 + hl.intensity * 10),
        'Souligne ce moment fort majeur détecté dans l’audio',
        'after'
      );
    } else if (hl.kind === 'peak' && densityCfg.includeSecondaryPeaks) {
      pushSfxCue(
        hl.atSec,
        palette.peak,
        cursorPeak++,
        'peak',
        Math.round(22 + hl.intensity * 8),
        'Ponctue un accent vocal marqué',
        'after'
      );
    } else if (hl.kind === 'transition') {
      pushSfxCue(
        Math.max(0, hl.atSec - 0.18),
        palette.transition,
        cursorTrans++,
        'transition',
        21,
        'Accompagne la reprise de phrase après un silence',
        'after'
      );
    } else if (hl.kind === 'closing') {
      pushSfxCue(
        hl.atSec,
        palette.closing,
        cursorClosing++,
        'closing',
        26,
        'Referme délicatement la vidéo',
        'after'
      );
    }
  }

  // Optional subtle cues placed inside pauses (e.g., inhale/breath/drop)
  if (densityCfg.includePauseCues) {
    suggestedPauses
      .filter((p) => p.kind === 'pre_climax' || density === 'rich')
      .slice(0, density === 'rich' ? 3 : 2)
      .forEach((p) => {
        pushSfxCue(
          p.atSec,
          palette.pause,
          cursorPause++,
          'pause',
          p.kind === 'pre_climax' ? 24 : 18,
          p.kind === 'pre_climax'
            ? 'Souligne la pause dramatique avant le moment fort'
            : 'Habillage léger au cœur de la respiration',
          'before'
        );
      });
  }

  suggestedSfx.sort((a, b) => a.atSec - b.atSec);

  const metrics: AudioAnalysisMetrics = {
    avgRms: round2(avgRms),
    peakRms: round2(peakRms),
    dynamicRangeDb: round2(dynamicRangeDb),
    speechRatio: round2(speechRatio),
    pauseRatio: round2(pauseRatio),
    silenceCount: silences.length,
    peakCount: chosenPeaks.length,
    brightnessRatio: round2(brightnessRatio),
    warmthRatio: round2(warmthRatio),
    estimatedCadencePerMin: round2(
      durationSec > 1 ? ((silences.length + chosenPeaks.length) / durationSec) * 60 : 0
    ),
  };

  const { profile, profileLabel } = classifyProfile(metrics);
  const { primary, alternatives } = chooseAmbients(metrics, profile, style);
  const climaxNum = chosenPeaks.filter((p) => climaxIdxSet.has(p.idx)).length;
  const elapsedMs = Math.max(1, Math.round(performance.now() - startedAt));

  const summary = `${highlights.length} repère${highlights.length > 1 ? 's' : ''} (${climaxNum} moment${climaxNum > 1 ? 's' : ''} fort${climaxNum > 1 ? 's' : ''}), ${suggestedPauses.length} pause${suggestedPauses.length > 1 ? 's' : ''} et ${suggestedSfx.length} effet${suggestedSfx.length > 1 ? 's' : ''} proposés avec « ${primary.label} ».`;

  return {
    analyzedAtMs: Date.now(),
    analysisTimeMs: elapsedMs,
    source,
    durationSec: round2(durationSec),
    style,
    density,
    profile,
    profileLabel,
    summary,
    metrics,
    energyCurve: downsampleCurve(smoothValues, 108),
    highlights,
    suggestedPauses,
    suggestedSfx,
    recommendedAmbient: primary,
    alternativeAmbients: alternatives,
  };
}

/**
 * Fast, deterministic, zero-AI DSP analyzer over decoded PCM channels.
 * Single O(N) pass using 30ms hop frames, 1-pole 3-band crossover, RMS, ZCR, and onset flux.
 */
export function analyzeAudioChannelsForStaging(
  channels: Float32Array[],
  sampleRate: number,
  options: AnalyzeAudioOptions = {}
): AudioAnalysisResult {
  const startedAt = performance.now();
  const safeRate = Math.max(8000, sampleRate || 44100);
  const ch0 = channels[0] ?? new Float32Array(0);
  const ch1 = channels.length > 1 ? channels[1] : null;
  const totalSamples = ch0.length;
  const durationSec = totalSamples / safeRate;

  const hopSize = Math.max(128, Math.round(safeRate * 0.03)); // ~30ms frames
  const frameCount = Math.floor(totalSamples / hopSize);

  // 1-pole crossover coefficients
  const lowAlpha = 1 - Math.exp((-2 * Math.PI * 280) / safeRate);
  const highAlpha = 1 - Math.exp((-2 * Math.PI * 2200) / safeRate);
  let lowState = 0;
  let midLowState = 0;
  let prevSample = 0;
  let prevRms = 0;

  const frames: FrameStats[] = [];

  for (let fi = 0; fi < frameCount; fi++) {
    const start = fi * hopSize;
    const end = Math.min(totalSamples, start + hopSize);
    const len = Math.max(1, end - start);

    let sumSq = 0;
    let sumLowSq = 0;
    let sumMidSq = 0;
    let sumHighSq = 0;
    let zeroCrossings = 0;

    for (let i = start; i < end; i++) {
      const s = ch1 ? (ch0[i] + ch1[i]) * 0.5 : ch0[i];
      lowState += lowAlpha * (s - lowState);
      midLowState += highAlpha * (s - midLowState);
      const low = lowState;
      const high = s - midLowState;
      const mid = midLowState - lowState;

      sumSq += s * s;
      sumLowSq += low * low;
      sumMidSq += mid * mid;
      sumHighSq += high * high;

      if ((s >= 0 && prevSample < 0) || (s < 0 && prevSample >= 0)) {
        zeroCrossings++;
      }
      prevSample = s;
    }

    const rms = Math.sqrt(sumSq / len);
    const flux = Math.max(0, rms - prevRms);
    prevRms = rms;

    frames.push({
      timeSec: (start + len * 0.5) / safeRate,
      rms,
      smoothRms: rms,
      lowRms: Math.sqrt(sumLowSq / len),
      midRms: Math.sqrt(sumMidSq / len),
      highRms: Math.sqrt(sumHighSq / len),
      zcr: zeroCrossings / len,
      flux,
    });
  }

  // Smooth RMS with 5-frame (~150ms) moving average
  for (let i = 0; i < frames.length; i++) {
    const a = Math.max(0, i - 2);
    const b = Math.min(frames.length - 1, i + 2);
    let sum = 0;
    for (let k = a; k <= b; k++) sum += frames[k].rms;
    frames[i].smoothRms = sum / (b - a + 1);
  }

  return buildHighlightsAndPausesFromFrames(
    frames,
    durationSec,
    'pcm',
    options,
    startedAt
  );
}

/**
 * Fallback analyzer when only normalized timeline waveform peaks are available
 * (e.g., before Quran or Quiz audio segments have been decoded).
 */
export function analyzePeaksForStaging(
  peaks: number[],
  durationSec: number,
  options: AnalyzeAudioOptions = {}
): AudioAnalysisResult {
  const startedAt = performance.now();
  const safePeaks = peaks.length > 0 ? peaks : [];
  const safeDur = Math.max(0, durationSec);
  const frames: FrameStats[] = [];

  let prev = 0;
  for (let i = 0; i < safePeaks.length; i++) {
    const v = clamp(safePeaks[i] ?? 0, 0, 1);
    const flux = Math.max(0, v - prev);
    prev = v;
    frames.push({
      timeSec: ((i + 0.5) / safePeaks.length) * safeDur,
      rms: v * 0.35,
      smoothRms: v * 0.35,
      lowRms: v * 0.14,
      midRms: v * 0.14,
      highRms: v * 0.07,
      zcr: 0.08,
      flux: flux * 0.35,
    });
  }

  for (let i = 0; i < frames.length; i++) {
    const a = Math.max(0, i - 1);
    const b = Math.min(frames.length - 1, i + 1);
    let sum = 0;
    for (let k = a; k <= b; k++) sum += frames[k].rms;
    frames[i].smoothRms = sum / (b - a + 1);
  }

  return buildHighlightsAndPausesFromFrames(
    frames,
    safeDur,
    'peaks',
    options,
    startedAt
  );
}

/**
 * Returns sorted, clamped, enabled pauses ready for non-destructive splicing and time mapping.
 */
export function normalizePauseMarkers(
  pauses: AudioPauseMarker[],
  originalDurationSec: number
): AudioPauseMarker[] {
  if (!Array.isArray(pauses) || originalDurationSec <= 0.4) return [];
  const sorted = pauses
    .filter((p) => p && p.enabled && Number.isFinite(p.atSec) && Number.isFinite(p.durationSec))
    .map((p) => ({
      ...p,
      atSec: round2(clamp(p.atSec, 0.15, Math.max(0.16, originalDurationSec - 0.15))),
      durationSec: round2(clamp(p.durationSec, 0.15, 3.0)),
    }))
    .sort((a, b) => a.atSec - b.atSec);

  const merged: AudioPauseMarker[] = [];
  for (const p of sorted) {
    const prev = merged[merged.length - 1];
    if (prev && Math.abs(p.atSec - prev.atSec) < 0.35) {
      prev.durationSec = Math.max(prev.durationSec, p.durationSec);
      continue;
    }
    merged.push(p);
  }
  return merged;
}

export function computePausedTotalDuration(
  originalDurationSec: number,
  pauses: AudioPauseMarker[]
): number {
  const active = normalizePauseMarkers(pauses, originalDurationSec);
  const added = active.reduce((acc, p) => acc + p.durationSec, 0);
  return originalDurationSec + added;
}

/**
 * Maps a timestamp on the original audio timeline onto the paused timeline.
 * Use anchor='before' for SFX placed inside the pause gap itself.
 */
export function mapOriginalTimeToPausedTime(
  originalSec: number,
  pauses: AudioPauseMarker[],
  originalDurationSec = Number.POSITIVE_INFINITY,
  anchor: 'before' | 'after' = 'after'
): number {
  const safeT = Math.max(0, originalSec);
  const active = Number.isFinite(originalDurationSec)
    ? normalizePauseMarkers(pauses, originalDurationSec)
    : [...pauses].filter((p) => p.enabled).sort((a, b) => a.atSec - b.atSec);

  let shift = 0;
  for (const p of active) {
    if (anchor === 'before') {
      if (p.atSec < safeT - 0.0001) {
        shift += p.durationSec;
      } else {
        break;
      }
    } else {
      if (p.atSec <= safeT + 0.0001) {
        shift += p.durationSec;
      } else {
        break;
      }
    }
  }
  return safeT + shift;
}

export function mapPausedTimeToOriginalTime(
  pausedSec: number,
  pauses: AudioPauseMarker[],
  originalDurationSec = Number.POSITIVE_INFINITY
): number {
  const safeT = Math.max(0, pausedSec);
  const active = Number.isFinite(originalDurationSec)
    ? normalizePauseMarkers(pauses, originalDurationSec)
    : [...pauses].filter((p) => p.enabled).sort((a, b) => a.atSec - b.atSec);

  let cursorPaused = 0;
  let cursorOrig = 0;
  for (const p of active) {
    const segLen = Math.max(0, p.atSec - cursorOrig);
    if (safeT <= cursorPaused + segLen) {
      return cursorOrig + (safeT - cursorPaused);
    }
    cursorPaused += segLen;
    cursorOrig += segLen;
    if (safeT <= cursorPaused + p.durationSec) {
      return cursorOrig;
    }
    cursorPaused += p.durationSec;
  }
  return cursorOrig + (safeT - cursorPaused);
}

/**
 * Splices clean click-free silence gaps into multi-channel PCM buffers.
 * Applies 12ms linear micro-fades entering and leaving every pause.
 */
export function insertPausesIntoChannels(
  channels: Float32Array[],
  sampleRate: number,
  pauses: AudioPauseMarker[]
): { channels: Float32Array[]; durationSec: number; addedSec: number } {
  const ch0 = channels[0];
  if (!ch0 || ch0.length === 0) {
    return { channels, durationSec: 0, addedSec: 0 };
  }
  const safeRate = Math.max(8000, sampleRate || 44100);
  const origDurationSec = ch0.length / safeRate;
  const active = normalizePauseMarkers(pauses, origDurationSec);
  if (active.length === 0) {
    return { channels, durationSec: origDurationSec, addedSec: 0 };
  }

  const pauseSpecs = active.map((p) => ({
    sampleIdx: clamp(Math.round(p.atSec * safeRate), 1, Math.max(1, ch0.length - 1)),
    gapSamples: Math.max(1, Math.round(p.durationSec * safeRate)),
  }));

  const totalAddedSamples = pauseSpecs.reduce((acc, s) => acc + s.gapSamples, 0);
  const outLength = ch0.length + totalAddedSamples;
  const fadeSamples = Math.max(16, Math.round(safeRate * 0.012)); // 12ms click-free fade

  const outChannels = channels.map((src) => {
    const dst = new Float32Array(outLength);
    let srcCursor = 0;
    let dstCursor = 0;

    for (const spec of pauseSpecs) {
      const segLen = Math.max(0, spec.sampleIdx - srcCursor);
      if (segLen > 0) {
        dst.set(src.subarray(srcCursor, spec.sampleIdx), dstCursor);
        // Apply fade-out on tail before silence
        const tailFade = Math.min(fadeSamples, segLen);
        for (let f = 0; f < tailFade; f++) {
          const factor = 1 - f / tailFade;
          dst[dstCursor + segLen - tailFade + f] *= factor;
        }
        // Apply fade-in on head after previous silence (except very start of audio)
        if (srcCursor > 0) {
          const headFade = Math.min(fadeSamples, segLen);
          for (let f = 0; f < headFade; f++) {
            dst[dstCursor + f] *= f / headFade;
          }
        }
      }
      srcCursor = spec.sampleIdx;
      dstCursor += segLen + spec.gapSamples; // zero-filled silence gap
    }

    const remLen = src.length - srcCursor;
    if (remLen > 0) {
      dst.set(src.subarray(srcCursor), dstCursor);
      const headFade = Math.min(fadeSamples, remLen);
      for (let f = 0; f < headFade; f++) {
        dst[dstCursor + f] *= f / headFade;
      }
    }

    return dst;
  });

  const addedSec = totalAddedSamples / safeRate;
  return {
    channels: outChannels,
    durationSec: outLength / safeRate,
    addedSec,
  };
}

export function computePeaksFromChannels(
  channels: Float32Array[],
  barCount = 96
): number[] {
  const ch0 = channels[0];
  if (!ch0 || ch0.length === 0) return Array(barCount).fill(0.08);
  const ch1 = channels.length > 1 ? channels[1] : null;
  const safeBars = Math.max(16, barCount);
  const blockSize = Math.max(1, Math.floor(ch0.length / safeBars));
  const peaks: number[] = [];
  let maxPeak = 0.0001;

  for (let i = 0; i < safeBars; i++) {
    const start = i * blockSize;
    const end = Math.min(ch0.length, start + blockSize);
    const step = Math.max(1, Math.floor((end - start) / 64));
    let localMax = 0;
    for (let j = start; j < end; j += step) {
      const val = ch1 ? Math.max(Math.abs(ch0[j]), Math.abs(ch1[j])) : Math.abs(ch0[j]);
      if (val > localMax) localMax = val;
    }
    if (localMax > maxPeak) maxPeak = localMax;
    peaks.push(localMax);
  }

  return peaks.map((p) => clamp(round2(p / maxPeak), 0.03, 1));
}

export interface BuildAutoStagingTracksOptions {
  applySfx?: boolean;
  applyAmbient?: boolean;
  ambientOverridePresetId?: AmbientSoundPresetId;
  ambientVolumePct?: number;
  pausesForMapping?: AudioPauseMarker[];
  totalDurationSec?: number;
}

/**
 * Generates deterministic auto-staged SFX and Ambient tracks ready for StudioExtraAudioTrack[].
 * Replaces previous auto tracks safely when merged by track ID.
 */
export function buildAutoStagingTracks(
  analysis: AudioAnalysisResult,
  options: BuildAutoStagingTracksOptions = {}
): StudioExtraAudioTrack[] {
  const applySfx = options.applySfx !== false;
  const applyAmbient = options.applyAmbient !== false;
  const pauses = options.pausesForMapping ?? [];
  const effectiveDurationSec = Math.max(
    1,
    options.totalDurationSec ??
      computePausedTotalDuration(analysis.durationSec, pauses)
  );

  const tracks: StudioExtraAudioTrack[] = [];

  if (applySfx) {
    const enabledCues = analysis.suggestedSfx.filter((c) => c.enabled);
    if (enabledCues.length > 0) {
      const clips = enabledCues.map((cue) => {
        const mappedAt =
          pauses.length > 0
            ? mapOriginalTimeToPausedTime(
                cue.atSec,
                pauses,
                analysis.durationSec,
                cue.anchor ?? 'after'
              )
            : cue.atSec;
        const clip = createClipFromSfx(
          cue.sfxId,
          clamp(mappedAt, 0, Math.max(0, effectiveDurationSec - 0.1)),
          cue.volumePct,
          effectiveDurationSec
        );
        return {
          ...clip,
          id: `auto_clip_${cue.id}`,
          label: cue.label,
        };
      });

      tracks.push({
        id: AUTO_SFX_TRACK_ID,
        label: 'SFX Auto',
        presetId: analysis.recommendedAmbient.presetId,
        volumePct: 100,
        muted: false,
        clips,
      });
    }
  }

  if (applyAmbient) {
    const presetId =
      options.ambientOverridePresetId ?? analysis.recommendedAmbient.presetId;
    const preset = getAmbientPresetById(presetId);
    const vol = clampTrackVolumePct(
      options.ambientVolumePct ?? analysis.recommendedAmbient.volumePct,
      16
    );
    const ambClip = createClipFromAmbientPreset(
      presetId,
      0,
      effectiveDurationSec,
      vol
    );
    tracks.push({
      id: AUTO_AMB_TRACK_ID,
      label: `Ambiance · ${preset?.label ?? 'Fond'}`,
      presetId,
      volumePct: 100,
      muted: false,
      clips: [
        {
          ...ambClip,
          id: `auto_amb_clip_${presetId}`,
        },
      ],
    });
  }

  return tracks;
}
