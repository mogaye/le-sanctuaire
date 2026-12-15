export type VoiceEffectCategoryId =
  | 'all'
  | 'gentle_deep'
  | 'deep_cinema'
  | 'mystery_fx'
  | 'studio_radio'
  | 'acoustic_echo'
  | 'bright_creative';

export type VoiceEffectPresetId =
  | 'original'
  | 'real_deep_human'
  | 'gentle_grave_1'
  | 'gentle_grave_2'
  | 'gentle_grave_3'
  | 'gentle_grave_4'
  | 'gentle_grave_5'
  | 'gentle_grave_6'
  | 'gentle_grave_7'
  | 'gentle_grave_8'
  | 'gentle_grave_9'
  | 'gentle_grave_10'
  | 'real_cinematic_narrator'
  | 'deep_bass'
  | 'deep_baritone'
  | 'deep_narrator'
  | 'deep_epic'
  | 'ultra_deep'
  | 'anonymous'
  | 'deep_abyss'
  | 'deep_shadow'
  | 'real_mystery_storyteller'
  | 'mystery_grave'
  | 'mystery_dark_tale'
  | 'mystery_whisper_shadow'
  | 'mystery_cavern'
  | 'mystery_abyss_oracle'
  | 'fx_titan_giant'
  | 'fx_spectral_ghost'
  | 'fx_cosmic_space'
  | 'fx_robot_ia'
  | 'fx_cyber_android'
  | 'fx_horror_demon'
  | 'fx_radio_dispatch'
  | 'fx_underwater_dream'
  | 'fx_time_warp'
  | 'real_studio_neumann'
  | 'real_intimate_whisper'
  | 'warm_radio'
  | 'studio_clear'
  | 'radio_fm'
  | 'studio_condenser'
  | 'podcast_intimate'
  | 'asmr_close'
  | 'conference_crisp'
  | 'broadcast_warm'
  | 'mic_podcast_pro'
  | 'mic_studio_hd'
  | 'mic_stage'
  | 'mic_lavalier'
  | 'mic_vintage'
  | 'mic_megaphone'
  | 'mic_pa_hall'
  | 'real_mosque_natural'
  | 'echo_classic'
  | 'echo_slapback'
  | 'echo_double'
  | 'echo_mountain'
  | 'grand_hall'
  | 'cathedral_hall'
  | 'auditorium_hall'
  | 'small_room'
  | 'deep_grand_hall'
  | 'deep_echo'
  | 'mosque_echo'
  | 'grand_mosque'
  | 'sacred_dome'
  | 'wood_hall'
  | 'gentle_reverb'
  | 'canyon_echo'
  | 'bright_light'
  | 'bright_high'
  | 'bright_crystal'
  | 'young_storyteller'
  | 'retro_phone'
  | 'walkie_talkie'
  | 'celestial_chorus';

export interface VoiceEffectPreset {
  id: VoiceEffectPresetId;
  category: Exclude<VoiceEffectCategoryId, 'all'>;
  label: string;
  shortLabel: string;
  description: string;
  defaultPitchSemitones: number;
  lowCutHz: number;
  lowShelfHz: number;
  lowShelfGainDb: number;
  midHz: number;
  midGainDb: number;
  midQ: number;
  presenceHz?: number;
  presenceGainDb?: number;
  presenceQ?: number;
  highShelfHz: number;
  highShelfGainDb: number;
  highCutHz?: number;
  reverbMix: number;
  reverbDecaySec: number;
  echoMix?: number;
  echoDelayMs?: number;
  echoFeedback?: number;
  compDrive: number;
  warmth?: number;
  chorusMix?: number;
  subOctaveMix?: number;
  tremoloHz?: number;
  tremoloDepth?: number;
  metallicHz?: number;
  metallicMix?: number;
  formantRealism?: number;
}

export const VOICE_EFFECT_CATEGORIES: Array<{
  id: VoiceEffectCategoryId;
  label: string;
  groupLabel: string;
}> = [
  { id: 'all', label: 'Tous', groupLabel: 'Tous' },
  { id: 'gentle_deep', label: 'Grave doux', groupLabel: 'Grave doux (pas trop grave)' },
  { id: 'deep_cinema', label: 'Grave profond', groupLabel: 'Grave profond & Cinéma' },
  { id: 'mystery_fx', label: 'Mystère & FX', groupLabel: 'Grave mystérieux & Effets Sound' },
  { id: 'studio_radio', label: 'Micro & Studio', groupLabel: 'Micros, Studio & Radio' },
  { id: 'acoustic_echo', label: 'Écho & Salles', groupLabel: 'Écho, Grande salle & Mosquée' },
  { id: 'bright_creative', label: 'Aiguë & Créatif', groupLabel: 'Aiguë & Effets créatifs' },
];

