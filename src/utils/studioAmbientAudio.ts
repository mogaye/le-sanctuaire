import {
  StudioSfxId,
  createSfxAudioBuffer,
  generateSfxWaveformPeaks,
  getSfxPresetById,
} from './studioSoundEffects';
import {
  VoiceEffectPresetId,
  VoiceEffectSegment,
  applyVoiceEffectTimelineToChannels,
  applyVoiceEffectToChannels,
  isVoiceEffectNeutral,
  normalizeVoiceEffectPresetId,
  normalizeVoiceEffectSegments,
  serializeVoiceEffectSegments,
} from './studioVoiceEffects';

export type AmbientSoundCategory =
  | 'rain_water'
  | 'wind_nature'
  | 'hearth_rooms'
  | 'pads_warm'
  | 'pads_bright'
  | 'maqam_drones'
  | 'bowls_sacred'
  | 'pulse_focus';

export type AmbientMood =
  | 'calm'
  | 'spiritual'
  | 'warm'
  | 'deep'
  | 'luminous'
  | 'focused'
  | 'nature'
  | 'dramatic';

export const AMBIENT_SOUND_CATEGORIES: Array<{
  id: 'all' | AmbientSoundCategory;
  label: string;
}> = [
  { id: 'all', label: 'Tous (61)' },
  { id: 'rain_water', label: 'Pluie & Eau' },
  { id: 'wind_nature', label: 'Vents & Nature' },
  { id: 'hearth_rooms', label: 'Feu & Espaces' },
  { id: 'pads_warm', label: 'Nappes Graves' },
  { id: 'pads_bright', label: 'Nappes Lumineuses' },
  { id: 'maqam_drones', label: 'Tons Orientaux' },
  { id: 'bowls_sacred', label: 'Bols & Résonances' },
  { id: 'pulse_focus', label: 'Pulsations & Focus' },
];

export type AmbientSoundPresetId =
  // Original 5 (backward-compatible)
  | 'rain_soft'
  | 'night_wind'
  | 'stream_water'
  | 'desert_dusk'
  | 'calm_room'
  // Rain & Water (9 more -> 10 total)
  | 'rain_heavy'
  | 'rain_window'
  | 'rain_forest'
  | 'waterfall_distant'
  | 'ocean_waves'
  | 'sea_harbor'
  | 'cave_water'
  | 'thunder_rain_far'
  | 'rain_rooftop_warm'
  // Wind & Nature (8 more -> 10 total)
  | 'mountain_breeze'
  | 'forest_day'
  | 'forest_night_crickets'
  | 'savanna_dusk'
  | 'autumn_leaves'
  | 'bamboo_wind'
  | 'oasis_calm'
  | 'dawn_meadow'
  // Hearth & Rooms (7 more -> 8 total)
  | 'fireplace_cozy'
  | 'campfire_night'
  | 'library_quiet'
  | 'courtyard_mosque'
  | 'vinyl_warmth'
  | 'old_clock_room'
  | 'sanctuary_hall'
  // Warm Deep Pads (8)
  | 'pad_warm_c'
  | 'pad_deep_d'
  | 'pad_velvet_f'
  | 'pad_amber_g'
  | 'pad_indigo_a'
  | 'pad_rose_eb'
  | 'pad_sub_bass_calm'
  | 'pad_horizon_bb'
  // Bright Airy Pads (6)
  | 'pad_dawn_light'
  | 'pad_crystal_air'
  | 'pad_gold_shimmer'
  | 'pad_celestial_e'
  | 'pad_silver_mist'
  | 'pad_morning_bloom'
  // Oriental / Modal Drones (6)
  | 'drone_hijaz'
  | 'drone_nahawand'
  | 'drone_bayati'
  | 'drone_rast'
  | 'drone_saba'
  | 'drone_kurd'
  // Sacred Bowls & Resonances (6)
  | 'bowl_deep_om'
  | 'bowl_tibetan_calm'
  | 'bowl_crystal_pair'
  | 'harmonics_sacred_fifth'
  | 'choir_hum_soft'
  | 'organ_breath_soft'
  // Pulse & Focus (6)
  | 'heartbeat_calm'
  | 'pulse_night_slow'
  | 'binaural_focus_warm'
  | 'cosmic_deep_space'
  | 'pendulum_meditation'
  | 'breathing_guide_waves';

export interface AmbientSoundPreset {
  id: AmbientSoundPresetId;
  label: string;
  description: string;
  category: AmbientSoundCategory;
  tone: string;
  mood: AmbientMood;
  energyLevel: 1 | 2 | 3 | 4 | 5;
}

