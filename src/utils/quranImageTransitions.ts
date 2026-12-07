import { ContinuousTimeline, computeCoverDrawRect, findActiveTimelineEntry } from './mobileVideoStudioUtils';

export type QuranTransitionCategory =
  | 'fades'
  | 'drifts'
  | 'zooms'
  | 'wipes'
  | 'geometry';

export type QuranImageTransitionId =
  // 1. Fondus & Lumières (12)
  | 'silk_crossfade'
  | 'velvet_dissolve'
  | 'golden_dawn_veil'
  | 'mist_fade_light'
  | 'twilight_embrace'
  | 'luminous_bloom'
  | 'misty_blur_crossfade'
  | 'breath_exposure'
  | 'warm_amber_dissolve'
  | 'moonlight_silver_fade'
  | 'pearl_silk_fade'
  | 'ethereal_halo_fade'
  // 2. Dérives & Glissements Doux (12)
  | 'pan_drift_left'
  | 'pan_drift_right'
  | 'pan_drift_up'
  | 'pan_drift_down'
  | 'diagonal_ne'
  | 'diagonal_nw'
  | 'parallax_push_left'
  | 'parallax_push_right'
  | 'diagonal_se'
  | 'diagonal_sw'
  | 'gentle_arc_right'
  | 'gentle_arc_left'
  // 3. Zooms & Respirations Optiques (12)
  | 'ken_burns_in'
  | 'ken_burns_out'
  | 'optical_focus_in'
  | 'optical_focus_out'
  | 'rotate_drift_cw'
  | 'rotate_drift_ccw'
  | 'breathing_zoom_swap'
  | 'horizon_tilt_rise'
  | 'zoom_pan_diagonal'
  | 'cinematic_pull_back'
  | 'sway_zoom_in'
  | 'ripple_breath_focus'
  // 4. Voiles & Balayages Satinés (12)
  | 'wipe_left_to_right'
  | 'wipe_right_to_left'
  | 'wipe_top_to_bottom'
  | 'wipe_bottom_to_top'
  | 'wipe_diagonal_se'
  | 'wipe_diagonal_sw'
  | 'curtain_open_horizontal'
  | 'curtain_open_vertical'
  | 'wipe_diagonal_ne'
  | 'wipe_diagonal_nw'
  | 'split_gate_in'
  | 'double_veil_cross'
  // 5. Géométrie & Halos Islamiques (12)
  | 'iris_circle_expand'
  | 'iris_circle_contract'
  | 'radial_crescent_sweep'
  | 'diamond_mihrab_open'
  | 'octagon_rosette_bloom'
  | 'arch_mihrab_rise'
  | 'cinema_letterbox_reveal'
  | 'twin_silk_venetian'
  | 'star_eight_bloom'
  | 'crescent_moon_arc'
  | 'lantern_glow_circle'
  | 'dome_cupola_reveal';

export type QuranTransitionSelectionMode =
  | 'auto_cycle'
  | 'auto_random'
  | QuranImageTransitionId;

export type QuranSlideshowTimingMode = 'even' | 'per_verse' | 'interval';

export interface QuranTransitionPreset {
  id: QuranImageTransitionId;
  label: string;
  category: QuranTransitionCategory;
  description: string;
}

export const QURAN_TRANSITION_CATEGORIES: Array<{
  id: 'all' | QuranTransitionCategory;
  label: string;
}> = [
  { id: 'all', label: 'Toutes' },
  { id: 'fades', label: 'Fondus' },
  { id: 'drifts', label: 'Dérives' },
  { id: 'zooms', label: 'Zooms' },
  { id: 'wipes', label: 'Voiles' },
  { id: 'geometry', label: 'Halos' },
];

export const QURAN_IMAGE_TRANSITIONS: QuranTransitionPreset[] = [
  // 1. Fondus & Lumières (12)
  {
    id: 'silk_crossfade',
    label: 'Fondu soyeux',
    category: 'fades',
    description: 'Enchaînement transparent tout en douceur',
  },
  {
    id: 'velvet_dissolve',
    label: 'Fondu velours',
    category: 'fades',
    description: 'Superposition lente et apaisante',
  },
  {
    id: 'golden_dawn_veil',
    label: "Voile d'aube dorée",
    category: 'fades',
    description: 'Chaleur dorée diffuse au passage',
  },
  {
    id: 'mist_fade_light',
    label: 'Brume nacrée',
    category: 'fades',
    description: 'Passage aérien par un voile de lumière douce',
  },
  {
    id: 'twilight_embrace',
    label: 'Étreinte crépuscule',
    category: 'fades',
    description: 'Assombrissement serein puis émergence calme',
  },
  {
    id: 'luminous_bloom',
    label: 'Éclosion lumineuse',
    category: 'fades',
    description: "L'image suivante rayonne progressivement",
  },
  {
    id: 'misty_blur_crossfade',
    label: 'Souffle brumeux',
    category: 'fades',
    description: 'Flou artistique léger entre deux images',
  },
  {
    id: 'breath_exposure',
    label: 'Respiration de lumière',
    category: 'fades',
    description: 'Douce variation de luminosité méditative',
  },
  {
    id: 'warm_amber_dissolve',
    label: 'Ambre chaleureux',
    category: 'fades',
    description: 'Lueur ambrée enveloppante au cœur du fondu',
  },
  {
    id: 'moonlight_silver_fade',
    label: 'Clair de lune argenté',
    category: 'fades',
    description: 'Voile lunaire argenté très doux et nocturne',
  },
  {
    id: 'pearl_silk_fade',
    label: 'Soie nacrée',
    category: 'fades',
    description: 'Transition satinée fluide sans coupure',
  },
  {
    id: 'ethereal_halo_fade',
    label: 'Voile céleste',
    category: 'fades',
    description: 'Halo central lumineux au fil du passage',
  },

  // 2. Dérives & Glissements Doux (12)
  {
    id: 'pan_drift_left',
    label: 'Dérive vers la gauche',
    category: 'drifts',
    description: 'Glissement lent et fluide vers la gauche',
  },
  {
    id: 'pan_drift_right',
    label: 'Dérive vers la droite',
    category: 'drifts',
    description: 'Glissement lent et fluide vers la droite',
  },
  {
    id: 'pan_drift_up',
    label: 'Élévation céleste',
    category: 'drifts',
    description: 'Montée paisible en fondu continu',
  },
  {
    id: 'pan_drift_down',
    label: 'Descente paisible',
    category: 'drifts',
    description: 'Descente apaisante vers le bas',
  },
  {
    id: 'diagonal_ne',
    label: 'Diagonale Nord-Est',
    category: 'drifts',
    description: 'Mouvement oblique léger vers le haut droite',
  },
  {
    id: 'diagonal_nw',
    label: 'Diagonale Nord-Ouest',
    category: 'drifts',
    description: 'Mouvement oblique léger vers le haut gauche',
  },
  {
    id: 'parallax_push_left',
    label: 'Parallaxe gauche',
    category: 'drifts',
    description: 'Double vitesse de glissement en profondeur',
  },
  {
    id: 'parallax_push_right',
    label: 'Parallaxe droite',
    category: 'drifts',
    description: 'Profondeur cinématique vers la droite',
  },
  {
    id: 'diagonal_se',
    label: 'Diagonale Sud-Est',
    category: 'drifts',
    description: 'Glissement apaisant vers le bas droite',
  },
  {
    id: 'diagonal_sw',
    label: 'Diagonale Sud-Ouest',
    category: 'drifts',
    description: 'Glissement apaisant vers le bas gauche',
  },
  {
    id: 'gentle_arc_right',
    label: 'Courbe gracieuse droite',
    category: 'drifts',
    description: 'Trajectoire arquée soyeuse vers la droite',
  },
  {
    id: 'gentle_arc_left',
    label: 'Courbe gracieuse gauche',
    category: 'drifts',
    description: 'Trajectoire arquée soyeuse vers la gauche',
  },

  // 3. Zooms & Respirations Optiques (12)
  {
    id: 'ken_burns_in',
    label: 'Immersion Ken Burns',
    category: 'zooms',
    description: 'Zoom progressif en fondu soyeux',
  },
  {
    id: 'ken_burns_out',
    label: 'Ouverture Ken Burns',
    category: 'zooms',
    description: 'Dézoom ample et serein en fondu',
  },
  {
    id: 'optical_focus_in',
    label: 'Mise au point douce',
    category: 'zooms',
    description: 'Netteté progressive avec souffle optique',
  },
  {
    id: 'optical_focus_out',
    label: 'Éloignement serein',
    category: 'zooms',
    description: "L'image s'efface en profondeur douce",
  },
  {
    id: 'rotate_drift_cw',
    label: 'Inclinaison horaire',
    category: 'zooms',
    description: 'Légère rotation flottante apaisante',
  },
  {
    id: 'rotate_drift_ccw',
    label: 'Inclinaison antihoraire',
    category: 'zooms',
    description: 'Dérive angulaire apaisante inversée',
  },
  {
    id: 'breathing_zoom_swap',
    label: 'Double respiration',
    category: 'zooms',
    description: 'Pulsation douce synchronisée des deux vues',
  },
  {
    id: 'horizon_tilt_rise',
    label: 'Ascension panoramique',
    category: 'zooms',
    description: 'Zoom lent couplé à une élévation fluide',
  },
  {
    id: 'zoom_pan_diagonal',
    label: 'Zoom oblique fluide',
    category: 'zooms',
    description: 'Rapprochement doux en glissement diagonal',
  },
  {
    id: 'cinematic_pull_back',
    label: 'Recul cinématique',
    category: 'zooms',
    description: 'Ouverture aérienne tout en finesse',
  },
  {
    id: 'sway_zoom_in',
    label: 'Balancement immersif',
    category: 'zooms',
    description: 'Oscillation légère et transition veloutée',
  },
  {
    id: 'ripple_breath_focus',
    label: "Souffle d'onde",
    category: 'zooms',
    description: 'Onde optique légère entre deux tableaux',
  },

  // 4. Voiles & Balayages Satinés (12)
  {
    id: 'wipe_left_to_right',
    label: 'Voile gauche vers droite',
    category: 'wipes',
    description: 'Révélation progressive à bord très doux',
  },
  {
    id: 'wipe_right_to_left',
    label: 'Voile droite vers gauche',
    category: 'wipes',
    description: 'Balayage satiné de droite à gauche',
  },
  {
    id: 'wipe_top_to_bottom',
    label: "Rideau d'eau",
    category: 'wipes',
    description: 'Voile fluide descendant du haut vers le bas',
  },
  {
    id: 'wipe_bottom_to_top',
    label: "Rideau d'aube",
    category: 'wipes',
    description: 'Révélation douce du bas vers le haut',
  },
  {
    id: 'wipe_diagonal_se',
    label: 'Balayage oblique descendant',
    category: 'wipes',
    description: 'Onde oblique à dégradé vaporeux',
  },
  {
    id: 'wipe_diagonal_sw',
    label: 'Balayage oblique inversé',
    category: 'wipes',
    description: 'Onde oblique vers le bas gauche',
  },
  {
    id: 'curtain_open_horizontal',
    label: 'Ouverture centrale',
    category: 'wipes',
    description: 'Le centre se dévoile symétriquement',
  },
  {
    id: 'curtain_open_vertical',
    label: "Ouverture d'horizon",
    category: 'wipes',
    description: "L'image s'ouvre depuis la ligne médiane",
  },
  {
    id: 'wipe_diagonal_ne',
    label: 'Balayage montant droit',
    category: 'wipes',
    description: 'Lumière oblique montante vers le haut droite',
  },
  {
    id: 'wipe_diagonal_nw',
    label: 'Balayage montant gauche',
    category: 'wipes',
    description: 'Lumière oblique montante vers le haut gauche',
  },
  {
    id: 'split_gate_in',
    label: 'Fermeture satinée',
    category: 'wipes',
    description: 'Deux voiles doux rejoignent le centre',
  },
  {
    id: 'double_veil_cross',
    label: 'Double voile croisé',
    category: 'wipes',
    description: 'Bandes soyeuses croisées tout en finesse',
  },

  // 5. Géométrie & Halos Islamiques (12)
  {
    id: 'iris_circle_expand',
    label: 'Iris lunaire croissant',
    category: 'geometry',
    description: 'Cercle lumineux doux qui s’épanouit au centre',
  },
  {
    id: 'iris_circle_contract',
    label: 'Iris enveloppant',
    category: 'geometry',
    description: 'La nouvelle vue converge vers le centre',
  },
  {
    id: 'radial_crescent_sweep',
    label: 'Rayonnement rotatif',
    category: 'geometry',
    description: 'Balayage circulaire continu très doux',
  },
  {
    id: 'diamond_mihrab_open',
    label: 'Losange sacré',
    category: 'geometry',
    description: 'Ouverture géométrique en losange adouci',
  },
  {
    id: 'octagon_rosette_bloom',
    label: 'Rosace octogonale',
    category: 'geometry',
    description: 'Épanouissement en étoile géométrique',
  },
  {
    id: 'arch_mihrab_rise',
    label: 'Arche de Mihrab',
    category: 'geometry',
    description: "Montée douce en voûte d'architecture sacrée",
  },
  {
    id: 'cinema_letterbox_reveal',
    label: 'Ouverture cinéma',
    category: 'geometry',
    description: 'Bande horizontale fluide pleine largeur',
  },
  {
    id: 'twin_silk_venetian',
    label: 'Ondes de soie',
    category: 'geometry',
    description: 'Voiles parallèles décalés tout en légèreté',
  },
  {
    id: 'star_eight_bloom',
    label: 'Étoile de Médine',
    category: 'geometry',
    description: 'Épanouissement en étoile islamique rayonnante',
  },
  {
    id: 'crescent_moon_arc',
    label: 'Croissant lumineux',
    category: 'geometry',
    description: 'Voile arrondi en courbe lunaire harmonieuse',
  },
  {
    id: 'lantern_glow_circle',
    label: 'Halo de lanterne',
    category: 'geometry',
    description: 'Cercle doré rayonnant depuis le cœur de la scène',
  },
  {
    id: 'dome_cupola_reveal',
    label: 'Coupole sacrée',
    category: 'geometry',
    description: 'Silhouette de coupole qui s’élève paisiblement',
  },
];