export const VOICE_EFFECT_PRESETS: VoiceEffectPreset[] = [
  {
    id: 'original',
    category: 'studio_radio',
    label: 'Voix originale',
    shortLabel: 'Originale',
    description: 'Son naturel importé sans modification',
    defaultPitchSemitones: 0,
    lowCutHz: 0,
    lowShelfHz: 120,
    lowShelfGainDb: 0,
    midHz: 2400,
    midGainDb: 0,
    midQ: 1.0,
    highShelfHz: 6500,
    highShelfGainDb: 0,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0,
  },
  // === GRAVE DOUX / MODÉRÉ (11 modèles — pas trop grave) ===
  {
    id: 'real_deep_human',
    category: 'gentle_deep',
    label: 'Voix Grave Humaine HD',
    shortLabel: 'Grave Humain',
    description: 'Timbre grave masculin réaliste et naturel sans résonance synthétique',
    defaultPitchSemitones: -1.7,
    lowCutHz: 58,
    lowShelfHz: 145,
    lowShelfGainDb: 3.4,
    midHz: 2450,
    midGainDb: 1.8,
    midQ: 0.9,
    presenceHz: 4600,
    presenceGainDb: 1.2,
    presenceQ: 1.0,
    highShelfHz: 8200,
    highShelfGainDb: 0.6,
    reverbMix: 0.03,
    reverbDecaySec: 0.25,
    compDrive: 0.32,
    warmth: 0.14,
    formantRealism: 0.9,
  },
  {
    id: 'gentle_grave_2',
    category: 'gentle_deep',
    label: 'Grave doux (Pas trop grave)',
    shortLabel: 'Grave doux',
    description: 'Chaleur grave posée et naturelle sans exagération',
    defaultPitchSemitones: -1.4,
    lowCutHz: 55,
    lowShelfHz: 165,
    lowShelfGainDb: 3.4,
    midHz: 2550,
    midGainDb: 2.2,
    midQ: 0.95,
    highShelfHz: 6800,
    highShelfGainDb: 0.4,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.25,
    warmth: 0.08,
  },
  {
    id: 'gentle_grave_1',
    category: 'gentle_deep',
    label: 'Grave très léger',
    shortLabel: 'Très léger',
    description: 'Infime profondeur naturelle, garde presque toute votre voix',
    defaultPitchSemitones: -0.7,
    lowCutHz: 60,
    lowShelfHz: 170,
    lowShelfGainDb: 2.2,
    midHz: 2600,
    midGainDb: 1.5,
    midQ: 1.0,
    highShelfHz: 7000,
    highShelfGainDb: 0.6,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.2,
  },
  {
    id: 'gentle_grave_9',
    category: 'gentle_deep',
    label: 'Chaleur discrète',
    shortLabel: 'Chaleur',
    description: 'Subtile rondeur grave sans alourdir la prononciation',
    defaultPitchSemitones: -0.9,
    lowCutHz: 58,
    lowShelfHz: 185,
    lowShelfGainDb: 2.8,
    midHz: 2800,
    midGainDb: 1.8,
    midQ: 1.0,
    highShelfHz: 7200,
    highShelfGainDb: 0.8,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.22,
    warmth: 0.06,
  },
  {
    id: 'gentle_grave_4',
    category: 'gentle_deep',
    label: 'Grave velours',
    shortLabel: 'Velours',
    description: 'Timbre doux et soyeux dans les bas-médiums',
    defaultPitchSemitones: -1.2,
    lowCutHz: 52,
    lowShelfHz: 160,
    lowShelfGainDb: 3.6,
    midHz: 2300,
    midGainDb: 1.4,
    midQ: 0.9,
    highShelfHz: 6200,
    highShelfGainDb: -0.6,
    reverbMix: 0.04,
    reverbDecaySec: 0.35,
    compDrive: 0.28,
    warmth: 0.14,
  },
  {
    id: 'gentle_grave_8',
    category: 'gentle_deep',
    label: 'Grave clair HD',
    shortLabel: 'Grave HD',
    description: 'Grave modéré avec diction cristalline pour les explications',
    defaultPitchSemitones: -1.5,
    lowCutHz: 65,
    lowShelfHz: 155,
    lowShelfGainDb: 3.2,
    midHz: 3100,
    midGainDb: 3.2,
    midQ: 1.05,
    highShelfHz: 7800,
    highShelfGainDb: 1.6,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.3,
  },
  {
    id: 'gentle_grave_6',
    category: 'gentle_deep',
    label: 'Rappel nocturne',
    shortLabel: 'Nocturne',
    description: 'Voix apaisante et posée pour rappels spirituels calmes',
    defaultPitchSemitones: -1.6,
    lowCutHz: 52,
    lowShelfHz: 155,
    lowShelfGainDb: 3.8,
    midHz: 2150,
    midGainDb: 1.2,
    midQ: 0.9,
    highShelfHz: 5800,
    highShelfGainDb: -1.0,
    reverbMix: 0.09,
    reverbDecaySec: 0.55,
    compDrive: 0.24,
    warmth: 0.1,
  },
  {
    id: 'gentle_grave_3',
    category: 'gentle_deep',
    label: 'Grave posé',
    shortLabel: 'Posé',
    description: 'Assise vocale équilibrée, naturelle et chaleureuse',
    defaultPitchSemitones: -1.8,
    lowCutHz: 50,
    lowShelfHz: 150,
    lowShelfGainDb: 4.0,
    midHz: 2450,
    midGainDb: 2.0,
    midQ: 0.95,
    highShelfHz: 6500,
    highShelfGainDb: 0,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.28,
    warmth: 0.1,
  },
  {
    id: 'gentle_grave_7',
    category: 'gentle_deep',
    label: 'Conteur sage',
    shortLabel: 'Conteur',
    description: 'Narration fluide, grave modéré et présence accueillante',
    defaultPitchSemitones: -2.0,
    lowCutHz: 54,
    lowShelfHz: 155,
    lowShelfGainDb: 4.2,
    midHz: 2650,
    midGainDb: 2.4,
    midQ: 0.95,
    highShelfHz: 6900,
    highShelfGainDb: 0.5,
    reverbMix: 0.05,
    reverbDecaySec: 0.4,
    compDrive: 0.3,
    warmth: 0.12,
  },
  {
    id: 'gentle_grave_5',
    category: 'gentle_deep',
    label: 'Baryton naturel',
    shortLabel: 'Baryton',
    description: 'Voix grave maîtrisée, claire et jamais exagérée',
    defaultPitchSemitones: -2.2,
    lowCutHz: 50,
    lowShelfHz: 145,
    lowShelfGainDb: 4.4,
    midHz: 2500,
    midGainDb: 2.1,
    midQ: 0.95,
    highShelfHz: 6600,
    highShelfGainDb: -0.4,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.3,
    warmth: 0.1,
  },
  {
    id: 'gentle_grave_10',
    category: 'gentle_deep',
    label: 'Grave modéré',
    shortLabel: 'Modéré',
    description: 'Profondeur bien marquée tout en restant réaliste',
    defaultPitchSemitones: -2.5,
    lowCutHz: 48,
    lowShelfHz: 145,
    lowShelfGainDb: 4.8,
    midHz: 2400,
    midGainDb: 2.0,
    midQ: 0.9,
    highShelfHz: 6400,
    highShelfGainDb: -0.6,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.32,
    warmth: 0.12,
  },

  // === GRAVE PROFOND & CINÉMA (9 modèles) ===
  {
    id: 'real_cinematic_narrator',
    category: 'deep_cinema',
    label: 'Narrateur Studio Réaliste',
    shortLabel: 'Narrateur HD',
    description: 'Assise thoracique organique, chaleur analogique et diction studio soyeuse',
    defaultPitchSemitones: -3.0,
    lowCutHz: 48,
    lowShelfHz: 132,
    lowShelfGainDb: 4.5,
    midHz: 2350,
    midGainDb: 2.2,
    midQ: 0.95,
    presenceHz: 4900,
    presenceGainDb: 1.5,
    presenceQ: 1.0,
    highShelfHz: 8500,
    highShelfGainDb: 0.8,
    reverbMix: 0.06,
    reverbDecaySec: 0.42,
    compDrive: 0.38,
    warmth: 0.16,
    formantRealism: 0.95,
  },
  {
    id: 'deep_baritone',
    category: 'deep_cinema',
    label: 'Baryton puissant',
    shortLabel: 'Baryton+',
    description: 'Voix grave charpentée avec belle assise thoracique',
    defaultPitchSemitones: -3.2,
    lowCutHz: 45,
    lowShelfHz: 140,
    lowShelfGainDb: 5.2,
    midHz: 2300,
    midGainDb: 2.0,
    midQ: 0.9,
    highShelfHz: 6000,
    highShelfGainDb: -1.0,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.32,
    warmth: 0.14,
  },
  {
    id: 'deep_bass',
    category: 'deep_cinema',
    label: 'Voix grave',
    shortLabel: 'Grave',
    description: 'Timbre grave posé et profond sans ralentir la parole',
    defaultPitchSemitones: -3.5,
    lowCutHz: 45,
    lowShelfHz: 145,
    lowShelfGainDb: 5.5,
    midHz: 2200,
    midGainDb: 1.8,
    midQ: 0.9,
    highShelfHz: 5800,
    highShelfGainDb: -1.5,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.28,
  },
  {
    id: 'deep_narrator',
    category: 'deep_cinema',
    label: 'Narrateur solennel',
    shortLabel: 'Solennel',
    description: 'Voix grave documentaire pour récits historiques',
    defaultPitchSemitones: -4.2,
    lowCutHz: 42,
    lowShelfHz: 135,
    lowShelfGainDb: 6.0,
    midHz: 2100,
    midGainDb: 1.8,
    midQ: 0.9,
    highShelfHz: 5600,
    highShelfGainDb: -1.8,
    reverbMix: 0.06,
    reverbDecaySec: 0.45,
    compDrive: 0.34,
    warmth: 0.14,
  },
  {
    id: 'deep_shadow',
    category: 'deep_cinema',
    label: 'Voix sombre feutrée',
    shortLabel: 'Sombre',
    description: 'Grave doux aux aigus atténués pour ambiance grave',
    defaultPitchSemitones: -4.5,
    lowCutHz: 48,
    lowShelfHz: 130,
    lowShelfGainDb: 5.8,
    midHz: 1600,
    midGainDb: -1.2,
    midQ: 0.85,
    highShelfHz: 4200,
    highShelfGainDb: -4.5,
    highCutHz: 4600,
    reverbMix: 0.12,
    reverbDecaySec: 0.6,
    compDrive: 0.36,
    warmth: 0.16,
  },
  {
    id: 'anonymous',
    category: 'deep_cinema',
    label: 'Grave anonyme',
    shortLabel: 'Anonyme',
    description: 'Voix grave masquée et feutrée pour témoignage discret',
    defaultPitchSemitones: -5.0,
    lowCutHz: 75,
    lowShelfHz: 135,
    lowShelfGainDb: 5.0,
    midHz: 1400,
    midGainDb: -2.0,
    midQ: 0.8,
    highShelfHz: 3600,
    highShelfGainDb: -6.0,
    highCutHz: 3400,
    reverbMix: 0.1,
    reverbDecaySec: 0.35,
    compDrive: 0.4,
  },
  {
    id: 'deep_epic',
    category: 'deep_cinema',
    label: 'Bande-annonce épique',
    shortLabel: 'Épique',
    description: 'Grave puissant et compressé façon trailer cinéma',
    defaultPitchSemitones: -5.2,
    lowCutHz: 40,
    lowShelfHz: 125,
    lowShelfGainDb: 6.8,
    midHz: 2400,
    midGainDb: 2.5,
    midQ: 0.95,
    highShelfHz: 5500,
    highShelfGainDb: -1.2,
    reverbMix: 0.12,
    reverbDecaySec: 0.65,
    compDrive: 0.46,
    warmth: 0.18,
  },
  {
    id: 'ultra_deep',
    category: 'deep_cinema',
    label: 'Grave Cinéma',
    shortLabel: 'Cinéma',
    description: 'Voix très grave de narrateur puissant et solennel',
    defaultPitchSemitones: -6.0,
    lowCutHz: 40,
    lowShelfHz: 120,
    lowShelfGainDb: 7.2,
    midHz: 1850,
    midGainDb: 1.5,
    midQ: 0.85,
    highShelfHz: 4800,
    highShelfGainDb: -3.0,
    reverbMix: 0.08,
    reverbDecaySec: 0.45,
    compDrive: 0.36,
  },
  {
    id: 'deep_abyss',
    category: 'deep_cinema',
    label: 'Grave abyssal',
    shortLabel: 'Abyssal',
    description: 'Extrême profondeur caverneuse et dramatique',
    defaultPitchSemitones: -7.2,
    lowCutHz: 38,
    lowShelfHz: 110,
    lowShelfGainDb: 7.5,
    midHz: 1500,
    midGainDb: 0.8,
    midQ: 0.85,
    highShelfHz: 4000,
    highShelfGainDb: -4.2,
    reverbMix: 0.18,
    reverbDecaySec: 0.85,
    compDrive: 0.42,
    warmth: 0.2,
  },

  // === GRAVE MYSTÉRIEUX & EFFETS SOUND (15 modèles) ===
  {
    id: 'real_mystery_storyteller',
    category: 'mystery_fx',
    label: 'Conteur Mystérieux Réaliste',
    shortLabel: 'Mystère HD',
    description: 'Voix grave énigmatique réaliste, infra-basse vocale propre et salle sombre diffuse',
    defaultPitchSemitones: -2.4,
    lowCutHz: 46,
    lowShelfHz: 138,
    lowShelfGainDb: 4.2,
    midHz: 2250,
    midGainDb: 1.8,
    midQ: 0.9,
    presenceHz: 4400,
    presenceGainDb: 0.9,
    presenceQ: 1.0,
    highShelfHz: 6200,
    highShelfGainDb: -1.4,
    reverbMix: 0.28,
    reverbDecaySec: 1.35,
    echoMix: 0.14,
    echoDelayMs: 265,
    echoFeedback: 0.28,
    compDrive: 0.34,
    warmth: 0.16,
    subOctaveMix: 0.22,
    formantRealism: 0.9,
  },
  {
    id: 'mystery_grave',
    category: 'mystery_fx',
    label: 'Grave mystérieux',
    shortLabel: 'Mystérieux',
    description: 'Voix grave énigmatique avec infra-basse et écho sombre profond',
    defaultPitchSemitones: -2.8,
    lowCutHz: 42,
    lowShelfHz: 140,
    lowShelfGainDb: 4.8,
    midHz: 2150,
    midGainDb: 1.4,
    midQ: 0.9,
    highShelfHz: 5200,
    highShelfGainDb: -2.2,
    reverbMix: 0.36,
    reverbDecaySec: 1.55,
    echoMix: 0.24,
    echoDelayMs: 290,
    echoFeedback: 0.34,
    compDrive: 0.34,
    warmth: 0.16,
    chorusMix: 0.16,
    subOctaveMix: 0.26,
  },
  {
    id: 'mystery_dark_tale',
    category: 'mystery_fx',
    label: 'Mystère & Légende',
    shortLabel: 'Légende',
    description: 'Narration mystérieuse de récit ancien avec aura dramatique',
    defaultPitchSemitones: -2.0,
    lowCutHz: 48,
    lowShelfHz: 148,
    lowShelfGainDb: 4.2,
    midHz: 2350,
    midGainDb: 1.8,
    midQ: 0.95,
    highShelfHz: 5800,
    highShelfGainDb: -1.4,
    reverbMix: 0.3,
    reverbDecaySec: 1.3,
    echoMix: 0.18,
    echoDelayMs: 220,
    echoFeedback: 0.26,
    compDrive: 0.32,
    warmth: 0.14,
    subOctaveMix: 0.2,
    tremoloHz: 2.2,
    tremoloDepth: 0.08,
  },
  {
    id: 'mystery_whisper_shadow',
    category: 'mystery_fx',
    label: 'Chuchotement mystérieux',
    shortLabel: 'Souffle FX',
    description: 'Souffle énigmatique dédoublé avec réverbération nocturne',
    defaultPitchSemitones: -1.5,
    lowCutHz: 135,
    lowShelfHz: 185,
    lowShelfGainDb: -1.2,
    midHz: 2800,
    midGainDb: 3.6,
    midQ: 1.0,
    highShelfHz: 6800,
    highShelfGainDb: 2.4,
    reverbMix: 0.32,
    reverbDecaySec: 1.2,
    echoMix: 0.28,
    echoDelayMs: 210,
    echoFeedback: 0.32,
    compDrive: 0.42,
    chorusMix: 0.24,
  },
  {
    id: 'mystery_cavern',
    category: 'mystery_fx',
    label: 'Grotte / Caverne sombre',
    shortLabel: 'Caverne',
    description: 'Voix grave résonnant dans une caverne souterraine profonde',
    defaultPitchSemitones: -3.6,
    lowCutHz: 42,
    lowShelfHz: 130,
    lowShelfGainDb: 5.2,
    midHz: 1900,
    midGainDb: 1.0,
    midQ: 0.85,
    highShelfHz: 4600,
    highShelfGainDb: -2.8,
    highCutHz: 4800,
    reverbMix: 0.48,
    reverbDecaySec: 2.1,
    echoMix: 0.42,
    echoDelayMs: 340,
    echoFeedback: 0.48,
    compDrive: 0.34,
    subOctaveMix: 0.22,
  },
  {
    id: 'mystery_abyss_oracle',
    category: 'mystery_fx',
    label: 'Oracle / Prophétie',
    shortLabel: 'Oracle',
    description: 'Voix solennelle d’outre-monde avec double timbre puissant',
    defaultPitchSemitones: -4.2,
    lowCutHz: 40,
    lowShelfHz: 130,
    lowShelfGainDb: 5.8,
    midHz: 2100,
    midGainDb: 1.8,
    midQ: 0.9,
    highShelfHz: 5200,
    highShelfGainDb: -2.0,
    reverbMix: 0.44,
    reverbDecaySec: 1.85,
    echoMix: 0.26,
    echoDelayMs: 310,
    echoFeedback: 0.36,
    compDrive: 0.38,
    warmth: 0.16,
    chorusMix: 0.22,
    subOctaveMix: 0.32,
  },
  {
    id: 'fx_titan_giant',
    category: 'mystery_fx',
    label: 'Titan / Géant',
    shortLabel: 'Titan',
    description: 'Voix colossale ultra-grave à double octave monumentale',
    defaultPitchSemitones: -6.2,
    lowCutHz: 36,
    lowShelfHz: 115,
    lowShelfGainDb: 6.8,
    midHz: 1700,
    midGainDb: 1.5,
    midQ: 0.85,
    highShelfHz: 4400,
    highShelfGainDb: -3.2,
    reverbMix: 0.28,
    reverbDecaySec: 1.1,
    compDrive: 0.48,
    warmth: 0.24,
    subOctaveMix: 0.38,
  },
  {
    id: 'fx_spectral_ghost',
    category: 'mystery_fx',
    label: 'Voix spectrale / Esprit',
    shortLabel: 'Spectrale',
    description: 'Effet fantôme éthéré avec oscillation mystérieuse et traîne spatiale',
    defaultPitchSemitones: -1.2,
    lowCutHz: 75,
    lowShelfHz: 155,
    lowShelfGainDb: 1.6,
    midHz: 2450,
    midGainDb: 2.0,
    midQ: 0.95,
    highShelfHz: 6600,
    highShelfGainDb: 0.8,
    reverbMix: 0.46,
    reverbDecaySec: 1.95,
    echoMix: 0.34,
    echoDelayMs: 240,
    echoFeedback: 0.44,
    compDrive: 0.28,
    chorusMix: 0.38,
    tremoloHz: 4.6,
    tremoloDepth: 0.24,
  },
  {
    id: 'fx_cosmic_space',
    category: 'mystery_fx',
    label: 'Cosmos / Espace infini',
    shortLabel: 'Cosmos',
    description: 'Immersion spatiale cosmique avec longs échos stellaires',
    defaultPitchSemitones: -1.8,
    lowCutHz: 55,
    lowShelfHz: 145,
    lowShelfGainDb: 3.4,
    midHz: 2300,
    midGainDb: 1.6,
    midQ: 0.95,
    highShelfHz: 6200,
    highShelfGainDb: 0.4,
    reverbMix: 0.5,
    reverbDecaySec: 2.2,
    echoMix: 0.4,
    echoDelayMs: 390,
    echoFeedback: 0.5,
    compDrive: 0.3,
    chorusMix: 0.34,
    subOctaveMix: 0.18,
  },
  {
    id: 'fx_robot_ia',
    category: 'mystery_fx',
    label: 'Robot / IA Futuriste',
    shortLabel: 'Robot IA',
    description: 'Modulation synthétique vocodeur IA pour voix robotique nette',
    defaultPitchSemitones: -1.5,
    lowCutHz: 95,
    lowShelfHz: 180,
    lowShelfGainDb: 1.4,
    midHz: 2300,
    midGainDb: 3.8,
    midQ: 1.1,
    highShelfHz: 6200,
    highShelfGainDb: 1.5,
    reverbMix: 0.08,
    reverbDecaySec: 0.35,
    echoMix: 0.16,
    echoDelayMs: 85,
    echoFeedback: 0.22,
    compDrive: 0.48,
    warmth: 0.16,
    metallicHz: 68,
    metallicMix: 0.42,
  },
  {
    id: 'fx_cyber_android',
    category: 'mystery_fx',
    label: 'Androïde Cybernétique',
    shortLabel: 'Cyber',
    description: 'Voix grave métallique futuriste de synthèse cybernétique',
    defaultPitchSemitones: -3.0,
    lowCutHz: 75,
    lowShelfHz: 155,
    lowShelfGainDb: 3.6,
    midHz: 2100,
    midGainDb: 3.2,
    midQ: 1.05,
    highShelfHz: 5600,
    highShelfGainDb: 0.8,
    reverbMix: 0.14,
    reverbDecaySec: 0.55,
    compDrive: 0.44,
    warmth: 0.18,
    chorusMix: 0.2,
    subOctaveMix: 0.18,
    metallicHz: 42,
    metallicMix: 0.36,
  },
  {
    id: 'fx_horror_demon',
    category: 'mystery_fx',
    label: 'Ombre inquiétante',
    shortLabel: 'Suspense',
    description: 'Effet sound sombre et frissonnant pour suspense ou récit intense',
    defaultPitchSemitones: -5.4,
    lowCutHz: 42,
    lowShelfHz: 125,
    lowShelfGainDb: 6.2,
    midHz: 1650,
    midGainDb: 1.4,
    midQ: 0.9,
    highShelfHz: 4200,
    highShelfGainDb: -3.6,
    reverbMix: 0.38,
    reverbDecaySec: 1.5,
    compDrive: 0.44,
    warmth: 0.26,
    subOctaveMix: 0.36,
    tremoloHz: 6.2,
    tremoloDepth: 0.16,
    metallicHz: 26,
    metallicMix: 0.24,
  },
  {
    id: 'fx_radio_dispatch',
    category: 'mystery_fx',
    label: 'Intercom / Cockpit',
    shortLabel: 'Intercom',
    description: 'Effet sound radio de bord / mission avec léger écho cabine',
    defaultPitchSemitones: -0.6,
    lowCutHz: 360,
    lowShelfHz: 380,
    lowShelfGainDb: -5.0,
    midHz: 1750,
    midGainDb: 5.8,
    midQ: 1.2,
    highShelfHz: 3200,
    highShelfGainDb: -4.8,
    highCutHz: 3200,
    reverbMix: 0.08,
    reverbDecaySec: 0.35,
    echoMix: 0.22,
    echoDelayMs: 110,
    echoFeedback: 0.25,
    compDrive: 0.52,
    warmth: 0.28,
    metallicHz: 140,
    metallicMix: 0.08,
  },
  {
    id: 'fx_underwater_dream',
    category: 'mystery_fx',
    label: 'Sous l’eau / Rêve',
    shortLabel: 'Onirique',
    description: 'Son immergé doux et onirique façon souvenir ou rêve',
    defaultPitchSemitones: -1.0,
    lowCutHz: 55,
    lowShelfHz: 165,
    lowShelfGainDb: 4.2,
    midHz: 950,
    midGainDb: -1.2,
    midQ: 0.85,
    highShelfHz: 2200,
    highShelfGainDb: -6.5,
    highCutHz: 1350,
    reverbMix: 0.42,
    reverbDecaySec: 1.5,
    compDrive: 0.28,
    chorusMix: 0.36,
    tremoloHz: 2.8,
    tremoloDepth: 0.18,
  },
  {
    id: 'fx_time_warp',
    category: 'mystery_fx',
    label: 'Distorsion temporelle',
    shortLabel: 'Temporel',
    description: 'Effet sound vibrant et déphasé avec rebond psychédélique',
    defaultPitchSemitones: -2.4,
    lowCutHz: 60,
    lowShelfHz: 155,
    lowShelfGainDb: 3.4,
    midHz: 2400,
    midGainDb: 2.2,
    midQ: 1.0,
    highShelfHz: 6200,
    highShelfGainDb: 0.6,
    reverbMix: 0.3,
    reverbDecaySec: 1.2,
    echoMix: 0.38,
    echoDelayMs: 175,
    echoFeedback: 0.45,
    compDrive: 0.34,
    chorusMix: 0.42,
    tremoloHz: 5.2,
    tremoloDepth: 0.28,
  },

  // === STUDIO, RADIO & NATUREL (18 modèles) ===
  {
    id: 'real_studio_neumann',
    category: 'studio_radio',
    label: 'Micro Studio U87 Réaliste',
    shortLabel: 'Studio U87',
    description: 'Couleur de grand micro à lampe studio : médiums soyeux, air pur et anti-sibilance',
    defaultPitchSemitones: 0,
    lowCutHz: 72,
    lowShelfHz: 155,
    lowShelfGainDb: 2.2,
    midHz: 2950,
    midGainDb: 2.4,
    midQ: 0.95,
    presenceHz: 5200,
    presenceGainDb: 1.4,
    presenceQ: 1.1,
    highShelfHz: 9500,
    highShelfGainDb: 2.2,
    reverbMix: 0.03,
    reverbDecaySec: 0.22,
    compDrive: 0.36,
    warmth: 0.14,
  },
  {
    id: 'real_intimate_whisper',
    category: 'studio_radio',
    label: 'Proximité Souffle Réaliste',
    shortLabel: 'Proximité',
    description: 'Voix intime très proche du micro avec chaleur veloutée et respiration naturelle',
    defaultPitchSemitones: -0.5,
    lowCutHz: 56,
    lowShelfHz: 145,
    lowShelfGainDb: 3.4,
    midHz: 2500,
    midGainDb: 1.6,
    midQ: 0.9,
    presenceHz: 6200,
    presenceGainDb: 1.4,
    presenceQ: 0.95,
    highShelfHz: 9600,
    highShelfGainDb: 2.0,
    reverbMix: 0.04,
    reverbDecaySec: 0.25,
    compDrive: 0.42,
    warmth: 0.12,
    formantRealism: 0.65,
  },
  {
    id: 'podcast_intimate',
    category: 'studio_radio',
    label: 'Podcast intime',
    shortLabel: 'Intime',
    description: 'Proche du micro, voix douce avec graves chaleureux',
    defaultPitchSemitones: -1.0,
    lowCutHz: 60,
    lowShelfHz: 150,
    lowShelfGainDb: 4.2,
    midHz: 2700,
    midGainDb: 2.2,
    midQ: 1.0,
    highShelfHz: 7500,
    highShelfGainDb: 1.5,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.38,
    warmth: 0.12,
  },
  {
    id: 'warm_radio',
    category: 'studio_radio',
    label: 'Podcast / Radio',
    shortLabel: 'Radio',
    description: 'Voix chaude, graves ronds et présence studio broadcast',
    defaultPitchSemitones: -1.5,
    lowCutHz: 65,
    lowShelfHz: 155,
    lowShelfGainDb: 4.5,
    midHz: 2900,
    midGainDb: 2.8,
    midQ: 1.0,
    highShelfHz: 7500,
    highShelfGainDb: 1.8,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.42,
  },
  {
    id: 'radio_fm',
    category: 'studio_radio',
    label: 'Animateur FM',
    shortLabel: 'FM',
    description: 'Dynamique radio énergique, percutante et brillante',
    defaultPitchSemitones: -0.8,
    lowCutHz: 75,
    lowShelfHz: 145,
    lowShelfGainDb: 3.8,
    midHz: 3100,
    midGainDb: 3.4,
    midQ: 1.05,
    highShelfHz: 8400,
    highShelfGainDb: 2.6,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.5,
    warmth: 0.14,
  },
  {
    id: 'broadcast_warm',
    category: 'studio_radio',
    label: 'Journal TV chaud',
    shortLabel: 'TV Chaud',
    description: 'Rendu présentateur télé équilibré et professionnel',
    defaultPitchSemitones: -1.1,
    lowCutHz: 70,
    lowShelfHz: 150,
    lowShelfGainDb: 3.4,
    midHz: 2800,
    midGainDb: 2.6,
    midQ: 1.0,
    presenceHz: 4800,
    presenceGainDb: 1.6,
    presenceQ: 1.1,
    highShelfHz: 8000,
    highShelfGainDb: 1.4,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.4,
  },
  {
    id: 'studio_clear',
    category: 'studio_radio',
    label: 'Voix claire Studio',
    shortLabel: 'Claire',
    description: 'Nettoie les bruits sourds et renforce l’intelligibilité',
    defaultPitchSemitones: 0,
    lowCutHz: 95,
    lowShelfHz: 180,
    lowShelfGainDb: -2.0,
    midHz: 3200,
    midGainDb: 4.2,
    midQ: 1.1,
    highShelfHz: 8200,
    highShelfGainDb: 3.0,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.35,
  },
  {
    id: 'studio_condenser',
    category: 'studio_radio',
    label: 'Micro condensateur',
    shortLabel: 'Condens.',
    description: 'Finesse studio et air cristallin dans les hautes fréquences',
    defaultPitchSemitones: 0,
    lowCutHz: 80,
    lowShelfHz: 165,
    lowShelfGainDb: 1.2,
    midHz: 3400,
    midGainDb: 2.5,
    midQ: 1.0,
    highShelfHz: 9000,
    highShelfGainDb: 3.6,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.3,
  },
  {
    id: 'asmr_close',
    category: 'studio_radio',
    label: 'ASMR / Proche',
    shortLabel: 'ASMR',
    description: 'Souffle intime, détails fins et compression douce',
    defaultPitchSemitones: -0.4,
    lowCutHz: 55,
    lowShelfHz: 150,
    lowShelfGainDb: 2.6,
    midHz: 3800,
    midGainDb: 2.2,
    midQ: 0.9,
    highShelfHz: 9200,
    highShelfGainDb: 4.0,
    reverbMix: 0.03,
    reverbDecaySec: 0.25,
    compDrive: 0.48,
    warmth: 0.08,
  },
  {
    id: 'conference_crisp',
    category: 'studio_radio',
    label: 'Conférence nette',
    shortLabel: 'Conférence',
    description: 'Réduit la résonance grave et détache chaque mot',
    defaultPitchSemitones: 0,
    lowCutHz: 110,
    lowShelfHz: 200,
    lowShelfGainDb: -2.6,
    midHz: 2950,
    midGainDb: 4.5,
    midQ: 1.15,
    highShelfHz: 7400,
    highShelfGainDb: 2.0,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.38,
  },
  {
    id: 'mic_podcast_pro',
    category: 'studio_radio',
    label: 'Micro Podcast Pro',
    shortLabel: 'Micro Pod',
    description: 'Son chaud proche du micro (SM7B), graves ronds et voix posée',
    defaultPitchSemitones: -0.8,
    lowCutHz: 60,
    lowShelfHz: 150,
    lowShelfGainDb: 4.4,
    midHz: 2800,
    midGainDb: 2.8,
    midQ: 1.0,
    presenceHz: 4800,
    presenceGainDb: 1.6,
    presenceQ: 1.0,
    highShelfHz: 8200,
    highShelfGainDb: 1.8,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.44,
    warmth: 0.14,
  },
  {
    id: 'mic_studio_hd',
    category: 'studio_radio',
    label: 'Micro Studio HD',
    shortLabel: 'Micro HD',
    description: 'Prise micro studio haute définition et diction cristalline',
    defaultPitchSemitones: 0,
    lowCutHz: 82,
    lowShelfHz: 165,
    lowShelfGainDb: 1.6,
    midHz: 3300,
    midGainDb: 3.2,
    midQ: 1.05,
    highShelfHz: 9000,
    highShelfGainDb: 3.2,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.34,
  },
  {
    id: 'mic_stage',
    category: 'studio_radio',
    label: 'Micro Scène / Live',
    shortLabel: 'Micro Scène',
    description: 'Micro dynamique de scène avec légère réverbération de salle',
    defaultPitchSemitones: -0.4,
    lowCutHz: 95,
    lowShelfHz: 175,
    lowShelfGainDb: 2.4,
    midHz: 2950,
    midGainDb: 3.6,
    midQ: 1.1,
    highShelfHz: 7500,
    highShelfGainDb: 1.8,
    reverbMix: 0.16,
    reverbDecaySec: 0.65,
    compDrive: 0.42,
    warmth: 0.1,
  },
  {
    id: 'mic_lavalier',
    category: 'studio_radio',
    label: 'Micro Cravate / Vlog',
    shortLabel: 'Micro Vlog',
    description: 'Voix naturelle, nette et dégraissée pour vidéos et vlogs',
    defaultPitchSemitones: 0,
    lowCutHz: 115,
    lowShelfHz: 195,
    lowShelfGainDb: -1.8,
    midHz: 3000,
    midGainDb: 3.4,
    midQ: 1.05,
    highShelfHz: 7800,
    highShelfGainDb: 2.2,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.36,
  },
  {
    id: 'mic_vintage',
    category: 'studio_radio',
    label: 'Micro Vintage 1950',
    shortLabel: 'Micro Rétro',
    description: 'Grain chaud rétro type micro radio classique d’époque',
    defaultPitchSemitones: -0.5,
    lowCutHz: 190,
    lowShelfHz: 240,
    lowShelfGainDb: -3.2,
    midHz: 1850,
    midGainDb: 4.8,
    midQ: 1.1,
    highShelfHz: 4200,
    highShelfGainDb: -4.2,
    highCutHz: 4600,
    reverbMix: 0.08,
    reverbDecaySec: 0.35,
    compDrive: 0.45,
    warmth: 0.28,
  },
  {
    id: 'mic_megaphone',
    category: 'studio_radio',
    label: 'Micro Mégaphone',
    shortLabel: 'Mégaphone',
    description: 'Effet haut-parleur / porte-voix percutant avec léger écho',
    defaultPitchSemitones: 0,
    lowCutHz: 380,
    lowShelfHz: 420,
    lowShelfGainDb: -5.5,
    midHz: 1900,
    midGainDb: 6.4,
    midQ: 1.25,
    highShelfHz: 3300,
    highShelfGainDb: -4.8,
    highCutHz: 3400,
    reverbMix: 0.08,
    reverbDecaySec: 0.4,
    echoMix: 0.2,
    echoDelayMs: 140,
    echoFeedback: 0.22,
    compDrive: 0.54,
    warmth: 0.32,
  },
  {
    id: 'mic_pa_hall',
    category: 'studio_radio',
    label: 'Micro Grande Salle',
    shortLabel: 'Micro Salle',
    description: 'Voix au micro projetée dans une grande salle avec léger écho',
    defaultPitchSemitones: -0.6,
    lowCutHz: 105,
    lowShelfHz: 180,
    lowShelfGainDb: 2.0,
    midHz: 2700,
    midGainDb: 3.8,
    midQ: 1.1,
    highShelfHz: 6800,
    highShelfGainDb: 1.2,
    reverbMix: 0.34,
    reverbDecaySec: 1.35,
    echoMix: 0.2,
    echoDelayMs: 185,
    echoFeedback: 0.24,
    compDrive: 0.4,
  },

  // === ÉCHO, GRANDE SALLE & MOSQUÉE (17 modèles) ===
  {
    id: 'real_mosque_natural',
    category: 'acoustic_echo',
    label: 'Mosquée Acoustique Réaliste',
    shortLabel: 'Mosquée HD',
    description: 'Réverbération naturelle de grande coupole avec pré-délai réaliste et air absorbé',
    defaultPitchSemitones: -1.0,
    lowCutHz: 62,
    lowShelfHz: 148,
    lowShelfGainDb: 3.0,
    midHz: 2450,
    midGainDb: 1.8,
    midQ: 0.95,
    presenceHz: 4700,
    presenceGainDb: 0.9,
    presenceQ: 1.0,
    highShelfHz: 6600,
    highShelfGainDb: -0.8,
    reverbMix: 0.34,
    reverbDecaySec: 1.45,
    compDrive: 0.28,
    warmth: 0.1,
    formantRealism: 0.85,
  },
  {
    id: 'echo_classic',
    category: 'acoustic_echo',
    label: 'Écho classique',
    shortLabel: 'Écho',
    description: 'Véritable écho net avec répétitions claires et espacées',
    defaultPitchSemitones: 0,
    lowCutHz: 75,
    lowShelfHz: 165,
    lowShelfGainDb: 1.0,
    midHz: 2600,
    midGainDb: 2.0,
    midQ: 1.0,
    highShelfHz: 6800,
    highShelfGainDb: 0.6,
    reverbMix: 0.1,
    reverbDecaySec: 0.45,
    echoMix: 0.36,
    echoDelayMs: 260,
    echoFeedback: 0.42,
    compDrive: 0.26,
  },
  {
    id: 'echo_slapback',
    category: 'acoustic_echo',
    label: 'Écho court (Slapback)',
    shortLabel: 'Écho court',
    description: 'Rebond rapide dynamique style studio et scène',
    defaultPitchSemitones: 0,
    lowCutHz: 75,
    lowShelfHz: 165,
    lowShelfGainDb: 1.4,
    midHz: 2750,
    midGainDb: 2.2,
    midQ: 1.0,
    highShelfHz: 7200,
    highShelfGainDb: 1.0,
    reverbMix: 0.08,
    reverbDecaySec: 0.35,
    echoMix: 0.34,
    echoDelayMs: 120,
    echoFeedback: 0.22,
    compDrive: 0.28,
  },
  {
    id: 'echo_double',
    category: 'acoustic_echo',
    label: 'Écho double stéréo',
    shortLabel: 'Double écho',
    description: 'Répétitions amples avec profondeur spatiale enveloppante',
    defaultPitchSemitones: -0.5,
    lowCutHz: 70,
    lowShelfHz: 160,
    lowShelfGainDb: 2.0,
    midHz: 2500,
    midGainDb: 1.8,
    midQ: 0.95,
    highShelfHz: 6500,
    highShelfGainDb: 0,
    reverbMix: 0.18,
    reverbDecaySec: 0.9,
    echoMix: 0.4,
    echoDelayMs: 320,
    echoFeedback: 0.46,
    compDrive: 0.26,
  },
  {
    id: 'echo_mountain',
    category: 'acoustic_echo',
    label: 'Écho Montagne / Vallée',
    shortLabel: 'Montagne',
    description: 'Longues répétitions lointaines en grand espace ouvert',
    defaultPitchSemitones: 0,
    lowCutHz: 80,
    lowShelfHz: 170,
    lowShelfGainDb: 1.2,
    midHz: 2400,
    midGainDb: 1.6,
    midQ: 0.95,
    highShelfHz: 6000,
    highShelfGainDb: -0.8,
    reverbMix: 0.22,
    reverbDecaySec: 1.2,
    echoMix: 0.46,
    echoDelayMs: 420,
    echoFeedback: 0.54,
    compDrive: 0.26,
  },
  {
    id: 'grand_hall',
    category: 'acoustic_echo',
    label: 'Grande salle',
    shortLabel: 'Gr. salle',
    description: 'Réverbération ample et majestueuse de très grande salle',
    defaultPitchSemitones: 0,
    lowCutHz: 70,
    lowShelfHz: 160,
    lowShelfGainDb: 2.2,
    midHz: 2450,
    midGainDb: 1.8,
    midQ: 0.95,
    highShelfHz: 6200,
    highShelfGainDb: -0.8,
    reverbMix: 0.42,
    reverbDecaySec: 1.75,
    compDrive: 0.24,
  },
  {
    id: 'cathedral_hall',
    category: 'acoustic_echo',
    label: 'Cathédrale / Nef géante',
    shortLabel: 'Cathédrale',
    description: 'Très grande salle profonde à résonance longue et solennelle',
    defaultPitchSemitones: -0.6,
    lowCutHz: 65,
    lowShelfHz: 155,
    lowShelfGainDb: 2.6,
    midHz: 2200,
    midGainDb: 1.4,
    midQ: 0.9,
    highShelfHz: 5600,
    highShelfGainDb: -1.4,
    reverbMix: 0.52,
    reverbDecaySec: 2.35,
    compDrive: 0.24,
  },
  {
    id: 'auditorium_hall',
    category: 'acoustic_echo',
    label: 'Auditorium / Conférence',
    shortLabel: 'Auditorium',
    description: 'Acoustique de grande salle claire, posée et équilibrée',
    defaultPitchSemitones: 0,
    lowCutHz: 85,
    lowShelfHz: 170,
    lowShelfGainDb: 1.2,
    midHz: 2700,
    midGainDb: 2.2,
    midQ: 1.0,
    highShelfHz: 6800,
    highShelfGainDb: 0.4,
    reverbMix: 0.28,
    reverbDecaySec: 1.05,
    compDrive: 0.26,
  },
  {
    id: 'small_room',
    category: 'acoustic_echo',
    label: 'Petite pièce',
    shortLabel: 'Pièce',
    description: 'Réverbération courte et naturelle d’intérieur ou bureau',
    defaultPitchSemitones: 0,
    lowCutHz: 75,
    lowShelfHz: 170,
    lowShelfGainDb: 1.0,
    midHz: 2550,
    midGainDb: 1.4,
    midQ: 1.0,
    highShelfHz: 6600,
    highShelfGainDb: 0.2,
    reverbMix: 0.18,
    reverbDecaySec: 0.45,
    compDrive: 0.22,
  },
  {
    id: 'deep_grand_hall',
    category: 'acoustic_echo',
    label: 'Grave doux + Grande salle',
    shortLabel: 'Grave Salle',
    description: 'Voix grave posée (-1,4 st) dans une grande salle ample',
    defaultPitchSemitones: -1.4,
    lowCutHz: 58,
    lowShelfHz: 155,
    lowShelfGainDb: 3.4,
    midHz: 2450,
    midGainDb: 2.0,
    midQ: 0.95,
    highShelfHz: 6200,
    highShelfGainDb: -0.8,
    reverbMix: 0.4,
    reverbDecaySec: 1.7,
    compDrive: 0.26,
    warmth: 0.08,
  },
  {
    id: 'deep_echo',
    category: 'acoustic_echo',
    label: 'Grave doux + Écho',
    shortLabel: 'Grave Écho',
    description: 'Voix grave posée (-1,4 st) avec écho spacieux et net',
    defaultPitchSemitones: -1.4,
    lowCutHz: 60,
    lowShelfHz: 160,
    lowShelfGainDb: 3.4,
    midHz: 2550,
    midGainDb: 2.2,
    midQ: 0.95,
    highShelfHz: 6500,
    highShelfGainDb: 0,
    reverbMix: 0.16,
    reverbDecaySec: 0.75,
    echoMix: 0.35,
    echoDelayMs: 270,
    echoFeedback: 0.38,
    compDrive: 0.26,
    warmth: 0.08,
  },
  {
    id: 'mosque_echo',
    category: 'acoustic_echo',
    label: 'Mosquée / Écho sacré',
    shortLabel: 'Mosquée',
    description: 'Profondeur douce avec réverbération acoustique ample',
    defaultPitchSemitones: -1.2,
    lowCutHz: 60,
    lowShelfHz: 150,
    lowShelfGainDb: 3.2,
    midHz: 2400,
    midGainDb: 1.5,
    midQ: 0.9,
    highShelfHz: 6000,
    highShelfGainDb: -1.2,
    reverbMix: 0.32,
    reverbDecaySec: 1.2,
    compDrive: 0.24,
  },
  {
    id: 'grand_mosque',
    category: 'acoustic_echo',
    label: 'Grande Mosquée',
    shortLabel: 'Gr.Mosquée',
    description: 'Réverbération majestueuse de grande nef avec grave doux',
    defaultPitchSemitones: -1.6,
    lowCutHz: 55,
    lowShelfHz: 145,
    lowShelfGainDb: 3.8,
    midHz: 2250,
    midGainDb: 1.8,
    midQ: 0.9,
    highShelfHz: 5600,
    highShelfGainDb: -1.6,
    reverbMix: 0.44,
    reverbDecaySec: 1.65,
    compDrive: 0.26,
  },
  {
    id: 'sacred_dome',
    category: 'acoustic_echo',
    label: 'Dôme résonant',
    shortLabel: 'Dôme',
    description: 'Coupole chaleureuse et aérienne sans dénaturer la voix',
    defaultPitchSemitones: -0.8,
    lowCutHz: 65,
    lowShelfHz: 160,
    lowShelfGainDb: 2.6,
    midHz: 2600,
    midGainDb: 2.0,
    midQ: 1.0,
    highShelfHz: 6500,
    highShelfGainDb: -0.5,
    reverbMix: 0.34,
    reverbDecaySec: 1.35,
    compDrive: 0.22,
  },
  {
    id: 'wood_hall',
    category: 'acoustic_echo',
    label: 'Salle boisée',
    shortLabel: 'Salle bois',
    description: 'Acoustique naturelle chaleureuse type auditorium en bois',
    defaultPitchSemitones: -0.5,
    lowCutHz: 65,
    lowShelfHz: 175,
    lowShelfGainDb: 2.5,
    midHz: 2400,
    midGainDb: 1.4,
    midQ: 0.95,
    highShelfHz: 5800,
    highShelfGainDb: -1.2,
    reverbMix: 0.22,
    reverbDecaySec: 0.75,
    compDrive: 0.24,
    warmth: 0.08,
  },
  {
    id: 'gentle_reverb',
    category: 'acoustic_echo',
    label: 'Écho doux',
    shortLabel: 'Écho doux',
    description: 'Légère aura spatiale qui embellit sans masquer les mots',
    defaultPitchSemitones: 0,
    lowCutHz: 75,
    lowShelfHz: 165,
    lowShelfGainDb: 1.2,
    midHz: 2700,
    midGainDb: 1.6,
    midQ: 1.0,
    highShelfHz: 6800,
    highShelfGainDb: 0.6,
    reverbMix: 0.18,
    reverbDecaySec: 0.65,
    compDrive: 0.22,
  },
  {
    id: 'canyon_echo',
    category: 'acoustic_echo',
    label: 'Horizon lointain',
    shortLabel: 'Horizon',
    description: 'Voix grave ample avec écho ouvert grand espace',
    defaultPitchSemitones: -2.0,
    lowCutHz: 55,
    lowShelfHz: 145,
    lowShelfGainDb: 4.0,
    midHz: 2100,
    midGainDb: 1.2,
    midQ: 0.85,
    highShelfHz: 5200,
    highShelfGainDb: -2.0,
    reverbMix: 0.36,
    reverbDecaySec: 1.45,
    echoMix: 0.34,
    echoDelayMs: 360,
    echoFeedback: 0.42,
    compDrive: 0.28,
  },

  // === AIGUË & EFFETS CRÉATIFS (7 modèles) ===
  {
    id: 'bright_light',
    category: 'bright_creative',
    label: 'Douceur légère (+1.5)',
    shortLabel: 'Léger +',
    description: 'Voix légèrement éclaircie et adoucie avec naturel',
    defaultPitchSemitones: 1.5,
    lowCutHz: 95,
    lowShelfHz: 165,
    lowShelfGainDb: -1.5,
    midHz: 2900,
    midGainDb: 2.0,
    midQ: 1.0,
    highShelfHz: 7200,
    highShelfGainDb: 1.6,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.2,
  },
  {
    id: 'bright_crystal',
    category: 'bright_creative',
    label: 'Voix cristalline',
    shortLabel: 'Cristal',
    description: 'Éclat lumineux, léger et très articulé',
    defaultPitchSemitones: 2.4,
    lowCutHz: 100,
    lowShelfHz: 160,
    lowShelfGainDb: -2.0,
    midHz: 3200,
    midGainDb: 2.6,
    midQ: 1.05,
    highShelfHz: 7800,
    highShelfGainDb: 2.6,
    reverbMix: 0.05,
    reverbDecaySec: 0.35,
    compDrive: 0.24,
  },
  {
    id: 'bright_high',
    category: 'bright_creative',
    label: 'Voix aiguë / Douce',
    shortLabel: 'Aiguë',
    description: 'Timbre plus haut, léger et cristallin',
    defaultPitchSemitones: 3.5,
    lowCutHz: 105,
    lowShelfHz: 160,
    lowShelfGainDb: -2.5,
    midHz: 3100,
    midGainDb: 2.5,
    midQ: 1.0,
    highShelfHz: 7200,
    highShelfGainDb: 2.2,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.22,
  },
  {
    id: 'young_storyteller',
    category: 'bright_creative',
    label: 'Jeune narrateur',
    shortLabel: 'Jeune',
    description: 'Voix plus juvénile et dynamique (+4,8 st)',
    defaultPitchSemitones: 4.8,
    lowCutHz: 120,
    lowShelfHz: 180,
    lowShelfGainDb: -3.2,
    midHz: 3300,
    midGainDb: 2.8,
    midQ: 1.0,
    highShelfHz: 7600,
    highShelfGainDb: 2.4,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.26,
  },
  {
    id: 'retro_phone',
    category: 'bright_creative',
    label: 'Téléphone rétro',
    shortLabel: 'Téléphone',
    description: 'Grain vintage filtré façon appel téléphonique classique',
    defaultPitchSemitones: 0,
    lowCutHz: 340,
    lowShelfHz: 360,
    lowShelfGainDb: -5.0,
    midHz: 1650,
    midGainDb: 5.5,
    midQ: 1.15,
    highShelfHz: 3100,
    highShelfGainDb: -5.5,
    highCutHz: 3100,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.45,
    warmth: 0.24,
  },
  {
    id: 'walkie_talkie',
    category: 'bright_creative',
    label: 'Radio talkie-walkie',
    shortLabel: 'Talkie',
    description: 'Bande radio serrée avec saturation légère réaliste',
    defaultPitchSemitones: 0.5,
    lowCutHz: 420,
    lowShelfHz: 450,
    lowShelfGainDb: -6.0,
    midHz: 1950,
    midGainDb: 6.2,
    midQ: 1.25,
    highShelfHz: 2900,
    highShelfGainDb: -6.0,
    highCutHz: 2850,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.55,
    warmth: 0.34,
  },
  {
    id: 'celestial_chorus',
    category: 'bright_creative',
    label: 'Voix céleste (Chorus)',
    shortLabel: 'Céleste',
    description: 'Dédoublement doux stéréo avec réverbération aérienne',
    defaultPitchSemitones: 1.0,
    lowCutHz: 75,
    lowShelfHz: 160,
    lowShelfGainDb: 1.0,
    midHz: 2800,
    midGainDb: 2.0,
    midQ: 0.95,
    highShelfHz: 7400,
    highShelfGainDb: 2.2,
    reverbMix: 0.28,
    reverbDecaySec: 1.0,
    compDrive: 0.25,
    chorusMix: 0.32,
  },
];