export const AMBIENT_SOUND_PRESETS: AmbientSoundPreset[] = [
  // ==================== 1. Pluie & Eau (10) ====================
  { id: 'rain_soft', label: 'Pluie douce', description: 'Pluie apaisante régulière en arrière-plan', category: 'rain_water', tone: 'Doux · Neutre', mood: 'calm', energyLevel: 2 },
  { id: 'rain_heavy', label: 'Pluie soutenue', description: 'Averse dense et enveloppante qui isole la voix', category: 'rain_water', tone: 'Dense · Grave', mood: 'deep', energyLevel: 4 },
  { id: 'rain_window', label: 'Pluie sur vitre', description: 'Fine pluie claire mêlée de légers impacts', category: 'rain_water', tone: 'Clair · Intime', mood: 'warm', energyLevel: 2 },
  { id: 'rain_forest', label: 'Pluie en forêt', description: 'Pluie filtrée par les feuillages épais', category: 'rain_water', tone: 'Organique · Doux', mood: 'nature', energyLevel: 2 },
  { id: 'rain_rooftop_warm', label: 'Pluie sur toit chaud', description: 'Averse feutrée grave très réconfortante', category: 'rain_water', tone: 'Feutré · Bas', mood: 'warm', energyLevel: 3 },
  { id: 'stream_water', label: 'Ruisseau paisible', description: 'Écoulement d’eau calme et naturel', category: 'rain_water', tone: 'Frais · Fluide', mood: 'nature', energyLevel: 2 },
  { id: 'waterfall_distant', label: 'Cascade lointaine', description: 'Large souffle d’eau ample à l’horizon', category: 'rain_water', tone: 'Ample · Continu', mood: 'deep', energyLevel: 3 },
  { id: 'ocean_waves', label: 'Vagues de l’océan', description: 'Va-et-vient lent et apaisant du rivage', category: 'rain_water', tone: 'Lent · Profond', mood: 'calm', energyLevel: 3 },
  { id: 'sea_harbor', label: 'Clapotis du soir', description: 'Eau douce qui berce en mouvements réguliers', category: 'rain_water', tone: 'Doux · Ondulant', mood: 'calm', energyLevel: 2 },
  { id: 'cave_water', label: 'Grotte & eau calme', description: 'Résonance minérale humide avec gouttes éparses', category: 'rain_water', tone: 'Minéral · Réverb', mood: 'spiritual', energyLevel: 1 },
  { id: 'thunder_rain_far', label: 'Pluie & orage lointain', description: 'Pluie douce ponctuée de roulements graves lointains', category: 'rain_water', tone: 'Sombre · Ample', mood: 'dramatic', energyLevel: 4 },

  // ==================== 2. Vents & Nature (9) ====================
  { id: 'night_wind', label: 'Brise nocturne', description: 'Souffle léger du soir très discret', category: 'wind_nature', tone: 'Nocturne · Grave', mood: 'calm', energyLevel: 1 },
  { id: 'desert_dusk', label: 'Vent du désert', description: 'Ambiance profonde et sereine', category: 'wind_nature', tone: 'Chaud · Profond', mood: 'deep', energyLevel: 2 },
  { id: 'mountain_breeze', label: 'Vent des montagnes', description: 'Air pur et frais d’altitude en longues vagues', category: 'wind_nature', tone: 'Aérien · Clair', mood: 'nature', energyLevel: 2 },
  { id: 'forest_day', label: 'Forêt apaisée', description: 'Brise douce dans les arbres et micro-chants', category: 'wind_nature', tone: 'Frais · Vivant', mood: 'nature', energyLevel: 2 },
  { id: 'forest_night_crickets', label: 'Nuit d’été & criquets', description: 'Souffle nocturne doux et criquets réguliers', category: 'wind_nature', tone: 'Nocturne · Doux', mood: 'calm', energyLevel: 2 },
  { id: 'savanna_dusk', label: 'Crépuscule ouvert', description: 'Chaleur sèche du soir avec brise basse', category: 'wind_nature', tone: 'Terre · Tiède', mood: 'warm', energyLevel: 2 },
  { id: 'autumn_leaves', label: 'Brise d’automne', description: 'Léger froissement continu de feuilles sèches', category: 'wind_nature', tone: 'Sec · Léger', mood: 'nature', energyLevel: 2 },
  { id: 'bamboo_wind', label: 'Jardin de bambou', description: 'Air doux filtré par des résonances boisées', category: 'wind_nature', tone: 'Boisé · Zen', mood: 'spiritual', energyLevel: 1 },
  { id: 'oasis_calm', label: 'Oasis silencieuse', description: 'Mélange très doux d’eau claire et de vent chaud', category: 'wind_nature', tone: 'Équilibré · Pur', mood: 'calm', energyLevel: 1 },
  { id: 'dawn_meadow', label: 'Prairie à l’aube', description: 'Souffle lumineux du petit matin très léger', category: 'wind_nature', tone: 'Lumineux · Doux', mood: 'luminous', energyLevel: 1 },

  // ==================== 3. Feu & Espaces (8) ====================
  { id: 'calm_room', label: 'Souffle serein', description: 'Chaleur acoustique très douce', category: 'hearth_rooms', tone: 'Intime · Neutre', mood: 'calm', energyLevel: 1 },
  { id: 'fireplace_cozy', label: 'Cheminée chaleureuse', description: 'Ronronnement chaud avec légers crépitements', category: 'hearth_rooms', tone: 'Chaud · Boisé', mood: 'warm', energyLevel: 2 },
  { id: 'campfire_night', label: 'Feu de camp nocturne', description: 'Braise douce mêlée à l’air de la nuit', category: 'hearth_rooms', tone: 'Nocturne · Chaud', mood: 'warm', energyLevel: 2 },
  { id: 'library_quiet', label: 'Bibliothèque feutrée', description: 'Silence studieux légèrement habité et très doux', category: 'hearth_rooms', tone: 'Discret · Focus', mood: 'focused', energyLevel: 1 },
  { id: 'courtyard_mosque', label: 'Cour de mosquée', description: 'Espace ouvert apaisé à résonance architecturale', category: 'hearth_rooms', tone: 'Sacré · Ample', mood: 'spiritual', energyLevel: 1 },
  { id: 'vinyl_warmth', label: 'Chaleur vinyle analogique', description: 'Doux souffle rétro feutré avec micro-craquements', category: 'hearth_rooms', tone: 'Rétro · Velouté', mood: 'warm', energyLevel: 1 },
  { id: 'old_clock_room', label: 'Salon d’horloge calme', description: 'Ambiance feutrée avec tic-tac lointain régulier', category: 'hearth_rooms', tone: 'Cadencé · Doux', mood: 'focused', energyLevel: 2 },
  { id: 'sanctuary_hall', label: 'Grande salle sereine', description: 'Bourdon acoustique très bas plein d’espace', category: 'hearth_rooms', tone: 'Vaste · Grave', mood: 'spiritual', energyLevel: 1 },

  // ==================== 4. Nappes Graves & Chaudes (8) ====================
  { id: 'pad_warm_c', label: 'Nappe chaude en Do', description: 'Accord feutré continu rond et réconfortant', category: 'pads_warm', tone: 'Do · Chaleureux', mood: 'warm', energyLevel: 2 },
  { id: 'pad_deep_d', label: 'Nappe profonde en Ré', description: 'Soutien grave majestueux pour rappels forts', category: 'pads_warm', tone: 'Ré · Profond', mood: 'deep', energyLevel: 2 },
  { id: 'pad_velvet_f', label: 'Nappe velours en Fa', description: 'Texture douce et contemplative très enveloppante', category: 'pads_warm', tone: 'Fa · Velouté', mood: 'calm', energyLevel: 2 },
  { id: 'pad_amber_g', label: 'Nappe ambre en Sol', description: 'Chaleur ouverte en quinte dorée', category: 'pads_warm', tone: 'Sol · Ambré', mood: 'warm', energyLevel: 2 },
  { id: 'pad_indigo_a', label: 'Nappe indigo en La', description: 'Couleur nocturne apaisante mineure', category: 'pads_warm', tone: 'La mineur · Doux', mood: 'deep', energyLevel: 2 },
  { id: 'pad_rose_eb', label: 'Nappe soie en Mi bémol', description: 'Accord large et noble très émouvant', category: 'pads_warm', tone: 'Mib · Noble', mood: 'spiritual', energyLevel: 2 },
  { id: 'pad_sub_bass_calm', label: 'Assise sub-basse sereine', description: 'Vibration ultra grave sans aigu qui ne gêne jamais la voix', category: 'pads_warm', tone: 'Infra · Calme', mood: 'deep', energyLevel: 2 },
  { id: 'pad_horizon_bb', label: 'Nappe horizon en Si bémol', description: 'Souffle grave lent évoquant les grands espaces', category: 'pads_warm', tone: 'Sib · Ample', mood: 'dramatic', energyLevel: 3 },

  // ==================== 5. Nappes Lumineuses (6) ====================
  { id: 'pad_dawn_light', label: 'Lumière d’aube', description: 'Nappe claire ascendante très respirante', category: 'pads_bright', tone: 'Clair · Aérien', mood: 'luminous', energyLevel: 2 },
  { id: 'pad_crystal_air', label: 'Voile cristal aérien', description: 'Harmoniques pures et scintillantes très discrètes', category: 'pads_bright', tone: 'Cristal · Fin', mood: 'luminous', energyLevel: 1 },
  { id: 'pad_gold_shimmer', label: 'Reflet doré', description: 'Halo lumineux stable pour versets d’espoir', category: 'pads_bright', tone: 'Doré · Doux', mood: 'spiritual', energyLevel: 2 },
  { id: 'pad_celestial_e', label: 'Nappe céleste en Mi', description: 'Accord aigu ouvert qui élève l’écoute', category: 'pads_bright', tone: 'Mi · Céleste', mood: 'luminous', energyLevel: 2 },
  { id: 'pad_silver_mist', label: 'Brume d’argent', description: 'Texture légère et pure en lent mouvement', category: 'pads_bright', tone: 'Frais · Léger', mood: 'calm', energyLevel: 1 },
  { id: 'pad_morning_bloom', label: 'Éclosion matinale', description: 'Doux rayonnement harmonique plein de sérénité', category: 'pads_bright', tone: 'Solaire · Calme', mood: 'luminous', energyLevel: 2 },

  // ==================== 6. Tons Orientaux & Modaux (6) ====================
  { id: 'drone_hijaz', label: 'Bourdon tonal Hijaz', description: 'Résonance contemplative d’inspiration Hijaz', category: 'maqam_drones', tone: 'Oriental · Hijaz', mood: 'spiritual', energyLevel: 2 },
  { id: 'drone_nahawand', label: 'Bourdon tonal Nahawand', description: 'Douceur mélancolique et noble de couleur Nahawand', category: 'maqam_drones', tone: 'Oriental · Nahawand', mood: 'spiritual', energyLevel: 2 },
  { id: 'drone_bayati', label: 'Bourdon tonal Bayati', description: 'Chaleur recueillie inspirée du mode Bayati', category: 'maqam_drones', tone: 'Oriental · Bayati', mood: 'spiritual', energyLevel: 2 },
  { id: 'drone_rast', label: 'Bourdon tonal Rast', description: 'Équilibre solennel et apaisant inspiré du mode Rast', category: 'maqam_drones', tone: 'Oriental · Rast', mood: 'spiritual', energyLevel: 2 },
  { id: 'drone_saba', label: 'Bourdon tonal Saba', description: 'Teinte introspective profonde inspirée du mode Saba', category: 'maqam_drones', tone: 'Oriental · Saba', mood: 'deep', energyLevel: 2 },
  { id: 'drone_kurd', label: 'Bourdon tonal Kurd', description: 'Fluidité nocturne chaleureuse inspirée du mode Kurd', category: 'maqam_drones', tone: 'Oriental · Kurd', mood: 'calm', energyLevel: 2 },

  // ==================== 7. Bols & Résonances Sacrées (6) ====================
  { id: 'bowl_deep_om', label: 'Bol profond résonant', description: 'Onde grave continue stable et méditative', category: 'bowls_sacred', tone: '136 Hz · Grave', mood: 'spiritual', energyLevel: 1 },
  { id: 'bowl_tibetan_calm', label: 'Bols tibétains doux', description: 'Battements lents de deux bols harmoniques', category: 'bowls_sacred', tone: 'Cuivre · Doux', mood: 'spiritual', energyLevel: 1 },
  { id: 'bowl_crystal_pair', label: 'Bols de cristal en duo', description: 'Quinte cristalline lumineuse ultra pure', category: 'bowls_sacred', tone: 'Cristal · Pur', mood: 'luminous', energyLevel: 1 },
  { id: 'harmonics_sacred_fifth', label: 'Quinte sacrée ouverte', description: 'Accord pur à deux voix sans tension', category: 'bowls_sacred', tone: 'Quinte · Sol', mood: 'spiritual', energyLevel: 2 },
  { id: 'choir_hum_soft', label: 'Murmure choral feutré', description: 'Souffle vocal synthétique lointain très apaisant', category: 'bowls_sacred', tone: 'Choral · Chaud', mood: 'spiritual', energyLevel: 2 },
  { id: 'organ_breath_soft', label: 'Souffle d’orgue discret', description: 'Tuyaux graves très doux façon sanctuaire', category: 'bowls_sacred', tone: 'Sanctuaire · Rond', mood: 'deep', energyLevel: 2 },

  // ==================== 8. Pulsations & Focus (6) ====================
  { id: 'heartbeat_calm', label: 'Battement calme régulier', description: 'Pulsation lente et rassurante pour récit intense', category: 'pulse_focus', tone: '55 BPM · Organique', mood: 'dramatic', energyLevel: 3 },
  { id: 'pulse_night_slow', label: 'Pulsation nocturne lente', description: 'Onde basse respirante pour tension maîtrisée', category: 'pulse_focus', tone: 'Lent · Grave', mood: 'dramatic', energyLevel: 3 },
  { id: 'binaural_focus_warm', label: 'Focus profond chaleureux', description: 'Léger battement stéréo apaisant pour concentration', category: 'pulse_focus', tone: 'Focus · Doux', mood: 'focused', energyLevel: 2 },
  { id: 'cosmic_deep_space', label: 'Espace profond étoilé', description: 'Vaste nappe cosmique lente et silencieuse', category: 'pulse_focus', tone: 'Spatial · Grave', mood: 'deep', energyLevel: 1 },
  { id: 'pendulum_meditation', label: 'Balancier méditatif', description: 'Doux mouvement gauche-droite de respiration', category: 'pulse_focus', tone: 'Stéréo · Zen', mood: 'focused', energyLevel: 1 },
  { id: 'breathing_guide_waves', label: 'Vagues de respiration', description: 'Flux régulier inspirant la sérénité', category: 'pulse_focus', tone: 'Vagues · Calme', mood: 'calm', energyLevel: 1 },
];

const AMBIENT_MAP = new Map<string, AmbientSoundPreset>(
  AMBIENT_SOUND_PRESETS.map((p) => [p.id, p])
);

export function getAmbientPresetById(id: string): AmbientSoundPreset | undefined {
  return AMBIENT_MAP.get(id);
}

export type StudioAudioClipKind = 'ambient' | 'sfx' | 'custom';

export interface StudioAudioClip {
  id: string;
  label: string;
  kind: StudioAudioClipKind;
  presetId?: AmbientSoundPresetId;
  sfxId?: StudioSfxId;
  startSec: number;
  durationSec: number;
  sourceDurationSec: number;
  trimStartSec: number;
  volumePct: number;
  muted: boolean;
  loop: boolean;
  channels?: Float32Array[];
  sampleRate?: number;
  peaks?: number[];
  voiceEffectId?: VoiceEffectPresetId;
  voicePitchSemitones?: number | null;
  voiceEffectSegments?: VoiceEffectSegment[];
  voiceAudioId?: string;
}

