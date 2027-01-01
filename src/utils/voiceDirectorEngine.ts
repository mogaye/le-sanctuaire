/**
 * VOICE DIRECTOR DSP ENGINE
 *
 * Independent voice interpretation & direction engine for the Podcast Studio.
 * Operates strictly on the dry vocal recording before the Ambiance & Spatial
 * Audio Engine and Background/SFX mixdown.
 *
 * Features:
 * - 3 modes: Natural, Professional, Cinematic
 * - 35 interpretation styles: 10 Narration, 10 Islamic (with Quranic protection), 15 Emotions
 * - 15 independent real-time DSP parameter sliders (0–100)
 * - Smart Timeline Analyzer (speech zones, pauses, candidate breaths, intensity curve)
 * - Intelligent Pause Director (8 pause types + manual pause adjustments)
 * - Breath Director (6 modes including controlled/remove unwanted breaths)
 * - Targeted Word Emphasis / Region editing (gain, gentle slowdown, subtle presence lift)
 */

export type VoiceDirectorMode = 'natural' | 'professional' | 'cinematic';

export type VoiceDirectorStyleGroup = 'narration' | 'islamic' | 'emotion';

export type BreathDirectorMode =
  | 'natural'
  | 'soft'
  | 'deep'
  | 'dramatic'
  | 'controlled'
  | 'remove';

export type PauseDirectorType =
  | 'sentence'
  | 'reveal'
  | 'dramatic'
  | 'emotional'
  | 'reflection'
  | 'long'
  | 'short'
  | 'cinematic_silence';

export interface VoiceDirectorParams {
  emotionalIntensity: number; // 0–100
  voiceDepth: number; // 0–100
  vocalAuthority: number; // 0–100
  dramaticExpression: number; // 0–100
  readingSpeed: number; // 0–100 (50 = neutral 1.0x)
  speakingRhythm: number; // 0–100 (50 = natural cadence)
  pitchVariation: number; // 0–100
  wordEmphasis: number; // 0–100
  pauseIntensity: number; // 0–100
  breathNaturalness: number; // 0–100
  vocalDynamics: number; // 0–100
  emotionalWarmth: number; // 0–100
  narrativeTension: number; // 0–100
  articulation: number; // 0–100
  voiceStability: number; // 0–100
}

export interface VoiceDirectorSettings {
  enabled: boolean;
  mode: VoiceDirectorMode;
  styleId: string;
  quranicProtection: boolean;
  breathMode: BreathDirectorMode;
  breathSensitivity: number; // 0–100
  pauseTypeDefault: PauseDirectorType;
  params: VoiceDirectorParams;
}

export interface VoiceDirectorStylePreset {
  id: string;
  label: string;
  group: VoiceDirectorStyleGroup;
  description: string;
  isIslamic?: boolean;
  defaultPauseType: PauseDirectorType;
  defaultBreathMode: BreathDirectorMode;
  params: Partial<VoiceDirectorParams>;
}

export interface VoiceDirectorParamMeta {
  key: keyof VoiceDirectorParams;
  label: string;
  description: string;
  unit?: string;
}

export interface PauseTypeMeta {
  id: PauseDirectorType;
  label: string;
  targetSec: number;
  description: string;
}

export interface BreathModeMeta {
  id: BreathDirectorMode;
  label: string;
  description: string;
}

export type TimelineZoneKind = 'speech' | 'pause' | 'breath' | 'silence';

export interface SmartTimelineZone {
  id: string;
  kind: TimelineZoneKind;
  startSec: number;
  endSec: number;
  energy: number; // 0–1
  zcr: number; // 0–1
  suggestedEmphasis?: boolean;
}

export interface ManualPauseOverride {
  id: string;
  atSec: number;
  endSec?: number;
  type: PauseDirectorType;
  extraSec: number; // negative shortens, positive extends (in seconds)
  enabled: boolean;
}

export interface EmphasisZoneOverride {
  id: string;
  startSec: number;
  endSec: number;
  label: string;
  gainDb: number; // -3 to +6 dB
  slowdownPct: number; // 0 to 20%
  presenceBoost: number; // 0 to 100
  extraPauseAfterSec: number; // 0 to 2.5s
  enabled: boolean;
}

export interface SmartTimelineAnalysis {
  durationSec: number;
  sampleRate: number;
  waveformPeaks: number[]; // normalized 0–1 (160–240 bins)
  intensityCurve: number[]; // smoothed 0–1 energy curve aligned to waveformPeaks
  zones: SmartTimelineZone[];
  detectedPauses: SmartTimelineZone[];
  detectedBreaths: SmartTimelineZone[];
  speechRatio: number; // 0–1
  avgRms: number;
}

export const VOICE_DIRECTOR_PARAM_METAS: VoiceDirectorParamMeta[] = [
  { key: 'emotionalIntensity', label: 'Intensité émotionnelle', description: 'Amplitude expressive et présence de la voix.' },
  { key: 'voiceDepth', label: 'Profondeur vocale', description: 'Assise dans le bas-médium et corps de poitrine.' },
  { key: 'vocalAuthority', label: 'Autorité vocale', description: 'Fermeté, contrôle dynamique et présence frontale.' },
  { key: 'dramaticExpression', label: 'Expression dramatique', description: 'Contraste entre passages calmes et moments forts.' },
  { key: 'readingSpeed', label: 'Vitesse de lecture', description: 'Cadence globale (50 = vitesse d’origine).' },
  { key: 'speakingRhythm', label: 'Rythme d’élocution', description: 'Fluidité et respiration entre les groupes de mots.' },
  { key: 'pitchVariation', label: 'Variation de hauteur', description: 'Relief mélodique et intonation naturelle.' },
  { key: 'wordEmphasis', label: 'Emphase des mots', description: 'Mise en avant subtile des syllabes accentuées.' },
  { key: 'pauseIntensity', label: 'Intensité des pauses', description: 'Profondeur et tenue des silences narratifs.' },
  { key: 'breathNaturalness', label: 'Naturel du souffle', description: 'Présence organique des respirations.' },
  { key: 'vocalDynamics', label: 'Dynamique vocale', description: 'Écart contrôlé entre murmures et accents.' },
  { key: 'emotionalWarmth', label: 'Chaleur émotionnelle', description: 'Douceur harmonique et proximité intime.' },
  { key: 'narrativeTension', label: 'Tension narrative', description: 'Maintien de l’attention dans les récits.' },
  { key: 'articulation', label: 'Articulation', description: 'Clarté des consonnes et intelligibilité.' },
  { key: 'voiceStability', label: 'Stabilité vocale', description: 'Régularité du niveau et maîtrise du rendu.' },
];