export function normalizeVoiceEffectPresetId(id?: string | null): VoiceEffectPresetId {
  if (id && VOICE_EFFECT_PRESETS.some((p) => p.id === id)) {
    return id as VoiceEffectPresetId;
  }
  return 'original';
}

export function getVoiceEffectPreset(id?: string | null): VoiceEffectPreset {
  const norm = normalizeVoiceEffectPresetId(id);
  return VOICE_EFFECT_PRESETS.find((p) => p.id === norm) || VOICE_EFFECT_PRESETS[0];
}

export function clampVoicePitchSemitones(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(-10, Math.min(10, Number(val.toFixed(1))));
}

export function resolveEffectiveVoicePitchSemitones(
  presetId?: string | null,
  customPitchSemitones?: number | null
): number {
  if (typeof customPitchSemitones === 'number' && Number.isFinite(customPitchSemitones)) {
    return clampVoicePitchSemitones(customPitchSemitones);
  }
  return getVoiceEffectPreset(presetId).defaultPitchSemitones;
}

export function isVoiceEffectNeutral(
  presetId?: string | null,
  customPitchSemitones?: number | null
): boolean {
  const norm = normalizeVoiceEffectPresetId(presetId);
  const effPitch = resolveEffectiveVoicePitchSemitones(norm, customPitchSemitones);
  return norm === 'original' && Math.abs(effPitch) < 0.05;
}