export interface StudioExtraAudioTrack {
  id: string;
  label: string;
  presetId: AmbientSoundPresetId | 'custom';
  volumePct: number;
  muted: boolean;
  clips: StudioAudioClip[];
  customAudioName?: string;
  customChannels?: Float32Array[];
  customSampleRate?: number;
  customPeaks?: number[];
}

export interface SerializedExtraAudioClip {
  id: string;
  label: string;
  kind: StudioAudioClipKind;
  presetId?: AmbientSoundPresetId;
  sfxId?: StudioSfxId;
  startSec: number;
  durationSec: number;
  sourceDurationSec: number;
  trimStartSec: number;
  volumePct: number;
  muted: boolean;
  loop: boolean;
  channels?: Float32Array[];
  sampleRate?: number;
  voiceEffectId?: VoiceEffectPresetId;
  voicePitchSemitones?: number | null;
  voiceEffectSegments?: VoiceEffectSegment[];
}

export interface SerializedExtraAudioTrack {
  id: string;
  label: string;
  presetId: AmbientSoundPresetId | 'custom';
  volumePct: number;
  muted: boolean;
  clips?: SerializedExtraAudioClip[];
  channels?: Float32Array[];
  sampleRate?: number;
}

export function clampTrackVolumePct(val: number, fallback = 22): number {
  if (!Number.isFinite(val)) return fallback;
  return Math.max(0, Math.min(100, Math.round(val)));
}

export function getAmbientPresetLabel(id: AmbientSoundPresetId | 'custom'): string {
  if (id === 'custom') return 'Audio importé';
  return getAmbientPresetById(id)?.label || 'Ambiance';
}

export function createAudioClipId(prefix = 'clip'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function normalizeClipTiming<
  T extends { startSec: number; durationSec: number; trimStartSec?: number; sourceDurationSec?: number }
>(clip: T, maxTimelineSec?: number): T {
  const minDur = 0.15;
  const rawStart = Number.isFinite(clip.startSec) ? Math.max(0, clip.startSec) : 0;
  const rawDur = Number.isFinite(clip.durationSec) ? Math.max(minDur, clip.durationSec) : minDur;
  const rawTrim = Number.isFinite(clip.trimStartSec) ? Math.max(0, clip.trimStartSec || 0) : 0;

  if (typeof maxTimelineSec === 'number' && Number.isFinite(maxTimelineSec) && maxTimelineSec > minDur) {
    const clampedStart = Math.min(Math.max(0, maxTimelineSec - minDur), rawStart);
    const maxAvail = Math.max(minDur, maxTimelineSec - clampedStart);
    const clampedDur = Math.min(maxAvail, rawDur);
    return {
      ...clip,
      startSec: Number(clampedStart.toFixed(3)),
      durationSec: Number(clampedDur.toFixed(3)),
      trimStartSec: Number(rawTrim.toFixed(3)),
    };
  }

  return {
    ...clip,
    startSec: Number(rawStart.toFixed(3)),
    durationSec: Number(rawDur.toFixed(3)),
    trimStartSec: Number(rawTrim.toFixed(3)),
  };
}

export function createClipFromAmbientPreset(
  presetId: AmbientSoundPresetId,
  startSec = 0,
  durationSec = 12,
  volumePct = 75
): StudioAudioClip {
  return normalizeClipTiming({
    id: createAudioClipId('amb'),
    label: getAmbientPresetLabel(presetId),
    kind: 'ambient',
    presetId,
    startSec,
    durationSec: Math.max(0.5, durationSec),
    sourceDurationSec: 6,
    trimStartSec: 0,
    volumePct: clampTrackVolumePct(volumePct, 75),
    muted: false,
    loop: true,
    peaks: generateAmbientTrackWaveformPeaks(presetId, 48),
  });
}

export function createClipFromSfx(
  sfxId: StudioSfxId,
  startSec = 0,
  volumePct = 85,
  maxTimelineSec?: number
): StudioAudioClip {
  const preset = getSfxPresetById(sfxId);
  const srcDur = preset?.durationSec || 0.8;
  return normalizeClipTiming(
    {
      id: createAudioClipId('sfx'),
      label: preset?.label || 'Effet sonore',
      kind: 'sfx',
      sfxId,
      startSec,
      durationSec: srcDur,
      sourceDurationSec: srcDur,
      trimStartSec: 0,
      volumePct: clampTrackVolumePct(volumePct, 85),
      muted: false,
      loop: false,
      peaks: generateSfxWaveformPeaks(sfxId, 32),
    },
    maxTimelineSec
  );
}

export function createClipFromCustomAudio(
  name: string,
  channels: Float32Array[],
  sampleRate: number,
  peaks: number[],
  startSec = 0,
  maxTimelineSec?: number,
  volumePct = 90,
  voiceAudioId?: string
): StudioAudioClip {
  const safeRate = Math.max(8000, sampleRate || 44100);
  const srcDur = Number(Math.max(0.2, (channels[0]?.length || safeRate) / safeRate).toFixed(3));
  const defaultDur =
    typeof maxTimelineSec === 'number' && maxTimelineSec > 0.2
      ? Math.min(srcDur, Math.max(0.2, maxTimelineSec - Math.max(0, startSec)))
      : srcDur;
  return normalizeClipTiming(
    {
      id: createAudioClipId('custom'),
      label: name.trim() || 'Audio importé',
      kind: 'custom',
      startSec,
      durationSec: defaultDur,
      sourceDurationSec: srcDur,
      trimStartSec: 0,
      volumePct: clampTrackVolumePct(volumePct, 90),
      muted: false,
      loop: false,
      channels,
      sampleRate: safeRate,
      peaks,
      ...(voiceAudioId ? { voiceAudioId } : {}),
    },
    maxTimelineSec
  );
}

export function serializeExtraAudioTrack(
  track: StudioExtraAudioTrack
): SerializedExtraAudioTrack {
  return {
    id: track.id,
    label: track.label,
    presetId: track.presetId,
    volumePct: track.volumePct,
    muted: track.muted,
    clips: (track.clips || []).map((c) => ({
      id: c.id,
      label: c.label,
      kind: c.kind,
      presetId: c.presetId,
      sfxId: c.sfxId,
      startSec: c.startSec,
      durationSec: c.durationSec,
      sourceDurationSec: c.sourceDurationSec,
      trimStartSec: c.trimStartSec,
      volumePct: c.volumePct,
      muted: c.muted,
      loop: c.loop,
      channels: c.channels,
      sampleRate: c.sampleRate,
      voiceEffectId: c.voiceEffectId,
      voicePitchSemitones: c.voicePitchSemitones,
      voiceEffectSegments:
        Array.isArray(c.voiceEffectSegments) && c.voiceEffectSegments.length > 0
          ? normalizeVoiceEffectSegments(c.voiceEffectSegments)
          : undefined,
    })),
    channels: track.customChannels,
    sampleRate: track.customSampleRate,
  };
}

export function computeExtraAudioSignature(tracks: StudioExtraAudioTrack[]): string {
  if (!Array.isArray(tracks) || tracks.length === 0) return 'noextra';
  return tracks
    .map((t) => {
      const clips = Array.isArray(t.clips) ? t.clips : [];
      const clipSig = clips
        .map(
          (c) =>
            `${c.id}:${c.kind}:${c.presetId || c.sfxId || c.label}:${c.startSec.toFixed(2)}-${c.durationSec.toFixed(2)}@${c.trimStartSec.toFixed(2)}:v${c.volumePct}:m${c.muted ? 1 : 0}:l${c.loop ? 1 : 0}:fx${c.voiceEffectId || 'original'}:${c.voicePitchSemitones ?? ''}:seg[${serializeVoiceEffectSegments(c.voiceEffectSegments)}]`
        )
        .join(',');
      return `${t.id}:${t.presetId}:v${t.volumePct}:m${t.muted ? 1 : 0}[${clipSig}]`;
    })
    .join('|');
}

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function hashAmbientId(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  }
  return (h >>> 0) || 104729;
}

// Helper for perfectly loopable harmonic frequencies (snapped to integer cycles over durationSec)
function snapCycles(freqHz: number, durationSec: number): number {
  return Math.max(1, Math.round(freqHz * durationSec)) / durationSec;
}

// Harmonic drone/pad chord helper (seamless loopable)
function padHarmonicMix(
  t: number,
  durationSec: number,
  freqs: number[],
  amps: number[],
  detuneHz: number,
  lfoCycles: number,
  lfoDepth: number
): [number, number] {
  let L = 0;
  let R = 0;
  for (let k = 0; k < freqs.length; k++) {
    const base = snapCycles(freqs[k], durationSec);
    const det = detuneHz > 0 ? Math.max(1, Math.round(detuneHz * durationSec)) / durationSec : 0;
    const fL = base;
    const fR = base + det * (k % 2 === 0 ? 1 : -1);
    const amp = amps[k] ?? 0.2;
    const mod = 1 - lfoDepth + lfoDepth * (0.5 + 0.5 * Math.sin(2 * Math.PI * (t / durationSec) * lfoCycles + k * 0.9));
    L += amp * Math.sin(2 * Math.PI * fL * t) * mod;
    R += amp * Math.sin(2 * Math.PI * fR * t + k * 0.4) * mod;
  }
  return [L, R];
}

/**
 * Generates deterministic, loopable stereo ambient samples for all 60 diverse soundscapes.
 * Seamless equal-power crossfade at the boundary ensures zero clicks when looping.
 */