export const PAUSE_TYPE_METAS: PauseTypeMeta[] = [
  { id: 'short', label: 'Courte', targetSec: 0.25, description: 'Respiration brève et fluide.' },
  { id: 'sentence', label: 'Après phrase', targetSec: 0.55, description: 'Ponctuation naturelle entre idées.' },
  { id: 'reflection', label: 'Réflexion', targetSec: 0.9, description: 'Laisse le temps de méditer.' },
  { id: 'emotional', label: 'Émotionnelle', targetSec: 1.05, description: 'Suspend l’instant avec douceur.' },
  { id: 'reveal', label: 'Avant révélation', targetSec: 0.8, description: 'Crée une attente mesurée.' },
  { id: 'dramatic', label: 'Dramatique', targetSec: 1.35, description: 'Marque un basculement fort.' },
  { id: 'long', label: 'Longue', targetSec: 1.8, description: 'Transition majeure entre sections.' },
  { id: 'cinematic_silence', label: 'Silence cinématographique', targetSec: 2.3, description: 'Silence ample et maîtrisé.' },
];

export const BREATH_MODE_METAS: BreathModeMeta[] = [
  { id: 'natural', label: 'Naturel', description: 'Préserve le souffle humain.' },
  { id: 'soft', label: 'Doux', description: 'Adoucit légèrement les inspirations.' },
  { id: 'deep', label: 'Profond', description: 'Met en valeur le souffle grave.' },
  { id: 'dramatic', label: 'Dramatique', description: 'Accentue la tension respiratoire.' },
  { id: 'controlled', label: 'Contrôlé', description: 'Uniformise les respirations.' },
  { id: 'remove', label: 'Supprimer', description: 'Atténue fortement les bruits de souffle.' },
];