interface BiquadCoeffs {
  b0: number;
  b1: number;
  b2: number;
  a1: number;
  a2: number;
}

function makeHighPassCoeffs(sampleRate: number, freqHz: number, q = 0.7071): BiquadCoeffs {
  const w0 = (2 * Math.PI * Math.min(freqHz, sampleRate * 0.45)) / sampleRate;
  const cosW0 = Math.cos(w0);
  const alpha = Math.sin(w0) / (2 * q);
  const a0 = 1 + alpha;
  return {
    b0: (1 + cosW0) / 2 / a0,
    b1: -(1 + cosW0) / a0,
    b2: (1 + cosW0) / 2 / a0,
    a1: (-2 * cosW0) / a0,
    a2: (1 - alpha) / a0,
  };
}

function makeLowPassCoeffs(sampleRate: number, freqHz: number, q = 0.7071): BiquadCoeffs {
  const w0 = (2 * Math.PI * Math.min(freqHz, sampleRate * 0.45)) / sampleRate;
  const cosW0 = Math.cos(w0);
  const alpha = Math.sin(w0) / (2 * q);
  const a0 = 1 + alpha;
  return {
    b0: (1 - cosW0) / 2 / a0,
    b1: (1 - cosW0) / a0,
    b2: (1 - cosW0) / 2 / a0,
    a1: (-2 * cosW0) / a0,
    a2: (1 - alpha) / a0,
  };
}