export function generateAmbientLoopSamples(
  presetId: AmbientSoundPresetId,
  sampleRate = 44100,
  durationSec = 6
): { ch0: Float32Array; ch1: Float32Array } {
  const safeRate = Math.max(8000, Math.min(96000, Math.round(sampleRate)));
  const safeDur = Math.max(2, durationSec);
  const totalFrames = Math.max(safeRate, Math.round(safeRate * safeDur));
  const crossfadeFrames = Math.min(Math.floor(totalFrames * 0.15), Math.round(safeRate * 0.45));
  const rawLen = totalFrames + crossfadeFrames;

  const rawL = new Float32Array(rawLen);
  const rawR = new Float32Array(rawLen);

  const legacySeeds: Partial<Record<AmbientSoundPresetId, number>> = {
    rain_soft: 104729,
    night_wind: 224737,
    stream_water: 350377,
    desert_dusk: 479909,
    calm_room: 611953,
  };
  const rand = createSeededRng(legacySeeds[presetId] ?? hashAmbientId(presetId));

  let lpL = 0;
  let lpR = 0;
  let bpL = 0;
  let bpR = 0;
  let hpL = 0;
  let hpR = 0;
  let prevL = 0;
  let prevR = 0;
  let brownL = 0;
  let brownR = 0;

  // Precompute modal pad configs for clean diverse tones
  const padConfigs: Partial<
    Record<AmbientSoundPresetId, { freqs: number[]; amps: number[]; detune: number; lfo: number; depth: number; gain: number; noiseMix?: number }>
  > = {
    pad_warm_c: { freqs: [130.81, 196.0, 261.63, 329.63], amps: [0.32, 0.24, 0.18, 0.1], detune: 0.35, lfo: 1, depth: 0.28, gain: 0.5 },
    pad_deep_d: { freqs: [73.42, 146.83, 220.0, 293.66], amps: [0.35, 0.28, 0.18, 0.1], detune: 0.3, lfo: 1, depth: 0.32, gain: 0.5 },
    pad_velvet_f: { freqs: [87.31, 174.61, 220.0, 261.63], amps: [0.32, 0.24, 0.18, 0.14], detune: 0.35, lfo: 1, depth: 0.25, gain: 0.48 },
    pad_amber_g: { freqs: [98.0, 146.83, 196.0, 293.66], amps: [0.34, 0.24, 0.2, 0.1], detune: 0.3, lfo: 2, depth: 0.22, gain: 0.48 },
    pad_indigo_a: { freqs: [110.0, 130.81, 164.81, 220.0], amps: [0.32, 0.22, 0.2, 0.12], detune: 0.38, lfo: 1, depth: 0.3, gain: 0.48 },
    pad_rose_eb: { freqs: [77.78, 155.56, 196.0, 233.08], amps: [0.34, 0.25, 0.18, 0.14], detune: 0.32, lfo: 1, depth: 0.28, gain: 0.48 },
    pad_sub_bass_calm: { freqs: [55.0, 82.41, 110.0], amps: [0.46, 0.24, 0.14], detune: 0.22, lfo: 1, depth: 0.25, gain: 0.52 },
    pad_horizon_bb: { freqs: [58.27, 116.54, 174.61, 233.08], amps: [0.34, 0.26, 0.2, 0.1], detune: 0.35, lfo: 1, depth: 0.35, gain: 0.5 },

    pad_dawn_light: { freqs: [261.63, 392.0, 523.25, 659.25], amps: [0.24, 0.2, 0.16, 0.1], detune: 0.45, lfo: 2, depth: 0.28, gain: 0.42, noiseMix: 0.08 },
    pad_crystal_air: { freqs: [523.25, 783.99, 1046.5, 1318.5], amps: [0.2, 0.16, 0.12, 0.08], detune: 0.6, lfo: 2, depth: 0.32, gain: 0.38, noiseMix: 0.06 },
    pad_gold_shimmer: { freqs: [293.66, 440.0, 587.33, 880.0], amps: [0.24, 0.2, 0.14, 0.09], detune: 0.5, lfo: 2, depth: 0.25, gain: 0.42, noiseMix: 0.06 },
    pad_celestial_e: { freqs: [329.63, 493.88, 659.25, 987.77], amps: [0.22, 0.18, 0.14, 0.08], detune: 0.55, lfo: 1, depth: 0.32, gain: 0.4 },
    pad_silver_mist: { freqs: [349.23, 523.25, 698.46, 1046.5], amps: [0.22, 0.18, 0.12, 0.08], detune: 0.45, lfo: 2, depth: 0.3, gain: 0.38, noiseMix: 0.1 },
    pad_morning_bloom: { freqs: [220.0, 329.63, 440.0, 554.37], amps: [0.26, 0.2, 0.16, 0.1], detune: 0.4, lfo: 1, depth: 0.28, gain: 0.42 },

    // Oriental / Modal Drone Colorings (pure serene harmonic intervals)
    drone_hijaz: { freqs: [146.83, 155.56, 220.0, 293.66], amps: [0.36, 0.12, 0.24, 0.16], detune: 0.35, lfo: 1, depth: 0.3, gain: 0.48, noiseMix: 0.05 },
    drone_nahawand: { freqs: [130.81, 155.56, 196.0, 261.63], amps: [0.34, 0.16, 0.24, 0.14], detune: 0.32, lfo: 1, depth: 0.28, gain: 0.46, noiseMix: 0.04 },
    drone_bayati: { freqs: [146.83, 160.2, 220.0, 293.66], amps: [0.36, 0.12, 0.24, 0.14], detune: 0.3, lfo: 1, depth: 0.26, gain: 0.46, noiseMix: 0.05 },
    drone_rast: { freqs: [130.81, 146.83, 196.0, 261.63], amps: [0.34, 0.14, 0.24, 0.16], detune: 0.3, lfo: 1, depth: 0.24, gain: 0.46, noiseMix: 0.04 },
    drone_saba: { freqs: [146.83, 161.5, 196.0, 293.66], amps: [0.36, 0.14, 0.2, 0.12], detune: 0.35, lfo: 1, depth: 0.34, gain: 0.46, noiseMix: 0.05 },
    drone_kurd: { freqs: [146.83, 174.61, 220.0, 293.66], amps: [0.34, 0.16, 0.24, 0.14], detune: 0.32, lfo: 1, depth: 0.28, gain: 0.46, noiseMix: 0.04 },

    // Bowls & Sacred Resonances
    bowl_deep_om: { freqs: [136.1, 272.2, 408.3], amps: [0.44, 0.2, 0.1], detune: 0.4, lfo: 1, depth: 0.32, gain: 0.5 },
    bowl_tibetan_calm: { freqs: [196.0, 293.66, 534.0], amps: [0.36, 0.22, 0.1], detune: 0.65, lfo: 2, depth: 0.35, gain: 0.44 },
    bowl_crystal_pair: { freqs: [432.0, 648.0, 1296.0], amps: [0.28, 0.18, 0.08], detune: 0.5, lfo: 2, depth: 0.3, gain: 0.4 },
    harmonics_sacred_fifth: { freqs: [196.0, 293.66, 392.0, 587.33], amps: [0.3, 0.24, 0.16, 0.1], detune: 0.35, lfo: 1, depth: 0.25, gain: 0.46 },
    choir_hum_soft: { freqs: [130.81, 196.0, 261.63, 392.0, 523.25], amps: [0.24, 0.2, 0.2, 0.12, 0.08], detune: 0.55, lfo: 1, depth: 0.3, gain: 0.46, noiseMix: 0.06 },
    organ_breath_soft: { freqs: [110.0, 164.81, 220.0, 329.63], amps: [0.32, 0.22, 0.2, 0.12], detune: 0.25, lfo: 1, depth: 0.18, gain: 0.46, noiseMix: 0.05 },

    cosmic_deep_space: { freqs: [65.41, 98.0, 130.81, 196.0], amps: [0.34, 0.22, 0.16, 0.09], detune: 0.45, lfo: 1, depth: 0.42, gain: 0.48, noiseMix: 0.08 },
  };

  const padCfg = padConfigs[presetId];

  for (let i = 0; i < rawLen; i++) {
    const t = i / safeRate;
    const wL = rand() * 2 - 1;
    const wR = rand() * 2 - 1;

    if (padCfg) {
      const [pL, pR] = padHarmonicMix(t, safeDur, padCfg.freqs, padCfg.amps, padCfg.detune, padCfg.lfo, padCfg.depth);
      let nL = 0;
      let nR = 0;
      if (padCfg.noiseMix) {
        lpL = lpL * 0.94 + wL * 0.06;
        lpR = lpR * 0.94 + wR * 0.06;
        nL = lpL * padCfg.noiseMix * 1.4;
        nR = lpR * padCfg.noiseMix * 1.4;
      }
      rawL[i] = Math.max(-0.9, Math.min(0.9, (pL + nL) * padCfg.gain));
      rawR[i] = Math.max(-0.9, Math.min(0.9, (pR + nR) * padCfg.gain));
      continue;
    }

    switch (presetId) {
      // Original 5 exact recipes
      case 'rain_soft': {
        lpL = lpL * 0.86 + wL * 0.14;
        lpR = lpR * 0.86 + wR * 0.14;
        bpL = bpL * 0.94 + (wL - lpL) * 0.06;
        bpR = bpR * 0.94 + (wR - lpR) * 0.06;
        const shimmer = 0.85 + 0.15 * Math.sin(2 * Math.PI * (t / safeDur) * 2);
        rawL[i] = (lpL * 0.65 + bpL * 0.45) * 0.42 * shimmer;
        rawR[i] = (lpR * 0.65 + bpR * 0.45) * 0.42 * shimmer;
        break;
      }
      case 'night_wind': {
        brownL = Math.max(-1, Math.min(1, brownL * 0.985 + wL * 0.045));
        brownR = Math.max(-1, Math.min(1, brownR * 0.985 + wR * 0.045));
        const gustL = 0.55 + 0.45 * Math.sin(2 * Math.PI * (t / safeDur) + 0.3);
        const gustR = 0.55 + 0.45 * Math.sin(2 * Math.PI * (t / safeDur) + 1.1);
        rawL[i] = brownL * 0.48 * gustL;
        rawR[i] = brownR * 0.48 * gustR;
        break;
      }
      case 'stream_water': {
        lpL = lpL * 0.78 + wL * 0.22;
        lpR = lpR * 0.78 + wR * 0.22;
        bpL = bpL * 0.92 + lpL * 0.08;
        bpR = bpR * 0.92 + lpR * 0.08;
        const flowL = 0.75 + 0.25 * Math.sin(2 * Math.PI * (t / safeDur) * 3);
        const flowR = 0.75 + 0.25 * Math.sin(2 * Math.PI * (t / safeDur) * 3 + 0.9);
        rawL[i] = (lpL * 0.38 + bpL * 0.55) * 0.44 * flowL;
        rawR[i] = (lpR * 0.38 + bpR * 0.55) * 0.44 * flowR;
        break;
      }
      case 'desert_dusk': {
        brownL = Math.max(-1, Math.min(1, brownL * 0.992 + wL * 0.032));
        brownR = Math.max(-1, Math.min(1, brownR * 0.992 + wR * 0.032));
        const swell = 0.6 + 0.4 * Math.sin(2 * Math.PI * (t / safeDur));
        rawL[i] = brownL * 0.55 * swell;
        rawR[i] = brownR * 0.55 * swell;
        break;
      }
      case 'calm_room': {
        brownL = Math.max(-1, Math.min(1, brownL * 0.994 + wL * 0.02));
        brownR = Math.max(-1, Math.min(1, brownR * 0.994 + wR * 0.02));
        rawL[i] = brownL * 0.36;
        rawR[i] = brownR * 0.36;
        break;
      }

      // Extended Rain & Water
      case 'rain_heavy': {
        lpL = lpL * 0.72 + wL * 0.28;
        lpR = lpR * 0.72 + wR * 0.28;
        bpL = bpL * 0.88 + (wL - lpL) * 0.12;
        bpR = bpR * 0.88 + (wR - lpR) * 0.12;
        rawL[i] = (lpL * 0.7 + bpL * 0.55) * 0.52;
        rawR[i] = (lpR * 0.7 + bpR * 0.55) * 0.52;
        break;
      }
      case 'rain_window': {
        hpL = 0.72 * (hpL + wL - prevL);
        hpR = 0.72 * (hpR + wR - prevR);
        prevL = wL;
        prevR = wR;
        lpL = lpL * 0.88 + wL * 0.12;
        lpR = lpR * 0.88 + wR * 0.12;
        const drop = rand() > 0.9985 ? (rand() * 2 - 1) * 0.38 : 0;
        rawL[i] = lpL * 0.36 + hpL * 0.12 + drop;
        rawR[i] = lpR * 0.36 + hpR * 0.12 + drop * 0.8;
        break;
      }
      case 'rain_forest': {
        lpL = lpL * 0.85 + wL * 0.15;
        lpR = lpR * 0.85 + wR * 0.15;
        const mod = 0.82 + 0.18 * Math.sin(2 * Math.PI * (t / safeDur) * 2);
        const leaf = rand() > 0.999 ? (rand() * 2 - 1) * 0.28 : 0;
        rawL[i] = lpL * 0.44 * mod + leaf;
        rawR[i] = lpR * 0.44 * mod + leaf * 0.9;
        break;
      }
      case 'rain_rooftop_warm': {
        brownL = Math.max(-1, Math.min(1, brownL * 0.96 + wL * 0.08));
        brownR = Math.max(-1, Math.min(1, brownR * 0.96 + wR * 0.08));
        lpL = lpL * 0.9 + wL * 0.1;
        lpR = lpR * 0.9 + wR * 0.1;
        rawL[i] = brownL * 0.42 + lpL * 0.24;
        rawR[i] = brownR * 0.42 + lpR * 0.24;
        break;
      }
      case 'waterfall_distant': {
        lpL = lpL * 0.8 + wL * 0.2;
        lpR = lpR * 0.8 + wR * 0.2;
        brownL = Math.max(-1, Math.min(1, brownL * 0.97 + wL * 0.06));
        brownR = Math.max(-1, Math.min(1, brownR * 0.97 + wR * 0.06));
        rawL[i] = (brownL * 0.5 + lpL * 0.4) * 0.52;
        rawR[i] = (brownR * 0.5 + lpR * 0.4) * 0.52;
        break;
      }
      case 'ocean_waves': {
        const swell = Math.pow(0.5 + 0.5 * Math.sin(2 * Math.PI * (t / safeDur) - 0.5), 1.6);
        lpL = lpL * (0.94 - 0.16 * swell) + wL * (0.06 + 0.16 * swell);
        lpR = lpR * (0.94 - 0.16 * swell) + wR * (0.06 + 0.16 * swell);
        rawL[i] = lpL * (0.25 + 0.65 * swell) * 0.65;
        rawR[i] = lpR * (0.25 + 0.65 * swell) * 0.65;
        break;
      }
      case 'sea_harbor': {
        const lap = 0.55 + 0.45 * Math.sin(2 * Math.PI * (t / safeDur) * 2);
        lpL = lpL * 0.9 + wL * 0.1;
        lpR = lpR * 0.9 + wR * 0.1;
        rawL[i] = lpL * 0.45 * lap;
        rawR[i] = lpR * 0.45 * (0.55 + 0.45 * Math.sin(2 * Math.PI * (t / safeDur) * 2 + 0.6));
        break;
      }
      case 'cave_water': {
        brownL = Math.max(-1, Math.min(1, brownL * 0.992 + wL * 0.025));
        brownR = Math.max(-1, Math.min(1, brownR * 0.992 + wR * 0.025));
        const dripLocal = t % 2.0;
        const drip = dripLocal < 0.25 ? Math.sin(2 * Math.PI * (780 + 500 * Math.min(1, dripLocal * 12)) * dripLocal) * Math.exp(-dripLocal * 16) * 0.2 : 0;
        rawL[i] = brownL * 0.45 + drip;
        rawR[i] = brownR * 0.45 + drip * 0.85;
        break;
      }
      case 'thunder_rain_far': {
        lpL = lpL * 0.84 + wL * 0.16;
        lpR = lpR * 0.84 + wR * 0.16;
        const thudCycle = t % safeDur;
        const thud = thudCycle > 1.2 && thudCycle < 4.5
          ? Math.sin(Math.PI * ((thudCycle - 1.2) / 3.3)) * 0.5
          : 0;
        brownL = Math.max(-1, Math.min(1, brownL * 0.992 + wL * 0.04));
        brownR = Math.max(-1, Math.min(1, brownR * 0.992 + wR * 0.04));
        rawL[i] = lpL * 0.34 + brownL * thud;
        rawR[i] = lpR * 0.34 + brownR * thud;
        break;
      }

      // Wind & Nature
      case 'mountain_breeze': {
        bpL = bpL * 0.96 + wL * 0.04;
        bpR = bpR * 0.96 + wR * 0.04;
        const wave = 0.5 + 0.5 * Math.sin(2 * Math.PI * (t / safeDur));
        rawL[i] = bpL * 0.55 * (0.55 + 0.45 * wave);
        rawR[i] = bpR * 0.55 * (0.55 + 0.45 * Math.sin(2 * Math.PI * (t / safeDur) + 0.8));
        break;
      }
      case 'forest_day': {
        lpL = lpL * 0.94 + wL * 0.06;
        lpR = lpR * 0.94 + wR * 0.06;
        const bt = t % 3.0;
        const bird = bt > 0.8 && bt < 1.15
          ? Math.sin(2 * Math.PI * (3100 + 900 * Math.sin(bt * 24)) * bt) * Math.sin(Math.PI * ((bt - 0.8) / 0.35)) * 0.08
          : 0;
        rawL[i] = lpL * 0.38 + bird;
        rawR[i] = lpR * 0.38 + bird * 0.7;
        break;
      }
      case 'forest_night_crickets': {
        brownL = Math.max(-1, Math.min(1, brownL * 0.99 + wL * 0.025));
        brownR = Math.max(-1, Math.min(1, brownR * 0.99 + wR * 0.025));
        const pulse = Math.floor(t * 14) % 4 === 0 ? 1 : 0.1;
        const cr = (Math.sin(2 * Math.PI * snapCycles(4180, safeDur) * t) + 0.5 * Math.sin(2 * Math.PI * snapCycles(4240, safeDur) * t)) * pulse * 0.055;
        rawL[i] = brownL * 0.36 + cr;
        rawR[i] = brownR * 0.36 + cr * 0.85;
        break;
      }
      case 'savanna_dusk': {
        brownL = Math.max(-1, Math.min(1, brownL * 0.99 + wL * 0.036));
        brownR = Math.max(-1, Math.min(1, brownR * 0.99 + wR * 0.036));
        const swell = 0.65 + 0.35 * Math.sin(2 * Math.PI * (t / safeDur));
        const hum = Math.sin(2 * Math.PI * snapCycles(98, safeDur) * t) * 0.06;
        rawL[i] = brownL * 0.44 * swell + hum;
        rawR[i] = brownR * 0.44 * swell + hum;
        break;
      }
      case 'autumn_leaves': {
        hpL = 0.78 * (hpL + wL - prevL);
        hpR = 0.78 * (hpR + wR - prevR);
        prevL = wL;
        prevR = wR;
        const g = 0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(2 * Math.PI * (t / safeDur) * 2), 1.4);
        rawL[i] = hpL * 0.14 * g;
        rawR[i] = hpR * 0.14 * g;
        break;
      }
      case 'bamboo_wind': {
        bpL = bpL * 0.96 + wL * 0.04;
        bpR = bpR * 0.96 + wR * 0.04;
        const kt = t % 3.0;
        const clack = kt < 0.12 ? Math.sin(2 * Math.PI * 520 * kt) * Math.exp(-kt * 26) * 0.14 : 0;
        rawL[i] = bpL * 0.48 + clack;
        rawR[i] = bpR * 0.48 + clack * 0.85;
        break;
      }
      case 'oasis_calm': {
        lpL = lpL * 0.89 + wL * 0.11;
        lpR = lpR * 0.89 + wR * 0.11;
        brownL = Math.max(-1, Math.min(1, brownL * 0.992 + wL * 0.025));
        brownR = Math.max(-1, Math.min(1, brownR * 0.992 + wR * 0.025));
        rawL[i] = brownL * 0.28 + lpL * 0.22;
        rawR[i] = brownR * 0.28 + lpR * 0.22;
        break;
      }
      case 'dawn_meadow': {
        lpL = lpL * 0.93 + wL * 0.07;
        lpR = lpR * 0.93 + wR * 0.07;
        const pad = Math.sin(2 * Math.PI * snapCycles(261.63, safeDur) * t) * 0.055 + Math.sin(2 * Math.PI * snapCycles(392.0, safeDur) * t) * 0.045;
        rawL[i] = lpL * 0.3 + pad;
        rawR[i] = lpR * 0.3 + pad;
        break;
      }

      // Hearth & Rooms
      case 'fireplace_cozy': {
        brownL = Math.max(-1, Math.min(1, brownL * 0.985 + wL * 0.048));
        brownR = Math.max(-1, Math.min(1, brownR * 0.985 + wR * 0.048));
        const crackle = rand() > 0.9965 ? (rand() * 2 - 1) * 0.42 : 0;
        rawL[i] = brownL * 0.42 + crackle;
        rawR[i] = brownR * 0.42 + crackle * 0.8;
        break;
      }
      case 'campfire_night': {
        brownL = Math.max(-1, Math.min(1, brownL * 0.988 + wL * 0.036));
        brownR = Math.max(-1, Math.min(1, brownR * 0.988 + wR * 0.036));
        const pop = rand() > 0.9978 ? (rand() * 2 - 1) * 0.45 : 0;
        const gust = 0.72 + 0.28 * Math.sin(2 * Math.PI * (t / safeDur));
        rawL[i] = brownL * 0.36 * gust + pop;
        rawR[i] = brownR * 0.36 * gust + pop * 0.85;
        break;
      }
      case 'library_quiet': {
        brownL = Math.max(-1, Math.min(1, brownL * 0.995 + wL * 0.015));
        brownR = Math.max(-1, Math.min(1, brownR * 0.995 + wR * 0.015));
        rawL[i] = brownL * 0.32;
        rawR[i] = brownR * 0.32;
        break;
      }
      case 'courtyard_mosque': {
        brownL = Math.max(-1, Math.min(1, brownL * 0.993 + wL * 0.02));
        brownR = Math.max(-1, Math.min(1, brownR * 0.993 + wR * 0.02));
        const hum = Math.sin(2 * Math.PI * snapCycles(110, safeDur) * t) * 0.065 + Math.sin(2 * Math.PI * snapCycles(164.81, safeDur) * t) * 0.04;
        rawL[i] = brownL * 0.3 + hum;
        rawR[i] = brownR * 0.3 + hum;
        break;
      }
      case 'vinyl_warmth': {
        brownL = Math.max(-1, Math.min(1, brownL * 0.99 + wL * 0.02));
        brownR = Math.max(-1, Math.min(1, brownR * 0.99 + wR * 0.02));
        const dust = rand() > 0.9975 ? (rand() * 2 - 1) * 0.22 : 0;
        rawL[i] = brownL * 0.3 + dust;
        rawR[i] = brownR * 0.3 + dust;
        break;
      }
      case 'old_clock_room': {
        brownL = Math.max(-1, Math.min(1, brownL * 0.994 + wL * 0.015));
        brownR = Math.max(-1, Math.min(1, brownR * 0.994 + wR * 0.015));
        const tickPos = t % 1.0;
        const tick = tickPos < 0.04 ? Math.sin(2 * Math.PI * (Math.floor(t) % 2 === 0 ? 1600 : 1320) * tickPos) * Math.exp(-tickPos * 90) * 0.14 : 0;
        rawL[i] = brownL * 0.3 + tick;
        rawR[i] = brownR * 0.3 + tick;
        break;
      }
      case 'sanctuary_hall': {
        brownL = Math.max(-1, Math.min(1, brownL * 0.996 + wL * 0.018));
        brownR = Math.max(-1, Math.min(1, brownR * 0.996 + wR * 0.018));
        const room = Math.sin(2 * Math.PI * snapCycles(73.42, safeDur) * t) * 0.12 + Math.sin(2 * Math.PI * snapCycles(146.83, safeDur) * t) * 0.06;
        rawL[i] = brownL * 0.32 + room;
        rawR[i] = brownR * 0.32 + room;
        break;
      }

      // Pulse & Focus
      case 'heartbeat_calm': {
        const beatPos = t % 1.2;
        const b1 = beatPos < 0.25 ? Math.sin(2 * Math.PI * 52 * beatPos) * Math.exp(-beatPos * 12) : 0;
        const bt2 = beatPos - 0.22;
        const b2 = bt2 >= 0 && bt2 < 0.25 ? Math.sin(2 * Math.PI * 44 * bt2) * Math.exp(-bt2 * 14) * 0.72 : 0;
        brownL = Math.max(-1, Math.min(1, brownL * 0.992 + wL * 0.02));
        rawL[i] = (b1 + b2) * 0.42 + brownL * 0.2;
        rawR[i] = rawL[i];
        break;
      }
      case 'pulse_night_slow': {
        const mod = Math.pow(0.5 + 0.5 * Math.sin(2 * Math.PI * (t / safeDur) * 3), 2.5);
        const sL = Math.sin(2 * Math.PI * snapCycles(65.41, safeDur) * t) * 0.3 + Math.sin(2 * Math.PI * snapCycles(98.0, safeDur) * t) * 0.14;
        const sR = Math.sin(2 * Math.PI * snapCycles(65.41, safeDur) * t + 0.2) * 0.3 + Math.sin(2 * Math.PI * snapCycles(98.0, safeDur) * t) * 0.14;
        rawL[i] = sL * (0.25 + 0.75 * mod);
        rawR[i] = sR * (0.25 + 0.75 * mod);
        break;
      }
      case 'binaural_focus_warm': {
        const fL = snapCycles(180, safeDur);
        const fR = snapCycles(186, safeDur);
        brownL = Math.max(-1, Math.min(1, brownL * 0.994 + wL * 0.015));
        rawL[i] = Math.sin(2 * Math.PI * fL * t) * 0.22 + brownL * 0.24;
        rawR[i] = Math.sin(2 * Math.PI * fR * t) * 0.22 + brownL * 0.24;
        break;
      }
      case 'pendulum_meditation': {
        const pan = Math.sin(2 * Math.PI * (t / safeDur) * 2);
        const base = Math.sin(2 * Math.PI * snapCycles(174.61, safeDur) * t) * 0.22 + Math.sin(2 * Math.PI * snapCycles(261.63, safeDur) * t) * 0.12;
        rawL[i] = base * (0.55 + 0.45 * pan);
        rawR[i] = base * (0.55 - 0.45 * pan);
        break;
      }
      case 'breathing_guide_waves': {
        const breath = 0.22 + 0.78 * Math.pow(0.5 + 0.5 * Math.sin(2 * Math.PI * (t / safeDur)), 1.6);
        lpL = lpL * 0.92 + wL * 0.08;
        lpR = lpR * 0.92 + wR * 0.08;
        const hum = Math.sin(2 * Math.PI * snapCycles(146.83, safeDur) * t) * 0.12;
        rawL[i] = (lpL * 0.34 + hum) * breath;
        rawR[i] = (lpR * 0.34 + hum) * breath;
        break;
      }
      default: {
        brownL = Math.max(-1, Math.min(1, brownL * 0.994 + wL * 0.02));
        brownR = Math.max(-1, Math.min(1, brownR * 0.994 + wR * 0.02));
        rawL[i] = brownL * 0.36;
        rawR[i] = brownR * 0.36;
        break;
      }
    }
  }

  const ch0 = new Float32Array(totalFrames);
  const ch1 = new Float32Array(totalFrames);

  for (let i = 0; i < totalFrames; i++) {
    if (i < crossfadeFrames) {
      const alpha = i / Math.max(1, crossfadeFrames);
      const fadeIn = Math.sin(alpha * (Math.PI / 2));
      const fadeOut = Math.cos(alpha * (Math.PI / 2));
      const tailIdx = totalFrames + i;
      ch0[i] = rawL[i] * fadeIn + rawL[tailIdx] * fadeOut;
      ch1[i] = rawR[i] * fadeIn + rawR[tailIdx] * fadeOut;
    } else {
      ch0[i] = rawL[i];
      ch1[i] = rawR[i];
    }
  }

  return { ch0, ch1 };
}