export const VOICE_DIRECTOR_STYLES: VoiceDirectorStylePreset[] = [
  // 10 Narration styles
  {
    id: 'narr_documentary',
    label: 'Documentaire',
    group: 'narration',
    description: 'Posé, précis, crédible et structuré.',
    defaultPauseType: 'sentence',
    defaultBreathMode: 'controlled',
    params: { voiceDepth: 62, vocalAuthority: 68, articulation: 78, voiceStability: 76, emotionalWarmth: 52, dramaticExpression: 36, narrativeTension: 44 },
  },
  {
    id: 'narr_storyteller',
    label: 'Conteur',
    group: 'narration',
    description: 'Vivant, enveloppant et imagé.',
    defaultPauseType: 'reflection',
    defaultBreathMode: 'natural',
    params: { emotionalWarmth: 74, pitchVariation: 66, wordEmphasis: 64, pauseIntensity: 68, speakingRhythm: 56, narrativeTension: 58 },
  },
  {
    id: 'narr_epic',
    label: 'Épique',
    group: 'narration',
    description: 'Ample, majestueux et soutenu.',
    defaultPauseType: 'dramatic',
    defaultBreathMode: 'deep',
    params: { voiceDepth: 84, vocalAuthority: 82, dramaticExpression: 86, narrativeTension: 78, pauseIntensity: 80, readingSpeed: 42 },
  },
  {
    id: 'narr_intimate',
    label: 'Intime',
    group: 'narration',
    description: 'Proche du micro, doux et sincère.',
    defaultPauseType: 'emotional',
    defaultBreathMode: 'soft',
    params: { emotionalWarmth: 86, voiceDepth: 58, vocalAuthority: 36, breathNaturalness: 76, vocalDynamics: 42, readingSpeed: 46 },
  },
  {
    id: 'narr_historical',
    label: 'Historique',
    group: 'narration',
    description: 'Solennel, grave et mémoriel.',
    defaultPauseType: 'reflection',
    defaultBreathMode: 'controlled',
    params: { voiceDepth: 76, vocalAuthority: 74, dramaticExpression: 62, articulation: 74, readingSpeed: 44, pauseIntensity: 72 },
  },
  {
    id: 'narr_pedagogical',
    label: 'Pédagogique',
    group: 'narration',
    description: 'Clair, rassurant et facile à suivre.',
    defaultPauseType: 'sentence',
    defaultBreathMode: 'controlled',
    params: { articulation: 86, voiceStability: 80, emotionalWarmth: 62, wordEmphasis: 66, speakingRhythm: 52, dramaticExpression: 30 },
  },
  {
    id: 'narr_audiobook',
    label: 'Livre audio',
    group: 'narration',
    description: 'Fluide, équilibré pour longue écoute.',
    defaultPauseType: 'sentence',
    defaultBreathMode: 'natural',
    params: { emotionalWarmth: 68, voiceStability: 72, speakingRhythm: 54, pitchVariation: 58, pauseIntensity: 56, articulation: 72 },
  },
  {
    id: 'narr_podcast_host',
    label: 'Animateur Podcast',
    group: 'narration',
    description: 'Dynamique, naturel et chaleureux.',
    defaultPauseType: 'short',
    defaultBreathMode: 'natural',
    params: { vocalAuthority: 62, emotionalWarmth: 70, articulation: 76, readingSpeed: 54, speakingRhythm: 60, vocalDynamics: 64 },
  },
  {
    id: 'narr_investigative',
    label: 'Enquête',
    group: 'narration',
    description: 'Tendu, captivant et méthodique.',
    defaultPauseType: 'reveal',
    defaultBreathMode: 'controlled',
    params: { narrativeTension: 78, vocalAuthority: 70, articulation: 78, pauseIntensity: 70, voiceDepth: 66, emotionalWarmth: 38 },
  },
  {
    id: 'narr_poetic',
    label: 'Poétique',
    group: 'narration',
    description: 'Musical, suspendu et contemplatif.',
    defaultPauseType: 'emotional',
    defaultBreathMode: 'soft',
    params: { emotionalIntensity: 68, emotionalWarmth: 78, pitchVariation: 64, pauseIntensity: 76, readingSpeed: 42, voiceDepth: 56 },
  },

  // 10 Islamic interpretation styles
  {
    id: 'isl_tarteel',
    label: 'Tarteel & Méditation',
    group: 'islamic',
    isIslamic: true,
    description: 'Respect absolu du rythme et de la sérénité.',
    defaultPauseType: 'reflection',
    defaultBreathMode: 'natural',
    params: { voiceDepth: 64, emotionalWarmth: 74, articulation: 82, voiceStability: 84, pauseIntensity: 70, readingSpeed: 48, pitchVariation: 46 },
  },
  {
    id: 'isl_khutbah',
    label: 'Khutbah / Sermon',
    group: 'islamic',
    isIslamic: true,
    description: 'Solennel, ferme et mobilisateur.',
    defaultPauseType: 'dramatic',
    defaultBreathMode: 'deep',
    params: { vocalAuthority: 86, voiceDepth: 78, emotionalIntensity: 78, articulation: 80, pauseIntensity: 76, wordEmphasis: 78 },
  },
  {
    id: 'isl_dua',
    label: 'Dua / Invocation',
    group: 'islamic',
    isIslamic: true,
    description: 'Humble, recueilli et profondément sincère.',
    defaultPauseType: 'emotional',
    defaultBreathMode: 'soft',
    params: { emotionalWarmth: 88, emotionalIntensity: 72, vocalAuthority: 32, voiceDepth: 60, pauseIntensity: 78, readingSpeed: 42 },
  },
  {
    id: 'isl_seerah',
    label: 'Récit de la Sîrah',
    group: 'islamic',
    isIslamic: true,
    description: 'Narration historique noble et émouvante.',
    defaultPauseType: 'reflection',
    defaultBreathMode: 'natural',
    params: { emotionalWarmth: 76, voiceDepth: 70, dramaticExpression: 62, articulation: 78, pauseIntensity: 70, narrativeTension: 56 },
  },
  {
    id: 'isl_tafseer',
    label: 'Tafsîr / Exégèse',
    group: 'islamic',
    isIslamic: true,
    description: 'Clair, posé, savant et apaisant.',
    defaultPauseType: 'sentence',
    defaultBreathMode: 'controlled',
    params: { articulation: 86, voiceStability: 82, vocalAuthority: 64, emotionalWarmth: 64, dramaticExpression: 28, pauseIntensity: 62 },
  },
  {
    id: 'isl_reminder',
    label: 'Rappel spirituel (Tadhkîr)',
    group: 'islamic',
    isIslamic: true,
    description: 'Doux, percutant et tourné vers le cœur.',
    defaultPauseType: 'reflection',
    defaultBreathMode: 'soft',
    params: { emotionalWarmth: 80, emotionalIntensity: 68, voiceDepth: 66, pauseIntensity: 74, wordEmphasis: 64, narrativeTension: 46 },
  },
  {
    id: 'isl_dhikr',
    label: 'Dhikr / Apaisement',
    group: 'islamic',
    isIslamic: true,
    description: 'Calme, régulier et contemplatif.',
    defaultPauseType: 'long',
    defaultBreathMode: 'soft',
    params: { voiceStability: 86, emotionalWarmth: 82, readingSpeed: 40, vocalDynamics: 32, articulation: 68, pauseIntensity: 80 },
  },
  {
    id: 'isl_hadith',
    label: 'Transmission du Hadîth',
    group: 'islamic',
    isIslamic: true,
    description: 'Fidèle, respectueux et parfaitement articulé.',
    defaultPauseType: 'sentence',
    defaultBreathMode: 'controlled',
    params: { articulation: 88, voiceStability: 86, vocalAuthority: 66, voiceDepth: 62, emotionalIntensity: 42, dramaticExpression: 26 },
  },
  {
    id: 'isl_prophets',
    label: 'Histoires des Prophètes',
    group: 'islamic',
    isIslamic: true,
    description: 'Immersion noble, profonde et captivante.',
    defaultPauseType: 'reveal',
    defaultBreathMode: 'natural',
    params: { voiceDepth: 74, dramaticExpression: 68, emotionalWarmth: 72, narrativeTension: 64, pauseIntensity: 72, wordEmphasis: 68 },
  },
  {
    id: 'isl_meditation_night',
    label: 'Veillée nocturne',
    group: 'islamic',
    isIslamic: true,
    description: 'Feutré, profond, idéal pour la fin de soirée.',
    defaultPauseType: 'cinematic_silence',
    defaultBreathMode: 'soft',
    params: { voiceDepth: 72, emotionalWarmth: 84, vocalDynamics: 38, readingSpeed: 40, pauseIntensity: 82, breathNaturalness: 68 },
  },

  // 15 Emotion styles
  { id: 'emo_serenity', label: 'Sérénité', group: 'emotion', description: 'Calme et apaisement intérieur.', defaultPauseType: 'reflection', defaultBreathMode: 'soft', params: { emotionalWarmth: 78, voiceStability: 80, narrativeTension: 18, vocalDynamics: 36, readingSpeed: 44 } },
  { id: 'emo_gravity', label: 'Gravité', group: 'emotion', description: 'Poids, respect et solennité.', defaultPauseType: 'dramatic', defaultBreathMode: 'deep', params: { voiceDepth: 84, vocalAuthority: 78, dramaticExpression: 72, emotionalWarmth: 44, readingSpeed: 42 } },
  { id: 'emo_hope', label: 'Espoir', group: 'emotion', description: 'Lumineux, encourageant et ouvert.', defaultPauseType: 'sentence', defaultBreathMode: 'natural', params: { emotionalWarmth: 80, pitchVariation: 64, articulation: 76, vocalDynamics: 58, emotionalIntensity: 66 } },
  { id: 'emo_compassion', label: 'Compassion', group: 'emotion', description: 'Tendre, empathique et bienveillant.', defaultPauseType: 'emotional', defaultBreathMode: 'soft', params: { emotionalWarmth: 90, emotionalIntensity: 64, vocalAuthority: 34, voiceDepth: 58, pauseIntensity: 68 } },
  { id: 'emo_solemn', label: 'Solennité', group: 'emotion', description: 'Digne, magistral et retenu.', defaultPauseType: 'long', defaultBreathMode: 'controlled', params: { vocalAuthority: 80, voiceDepth: 76, voiceStability: 84, pauseIntensity: 78, readingSpeed: 42 } },
  { id: 'emo_urgency', label: 'Urgence', group: 'emotion', description: 'Pressant, tendu et direct.', defaultPauseType: 'short', defaultBreathMode: 'dramatic', params: { narrativeTension: 86, readingSpeed: 62, articulation: 82, vocalAuthority: 78, wordEmphasis: 78 } },
  { id: 'emo_nostalgia', label: 'Nostalgie', group: 'emotion', description: 'Mélancolique, doux et lointain.', defaultPauseType: 'emotional', defaultBreathMode: 'soft', params: { emotionalWarmth: 74, readingSpeed: 42, pauseIntensity: 76, pitchVariation: 46, vocalDynamics: 38 } },
  { id: 'emo_determination', label: 'Détermination', group: 'emotion', description: 'Résolu, ancré et inébranlable.', defaultPauseType: 'sentence', defaultBreathMode: 'controlled', params: { vocalAuthority: 88, articulation: 84, voiceStability: 82, wordEmphasis: 76, narrativeTension: 64 } },
  { id: 'emo_wonder', label: 'Émerveillement', group: 'emotion', description: 'Ouvert, aérien et inspiré.', defaultPauseType: 'reveal', defaultBreathMode: 'natural', params: { pitchVariation: 70, emotionalIntensity: 72, emotionalWarmth: 74, articulation: 72, breathNaturalness: 68 } },
  { id: 'emo_tenderness', label: 'Tendresse', group: 'emotion', description: 'Délicat, proche et réconfortant.', defaultPauseType: 'emotional', defaultBreathMode: 'soft', params: { emotionalWarmth: 92, vocalAuthority: 28, voiceDepth: 52, vocalDynamics: 36, readingSpeed: 44 } },
  { id: 'emo_humility', label: 'Humilité', group: 'emotion', description: 'Mesuré, recueilli et modeste.', defaultPauseType: 'reflection', defaultBreathMode: 'soft', params: { vocalAuthority: 32, emotionalWarmth: 76, voiceStability: 74, pauseIntensity: 70, dramaticExpression: 34 } },
  { id: 'emo_suspense', label: 'Suspense', group: 'emotion', description: 'Retenu, électrique et mystérieux.', defaultPauseType: 'reveal', defaultBreathMode: 'dramatic', params: { narrativeTension: 88, pauseIntensity: 82, dramaticExpression: 74, voiceDepth: 72, readingSpeed: 44 } },
  { id: 'emo_courage', label: 'Courage', group: 'emotion', description: 'Fort, vibrant et inspirant.', defaultPauseType: 'dramatic', defaultBreathMode: 'deep', params: { vocalAuthority: 84, emotionalIntensity: 80, voiceDepth: 74, wordEmphasis: 76, vocalDynamics: 72 } },
  { id: 'emo_wisdom', label: 'Sagesse', group: 'emotion', description: 'Équilibré, mûr et profond.', defaultPauseType: 'reflection', defaultBreathMode: 'controlled', params: { voiceDepth: 74, voiceStability: 84, emotionalWarmth: 70, pauseIntensity: 72, readingSpeed: 44, articulation: 76 } },
  { id: 'emo_melancholy', label: 'Mélancolie', group: 'emotion', description: 'Pudique, grave et émouvant.', defaultPauseType: 'cinematic_silence', defaultBreathMode: 'soft', params: { emotionalIntensity: 70, emotionalWarmth: 66, voiceDepth: 64, pauseIntensity: 84, readingSpeed: 40, vocalDynamics: 40 } },
];

