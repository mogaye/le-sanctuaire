/**
 * AMBIANCE & SPATIAL AUDIO ENGINE
 * Real Web Audio API DSP engine (ConvolverNode IR synthesis, Delay/Ping-Pong,
 * Stereo/Spatial M/S + Distance + Movement, Modulation, Saturation/Distortion,
 * Filter, EQ, DynamicsCompressor, Procedural Textures & Atmospheric Layers).
 *
 * Strictly independent from voice identity transformation & Voice Director.
 */

export type AmbianceModuleType =
  | 'reverb'
  | 'echo'
  | 'delay'
  | 'spatial'
  | 'distortion'
  | 'saturation'
  | 'chorus'
  | 'flanger'
  | 'phaser'
  | 'modulation'
  | 'filter'
  | 'eq'
  | 'compression'
  | 'texture'
  | 'noise';

export type AmbianceLibraryCategory =
  | 'all'
  | 'presets'
  | 'environments'
  | 'reverbs'
  | 'echoes'
  | 'spatial_spaces'
  | 'spatial_voices'
  | 'textures';

export interface AmbianceChainNode {
  id: string;
  type: AmbianceModuleType;
  label: string;
  enabled: boolean;
  sourcePresetId?: string;
  params: Record<string, number | string>;
}

export interface AmbianceModuleMeta {
  type: AmbianceModuleType;
  label: string;
  shortLabel: string;
  description: string;
  defaultParams: Record<string, number | string>;
  controls: Array<{
    key: string;
    label: string;
    min: number;
    max: number;
    step: number;
    suffix: string;
  }>;
}

export interface AmbianceEffectPreset {
  id: string;
  name: string;
  category: Exclude<AmbianceLibraryCategory, 'all' | 'presets' | 'environments'>;
  description: string;
  moduleType: AmbianceModuleType;
  params: Record<string, number | string>;
}

export interface AcousticEnvironmentPreset {
  id: string;
  name: string;
  description: string;
  category: 'sacred' | 'hall' | 'historical' | 'nature' | 'studio';
  irType:
    | 'mosque'
    | 'cathedral'
    | 'palace'
    | 'conference'
    | 'studio'
    | 'cave'
    | 'tunnel'
    | 'empty_hall'
    | 'castle'
    | 'desert'
    | 'amphitheater'
    | 'stone_chamber'
    | 'library'
    | 'auditorium'
    | 'cinematic';
  reverbParams: {
    roomSize: number;
    decay: number;
    preDelayMs: number;
    wet: number;
    dry: number;
    damping: number;
    diffusion: number;
    earlyReflections: number;
    stereoWidth: number;
    shimmer?: number;
  };
  extraNodes?: Array<Omit<AmbianceChainNode, 'id'>>;
}

export interface AmbianceMasterPreset {
  id: string;
  name: string;
  description: string;
  isCustom?: boolean;
  environmentId?: string;
  chain: Array<Omit<AmbianceChainNode, 'id'>>;
}

export const AMBIANCE_MODULE_METAS: AmbianceModuleMeta[] = [
  {
    type: 'reverb',
    label: 'Réverbération',
    shortLabel: 'Réverb',
    description: 'Convolution acoustique réaliste (IR synthétisée)',
    defaultParams: {
      roomSize: 55,
      decay: 2.2,
      preDelayMs: 24,
      wet: 28,
      dry: 88,
      damping: 42,
      diffusion: 72,
      earlyReflections: 45,
      stereoWidth: 85,
      shimmer: 0,
      irType: 'hall',
    },
    controls: [
      { key: 'roomSize', label: 'Taille de pièce (Room Size)', min: 5, max: 100, step: 1, suffix: '%' },
      { key: 'decay', label: 'Durée (Decay)', min: 0.2, max: 12, step: 0.1, suffix: ' s' },
      { key: 'preDelayMs', label: 'Pré-délai (Pre-delay)', min: 0, max: 180, step: 1, suffix: ' ms' },
      { key: 'wet', label: 'Niveau effet (Wet)', min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'dry', label: 'Signal sec (Dry)', min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'damping', label: 'Amortissement (Damping)', min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'diffusion', label: 'Diffusion', min: 10, max: 100, step: 1, suffix: '%' },
      { key: 'earlyReflections', label: 'Réflexions précoces', min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'stereoWidth', label: 'Largeur stéréo', min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'shimmer', label: 'Shimmer (harmonique)', min: 0, max: 60, step: 1, suffix: '%' },
    ],
  },
  {
    type: 'echo',
    label: 'Écho',
    shortLabel: 'Écho',
    description: 'Écho filtré stéréo / ping-pong avec répétitions naturelles',
    defaultParams: {
      delayTimeMs: 320,
      feedback: 34,
      echoVolume: 24,
      stereoWidth: 70,
      repetitions: 4,
      highCutHz: 4200,
      lowCutHz: 180,
      pingPong: 0,
    },
    controls: [
      { key: 'delayTimeMs', label: 'Temps de délai (Delay Time)', min: 40, max: 1800, step: 10, suffix: ' ms' },
      { key: 'feedback', label: 'Réinjection (Feedback)', min: 0, max: 88, step: 1, suffix: '%' },
      { key: 'echoVolume', label: 'Volume de l’écho', min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'stereoWidth', label: 'Largeur stéréo', min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'repetitions', label: 'Nombre de répétitions', min: 1, max: 12, step: 1, suffix: '' },
      { key: 'highCutHz', label: 'Coupe-haut (High Cut)', min: 1200, max: 12000, step: 100, suffix: ' Hz' },
      { key: 'lowCutHz', label: 'Coupe-bas (Low Cut)', min: 40, max: 1200, step: 20, suffix: ' Hz' },
      { key: 'pingPong', label: 'Mode Ping-Pong (0/1)', min: 0, max: 1, step: 1, suffix: '' },
    ],
  },
  {
    type: 'delay',
    label: 'Delay',
    shortLabel: 'Delay',
    description: 'Delay stéréo précis pour profondeur ou rythme',
    defaultParams: {
      delayTimeMs: 220,
      feedback: 25,
      echoVolume: 20,
      stereoWidth: 60,
      highCutHz: 5500,
      lowCutHz: 120,
    },
    controls: [
      { key: 'delayTimeMs', label: 'Delay Time', min: 20, max: 1500, step: 10, suffix: ' ms' },
      { key: 'feedback', label: 'Feedback', min: 0, max: 82, step: 1, suffix: '%' },
      { key: 'echoVolume', label: 'Mix Wet', min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'stereoWidth', label: 'Stereo Spread', min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'highCutHz', label: 'High Cut', min: 1000, max: 12000, step: 100, suffix: ' Hz' },
      { key: 'lowCutHz', label: 'Low Cut', min: 40, max: 1200, step: 20, suffix: ' Hz' },
    ],
  },
  {
    type: 'spatial',
    label: 'Spatialisation',
    shortLabel: 'Spatial',
    description: 'Position 3D, largeur stéréo, distance, profondeur et mouvement',
    defaultParams: {
      stereoWidth: 115,
      pan: 0,
      distance: 18,
      depth: 25,
      movementRate: 0,
      movementIntensity: 0,
      movementDir: 0, // 0=auto-osc, 1=L->R, -1=R->L
    },
    controls: [
      { key: 'stereoWidth', label: 'Largeur stéréo (Width)', min: 0, max: 200, step: 2, suffix: '%' },
      { key: 'pan', label: 'Position / Pan', min: -100, max: 100, step: 2, suffix: '%' },
      { key: 'distance', label: 'Distance', min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'depth', label: 'Profondeur (Depth)', min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'movementRate', label: 'Vitesse mouvement', min: 0, max: 2, step: 0.05, suffix: ' Hz' },
      { key: 'movementIntensity', label: 'Intensité mouvement', min: 0, max: 100, step: 1, suffix: '%' },
    ],
  },
  {
    type: 'distortion',
    label: 'Distorsion',
    shortLabel: 'Disto',
    description: 'Coloration harmonique douce à marquée (WaveShaper)',
    defaultParams: { drive: 22, toneHz: 4800, mix: 18 },
    controls: [
      { key: 'drive', label: 'Gain / Drive', min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'toneHz', label: 'Filtre tonal', min: 800, max: 12000, step: 100, suffix: ' Hz' },
      { key: 'mix', label: 'Mix Wet', min: 0, max: 100, step: 1, suffix: '%' },
    ],
  },
  {
    type: 'saturation',
    label: 'Saturation',
    shortLabel: 'Satur.',
    description: 'Chaleur analogique bande / lampe',
    defaultParams: { warmth: 35, drive: 28, mix: 32 },
    controls: [
      { key: 'warmth', label: 'Chaleur', min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'drive', label: 'Harmoniques', min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'mix', label: 'Mix Wet', min: 0, max: 100, step: 1, suffix: '%' },
    ],
  },
  {
    type: 'chorus',
    label: 'Chorus',
    shortLabel: 'Chorus',
    description: 'Élargissement stéréo doux et voix ample',
    defaultParams: { rate: 0.85, depth: 32, mix: 22 },
    controls: [
      { key: 'rate', label: 'Vitesse (Rate)', min: 0.1, max: 5, step: 0.05, suffix: ' Hz' },
      { key: 'depth', label: 'Profondeur (Depth)', min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'mix', label: 'Mix Wet', min: 0, max: 100, step: 1, suffix: '%' },
    ],
  },
  {
    type: 'flanger',
    label: 'Flanger',
    shortLabel: 'Flanger',
    description: 'Balayage métallique subtil ou cinématographique',
    defaultParams: { rate: 0.35, depth: 35, feedback: 28, mix: 20 },
    controls: [
      { key: 'rate', label: 'Rate', min: 0.05, max: 3, step: 0.05, suffix: ' Hz' },
      { key: 'depth', label: 'Depth', min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'feedback', label: 'Feedback', min: 0, max: 75, step: 1, suffix: '%' },
      { key: 'mix', label: 'Mix Wet', min: 0, max: 100, step: 1, suffix: '%' },
    ],
  },
  {
    type: 'phaser',
    label: 'Phaser',
    shortLabel: 'Phaser',
    description: 'Rotation de phase soyeuse multi-étages',
    defaultParams: { rate: 0.45, depth: 45, frequency: 900, mix: 22 },
    controls: [
      { key: 'rate', label: 'Rate', min: 0.05, max: 4, step: 0.05, suffix: ' Hz' },
      { key: 'depth', label: 'Depth', min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'frequency', label: 'Fréquence centrale', min: 200, max: 4000, step: 50, suffix: ' Hz' },
      { key: 'mix', label: 'Mix Wet', min: 0, max: 100, step: 1, suffix: '%' },
    ],
  },
  {
    type: 'modulation',
    label: 'Modulation',
    shortLabel: 'Modul.',
    description: 'Trémolo / vibration spatiale organique',
    defaultParams: { rate: 2.2, depth: 24, frequency: 240, mix: 25 },
    controls: [
      { key: 'rate', label: 'Rate', min: 0.1, max: 12, step: 0.1, suffix: ' Hz' },
      { key: 'depth', label: 'Depth', min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'frequency', label: 'Fréquence', min: 60, max: 1600, step: 10, suffix: ' Hz' },
      { key: 'mix', label: 'Mix', min: 0, max: 100, step: 1, suffix: '%' },
    ],
  },
  {
    type: 'filter',
    label: 'Filtre',
    shortLabel: 'Filtre',
    description: 'Coupe-bas & coupe-haut musical (radio, téléphone, aérien)',
    defaultParams: { lowCutHz: 80, highCutHz: 11000, resonance: 0.7 },
    controls: [
      { key: 'lowCutHz', label: 'Coupe-bas', min: 20, max: 1500, step: 10, suffix: ' Hz' },
      { key: 'highCutHz', label: 'Coupe-haut', min: 1000, max: 18000, step: 100, suffix: ' Hz' },
      { key: 'resonance', label: 'Résonance (Q)', min: 0.5, max: 6, step: 0.1, suffix: '' },
    ],
  },
  {
    type: 'eq',
    label: 'Égalisation',
    shortLabel: 'EQ',
    description: 'Égaliseur 3 bandes studio (Graves, Médiums, Aigus)',
    defaultParams: { lowDb: 0, midDb: 0, highDb: 0, midHz: 1800 },
    controls: [
      { key: 'lowDb', label: 'Graves (140 Hz)', min: -12, max: 12, step: 0.5, suffix: ' dB' },
      { key: 'midDb', label: 'Médiums', min: -12, max: 12, step: 0.5, suffix: ' dB' },
      { key: 'midHz', label: 'Fréquence médiums', min: 300, max: 5000, step: 50, suffix: ' Hz' },
      { key: 'highDb', label: 'Aigus (6.5 kHz)', min: -12, max: 12, step: 0.5, suffix: ' dB' },
    ],
  },
  {
    type: 'compression',
    label: 'Compression',
    shortLabel: 'Comp.',
    description: 'DynamicsCompressorNode transparent pour voix studio',
    defaultParams: { thresholdDb: -18, ratio: 3.2, attackMs: 12, releaseMs: 140, makeupDb: 2 },
    controls: [
      { key: 'thresholdDb', label: 'Seuil (Threshold)', min: -40, max: -2, step: 1, suffix: ' dB' },
      { key: 'ratio', label: 'Ratio', min: 1, max: 12, step: 0.2, suffix: ':1' },
      { key: 'attackMs', label: 'Attack', min: 1, max: 100, step: 1, suffix: ' ms' },
      { key: 'releaseMs', label: 'Release', min: 20, max: 600, step: 10, suffix: ' ms' },
      { key: 'makeupDb', label: 'Gain (Makeup)', min: -4, max: 12, step: 0.5, suffix: ' dB' },
    ],
  },
  {
    type: 'texture',
    label: 'Texture sonore',
    shortLabel: 'Texture',
    description: 'Air chaud/froid, drone harmonique, pad cinématographique, grain',
    defaultParams: { intensity: 28, warmth: 55, brightness: 45, density: 42, textureKind: 'warm_air' },
    controls: [
      { key: 'intensity', label: 'Intensité', min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'warmth', label: 'Chaleur (Warmth)', min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'brightness', label: 'Clarté (Brightness)', min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'density', label: 'Densité', min: 0, max: 100, step: 1, suffix: '%' },
    ],
  },
  {
    type: 'noise',
    label: 'Bruit atmosphérique',
    shortLabel: 'Air / Bruit',
    description: 'Souffle analogique, bande magnétique ou air ambiant discret',
    defaultParams: { intensity: 16, warmth: 60, brightness: 35, density: 50 },
    controls: [
      { key: 'intensity', label: 'Intensité', min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'warmth', label: 'Chaleur', min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'brightness', label: 'Brillance', min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'density', label: 'Densité', min: 0, max: 100, step: 1, suffix: '%' },
    ],
  },
];