export const QURAN_IMAGE_TRANSITION_IDS: QuranImageTransitionId[] =
  QURAN_IMAGE_TRANSITIONS.map((t) => t.id);

export type QuranBackgroundAnimationId =
  | 'zoom_breath'
  | 'ken_burns_slow_in'
  | 'ken_burns_slow_out'
  | 'horizon_drift'
  | 'celestial_rise'
  | 'floating_cloud'
  | 'pendulum_sway'
  | 'diagonal_voyage'
  | 'lantern_pulse'
  | 'orbit_cinema'
  | 'mirage_shimmer';

export interface QuranBackgroundAnimationPreset {
  id: QuranBackgroundAnimationId;
  label: string;
  description: string;
}

export const QURAN_BACKGROUND_ANIMATIONS: QuranBackgroundAnimationPreset[] = [
  {
    id: 'zoom_breath',
    label: 'Zoom respirant',
    description: 'Va-et-vient lent et apaisant en profondeur',
  },
  {
    id: 'ken_burns_slow_in',
    label: 'Immersion continue',
    description: 'Approche progressive douce vers le cœur de la scène',
  },
  {
    id: 'ken_burns_slow_out',
    label: 'Ouverture panoramique',
    description: 'Recul majestueux révélant toute l’amplitude du décor',
  },
  {
    id: 'horizon_drift',
    label: "Glissement d'horizon",
    description: 'Dérive latérale fluide comme sur un rail de soie',
  },
  {
    id: 'celestial_rise',
    label: 'Élévation céleste',
    description: 'Mouvement vertical ascendant doux et contemplatif',
  },
  {
    id: 'floating_cloud',
    label: 'Flottement aérien',
    description: 'Lévitation continue en courbe infinie très légère',
  },
  {
    id: 'pendulum_sway',
    label: 'Balancement serein',
    description: 'Légère oscillation angulaire berçante et stable',
  },
  {
    id: 'diagonal_voyage',
    label: 'Traversée oblique',
    description: 'Glissement diagonal lent avec respiration optique',
  },
  {
    id: 'lantern_pulse',
    label: 'Souffle lumineux',
    description: 'Respiration douce avec légère lueur chaleureuse',
  },
  {
    id: 'orbit_cinema',
    label: 'Orbite cinématique',
    description: 'Trajectoire circulaire imperceptible de grande finesse',
  },
  {
    id: 'mirage_shimmer',
    label: 'Onde contemplative',
    description: 'Inclinaison fluide et zoom velouté synchronisés',
  },
];

export const QURAN_BACKGROUND_ANIMATION_IDS: QuranBackgroundAnimationId[] =
  QURAN_BACKGROUND_ANIMATIONS.map((a) => a.id);

export function normalizeQuranBackgroundAnimationId(
  value: unknown
): QuranBackgroundAnimationId {
  if (
    typeof value === 'string' &&
    QURAN_BACKGROUND_ANIMATIONS.some((a) => a.id === value)
  ) {
    return value as QuranBackgroundAnimationId;
  }
  return 'zoom_breath';
}

export interface BackgroundMotionTransform {
  scale: number;
  offsetXNorm: number;
  offsetYNorm: number;
  rotationRad: number;
  brightnessFactor: number;
}

/**
 * Computes a smooth, C1-continuous, overscan-safe animation transform.
 * Keyed strictly by `slotIndex` + `timeSec` so incoming slide `k+1` during
 * a transition matches resting slide `k+1` on the next frame with zero snap.
 */