export const DEFAULT_VOICE_DIRECTOR_PARAMS: VoiceDirectorParams = {
  emotionalIntensity: 50,
  voiceDepth: 55,
  vocalAuthority: 52,
  dramaticExpression: 45,
  readingSpeed: 50,
  speakingRhythm: 50,
  pitchVariation: 50,
  wordEmphasis: 50,
  pauseIntensity: 50,
  breathNaturalness: 55,
  vocalDynamics: 52,
  emotionalWarmth: 58,
  narrativeTension: 40,
  articulation: 62,
  voiceStability: 65,
};

export const DEFAULT_VOICE_DIRECTOR_SETTINGS: VoiceDirectorSettings = {
  enabled: false,
  mode: 'natural',
  styleId: 'narr_documentary',
  quranicProtection: true,
  breathMode: 'natural',
  breathSensitivity: 55,
  pauseTypeDefault: 'sentence',
  params: { ...DEFAULT_VOICE_DIRECTOR_PARAMS },
};

const MODE_SCALING: Record<VoiceDirectorMode, number> = {
  natural: 0.55,
  professional: 0.85,
  cinematic: 1.2,
};

export function getVoiceDirectorStyleById(id: string): VoiceDirectorStylePreset | undefined {
  return VOICE_DIRECTOR_STYLES.find((s) => s.id === id);
}

export function getPauseTypeMeta(id: PauseDirectorType): PauseTypeMeta {
  return PAUSE_TYPE_METAS.find((p) => p.id === id) || PAUSE_TYPE_METAS[1];
}