export const AMBIANCE_MODULE_MAP = new Map(AMBIANCE_MODULE_METAS.map((m) => [m.type, m]));

// =============================================================================
// 1. 15 ACOUSTIC ENVIRONMENTS (TRUE IR SYNTHESIS)
// =============================================================================

export const ACOUSTIC_ENVIRONMENTS: AcousticEnvironmentPreset[] = [
  {
    id: 'env_mosque',
    name: 'Mosquée monumentale',
    description: 'Grande coupole de pierre, queue chaude et ample très respectueuse de la voix',
    category: 'sacred',
    irType: 'mosque',
    reverbParams: { roomSize: 88, decay: 3.8, preDelayMs: 42, wet: 34, dry: 85, damping: 38, diffusion: 86, earlyReflections: 58, stereoWidth: 96, shimmer: 6 },
  },
  {
    id: 'env_cathedral',
    name: 'Cathédrale ancienne',
    description: 'Voûtes immenses en pierre, diffusion très large et longue traînée majestueuse',
    category: 'sacred',
    irType: 'cathedral',
    reverbParams: { roomSize: 96, decay: 5.4, preDelayMs: 56, wet: 38, dry: 80, damping: 30, diffusion: 92, earlyReflections: 64, stereoWidth: 100, shimmer: 12 },
  },
  {
    id: 'env_palace',
    name: 'Palais historique',
    description: 'Marbre et plafonds hauts, réflexions nobles et claires',
    category: 'historical',
    irType: 'palace',
    reverbParams: { roomSize: 78, decay: 2.9, preDelayMs: 32, wet: 30, dry: 88, damping: 34, diffusion: 80, earlyReflections: 68, stereoWidth: 92, shimmer: 4 },
  },
  {
    id: 'env_conference',
    name: 'Salle de conférence',
    description: 'Acoustique équilibrée, très intelligible, réflexions courtes maîtrisées',
    category: 'hall',
    irType: 'conference',
    reverbParams: { roomSize: 42, decay: 1.0, preDelayMs: 14, wet: 18, dry: 95, damping: 58, diffusion: 62, earlyReflections: 42, stereoWidth: 68 },
  },
  {
    id: 'env_studio',
    name: 'Studio professionnel',
    description: 'Cabine traitée acoustiquement, présence proche et netteté absolue',
    category: 'studio',
    irType: 'studio',
    reverbParams: { roomSize: 18, decay: 0.45, preDelayMs: 8, wet: 10, dry: 100, damping: 72, diffusion: 55, earlyReflections: 28, stereoWidth: 54 },
  },
  {
    id: 'env_cave',
    name: 'Grotte profonde',
    description: 'Parois minérales irrégulières, résonances graves et écho sombre',
    category: 'nature',
    irType: 'cave',
    reverbParams: { roomSize: 90, decay: 4.6, preDelayMs: 65, wet: 42, dry: 78, damping: 54, diffusion: 70, earlyReflections: 76, stereoWidth: 96 },
    extraNodes: [
      { type: 'echo', label: 'Écho de grotte', enabled: true, params: { delayTimeMs: 490, feedback: 42, echoVolume: 22, stereoWidth: 85, repetitions: 5, highCutHz: 2600, lowCutHz: 200, pingPong: 1 } },
    ],
  },
  {
    id: 'env_tunnel',
    name: 'Tunnel souterrain',
    description: 'Réflexions métalliques et étroites avec rebonds rapprochés',
    category: 'historical',
    irType: 'tunnel',
    reverbParams: { roomSize: 72, decay: 3.1, preDelayMs: 28, wet: 38, dry: 82, damping: 46, diffusion: 58, earlyReflections: 82, stereoWidth: 64 },
    extraNodes: [
      { type: 'echo', label: 'Rebonds tunnel', enabled: true, params: { delayTimeMs: 260, feedback: 46, echoVolume: 24, stereoWidth: 50, repetitions: 6, highCutHz: 3400, lowCutHz: 260, pingPong: 0 } },
    ],
  },
  {
    id: 'env_empty_hall',
    name: 'Grande salle vide',
    description: 'Air vaste non meublé, queue claire et réflexions précoces nettes',
    category: 'hall',
    irType: 'empty_hall',
    reverbParams: { roomSize: 80, decay: 2.8, preDelayMs: 36, wet: 32, dry: 86, damping: 28, diffusion: 76, earlyReflections: 74, stereoWidth: 90 },
  },
  {
    id: 'env_castle',
    name: 'Château médiéval',
    description: 'Murs épais en pierre brute, atmosphère ancienne et solennelle',
    category: 'historical',
    irType: 'castle',
    reverbParams: { roomSize: 84, decay: 3.5, preDelayMs: 44, wet: 35, dry: 84, damping: 48, diffusion: 78, earlyReflections: 70, stereoWidth: 88 },
  },
  {
    id: 'env_desert',
    name: 'Désert ouvert',
    description: 'Espace infini à ciel ouvert, rare réflexion lointaine de dune',
    category: 'nature',
    irType: 'desert',
    reverbParams: { roomSize: 95, decay: 1.4, preDelayMs: 85, wet: 16, dry: 94, damping: 68, diffusion: 42, earlyReflections: 18, stereoWidth: 100 },
    extraNodes: [
      { type: 'echo', label: 'Écho lointain du désert', enabled: true, params: { delayTimeMs: 780, feedback: 22, echoVolume: 14, stereoWidth: 95, repetitions: 3, highCutHz: 2400, lowCutHz: 240, pingPong: 1 } },
    ],
  },
  {
    id: 'env_amphitheater',
    name: 'Amphithéâtre antique',
    description: 'Gradins en pierre semi-circulaires, projection claire et ouverte',
    category: 'historical',
    irType: 'amphitheater',
    reverbParams: { roomSize: 82, decay: 2.1, preDelayMs: 52, wet: 26, dry: 90, damping: 40, diffusion: 65, earlyReflections: 66, stereoWidth: 96 },
  },
  {
    id: 'env_stone_chamber',
    name: 'Salle de pierre',
    description: 'Pièce minérale dense, résonance grave et présence intime',
    category: 'historical',
    irType: 'stone_chamber',
    reverbParams: { roomSize: 58, decay: 2.3, preDelayMs: 22, wet: 33, dry: 86, damping: 42, diffusion: 72, earlyReflections: 78, stereoWidth: 74 },
  },
  {
    id: 'env_library',
    name: 'Bibliothèque ancienne',
    description: 'Bois chaleureux et livres absorbants, halo intime et feutré',
    category: 'studio',
    irType: 'library',
    reverbParams: { roomSize: 38, decay: 0.95, preDelayMs: 16, wet: 16, dry: 96, damping: 70, diffusion: 68, earlyReflections: 38, stereoWidth: 70 },
  },
  {
    id: 'env_auditorium',
    name: 'Grand auditorium',
    description: 'Acoustique de concert équilibrée, projection noble et large',
    category: 'hall',
    irType: 'auditorium',
    reverbParams: { roomSize: 86, decay: 2.6, preDelayMs: 38, wet: 28, dry: 89, damping: 44, diffusion: 88, earlyReflections: 56, stereoWidth: 98 },
  },
  {
    id: 'env_cinematic',
    name: 'Espace cinématographique',
    description: 'Immense espace stéréo sombre et enveloppant façon bande-annonce',
    category: 'hall',
    irType: 'cinematic',
    reverbParams: { roomSize: 98, decay: 5.0, preDelayMs: 58, wet: 36, dry: 84, damping: 36, diffusion: 94, earlyReflections: 48, stereoWidth: 100, shimmer: 10 },
    extraNodes: [
      { type: 'spatial', label: 'Largeur cinéma', enabled: true, params: { stereoWidth: 138, pan: 0, distance: 16, depth: 42, movementRate: 0, movementIntensity: 0 } },
    ],
  },
];

// =============================================================================
// 2. 100 AUDIO EFFECTS (20 REVERBS + 20 ECHOES + 20 SPATIAL + 20 VOICES + 20 TEXTURES)
// =============================================================================