export function computeBackgroundAnimationTransform(params: {
  timeSec: number;
  enabled?: boolean;
  style?: QuranBackgroundAnimationId;
  slotIndex?: number;
  blurBleed?: number;
}): BackgroundMotionTransform {
  const bleed = typeof params.blurBleed === 'number' && params.blurBleed > 1 ? params.blurBleed : 1;
  if (!params.enabled) {
    return {
      scale: bleed,
      offsetXNorm: 0,
      offsetYNorm: 0,
      rotationRad: 0,
      brightnessFactor: 1,
    };
  }

  const slot = Math.max(0, Math.floor(params.slotIndex ?? 0));
  const rawTime = Number.isFinite(params.timeSec) ? Math.max(0, params.timeSec) : 0;
  // Smooth slot phase offset so consecutive slides move slightly differently yet remain 100% continuous across cuts
  const t = rawTime + slot * 4.7;
  const style = normalizeQuranBackgroundAnimationId(params.style);

  let extraZoom = 0;
  let offsetXNorm = 0;
  let offsetYNorm = 0;
  let rotationRad = 0;
  let brightnessFactor = 1;

  if (rawTime > 0 || slot > 0) {
    switch (style) {
      case 'zoom_breath': {
        const phase = (2 * Math.PI * t) / 14;
        extraZoom = 0.13 * 0.5 * (1 - Math.cos(phase));
        break;
      }
      case 'ken_burns_slow_in': {
        const phase = (2 * Math.PI * t) / 22;
        extraZoom = 0.16 * 0.5 * (1 - Math.cos(phase));
        offsetXNorm = 0.012 * Math.sin((2 * Math.PI * t) / 22);
        offsetYNorm = -0.008 * (1 - Math.cos(phase)) * 0.5;
        break;
      }
      case 'ken_burns_slow_out': {
        const phase = (2 * Math.PI * t) / 22;
        extraZoom = 0.16 * 0.5 * (1 + Math.cos(phase));
        offsetXNorm = -0.012 * Math.sin((2 * Math.PI * t) / 22);
        break;
      }
      case 'horizon_drift': {
        const phase = (2 * Math.PI * t) / 18;
        offsetXNorm = 0.036 * Math.sin(phase);
        extraZoom = 0.09;
        break;
      }
      case 'celestial_rise': {
        const phase = (2 * Math.PI * t) / 18;
        offsetYNorm = -0.032 * Math.sin(phase);
        extraZoom = 0.08 + 0.025 * 0.5 * (1 - Math.cos(phase));
        break;
      }
      case 'floating_cloud': {
        const p1 = (2 * Math.PI * t) / 16;
        const p2 = (2 * Math.PI * t) / 11;
        offsetXNorm = 0.024 * Math.sin(p1);
        offsetYNorm = 0.02 * Math.sin(p2);
        extraZoom = 0.095 + 0.025 * 0.5 * (1 - Math.cos(p1));
        break;
      }
      case 'pendulum_sway': {
        const phase = (2 * Math.PI * t) / 16;
        rotationRad = 0.018 * Math.sin(phase);
        offsetXNorm = 0.014 * Math.sin(phase);
        extraZoom = 0.095;
        break;
      }
      case 'diagonal_voyage': {
        const phase = (2 * Math.PI * t) / 18;
        offsetXNorm = 0.026 * Math.sin(phase);
        offsetYNorm = -0.022 * Math.sin(phase);
        extraZoom = 0.1 + 0.03 * 0.5 * (1 - Math.cos(phase));
        break;
      }
      case 'lantern_pulse': {
        const phase = (2 * Math.PI * t) / 12;
        const wave = 0.5 * (1 - Math.cos(phase));
        extraZoom = 0.095 * wave;
        brightnessFactor = 1 + 0.08 * wave;
        break;
      }
      case 'orbit_cinema': {
        const phase = (2 * Math.PI * t) / 16;
        offsetXNorm = 0.024 * Math.cos(phase);
        offsetYNorm = 0.024 * Math.sin(phase);
        extraZoom = 0.095;
        break;
      }
      case 'mirage_shimmer': {
        const p1 = (2 * Math.PI * t) / 15;
        const p2 = (2 * Math.PI * t) / 10;
        rotationRad = 0.014 * Math.sin(p1);
        offsetYNorm = 0.016 * Math.sin(p2);
        extraZoom = 0.09 + 0.035 * 0.5 * (1 - Math.cos(p1));
        break;
      }
    }
  }

  // Guarantee sufficient overscan so pan or small tilt NEVER reveals a black border on any aspect ratio
  const minOverscanForOffset =
    1 + 2.2 * Math.max(Math.abs(offsetXNorm), Math.abs(offsetYNorm)) + 2.3 * Math.abs(rotationRad);
  const scale = Math.max(minOverscanForOffset, 1 + Math.max(0, extraZoom)) * bleed;

  return {
    scale: Number(scale.toFixed(6)),
    offsetXNorm: Number(offsetXNorm.toFixed(6)),
    offsetYNorm: Number(offsetYNorm.toFixed(6)),
    rotationRad: Number(rotationRad.toFixed(6)),
    brightnessFactor: Number(brightnessFactor.toFixed(4)),
  };
}

export function isValidQuranTransitionId(
  value: unknown
): value is QuranImageTransitionId {
  return (
    typeof value === 'string' &&
    QURAN_IMAGE_TRANSITIONS.some((t) => t.id === value)
  );
}

export function normalizeQuranTransitionSelection(
  value: unknown
): QuranTransitionSelectionMode {
  if (value === 'auto_cycle' || value === 'auto_random') return value;
  if (isValidQuranTransitionId(value)) return value;
  return 'auto_cycle';
}

export function getQuranTransitionLabel(
  mode: QuranTransitionSelectionMode
): string {
  if (mode === 'auto_cycle') return 'Cycle fluide';
  if (mode === 'auto_random') return 'Aléatoire apaisant';
  const found = QURAN_IMAGE_TRANSITIONS.find((t) => t.id === mode);
  return found ? found.label : 'Fondu soyeux';
}

export function clampSlideshowTransitionDurationSec(val?: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return 1.4;
  return Math.max(0.4, Math.min(4.0, Number(val.toFixed(2))));
}

export function clampSlideshowIntervalSec(val?: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return 6;
  return Math.max(2, Math.min(30, Number(val.toFixed(1))));
}

export function resolveTransitionForCutIndex(
  cutIndex: number,
  mode: QuranTransitionSelectionMode
): QuranImageTransitionId {
  const safeIdx = Math.max(0, Math.floor(cutIndex));
  if (isValidQuranTransitionId(mode)) {
    return mode;
  }
  if (mode === 'auto_random') {
    // Deterministic Knuth/LCG hash so live scrub and exported MP4 frames match 100%
    const hashed = ((safeIdx + 1) * 2654435761) >>> 0;
    return QURAN_IMAGE_TRANSITION_IDS[
      hashed % QURAN_IMAGE_TRANSITION_IDS.length
    ];
  }
  return QURAN_IMAGE_TRANSITION_IDS[
    safeIdx % QURAN_IMAGE_TRANSITION_IDS.length
  ];
}

export interface ActiveSlideshowFrameState {
  currentIndex: number;
  nextIndex: number | null;
  currentSlotIndex: number;
  nextSlotIndex: number;
  transitionProgress: number; // 0 = pure current, 0..1 = transitioning to next
  transitionId: QuranImageTransitionId;
  slideElapsedSec: number;
  slideDurationSec: number;
}

export function resolveSlideshowFrameState(params: {
  imageCount: number;
  currentSec: number;
  timeline?: ContinuousTimeline;
  timingMode: QuranSlideshowTimingMode;
  intervalSec?: number;
  transitionDurationSec?: number;
  transitionMode?: QuranTransitionSelectionMode;
}): ActiveSlideshowFrameState {
  const count = Math.max(0, Math.floor(params.imageCount));
  const fallback: ActiveSlideshowFrameState = {
    currentIndex: 0,
    nextIndex: null,
    currentSlotIndex: 0,
    nextSlotIndex: 0,
    transitionProgress: 0,
    transitionId: resolveTransitionForCutIndex(
      0,
      params.transitionMode || 'auto_cycle'
    ),
    slideElapsedSec: Math.max(0, params.currentSec),
    slideDurationSec: Math.max(1, params.timeline?.totalDurationSec || 10),
  };

  if (count <= 0) return fallback;
  if (count === 1) {
    return {
      ...fallback,
      currentIndex: 0,
      nextIndex: null,
      currentSlotIndex: 0,
      nextSlotIndex: 0,
      transitionProgress: 0,
    };
  }

  const totalDur = Math.max(0.5, params.timeline?.totalDurationSec || 10);
  const t = Math.max(0, Math.min(totalDur, Number.isFinite(params.currentSec) ? params.currentSec : 0));
  const reqTransDur = clampSlideshowTransitionDurationSec(
    params.transitionDurationSec
  );
  const transMode = params.transitionMode || 'auto_cycle';

  if (params.timingMode === 'per_verse' && params.timeline && params.timeline.segments.length > 0) {
    const { activeIndex } = findActiveTimelineEntry(params.timeline, t);
    const entry = params.timeline.segments[activeIndex] ?? params.timeline.segments[0];
    const segCount = params.timeline.segments.length;
    const mapSegToImage = (segIdx: number) => {
      if (count <= segCount) {
        return segIdx % count;
      }
      // If user loaded more images than verses, spread cleanly across verses too
      return Math.min(count - 1, Math.floor((segIdx / Math.max(1, segCount)) * count));
    };

    let currentSlotIndex = 0;
    for (let i = 1; i <= activeIndex; i++) {
      if (mapSegToImage(i) !== mapSegToImage(i - 1)) {
        currentSlotIndex++;
      }
    }
    const currentImageIdx = mapSegToImage(activeIndex);
    const segDur = Math.max(0.25, entry.durationSec);
    const slideElapsed = Math.max(0, t - entry.startSec);

    if (activeIndex < segCount - 1) {
      const nextImageIdx = mapSegToImage(activeIndex + 1);
      const effTransDur = Math.min(reqTransDur, segDur * 0.45);
      const timeRemaining = Math.max(0, entry.endSec - t);
      if (nextImageIdx !== currentImageIdx && effTransDur > 0.02 && timeRemaining < effTransDur) {
        const progress = Math.max(0, Math.min(1, 1 - timeRemaining / effTransDur));
        return {
          currentIndex: currentImageIdx,
          nextIndex: nextImageIdx,
          currentSlotIndex,
          nextSlotIndex: currentSlotIndex + 1,
          transitionProgress: progress,
          transitionId: resolveTransitionForCutIndex(currentSlotIndex, transMode),
          slideElapsedSec: slideElapsed,
          slideDurationSec: segDur,
        };
      }
    }

    return {
      currentIndex: currentImageIdx,
      nextIndex: null,
      currentSlotIndex,
      nextSlotIndex: currentSlotIndex,
      transitionProgress: 0,
      transitionId: resolveTransitionForCutIndex(currentSlotIndex, transMode),
      slideElapsedSec: slideElapsed,
      slideDurationSec: segDur,
    };
  }

  if (params.timingMode === 'interval') {
    const intervalSec = clampSlideshowIntervalSec(params.intervalSec);
    const slotFloat = t / intervalSec;
    const slotIdx = Math.max(0, Math.floor(slotFloat + 1e-9));
    const currentImageIdx = slotIdx % count;
    const slotStart = slotIdx * intervalSec;
    const slotEnd = (slotIdx + 1) * intervalSec;
    const slideElapsed = Math.max(0, t - slotStart);
    const effTransDur = Math.min(reqTransDur, intervalSec * 0.45);

    // Only transition into next slot if next slot starts before video end
    if (slotEnd < totalDur - 0.01 && effTransDur > 0.02) {
      const timeRemaining = Math.max(0, slotEnd - t);
      if (timeRemaining < effTransDur) {
        const progress = Math.max(0, Math.min(1, 1 - timeRemaining / effTransDur));
        return {
          currentIndex: currentImageIdx,
          nextIndex: (slotIdx + 1) % count,
          currentSlotIndex: slotIdx,
          nextSlotIndex: slotIdx + 1,
          transitionProgress: progress,
          transitionId: resolveTransitionForCutIndex(slotIdx, transMode),
          slideElapsedSec: slideElapsed,
          slideDurationSec: intervalSec,
        };
      }
    }

    return {
      currentIndex: currentImageIdx,
      nextIndex: null,
      currentSlotIndex: slotIdx,
      nextSlotIndex: slotIdx,
      transitionProgress: 0,
      transitionId: resolveTransitionForCutIndex(slotIdx, transMode),
      slideElapsedSec: slideElapsed,
      slideDurationSec: intervalSec,
    };
  }

  // Default: 'even' — evenly distribute all `count` images across `totalDur`
  const slideDur = Math.max(0.25, totalDur / count);
  const rawIdx = Math.min(count - 1, Math.max(0, Math.floor((t / totalDur) * count)));
  const slideStart = rawIdx * slideDur;
  const slideEnd = (rawIdx + 1) * slideDur;
  const slideElapsed = Math.max(0, t - slideStart);
  const effTransDur = Math.min(reqTransDur, slideDur * 0.45);

  if (rawIdx < count - 1 && effTransDur > 0.02) {
    const timeRemaining = Math.max(0, slideEnd - t);
    if (timeRemaining < effTransDur) {
      const progress = Math.max(0, Math.min(1, 1 - timeRemaining / effTransDur));
      return {
        currentIndex: rawIdx,
        nextIndex: rawIdx + 1,
        currentSlotIndex: rawIdx,
        nextSlotIndex: rawIdx + 1,
        transitionProgress: progress,
        transitionId: resolveTransitionForCutIndex(rawIdx, transMode),
        slideElapsedSec: slideElapsed,
        slideDurationSec: slideDur,
      };
    }
  }

  return {
    currentIndex: rawIdx,
    nextIndex: null,
    currentSlotIndex: rawIdx,
    nextSlotIndex: rawIdx,
    transitionProgress: 0,
    transitionId: resolveTransitionForCutIndex(rawIdx, transMode),
    slideElapsedSec: slideElapsed,
    slideDurationSec: slideDur,
  };
}