export function applyStyleToDirectorSettings(
  current: VoiceDirectorSettings,
  styleId: string
): VoiceDirectorSettings {
  const style = getVoiceDirectorStyleById(styleId);
  if (!style) return current;
  return {
    ...current,
    enabled: true,
    styleId: style.id,
    pauseTypeDefault: style.defaultPauseType,
    breathMode: style.defaultBreathMode,
    quranicProtection: style.isIslamic ? true : current.quranicProtection,
    params: {
      ...DEFAULT_VOICE_DIRECTOR_PARAMS,
      ...style.params,
    },
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function dbToLin(db: number): number {
  return Math.pow(10, db / 20);
}

/**
 * Compute mono sum array from channels for analysis
 */
function buildMonoMix(channels: Float32Array[]): Float32Array {
  const len = channels[0]?.length || 0;
  const mono = new Float32Array(len);
  const numCh = channels.length || 1;
  for (let c = 0; c < numCh; c++) {
    const ch = channels[c];
    for (let i = 0; i < len; i++) {
      mono[i] += ch[i];
    }
  }
  const inv = 1 / numCh;
  for (let i = 0; i < len; i++) mono[i] *= inv;
  return mono;
}

/**
 * Analyzes dry vocal recording into speech zones, silences, pauses,
 * candidate breaths (moderate-low RMS + high ZCR), and intensity curve.
 */
export function analyzeSmartTimeline(
  channels: Float32Array[],
  sampleRate: number,
  targetBins = 180
): SmartTimelineAnalysis {
  const numSamples = channels[0]?.length || 0;
  const durationSec = sampleRate > 0 ? numSamples / sampleRate : 0;
  if (numSamples === 0 || durationSec <= 0) {
    return {
      durationSec: 0,
      sampleRate,
      waveformPeaks: [],
      intensityCurve: [],
      zones: [],
      detectedPauses: [],
      detectedBreaths: [],
      speechRatio: 0,
      avgRms: 0,
    };
  }

  const mono = buildMonoMix(channels);

  // Build waveform peaks
  const binSize = Math.max(1, Math.floor(numSamples / targetBins));
  const bins = Math.min(targetBins, Math.max(1, Math.floor(numSamples / binSize)));
  const waveformPeaks: number[] = new Array(bins);
  const rawRmsBins: number[] = new Array(bins);
  let maxPeak = 0.001;
  let maxBinRms = 0.001;

  for (let b = 0; b < bins; b++) {
    const start = b * binSize;
    const end = Math.min(numSamples, start + binSize);
    let peak = 0;
    let sumSq = 0;
    for (let i = start; i < end; i++) {
      const s = mono[i];
      const a = Math.abs(s);
      if (a > peak) peak = a;
      sumSq += s * s;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, end - start));
    waveformPeaks[b] = peak;
    rawRmsBins[b] = rms;
    if (peak > maxPeak) maxPeak = peak;
    if (rms > maxBinRms) maxBinRms = rms;
  }

  for (let b = 0; b < bins; b++) {
    waveformPeaks[b] = waveformPeaks[b] / maxPeak;
  }

  // Smooth intensity curve
  const intensityCurve: number[] = new Array(bins);
  for (let b = 0; b < bins; b++) {
    let acc = 0;
    let cnt = 0;
    for (let k = -2; k <= 2; k++) {
      const idx = b + k;
      if (idx >= 0 && idx < bins) {
        acc += rawRmsBins[idx] / maxBinRms;
        cnt++;
      }
    }
    intensityCurve[b] = clamp(acc / Math.max(1, cnt), 0, 1);
  }

  // Frame-level analysis (25 ms frames)
  const frameLen = Math.max(256, Math.round(sampleRate * 0.025));
  const numFrames = Math.floor(numSamples / frameLen);
  const frameRms = new Float32Array(numFrames);
  const frameZcr = new Float32Array(numFrames);

  let totalRms = 0;
  const sortedRms: number[] = [];

  for (let f = 0; f < numFrames; f++) {
    const start = f * frameLen;
    let sumSq = 0;
    let zc = 0;
    let prev = mono[start];
    for (let i = 0; i < frameLen; i++) {
      const cur = mono[start + i];
      sumSq += cur * cur;
      if ((cur >= 0 && prev < 0) || (cur < 0 && prev >= 0)) zc++;
      prev = cur;
    }
    const rms = Math.sqrt(sumSq / frameLen);
    frameRms[f] = rms;
    frameZcr[f] = zc / frameLen;
    totalRms += rms;
    if (f % 2 === 0) sortedRms.push(rms);
  }

  sortedRms.sort((a, b) => a - b);
  const noiseFloor = sortedRms[Math.floor(sortedRms.length * 0.1)] || 0.002;
  const p85 = sortedRms[Math.floor(sortedRms.length * 0.85)] || 0.08;
  const avgRms = numFrames > 0 ? totalRms / numFrames : 0;

  const silenceThr = Math.max(noiseFloor * 1.9, p85 * 0.045, 0.003);
  const breathHighThr = Math.max(silenceThr * 3.8, p85 * 0.24);
  const speechThr = Math.max(silenceThr * 2.1, p85 * 0.14);

  const frameKinds: TimelineZoneKind[] = new Array(numFrames);
  let speechFrames = 0;

  for (let f = 0; f < numFrames; f++) {
    const rms = frameRms[f];
    const zcr = frameZcr[f];
    if (rms < silenceThr) {
      frameKinds[f] = 'silence';
    } else if (rms < breathHighThr && zcr > 0.14 && zcr < 0.62) {
      // Candidate unvoiced breath or soft sibilance
      frameKinds[f] = 'breath';
    } else if (rms >= speechThr) {
      frameKinds[f] = 'speech';
      speechFrames++;
    } else {
      frameKinds[f] = 'pause';
    }
  }

  // Merge contiguous frames into zones
  const zones: SmartTimelineZone[] = [];
  let zoneStart = 0;
  let curKind = frameKinds[0] || 'silence';
  let sumE = 0;
  let sumZ = 0;
  let count = 0;

  const pushZone = (endFrame: number) => {
    const sSec = (zoneStart * frameLen) / sampleRate;
    const eSec = Math.min(durationSec, (endFrame * frameLen) / sampleRate);
    const dur = eSec - sSec;
    if (dur < 0.05) return;

    let kind: TimelineZoneKind = curKind;
    // Upgrade silence > 0.18s to pause if surrounded by speech
    if (kind === 'silence' && dur >= 0.18 && dur <= 3.5 && sSec > 0.15 && eSec < durationSec - 0.15) {
      kind = 'pause';
    }
    // Only keep breath candidates with plausible human breath duration (90–750ms)
    if (kind === 'breath' && (dur < 0.09 || dur > 0.78)) {
      kind = dur < 0.25 ? 'speech' : 'pause';
    }

    const avgE = clamp((sumE / Math.max(1, count)) / Math.max(0.001, p85), 0, 1);
    const avgZ = clamp(sumZ / Math.max(1, count), 0, 1);

    zones.push({
      id: `z_${zones.length}_${Math.round(sSec * 100)}`,
      kind,
      startSec: Number(sSec.toFixed(3)),
      endSec: Number(eSec.toFixed(3)),
      energy: Number(avgE.toFixed(3)),
      zcr: Number(avgZ.toFixed(3)),
      suggestedEmphasis: kind === 'speech' && avgE > 0.72 && dur >= 0.35,
    });
  };

  for (let f = 0; f < numFrames; f++) {
    if (frameKinds[f] !== curKind) {
      pushZone(f);
      zoneStart = f;
      curKind = frameKinds[f];
      sumE = 0;
      sumZ = 0;
      count = 0;
    }
    sumE += frameRms[f];
    sumZ += frameZcr[f];
    count++;
  }
  pushZone(numFrames);

  const detectedPauses = zones.filter((z) => z.kind === 'pause' && z.endSec - z.startSec >= 0.18);
  const detectedBreaths = zones.filter((z) => z.kind === 'breath');

  return {
    durationSec,
    sampleRate,
    waveformPeaks,
    intensityCurve,
    zones,
    detectedPauses,
    detectedBreaths,
    speechRatio: numFrames > 0 ? speechFrames / numFrames : 0,
    avgRms,
  };
}

/**
 * Simple one-pole shelving/filter helper executed directly on Float32Array
 * for ultra-fast deterministic DSP shaping (breath gating, warmth, emphasis).
 */
function applyRegionSmoothGain(
  channels: Float32Array[],
  sampleRate: number,
  startSec: number,
  endSec: number,
  targetGain: number,
  fadeSec = 0.03
) {
  const numSamples = channels[0]?.length || 0;
  const sIdx = clamp(Math.floor(startSec * sampleRate), 0, numSamples);
  const eIdx = clamp(Math.ceil(endSec * sampleRate), sIdx, numSamples);
  const fadeSamples = Math.max(8, Math.floor(fadeSec * sampleRate));

  for (let c = 0; c < channels.length; c++) {
    const ch = channels[c];
    for (let i = sIdx; i < eIdx; i++) {
      let env = 1;
      const dStart = i - sIdx;
      const dEnd = eIdx - 1 - i;
      if (dStart < fadeSamples) {
        env = 0.5 * (1 - Math.cos((Math.PI * dStart) / fadeSamples));
      } else if (dEnd < fadeSamples) {
        env = 0.5 * (1 - Math.cos((Math.PI * dEnd) / fadeSamples));
      }
      ch[i] *= 1 + (targetGain - 1) * env;
    }
  }
}

/**
 * Applies soft Web Audio tonal & dynamic direction using OfflineAudioContext:
 * Depth (low-shelf), Warmth (low-mid bell), Authority (mid-presence + comp),
 * Articulation (high-shelf/presence), Tension (high-mid contour), Stability (smooth leveling).
 */
async function renderDirectorToneAndDynamics(
  channels: Float32Array[],
  sampleRate: number,
  settings: VoiceDirectorSettings
): Promise<Float32Array[]> {
  const numChannels = channels.length || 1;
  const numSamples = channels[0]?.length || 0;
  if (numSamples === 0) return channels;

  const p = settings.params;
  const modeScale = MODE_SCALING[settings.mode] ?? 0.85;
  // Quranic protection caps aggressive shifts to safeguard articulation & tajwid clarity
  const protectScale = settings.quranicProtection ? 0.52 : 1.0;
  const scale = modeScale * protectScale;

  const depthDb = clamp(((p.voiceDepth - 50) / 50) * 4.5 * scale, -3.5, 5.2);
  const warmthDb = clamp(((p.emotionalWarmth - 50) / 50) * 3.8 * scale, -3.0, 4.5);
  const authorityDb = clamp(((p.vocalAuthority - 50) / 50) * 3.2 * scale, -2.5, 4.0);
  const articulationDb = clamp(((p.articulation - 50) / 50) * 4.2 * scale, -2.5, 4.8);
  const tensionDb = clamp(((p.narrativeTension - 40) / 60) * 2.6 * scale, -2.0, 3.2);
  const intensityDrive = clamp(((p.emotionalIntensity - 50) / 50) * 1.8 * scale, -1.5, 2.2);

  const stabilityNorm = p.voiceStability / 100;
  const dynamicsNorm = p.vocalDynamics / 100;

  // Compute compressor settings from Stability vs Dynamics
  const compThreshold = clamp(-16 - stabilityNorm * 12 + dynamicsNorm * 5, -30, -8);
  const compRatio = settings.quranicProtection
    ? clamp(1.5 + stabilityNorm * 1.8, 1.3, 3.2)
    : clamp(1.6 + stabilityNorm * 3.6 - dynamicsNorm * 1.0, 1.4, 5.5);

  const OfflineCtx = window.OfflineAudioContext || (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext }).webkitOfflineAudioContext;
  if (!OfflineCtx) return channels;

  const ctx = new OfflineCtx(numChannels, numSamples, sampleRate);
  const srcBuffer = ctx.createBuffer(numChannels, numSamples, sampleRate);
  for (let c = 0; c < numChannels; c++) {
    srcBuffer.getChannelData(c).set(channels[c]);
  }

  const src = ctx.createBufferSource();
  src.buffer = srcBuffer;

  const depthFilter = ctx.createBiquadFilter();
  depthFilter.type = 'lowshelf';
  depthFilter.frequency.value = 165;
  depthFilter.gain.value = depthDb;

  const warmthFilter = ctx.createBiquadFilter();
  warmthFilter.type = 'peaking';
  warmthFilter.frequency.value = 340;
  warmthFilter.Q.value = 1.05;
  warmthFilter.gain.value = warmthDb;

  const authorityFilter = ctx.createBiquadFilter();
  authorityFilter.type = 'peaking';
  authorityFilter.frequency.value = 1450;
  authorityFilter.Q.value = 1.25;
  authorityFilter.gain.value = authorityDb;

  const tensionFilter = ctx.createBiquadFilter();
  tensionFilter.type = 'peaking';
  tensionFilter.frequency.value = 2850;
  tensionFilter.Q.value = 1.5;
  tensionFilter.gain.value = tensionDb;

  const articulationFilter = ctx.createBiquadFilter();
  articulationFilter.type = 'highshelf';
  articulationFilter.frequency.value = 4400;
  articulationFilter.gain.value = articulationDb;

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = compThreshold;
  comp.knee.value = 16;
  comp.ratio.value = compRatio;
  comp.attack.value = settings.quranicProtection ? 0.018 : 0.008;
  comp.release.value = 0.14 + (1 - dynamicsNorm) * 0.12;

  const makeup = ctx.createGain();
  makeup.gain.value = dbToLin(intensityDrive * 0.45);

  src.connect(depthFilter);
  depthFilter.connect(warmthFilter);
  warmthFilter.connect(authorityFilter);
  authorityFilter.connect(tensionFilter);
  tensionFilter.connect(articulationFilter);
  articulationFilter.connect(comp);
  comp.connect(makeup);
  makeup.connect(ctx.destination);

  src.start(0);
  const rendered = await ctx.startRendering();
  const out: Float32Array[] = [];
  for (let c = 0; c < numChannels; c++) {
    out.push(new Float32Array(rendered.getChannelData(c)));
  }
  return out;
}