export const REVERB_EFFECTS_20: AmbianceEffectPreset[] = [
  { id: 'rev_small_room', name: 'Small Room Reverb', category: 'reverbs', description: 'Petite pièce intime et naturelle', moduleType: 'reverb', params: { roomSize: 22, decay: 0.65, preDelayMs: 10, wet: 18, dry: 96, damping: 62, diffusion: 65, earlyReflections: 40, stereoWidth: 65, irType: 'studio' } },
  { id: 'rev_large_room', name: 'Large Room Reverb', category: 'reverbs', description: 'Grande pièce aérée et chaleureuse', moduleType: 'reverb', params: { roomSize: 55, decay: 1.6, preDelayMs: 22, wet: 24, dry: 92, damping: 46, diffusion: 76, earlyReflections: 52, stereoWidth: 84, irType: 'empty_hall' } },
  { id: 'rev_studio', name: 'Studio Reverb', category: 'reverbs', description: 'Réverbération de studio maîtrisée et propre', moduleType: 'reverb', params: { roomSize: 30, decay: 0.9, preDelayMs: 16, wet: 16, dry: 98, damping: 60, diffusion: 78, earlyReflections: 35, stereoWidth: 74, irType: 'studio' } },
  { id: 'rev_cathedral', name: 'Cathedral Reverb', category: 'reverbs', description: 'Immenses voûtes et longue traînée sacrée', moduleType: 'reverb', params: { roomSize: 96, decay: 5.8, preDelayMs: 55, wet: 38, dry: 82, damping: 28, diffusion: 94, earlyReflections: 62, stereoWidth: 100, shimmer: 8, irType: 'cathedral' } },
  { id: 'rev_mosque_hall', name: 'Mosque Hall Reverb', category: 'reverbs', description: 'Coupole ample et chaude adaptée aux rappels', moduleType: 'reverb', params: { roomSize: 88, decay: 3.9, preDelayMs: 44, wet: 34, dry: 86, damping: 38, diffusion: 86, earlyReflections: 58, stereoWidth: 96, shimmer: 6, irType: 'mosque' } },
  { id: 'rev_ancient_hall', name: 'Ancient Hall Reverb', category: 'reverbs', description: 'Grande salle antique en pierre', moduleType: 'reverb', params: { roomSize: 78, decay: 3.1, preDelayMs: 36, wet: 32, dry: 85, damping: 44, diffusion: 80, earlyReflections: 68, stereoWidth: 90, irType: 'castle' } },
  { id: 'rev_grand_palace', name: 'Grand Palace Reverb', category: 'reverbs', description: 'Palais de marbre lumineux et noble', moduleType: 'reverb', params: { roomSize: 82, decay: 3.2, preDelayMs: 34, wet: 30, dry: 88, damping: 32, diffusion: 84, earlyReflections: 66, stereoWidth: 94, irType: 'palace' } },
  { id: 'rev_underground', name: 'Underground Reverb', category: 'reverbs', description: 'Cavité souterraine sourde et dense', moduleType: 'reverb', params: { roomSize: 68, decay: 2.8, preDelayMs: 28, wet: 38, dry: 82, damping: 62, diffusion: 66, earlyReflections: 78, stereoWidth: 74, irType: 'stone_chamber' } },
  { id: 'rev_cave', name: 'Cave Reverb', category: 'reverbs', description: 'Grotte profonde aux échos minéraux', moduleType: 'reverb', params: { roomSize: 90, decay: 4.5, preDelayMs: 60, wet: 42, dry: 78, damping: 54, diffusion: 72, earlyReflections: 80, stereoWidth: 94, irType: 'cave' } },
  { id: 'rev_tunnel', name: 'Tunnel Reverb', category: 'reverbs', description: 'Tunnel long avec rebonds resserrés', moduleType: 'reverb', params: { roomSize: 72, decay: 3.3, preDelayMs: 26, wet: 38, dry: 80, damping: 45, diffusion: 56, earlyReflections: 84, stereoWidth: 62, irType: 'tunnel' } },
  { id: 'rev_deep_hall', name: 'Deep Hall Reverb', category: 'reverbs', description: 'Salle profonde et veloutée', moduleType: 'reverb', params: { roomSize: 85, decay: 4.2, preDelayMs: 42, wet: 34, dry: 86, damping: 52, diffusion: 88, earlyReflections: 54, stereoWidth: 96, irType: 'auditorium' } },
  { id: 'rev_cinematic', name: 'Cinematic Reverb', category: 'reverbs', description: 'Ampleur grand écran moderne', moduleType: 'reverb', params: { roomSize: 94, decay: 4.8, preDelayMs: 58, wet: 35, dry: 85, damping: 36, diffusion: 92, earlyReflections: 48, stereoWidth: 100, shimmer: 12, irType: 'cinematic' } },
  { id: 'rev_plate', name: 'Plate Reverb', category: 'reverbs', description: 'Plaque métallique vintage lisse et dense', moduleType: 'reverb', params: { roomSize: 50, decay: 2.0, preDelayMs: 8, wet: 26, dry: 92, damping: 24, diffusion: 96, earlyReflections: 22, stereoWidth: 92, irType: 'palace' } },
  { id: 'rev_spring', name: 'Spring Reverb', category: 'reverbs', description: 'Ressort analogique rétro reconnaissable', moduleType: 'reverb', params: { roomSize: 38, decay: 1.5, preDelayMs: 12, wet: 26, dry: 90, damping: 40, diffusion: 48, earlyReflections: 70, stereoWidth: 60, irType: 'tunnel' } },
  { id: 'rev_vintage', name: 'Vintage Reverb', category: 'reverbs', description: 'Chambre d’écho chaude des années 60', moduleType: 'reverb', params: { roomSize: 52, decay: 2.2, preDelayMs: 24, wet: 26, dry: 90, damping: 68, diffusion: 74, earlyReflections: 44, stereoWidth: 72, irType: 'library' } },
  { id: 'rev_infinite', name: 'Infinite Reverb', category: 'reverbs', description: 'Sustain quasi infini méditatif', moduleType: 'reverb', params: { roomSize: 100, decay: 10.5, preDelayMs: 48, wet: 42, dry: 78, damping: 26, diffusion: 98, earlyReflections: 38, stereoWidth: 100, shimmer: 16, irType: 'cinematic' } },
  { id: 'rev_shimmer', name: 'Shimmer Reverb', category: 'reverbs', description: 'Halo céleste enrichi à l’octave supérieure', moduleType: 'reverb', params: { roomSize: 92, decay: 5.5, preDelayMs: 50, wet: 36, dry: 84, damping: 22, diffusion: 95, earlyReflections: 32, stereoWidth: 100, shimmer: 42, irType: 'cathedral' } },
  { id: 'rev_dark', name: 'Dark Reverb', category: 'reverbs', description: 'Réverbération sombre et mystérieuse sans aigus', moduleType: 'reverb', params: { roomSize: 78, decay: 3.6, preDelayMs: 36, wet: 34, dry: 86, damping: 86, diffusion: 80, earlyReflections: 48, stereoWidth: 88, irType: 'cave' } },
  { id: 'rev_bright', name: 'Bright Reverb', category: 'reverbs', description: 'Queue lumineuse et cristalline', moduleType: 'reverb', params: { roomSize: 66, decay: 2.5, preDelayMs: 26, wet: 26, dry: 92, damping: 14, diffusion: 88, earlyReflections: 52, stereoWidth: 94, irType: 'palace' } },
  { id: 'rev_ethereal', name: 'Ethereal Reverb', category: 'reverbs', description: 'Espace flottant aérien et onirique', moduleType: 'reverb', params: { roomSize: 96, decay: 6.4, preDelayMs: 72, wet: 40, dry: 80, damping: 30, diffusion: 98, earlyReflections: 22, stereoWidth: 100, shimmer: 28, irType: 'cinematic' } },
];

export const ECHO_EFFECTS_20: AmbianceEffectPreset[] = [
  { id: 'ech_short', name: 'Short Echo', category: 'echoes', description: 'Écho court et propre pour épaissir la voix', moduleType: 'echo', params: { delayTimeMs: 140, feedback: 18, echoVolume: 18, stereoWidth: 50, repetitions: 2, highCutHz: 5200, lowCutHz: 180, pingPong: 0 } },
  { id: 'ech_long', name: 'Long Echo', category: 'echoes', description: 'Répétitions longues et espacées', moduleType: 'echo', params: { delayTimeMs: 680, feedback: 42, echoVolume: 24, stereoWidth: 75, repetitions: 5, highCutHz: 3800, lowCutHz: 200, pingPong: 0 } },
  { id: 'ech_deep', name: 'Deep Echo', category: 'echoes', description: 'Écho grave et feutré', moduleType: 'echo', params: { delayTimeMs: 520, feedback: 44, echoVolume: 26, stereoWidth: 80, repetitions: 5, highCutHz: 2100, lowCutHz: 110, pingPong: 0 } },
  { id: 'ech_cinematic', name: 'Cinematic Echo', category: 'echoes', description: 'Écho large de fin de phrase cinéma', moduleType: 'echo', params: { delayTimeMs: 460, feedback: 40, echoVolume: 24, stereoWidth: 96, repetitions: 4, highCutHz: 3600, lowCutHz: 220, pingPong: 1 } },
  { id: 'ech_mountain', name: 'Mountain Echo', category: 'echoes', description: 'Long rebond lointain en vallée de montagne', moduleType: 'echo', params: { delayTimeMs: 920, feedback: 48, echoVolume: 24, stereoWidth: 98, repetitions: 5, highCutHz: 2500, lowCutHz: 260, pingPong: 1 } },
  { id: 'ech_cave', name: 'Cave Echo', category: 'echoes', description: 'Rebonds multiples dans une grotte', moduleType: 'echo', params: { delayTimeMs: 390, feedback: 52, echoVolume: 28, stereoWidth: 85, repetitions: 6, highCutHz: 2200, lowCutHz: 180, pingPong: 1 } },
  { id: 'ech_tunnel', name: 'Tunnel Echo', category: 'echoes', description: 'Écho rapide et métallique en tunnel', moduleType: 'echo', params: { delayTimeMs: 210, feedback: 54, echoVolume: 28, stereoWidth: 55, repetitions: 7, highCutHz: 3400, lowCutHz: 320, pingPong: 0 } },
  { id: 'ech_cathedral', name: 'Cathedral Echo', category: 'echoes', description: 'Rebond ample sous haute voûte', moduleType: 'echo', params: { delayTimeMs: 560, feedback: 46, echoVolume: 26, stereoWidth: 92, repetitions: 5, highCutHz: 3200, lowCutHz: 200, pingPong: 1 } },
  { id: 'ech_mosque', name: 'Mosque Echo', category: 'echoes', description: 'Écho doux et solennel sous grande coupole', moduleType: 'echo', params: { delayTimeMs: 420, feedback: 34, echoVolume: 22, stereoWidth: 88, repetitions: 4, highCutHz: 3500, lowCutHz: 180, pingPong: 1 } },
  { id: 'ech_ancient', name: 'Ancient Echo', category: 'echoes', description: 'Écho chaleureux filtré comme dans une ruine', moduleType: 'echo', params: { delayTimeMs: 600, feedback: 40, echoVolume: 24, stereoWidth: 78, repetitions: 4, highCutHz: 2400, lowCutHz: 280, pingPong: 0 } },
  { id: 'ech_metallic', name: 'Metallic Echo', category: 'echoes', description: 'Délai court très résonnant', moduleType: 'echo', params: { delayTimeMs: 80, feedback: 68, echoVolume: 26, stereoWidth: 70, repetitions: 9, highCutHz: 6500, lowCutHz: 420, pingPong: 0 } },
  { id: 'ech_slapback', name: 'Slapback Echo', category: 'echoes', description: 'Rebond unique vintage radio / rockabilly', moduleType: 'echo', params: { delayTimeMs: 110, feedback: 8, echoVolume: 28, stereoWidth: 40, repetitions: 1, highCutHz: 4800, lowCutHz: 160, pingPong: 0 } },
  { id: 'ech_stereo', name: 'Stereo Echo', category: 'echoes', description: 'Répétitions décalées gauche / droite', moduleType: 'echo', params: { delayTimeMs: 310, feedback: 36, echoVolume: 24, stereoWidth: 100, repetitions: 4, highCutHz: 4600, lowCutHz: 160, pingPong: 0 } },
  { id: 'ech_pingpong', name: 'Ping Pong Echo', category: 'echoes', description: 'Alternance franche gauche ↔ droite', moduleType: 'echo', params: { delayTimeMs: 360, feedback: 45, echoVolume: 26, stereoWidth: 100, repetitions: 6, highCutHz: 4400, lowCutHz: 180, pingPong: 1 } },
  { id: 'ech_repeating', name: 'Repeating Echo', category: 'echoes', description: 'Nombreuses répétitions rythmiques nettes', moduleType: 'echo', params: { delayTimeMs: 340, feedback: 64, echoVolume: 26, stereoWidth: 72, repetitions: 9, highCutHz: 4800, lowCutHz: 200, pingPong: 0 } },
  { id: 'ech_distant', name: 'Distant Echo', category: 'echoes', description: 'Écho très atténué dans les aigus, lointain', moduleType: 'echo', params: { delayTimeMs: 840, feedback: 32, echoVolume: 20, stereoWidth: 90, repetitions: 3, highCutHz: 1900, lowCutHz: 320, pingPong: 1 } },
  { id: 'ech_atmospheric', name: 'Atmospheric Echo', category: 'echoes', description: 'Écho vaporeux qui fond dans la pièce', moduleType: 'echo', params: { delayTimeMs: 510, feedback: 50, echoVolume: 24, stereoWidth: 96, repetitions: 6, highCutHz: 2900, lowCutHz: 220, pingPong: 1 } },
  { id: 'ech_dark', name: 'Dark Echo', category: 'echoes', description: 'Répétitions sourdes et inquiétantes', moduleType: 'echo', params: { delayTimeMs: 470, feedback: 52, echoVolume: 26, stereoWidth: 82, repetitions: 6, highCutHz: 1600, lowCutHz: 120, pingPong: 0 } },
  { id: 'ech_dream', name: 'Dream Echo', category: 'echoes', description: 'Écho doux et flottant façon rêve', moduleType: 'echo', params: { delayTimeMs: 420, feedback: 56, echoVolume: 24, stereoWidth: 100, repetitions: 7, highCutHz: 3400, lowCutHz: 240, pingPong: 1 } },
  { id: 'ech_infinite', name: 'Infinite Echo', category: 'echoes', description: 'Boucle longue presque infinie (contrôlée)', moduleType: 'echo', params: { delayTimeMs: 580, feedback: 82, echoVolume: 22, stereoWidth: 96, repetitions: 12, highCutHz: 2800, lowCutHz: 220, pingPong: 1 } },
];