function makeLowShelfCoeffs(sampleRate: number, freqHz: number, gainDb: number): BiquadCoeffs {
  const A = Math.pow(10, gainDb / 40);
  const w0 = (2 * Math.PI * Math.min(freqHz, sampleRate * 0.45)) / sampleRate;
  const cosW0 = Math.cos(w0);
  const sinW0 = Math.sin(w0);
  const alpha = (sinW0 / 2) * Math.sqrt(2);
  const twoSqrtAAlpha = 2 * Math.sqrt(A) * alpha;
  const a0 = A + 1 + (A - 1) * cosW0 + twoSqrtAAlpha;
  return {
    b0: (A * (A + 1 - (A - 1) * cosW0 + twoSqrtAAlpha)) / a0,
    b1: (2 * A * (A - 1 - (A + 1) * cosW0)) / a0,
    b2: (A * (A + 1 - (A - 1) * cosW0 - twoSqrtAAlpha)) / a0,
    a1: (-2 * (A - 1 + (A + 1) * cosW0)) / a0,
    a2: (A + 1 + (A - 1) * cosW0 - twoSqrtAAlpha) / a0,
  };
}

function makeHighShelfCoeffs(sampleRate: number, freqHz: number, gainDb: number): BiquadCoeffs {
  const A = Math.pow(10, gainDb / 40);
  const w0 = (2 * Math.PI * Math.min(freqHz, sampleRate * 0.45)) / sampleRate;
  const cosW0 = Math.cos(w0);
  const sinW0 = Math.sin(w0);
  const alpha = (sinW0 / 2) * Math.sqrt(2);
  const twoSqrtAAlpha = 2 * Math.sqrt(A) * alpha;
  const a0 = A + 1 - (A - 1) * cosW0 + twoSqrtAAlpha;
  return {
    b0: (A * (A + 1 + (A - 1) * cosW0 + twoSqrtAAlpha)) / a0,
    b1: (-2 * A * (A - 1 + (A + 1) * cosW0)) / a0,
    b2: (A * (A + 1 + (A - 1) * cosW0 - twoSqrtAAlpha)) / a0,
    a1: (2 * (A - 1 - (A + 1) * cosW0)) / a0,
    a2: (A + 1 - (A - 1) * cosW0 - twoSqrtAAlpha) / a0,
  };
}

function makePeakingCoeffs(
  sampleRate: number,
  freqHz: number,
  gainDb: number,
  q = 1.0
): BiquadCoeffs {
  const A = Math.pow(10, gainDb / 40);
  const w0 = (2 * Math.PI * Math.min(freqHz, sampleRate * 0.45)) / sampleRate;
  const cosW0 = Math.cos(w0);
  const alpha = Math.sin(w0) / (2 * Math.max(0.2, q));
  const a0 = 1 + alpha / A;
  return {
    b0: (1 + alpha * A) / a0,
    b1: (-2 * cosW0) / a0,
    b2: (1 - alpha * A) / a0,
    a1: (-2 * cosW0) / a0,
    a2: (1 - alpha / A) / a0,
  };
}

function applyBiquadInPlace(samples: Float32Array, c: BiquadCoeffs): void {
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < samples.length; i++) {
    const x0 = samples[i];
    const y0 = c.b0 * x0 + c.b1 * x1 + c.b2 * x2 - c.a1 * y1 - c.a2 * y2;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
    samples[i] = Number.isFinite(y0) ? y0 : 0;
  }
}

/**
 * Duration-preserving WSOLA time-scale + cubic Hermite resampling pitch shifter.
 * Uses a 46 ms Hann window with 75% overlap, zero-mean normalized cross-correlation
 * + fine single-sample peak locking to avoid vocal flutter/grain while keeping
 * output channel lengths strictly equal to input channel lengths.
 */
function pitchShiftChannelsPreserveDuration(
  channels: Float32Array[],
  sampleRate: number,
  semitones: number
): Float32Array[] {
  const n = channels[0]?.length || 0;
  if (n === 0 || Math.abs(semitones) < 0.05) {
    return channels.map((ch) => new Float32Array(ch));
  }

  const alpha = Math.pow(2, semitones / 12);
  const stretchedLen = Math.max(16, Math.round(n * alpha));

  if (n < 512) {
    return channels.map((ch) => new Float32Array(ch));
  }

  // For long audio (> 45s), process in 30s padded chunks to keep RAM tiny (~15 MB instead of GBs)
  const maxDirectSamples = sampleRate * 45;
  if (n > maxDirectSamples) {
    const chunkLen = sampleRate * 30;
    const pad = Math.round(sampleRate * 0.25);
    const fade = Math.min(Math.round(sampleRate * 0.04), Math.floor(pad / 2));
    const outChannels = channels.map(() => new Float32Array(n));

    for (let start = 0; start < n; start += chunkLen) {
      const end = Math.min(n, start + chunkLen);
      const padStart = Math.max(0, start - pad);
      const padEnd = Math.min(n, end + pad);
      const sub = channels.map((ch) => ch.subarray(padStart, padEnd));
      const shifted = pitchShiftChannelsPreserveDuration(sub, sampleRate, semitones);
      const offset = start - padStart;
      const writeEnd = Math.min(n, end + (end < n ? fade : 0));
      const writeCount = writeEnd - start;

      for (let c = 0; c < outChannels.length; c++) {
        const dst = outChannels[c];
        const src = shifted[c] || shifted[0];
        for (let k = 0; k < writeCount; k++) {
          const srcIdx = Math.min(src.length - 1, offset + k);
          if (start > 0 && k < fade && fade > 1) {
            const w = 0.5 - 0.5 * Math.cos((Math.PI * k) / fade);
            dst[start + k] = dst[start + k] * (1 - w) + src[srcIdx] * w;
          } else {
            dst[start + k] = src[srcIdx];
          }
        }
      }
    }
    return outChannels;
  }

  // Avoid extra mono allocation when input is already mono
  let mono: Float32Array;
  if (channels.length === 1) {
    mono = channels[0];
  } else {
    mono = new Float32Array(n);
    const invCh = 1 / channels.length;
    for (let c = 0; c < channels.length; c++) {
      const ch = channels[c];
      for (let i = 0; i < n; i++) {
        mono[i] += ch[i] * invCh;
      }
    }
  }

  const winSize = Math.max(320, Math.min(2400, Math.round(sampleRate * 0.046)));
  const synthHop = Math.max(64, Math.floor(winSize / 4));
  const isLongAudio = n > sampleRate * 8;
  const searchRadius = isLongAudio
    ? Math.max(40, Math.min(360, Math.floor(winSize * 0.18)))
    : Math.max(40, Math.floor(winSize * 0.24));
  const hann = new Float32Array(winSize);
  for (let i = 0; i < winSize; i++) {
    hann[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (winSize - 1)));
  }

  const stretched: Float32Array[] = channels.map(() => new Float32Array(stretchedLen));
  const normBuf = new Float32Array(stretchedLen);

  for (let i = 0; i < winSize && i < stretchedLen && i < n; i++) {
    const w = hann[i];
    normBuf[i] += w * w;
    for (let c = 0; c < channels.length; c++) {
      stretched[c][i] += channels[c][i] * w;
    }
  }

  let prevAnalysisStart = 0;
  const coarseStep = isLongAudio ? 10 : 4;
  const coarseStride = isLongAudio ? 10 : 4;
  const fineStride = isLongAudio ? 3 : 2;
  const maxOverlap = winSize - synthHop;
  const refCenteredCoarse = new Float32Array(Math.ceil(maxOverlap / coarseStride) + 4);
  const refCenteredFine = new Float32Array(Math.ceil(maxOverlap / fineStride) + 4);

  for (let outPos = synthHop; outPos < stretchedLen; outPos += synthHop) {
    const nominalInPos = Math.round((outPos / stretchedLen) * n);
    const naturalPos = prevAnalysisStart + synthHop;

    const minCand = Math.max(0, nominalInPos - searchRadius);
    const maxCand = Math.min(Math.max(0, n - winSize), nominalInPos + searchRadius);

    let bestPos = Math.max(0, Math.min(Math.max(0, n - winSize), nominalInPos));

    if (maxCand > minCand && naturalPos + winSize <= n) {
      const overlapLen = Math.min(maxOverlap, n - naturalPos);
      if (overlapLen > 16) {
        // Precompute reference window mean & centered samples once per hop
        let sumA = 0;
        let mCoarse = 0;
        for (let k = 0; k < overlapLen; k += coarseStride) {
          sumA += mono[naturalPos + k];
          mCoarse++;
        }
        const meanA = sumA / Math.max(1, mCoarse);
        let energyA = 0;
        for (let idx = 0, k = 0; k < overlapLen; k += coarseStride, idx++) {
          const a = mono[naturalPos + k] - meanA;
          refCenteredCoarse[idx] = a;
          energyA += a * a;
        }
        const invMCoarse = 1 / Math.max(1, mCoarse);

        let bestCorr = -Infinity;
        let coarsePos = bestPos;
        for (let cand = minCand; cand <= maxCand; cand += coarseStep) {
          let sumB = 0;
          let sumSqB = 0;
          let dot = 0;
          for (let idx = 0, k = 0; k < overlapLen; k += coarseStride, idx++) {
            const b = mono[cand + k];
            sumB += b;
            sumSqB += b * b;
            dot += refCenteredCoarse[idx] * b;
          }
          const energyB = Math.max(0, sumSqB - sumB * sumB * invMCoarse);
          const score = dot / (Math.sqrt(energyA * energyB) + 1e-8);
          if (score > bestCorr) {
            bestCorr = score;
            coarsePos = cand;
          }
        }

        // Prepare fine reference template once
        let sumAF = 0;
        let mFine = 0;
        for (let k = 0; k < overlapLen; k += fineStride) {
          sumAF += mono[naturalPos + k];
          mFine++;
        }
        const meanAF = sumAF / Math.max(1, mFine);
        let energyAF = 0;
        for (let idx = 0, k = 0; k < overlapLen; k += fineStride, idx++) {
          const a = mono[naturalPos + k] - meanAF;
          refCenteredFine[idx] = a;
          energyAF += a * a;
        }
        const invMFine = 1 / Math.max(1, mFine);

        // Stage 2: medium refinement (step 2) around coarse winner for long audio
        let centerPos = coarsePos;
        if (isLongAudio) {
          const midStart = Math.max(minCand, coarsePos - 10);
          const midEnd = Math.min(maxCand, coarsePos + 10);
          let midBestCorr = -Infinity;
          for (let cand = midStart; cand <= midEnd; cand += 2) {
            let sumB = 0;
            let sumSqB = 0;
            let dot = 0;
            for (let idx = 0, k = 0; k < overlapLen; k += fineStride, idx++) {
              const b = mono[cand + k];
              sumB += b;
              sumSqB += b * b;
              dot += refCenteredFine[idx] * b;
            }
            const energyB = Math.max(0, sumSqB - sumB * sumB * invMFine);
            const score = dot / (Math.sqrt(energyAF * energyB) + 1e-8);
            if (score > midBestCorr) {
              midBestCorr = score;
              centerPos = cand;
            }
          }
        }

        // Stage 3: single-sample refinement eliminates residual phase wobble
        const fineRadius = isLongAudio ? 2 : 4;
        const fineStart = Math.max(minCand, centerPos - fineRadius);
        const fineEnd = Math.min(maxCand, centerPos + fineRadius);
        let fineBestCorr = -Infinity;
        for (let cand = fineStart; cand <= fineEnd; cand++) {
          let sumB = 0;
          let sumSqB = 0;
          let dot = 0;
          for (let idx = 0, k = 0; k < overlapLen; k += fineStride, idx++) {
            const b = mono[cand + k];
            sumB += b;
            sumSqB += b * b;
            dot += refCenteredFine[idx] * b;
          }
          const energyB = Math.max(0, sumSqB - sumB * sumB * invMFine);
          const score = dot / (Math.sqrt(energyAF * energyB) + 1e-8);
          if (score > fineBestCorr) {
            fineBestCorr = score;
            bestPos = cand;
          }
        }
      }
    }

    prevAnalysisStart = bestPos;
    const copyLen = Math.min(winSize, stretchedLen - outPos, n - bestPos);
    for (let i = 0; i < copyLen; i++) {
      const w = hann[i];
      normBuf[outPos + i] += w * w;
      for (let c = 0; c < channels.length; c++) {
        stretched[c][outPos + i] += channels[c][bestPos + i] * w;
      }
    }
  }

  for (let i = 0; i < stretchedLen; i++) {
    const d = normBuf[i];
    if (d > 1e-6) {
      const invD = 1 / d;
      for (let c = 0; c < stretched.length; c++) {
        stretched[c][i] *= invD;
      }
    }
  }

  return stretched.map((src) => {
    const out = new Float32Array(n);
    const ratio = (stretchedLen - 1) / Math.max(1, n - 1);
    for (let i = 0; i < n; i++) {
      const pos = i * ratio;
      const idx = Math.floor(pos);
      const frac = pos - idx;
      const ym1 = src[idx > 0 ? idx - 1 : 0];
      const y0 = src[idx < stretchedLen ? idx : stretchedLen - 1];
      const y1 = src[idx + 1 < stretchedLen ? idx + 1 : stretchedLen - 1];
      const y2 = src[idx + 2 < stretchedLen ? idx + 2 : stretchedLen - 1];

      const c0 = y0;
      const c1 = 0.5 * (y1 - ym1);
      const c2 = ym1 - 2.5 * y0 + 2 * y1 - 0.5 * y2;
      const c3 = 0.5 * (y2 - ym1) + 1.5 * (y0 - y1);
      out[i] = ((c3 * frac + c2) * frac + c1) * frac + c0;
    }
    return out;
  });
}

/**
 * Compensates vocal-tract formant drift after pitch shifting so lowered voices
 * keep realistic human throat/consonant clarity (instead of sounding muffled/ogre-like)
 * and raised voices preserve natural chest body without nasal thinness.
 */