// ============================================================================
// EASING CURVES & CACHED SCRATCH CANVAS FOR FEATHERED MASK TRANSITIONS
// ============================================================================

function easeInOutSine(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return -(Math.cos(Math.PI * c) - 1) / 2;
}

function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeInOutQuint(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 16 * Math.pow(c, 5) : 1 - Math.pow(-2 * c + 2, 5) / 2;
}

let sharedScratchCanvas: HTMLCanvasElement | null = null;

function getScratchCanvasContext(
  width: number,
  height: number
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  if (typeof document === 'undefined' || width <= 0 || height <= 0) {
    return null;
  }
  try {
    if (!sharedScratchCanvas) {
      sharedScratchCanvas = document.createElement('canvas');
    }
    if (
      sharedScratchCanvas.width !== width ||
      sharedScratchCanvas.height !== height
    ) {
      sharedScratchCanvas.width = width;
      sharedScratchCanvas.height = height;
    }
    const ctx = sharedScratchCanvas.getContext('2d');
    if (!ctx) return null;
    ctx.setTransform?.(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    if ('filter' in ctx) ctx.filter = 'none';
    ctx.clearRect(0, 0, width, height);
    return { canvas: sharedScratchCanvas, ctx };
  } catch {
    return null;
  }
}

export interface DrawTransformedImageParams {
  img: CanvasImageSource;
  imgWidth: number;
  imgHeight: number;
  width: number;
  height: number;
  scale?: number;
  offsetX?: number;
  offsetY?: number;
  rotationRad?: number;
  alpha?: number;
  cssFilter?: string;
}

function drawCoverTransformed(
  ctx: CanvasRenderingContext2D,
  p: DrawTransformedImageParams
) {
  const baseRect = computeCoverDrawRect(
    Math.max(1, p.imgWidth),
    Math.max(1, p.imgHeight),
    p.width,
    p.height
  );
  const scale = p.scale ?? 1;
  const dw = baseRect.w * scale;
  const dh = baseRect.h * scale;
  const dx = baseRect.x - (dw - baseRect.w) / 2 + (p.offsetX ?? 0);
  const dy = baseRect.y - (dh - baseRect.h) / 2 + (p.offsetY ?? 0);

  ctx.save();
  if (typeof p.alpha === 'number') {
    ctx.globalAlpha *= Math.max(0, Math.min(1, p.alpha));
  }
  if (p.cssFilter && 'filter' in ctx) {
    ctx.filter = p.cssFilter;
  }
  if (p.rotationRad && Math.abs(p.rotationRad) > 1e-5 && typeof ctx.translate === 'function' && typeof ctx.rotate === 'function') {
    const cx = p.width / 2;
    const cy = p.height / 2;
    ctx.translate(cx, cy);
    ctx.rotate(p.rotationRad);
    ctx.translate(-cx, -cy);
  }
  ctx.drawImage(p.img, dx, dy, dw, dh);
  ctx.restore();
}

function combineCssFilters(baseFilter: string, extraFilter?: string): string {
  const baseClean = baseFilter && baseFilter !== 'none' ? baseFilter : '';
  const extraClean = extraFilter && extraFilter !== 'none' ? extraFilter : '';
  if (baseClean && extraClean) return `${baseClean} ${extraClean}`;
  return baseClean || extraClean || 'none';
}

function drawPolygonPath(
  ctx: CanvasRenderingContext2D,
  points: Array<[number, number]>
) {
  if (points.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i][0], points[i][1]);
  }
  ctx.closePath();
}

export interface TransitionRenderInput {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  fromSource: CanvasImageSource;
  fromNaturalWidth: number;
  fromNaturalHeight: number;
  toSource: CanvasImageSource;
  toNaturalWidth: number;
  toNaturalHeight: number;
  fromScale: number;
  toScale: number;
  fromMotion?: BackgroundMotionTransform;
  toMotion?: BackgroundMotionTransform;
  baseFilter: string;
  progress: number; // 0..1
  transitionId: QuranImageTransitionId;
}

/**
 * Renders one of 60 smooth, meditative Canvas2D transitions between two cover-fitted images.
 * Every transition enforces zero-snap boundary continuity:
 * - Outgoing slide starts at exact base motion at progress=0
 * - Incoming slide arrives at exact base motion at progress=1
 */