export const SPATIAL_SPACE_EFFECTS_20: AmbianceEffectPreset[] = [
  { id: 'spc_large_cinematic', name: 'Large Cinematic Space', category: 'spatial_spaces', description: 'Vaste champ cinéma ouvert', moduleType: 'reverb', params: { roomSize: 94, decay: 4.5, preDelayMs: 52, wet: 34, dry: 86, damping: 38, diffusion: 92, earlyReflections: 52, stereoWidth: 100, shimmer: 8, irType: 'cinematic' } },
  { id: 'spc_infinite', name: 'Infinite Space', category: 'spatial_spaces', description: 'Horizon sonore sans murs', moduleType: 'reverb', params: { roomSize: 100, decay: 9.0, preDelayMs: 65, wet: 40, dry: 80, damping: 28, diffusion: 98, earlyReflections: 20, stereoWidth: 100, shimmer: 18, irType: 'cinematic' } },
  { id: 'spc_deep_space', name: 'Deep Space', category: 'spatial_spaces', description: 'Vide cosmique profond et sombre', moduleType: 'reverb', params: { roomSize: 100, decay: 7.5, preDelayMs: 75, wet: 42, dry: 78, damping: 64, diffusion: 94, earlyReflections: 14, stereoWidth: 100, irType: 'cinematic' } },
  { id: 'spc_underground', name: 'Underground Atmosphere', category: 'spatial_spaces', description: 'Sous-sol minéral fermé et profond', moduleType: 'reverb', params: { roomSize: 70, decay: 3.1, preDelayMs: 30, wet: 38, dry: 82, damping: 66, diffusion: 68, earlyReflections: 80, stereoWidth: 74, irType: 'stone_chamber' } },
  { id: 'spc_ancient_palace', name: 'Ancient Palace Atmosphere', category: 'spatial_spaces', description: 'Cour royale en marbre antique', moduleType: 'reverb', params: { roomSize: 82, decay: 3.2, preDelayMs: 38, wet: 31, dry: 88, damping: 36, diffusion: 84, earlyReflections: 66, stereoWidth: 94, irType: 'palace' } },
  { id: 'spc_historical_hall', name: 'Historical Hall Atmosphere', category: 'spatial_spaces', description: 'Grande galerie historique boisée', moduleType: 'reverb', params: { roomSize: 76, decay: 2.5, preDelayMs: 32, wet: 28, dry: 89, damping: 48, diffusion: 82, earlyReflections: 58, stereoWidth: 88, irType: 'auditorium' } },
  { id: 'spc_sacred_hall', name: 'Sacred Hall Atmosphere', category: 'spatial_spaces', description: 'Sanctuaire silencieux et recueilli', moduleType: 'reverb', params: { roomSize: 88, decay: 4.0, preDelayMs: 46, wet: 34, dry: 86, damping: 40, diffusion: 90, earlyReflections: 50, stereoWidth: 98, shimmer: 8, irType: 'mosque' } },
  { id: 'spc_desert', name: 'Desert Atmosphere', category: 'spatial_spaces', description: 'Air sec et vaste étendue ouverte', moduleType: 'reverb', params: { roomSize: 92, decay: 1.3, preDelayMs: 90, wet: 18, dry: 94, damping: 72, diffusion: 40, earlyReflections: 16, stereoWidth: 100, irType: 'desert' } },
  { id: 'spc_mountain', name: 'Mountain Atmosphere', category: 'spatial_spaces', description: 'Sommet vaste avec réflexions éloignées', moduleType: 'reverb', params: { roomSize: 96, decay: 2.8, preDelayMs: 95, wet: 24, dry: 90, damping: 58, diffusion: 46, earlyReflections: 28, stereoWidth: 100, irType: 'amphitheater' } },
  { id: 'spc_empty_room', name: 'Empty Room Atmosphere', category: 'spatial_spaces', description: 'Pièce nue avec écho de murs lisses', moduleType: 'reverb', params: { roomSize: 56, decay: 1.8, preDelayMs: 18, wet: 30, dry: 86, damping: 30, diffusion: 60, earlyReflections: 80, stereoWidth: 78, irType: 'empty_hall' } },
  { id: 'spc_massive_interior', name: 'Massive Interior Atmosphere', category: 'spatial_spaces', description: 'Hall monumental gigantesque', moduleType: 'reverb', params: { roomSize: 98, decay: 5.2, preDelayMs: 60, wet: 36, dry: 84, damping: 42, diffusion: 90, earlyReflections: 64, stereoWidth: 100, irType: 'cathedral' } },
  { id: 'spc_narrow_corridor', name: 'Narrow Corridor Atmosphere', category: 'spatial_spaces', description: 'Couloir étroit très réfléchissant', moduleType: 'reverb', params: { roomSize: 42, decay: 1.6, preDelayMs: 10, wet: 34, dry: 84, damping: 40, diffusion: 48, earlyReflections: 90, stereoWidth: 42, irType: 'tunnel' } },
  { id: 'spc_stone_chamber', name: 'Stone Chamber Atmosphere', category: 'spatial_spaces', description: 'Chambre de pierre dense et grave', moduleType: 'reverb', params: { roomSize: 58, decay: 2.4, preDelayMs: 22, wet: 34, dry: 85, damping: 46, diffusion: 72, earlyReflections: 78, stereoWidth: 72, irType: 'stone_chamber' } },
  { id: 'spc_medieval_castle', name: 'Medieval Castle Atmosphere', category: 'spatial_spaces', description: 'Salle de garde en pierre ancienne', moduleType: 'reverb', params: { roomSize: 82, decay: 3.4, preDelayMs: 42, wet: 34, dry: 85, damping: 50, diffusion: 78, earlyReflections: 72, stereoWidth: 88, irType: 'castle' } },
  { id: 'spc_ancient_library', name: 'Ancient Library Atmosphere', category: 'spatial_spaces', description: 'Bois feutré et silence de lecture', moduleType: 'reverb', params: { roomSize: 36, decay: 0.9, preDelayMs: 16, wet: 16, dry: 96, damping: 74, diffusion: 66, earlyReflections: 36, stereoWidth: 68, irType: 'library' } },
  { id: 'spc_monumental_arch', name: 'Monumental Architecture', category: 'spatial_spaces', description: 'Grandes colonnes de marbre en plein air', moduleType: 'reverb', params: { roomSize: 92, decay: 3.8, preDelayMs: 54, wet: 32, dry: 86, damping: 32, diffusion: 86, earlyReflections: 66, stereoWidth: 98, irType: 'palace' } },
  { id: 'spc_floating', name: 'Floating Atmosphere', category: 'spatial_spaces', description: 'Voix en apesanteur sans attaque dure', moduleType: 'reverb', params: { roomSize: 90, decay: 5.0, preDelayMs: 80, wet: 38, dry: 82, damping: 38, diffusion: 96, earlyReflections: 14, stereoWidth: 100, shimmer: 20, irType: 'cinematic' } },
  { id: 'spc_dreamlike', name: 'Dreamlike Space', category: 'spatial_spaces', description: 'Espace brumeux doux et onirique', moduleType: 'reverb', params: { roomSize: 88, decay: 5.6, preDelayMs: 66, wet: 40, dry: 80, damping: 46, diffusion: 98, earlyReflections: 18, stereoWidth: 100, shimmer: 24, irType: 'cinematic' } },
  { id: 'spc_dark_cinematic', name: 'Dark Cinematic Space', category: 'spatial_spaces', description: 'Grand espace tendu et sombre', moduleType: 'reverb', params: { roomSize: 92, decay: 4.8, preDelayMs: 48, wet: 36, dry: 84, damping: 80, diffusion: 88, earlyReflections: 44, stereoWidth: 98, irType: 'cave' } },
  { id: 'spc_grand_auditorium', name: 'Grand Auditorium', category: 'spatial_spaces', description: 'Projection noble de grande salle de concert', moduleType: 'reverb', params: { roomSize: 86, decay: 2.7, preDelayMs: 38, wet: 28, dry: 90, damping: 42, diffusion: 90, earlyReflections: 56, stereoWidth: 98, irType: 'auditorium' } },
];

export const SPATIAL_VOICE_EFFECTS_20: AmbianceEffectPreset[] = [
  { id: 'sv_wide_stereo', name: 'Wide Stereo Voice', category: 'spatial_voices', description: 'Élargissement stéréo ample et enveloppant', moduleType: 'spatial', params: { stereoWidth: 165, pan: 0, distance: 10, depth: 28, movementRate: 0, movementIntensity: 0 } },
  { id: 'sv_narrow_stereo', name: 'Narrow Stereo Voice', category: 'spatial_voices', description: 'Image resserrée et concentrée au centre', moduleType: 'spatial', params: { stereoWidth: 38, pan: 0, distance: 8, depth: 12, movementRate: 0, movementIntensity: 0 } },
  { id: 'sv_centered', name: 'Centered Voice', category: 'spatial_voices', description: 'Voix parfaitement centrée et directe', moduleType: 'spatial', params: { stereoWidth: 0, pan: 0, distance: 0, depth: 0, movementRate: 0, movementIntensity: 0 } },
  { id: 'sv_distant', name: 'Distant Voice', category: 'spatial_voices', description: 'Voix reculée dans la profondeur de scène', moduleType: 'spatial', params: { stereoWidth: 72, pan: 0, distance: 76, depth: 82, movementRate: 0, movementIntensity: 0 } },
  { id: 'sv_close_mic', name: 'Close Microphone Voice', category: 'spatial_voices', description: 'Proximité intime juste devant le micro', moduleType: 'eq', params: { lowDb: 3.5, midDb: -1.0, midHz: 520, highDb: 2.5 } },
  { id: 'sv_surround', name: 'Surround Voice', category: 'spatial_voices', description: 'Enveloppement 360° large et doux', moduleType: 'spatial', params: { stereoWidth: 190, pan: 0, distance: 20, depth: 55, movementRate: 0.12, movementIntensity: 18 } },
  { id: 'sv_3d_spatial', name: '3D Spatial Voice', category: 'spatial_voices', description: 'Positionnement binaural immersif avec profondeur', moduleType: 'spatial', params: { stereoWidth: 175, pan: 14, distance: 28, depth: 62, movementRate: 0.18, movementIntensity: 26 } },
  { id: 'sv_moving_stereo', name: 'Moving Stereo Voice', category: 'spatial_voices', description: 'Léger mouvement panoramique organique', moduleType: 'spatial', params: { stereoWidth: 140, pan: 0, distance: 16, depth: 34, movementRate: 0.25, movementIntensity: 68 } },
  { id: 'sv_left_to_right', name: 'Left-to-Right Movement', category: 'spatial_voices', description: 'Glissement progressif de gauche vers la droite', moduleType: 'spatial', params: { stereoWidth: 130, pan: 0, distance: 14, depth: 25, movementRate: 0.15, movementIntensity: 85, movementDir: 1 } },
  { id: 'sv_right_to_left', name: 'Right-to-Left Movement', category: 'spatial_voices', description: 'Glissement progressif de droite vers la gauche', moduleType: 'spatial', params: { stereoWidth: 130, pan: 0, distance: 14, depth: 25, movementRate: 0.15, movementIntensity: 85, movementDir: -1 } },
  { id: 'sv_deep_spatial', name: 'Deep Spatial Voice', category: 'spatial_voices', description: 'Profondeur large avec assise grave', moduleType: 'spatial', params: { stereoWidth: 145, pan: 0, distance: 34, depth: 74, movementRate: 0, movementIntensity: 0 } },
  { id: 'sv_floating', name: 'Floating Voice', category: 'spatial_voices', description: 'Voix en lévitation douce et ample', moduleType: 'chorus', params: { rate: 0.45, depth: 46, mix: 34 } },
  { id: 'sv_airy', name: 'Airy Voice', category: 'spatial_voices', description: 'Ouverture aérienne lumineuse au-dessus de 6 kHz', moduleType: 'eq', params: { lowDb: -1.5, midDb: 0.5, midHz: 2600, highDb: 5.0 } },
  { id: 'sv_hollow', name: 'Hollow Voice', category: 'spatial_voices', description: 'Résonance creuse façon pièce vide', moduleType: 'phaser', params: { rate: 0.22, depth: 62, frequency: 650, mix: 42 } },
  { id: 'sv_metallic', name: 'Metallic Voice', category: 'spatial_voices', description: 'Coloration métallique contrôlée (flanger lent)', moduleType: 'flanger', params: { rate: 0.28, depth: 58, feedback: 60, mix: 40 } },
  { id: 'sv_radio', name: 'Radio Voice', category: 'spatial_voices', description: 'Bande passante radio FM chaleureuse', moduleType: 'filter', params: { lowCutHz: 180, highCutHz: 6200, resonance: 1.1 } },
  { id: 'sv_telephone', name: 'Telephone Voice', category: 'spatial_voices', description: 'Filtrage étroit 340 Hz – 3.2 kHz', moduleType: 'filter', params: { lowCutHz: 340, highCutHz: 3200, resonance: 1.4 } },
  { id: 'sv_vintage_broadcast', name: 'Vintage Broadcast', category: 'spatial_voices', description: 'Saturation lampe d’émission rétro', moduleType: 'saturation', params: { warmth: 68, drive: 56, mix: 48 } },
  { id: 'sv_whisper_space', name: 'Whisper Space', category: 'spatial_voices', description: 'Espace feutré intime et aérien', moduleType: 'spatial', params: { stereoWidth: 150, pan: 0, distance: 12, depth: 40, movementRate: 0.1, movementIntensity: 15 } },
  { id: 'sv_cinematic_presence', name: 'Cinematic Presence', category: 'spatial_voices', description: 'Compression maîtrisée et projection frontale', moduleType: 'compression', params: { thresholdDb: -20, ratio: 3.8, attackMs: 10, releaseMs: 120, makeupDb: 3.0 } },
];