function applyFormantRealismFilterInPlace(
  channels: Float32Array[],
  sampleRate: number,
  semitones: number,
  strength = 0.72
): void {
  if (Math.abs(semitones) < 0.45 || strength <= 0.05) return;
  const scale = Math.min(1, Math.abs(semitones) / 5.5) * Math.max(0.2, Math.min(1.1, strength));
  for (const ch of channels) {
    if (semitones < 0) {
      // Trim throat mud caused by downward-shifted formants and restore natural chest/mouth articulation
      applyBiquadInPlace(ch, makePeakingCoeffs(sampleRate, 315, -1.7 * scale, 0.85));
      applyBiquadInPlace(ch, makePeakingCoeffs(sampleRate, 1950, 2.5 * scale, 0.78));
      applyBiquadInPlace(ch, makePeakingCoeffs(sampleRate, 4350, 1.8 * scale, 0.9));
    } else {
      // Preserve natural chest weight and tame nasal edge when shifting higher
      applyBiquadInPlace(ch, makePeakingCoeffs(sampleRate, 215, 2.1 * scale, 0.85));
      applyBiquadInPlace(ch, makePeakingCoeffs(sampleRate, 3450, -1.6 * scale, 0.95));
    }
  }
}

/**
 * Gentle downward room-noise expander + soft dynamic de-esser (5.5–8.5 kHz)
 * so boosted studio presets stay clean, breath-natural, and never harsh on "s"/"sh".
 */
function applyDeEsserAndFloorGateInPlace(
  channels: Float32Array[],
  sampleRate: number,
  compDrive: number,
  highShelfGainDb: number
): void {
  const n = channels[0]?.length || 0;
  if (n < 128) return;

  // 1. Subtle low-level room floor attenuation below ~ -48 dB when compression is active
  if (compDrive >= 0.24) {
    const floorThresh = 0.0038;
    const attack = Math.exp(-1 / (sampleRate * 0.002));
    const release = Math.exp(-1 / (sampleRate * 0.065));
    let env = 0;
    for (let i = 0; i < n; i++) {
      let peak = 0;
      for (let c = 0; c < channels.length; c++) {
        const av = Math.abs(channels[c][i]);
        if (av > peak) peak = av;
      }
      env = env * (peak > env ? attack : release) + peak * (1 - (peak > env ? attack : release));
      if (env < floorThresh) {
        const ratio = env / floorThresh;
        const gateGain = 0.35 + 0.65 * ratio * ratio;
        for (let c = 0; c < channels.length; c++) {
          channels[c][i] *= gateGain;
        }
      }
    }
  }

  // 2. Soft dynamic de-esser on bright/compressed vocals
  if (compDrive >= 0.28 || highShelfGainDb >= 1.2) {
    const sibHp = makeHighPassCoeffs(sampleRate, 5200, 0.7071);
    const sibLp = makeLowPassCoeffs(sampleRate, 8800, 0.7071);
    const envAttack = Math.exp(-1 / (sampleRate * 0.003));
    const envRelease = Math.exp(-1 / (sampleRate * 0.045));
    const sibThresh = 0.048;

    for (let c = 0; c < channels.length; c++) {
      const ch = channels[c];
      let hpX1 = 0, hpX2 = 0, hpY1 = 0, hpY2 = 0;
      let lpX1 = 0, lpX2 = 0, lpY1 = 0, lpY2 = 0;
      let sibEnv = 0;
      let bodyEnv = 0;

      for (let i = 0; i < n; i++) {
        const x = ch[i];
        const hpY0 = sibHp.b0 * x + sibHp.b1 * hpX1 + sibHp.b2 * hpX2 - sibHp.a1 * hpY1 - sibHp.a2 * hpY2;
        hpX2 = hpX1;
        hpX1 = x;
        hpY2 = hpY1;
        hpY1 = Number.isFinite(hpY0) ? hpY0 : 0;

        const lpY0 = sibLp.b0 * hpY1 + sibLp.b1 * lpX1 + sibLp.b2 * lpX2 - sibLp.a1 * lpY1 - sibLp.a2 * lpY2;
        lpX2 = lpX1;
        lpX1 = hpY1;
        lpY2 = lpY1;
        lpY1 = Number.isFinite(lpY0) ? lpY0 : 0;

        const sibVal = lpY1;
        const sAbs = Math.abs(sibVal);
        const bAbs = Math.abs(x - sibVal);
        sibEnv = sibEnv * (sAbs > sibEnv ? envAttack : envRelease) + sAbs * (1 - (sAbs > sibEnv ? envAttack : envRelease));
        bodyEnv = bodyEnv * (bAbs > bodyEnv ? envAttack : envRelease) + bAbs * (1 - (bAbs > bodyEnv ? envAttack : envRelease));

        if (sibEnv > sibThresh && sibEnv > bodyEnv * 0.34) {
          const excess = Math.min(1, (sibEnv - Math.max(sibThresh, bodyEnv * 0.34)) / 0.14);
          const duck = excess * 0.42; // Up to ~ -4.5 dB soft sibilance tuck
          ch[i] = x - sibVal * duck;
        }
      }
    }
  }
}

function applyEchoInPlace(
  channels: Float32Array[],
  sampleRate: number,
  mix: number,
  delayMs: number,
  feedbackParam: number
): void {
  if (!mix || mix <= 0.005 || !delayMs || delayMs <= 10) return;
  const n = channels[0]?.length || 0;
  if (n === 0) return;

  const wetMix = Math.max(0, Math.min(0.65, mix));
  const dryMix = 1 - wetMix * 0.22;
  const feedback = Math.max(0, Math.min(0.72, feedbackParam || 0.35));

  for (let c = 0; c < channels.length; c++) {
    const ch = channels[c];
    const stereoOffset = c % 2 === 1 ? Math.round(sampleRate * 0.011) : 0;
    const delaySamples = Math.max(16, Math.round((delayMs / 1000) * sampleRate) + stereoOffset);
    // Tiny fixed-size ring buffer instead of a full-length O(n) buffer
    const echoRing = new Float32Array(delaySamples);
    let ringIdx = 0;

    // Progressive air-damping inside the echo loop so each repeat feels deeper in space
    let lp1 = 0;
    let lp2 = 0;
    let hpPrevIn = 0;
    let hpPrevOut = 0;

    for (let i = 0; i < n; i++) {
      const delayed = echoRing[ringIdx];
      lp1 = lp1 * 0.42 + delayed * 0.58;
      lp2 = lp2 * 0.28 + lp1 * 0.72;
      const hp = 0.962 * (hpPrevOut + lp2 - hpPrevIn);
      hpPrevIn = lp2;
      hpPrevOut = hp;

      const dryIn = ch[i];
      echoRing[ringIdx] = dryIn + hp * feedback;
      ringIdx = ringIdx + 1 === delaySamples ? 0 : ringIdx + 1;
      ch[i] = dryIn * dryMix + hp * wetMix;
    }
  }
}

function applyReverbInPlace(
  channels: Float32Array[],
  sampleRate: number,
  mix: number,
  decaySec: number
): void {
  if (mix <= 0.005 || decaySec <= 0.05) return;
  const n = channels[0]?.length || 0;
  if (n === 0) return;

  // Natural room pre-delay keeps close speech articulate before wall reflections arrive
  const preDelayMs = Math.min(28, 8 + decaySec * 9.5);
  const preDelaySamples = Math.max(0, Math.round((preDelayMs / 1000) * sampleRate));

  const earlyMs = [14, 23, 34, 47, 63, 83, 109, 141];
  const earlyDelays = earlyMs.map((ms) => Math.max(1, Math.round((ms / 1000) * sampleRate)));
  const earlyGains = earlyMs.map((ms, idx) => {
    const t = ms / 1000;
    const sign = idx % 2 === 0 ? 1 : -1;
    return sign * Math.pow(0.18, t / Math.max(0.2, decaySec)) * 0.28;
  });

  // 6 prime-spaced damped Schroeder combs + 2 cascaded all-pass diffusers for silky non-metallic hall
  const combMs = [29.7, 37.1, 43.7, 51.3, 59.9, 67.3];
  const allpassMs = [5.1, 1.7];
  const wetRatio = Math.max(0, Math.min(0.65, mix));
  const dryRatio = 1 - wetRatio * 0.34;

  for (let c = 0; c < channels.length; c++) {
    const ch = channels[c];
    const channelShift = c % 2 === 1 ? Math.round(sampleRate * 0.0045) : 0;

    const earlyOffsets = earlyDelays.map(
      (d) => d + channelShift + Math.round(preDelaySamples * 0.4)
    );
    const maxInputDelay = Math.max(preDelaySamples, ...earlyOffsets);
    const inputRingLen = maxInputDelay + 1;
    const inputRing = new Float32Array(inputRingLen);
    let inputRingIdx = 0;

    const combCount = combMs.length;
    const combDelays = new Int32Array(combCount);
    const combFbGains = new Float64Array(combCount);
    const combRings: Float32Array[] = [];
    const combIdxs = new Int32Array(combCount);
    const combDamps = new Float64Array(combCount);

    for (let k = 0; k < combCount; k++) {
      const delaySamples = Math.max(
        16,
        Math.round((combMs[k] / 1000) * sampleRate) + channelShift + k * 7
      );
      combDelays[k] = delaySamples;
      const delaySec = delaySamples / sampleRate;
      combFbGains[k] = Math.min(0.92, Math.pow(0.001, delaySec / Math.max(0.2, decaySec)));
      combRings.push(new Float32Array(delaySamples));
    }

    const apCount = allpassMs.length;
    const apDelays = new Int32Array(apCount);
    const apRings: Float32Array[] = [];
    const apIdxs = new Int32Array(apCount);
    for (let a = 0; a < apCount; a++) {
      const apDelay = Math.max(4, Math.round((allpassMs[a] / 1000) * sampleRate) + (c % 2) * 3);
      apDelays[a] = apDelay;
      apRings.push(new Float32Array(apDelay));
    }

    // Air absorption low-pass + sub-rumble high-pass on reverb tail
    let lp = 0;
    let hpIn = 0;
    let hpOut = 0;
    const apG = 0.5;

    for (let i = 0; i < n; i++) {
      const dryIn = ch[i];
      inputRing[inputRingIdx] = dryIn;

      let earlyWet = 0;
      for (let t = 0; t < earlyOffsets.length; t++) {
        const d = earlyOffsets[t];
        let readIdx = inputRingIdx - d;
        if (readIdx < 0) readIdx += inputRingLen;
        earlyWet += inputRing[readIdx] * earlyGains[t];
      }

      let preIdx = inputRingIdx - preDelaySamples;
      if (preIdx < 0) preIdx += inputRingLen;
      const preDelayedSample = inputRing[preIdx];

      inputRingIdx = inputRingIdx + 1 === inputRingLen ? 0 : inputRingIdx + 1;

      let combSum = 0;
      for (let k = 0; k < combCount; k++) {
        const ring = combRings[k];
        const idx = combIdxs[k];
        const delayed = ring[idx];
        const damp = combDamps[k] * 0.36 + delayed * 0.64;
        combDamps[k] = damp;
        ring[idx] = preDelayedSample * 0.36 + damp * combFbGains[k];
        combIdxs[k] = idx + 1 === combDelays[k] ? 0 : idx + 1;
        combSum += damp;
      }

      // Cascade 2 Schroeder all-pass filters to diffuse discrete echoes into smooth acoustic bloom
      let diffused = combSum;
      for (let a = 0; a < apCount; a++) {
        const ring = apRings[a];
        const idx = apIdxs[a];
        const bufOut = ring[idx];
        const apWrite = diffused + apG * bufOut;
        ring[idx] = apWrite;
        apIdxs[a] = idx + 1 === apDelays[a] ? 0 : idx + 1;
        diffused = bufOut - apG * apWrite;
      }

      const combinedWet = earlyWet * 0.42 + diffused * 0.36;
      lp = lp * 0.48 + combinedWet * 0.52;
      const hp = 0.962 * (hpOut + lp - hpIn);
      hpIn = lp;
      hpOut = hp;
      ch[i] = dryIn * dryRatio + hp * wetRatio;
    }
  }
}

function applyCompressorLimiterInPlace(
  channels: Float32Array[],
  sampleRate: number,
  drive: number
): void {
  const n = channels[0]?.length || 0;
  if (n === 0) return;

  const makeup = 1 + drive * 0.45;
  const threshold = 0.42;
  const attack = Math.exp(-1 / (sampleRate * 0.008));
  const release = Math.exp(-1 / (sampleRate * 0.085));
  let env = 0;

  for (let i = 0; i < n; i++) {
    let peak = 0;
    for (let c = 0; c < channels.length; c++) {
      const v = Math.abs(channels[c][i]);
      if (v > peak) peak = v;
    }

    const coef = peak > env ? attack : release;
    env = env * coef + peak * (1 - coef);

    let gain = makeup;
    if (drive > 0 && env > threshold) {
      const over = env / threshold;
      const compressed = Math.pow(over, -0.58 * drive);
      gain *= compressed;
    }

    for (let c = 0; c < channels.length; c++) {
      let s = channels[c][i] * gain;
      if (Math.abs(s) > 0.85) {
        const excess = Math.abs(s) - 0.85;
        s = Math.sign(s) * (0.85 + Math.tanh(excess * 3.2) * 0.11);
      }
      channels[c][i] = Math.max(-0.97, Math.min(0.97, s));
    }
  }
}

function applyChorusInPlace(
  channels: Float32Array[],
  sampleRate: number,
  mix: number
): void {
  if (!mix || mix <= 0.005) return;
  const n = channels[0]?.length || 0;
  if (n === 0) return;

  const wetMix = Math.max(0, Math.min(0.45, mix));
  const dryMix = 1 - wetMix * 0.35;
  const baseDelaySamples = sampleRate * 0.014;
  const depthSamples = sampleRate * 0.0045;
  const lfoHz = 0.65;
  const ringLen = Math.ceil(baseDelaySamples + depthSamples) + 8;

  for (let c = 0; c < channels.length; c++) {
    const src = channels[c];
    const ring = new Float32Array(ringLen);
    let writeIdx = 0;
    const phaseOffset = c % 2 === 1 ? Math.PI * 0.5 : 0;
    const omega = (2 * Math.PI * lfoHz) / sampleRate;
    for (let i = 0; i < n; i++) {
      const dryIn = src[i];
      ring[writeIdx] = dryIn;
      const mod = Math.sin(omega * i + phaseOffset);
      const delay = baseDelaySamples + depthSamples * mod;
      const readPos = i - delay;
      let delayed = 0;
      if (readPos >= 0) {
        const idx = Math.floor(readPos);
        const frac = readPos - idx;
        const ageA = i - idx;
        const ageB = ageA > 0 ? ageA - 1 : 0;
        let ringA = writeIdx - ageA;
        if (ringA < 0) ringA += ringLen;
        let ringB = writeIdx - ageB;
        if (ringB < 0) ringB += ringLen;
        const a = ring[ringA];
        const b = idx + 1 < n ? ring[ringB] : a;
        delayed = a + (b - a) * frac;
      }
      writeIdx = writeIdx + 1 === ringLen ? 0 : writeIdx + 1;
      src[i] = dryIn * dryMix + delayed * wetMix;
    }
  }
}