/**
 * Inserts silence (or trims pause) at sorted manual/auto timestamps using
 * short raised-cosine crossfades so edits are completely click-free.
 */
function applyPauseEditsToChannels(
  channels: Float32Array[],
  sampleRate: number,
  edits: Array<{ atSec: number; deltaSec: number }>
): Float32Array[] {
  const numChannels = channels.length || 1;
  const origLen = channels[0]?.length || 0;
  if (origLen === 0 || edits.length === 0) return channels;

  const valid = edits
    .filter((e) => Math.abs(e.deltaSec) >= 0.025 && e.atSec >= 0.08 && e.atSec <= origLen / sampleRate - 0.05)
    .sort((a, b) => a.atSec - b.atSec);
  if (valid.length === 0) return channels;

  // Build segments from original buffer
  let totalDeltaSamples = 0;
  const ops = valid.map((e) => {
    const idx = clamp(Math.round(e.atSec * sampleRate), 1, origLen - 1);
    const dSamples = Math.round(e.deltaSec * sampleRate);
    totalDeltaSamples += dSamples;
    return { idx, dSamples };
  });

  const newLen = Math.max(sampleRate * 0.2, Math.floor(origLen + totalDeltaSamples));
  const out = Array.from({ length: numChannels }, () => new Float32Array(newLen));
  const fadeSamples = Math.min(Math.round(sampleRate * 0.022), 1024);

  let readPos = 0;
  let writePos = 0;

  for (const op of ops) {
    const segEnd = clamp(op.idx, readPos, origLen);
    const segLen = segEnd - readPos;
    if (segLen > 0) {
      const avail = Math.min(segLen, newLen - writePos);
      for (let c = 0; c < numChannels; c++) {
        out[c].set(channels[c].subarray(readPos, readPos + avail), writePos);
      }
      // Smooth fade out right before inserted pause
      if (op.dSamples > 0 && avail > fadeSamples) {
        const fStart = writePos + avail - fadeSamples;
        for (let c = 0; c < numChannels; c++) {
          for (let k = 0; k < fadeSamples; k++) {
            const w = 0.5 * (1 + Math.cos((Math.PI * k) / fadeSamples));
            out[c][fStart + k] *= w;
          }
        }
      }
      writePos += avail;
      readPos = segEnd;
    }

    if (op.dSamples > 0) {
      // Silence insertion (already zero-initialized)
      writePos = Math.min(newLen, writePos + op.dSamples);
    } else if (op.dSamples < 0) {
      // Trim up to |dSamples| (keep safe minimum)
      readPos = Math.min(origLen - 1, readPos + Math.abs(op.dSamples));
    }

    // Fade in after pause cut/insertion is handled at copy start
    if (writePos < newLen && readPos < origLen) {
      const remain = Math.min(fadeSamples, origLen - readPos, newLen - writePos);
      for (let c = 0; c < numChannels; c++) {
        for (let k = 0; k < remain; k++) {
          const w = 0.5 * (1 - Math.cos((Math.PI * k) / remain));
          out[c][writePos + k] = channels[c][readPos + k] * w;
        }
      }
    }
  }

  // Copy trailing tail
  if (readPos < origLen && writePos < newLen) {
    const tailLen = Math.min(origLen - readPos, newLen - writePos);
    for (let c = 0; c < numChannels; c++) {
      out[c].set(channels[c].subarray(readPos, readPos + tailLen), writePos);
    }
    writePos += tailLen;
  }

  return writePos < newLen ? out.map((ch) => ch.subarray(0, writePos)) : out;
}