export const TEXTURE_EFFECTS_20: AmbianceEffectPreset[] = [
  { id: 'tx_soft_air', name: 'Soft Air', category: 'textures', description: 'Air doux et soyeux autour de la voix', moduleType: 'texture', params: { intensity: 18, warmth: 55, brightness: 60, density: 28, textureKind: 'soft_air' } },
  { id: 'tx_warm_air', name: 'Warm Air', category: 'textures', description: 'Souffle chaud et réconfortant', moduleType: 'texture', params: { intensity: 22, warmth: 80, brightness: 42, density: 35, textureKind: 'warm_air' } },
  { id: 'tx_dark_atmo', name: 'Dark Atmosphere', category: 'textures', description: 'Nappe grave et sombre mystérieuse', moduleType: 'texture', params: { intensity: 26, warmth: 75, brightness: 18, density: 68, textureKind: 'dark_atmo' } },
  { id: 'tx_cold_atmo', name: 'Cold Atmosphere', category: 'textures', description: 'Souffle cristallin froid d’altitude', moduleType: 'texture', params: { intensity: 22, warmth: 18, brightness: 82, density: 44, textureKind: 'cold_atmo' } },
  { id: 'tx_ethereal', name: 'Ethereal Texture', category: 'textures', description: 'Halo harmonique céleste et délicat', moduleType: 'texture', params: { intensity: 24, warmth: 48, brightness: 78, density: 50, textureKind: 'ethereal' } },
  { id: 'tx_vintage', name: 'Vintage Texture', category: 'textures', description: 'Patine douce d’enregistrement ancien', moduleType: 'noise', params: { intensity: 18, warmth: 72, brightness: 36, density: 52 } },
  { id: 'tx_analog', name: 'Analog Texture', category: 'textures', description: 'Chaleur subtile des consoles analogiques', moduleType: 'saturation', params: { warmth: 58, drive: 34, mix: 36 } },
  { id: 'tx_metallic', name: 'Metallic Texture', category: 'textures', description: 'Brillance harmonique fine et froide', moduleType: 'texture', params: { intensity: 20, warmth: 20, brightness: 90, density: 60, textureKind: 'metallic' } },
  { id: 'tx_hollow', name: 'Hollow Texture', category: 'textures', description: 'Espace creux souterrain résonant', moduleType: 'texture', params: { intensity: 22, warmth: 50, brightness: 32, density: 58, textureKind: 'hollow' } },
  { id: 'tx_organic', name: 'Organic Texture', category: 'textures', description: 'Fond organique vivant et naturel', moduleType: 'texture', params: { intensity: 20, warmth: 66, brightness: 48, density: 46, textureKind: 'organic' } },
  { id: 'tx_dream', name: 'Dream Texture', category: 'textures', description: 'Brume musicale douce et onirique', moduleType: 'texture', params: { intensity: 24, warmth: 62, brightness: 70, density: 54, textureKind: 'dream' } },
  { id: 'tx_mystical', name: 'Mystical Texture', category: 'textures', description: 'Résonance contemplative spirituelle', moduleType: 'texture', params: { intensity: 24, warmth: 68, brightness: 56, density: 64, textureKind: 'mystical' } },
  { id: 'tx_deep', name: 'Deep Texture', category: 'textures', description: 'Assise sub-harmonique ample et stable', moduleType: 'texture', params: { intensity: 28, warmth: 92, brightness: 12, density: 76, textureKind: 'deep_drone' } },
  { id: 'tx_soft_noise', name: 'Soft Noise', category: 'textures', description: 'Souffle rose ultra-discret pour lier les silences', moduleType: 'noise', params: { intensity: 12, warmth: 64, brightness: 30, density: 40 } },
  { id: 'tx_tape', name: 'Tape Texture', category: 'textures', description: 'Grain de bande magnétique chaleureux', moduleType: 'noise', params: { intensity: 20, warmth: 80, brightness: 28, density: 62 } },
  { id: 'tx_subtle_grain', name: 'Subtle Grain', category: 'textures', description: 'Micro-grain vinyle / cinéma très léger', moduleType: 'noise', params: { intensity: 15, warmth: 58, brightness: 48, density: 48 } },
  { id: 'tx_atmo_drone', name: 'Atmospheric Drone', category: 'textures', description: 'Bourdon harmonique grave continu', moduleType: 'texture', params: { intensity: 26, warmth: 88, brightness: 24, density: 82, textureKind: 'deep_drone' } },
  { id: 'tx_ambient_layer', name: 'Ambient Layer', category: 'textures', description: 'Tapis aérien discret sous la narration', moduleType: 'texture', params: { intensity: 22, warmth: 60, brightness: 58, density: 56, textureKind: 'ambient_layer' } },
  { id: 'tx_cinematic_pad', name: 'Cinematic Pad', category: 'textures', description: 'Nappe cinéma chaude en accords lents', moduleType: 'texture', params: { intensity: 26, warmth: 72, brightness: 50, density: 74, textureKind: 'cinematic_pad' } },
  { id: 'tx_sacred_atmo', name: 'Sacred Atmosphere', category: 'textures', description: 'Sérénité lumineuse et grave respectueuse', moduleType: 'texture', params: { intensity: 20, warmth: 74, brightness: 60, density: 58, textureKind: 'sacred' } },
];

export const ALL_AMBIANCE_EFFECT_PRESETS: AmbianceEffectPreset[] = [
  ...REVERB_EFFECTS_20,
  ...ECHO_EFFECTS_20,
  ...SPATIAL_SPACE_EFFECTS_20,
  ...SPATIAL_VOICE_EFFECTS_20,
  ...TEXTURE_EFFECTS_20,
];

// =============================================================================
// 3. 20 MASTER CHAIN PRESETS
// =============================================================================