export function renderQuranImageTransition(input: TransitionRenderInput): void {
  const {
    ctx,
    width,
    height,
    fromSource,
    fromNaturalWidth,
    fromNaturalHeight,
    toSource,
    toNaturalWidth,
    toNaturalHeight,
    fromScale,
    toScale,
    fromMotion,
    toMotion,
    baseFilter,
    progress,
    transitionId,
  } = input;

  const p = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  const eSine = easeInOutSine(p);
  const eCubic = easeInOutCubic(p);
  const eQuint = easeInOutQuint(p);
  const midBell = Math.sin(Math.PI * p); // 0 -> 1 -> 0 smooth bell curve

  const fromBaseScale = fromMotion ? fromMotion.scale : fromScale;
  const fromBaseX = fromMotion ? fromMotion.offsetXNorm * width : 0;
  const fromBaseY = fromMotion ? fromMotion.offsetYNorm * height : 0;
  const fromBaseRot = fromMotion ? fromMotion.rotationRad : 0;
  const fromBaseFilter =
    fromMotion && Math.abs(fromMotion.brightnessFactor - 1) > 0.01
      ? combineCssFilters(baseFilter, `brightness(${fromMotion.brightnessFactor.toFixed(3)})`)
      : baseFilter;

  const toBaseScale = toMotion ? toMotion.scale : toScale;
  const toBaseX = toMotion ? toMotion.offsetXNorm * width : 0;
  const toBaseY = toMotion ? toMotion.offsetYNorm * height : 0;
  const toBaseRot = toMotion ? toMotion.rotationRad : 0;
  const toBaseFilter =
    toMotion && Math.abs(toMotion.brightnessFactor - 1) > 0.01
      ? combineCssFilters(baseFilter, `brightness(${toMotion.brightnessFactor.toFixed(3)})`)
      : baseFilter;

  type ExtraDelta = Partial<DrawTransformedImageParams> & { scaleMul?: number };

  const buildParams = (
    source: CanvasImageSource,
    nw: number,
    nh: number,
    bScale: number,
    bX: number,
    bY: number,
    bRot: number,
    bFilter: string,
    extra?: ExtraDelta
  ): DrawTransformedImageParams => {
    const scaleMul = extra?.scaleMul ?? 1;
    const computedScale =
      typeof extra?.scale === 'number' ? extra.scale : bScale * scaleMul;
    return {
      img: source,
      imgWidth: nw,
      imgHeight: nh,
      width,
      height,
      scale: computedScale,
      offsetX: bX + (extra?.offsetX ?? 0),
      offsetY: bY + (extra?.offsetY ?? 0),
      rotationRad: bRot + (extra?.rotationRad ?? 0),
      alpha: extra?.alpha,
      cssFilter: extra?.cssFilter ?? bFilter,
    };
  };

  const drawFrom = (extra?: ExtraDelta) =>
    drawCoverTransformed(
      ctx,
      buildParams(
        fromSource,
        fromNaturalWidth,
        fromNaturalHeight,
        fromBaseScale,
        fromBaseX,
        fromBaseY,
        fromBaseRot,
        fromBaseFilter,
        extra
      )
    );

  const drawTo = (extra?: ExtraDelta) =>
    drawCoverTransformed(
      ctx,
      buildParams(
        toSource,
        toNaturalWidth,
        toNaturalHeight,
        toBaseScale,
        toBaseX,
        toBaseY,
        toBaseRot,
        toBaseFilter,
        extra
      )
    );

  const renderSoftMaskedTo = (
    drawMask: (mCtx: CanvasRenderingContext2D) => void,
    fallbackClip: () => void,
    toExtra?: ExtraDelta
  ) => {
    const scratch = getScratchCanvasContext(width, height);
    if (scratch) {
      drawCoverTransformed(
        scratch.ctx,
        buildParams(
          toSource,
          toNaturalWidth,
          toNaturalHeight,
          toBaseScale,
          toBaseX,
          toBaseY,
          toBaseRot,
          toBaseFilter,
          toExtra
        )
      );
      scratch.ctx.save();
      scratch.ctx.globalCompositeOperation = 'destination-in';
      drawMask(scratch.ctx);
      scratch.ctx.restore();
      ctx.drawImage(scratch.canvas, 0, 0, width, height);
      return;
    }

    ctx.save();
    fallbackClip();
    ctx.clip();
    drawTo(toExtra);
    ctx.restore();
  };

  switch (transitionId) {
    // =========================================================================
    // 1. FONDUS & LUMIÈRES (12)
    // =========================================================================
    case 'silk_crossfade': {
      drawFrom({ alpha: 1 });
      drawTo({ alpha: eCubic });
      return;
    }

    case 'velvet_dissolve': {
      drawFrom({ alpha: 1 - eSine * 0.22 });
      drawTo({ alpha: eQuint });
      return;
    }

    case 'golden_dawn_veil': {
      drawFrom({ alpha: 1 - eSine * 0.35 });
      drawTo({ alpha: eCubic });
      if (midBell > 0.01) {
        ctx.save();
        ctx.fillStyle = `rgba(246, 209, 134, ${(0.24 * midBell).toFixed(3)})`;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }
      return;
    }

    case 'mist_fade_light': {
      drawFrom({ alpha: 1 });
      drawTo({ alpha: eSine });
      if (midBell > 0.01) {
        ctx.save();
        ctx.fillStyle = `rgba(252, 250, 245, ${(0.26 * midBell).toFixed(3)})`;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }
      return;
    }

    case 'twilight_embrace': {
      const fromAlpha = p < 0.55 ? 1 - easeInOutSine(p / 0.55) : 0;
      const toAlpha = p > 0.45 ? easeInOutSine((p - 0.45) / 0.55) : 0;
      ctx.save();
      ctx.fillStyle = '#05070A';
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
      if (fromAlpha > 0.005) drawFrom({ alpha: fromAlpha });
      if (toAlpha > 0.005) drawTo({ alpha: toAlpha });
      return;
    }

    case 'luminous_bloom': {
      drawFrom({
        alpha: 1,
        cssFilter: combineCssFilters(fromBaseFilter, `brightness(${(1 - 0.12 * eSine).toFixed(3)})`),
      });
      drawTo({
        alpha: eCubic,
        scaleMul: 1 + 0.04 * (1 - eSine),
        cssFilter: combineCssFilters(
          toBaseFilter,
          `brightness(${(1 + 0.24 * (1 - eSine)).toFixed(3)})`
        ),
      });
      return;
    }

    case 'misty_blur_crossfade': {
      const blurOut = (10 * midBell).toFixed(2);
      const blurIn = (10 * (1 - eSine)).toFixed(2);
      drawFrom({
        alpha: 1,
        scaleMul: 1 + 0.04 * eSine,
        cssFilter: combineCssFilters(fromBaseFilter, `blur(${blurOut}px)`),
      });
      drawTo({
        alpha: eCubic,
        scaleMul: 1 + 0.04 * (1 - eSine),
        cssFilter: combineCssFilters(toBaseFilter, `blur(${blurIn}px)`),
      });
      return;
    }

    case 'breath_exposure': {
      const brightLift = (1 + 0.28 * midBell).toFixed(3);
      const softContrast = (1 - 0.12 * midBell).toFixed(3);
      drawFrom({
        alpha: 1,
        cssFilter: combineCssFilters(
          fromBaseFilter,
          `brightness(${brightLift}) contrast(${softContrast})`
        ),
      });
      drawTo({
        alpha: eSine,
        cssFilter: combineCssFilters(
          toBaseFilter,
          `brightness(${brightLift}) contrast(${softContrast})`
        ),
      });
      return;
    }

    case 'warm_amber_dissolve': {
      drawFrom({ alpha: 1 - eSine * 0.28 });
      drawTo({ alpha: eCubic });
      if (midBell > 0.01) {
        ctx.save();
        ctx.fillStyle = `rgba(217, 148, 72, ${(0.22 * midBell).toFixed(3)})`;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }
      return;
    }

    case 'moonlight_silver_fade': {
      drawFrom({ alpha: 1 - eSine * 0.25 });
      drawTo({ alpha: eCubic });
      if (midBell > 0.01) {
        ctx.save();
        ctx.fillStyle = `rgba(215, 228, 245, ${(0.21 * midBell).toFixed(3)})`;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }
      return;
    }

    case 'pearl_silk_fade': {
      drawFrom({ alpha: 1 - 0.45 * eSine, scaleMul: 1 + 0.03 * eSine });
      drawTo({ alpha: eQuint, scaleMul: 1 + 0.03 * (1 - eSine) });
      return;
    }

    case 'ethereal_halo_fade': {
      drawFrom({ alpha: 1 });
      drawTo({ alpha: eCubic });
      if (midBell > 0.01 && typeof ctx.createRadialGradient === 'function') {
        const cx = width / 2;
        const cy = height / 2;
        const rad = Math.max(width, height) * 0.68;
        ctx.save();
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        grad.addColorStop(0, `rgba(255, 248, 228, ${(0.26 * midBell).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255, 248, 228, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }
      return;
    }

    // =========================================================================
    // 2. DÉRIVES & GLISSEMENTS DOUX (12) — Zero-snap scaleMul=1 at boundaries
    // =========================================================================
    case 'pan_drift_left': {
      const shift = Math.round(width * 0.085);
      drawFrom({
        scaleMul: 1 + 0.18 * eSine,
        offsetX: -shift * eCubic,
        alpha: 1,
      });
      drawTo({
        scaleMul: 1 + 0.18 * (1 - eCubic),
        offsetX: shift * (1 - eCubic),
        alpha: eSine,
      });
      return;
    }

    case 'pan_drift_right': {
      const shift = Math.round(width * 0.085);
      drawFrom({
        scaleMul: 1 + 0.18 * eSine,
        offsetX: shift * eCubic,
        alpha: 1,
      });
      drawTo({
        scaleMul: 1 + 0.18 * (1 - eCubic),
        offsetX: -shift * (1 - eCubic),
        alpha: eSine,
      });
      return;
    }

    case 'pan_drift_up': {
      const shift = Math.round(height * 0.075);
      drawFrom({
        scaleMul: 1 + 0.16 * eSine,
        offsetY: -shift * eCubic,
        alpha: 1,
      });
      drawTo({
        scaleMul: 1 + 0.16 * (1 - eCubic),
        offsetY: shift * (1 - eCubic),
        alpha: eSine,
      });
      return;
    }

    case 'pan_drift_down': {
      const shift = Math.round(height * 0.075);
      drawFrom({
        scaleMul: 1 + 0.16 * eSine,
        offsetY: shift * eCubic,
        alpha: 1,
      });
      drawTo({
        scaleMul: 1 + 0.16 * (1 - eCubic),
        offsetY: -shift * (1 - eCubic),
        alpha: eSine,
      });
      return;
    }

    case 'diagonal_ne': {
      const sx = Math.round(width * 0.06);
      const sy = Math.round(height * 0.05);
      drawFrom({
        scaleMul: 1 + 0.14 * eSine,
        offsetX: sx * eSine,
        offsetY: -sy * eSine,
        alpha: 1,
      });
      drawTo({
        scaleMul: 1 + 0.14 * (1 - eCubic),
        offsetX: -sx * (1 - eSine),
        offsetY: sy * (1 - eSine),
        alpha: eCubic,
      });
      return;
    }

    case 'diagonal_nw': {
      const sx = Math.round(width * 0.06);
      const sy = Math.round(height * 0.05);
      drawFrom({
        scaleMul: 1 + 0.14 * eSine,
        offsetX: -sx * eSine,
        offsetY: -sy * eSine,
        alpha: 1,
      });
      drawTo({
        scaleMul: 1 + 0.14 * (1 - eCubic),
        offsetX: sx * (1 - eSine),
        offsetY: sy * (1 - eSine),
        alpha: eCubic,
      });
      return;
    }

    case 'parallax_push_left': {
      const sxSlow = Math.round(width * 0.04);
      const sxFast = Math.round(width * 0.1);
      drawFrom({
        scaleMul: 1 + 0.09 * eSine,
        offsetX: -sxSlow * eCubic,
        alpha: 1 - eQuint * 0.35,
      });
      drawTo({
        scaleMul: 1 + 0.21 * (1 - eCubic),
        offsetX: sxFast * (1 - eCubic),
        alpha: eSine,
      });
      return;
    }

    case 'parallax_push_right': {
      const sxSlow = Math.round(width * 0.04);
      const sxFast = Math.round(width * 0.1);
      drawFrom({
        scaleMul: 1 + 0.09 * eSine,
        offsetX: sxSlow * eCubic,
        alpha: 1 - eQuint * 0.35,
      });
      drawTo({
        scaleMul: 1 + 0.21 * (1 - eCubic),
        offsetX: -sxFast * (1 - eCubic),
        alpha: eSine,
      });
      return;
    }

    case 'diagonal_se': {
      const sx = Math.round(width * 0.06);
      const sy = Math.round(height * 0.05);
      drawFrom({
        scaleMul: 1 + 0.14 * eSine,
        offsetX: sx * eSine,
        offsetY: sy * eSine,
        alpha: 1,
      });
      drawTo({
        scaleMul: 1 + 0.14 * (1 - eCubic),
        offsetX: -sx * (1 - eSine),
        offsetY: -sy * (1 - eSine),
        alpha: eCubic,
      });
      return;
    }

    case 'diagonal_sw': {
      const sx = Math.round(width * 0.06);
      const sy = Math.round(height * 0.05);
      drawFrom({
        scaleMul: 1 + 0.14 * eSine,
        offsetX: -sx * eSine,
        offsetY: sy * eSine,
        alpha: 1,
      });
      drawTo({
        scaleMul: 1 + 0.14 * (1 - eCubic),
        offsetX: sx * (1 - eSine),
        offsetY: -sy * (1 - eSine),
        alpha: eCubic,
      });
      return;
    }

    case 'gentle_arc_right': {
      const sx = Math.round(width * 0.075);
      const sy = Math.round(height * 0.032);
      drawFrom({
        scaleMul: 1 + 0.16 * eSine,
        offsetX: sx * eCubic,
        offsetY: -sy * midBell,
        alpha: 1,
      });
      drawTo({
        scaleMul: 1 + 0.16 * (1 - eCubic),
        offsetX: -sx * (1 - eCubic),
        offsetY: sy * midBell,
        alpha: eSine,
      });
      return;
    }

    case 'gentle_arc_left': {
      const sx = Math.round(width * 0.075);
      const sy = Math.round(height * 0.032);
      drawFrom({
        scaleMul: 1 + 0.16 * eSine,
        offsetX: -sx * eCubic,
        offsetY: -sy * midBell,
        alpha: 1,
      });
      drawTo({
        scaleMul: 1 + 0.16 * (1 - eCubic),
        offsetX: sx * (1 - eCubic),
        offsetY: sy * midBell,
        alpha: eSine,
      });
      return;
    }

    // =========================================================================
    // 3. ZOOMS & RESPIRATIONS OPTIQUES (12) — Strictly zero-snap!
    // =========================================================================
    case 'ken_burns_in': {
      drawFrom({ scaleMul: 1 + 0.08 * eSine, alpha: 1 });
      drawTo({ scaleMul: 1 + 0.09 * (1 - eCubic), alpha: eCubic });
      return;
    }

    case 'ken_burns_out': {
      drawFrom({ scaleMul: 1 + 0.05 * eSine, alpha: 1 - 0.15 * eSine });
      drawTo({ scaleMul: 1 + 0.07 * (1 - eCubic), alpha: eCubic });
      return;
    }

    case 'optical_focus_in': {
      drawFrom({
        scaleMul: 1 + 0.05 * eSine,
        alpha: 1,
        cssFilter: combineCssFilters(fromBaseFilter, `blur(${(8 * eSine).toFixed(2)}px)`),
      });
      drawTo({
        scaleMul: 1 + 0.07 * (1 - eCubic),
        alpha: eSine,
        cssFilter: combineCssFilters(toBaseFilter, `blur(${(8 * (1 - eCubic)).toFixed(2)}px)`),
      });
      return;
    }

    case 'optical_focus_out': {
      drawFrom({
        scaleMul: 1 + 0.1 * eCubic,
        alpha: 1 - 0.25 * eSine,
      });
      drawTo({
        scaleMul: 1 + 0.04 * midBell,
        alpha: eCubic,
      });
      return;
    }

    case 'rotate_drift_cw': {
      const angle = 0.03; // ~1.7 deg soft float
      drawFrom({
        scaleMul: 1 + 0.08 * eSine,
        rotationRad: angle * eSine,
        alpha: 1,
      });
      drawTo({
        scaleMul: 1 + 0.08 * (1 - eCubic),
        rotationRad: -angle * (1 - eCubic),
        alpha: eCubic,
      });
      return;
    }

    case 'rotate_drift_ccw': {
      const angle = 0.03;
      drawFrom({
        scaleMul: 1 + 0.08 * eSine,
        rotationRad: -angle * eSine,
        alpha: 1,
      });
      drawTo({
        scaleMul: 1 + 0.08 * (1 - eCubic),
        rotationRad: angle * (1 - eCubic),
        alpha: eCubic,
      });
      return;
    }

    case 'breathing_zoom_swap': {
      const swell = 0.07 * midBell;
      drawFrom({ scaleMul: 1 + swell, alpha: 1 });
      drawTo({ scaleMul: 1 + swell, alpha: eSine });
      return;
    }

    case 'horizon_tilt_rise': {
      const shiftY = Math.round(height * 0.04);
      drawFrom({
        scaleMul: 1 + 0.09 * eSine,
        offsetY: -shiftY * eSine,
        alpha: 1,
      });
      drawTo({
        scaleMul: 1 + 0.09 * (1 - eCubic),
        offsetY: shiftY * (1 - eCubic),
        alpha: eCubic,
      });
      return;
    }

    case 'zoom_pan_diagonal': {
      const sx = Math.round(width * 0.045);
      const sy = Math.round(height * 0.04);
      drawFrom({
        scaleMul: 1 + 0.1 * eSine,
        offsetX: sx * eSine,
        offsetY: -sy * eSine,
        alpha: 1,
      });
      drawTo({
        scaleMul: 1 + 0.1 * (1 - eCubic),
        offsetX: -sx * (1 - eCubic),
        offsetY: sy * (1 - eCubic),
        alpha: eCubic,
      });
      return;
    }

    case 'cinematic_pull_back': {
      drawFrom({
        scaleMul: 1 + 0.06 * midBell,
        alpha: 1 - 0.2 * eSine,
      });
      drawTo({
        scaleMul: 1 + 0.09 * (1 - eCubic),
        alpha: eCubic,
        cssFilter: combineCssFilters(toBaseFilter, `blur(${(5 * (1 - eCubic)).toFixed(2)}px)`),
      });
      return;
    }

    case 'sway_zoom_in': {
      const angle = 0.022;
      drawFrom({
        scaleMul: 1 + 0.07 * eSine,
        rotationRad: angle * midBell,
        alpha: 1,
      });
      drawTo({
        scaleMul: 1 + 0.07 * (1 - eCubic),
        rotationRad: -angle * (1 - eCubic),
        alpha: eCubic,
      });
      return;
    }

    case 'ripple_breath_focus': {
      const swell = 0.055 * midBell;
      drawFrom({
        scaleMul: 1 + swell,
        alpha: 1,
        cssFilter: combineCssFilters(fromBaseFilter, `blur(${(6 * midBell).toFixed(2)}px)`),
      });
      drawTo({
        scaleMul: 1 + swell,
        alpha: eCubic,
        cssFilter: combineCssFilters(toBaseFilter, `blur(${(6 * (1 - eCubic)).toFixed(2)}px)`),
      });
      return;
    }

    // =========================================================================
    // 4. VOILES & BALAYAGES SATINÉS (12)
    // =========================================================================
    case 'wipe_left_to_right': {
      drawFrom({ alpha: 1 });
      const feather = Math.max(width * 0.24, 1);
      const pos = -feather + (width + feather * 2) * eCubic;
      renderSoftMaskedTo(
        (mCtx) => {
          const g = mCtx.createLinearGradient(pos - feather, 0, pos + feather, 0);
          g.addColorStop(0, 'rgba(0,0,0,1)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          mCtx.fillStyle = g;
          mCtx.fillRect(0, 0, width, height);
        },
        () => {
          ctx.beginPath();
          ctx.rect(0, 0, width * eCubic, height);
        }
      );
      return;
    }

    case 'wipe_right_to_left': {
      drawFrom({ alpha: 1 });
      const feather = Math.max(width * 0.24, 1);
      const pos = width + feather - (width + feather * 2) * eCubic;
      renderSoftMaskedTo(
        (mCtx) => {
          const g = mCtx.createLinearGradient(pos - feather, 0, pos + feather, 0);
          g.addColorStop(0, 'rgba(0,0,0,0)');
          g.addColorStop(1, 'rgba(0,0,0,1)');
          mCtx.fillStyle = g;
          mCtx.fillRect(0, 0, width, height);
        },
        () => {
          const w = width * eCubic;
          ctx.beginPath();
          ctx.rect(width - w, 0, w, height);
        }
      );
      return;
    }

    case 'wipe_top_to_bottom': {
      drawFrom({ alpha: 1 });
      const feather = Math.max(height * 0.24, 1);
      const pos = -feather + (height + feather * 2) * eCubic;
      renderSoftMaskedTo(
        (mCtx) => {
          const g = mCtx.createLinearGradient(0, pos - feather, 0, pos + feather);
          g.addColorStop(0, 'rgba(0,0,0,1)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          mCtx.fillStyle = g;
          mCtx.fillRect(0, 0, width, height);
        },
        () => {
          ctx.beginPath();
          ctx.rect(0, 0, width, height * eCubic);
        }
      );
      return;
    }

    case 'wipe_bottom_to_top': {
      drawFrom({ alpha: 1 });
      const feather = Math.max(height * 0.24, 1);
      const pos = height + feather - (height + feather * 2) * eCubic;
      renderSoftMaskedTo(
        (mCtx) => {
          const g = mCtx.createLinearGradient(0, pos - feather, 0, pos + feather);
          g.addColorStop(0, 'rgba(0,0,0,0)');
          g.addColorStop(1, 'rgba(0,0,0,1)');
          mCtx.fillStyle = g;
          mCtx.fillRect(0, 0, width, height);
        },
        () => {
          const h = height * eCubic;
          ctx.beginPath();
          ctx.rect(0, height - h, width, h);
        }
      );
      return;
    }

    case 'wipe_diagonal_se': {
      drawFrom({ alpha: 1 });
      const diag = Math.hypot(width, height);
      const feather = Math.max(diag * 0.22, 1);
      const travel = -feather + (diag + feather * 2) * eCubic;
      const ux = width / Math.max(1, diag);
      const uy = height / Math.max(1, diag);
      renderSoftMaskedTo(
        (mCtx) => {
          const x0 = (travel - feather) * ux;
          const y0 = (travel - feather) * uy;
          const x1 = (travel + feather) * ux;
          const y1 = (travel + feather) * uy;
          const g = mCtx.createLinearGradient(x0, y0, x1, y1);
          g.addColorStop(0, 'rgba(0,0,0,1)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          mCtx.fillStyle = g;
          mCtx.fillRect(0, 0, width, height);
        },
        () => {
          ctx.beginPath();
          ctx.rect(0, 0, width * eCubic, height);
        }
      );
      return;
    }

    case 'wipe_diagonal_sw': {
      drawFrom({ alpha: 1 });
      const diag = Math.hypot(width, height);
      const feather = Math.max(diag * 0.22, 1);
      const travel = -feather + (diag + feather * 2) * eCubic;
      const ux = -width / Math.max(1, diag);
      const uy = height / Math.max(1, diag);
      renderSoftMaskedTo(
        (mCtx) => {
          const x0 = width + (travel - feather) * ux;
          const y0 = (travel - feather) * uy;
          const x1 = width + (travel + feather) * ux;
          const y1 = (travel + feather) * uy;
          const g = mCtx.createLinearGradient(x0, y0, x1, y1);
          g.addColorStop(0, 'rgba(0,0,0,1)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          mCtx.fillStyle = g;
          mCtx.fillRect(0, 0, width, height);
        },
        () => {
          const w = width * eCubic;
          ctx.beginPath();
          ctx.rect(width - w, 0, w, height);
        }
      );
      return;
    }

    case 'curtain_open_horizontal': {
      drawFrom({ alpha: 1 });
      const cx = width / 2;
      const halfSpan = cx * 1.25 * eCubic;
      const feather = Math.max(width * 0.14, 1);
      renderSoftMaskedTo(
        (mCtx) => {
          const g = mCtx.createLinearGradient(0, 0, width, 0);
          const leftIn = Math.max(0, (cx - halfSpan - feather) / width);
          const leftSolid = Math.max(leftIn, Math.min(0.5, (cx - halfSpan + feather * 0.35) / width));
          const rightSolid = Math.min(1, Math.max(0.5, (cx + halfSpan - feather * 0.35) / width));
          const rightOut = Math.min(1, Math.max(rightSolid, (cx + halfSpan + feather) / width));
          g.addColorStop(0, 'rgba(0,0,0,0)');
          if (leftIn > 0.001) g.addColorStop(leftIn, 'rgba(0,0,0,0)');
          g.addColorStop(leftSolid, 'rgba(0,0,0,1)');
          g.addColorStop(rightSolid, 'rgba(0,0,0,1)');
          if (rightOut < 0.999) g.addColorStop(rightOut, 'rgba(0,0,0,0)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          mCtx.fillStyle = g;
          mCtx.fillRect(0, 0, width, height);
        },
        () => {
          const w = width * eCubic;
          ctx.beginPath();
          ctx.rect(cx - w / 2, 0, w, height);
        }
      );
      return;
    }

    case 'curtain_open_vertical': {
      drawFrom({ alpha: 1 });
      const cy = height / 2;
      const halfSpan = cy * 1.25 * eCubic;
      const feather = Math.max(height * 0.14, 1);
      renderSoftMaskedTo(
        (mCtx) => {
          const g = mCtx.createLinearGradient(0, 0, 0, height);
          const topOut = Math.max(0, (cy - halfSpan - feather) / height);
          const topSolid = Math.max(topOut, Math.min(0.5, (cy - halfSpan + feather * 0.35) / height));
          const botSolid = Math.min(1, Math.max(0.5, (cy + halfSpan - feather * 0.35) / height));
          const botOut = Math.min(1, Math.max(botSolid, (cy + halfSpan + feather) / height));
          g.addColorStop(0, 'rgba(0,0,0,0)');
          if (topOut > 0.001) g.addColorStop(topOut, 'rgba(0,0,0,0)');
          g.addColorStop(topSolid, 'rgba(0,0,0,1)');
          g.addColorStop(botSolid, 'rgba(0,0,0,1)');
          if (botOut < 0.999) g.addColorStop(botOut, 'rgba(0,0,0,0)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          mCtx.fillStyle = g;
          mCtx.fillRect(0, 0, width, height);
        },
        () => {
          const h = height * eCubic;
          ctx.beginPath();
          ctx.rect(0, cy - h / 2, width, h);
        }
      );
      return;
    }

    case 'wipe_diagonal_ne': {
      drawFrom({ alpha: 1 });
      const diag = Math.hypot(width, height);
      const feather = Math.max(diag * 0.22, 1);
      const travel = -feather + (diag + feather * 2) * eCubic;
      const ux = width / Math.max(1, diag);
      const uy = -height / Math.max(1, diag);
      renderSoftMaskedTo(
        (mCtx) => {
          const x0 = (travel - feather) * ux;
          const y0 = height + (travel - feather) * uy;
          const x1 = (travel + feather) * ux;
          const y1 = height + (travel + feather) * uy;
          const g = mCtx.createLinearGradient(x0, y0, x1, y1);
          g.addColorStop(0, 'rgba(0,0,0,1)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          mCtx.fillStyle = g;
          mCtx.fillRect(0, 0, width, height);
        },
        () => {
          ctx.beginPath();
          ctx.rect(0, 0, width * eCubic, height);
        }
      );
      return;
    }

    case 'wipe_diagonal_nw': {
      drawFrom({ alpha: 1 });
      const diag = Math.hypot(width, height);
      const feather = Math.max(diag * 0.22, 1);
      const travel = -feather + (diag + feather * 2) * eCubic;
      const ux = -width / Math.max(1, diag);
      const uy = -height / Math.max(1, diag);
      renderSoftMaskedTo(
        (mCtx) => {
          const x0 = width + (travel - feather) * ux;
          const y0 = height + (travel - feather) * uy;
          const x1 = width + (travel + feather) * ux;
          const y1 = height + (travel + feather) * uy;
          const g = mCtx.createLinearGradient(x0, y0, x1, y1);
          g.addColorStop(0, 'rgba(0,0,0,1)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          mCtx.fillStyle = g;
          mCtx.fillRect(0, 0, width, height);
        },
        () => {
          const w = width * eCubic;
          ctx.beginPath();
          ctx.rect(width - w, 0, w, height);
        }
      );
      return;
    }

    case 'split_gate_in': {
      drawFrom({ alpha: 1 });
      const halfW = width / 2;
      const reach = halfW * 1.2 * eCubic;
      const feather = Math.max(width * 0.14, 1);
      renderSoftMaskedTo(
        (mCtx) => {
          const g = mCtx.createLinearGradient(0, 0, width, 0);
          const leftEdge = Math.min(0.5, Math.max(0, (reach - feather * 0.35) / width));
          const leftFade = Math.min(0.5, Math.max(leftEdge, (reach + feather) / width));
          const rightFade = Math.max(0.5, Math.min(1, (width - reach - feather) / width));
          const rightEdge = Math.max(rightFade, Math.min(1, (width - reach + feather * 0.35) / width));
          g.addColorStop(0, 'rgba(0,0,0,1)');
          g.addColorStop(leftEdge, 'rgba(0,0,0,1)');
          if (leftFade < 0.5) g.addColorStop(leftFade, 'rgba(0,0,0,0)');
          g.addColorStop(0.5, eCubic > 0.9 ? 'rgba(0,0,0,1)' : 'rgba(0,0,0,0)');
          if (rightFade > 0.5) g.addColorStop(rightFade, 'rgba(0,0,0,0)');
          g.addColorStop(rightEdge, 'rgba(0,0,0,1)');
          g.addColorStop(1, 'rgba(0,0,0,1)');
          mCtx.fillStyle = g;
          mCtx.fillRect(0, 0, width, height);
        },
        () => {
          const w = halfW * eCubic;
          ctx.beginPath();
          ctx.rect(0, 0, w, height);
          ctx.rect(width - w, 0, w, height);
        }
      );
      return;
    }

    case 'double_veil_cross': {
      drawFrom({ alpha: 1 });
      const bands = 4;
      const bandH = height / bands;
      drawTo({ alpha: eSine * 0.25 });
      for (let i = 0; i < bands; i++) {
        const delay = i * 0.12;
        const localP = easeInOutCubic(Math.max(0, Math.min(1, (p - delay) / (1 - delay))));
        const revealW = width * localP;
        const xStart = i % 2 === 0 ? 0 : width - revealW;
        ctx.save();
        ctx.beginPath();
        ctx.rect(xStart, i * bandH, revealW, bandH + 1);
        ctx.clip();
        drawTo({ alpha: 0.35 + 0.65 * localP });
        ctx.restore();
      }
      return;
    }

    // =========================================================================
    // 5. GÉOMÉTRIE & HALOS ISLAMIQUES (12)
    // =========================================================================
    case 'iris_circle_expand': {
      drawFrom({ alpha: 1 });
      const cx = width / 2;
      const cy = height / 2;
      const maxR = Math.hypot(cx, cy) * 1.18;
      const feather = Math.max(maxR * 0.24, 2);
      const rOuter = (maxR + feather) * eCubic;
      const rInner = Math.max(0, rOuter - feather);
      renderSoftMaskedTo(
        (mCtx) => {
          const g = mCtx.createRadialGradient(cx, cy, rInner, cx, cy, Math.max(1, rOuter));
          g.addColorStop(0, 'rgba(0,0,0,1)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          mCtx.fillStyle = g;
          mCtx.fillRect(0, 0, width, height);
        },
        () => {
          ctx.beginPath();
          ctx.arc(cx, cy, Math.max(1, maxR * eCubic), 0, Math.PI * 2);
        }
      );
      return;
    }

    case 'iris_circle_contract': {
      drawTo({ alpha: 1 });
      const cx = width / 2;
      const cy = height / 2;
      const maxR = Math.hypot(cx, cy) * 1.18;
      const feather = Math.max(maxR * 0.24, 2);
      const rOuter = (maxR + feather) * (1 - eCubic);
      const rInner = Math.max(0, rOuter - feather);
      const scratch = getScratchCanvasContext(width, height);
      if (scratch) {
        drawCoverTransformed(
          scratch.ctx,
          buildParams(
            fromSource,
            fromNaturalWidth,
            fromNaturalHeight,
            fromBaseScale,
            fromBaseX,
            fromBaseY,
            fromBaseRot,
            fromBaseFilter
          )
        );
        scratch.ctx.save();
        scratch.ctx.globalCompositeOperation = 'destination-in';
        const g = scratch.ctx.createRadialGradient(
          cx,
          cy,
          rInner,
          cx,
          cy,
          Math.max(1, rOuter)
        );
        g.addColorStop(0, 'rgba(0,0,0,1)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        scratch.ctx.fillStyle = g;
        scratch.ctx.fillRect(0, 0, width, height);
        scratch.ctx.restore();
        ctx.drawImage(scratch.canvas, 0, 0, width, height);
      } else {
        drawFrom({ alpha: 1 - eCubic });
      }
      return;
    }

    case 'radial_crescent_sweep': {
      drawFrom({ alpha: 1 });
      const cx = width / 2;
      const cy = height / 2;
      renderSoftMaskedTo(
        (mCtx) => {
          if (typeof (mCtx as any).createConicGradient === 'function') {
            const g = (mCtx as any).createConicGradient(-Math.PI / 2, cx, cy);
            const head = Math.max(0, Math.min(1, eCubic));
            const soft = 0.16;
            const solidEnd = Math.max(0, head * (1 + soft) - soft);
            const fadeEnd = Math.min(1, solidEnd + soft);
            g.addColorStop(0, 'rgba(0,0,0,1)');
            if (solidEnd > 0.005) g.addColorStop(solidEnd, 'rgba(0,0,0,1)');
            g.addColorStop(fadeEnd, 'rgba(0,0,0,0)');
            if (fadeEnd < 0.995) g.addColorStop(1, 'rgba(0,0,0,0)');
            mCtx.fillStyle = g;
            mCtx.fillRect(0, 0, width, height);
          } else {
            mCtx.fillStyle = `rgba(0,0,0,${eCubic.toFixed(3)})`;
            mCtx.fillRect(0, 0, width, height);
          }
        },
        () => {
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(
            cx,
            cy,
            Math.hypot(cx, cy),
            -Math.PI / 2,
            -Math.PI / 2 + Math.PI * 2 * eCubic
          );
          ctx.closePath();
        }
      );
      return;
    }

    case 'diamond_mihrab_open': {
      drawFrom({ alpha: 1 });
      const cx = width / 2;
      const cy = height / 2;
      const rx = width * 1.15 * eCubic;
      const ry = height * 1.15 * eCubic;
      drawTo({ alpha: eSine * 0.35 });
      ctx.save();
      drawPolygonPath(ctx, [
        [cx, cy - ry],
        [cx + rx, cy],
        [cx, cy + ry],
        [cx - rx, cy],
      ]);
      ctx.clip();
      drawTo({ alpha: Math.min(1, eCubic * 1.15) });
      ctx.restore();
      return;
    }

    case 'octagon_rosette_bloom': {
      drawFrom({ alpha: 1 });
      const cx = width / 2;
      const cy = height / 2;
      const r = Math.hypot(cx, cy) * 1.25 * eCubic;
      const pts: Array<[number, number]> = [];
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + Math.PI / 8 + eSine * 0.2;
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      drawTo({ alpha: eSine * 0.35 });
      ctx.save();
      drawPolygonPath(ctx, pts);
      ctx.clip();
      drawTo({ alpha: Math.min(1, eCubic * 1.12) });
      ctx.restore();
      return;
    }

    case 'arch_mihrab_rise': {
      drawFrom({ alpha: 1 });
      const archCenterY = height * (1.2 - 1.4 * eCubic);
      const archRx = width * (0.35 + 0.65 * eCubic);
      const archRy = height * (0.45 + 0.75 * eCubic);
      drawTo({ alpha: eSine * 0.28 });
      ctx.save();
      ctx.beginPath();
      if (typeof (ctx as any).ellipse === 'function') {
        (ctx as any).ellipse(
          width / 2,
          archCenterY + archRy * 0.35,
          Math.max(1, archRx),
          Math.max(1, archRy),
          0,
          Math.PI,
          Math.PI * 2
        );
      } else {
        ctx.arc(width / 2, archCenterY + archRy * 0.35, Math.max(1, archRx), Math.PI, Math.PI * 2);
      }
      ctx.lineTo(width / 2 + archRx, height);
      ctx.lineTo(width / 2 - archRx, height);
      ctx.closePath();
      ctx.clip();
      drawTo({ alpha: Math.min(1, eCubic * 1.15) });
      ctx.restore();
      return;
    }

    case 'cinema_letterbox_reveal': {
      drawFrom({ alpha: 1 });
      const cy = height / 2;
      const bandH = height * 1.05 * eQuint;
      drawTo({ alpha: eSine * 0.25 });
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, cy - bandH / 2, width, bandH);
      ctx.clip();
      drawTo({
        alpha: Math.min(1, 0.25 + 0.75 * eSine),
        scaleMul: 1 + 0.04 * (1 - eSine),
      });
      ctx.restore();
      return;
    }

    case 'twin_silk_venetian': {
      drawFrom({ alpha: 1 });
      const strips = 6;
      const stripH = height / strips;
      drawTo({ alpha: eSine * 0.28 });
      for (let i = 0; i < strips; i++) {
        const localStart = (i / strips) * 0.32;
        const localP = easeInOutSine(Math.max(0, Math.min(1, (p - localStart) / (1 - 0.32))));
        const bandH = stripH * localP + 1;
        const yTop = i * stripH + (stripH - bandH) / 2;
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, yTop, width, bandH);
        ctx.clip();
        drawTo({ alpha: 0.35 + 0.65 * localP });
        ctx.restore();
      }
      return;
    }

    case 'star_eight_bloom': {
      drawFrom({ alpha: 1 });
      const cx = width / 2;
      const cy = height / 2;
      const maxR = Math.hypot(cx, cy) * 1.35 * eCubic;
      const pts: Array<[number, number]> = [];
      const spikes = 16;
      for (let i = 0; i < spikes; i++) {
        const a = (i * Math.PI * 2) / spikes + eSine * 0.15;
        const rad = i % 2 === 0 ? maxR : maxR * 0.68;
        pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
      }
      drawTo({ alpha: eSine * 0.32 });
      ctx.save();
      drawPolygonPath(ctx, pts);
      ctx.clip();
      drawTo({ alpha: Math.min(1, eCubic * 1.15) });
      ctx.restore();
      return;
    }

    case 'crescent_moon_arc': {
      drawFrom({ alpha: 1 });
      const cx = width * (0.2 + 0.3 * eCubic);
      const cy = height * 0.5;
      const maxR = Math.hypot(width, height) * 1.25;
      const feather = Math.max(maxR * 0.25, 2);
      const rOuter = (maxR + feather) * eCubic;
      const rInner = Math.max(0, rOuter - feather);
      renderSoftMaskedTo(
        (mCtx) => {
          const g = mCtx.createRadialGradient(cx, cy, rInner, cx, cy, Math.max(1, rOuter));
          g.addColorStop(0, 'rgba(0,0,0,1)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          mCtx.fillStyle = g;
          mCtx.fillRect(0, 0, width, height);
        },
        () => {
          ctx.beginPath();
          ctx.arc(cx, cy, Math.max(1, maxR * eCubic), 0, Math.PI * 2);
        }
      );
      return;
    }

    case 'lantern_glow_circle': {
      drawFrom({ alpha: 1 });
      const cx = width / 2;
      const cy = height * 0.45;
      const maxR = Math.hypot(width, height) * 1.18;
      const feather = Math.max(maxR * 0.28, 2);
      const rOuter = (maxR + feather) * eCubic;
      const rInner = Math.max(0, rOuter - feather);
      renderSoftMaskedTo(
        (mCtx) => {
          const g = mCtx.createRadialGradient(cx, cy, rInner, cx, cy, Math.max(1, rOuter));
          g.addColorStop(0, 'rgba(0,0,0,1)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          mCtx.fillStyle = g;
          mCtx.fillRect(0, 0, width, height);
        },
        () => {
          ctx.beginPath();
          ctx.arc(cx, cy, Math.max(1, maxR * eCubic), 0, Math.PI * 2);
        }
      );
      if (midBell > 0.01 && typeof ctx.createRadialGradient === 'function') {
        ctx.save();
        const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.55);
        halo.addColorStop(0, `rgba(248, 212, 128, ${(0.22 * midBell).toFixed(3)})`);
        halo.addColorStop(1, 'rgba(248, 212, 128, 0)');
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }
      return;
    }

    case 'dome_cupola_reveal': {
      drawFrom({ alpha: 1 });
      const cx = width / 2;
      const r = Math.hypot(width, height) * 1.1 * eCubic;
      drawTo({ alpha: eSine * 0.3 });
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, height * (1.05 - 0.55 * eCubic), Math.max(1, r), Math.PI, Math.PI * 2);
      ctx.lineTo(cx + r, height);
      ctx.lineTo(cx - r, height);
      ctx.closePath();
      ctx.clip();
      drawTo({ alpha: Math.min(1, eCubic * 1.15) });
      ctx.restore();
      return;
    }
  }
}