/**
 * Subtle linear-phase slowdown inside targeted emphasis zones (preserves clarity
 * without artifacts for modest 0–18% emphasis stretching).
 */
function applyMildEmphasisTimeContour(
  channels: Float32Array[],
  sampleRate: number,
  zones: EmphasisZoneOverride[],
  quranicProtection: boolean
): Float32Array[] {
  const active = zones.filter((z) => z.enabled && z.endSec > z.startSec + 0.08);
  if (active.length === 0) return channels;

  // Apply gain + subtle presence lift first (never alters timing for Quranic protection)
  const out = channels.map((c) => new Float32Array(c));
  for (const z of active) {
    const gainDb = quranicProtection ? clamp(z.gainDb, -2, 3.0) : clamp(z.gainDb, -3, 6.0);
    applyRegionSmoothGain(out, sampleRate, z.startSec, z.endSec, dbToLin(gainDb), 0.04);

    // Subtle consonant presence boost via gentle first-difference excitation
    if (z.presenceBoost > 5) {
      const amt = (z.presenceBoost / 100) * (quranicProtection ? 0.14 : 0.28);
      const sIdx = clamp(Math.floor(z.startSec * sampleRate), 1, out[0].length - 1);
      const eIdx = clamp(Math.ceil(z.endSec * sampleRate), sIdx, out[0].length - 1);
      const fade = Math.max(16, Math.round(sampleRate * 0.03));
      for (let c = 0; c < out.length; c++) {
        const ch = out[c];
        let prev = ch[sIdx - 1];
        for (let i = sIdx; i < eIdx; i++) {
          const cur = ch[i];
          const high = cur - prev;
          prev = cur;
          let env = 1;
          if (i - sIdx < fade) env = (i - sIdx) / fade;
          else if (eIdx - i < fade) env = (eIdx - i) / fade;
          ch[i] = clamp(cur + high * amt * env, -0.98, 0.98);
        }
      }
    }
  }
  return out;
}