export function generateAmbientTrackWaveformPeaks(
  presetId: AmbientSoundPresetId | 'custom',
  barCount = 72
): number[] {
  const n = Math.max(12, barCount);
  const h = hashAmbientId(String(presetId));
  return Array.from({ length: n }, (_, i) => {
    const phase = i / n;
    if (presetId === 'rain_soft') {
      return Math.min(0.95, 0.38 + 0.32 * Math.abs(Math.sin(i * 0.85)) + 0.14 * Math.cos(i * 0.33));
    }
    if (presetId === 'night_wind') {
      return Math.min(0.9, 0.25 + 0.45 * Math.abs(Math.sin(phase * Math.PI * 3.5)));
    }
    if (presetId === 'stream_water') {
      return Math.min(0.92, 0.34 + 0.38 * Math.abs(Math.sin(i * 0.52 + 0.4)));
    }
    if (presetId === 'desert_dusk') {
      return Math.min(0.88, 0.22 + 0.48 * Math.abs(Math.sin(phase * Math.PI * 2.2 + 0.5)));
    }
    const f1 = 0.22 + ((h % 13) * 0.06);
    const f2 = 1.8 + ((h % 7) * 0.55);
    const val = 0.28 + 0.34 * Math.abs(Math.sin(i * f1 + (h % 5))) + 0.22 * Math.abs(Math.sin(phase * Math.PI * f2));
    return Math.min(0.92, Math.max(0.14, val));
  });
}