function applyWarmthInPlace(channels: Float32Array[], warmth: number): void {
  if (!warmth || warmth <= 0.005) return;
  const w = Math.max(0, Math.min(0.45, warmth));
  const drive = 1 + w * 2.1;
  const norm = Math.tanh(drive);
  const evenBias = 0.11 * w;
  for (const ch of channels) {
    let dcPrevIn = 0;
    let dcPrevOut = 0;
    for (let i = 0; i < ch.length; i++) {
      const x = ch[i];
      // Asymmetric tube triode curve adds natural 2nd harmonic richness + soft odd compression
      const asym = x + evenBias * x * x;
      const sat = Math.tanh(asym * drive) / norm;
      const blended = x * (1 - w) + sat * w;
      const dcBlocked = 0.996 * (dcPrevOut + blended - dcPrevIn);
      dcPrevIn = blended;
      dcPrevOut = dcBlocked;
      ch[i] = dcBlocked;
    }
  }
}

function applySubOctaveInPlace(
  channels: Float32Array[],
  sampleRate: number,
  mix: number
): void {
  if (!mix || mix <= 0.005) return;
  const n = channels[0]?.length || 0;
  if (n < 512) return;
  const wetMix = Math.max(0, Math.min(0.48, mix));
  const subChannels = pitchShiftChannelsPreserveDuration(channels, sampleRate, -12);
  const envAtt = Math.exp(-1 / (sampleRate * 0.008));
  const envRel = Math.exp(-1 / (sampleRate * 0.055));
  const lowC = makeLowPassCoeffs(sampleRate, 520, 0.7071);
  const highC = makeHighPassCoeffs(sampleRate, 2400, 0.7071);

  for (let c = 0; c < channels.length; c++) {
    const ch = channels[c];
    const sub = subChannels[c] || subChannels[0];
    if (!sub) continue;

    // Band-limit sub-octave strictly to clean vocal chest bass [48 Hz .. 230 Hz]
    applyBiquadInPlace(sub, makeHighPassCoeffs(sampleRate, 48, 0.7071));
    applyBiquadInPlace(sub, makeLowPassCoeffs(sampleRate, 230, 0.7071));

    // Inline voiced-body vs unvoiced-sibilance detector (no extra full-length buffers)
    let lowX1 = 0, lowX2 = 0, lowY1 = 0, lowY2 = 0;
    let highX1 = 0, highX2 = 0, highY1 = 0, highY2 = 0;
    let lowEnv = 0;
    let highEnv = 0;
    const dryGain = 1 - wetMix * 0.18;
    for (let i = 0; i < n; i++) {
      const x = ch[i];
      const ly0 = lowC.b0 * x + lowC.b1 * lowX1 + lowC.b2 * lowX2 - lowC.a1 * lowY1 - lowC.a2 * lowY2;
      lowX2 = lowX1; lowX1 = x; lowY2 = lowY1; lowY1 = Number.isFinite(ly0) ? ly0 : 0;

      const hy0 = highC.b0 * x + highC.b1 * highX1 + highC.b2 * highX2 - highC.a1 * highY1 - highC.a2 * highY2;
      highX2 = highX1; highX1 = x; highY2 = highY1; highY1 = Number.isFinite(hy0) ? hy0 : 0;

      const lVal = Math.abs(lowY1);
      const hVal = Math.abs(highY1);
      lowEnv = lowEnv * (lVal > lowEnv ? envAtt : envRel) + lVal * (1 - (lVal > lowEnv ? envAtt : envRel));
      highEnv = highEnv * (hVal > highEnv ? envAtt : envRel) + hVal * (1 - (hVal > highEnv ? envAtt : envRel));

      const voicedRatio = lowEnv / (lowEnv + highEnv * 1.35 + 1e-5);
      const voicedGate = Math.max(0.05, Math.min(1, (voicedRatio - 0.18) / 0.45));
      ch[i] = x * dryGain + sub[i] * wetMix * voicedGate;
    }
  }
}

function applyTremoloInPlace(
  channels: Float32Array[],
  sampleRate: number,
  rateHz: number,
  depth: number
): void {
  if (!depth || depth <= 0.005 || !rateHz || rateHz <= 0.1) return;
  const d = Math.max(0, Math.min(0.55, depth));
  for (let c = 0; c < channels.length; c++) {
    const ch = channels[c];
    const phase = c % 2 === 1 ? Math.PI * 0.35 : 0;
    for (let i = 0; i < ch.length; i++) {
      const lfo = 0.5 + 0.5 * Math.sin((2 * Math.PI * rateHz * i) / sampleRate + phase);
      const gain = 1 - d * (1 - lfo);
      ch[i] *= gain;
    }
  }
}

function applyMetallicModInPlace(
  channels: Float32Array[],
  sampleRate: number,
  carrierHz: number,
  mix: number
): void {
  if (!mix || mix <= 0.005 || !carrierHz || carrierHz <= 1) return;
  const m = Math.max(0, Math.min(0.65, mix));
  const dry = 1 - m * 0.42;
  const wet = m * 0.92;
  for (let c = 0; c < channels.length; c++) {
    const ch = channels[c];
    const phase = c % 2 === 1 ? Math.PI * 0.25 : 0;
    for (let i = 0; i < ch.length; i++) {
      const carrier = Math.sin((2 * Math.PI * carrierHz * i) / sampleRate + phase);
      const x = ch[i];
      ch[i] = x * dry + x * carrier * wet;
    }
  }
}

/**
 * Pure PCM voice modulation & tone shaping pipeline.
 * Produces duration-matched stereo/mono Float32Array channels cleanly bounded in [-0.97, 0.97].
 */
export function applyVoiceEffectToChannels(
  sourceChannels: Float32Array[],
  sampleRate: number,
  presetId?: string | null,
  customPitchSemitones?: number | null
): { channels: Float32Array[]; sampleRate: number } {
  const safeRate = Math.max(8000, Math.round(sampleRate || 44100));
  if (!sourceChannels || sourceChannels.length === 0) {
    return { channels: [], sampleRate: safeRate };
  }

  const preset = getVoiceEffectPreset(presetId);
  const effSemitones = resolveEffectiveVoicePitchSemitones(preset.id, customPitchSemitones);

  if (preset.id === 'original' && Math.abs(effSemitones) < 0.05) {
    return {
      channels: sourceChannels.map((ch) => new Float32Array(ch)),
      sampleRate: safeRate,
    };
  }

  const workChannels =
    Math.abs(effSemitones) >= 0.05
      ? pitchShiftChannelsPreserveDuration(sourceChannels, safeRate, effSemitones)
      : sourceChannels.map((ch) => new Float32Array(ch));

  const allowFormantCompensation = !preset.highCutHz || preset.highCutHz >= 4200;
  if (allowFormantCompensation && Math.abs(effSemitones) >= 0.45) {
    applyFormantRealismFilterInPlace(
      workChannels,
      safeRate,
      effSemitones,
      preset.formantRealism ?? 0.68
    );
  }

  for (const ch of workChannels) {
    if (preset.lowCutHz > 10) {
      applyBiquadInPlace(ch, makeHighPassCoeffs(safeRate, preset.lowCutHz));
    }
    if (Math.abs(preset.lowShelfGainDb) > 0.05) {
      applyBiquadInPlace(
        ch,
        makeLowShelfCoeffs(safeRate, preset.lowShelfHz, preset.lowShelfGainDb)
      );
    }
    if (Math.abs(preset.midGainDb) > 0.05) {
      applyBiquadInPlace(
        ch,
        makePeakingCoeffs(safeRate, preset.midHz, preset.midGainDb, preset.midQ)
      );
    }
    if (
      preset.presenceHz &&
      typeof preset.presenceGainDb === 'number' &&
      Math.abs(preset.presenceGainDb) > 0.05
    ) {
      applyBiquadInPlace(
        ch,
        makePeakingCoeffs(
          safeRate,
          preset.presenceHz,
          preset.presenceGainDb,
          preset.presenceQ || 1.0
        )
      );
    }
    if (Math.abs(preset.highShelfGainDb) > 0.05) {
      applyBiquadInPlace(
        ch,
        makeHighShelfCoeffs(safeRate, preset.highShelfHz, preset.highShelfGainDb)
      );
    }
    if (preset.highCutHz && preset.highCutHz < safeRate * 0.45) {
      applyBiquadInPlace(ch, makeLowPassCoeffs(safeRate, preset.highCutHz));
    }
  }

  if (preset.subOctaveMix && preset.subOctaveMix > 0.005) {
    applySubOctaveInPlace(workChannels, safeRate, preset.subOctaveMix);
  }

  if (preset.metallicMix && preset.metallicMix > 0.005 && preset.metallicHz) {
    applyMetallicModInPlace(workChannels, safeRate, preset.metallicHz, preset.metallicMix);
  }

  if (preset.warmth && preset.warmth > 0.005) {
    applyWarmthInPlace(workChannels, preset.warmth);
  }

  if (allowFormantCompensation) {
    applyDeEsserAndFloorGateInPlace(
      workChannels,
      safeRate,
      preset.compDrive,
      preset.highShelfGainDb
    );
  }

  if (preset.chorusMix && preset.chorusMix > 0.005) {
    applyChorusInPlace(workChannels, safeRate, preset.chorusMix);
  }

  if (preset.tremoloDepth && preset.tremoloDepth > 0.005 && preset.tremoloHz) {
    applyTremoloInPlace(workChannels, safeRate, preset.tremoloHz, preset.tremoloDepth);
  }

  if (preset.echoMix && preset.echoMix > 0.005 && preset.echoDelayMs) {
    applyEchoInPlace(
      workChannels,
      safeRate,
      preset.echoMix,
      preset.echoDelayMs,
      preset.echoFeedback ?? 0.35
    );
  }

  if (preset.reverbMix > 0.005) {
    applyReverbInPlace(workChannels, safeRate, preset.reverbMix, preset.reverbDecaySec);
  }

  applyCompressorLimiterInPlace(workChannels, safeRate, preset.compDrive);

  return {
    channels: workChannels,
    sampleRate: safeRate,
  };
}

export interface VoiceEffectSegment {
  id: string;
  startSec: number;
  endSec: number;
  voiceEffectId: VoiceEffectPresetId;
  voicePitchSemitones?: number | null;
}