export const AMBIANCE_MASTER_PRESETS: AmbianceMasterPreset[] = [
  {
    id: 'mp_islamic_cinematic',
    name: 'Islamic Cinematic',
    description: 'Coupole ample, écho subtil et nappe sacrée discrète',
    environmentId: 'env_mosque',
    chain: [
      { type: 'compression', label: 'Compression narration', enabled: true, params: { thresholdDb: -18, ratio: 3.0, attackMs: 12, releaseMs: 150, makeupDb: 2 } },
      { type: 'reverb', label: 'Mosque Hall Reverb', enabled: true, sourcePresetId: 'rev_mosque_hall', params: { ...REVERB_EFFECTS_20[4].params } },
      { type: 'echo', label: 'Mosque Echo', enabled: true, sourcePresetId: 'ech_mosque', params: { ...ECHO_EFFECTS_20[8].params, echoVolume: 14 } },
      { type: 'texture', label: 'Sacred Atmosphere', enabled: true, sourcePresetId: 'tx_sacred_atmo', params: { ...TEXTURE_EFFECTS_20[19].params, intensity: 14 } },
    ],
  },
  {
    id: 'mp_ancient_mosque',
    name: 'Ancient Mosque',
    description: 'Pierre ancienne, coupole chaude et silence solennel',
    environmentId: 'env_mosque',
    chain: [
      { type: 'eq', label: 'Chaleur vocale', enabled: true, params: { lowDb: 2, midDb: 0.5, midHz: 1400, highDb: -1 } },
      { type: 'reverb', label: 'Mosquée monumentale', enabled: true, params: { ...ACOUSTIC_ENVIRONMENTS[0].reverbParams, irType: 'mosque' } },
      { type: 'echo', label: 'Rebond lointain', enabled: true, params: { delayTimeMs: 460, feedback: 28, echoVolume: 12, stereoWidth: 82, repetitions: 3, highCutHz: 3000, lowCutHz: 200, pingPong: 1 } },
    ],
  },
  {
    id: 'mp_documentary_hall',
    name: 'Documentary Hall',
    description: 'Grande salle claire et articulée pour documentaires',
    environmentId: 'env_auditorium',
    chain: [
      { type: 'compression', label: 'Contrôle docu', enabled: true, params: { thresholdDb: -19, ratio: 3.4, attackMs: 10, releaseMs: 130, makeupDb: 2.5 } },
      { type: 'reverb', label: 'Large Room Reverb', enabled: true, params: { ...REVERB_EFFECTS_20[1].params, wet: 18 } },
      { type: 'spatial', label: 'Scène large', enabled: true, params: { stereoWidth: 118, pan: 0, distance: 10, depth: 20, movementRate: 0, movementIntensity: 0 } },
    ],
  },
  {
    id: 'mp_deep_narrator',
    name: 'Deep Narrator',
    description: 'Proximité grave, saturation lampe légère et air chaud',
    environmentId: 'env_studio',
    chain: [
      { type: 'eq', label: 'Assise baryton', enabled: true, params: { lowDb: 3.5, midDb: 1.5, midHz: 2400, highDb: 0.5 } },
      { type: 'saturation', label: 'Chaleur lampe', enabled: true, params: { warmth: 42, drive: 26, mix: 28 } },
      { type: 'compression', label: 'Présence', enabled: true, params: { thresholdDb: -20, ratio: 3.6, attackMs: 10, releaseMs: 120, makeupDb: 2.5 } },
      { type: 'reverb', label: 'Studio Reverb', enabled: true, params: { ...REVERB_EFFECTS_20[2].params, wet: 12 } },
    ],
  },
  {
    id: 'mp_epic_cinema',
    name: 'Epic Cinema',
    description: 'Réverb cinéma, écho ping-pong et nappe dramatique',
    environmentId: 'env_cinematic',
    chain: [
      { type: 'compression', label: 'Impact cinéma', enabled: true, params: { thresholdDb: -21, ratio: 4.0, attackMs: 8, releaseMs: 120, makeupDb: 3.0 } },
      { type: 'reverb', label: 'Cinematic Reverb', enabled: true, params: { ...REVERB_EFFECTS_20[11].params, wet: 34 } },
      { type: 'echo', label: 'Cinematic Echo', enabled: true, params: { ...ECHO_EFFECTS_20[3].params, echoVolume: 18 } },
      { type: 'texture', label: 'Cinematic Pad', enabled: true, params: { ...TEXTURE_EFFECTS_20[18].params, intensity: 18 } },
    ],
  },
  {
    id: 'mp_historical_palace',
    name: 'Historical Palace',
    description: 'Réflexions de marbre nobles et espace ample',
    environmentId: 'env_palace',
    chain: [
      { type: 'reverb', label: 'Grand Palace Reverb', enabled: true, params: { ...REVERB_EFFECTS_20[6].params } },
      { type: 'spatial', label: 'Largeur palais', enabled: true, params: { stereoWidth: 128, pan: 0, distance: 16, depth: 30, movementRate: 0, movementIntensity: 0 } },
    ],
  },
  {
    id: 'mp_spiritual_atmosphere',
    name: 'Spiritual Atmosphere',
    description: 'Halo éthéré très doux, paix et recueillement',
    environmentId: 'env_mosque',
    chain: [
      { type: 'reverb', label: 'Ethereal Reverb', enabled: true, params: { ...REVERB_EFFECTS_20[19].params, wet: 30 } },
      { type: 'texture', label: 'Warm Air', enabled: true, params: { ...TEXTURE_EFFECTS_20[1].params, intensity: 16 } },
    ],
  },
  {
    id: 'mp_desert_story',
    name: 'Desert Story',
    description: 'Espace ouvert, écho lointain et air sec du désert',
    environmentId: 'env_desert',
    chain: [
      { type: 'reverb', label: 'Désert ouvert', enabled: true, params: { ...ACOUSTIC_ENVIRONMENTS[9].reverbParams, irType: 'desert' } },
      { type: 'echo', label: 'Mountain Echo', enabled: true, params: { ...ECHO_EFFECTS_20[4].params, delayTimeMs: 760, echoVolume: 16 } },
      { type: 'texture', label: 'Organic Texture', enabled: true, params: { ...TEXTURE_EFFECTS_20[9].params, intensity: 15 } },
    ],
  },
  {
    id: 'mp_dark_mystery',
    name: 'Dark Mystery',
    description: 'Réverbération sombre, écho sourd et bourdon profond',
    environmentId: 'env_cave',
    chain: [
      { type: 'reverb', label: 'Dark Reverb', enabled: true, params: { ...REVERB_EFFECTS_20[17].params } },
      { type: 'echo', label: 'Dark Echo', enabled: true, params: { ...ECHO_EFFECTS_20[17].params, echoVolume: 18 } },
      { type: 'texture', label: 'Dark Atmosphere', enabled: true, params: { ...TEXTURE_EFFECTS_20[2].params, intensity: 20 } },
    ],
  },
  {
    id: 'mp_radio_studio',
    name: 'Radio Studio',
    description: 'Compression broadcast serrée et clarté immédiate',
    environmentId: 'env_studio',
    chain: [
      { type: 'filter', label: 'Propreté broadcast', enabled: true, params: { lowCutHz: 85, highCutHz: 14500, resonance: 0.7 } },
      { type: 'eq', label: 'Couleur FM', enabled: true, params: { lowDb: 2.5, midDb: 2.0, midHz: 2800, highDb: 2.0 } },
      { type: 'compression', label: 'Opto Broadcast', enabled: true, params: { thresholdDb: -22, ratio: 4.5, attackMs: 6, releaseMs: 110, makeupDb: 4.0 } },
    ],
  },
  {
    id: 'mp_premium_podcast',
    name: 'Premium Podcast',
    description: 'Chaleur analogique subtile, compression douce et micro-air',
    environmentId: 'env_studio',
    chain: [
      { type: 'eq', label: 'Équilibre Podcast', enabled: true, params: { lowDb: 2.0, midDb: 1.5, midHz: 2500, highDb: 1.5 } },
      { type: 'saturation', label: 'Analog Texture', enabled: true, params: { warmth: 36, drive: 22, mix: 24 } },
      { type: 'compression', label: 'Dynamique douce', enabled: true, params: { thresholdDb: -18, ratio: 3.0, attackMs: 14, releaseMs: 160, makeupDb: 2.0 } },
      { type: 'reverb', label: 'Small Room Reverb', enabled: true, params: { ...REVERB_EFFECTS_20[0].params, wet: 9 } },
    ],
  },
  {
    id: 'mp_ancient_civilization',
    name: 'Ancient Civilization',
    description: 'Amphithéâtre antique, chaleur minérale et grain discret',
    environmentId: 'env_amphitheater',
    chain: [
      { type: 'reverb', label: 'Ancient Hall Reverb', enabled: true, params: { ...REVERB_EFFECTS_20[5].params } },
      { type: 'echo', label: 'Ancient Echo', enabled: true, params: { ...ECHO_EFFECTS_20[9].params, echoVolume: 14 } },
      { type: 'noise', label: 'Tape Texture', enabled: true, params: { intensity: 10, warmth: 75, brightness: 30, density: 45 } },
    ],
  },
  {
    id: 'mp_cathedral_voice',
    name: 'Cathedral Voice',
    description: 'Grandiose et solennel sous des voûtes infinies',
    environmentId: 'env_cathedral',
    chain: [
      { type: 'reverb', label: 'Cathedral Reverb', enabled: true, params: { ...REVERB_EFFECTS_20[3].params } },
      { type: 'echo', label: 'Cathedral Echo', enabled: true, params: { ...ECHO_EFFECTS_20[7].params, echoVolume: 16 } },
    ],
  },
  {
    id: 'mp_vintage_radio',
    name: 'Vintage Radio',
    description: 'Émission des années 50 avec bande passante chaude',
    environmentId: 'env_studio',
    chain: [
      { type: 'filter', label: 'Bande rétro', enabled: true, params: { lowCutHz: 220, highCutHz: 4900, resonance: 1.2 } },
      { type: 'saturation', label: 'Lampes vintage', enabled: true, params: { warmth: 72, drive: 58, mix: 52 } },
      { type: 'noise', label: 'Souffle vinyle', enabled: true, params: { intensity: 16, warmth: 68, brightness: 36, density: 58 } },
    ],
  },
  {
    id: 'mp_infinite_space',
    name: 'Infinite Space',
    description: 'Espace cosmique infini avec écho de rêve',
    environmentId: 'env_cinematic',
    chain: [
      { type: 'reverb', label: 'Infinite Reverb', enabled: true, params: { ...REVERB_EFFECTS_20[15].params, wet: 38 } },
      { type: 'echo', label: 'Dream Echo', enabled: true, params: { ...ECHO_EFFECTS_20[18].params, echoVolume: 20 } },
      { type: 'spatial', label: '3D Spatial Voice', enabled: true, params: { stereoWidth: 165, pan: 0, distance: 26, depth: 62, movementRate: 0.14, movementIntensity: 22 } },
    ],
  },
  {
    id: 'mp_warm_narration',
    name: 'Warm Narration',
    description: 'Lecture humaine, intime et réconfortante',
    environmentId: 'env_library',
    chain: [
      { type: 'eq', label: 'Douceur', enabled: true, params: { lowDb: 2.0, midDb: -0.5, midHz: 600, highDb: 1.0 } },
      { type: 'reverb', label: 'Bibliothèque ancienne', enabled: true, params: { ...ACOUSTIC_ENVIRONMENTS[12].reverbParams, irType: 'library' } },
    ],
  },
  {
    id: 'mp_dramatic_story',
    name: 'Dramatic Story',
    description: 'Tension narrative, réverb sombre et large scène',
    environmentId: 'env_castle',
    chain: [
      { type: 'compression', label: 'Contraste dramatique', enabled: true, params: { thresholdDb: -20, ratio: 3.6, attackMs: 9, releaseMs: 140, makeupDb: 2.5 } },
      { type: 'reverb', label: 'Deep Hall Reverb', enabled: true, params: { ...REVERB_EFFECTS_20[10].params, wet: 28 } },
      { type: 'echo', label: 'Distant Echo', enabled: true, params: { ...ECHO_EFFECTS_20[15].params, echoVolume: 14 } },
    ],
  },
  {
    id: 'mp_minimal_studio',
    name: 'Minimal Studio',
    description: 'Pureté chirurgicale quasi sèche pour voix off',
    environmentId: 'env_studio',
    chain: [
      { type: 'filter', label: 'Coupe-bas propre', enabled: true, params: { lowCutHz: 75, highCutHz: 16000, resonance: 0.7 } },
      { type: 'compression', label: 'Lissage léger', enabled: true, params: { thresholdDb: -16, ratio: 2.4, attackMs: 15, releaseMs: 160, makeupDb: 1.5 } },
    ],
  },
  {
    id: 'mp_ethereal_voice',
    name: 'Ethereal Voice',
    description: 'Shimmer doux, chorus léger et atmosphère céleste',
    environmentId: 'env_cinematic',
    chain: [
      { type: 'chorus', label: 'Floating Voice', enabled: true, params: { rate: 0.45, depth: 36, mix: 22 } },
      { type: 'reverb', label: 'Shimmer Reverb', enabled: true, params: { ...REVERB_EFFECTS_20[16].params, wet: 34 } },
      { type: 'texture', label: 'Ethereal Texture', enabled: true, params: { ...TEXTURE_EFFECTS_20[4].params, intensity: 16 } },
    ],
  },
  {
    id: 'mp_grand_auditorium',
    name: 'Grand Auditorium',
    description: 'Salle symphonique ample et équilibrée',
    environmentId: 'env_auditorium',
    chain: [
      { type: 'reverb', label: 'Grand Auditorium', enabled: true, params: { ...ACOUSTIC_ENVIRONMENTS[13].reverbParams, irType: 'auditorium' } },
      { type: 'spatial', label: 'Amplitude salle', enabled: true, params: { stereoWidth: 130, pan: 0, distance: 18, depth: 36, movementRate: 0, movementIntensity: 0 } },
    ],
  },
];

// =============================================================================
// 4. PERSONAL PRESETS PERSISTENCE (localStorage)
// =============================================================================

const CUSTOM_CHAINS_KEY = 'sanctuaire_ambiance_custom_presets_v1';