export function createAudioBufferFromSamples(
  ctx: BaseAudioContext,
  channels: Float32Array[],
  sampleRate: number
): AudioBuffer {
  const safeRate = Math.max(8000, Math.min(96000, Math.round(sampleRate || ctx.sampleRate)));
  const len = Math.max(1, channels[0]?.length || 1);
  const numCh = Math.max(1, Math.min(2, channels.length));
  const buf = ctx.createBuffer(numCh, len, safeRate);
  for (let c = 0; c < numCh; c++) {
    const src = channels[c] || channels[0];
    buf.getChannelData(c).set(src.subarray(0, len));
  }
  return buf;
}

export function createAmbientAudioBuffer(
  ctx: BaseAudioContext,
  presetId: AmbientSoundPresetId,
  durationSec = 6
): AudioBuffer {
  const { ch0, ch1 } = generateAmbientLoopSamples(presetId, ctx.sampleRate, durationSec);
  return createAudioBufferFromSamples(ctx, [ch0, ch1], ctx.sampleRate);
}

let activeAmbPreviewSource: AudioBufferSourceNode | null = null;
let activeAmbPreviewCtx: AudioContext | null = null;
let activeAmbPreviewTimer: ReturnType<typeof setTimeout> | null = null;

export function stopPreviewAmbientSound(): void {
  if (activeAmbPreviewTimer) {
    clearTimeout(activeAmbPreviewTimer);
    activeAmbPreviewTimer = null;
  }
  if (activeAmbPreviewSource) {
    try {
      activeAmbPreviewSource.stop();
    } catch {}
    try {
      activeAmbPreviewSource.disconnect();
    } catch {}
    activeAmbPreviewSource = null;
  }
}