export function createVoiceEffectSegmentId(): string {
  return `vfx_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function normalizeVoiceEffectSegments(
  segments?: VoiceEffectSegment[] | null,
  maxDurationSec?: number
): VoiceEffectSegment[] {
  if (!Array.isArray(segments) || segments.length === 0) return [];
  const hasMax =
    typeof maxDurationSec === 'number' && Number.isFinite(maxDurationSec) && maxDurationSec > 0.05;
  const out: VoiceEffectSegment[] = [];
  for (let i = 0; i < segments.length; i++) {
    const raw = segments[i];
    if (!raw) continue;
    let s = Number.isFinite(raw.startSec) ? Math.max(0, raw.startSec) : 0;
    let e = Number.isFinite(raw.endSec) ? Math.max(s + 0.05, raw.endSec) : s + 3;
    if (hasMax && maxDurationSec) {
      s = Math.min(Math.max(0, maxDurationSec - 0.05), s);
      e = Math.min(maxDurationSec, Math.max(s + 0.05, e));
    }
    if (e - s < 0.05) continue;
    out.push({
      id: raw.id || `vfx_${i + 1}`,
      startSec: Number(s.toFixed(3)),
      endSec: Number(e.toFixed(3)),
      voiceEffectId: normalizeVoiceEffectPresetId(raw.voiceEffectId),
      voicePitchSemitones:
        typeof raw.voicePitchSemitones === 'number' && Number.isFinite(raw.voicePitchSemitones)
          ? clampVoicePitchSemitones(raw.voicePitchSemitones)
          : null,
    });
  }
  out.sort((a, b) => a.startSec - b.startSec);
  return out;
}

export function serializeVoiceEffectSegments(
  segments?: VoiceEffectSegment[] | null
): string {
  if (!Array.isArray(segments) || segments.length === 0) return 'noseg';
  return normalizeVoiceEffectSegments(segments)
    .map(
      (s) =>
        `${s.startSec.toFixed(2)}-${s.endSec.toFixed(2)}:${s.voiceEffectId}:${s.voicePitchSemitones ?? ''}`
    )
    .join(',');
}

/**
 * Applies a base voice effect plus optional timed VoiceEffectSegment overrides
 * across specific [startSec, endSec] intervals while preserving exact buffer length
 * and crossfading boundaries smoothly without clicks.
 */
export function applyVoiceEffectTimelineToChannels(
  sourceChannels: Float32Array[],
  sampleRate: number,
  defaultPresetId?: string | null,
  defaultPitchSemitones?: number | null,
  segments?: VoiceEffectSegment[] | null
): { channels: Float32Array[]; sampleRate: number } {
  const safeRate = Math.max(8000, Math.round(sampleRate || 44100));
  if (!sourceChannels || sourceChannels.length === 0) {
    return { channels: [], sampleRate: safeRate };
  }
  const n = sourceChannels[0]?.length || 0;
  if (n === 0) {
    return {
      channels: sourceChannels.map((ch) => new Float32Array(ch)),
      sampleRate: safeRate,
    };
  }

  const totalSec = n / safeRate;
  const activeSegments = normalizeVoiceEffectSegments(segments, totalSec);

  if (activeSegments.length === 0) {
    return applyVoiceEffectToChannels(
      sourceChannels,
      safeRate,
      defaultPresetId,
      defaultPitchSemitones
    );
  }

  const baseNeutral = isVoiceEffectNeutral(defaultPresetId, defaultPitchSemitones);
  const allSegmentsNeutral = activeSegments.every((seg) =>
    isVoiceEffectNeutral(seg.voiceEffectId, seg.voicePitchSemitones)
  );
  if (baseNeutral && allSegmentsNeutral) {
    return {
      channels: sourceChannels.map((ch) => new Float32Array(ch)),
      sampleRate: safeRate,
    };
  }

  const baseResult = baseNeutral
    ? sourceChannels.map((ch) => new Float32Array(ch))
    : applyVoiceEffectToChannels(
        sourceChannels,
        safeRate,
        defaultPresetId,
        defaultPitchSemitones
      ).channels;

  const outChannels = baseResult.map((ch) => new Float32Array(ch));
  const padSamples = Math.round(safeRate * 0.16);
  const maxFadeSamples = Math.round(safeRate * 0.035);

  for (const seg of activeSegments) {
    const startSample = Math.max(0, Math.min(n - 1, Math.round(seg.startSec * safeRate)));
    const endSample = Math.max(startSample + 1, Math.min(n, Math.round(seg.endSec * safeRate)));
    const segLen = endSample - startSample;
    if (segLen <= 0) continue;

    const padStart = Math.max(0, startSample - padSamples);
    const padEnd = Math.min(n, endSample + padSamples);
    const sliceOffset = startSample - padStart;

    const segIsNeutral = isVoiceEffectNeutral(seg.voiceEffectId, seg.voicePitchSemitones);
    const processedSlice = segIsNeutral
      ? sourceChannels.map((ch) => ch.slice(padStart, padEnd))
      : applyVoiceEffectToChannels(
          sourceChannels.map((ch) => ch.slice(padStart, padEnd)),
          safeRate,
          seg.voiceEffectId,
          seg.voicePitchSemitones
        ).channels;

    const fadeSamples = Math.min(maxFadeSamples, Math.floor(segLen / 3));

    for (let c = 0; c < outChannels.length; c++) {
      const dst = outChannels[c];
      const src = processedSlice[c] || processedSlice[0];
      if (!src) continue;
      for (let k = 0; k < segLen; k++) {
        const srcIdx = Math.min(src.length - 1, sliceOffset + k);
        let w = 1;
        if (fadeSamples > 1) {
          if (startSample > 0 && k < fadeSamples) {
            const t = k / fadeSamples;
            w = Math.min(w, 0.5 - 0.5 * Math.cos(Math.PI * t));
          }
          if (endSample < n && k >= segLen - fadeSamples) {
            const rem = segLen - 1 - k;
            const t = rem / fadeSamples;
            w = Math.min(w, 0.5 - 0.5 * Math.cos(Math.PI * t));
          }
        }
        const dstIdx = startSample + k;
        dst[dstIdx] = dst[dstIdx] * (1 - w) + src[srcIdx] * w;
      }
    }
  }

  return {
    channels: outChannels,
    sampleRate: safeRate,
  };
}

export function applyVoiceEffectToAudioBuffer(
  ctx: BaseAudioContext,
  buffer: AudioBuffer,
  presetId?: string | null,
  customPitchSemitones?: number | null
): AudioBuffer {
  if (isVoiceEffectNeutral(presetId, customPitchSemitones)) {
    return buffer;
  }
  const sourceChannels: Float32Array[] = [];
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    sourceChannels.push(new Float32Array(buffer.getChannelData(c)));
  }
  const processed = applyVoiceEffectToChannels(
    sourceChannels,
    buffer.sampleRate,
    presetId,
    customPitchSemitones
  );
  const out = ctx.createBuffer(
    processed.channels.length,
    processed.channels[0]?.length || buffer.length,
    processed.sampleRate
  );
  for (let c = 0; c < processed.channels.length; c++) {
    out.getChannelData(c).set(processed.channels[c]);
  }
  return out;
}

export function applyVoiceEffectTimelineToAudioBuffer(
  ctx: BaseAudioContext,
  buffer: AudioBuffer,
  defaultPresetId?: string | null,
  defaultPitchSemitones?: number | null,
  segments?: VoiceEffectSegment[] | null
): AudioBuffer {
  const activeSegments = normalizeVoiceEffectSegments(segments, buffer.duration);
  if (activeSegments.length === 0) {
    return applyVoiceEffectToAudioBuffer(ctx, buffer, defaultPresetId, defaultPitchSemitones);
  }
  const baseNeutral = isVoiceEffectNeutral(defaultPresetId, defaultPitchSemitones);
  const allSegmentsNeutral = activeSegments.every((seg) =>
    isVoiceEffectNeutral(seg.voiceEffectId, seg.voicePitchSemitones)
  );
  if (baseNeutral && allSegmentsNeutral) {
    return buffer;
  }
  const sourceChannels: Float32Array[] = [];
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    sourceChannels.push(new Float32Array(buffer.getChannelData(c)));
  }
  const processed = applyVoiceEffectTimelineToChannels(
    sourceChannels,
    buffer.sampleRate,
    defaultPresetId,
    defaultPitchSemitones,
    activeSegments
  );
  const out = ctx.createBuffer(
    processed.channels.length,
    processed.channels[0]?.length || buffer.length,
    processed.sampleRate
  );
  for (let c = 0; c < processed.channels.length; c++) {
    out.getChannelData(c).set(processed.channels[c]);
  }
  return out;
}

let activeVoiceFxWorker: Worker | null = null;
let activeVoiceFxWorkerJobReject: ((reason?: unknown) => void) | null = null;
let voiceFxWorkerJobCounter = 0;

function resetVoiceEffectWorker(cancelMessage?: string): void {
  if (activeVoiceFxWorker) {
    try {
      activeVoiceFxWorker.terminate();
    } catch {}
    activeVoiceFxWorker = null;
  }
  if (activeVoiceFxWorkerJobReject) {
    const reject = activeVoiceFxWorkerJobReject;
    activeVoiceFxWorkerJobReject = null;
    reject(new DOMException(cancelMessage || 'Voice effect processing cancelled', 'AbortError'));
  }
}

/**
 * Off-thread Web Worker version of `applyVoiceEffectTimelineToAudioBuffer` so heavy
 * or long audio files never block the browser UI thread ("Page unresponsive").
 */
export async function applyVoiceEffectTimelineToAudioBufferAsync(
  ctx: BaseAudioContext,
  buffer: AudioBuffer,
  defaultPresetId?: string | null,
  defaultPitchSemitones?: number | null,
  segments?: VoiceEffectSegment[] | null,
  signal?: AbortSignal,
  onProgress?: (pct: number) => void
): Promise<AudioBuffer> {
  if (signal?.aborted) {
    throw new DOMException('Voice effect processing aborted', 'AbortError');
  }

  const activeSegments = normalizeVoiceEffectSegments(segments, buffer.duration);
  const baseNeutral = isVoiceEffectNeutral(defaultPresetId, defaultPitchSemitones);
  const allSegmentsNeutral =
    activeSegments.length === 0 ||
    activeSegments.every((seg) =>
      isVoiceEffectNeutral(seg.voiceEffectId, seg.voicePitchSemitones)
    );
  if (baseNeutral && allSegmentsNeutral) {
    onProgress?.(100);
    return buffer;
  }

  if (typeof Worker === 'undefined') {
    onProgress?.(25);
    const syncRes = applyVoiceEffectTimelineToAudioBuffer(
      ctx,
      buffer,
      defaultPresetId,
      defaultPitchSemitones,
      activeSegments
    );
    onProgress?.(100);
    return syncRes;
  }

  // Cancel any superseded in-flight worker job immediately to prevent CPU pile-up
  if (activeVoiceFxWorkerJobReject) {
    resetVoiceEffectWorker('Superseded by newer voice effect request');
  }

  // Clamp surround (>2ch) and decimate heavy >45s high-sample-rate audio 2:1 to 22-24 kHz
  // so long recordings consume 50% less RAM and process ~2.5x faster without losing vocal clarity
  const channelCount = Math.min(2, Math.max(1, buffer.numberOfChannels || 1));
  const shouldDecimate2x = buffer.duration > 45 && buffer.sampleRate > 28000;
  const targetSampleRate = shouldDecimate2x
    ? Math.max(12000, Math.round(buffer.sampleRate / 2))
    : Math.max(8000, buffer.sampleRate);

  const sourceChannels: Float32Array[] = [];
  const transferList: Transferable[] = [];
  for (let c = 0; c < channelCount; c++) {
    const src = buffer.getChannelData(c);
    let copy: Float32Array;
    if (shouldDecimate2x) {
      const halfLen = Math.max(1, Math.floor(src.length / 2));
      copy = new Float32Array(halfLen);
      for (let i = 0; i < halfLen; i++) {
        copy[i] = (src[i * 2] + src[i * 2 + 1]) * 0.5;
      }
    } else {
      copy = new Float32Array(src);
    }
    sourceChannels.push(copy);
    transferList.push(copy.buffer);
  }

  onProgress?.(3);
  const jobId = `vfx_job_${++voiceFxWorkerJobCounter}`;

  const processed = await new Promise<{ channels: Float32Array[]; sampleRate: number }>(
    (resolve, reject) => {
      let worker: Worker;
      try {
        worker =
          activeVoiceFxWorker ||
          new Worker(new URL('../workers/voiceEffectsWorker.ts', import.meta.url), {
            type: 'module',
          });
        activeVoiceFxWorker = worker;
      } catch {
        // Fallback synchronously if worker bundling is unavailable in the environment
        try {
          resolve(
            applyVoiceEffectTimelineToChannels(
              sourceChannels,
              targetSampleRate,
              defaultPresetId,
              defaultPitchSemitones,
              activeSegments
            )
          );
        } catch (err) {
          reject(err);
        }
        return;
      }

      let settled = false;
      const cleanup = () => {
        worker.removeEventListener('message', onMessage);
        worker.removeEventListener('error', onError);
        signal?.removeEventListener('abort', onAbort);
        if (activeVoiceFxWorkerJobReject === rejectOnce) {
          activeVoiceFxWorkerJobReject = null;
        }
      };

      const rejectOnce = (err?: unknown) => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(err);
      };

      const onAbort = () => {
        if (settled) return;
        resetVoiceEffectWorker('Aborted');
      };

      const onMessage = (ev: MessageEvent<{
        jobId: string;
        type?: 'progress' | 'result';
        progress?: number;
        ok?: boolean;
        channels?: Float32Array[];
        sampleRate?: number;
        error?: string;
      }>) => {
        const data = ev.data;
        if (!data || data.jobId !== jobId || settled) return;
        if (data.type === 'progress') {
          if (typeof data.progress === 'number') {
            onProgress?.(data.progress);
          }
          return;
        }
        settled = true;
        cleanup();
        if (data.ok && data.channels) {
          onProgress?.(100);
          resolve({
            channels: data.channels,
            sampleRate: data.sampleRate || targetSampleRate,
          });
        } else {
          reject(new Error(data.error || 'Voice effect worker failed'));
        }
      };

      const onError = (ev: ErrorEvent) => {
        if (settled) return;
        settled = true;
        cleanup();
        try {
          worker.terminate();
        } catch {}
        if (activeVoiceFxWorker === worker) {
          activeVoiceFxWorker = null;
        }
        reject(new Error(ev?.message || 'Voice effect worker crashed'));
      };

      activeVoiceFxWorkerJobReject = rejectOnce;
      worker.addEventListener('message', onMessage);
      worker.addEventListener('error', onError);
      signal?.addEventListener('abort', onAbort, { once: true });

      worker.postMessage(
        {
          jobId,
          channels: sourceChannels,
          sampleRate: targetSampleRate,
          defaultPresetId,
          defaultPitchSemitones,
          segments: activeSegments,
        },
        transferList
      );
    }
  );

  const out = ctx.createBuffer(
    processed.channels.length,
    processed.channels[0]?.length || buffer.length,
    processed.sampleRate
  );
  for (let c = 0; c < processed.channels.length; c++) {
    out.getChannelData(c).set(processed.channels[c]);
  }
  return out;
}

let activeVoiceFxPreviewSource: AudioBufferSourceNode | null = null;
let activeVoiceFxPreviewCtx: AudioContext | null = null;
let activeVoiceFxPreviewTimer: ReturnType<typeof setTimeout> | null = null;

export function stopPreviewVoiceEffectSnippet(): void {
  if (activeVoiceFxPreviewTimer) {
    clearTimeout(activeVoiceFxPreviewTimer);
    activeVoiceFxPreviewTimer = null;
  }
  if (activeVoiceFxPreviewSource) {
    try {
      activeVoiceFxPreviewSource.stop();
    } catch {}
    try {
      activeVoiceFxPreviewSource.disconnect();
    } catch {}
    activeVoiceFxPreviewSource = null;
  }
}

export async function previewVoiceEffectSnippet(
  sourceBuffer: AudioBuffer,
  presetId: VoiceEffectPresetId,
  customPitchSemitones?: number | null,
  startSec = 0,
  maxSnippetSec = 3.5,
  onEnded?: () => void
): Promise<void> {
  stopPreviewVoiceEffectSnippet();
  if (typeof window === 'undefined' || !sourceBuffer) return;

  const AudioContextCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) return;

  const ctx =
    activeVoiceFxPreviewCtx && activeVoiceFxPreviewCtx.state !== 'closed'
      ? activeVoiceFxPreviewCtx
      : (activeVoiceFxPreviewCtx = new AudioContextCtor());

  if (ctx.state === 'suspended') {
    await ctx.resume().catch(() => {});
  }

  const safeStartSample = Math.max(
    0,
    Math.min(
      Math.max(0, sourceBuffer.length - 1),
      Math.floor(Math.max(0, startSec) * sourceBuffer.sampleRate)
    )
  );
  const snippetSamples = Math.min(
    sourceBuffer.length - safeStartSample,
    Math.max(1024, Math.floor(maxSnippetSec * sourceBuffer.sampleRate))
  );
  const sliceChannels: Float32Array[] = [];
  const channelCount = Math.min(2, Math.max(1, sourceBuffer.numberOfChannels || 1));
  for (let c = 0; c < channelCount; c++) {
    sliceChannels.push(
      sourceBuffer.getChannelData(c).slice(safeStartSample, safeStartSample + snippetSamples)
    );
  }
  const processed = applyVoiceEffectToChannels(
    sliceChannels,
    sourceBuffer.sampleRate,
    presetId,
    customPitchSemitones
  );
  const buf = ctx.createBuffer(
    processed.channels.length,
    processed.channels[0]?.length || snippetSamples,
    processed.sampleRate
  );
  for (let c = 0; c < processed.channels.length; c++) {
    buf.getChannelData(c).set(processed.channels[c]);
  }

  const gain = ctx.createGain();
  gain.gain.value = 0.92;
  gain.connect(ctx.destination);

  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.connect(gain);
  activeVoiceFxPreviewSource = src;

  src.onended = () => {
    if (activeVoiceFxPreviewSource === src) {
      activeVoiceFxPreviewSource = null;
    }
    try {
      gain.disconnect();
    } catch {}
    onEnded?.();
  };
  src.start();

  activeVoiceFxPreviewTimer = setTimeout(() => {
    if (activeVoiceFxPreviewSource === src) {
      stopPreviewVoiceEffectSnippet();
      onEnded?.();
    }
  }, Math.ceil((buf.duration + 0.15) * 1000));
}