/**
 * Main entry point for Voice Director offline processing.
 * Applies:
 * 1. Tonal, dynamic, authority, depth, warmth & articulation shaping
 * 2. Breath Director treatment across detected breath bands
 * 3. Subtle dramatic expression envelope & word emphasis contour
 * 4. Manual + emphasis pause edits (skipped or softened under Quranic protection)
 */
export async function applyVoiceDirectorToChannels(
  channels: Float32Array[],
  sampleRate: number,
  settings: VoiceDirectorSettings,
  manualPauses: ManualPauseOverride[] = [],
  emphasisZones: EmphasisZoneOverride[] = [],
  onProgress?: (pct: number, label: string) => void
): Promise<Float32Array[]> {
  if (!settings.enabled || channels.length === 0 || (channels[0]?.length || 0) === 0) {
    return channels;
  }

  onProgress?.(10, 'Analyse du jeu vocal…');
  const analysis = analyzeSmartTimeline(channels, sampleRate);

  onProgress?.(35, 'Modelage des nuances et de la présence…');
  let work = await renderDirectorToneAndDynamics(channels, sampleRate, settings);

  // Breath Director processing
  onProgress?.(55, 'Traitement intelligent des respirations…');
  const sensScale = clamp(settings.breathSensitivity / 60, 0.4, 1.5);
  let breathGain = 1.0;
  switch (settings.breathMode) {
    case 'soft':
      breathGain = clamp(1 - 0.52 * sensScale, 0.25, 0.72);
      break;
    case 'remove':
      breathGain = clamp(1 - 0.88 * sensScale, 0.04, 0.22);
      break;
    case 'controlled':
      breathGain = 0.62;
      break;
    case 'deep':
      breathGain = clamp(1 + 0.35 * sensScale, 1.1, 1.48);
      break;
    case 'dramatic':
      breathGain = clamp(1 + 0.55 * sensScale, 1.15, 1.65);
      break;
    default:
      breathGain = 0.75 + (settings.params.breathNaturalness / 100) * 0.42;
      break;
  }

  // Respect Quranic protection: never strip natural breathing aggressively
  if (settings.quranicProtection && settings.breathMode === 'remove') {
    breathGain = Math.max(0.32, breathGain);
  }

  if (Math.abs(breathGain - 1.0) > 0.05) {
    for (const breath of analysis.detectedBreaths) {
      applyRegionSmoothGain(work, sampleRate, breath.startSec, breath.endSec, breathGain, 0.025);
    }
  }

  // Word Emphasis & Dramatic Expression dynamic contour
  onProgress?.(72, 'Application des emphases ciblées…');
  const emphNorm = settings.params.wordEmphasis / 100;
  const dramNorm = settings.params.dramaticExpression / 100;
  const protectScale = settings.quranicProtection ? 0.4 : 1.0;

  if (emphNorm > 0.52 || dramNorm > 0.55) {
    const boostAmt = ((emphNorm - 0.5) * 2.2 + (dramNorm - 0.5) * 1.4) * protectScale;
    const boostLin = dbToLin(clamp(boostAmt, 0, 2.8));
    for (const z of analysis.zones) {
      if (z.suggestedEmphasis) {
        applyRegionSmoothGain(work, sampleRate, z.startSec, z.endSec, boostLin, 0.05);
      }
    }
  }

  // Apply user-selected emphasis zones
  work = applyMildEmphasisTimeContour(work, sampleRate, emphasisZones, settings.quranicProtection);

  // Subtle global reading speed adjustment when not neutral and Quranic protection is off
  const pauseDeltaEdits: Array<{ atSec: number; deltaSec: number }> = [];
  for (const mp of manualPauses) {
    if (!mp.enabled) continue;
    const delta = settings.quranicProtection ? clamp(mp.extraSec, -0.15, 0.45) : mp.extraSec;
    if (Math.abs(delta) >= 0.03) {
      pauseDeltaEdits.push({ atSec: mp.atSec, deltaSec: delta });
    }
  }

  // Also add extra pause after explicit emphasis zones
  for (const ez of emphasisZones) {
    if (ez.enabled && ez.extraPauseAfterSec >= 0.04) {
      pauseDeltaEdits.push({
        atSec: ez.endSec,
        deltaSec: settings.quranicProtection ? Math.min(0.4, ez.extraPauseAfterSec) : ez.extraPauseAfterSec,
      });
    }
  }

  // Automatic gentle pause intensity scaling on detected pauses
  const pauseIntNorm = settings.params.pauseIntensity / 100;
  if (!settings.quranicProtection && pauseIntNorm > 0.62 && analysis.detectedPauses.length > 0) {
    const typeTarget = getPauseTypeMeta(settings.pauseTypeDefault).targetSec;
    const extraScale = (pauseIntNorm - 0.55) * 0.65;
    for (const p of analysis.detectedPauses.slice(0, 40)) {
      // Skip if user already overrode nearby
      const hasManual = pauseDeltaEdits.some((m) => Math.abs(m.atSec - (p.startSec + p.endSec) / 2) < 0.35);
      if (hasManual) continue;
      const curDur = p.endSec - p.startSec;
      const target = curDur + (typeTarget - curDur) * extraScale;
      const delta = clamp(target - curDur, -0.12, 0.65);
      if (delta >= 0.08) {
        pauseDeltaEdits.push({ atSec: (p.startSec + p.endSec) / 2, deltaSec: delta });
      }
    }
  }

  if (pauseDeltaEdits.length > 0) {
    onProgress?.(88, 'Ajustement intelligent des pauses…');
    work = applyPauseEditsToChannels(work, sampleRate, pauseDeltaEdits);
  }

  // Final soft peak guard
  let peak = 0;
  for (let c = 0; c < work.length; c++) {
    const ch = work[c];
    for (let i = 0; i < ch.length; i++) {
      const a = Math.abs(ch[i]);
      if (a > peak) peak = a;
    }
  }
  if (peak > 0.96) {
    const gain = 0.95 / peak;
    for (let c = 0; c < work.length; c++) {
      const ch = work[c];
      for (let i = 0; i < ch.length; i++) ch[i] *= gain;
    }
  }

  onProgress?.(100, 'Direction vocale prête');
  return work;
}