export async function previewAmbientSound(
  presetId: AmbientSoundPresetId,
  existingCtx?: AudioContext | null,
  onEnded?: () => void
): Promise<void> {
  stopPreviewAmbientSound();
  if (typeof window === 'undefined') return;
  const AudioContextCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) return;

  const ctx =
    existingCtx && existingCtx.state !== 'closed'
      ? existingCtx
      : activeAmbPreviewCtx && activeAmbPreviewCtx.state !== 'closed'
      ? activeAmbPreviewCtx
      : (activeAmbPreviewCtx = new AudioContextCtor());

  if (ctx.state === 'suspended') {
    await ctx.resume().catch(() => {});
  }

  const buf = createAmbientAudioBuffer(ctx, presetId, 4);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 0.18);
  gain.gain.setValueAtTime(0.55, ctx.currentTime + 3.5);
  gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 3.95);
  gain.connect(ctx.destination);

  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  src.connect(gain);
  activeAmbPreviewSource = src;

  src.onended = () => {
    if (activeAmbPreviewSource === src) {
      activeAmbPreviewSource = null;
    }
    try {
      gain.disconnect();
    } catch {}
    onEnded?.();
  };
  src.start();
  src.stop(ctx.currentTime + 4.0);

  activeAmbPreviewTimer = setTimeout(() => {
    if (activeAmbPreviewSource === src) {
      stopPreviewAmbientSound();
      onEnded?.();
    }
  }, 4200);
}

export interface ClipScheduleWindow {
  delayFromNowSec: number;
  bufferOffsetSec: number;
  playDurationSec: number;
  loop: boolean;
}

/**
 * Pure schedule calculator for a positioned timeline audio clip given total timeline length and current playhead offset.
 */
export function computeClipSchedulePlan(
  clip: {
    startSec: number;
    durationSec: number;
    trimStartSec?: number;
    loop: boolean;
  },
  bufferDurationSec: number,
  totalDurationSec: number,
  offsetSec = 0
): ClipScheduleWindow | null {
  if (!Number.isFinite(bufferDurationSec) || bufferDurationSec <= 0.02) return null;
  const safeOffset = Math.max(0, Number.isFinite(offsetSec) ? offsetSec : 0);
  const safeTotal = Math.max(0.05, Number.isFinite(totalDurationSec) ? totalDurationSec : 0.05);
  if (safeOffset >= safeTotal) return null;

  const clipStart = Math.max(0, Number.isFinite(clip.startSec) ? clip.startSec : 0);
  const clipDuration = Math.max(0.05, Number.isFinite(clip.durationSec) ? clip.durationSec : 0.05);
  const clipEnd = Math.min(safeTotal, clipStart + clipDuration);
  if (clipEnd <= safeOffset + 0.005) return null;

  const effectiveTimelineStart = Math.max(clipStart, safeOffset);
  const delayFromNowSec = Math.max(0, effectiveTimelineStart - safeOffset);
  const remainingClipWindow = clipEnd - effectiveTimelineStart;
  if (remainingClipWindow <= 0.01) return null;

  const elapsedIntoClip = Math.max(0, effectiveTimelineStart - clipStart);
  const rawBufferOffset = Math.max(0, clip.trimStartSec || 0) + elapsedIntoClip;

  const round6 = (n: number) => Number(n.toFixed(6));

  if (clip.loop) {
    return {
      delayFromNowSec: round6(delayFromNowSec),
      bufferOffsetSec: round6(rawBufferOffset % bufferDurationSec),
      playDurationSec: round6(remainingClipWindow),
      loop: true,
    };
  }

  if (rawBufferOffset >= bufferDurationSec - 0.01) return null;
  const playDurationSec = Math.min(remainingClipWindow, bufferDurationSec - rawBufferOffset);
  if (playDurationSec <= 0.01) return null;

  return {
    delayFromNowSec: round6(delayFromNowSec),
    bufferOffsetSec: round6(rawBufferOffset),
    playDurationSec: round6(playDurationSec),
    loop: false,
  };
}

function resolveSerializedTrackClips(
  track: SerializedExtraAudioTrack,
  totalDurationSec: number
): SerializedExtraAudioClip[] {
  if (Array.isArray(track.clips)) {
    return track.clips;
  }
  return [
    {
      id: `${track.id}_bed`,
      label: track.label,
      kind: track.presetId === 'custom' ? 'custom' : 'ambient',
      presetId: track.presetId === 'custom' ? undefined : track.presetId,
      startSec: 0,
      durationSec: Math.max(1, totalDurationSec),
      sourceDurationSec: 6,
      trimStartSec: 0,
      volumePct: 100,
      muted: false,
      loop: true,
      channels: track.channels,
      sampleRate: track.sampleRate,
    },
  ];
}

export interface ExtraAudioPlaybackController {
  stop: () => void;
  updateTrackGain: (trackId: string, volumePct: number, muted: boolean) => void;
  updateClipGain: (clipId: string, volumePct: number, muted: boolean) => void;
}

function buildClipRelativeVoiceSegments(
  clip: SerializedExtraAudioClip,
  includeTrimOffset: boolean
): VoiceEffectSegment[] {
  if (!Array.isArray(clip.voiceEffectSegments) || clip.voiceEffectSegments.length === 0) {
    return [];
  }
  const clipStart = Math.max(0, clip.startSec || 0);
  const clipEnd = clipStart + Math.max(0.05, clip.durationSec || 0.05);
  const trimOffset = includeTrimOffset ? Math.max(0, clip.trimStartSec || 0) : 0;
  const out: VoiceEffectSegment[] = [];
  for (const seg of clip.voiceEffectSegments) {
    if (!seg) continue;
    const overlapStart = Math.max(clipStart, seg.startSec);
    const overlapEnd = Math.min(clipEnd, seg.endSec);
    if (overlapEnd - overlapStart <= 0.04) continue;
    out.push({
      ...seg,
      startSec: Number(((overlapStart - clipStart) + trimOffset).toFixed(3)),
      endSec: Number(((overlapEnd - clipStart) + trimOffset).toFixed(3)),
    });
  }
  return out;
}

function tileChannelsToDuration(
  srcChannels: Float32Array[],
  sampleRate: number,
  targetDurationSec: number,
  trimStartSec = 0
): Float32Array[] {
  const safeRate = Math.max(8000, Math.round(sampleRate || 44100));
  const targetLen = Math.max(1, Math.round(Math.min(300, Math.max(0.15, targetDurationSec)) * safeRate));
  const srcLen = srcChannels[0]?.length || 1;
  const trimSamples = Math.max(0, Math.round(Math.max(0, trimStartSec) * safeRate)) % srcLen;
  return srcChannels.map((src) => {
    const out = new Float32Array(targetLen);
    for (let i = 0; i < targetLen; i++) {
      out[i] = src[(trimSamples + i) % srcLen];
    }
    return out;
  });
}

function createModulatedLoopingAmbientBuffer(
  ctx: BaseAudioContext,
  presetId: AmbientSoundPresetId,
  fxId: VoiceEffectPresetId,
  pitchSemitones?: number | null
): AudioBuffer {
  const rate = ctx.sampleRate || 44100;
  const loopSec = 6;
  const padSec = 1;
  const { ch0, ch1 } = generateAmbientLoopSamples(presetId, rate, loopSec);
  const loopLen = ch0.length;
  const padLen = Math.min(loopLen, Math.round(rate * padSec));
  const totalLen = loopLen + padLen * 2;
  const padL = new Float32Array(totalLen);
  const padR = new Float32Array(totalLen);
  padL.set(ch0.subarray(loopLen - padLen), 0);
  padR.set(ch1.subarray(loopLen - padLen), 0);
  padL.set(ch0, padLen);
  padR.set(ch1, padLen);
  padL.set(ch0.subarray(0, padLen), padLen + loopLen);
  padR.set(ch1.subarray(0, padLen), padLen + loopLen);

  const processed = applyVoiceEffectToChannels([padL, padR], rate, fxId, pitchSemitones);
  const outL = processed.channels[0].slice(padLen, padLen + loopLen);
  const outR = (processed.channels[1] || processed.channels[0]).slice(padLen, padLen + loopLen);

  const xfade = Math.min(Math.floor(loopLen * 0.1), Math.round(rate * 0.06));
  const tailL = processed.channels[0].subarray(padLen + loopLen, padLen + loopLen + xfade);
  const tailR = (processed.channels[1] || processed.channels[0]).subarray(
    padLen + loopLen,
    padLen + loopLen + xfade
  );
  for (let i = 0; i < Math.min(xfade, tailL.length); i++) {
    const a = i / Math.max(1, xfade);
    const fadeIn = Math.sin(a * (Math.PI / 2));
    const fadeOut = Math.cos(a * (Math.PI / 2));
    outL[i] = outL[i] * fadeIn + tailL[i] * fadeOut;
    outR[i] = outR[i] * fadeIn + tailR[i] * fadeOut;
  }

  return createAudioBufferFromSamples(ctx, [outL, outR], rate);
}

const customBufferCacheByCtx = new WeakMap<
  BaseAudioContext,
  WeakMap<Float32Array, AudioBuffer>
>();

/**
 * Schedules unlimited extra audio tracks and positioned multi-clips onto either live AudioContext or OfflineAudioContext.
 */