export function loadCustomAmbiancePresets(): AmbianceMasterPreset[] {
  try {
    const raw = localStorage.getItem(CUSTOM_CHAINS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomAmbiancePreset(preset: AmbianceMasterPreset): AmbianceMasterPreset[] {
  const existing = loadCustomAmbiancePresets().filter((p) => p.id !== preset.id);
  const next = [{ ...preset, isCustom: true }, ...existing];
  try {
    localStorage.setItem(CUSTOM_CHAINS_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  return next;
}

export function deleteCustomAmbiancePreset(id: string): AmbianceMasterPreset[] {
  const next = loadCustomAmbiancePresets().filter((p) => p.id !== id);
  try {
    localStorage.setItem(CUSTOM_CHAINS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function makeNodeId(prefix = 'fx'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createNodeFromModuleType(type: AmbianceModuleType): AmbianceChainNode {
  const meta = AMBIANCE_MODULE_MAP.get(type) || AMBIANCE_MODULE_METAS[0];
  return {
    id: makeNodeId(type),
    type: meta.type,
    label: meta.label,
    enabled: true,
    params: { ...meta.defaultParams },
  };
}

export function createNodeFromEffectPreset(preset: AmbianceEffectPreset): AmbianceChainNode {
  return {
    id: makeNodeId(preset.moduleType),
    type: preset.moduleType,
    label: preset.name,
    enabled: true,
    sourcePresetId: preset.id,
    params: { ...preset.params },
  };
}

// =============================================================================
// 5. REAL ACOUSTIC IMPULSE RESPONSE SYNTHESIS (ConvolverNode)
// =============================================================================

export function synthesizeAcousticIRBuffer(
  ctx: BaseAudioContext,
  params: {
    roomSize?: number;
    decay?: number;
    preDelayMs?: number;
    damping?: number;
    diffusion?: number;
    earlyReflections?: number;
    stereoWidth?: number;
    shimmer?: number;
    irType?: string;
  }
): AudioBuffer {
  const sr = ctx.sampleRate;
  const roomSize = Math.max(0.05, Math.min(1, (Number(params.roomSize) || 55) / 100));
  const decay = Math.max(0.2, Math.min(10.5, Number(params.decay) || 2.0));
  const preDelaySec = Math.max(0, Math.min(0.2, (Number(params.preDelayMs) || 20) / 1000));
  const damping = Math.max(0.05, Math.min(0.95, (Number(params.damping) || 45) / 100));
  const diffusion = Math.max(0.1, Math.min(1, (Number(params.diffusion) || 75) / 100));
  const erLevel = Math.max(0, Math.min(1, (Number(params.earlyReflections) ?? 50) / 100));
  const width = Math.max(0, Math.min(1, (Number(params.stereoWidth) ?? 85) / 100));
  const shimmer = Math.max(0, Math.min(0.6, (Number(params.shimmer) || 0) / 100));
  const irType = String(params.irType || 'hall');

  const totalSec = Math.min(11, preDelaySec + decay + 0.08);
  const length = Math.max(512, Math.round(sr * totalSec));
  const buf = ctx.createBuffer(2, length, sr);
  const L = buf.getChannelData(0);
  const R = buf.getChannelData(1);

  const preDelaySamples = Math.min(length - 128, Math.round(preDelaySec * sr));

  // Room-specific early reflection tap patterns (in ms) for genuine acoustic character
  const basePatternMs =
    irType === 'tunnel' || irType === 'narrow_corridor'
      ? [7, 13, 19, 27, 36, 48, 63, 79, 98, 121]
      : irType === 'cave' || irType === 'stone_chamber'
        ? [11, 24, 39, 57, 74, 96, 128, 165, 210, 265]
        : irType === 'mosque' || irType === 'cathedral'
          ? [18, 33, 49, 68, 92, 120, 152, 190, 240, 295]
          : irType === 'desert' || irType === 'amphitheater'
            ? [42, 95, 168, 250, 340, 445]
            : [9, 17, 26, 38, 52, 69, 88, 112];

  const roomScale = 0.45 + roomSize * 0.9;
  for (let idx = 0; idx < basePatternMs.length; idx++) {
    const tMs = basePatternMs[idx] * roomScale;
    const sL = preDelaySamples + Math.round((tMs / 1000) * sr);
    const sR = preDelaySamples + Math.round(((tMs + (idx % 2 === 0 ? 3.2 : -2.6) * width) / 1000) * sr);
    const gain = erLevel * 0.55 * Math.pow(0.76, idx) * (idx % 2 === 0 ? 1 : -0.88);
    if (sL >= 0 && sL < length) L[sL] += gain;
    if (sR >= 0 && sR < length) R[sR] += gain * (idx % 2 === 0 ? 0.9 : 1.05);
  }

  // Diffuse tail with frequency-dependent damping + subtle modal warmth
  let seedL = 133791 + Math.round(roomSize * 1000);
  let seedR = 981731 + Math.round(decay * 1000);
  let lpL = 0;
  let lpR = 0;
  let apStateL = 0;
  let apStateR = 0;

  const baseFreq =
    irType === 'cave' || irType === 'stone_chamber'
      ? 140
      : irType === 'tunnel'
        ? 290
        : irType === 'mosque'
          ? 185
          : 220;
  const twoPiF = (2 * Math.PI * baseFreq) / sr;
  const twoPiOct = (2 * Math.PI * 1320) / sr;

  const tailLen = Math.max(1, length - preDelaySamples);
  const decayPower = irType === 'desert' ? 4.2 : 2.9;

  for (let i = preDelaySamples; i < length; i++) {
    const t = (i - preDelaySamples) / tailLen;
    // Exponential RT60-like envelope with smooth onset bloom
    const bloom = t < 0.04 ? t / 0.04 : 1;
    const env = bloom * Math.pow(1 - t, decayPower) * Math.exp(-3.2 * t);

    seedL = (seedL * 1664525 + 1013904223) >>> 0;
    seedR = (seedR * 1664525 + 1013904223) >>> 0;
    const wL = (seedL / 0x7fffffff) - 1;
    const wR = (seedR / 0x7fffffff) - 1;

    // Progressive low-pass damping simulating air + stone absorption
    const dampCoeff = Math.min(0.94, damping * (0.35 + t * 0.58));
    lpL = lpL * dampCoeff + wL * (1 - dampCoeff);
    lpR = lpR * dampCoeff + wR * (1 - dampCoeff);

    // Diffusion smoothing
    const diffMix = 0.2 + diffusion * 0.65;
    apStateL = apStateL * (1 - diffMix) + lpL * diffMix;
    apStateR = apStateR * (1 - diffMix) + lpR * diffMix;

    // Subtle modal & shimmer coloring
    const modal = (irType === 'tunnel' || irType === 'cave' || irType === 'mosque')
      ? Math.sin(i * twoPiF) * 0.055 * (1 - t)
      : 0;
    const shimmerTone = shimmer > 0.01
      ? Math.sin(i * twoPiOct + lpL * 2.2) * shimmer * 0.28 * Math.sin(t * Math.PI)
      : 0;

    // Stereo decorrelation control
    const mid = 0.5 * (apStateL + apStateR);
    const sL = mid + (apStateL - mid) * width + modal + shimmerTone;
    const sR = mid + (apStateR - mid) * width + modal * 0.9 - shimmerTone * 0.85;

    L[i] += sL * env * 0.52;
    R[i] += sR * env * 0.52;
  }

  return buf;
}

// Soft waveshaper curve for saturation / distortion
function makeWaveShaperCurve(drivePct: number, warmMode: boolean): Float32Array<ArrayBuffer> {
  const n = 2048;
  const buf = new ArrayBuffer(n * 4);
  const curve = new Float32Array(buf);
  const k = warmMode ? 1 + (drivePct / 100) * 6 : 1 + (drivePct / 100) * 28;
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    const shaped = warmMode
      ? Math.tanh((x + 0.08 * x * x) * k) / Math.tanh(k)
      : ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
    curve[i] = Math.max(-1, Math.min(1, shaped));
  }
  return curve;
}

// Build a procedural atmospheric texture / noise loop AudioBuffer
function makeTextureBuffer(
  ctx: BaseAudioContext,
  durationSec: number,
  params: Record<string, number | string>,
  isNoiseOnly: boolean
): AudioBuffer {
  const sr = ctx.sampleRate;
  const len = Math.max(sr, Math.round(sr * Math.min(16, Math.max(4, durationSec))));
  const buf = ctx.createBuffer(2, len, sr);
  const L = buf.getChannelData(0);
  const R = buf.getChannelData(1);

  const warmth = Math.max(0, Math.min(1, (Number(params.warmth) ?? 60) / 100));
  const brightness = Math.max(0, Math.min(1, (Number(params.brightness) ?? 45) / 100));
  const density = Math.max(0, Math.min(1, (Number(params.density) ?? 50) / 100));
  const kind = String(params.textureKind || 'warm_air');

  const rootHz =
    kind === 'deep_drone' || kind === 'dark_atmo'
      ? 55
      : kind === 'sacred' || kind === 'mystical'
        ? 73.42
        : kind === 'cinematic_pad'
          ? 82.41
          : kind === 'ethereal' || kind === 'dream'
            ? 146.83
            : kind === 'metallic'
              ? 220
              : 110;

  let b0 = 0, b1 = 0, b2 = 0;
  let r0 = 0, r1 = 0, r2 = 0;
  let seedL = 77177;
  let seedR = 33133;
  const lpCoeff = Math.max(0.05, Math.min(0.95, 0.94 - brightness * 0.72));
  let prevL = 0, prevR = 0;

  for (let i = 0; i < len; i++) {
    seedL = (seedL * 1664525 + 1013904223) >>> 0;
    seedR = (seedR * 1664525 + 1013904223) >>> 0;
    const wL = (seedL / 0x7fffffff) - 1;
    const wR = (seedR / 0x7fffffff) - 1;

    // Pinkish filtered noise
    b0 = 0.997 * b0 + wL * 0.029;
    b1 = 0.985 * b1 + wL * 0.032;
    b2 = 0.950 * b2 + wL * 0.048;
    const pinkL = (b0 + b1 + b2 + wL * 0.08 * brightness) * 0.65;

    r0 = 0.997 * r0 + wR * 0.029;
    r1 = 0.985 * r1 + wR * 0.032;
    r2 = 0.950 * r2 + wR * 0.048;
    const pinkR = (r0 + r1 + r2 + wR * 0.08 * brightness) * 0.65;

    prevL = prevL * lpCoeff + pinkL * (1 - lpCoeff);
    prevR = prevR * lpCoeff + pinkR * (1 - lpCoeff);

    let outL = prevL * (0.28 + density * 0.35);
    let outR = prevR * (0.28 + density * 0.35);

    if (!isNoiseOnly && kind !== 'soft_air' && kind !== 'warm_air' && kind !== 'cold_atmo') {
      const t = i / sr;
      const slowMod = 0.72 + 0.28 * Math.sin(2 * Math.PI * 0.12 * t);
      const padL =
        (Math.sin(2 * Math.PI * rootHz * t) * 0.55 +
          Math.sin(2 * Math.PI * (rootHz * 1.498) * t + 0.4) * 0.28 +
          Math.sin(2 * Math.PI * (rootHz * 2.002) * t + 1.1) * (0.14 + brightness * 0.22)) *
        slowMod;
      const padR =
        (Math.sin(2 * Math.PI * (rootHz * 1.003) * t + 0.3) * 0.55 +
          Math.sin(2 * Math.PI * (rootHz * 1.502) * t + 0.9) * 0.28 +
          Math.sin(2 * Math.PI * (rootHz * 2.0) * t + 0.2) * (0.14 + brightness * 0.22)) *
        slowMod;
      const padMix = 0.14 + density * 0.28;
      outL = outL * (1 - warmth * 0.2) + padL * padMix;
      outR = outR * (1 - warmth * 0.2) + padR * padMix;
    }

    // Smooth loop edge fade so repeating never clicks
    const edge = Math.min(Math.round(sr * 0.25), Math.floor(len / 8));
    let g = 1;
    if (i < edge) g = i / edge;
    else if (i > len - edge) g = (len - i) / edge;
    L[i] = outL * g * 0.45;
    R[i] = outR * g * 0.45;
  }
  return buf;
}

// =============================================================================
// 6. WEBAUDIO NODE CHAIN BUILDER (SHARED BY LIVE PREVIEW & OFFLINE RENDER)
// =============================================================================

export interface ConnectedAmbianceGraph {
  input: AudioNode;
  output: AudioNode;
  dispose: () => void;
}

export function buildAmbianceChainGraph(
  ctx: BaseAudioContext,
  chain: AmbianceChainNode[],
  totalDurationSec: number
): ConnectedAmbianceGraph {
  const disposables: Array<{ stop?: () => void; disconnect: () => void }> = [];
  const input = ctx.createGain();
  disposables.push(input);
  let cursor: AudioNode = input;

  for (const node of chain) {
    if (!node.enabled) continue;
    const p = node.params;

    if (node.type === 'reverb') {
      const wet = Math.max(0, Math.min(1, (Number(p.wet) ?? 28) / 100));
      const dry = Math.max(0, Math.min(1, (Number(p.dry) ?? 90) / 100));
      const merge = ctx.createGain();
      const dryGain = ctx.createGain();
      dryGain.gain.value = dry;
      const wetGain = ctx.createGain();
      wetGain.gain.value = wet * 0.92;
      const conv = ctx.createConvolver();
      conv.buffer = synthesizeAcousticIRBuffer(ctx, {
        roomSize: Number(p.roomSize),
        decay: Number(p.decay),
        preDelayMs: Number(p.preDelayMs),
        damping: Number(p.damping),
        diffusion: Number(p.diffusion),
        earlyReflections: Number(p.earlyReflections),
        stereoWidth: Number(p.stereoWidth),
        shimmer: Number(p.shimmer),
        irType: String(p.irType || 'hall'),
      });
      cursor.connect(dryGain);
      dryGain.connect(merge);
      cursor.connect(conv);
      conv.connect(wetGain);
      wetGain.connect(merge);
      disposables.push(dryGain, wetGain, conv, merge);
      cursor = merge;
    } else if (node.type === 'echo' || node.type === 'delay') {
      const delaySec = Math.max(0.02, Math.min(2.0, (Number(p.delayTimeMs) || 320) / 1000));
      const fb = Math.max(0, Math.min(0.84, (Number(p.feedback) || 30) / 100));
      const wet = Math.max(0, Math.min(0.9, (Number(p.echoVolume) || 22) / 100));
      const width = Math.max(0, Math.min(1, (Number(p.stereoWidth) ?? 70) / 100));
      const hiHz = Math.max(900, Math.min(16000, Number(p.highCutHz) || 4400));
      const loHz = Math.max(30, Math.min(1500, Number(p.lowCutHz) || 180));
      const isPingPong = Number(p.pingPong) >= 0.5;

      const merge = ctx.createGain();
      const dryGain = ctx.createGain();
      dryGain.gain.value = 1;
      const wetGain = ctx.createGain();
      wetGain.gain.value = wet * 0.8;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = hiHz;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = loHz;

      cursor.connect(dryGain);
      dryGain.connect(merge);
      cursor.connect(hp);
      hp.connect(lp);

      if (isPingPong || width > 0.35) {
        const dL = ctx.createDelay(2.2);
        const dR = ctx.createDelay(2.2);
        dL.delayTime.value = delaySec;
        dR.delayTime.value = isPingPong ? delaySec : Math.min(2.1, delaySec * (1 + 0.14 * width));
        const fbL = ctx.createGain();
        const fbR = ctx.createGain();
        fbL.gain.value = fb;
        fbR.gain.value = fb;
        const pL = ctx.createStereoPanner();
        const pR = ctx.createStereoPanner();
        pL.pan.value = -0.85 * width;
        pR.pan.value = 0.85 * width;

        lp.connect(dL);
        if (isPingPong) {
          dL.connect(fbL);
          fbL.connect(dR);
          dR.connect(fbR);
          fbR.connect(dL);
        } else {
          lp.connect(dR);
          dL.connect(fbL);
          fbL.connect(dL);
          dR.connect(fbR);
          fbR.connect(dR);
        }
        dL.connect(pL);
        dR.connect(pR);
        pL.connect(wetGain);
        pR.connect(wetGain);
        disposables.push(dL, dR, fbL, fbR, pL, pR);
      } else {
        const d = ctx.createDelay(2.2);
        d.delayTime.value = delaySec;
        const fbGain = ctx.createGain();
        fbGain.gain.value = fb;
        lp.connect(d);
        d.connect(fbGain);
        fbGain.connect(d);
        d.connect(wetGain);
        disposables.push(d, fbGain);
      }

      wetGain.connect(merge);
      disposables.push(dryGain, wetGain, lp, hp, merge);
      cursor = merge;
    } else if (node.type === 'spatial') {
      const width = Math.max(0, Math.min(2, (Number(p.stereoWidth) ?? 100) / 100));
      const panVal = Math.max(-1, Math.min(1, (Number(p.pan) || 0) / 100));
      const distance = Math.max(0, Math.min(1, (Number(p.distance) || 0) / 100));
      const depth = Math.max(0, Math.min(1, (Number(p.depth) || 0) / 100));
      const moveRate = Math.max(0, Math.min(3, Number(p.movementRate) || 0));
      const moveInt = Math.max(0, Math.min(1, (Number(p.movementIntensity) || 0) / 100));
      const moveDir = Number(p.movementDir) || 0;

      // Distance attenuation + air high-frequency absorption
      const distLp = ctx.createBiquadFilter();
      distLp.type = 'lowpass';
      distLp.frequency.value = Math.max(2200, 18000 - distance * 13500 - depth * 3500);
      const distGain = ctx.createGain();
      distGain.gain.value = Math.max(0.45, 1 - distance * 0.42);

      // Subtle Haas stereo widening
      const splitter = ctx.createChannelSplitter(2);
      const merger = ctx.createChannelMerger(2);
      const haas = ctx.createDelay(0.05);
      haas.delayTime.value = width > 1.02 ? Math.min(0.022, (width - 1) * 0.014) : 0;
      const gL = ctx.createGain();
      const gR = ctx.createGain();
      gL.gain.value = width < 0.1 ? 0.5 : 1;
      gR.gain.value = width < 0.1 ? 0.5 : 1;

      const panner = ctx.createStereoPanner();
      panner.pan.value = panVal;

      if (moveInt > 0.02 && moveRate > 0.01) {
        if (moveDir !== 0) {
          const span = 0.85 * moveInt;
          panner.pan.setValueAtTime(moveDir > 0 ? -span : span, ctx.currentTime);
          panner.pan.linearRampToValueAtTime(
            moveDir > 0 ? span : -span,
            ctx.currentTime + Math.max(2, Math.min(20, totalDurationSec || 8))
          );
        } else {
          const lfo = ctx.createOscillator();
          lfo.type = 'sine';
          lfo.frequency.value = moveRate;
          const lfoGain = ctx.createGain();
          lfoGain.gain.value = 0.85 * moveInt;
          lfo.connect(lfoGain);
          lfoGain.connect(panner.pan);
          lfo.start();
          disposables.push(lfo, lfoGain);
        }
      }

      cursor.connect(distLp);
      distLp.connect(distGain);
      if (width > 1.02 || width < 0.1) {
        distGain.connect(splitter);
        if (width < 0.1) {
          // Force mono center
          splitter.connect(gL, 0);
          splitter.connect(gR, 1);
          gL.connect(merger, 0, 0);
          gL.connect(merger, 0, 1);
          gR.connect(merger, 0, 0);
          gR.connect(merger, 0, 1);
        } else {
          splitter.connect(gL, 0);
          splitter.connect(haas, 1);
          haas.connect(gR);
          gL.connect(merger, 0, 0);
          gR.connect(merger, 0, 1);
        }
        merger.connect(panner);
        disposables.push(splitter, merger, haas, gL, gR);
      } else {
        distGain.connect(panner);
      }
      disposables.push(distLp, distGain, panner);
      cursor = panner;
    } else if (node.type === 'distortion' || node.type === 'saturation') {
      const isWarm = node.type === 'saturation';
      const drive = Number(p.drive) || 25;
      const mix = Math.max(0, Math.min(1, (Number(p.mix) ?? 25) / 100));
      const merge = ctx.createGain();
      const dryGain = ctx.createGain();
      dryGain.gain.value = 1 - mix * 0.6;
      const wetGain = ctx.createGain();
      wetGain.gain.value = mix * 0.85;
      const shaper = ctx.createWaveShaper();
      shaper.curve = makeWaveShaperCurve(drive, isWarm);
      shaper.oversample = '2x';
      const tone = ctx.createBiquadFilter();
      tone.type = 'lowpass';
      tone.frequency.value = isWarm ? Math.max(2500, 14000 - (Number(p.warmth) || 35) * 75) : Number(p.toneHz) || 4800;

      cursor.connect(dryGain);
      dryGain.connect(merge);
      cursor.connect(shaper);
      shaper.connect(tone);
      tone.connect(wetGain);
      wetGain.connect(merge);
      disposables.push(dryGain, wetGain, shaper, tone, merge);
      cursor = merge;
    } else if (node.type === 'chorus' || node.type === 'flanger') {
      const isFlanger = node.type === 'flanger';
      const rate = Math.max(0.05, Math.min(6, Number(p.rate) || 0.6));
      const depthPct = Math.max(0, Math.min(1, (Number(p.depth) || 30) / 100));
      const mix = Math.max(0, Math.min(1, (Number(p.mix) ?? 24) / 100));
      const fb = isFlanger ? Math.max(0, Math.min(0.75, (Number(p.feedback) || 30) / 100)) : 0;

      const merge = ctx.createGain();
      const dryGain = ctx.createGain();
      dryGain.gain.value = 1 - mix * 0.35;
      const wetGain = ctx.createGain();
      wetGain.gain.value = mix * 0.78;
      const d = ctx.createDelay(0.08);
      d.delayTime.value = isFlanger ? 0.004 : 0.018;
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = rate;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = (isFlanger ? 0.0028 : 0.005) * depthPct;
      lfo.connect(lfoGain);
      lfoGain.connect(d.delayTime);
      lfo.start();

      cursor.connect(dryGain);
      dryGain.connect(merge);
      cursor.connect(d);
      if (fb > 0.01) {
        const fbGain = ctx.createGain();
        fbGain.gain.value = fb;
        d.connect(fbGain);
        fbGain.connect(d);
        disposables.push(fbGain);
      }
      d.connect(wetGain);
      wetGain.connect(merge);
      disposables.push(dryGain, wetGain, d, lfo, lfoGain, merge);
      cursor = merge;
    } else if (node.type === 'phaser') {
      const rate = Math.max(0.05, Math.min(5, Number(p.rate) || 0.4));
      const depthPct = Math.max(0, Math.min(1, (Number(p.depth) || 45) / 100));
      const freq = Math.max(150, Math.min(5000, Number(p.frequency) || 900));
      const mix = Math.max(0, Math.min(1, (Number(p.mix) ?? 25) / 100));

      const merge = ctx.createGain();
      const dryGain = ctx.createGain();
      dryGain.gain.value = 1 - mix * 0.4;
      const wetGain = ctx.createGain();
      wetGain.gain.value = mix * 0.85;
      const ap1 = ctx.createBiquadFilter();
      ap1.type = 'allpass';
      ap1.frequency.value = freq;
      const ap2 = ctx.createBiquadFilter();
      ap2.type = 'allpass';
      ap2.frequency.value = freq * 1.6;
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = rate;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = freq * 0.65 * depthPct;
      lfo.connect(lfoGain);
      lfoGain.connect(ap1.frequency);
      lfoGain.connect(ap2.frequency);
      lfo.start();

      cursor.connect(dryGain);
      dryGain.connect(merge);
      cursor.connect(ap1);
      ap1.connect(ap2);
      ap2.connect(wetGain);
      wetGain.connect(merge);
      disposables.push(dryGain, wetGain, ap1, ap2, lfo, lfoGain, merge);
      cursor = merge;
    } else if (node.type === 'modulation') {
      const rate = Math.max(0.1, Math.min(12, Number(p.rate) || 2.0));
      const depth = Math.max(0, Math.min(1, (Number(p.depth) || 24) / 100));
      const mix = Math.max(0, Math.min(1, (Number(p.mix) ?? 25) / 100));
      const modGain = ctx.createGain();
      modGain.gain.value = 1 - depth * mix * 0.35;
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = rate;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = depth * mix * 0.35;
      lfo.connect(lfoGain);
      lfoGain.connect(modGain.gain);
      lfo.start();
      cursor.connect(modGain);
      disposables.push(modGain, lfo, lfoGain);
      cursor = modGain;
    } else if (node.type === 'filter') {
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = Math.max(20, Math.min(3000, Number(p.lowCutHz) || 80));
      hp.Q.value = Math.max(0.5, Math.min(8, Number(p.resonance) || 0.7));
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = Math.max(800, Math.min(20000, Number(p.highCutHz) || 12000));
      lp.Q.value = Math.max(0.5, Math.min(8, Number(p.resonance) || 0.7));
      cursor.connect(hp);
      hp.connect(lp);
      disposables.push(hp, lp);
      cursor = lp;
    } else if (node.type === 'eq') {
      const low = ctx.createBiquadFilter();
      low.type = 'lowshelf';
      low.frequency.value = 140;
      low.gain.value = Math.max(-14, Math.min(14, Number(p.lowDb) || 0));
      const mid = ctx.createBiquadFilter();
      mid.type = 'peaking';
      mid.frequency.value = Math.max(200, Math.min(6000, Number(p.midHz) || 1800));
      mid.Q.value = 1.0;
      mid.gain.value = Math.max(-14, Math.min(14, Number(p.midDb) || 0));
      const high = ctx.createBiquadFilter();
      high.type = 'highshelf';
      high.frequency.value = 6500;
      high.gain.value = Math.max(-14, Math.min(14, Number(p.highDb) || 0));
      cursor.connect(low);
      low.connect(mid);
      mid.connect(high);
      disposables.push(low, mid, high);
      cursor = high;
    } else if (node.type === 'compression') {
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = Math.max(-60, Math.min(0, Number(p.thresholdDb) || -18));
      comp.ratio.value = Math.max(1, Math.min(20, Number(p.ratio) || 3));
      comp.attack.value = Math.max(0.001, Math.min(0.2, (Number(p.attackMs) || 12) / 1000));
      comp.release.value = Math.max(0.02, Math.min(1, (Number(p.releaseMs) || 140) / 1000));
      comp.knee.value = 8;
      const makeup = ctx.createGain();
      makeup.gain.value = Math.pow(10, (Number(p.makeupDb) || 0) / 20);
      cursor.connect(comp);
      comp.connect(makeup);
      disposables.push(comp, makeup);
      cursor = makeup;
    } else if (node.type === 'texture' || node.type === 'noise') {
      const intensity = Math.max(0, Math.min(1, (Number(p.intensity) ?? 18) / 100));
      if (intensity > 0.01) {
        const merge = ctx.createGain();
        cursor.connect(merge);
        const texBuf = makeTextureBuffer(ctx, 8, p, node.type === 'noise');
        const texSrc = ctx.createBufferSource();
        texSrc.buffer = texBuf;
        texSrc.loop = true;
        const texGain = ctx.createGain();
        texGain.gain.value = intensity * 0.28;
        texSrc.connect(texGain);
        texGain.connect(merge);
        texSrc.start();
        disposables.push(texSrc, texGain, merge);
        cursor = merge;
      }
    }
  }

  return {
    input,
    output: cursor,
    dispose: () => {
      for (const d of disposables) {
        try {
          if (typeof d.stop === 'function') d.stop();
        } catch {
          // ignore
        }
        try {
          d.disconnect();
        } catch {
          // ignore
        }
      }
    },
  };
}

// =============================================================================
// 7. HIGH-QUALITY OFFLINE RENDERER (EXACT PARITY WITH LIVE PREVIEW)
// =============================================================================

export async function renderAmbianceChainOffline(
  channels: Float32Array[],
  sampleRate: number,
  chain: AmbianceChainNode[],
  onProgress?: (label: string) => void
): Promise<Float32Array[]> {
  const activeNodes = chain.filter((n) => n.enabled);
  const inputLen = channels[0]?.length || 0;
  if (activeNodes.length === 0 || inputLen < 64) {
    return channels;
  }

  // Add tail room when reverb or echo is active so decay trails are never chopped off!
  let tailSec = 0;
  for (const n of activeNodes) {
    if (n.type === 'reverb') {
      tailSec = Math.max(tailSec, Math.min(6.0, Number(n.params.decay) || 1.5));
    } else if (n.type === 'echo' || n.type === 'delay') {
      const rep = Math.max(1, Math.min(8, Number(n.params.repetitions) || 3));
      const d = (Number(n.params.delayTimeMs) || 300) / 1000;
      tailSec = Math.max(tailSec, Math.min(5.0, d * rep * 0.65));
    }
  }

  const OfflineCtxCtor =
    typeof window !== 'undefined'
      ? window.OfflineAudioContext ||
        (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
          .webkitOfflineAudioContext
      : undefined;
  if (!OfflineCtxCtor) return channels;

  onProgress?.('Rendu de la chaîne Ambiance & Spatialisation…');
  const chCount = Math.min(2, Math.max(1, channels.length));
  const safeRate = Math.max(16000, Math.min(48000, Math.round(sampleRate)));
  const extraSamples = Math.round(Math.min(tailSec, 6.0) * safeRate);
  const totalFrames = inputLen + extraSamples;

  const ctx = new OfflineCtxCtor(2, totalFrames, safeRate);
  const srcBuf = ctx.createBuffer(2, inputLen, safeRate);
  srcBuf.getChannelData(0).set(channels[0]);
  srcBuf.getChannelData(1).set(chCount > 1 ? channels[1] : channels[0]);

  const src = ctx.createBufferSource();
  src.buffer = srcBuf;

  const graph = buildAmbianceChainGraph(ctx, activeNodes, totalFrames / safeRate);
  // Safety limiter at the end of the chain to guarantee zero clipping
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -1.2;
  limiter.knee.value = 3;
  limiter.ratio.value = 18;
  limiter.attack.value = 0.002;
  limiter.release.value = 0.08;

  src.connect(graph.input);
  graph.output.connect(limiter);
  limiter.connect(ctx.destination);
  src.start(0);

  const rendered = await ctx.startRendering();
  graph.dispose();

  const outL = new Float32Array(rendered.getChannelData(0));
  const outR = new Float32Array(rendered.getChannelData(1));

  // Gentle soft clamp
  for (let i = 0; i < outL.length; i++) {
    if (outL[i] > 0.96) outL[i] = 0.96;
    else if (outL[i] < -0.96) outL[i] = -0.96;
    if (outR[i] > 0.96) outR[i] = 0.96;
    else if (outR[i] < -0.96) outR[i] = -0.96;
  }

  return [outL, outR];
}