export function scheduleExtraAudioTracks(
  ctx: BaseAudioContext,
  tracks: SerializedExtraAudioTrack[],
  destination: AudioNode,
  totalDurationSec: number,
  offsetSec = 0
): ExtraAudioPlaybackController {
  const nodesToStop: AudioBufferSourceNode[] = [];
  const trackGainMap = new Map<string, GainNode>();
  const clipGainMap = new Map<string, GainNode>();
  const allGains: GainNode[] = [];
  const startAt = ctx.currentTime;

  const ambientBufferCache = new Map<string, AudioBuffer>();
  const sfxBufferCache = new Map<string, AudioBuffer>();

  for (const track of tracks) {
    const trackGain = ctx.createGain();
    const trackLevel = track.muted ? 0 : clampTrackVolumePct(track.volumePct, 100) / 100;
    try {
      trackGain.gain.setValueAtTime(trackLevel, startAt);
    } catch {
      trackGain.gain.value = trackLevel;
    }
    trackGain.connect(destination);
    trackGainMap.set(track.id, trackGain);
    allGains.push(trackGain);

    const clips = resolveSerializedTrackClips(track, totalDurationSec);
    for (const clip of clips) {
      let buffer: AudioBuffer | null = null;
      let scheduleClip: {
        startSec: number;
        durationSec: number;
        trimStartSec?: number;
        loop: boolean;
      } = clip;
      const fxId = normalizeVoiceEffectPresetId(clip.voiceEffectId);
      const isFxNeutral = isVoiceEffectNeutral(fxId, clip.voicePitchSemitones);
      const rawClipSegments = Array.isArray(clip.voiceEffectSegments)
        ? normalizeVoiceEffectSegments(clip.voiceEffectSegments)
        : [];

      if (clip.kind === 'sfx' && clip.sfxId) {
        const baseKey = `${clip.sfxId}:base`;
        let baseBuf = sfxBufferCache.get(baseKey);
        if (!baseBuf) {
          baseBuf = createSfxAudioBuffer(ctx, clip.sfxId);
          sfxBufferCache.set(baseKey, baseBuf);
        }
        const timelineSegs = buildClipRelativeVoiceSegments(clip, false);
        if (timelineSegs.length > 0 && clip.loop && clip.durationSec > baseBuf.duration + 0.05) {
          const srcCh: Float32Array[] = [];
          for (let c = 0; c < baseBuf.numberOfChannels; c++) {
            srcCh.push(new Float32Array(baseBuf.getChannelData(c)));
          }
          const tiled = tileChannelsToDuration(
            srcCh,
            baseBuf.sampleRate,
            clip.durationSec,
            clip.trimStartSec
          );
          const processed = applyVoiceEffectTimelineToChannels(
            tiled,
            baseBuf.sampleRate,
            fxId,
            clip.voicePitchSemitones,
            timelineSegs
          );
          buffer = createAudioBufferFromSamples(ctx, processed.channels, processed.sampleRate);
          scheduleClip = { ...clip, trimStartSec: 0, loop: false };
        } else if (timelineSegs.length > 0) {
          const localSegs = buildClipRelativeVoiceSegments(clip, true);
          const srcCh: Float32Array[] = [];
          for (let c = 0; c < baseBuf.numberOfChannels; c++) {
            srcCh.push(new Float32Array(baseBuf.getChannelData(c)));
          }
          const processed = applyVoiceEffectTimelineToChannels(
            srcCh,
            baseBuf.sampleRate,
            fxId,
            clip.voicePitchSemitones,
            localSegs
          );
          buffer = createAudioBufferFromSamples(ctx, processed.channels, processed.sampleRate);
        } else if (!isFxNeutral) {
          const fxKey = `${clip.sfxId}:${fxId}:${clip.voicePitchSemitones ?? ''}`;
          const cachedFx = sfxBufferCache.get(fxKey);
          if (cachedFx) {
            buffer = cachedFx;
          } else {
            const srcCh: Float32Array[] = [];
            for (let c = 0; c < baseBuf.numberOfChannels; c++) {
              srcCh.push(new Float32Array(baseBuf.getChannelData(c)));
            }
            const processed = applyVoiceEffectToChannels(
              srcCh,
              baseBuf.sampleRate,
              fxId,
              clip.voicePitchSemitones
            );
            buffer = createAudioBufferFromSamples(ctx, processed.channels, processed.sampleRate);
            sfxBufferCache.set(fxKey, buffer);
          }
        } else {
          buffer = baseBuf;
        }
      } else if (clip.kind === 'custom' && clip.channels && clip.channels.length > 0) {
        const rawRate = clip.sampleRate || ctx.sampleRate;
        const srcDurSec = (clip.channels[0]?.length || 0) / Math.max(8000, rawRate);
        const timelineSegs = buildClipRelativeVoiceSegments(clip, false);
        try {
          if (timelineSegs.length > 0 && clip.loop && clip.durationSec > srcDurSec + 0.05) {
            const tiled = tileChannelsToDuration(
              clip.channels,
              rawRate,
              clip.durationSec,
              clip.trimStartSec
            );
            const processed = applyVoiceEffectTimelineToChannels(
              tiled,
              rawRate,
              fxId,
              clip.voicePitchSemitones,
              timelineSegs
            );
            buffer = createAudioBufferFromSamples(ctx, processed.channels, processed.sampleRate);
            scheduleClip = { ...clip, trimStartSec: 0, loop: false };
          } else if (timelineSegs.length > 0) {
            const localSegs = buildClipRelativeVoiceSegments(clip, true);
            const processed = applyVoiceEffectTimelineToChannels(
              clip.channels,
              rawRate,
              fxId,
              clip.voicePitchSemitones,
              localSegs
            );
            buffer = createAudioBufferFromSamples(ctx, processed.channels, processed.sampleRate);
          } else if (isFxNeutral) {
            const cachedCtxMap = customBufferCacheByCtx.get(ctx);
            const cachedBuf = cachedCtxMap?.get(clip.channels[0]);
            if (cachedBuf && cachedBuf.sampleRate === Math.max(8000, Math.min(96000, Math.round(rawRate)))) {
              buffer = cachedBuf;
            } else {
              buffer = createAudioBufferFromSamples(ctx, clip.channels, rawRate);
              let ctxMap = cachedCtxMap;
              if (!ctxMap) {
                ctxMap = new WeakMap<Float32Array, AudioBuffer>();
                customBufferCacheByCtx.set(ctx, ctxMap);
              }
              ctxMap.set(clip.channels[0], buffer);
            }
          } else {
            const processed = applyVoiceEffectToChannels(
              clip.channels,
              rawRate,
              fxId,
              clip.voicePitchSemitones
            );
            buffer = createAudioBufferFromSamples(ctx, processed.channels, processed.sampleRate);
          }
        } catch (err) {
          console.warn('[StudioAudio] Unable to build AudioBuffer for clip:', clip.label, err);
          buffer = null;
        }
      } else if (clip.presetId) {
        const timelineSegs = buildClipRelativeVoiceSegments(clip, false);
        if (rawClipSegments.length > 0 && timelineSegs.length > 0) {
          const { ch0, ch1 } = generateAmbientLoopSamples(clip.presetId, ctx.sampleRate, 6);
          const tiled = tileChannelsToDuration(
            [ch0, ch1],
            ctx.sampleRate,
            clip.durationSec,
            clip.trimStartSec
          );
          const processed = applyVoiceEffectTimelineToChannels(
            tiled,
            ctx.sampleRate,
            fxId,
            clip.voicePitchSemitones,
            timelineSegs
          );
          buffer = createAudioBufferFromSamples(ctx, processed.channels, processed.sampleRate);
          scheduleClip = { ...clip, trimStartSec: 0, loop: false };
        } else {
          const ambKey = `${clip.presetId}:${fxId}:${clip.voicePitchSemitones ?? ''}`;
          const cached = ambientBufferCache.get(ambKey);
          if (cached) {
            buffer = cached;
          } else {
            buffer = isFxNeutral
              ? createAmbientAudioBuffer(ctx, clip.presetId, 6)
              : createModulatedLoopingAmbientBuffer(
                  ctx,
                  clip.presetId,
                  fxId,
                  clip.voicePitchSemitones
                );
            ambientBufferCache.set(ambKey, buffer);
          }
        }
      }

      if (!buffer || buffer.duration <= 0.02) continue;

      const plan = computeClipSchedulePlan(scheduleClip, buffer.duration, totalDurationSec, offsetSec);
      if (!plan) continue;

      const clipGain = ctx.createGain();
      const clipLevel = clip.muted ? 0 : clampTrackVolumePct(clip.volumePct, 100) / 100;
      const playAt = startAt + plan.delayFromNowSec;
      const endAt = playAt + plan.playDurationSec;
      const fadeSec = Math.min(0.025, plan.playDurationSec * 0.18);

      try {
        if (fadeSec > 0.002 && clip.kind === 'ambient') {
          const ambFade = Math.min(0.25, plan.playDurationSec * 0.25);
          clipGain.gain.setValueAtTime(0, playAt);
          clipGain.gain.linearRampToValueAtTime(clipLevel, playAt + ambFade);
          clipGain.gain.setValueAtTime(clipLevel, Math.max(playAt + ambFade, endAt - ambFade));
          clipGain.gain.linearRampToValueAtTime(0, endAt);
        } else {
          clipGain.gain.setValueAtTime(clipLevel, playAt);
          if (plan.playDurationSec > 0.04) {
            clipGain.gain.setValueAtTime(clipLevel, endAt - fadeSec);
            clipGain.gain.linearRampToValueAtTime(0, endAt);
          }
        }
      } catch {
        clipGain.gain.value = clipLevel;
      }

      clipGain.connect(trackGain);
      clipGainMap.set(clip.id, clipGain);
      allGains.push(clipGain);

      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = plan.loop;
      src.connect(clipGain);
      try {
        if (plan.loop) {
          src.start(playAt, plan.bufferOffsetSec);
          src.stop(endAt + 0.03);
        } else {
          src.start(playAt, plan.bufferOffsetSec, plan.playDurationSec);
        }
      } catch {
        try {
          src.start(playAt);
        } catch {}
      }
      nodesToStop.push(src);
    }
  }

  return {
    stop: () => {
      for (const node of nodesToStop) {
        try {
          node.stop();
        } catch {}
        try {
          node.disconnect();
        } catch {}
      }
      for (const gain of allGains) {
        try {
          gain.disconnect();
        } catch {}
      }
      trackGainMap.clear();
      clipGainMap.clear();
    },
    updateTrackGain: (trackId: string, volumePct: number, muted: boolean) => {
      const gain = trackGainMap.get(trackId);
      if (!gain) return;
      const lvl = muted ? 0 : clampTrackVolumePct(volumePct, 100) / 100;
      try {
        gain.gain.setTargetAtTime(lvl, ctx.currentTime, 0.03);
      } catch {
        gain.gain.value = lvl;
      }
    },
    updateClipGain: (clipId: string, volumePct: number, muted: boolean) => {
      const gain = clipGainMap.get(clipId);
      if (!gain) return;
      const lvl = muted ? 0 : clampTrackVolumePct(volumePct, 100) / 100;
      try {
        gain.gain.setTargetAtTime(lvl, ctx.currentTime, 0.03);
      } catch {
        gain.gain.value = lvl;
      }
    },
  };
}
