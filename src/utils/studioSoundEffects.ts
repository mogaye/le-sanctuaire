export type StudioSfxCategory =
  | 'alarms'
  | 'bells'
  | 'pings'
  | 'transitions'
  | 'impacts';

export const STUDIO_SFX_CATEGORIES: Array<{
  id: 'all' | StudioSfxCategory;
  label: string;
}> = [
  { id: 'all', label: 'Tous (40)' },
  { id: 'alarms', label: 'Sonnettes & Alarmes' },
  { id: 'bells', label: 'Cloches & Carillons' },
  { id: 'pings', label: 'Pings & Alertes' },
  { id: 'transitions', label: 'Whooshes & Montées' },
  { id: 'impacts', label: 'Impacts & Accents' },
];

export type StudioSfxId =
  | 'sfx_vintage_alarm_bell'
  | 'sfx_desk_bell_double'
  | 'sfx_school_bell_ring'
  | 'sfx_urgent_clock_ring'
  | 'sfx_emergency_klaxon'
  | 'sfx_digital_beep_triple'
  | 'sfx_warning_siren_blip'
  | 'sfx_timer_buzzer'
  | 'sfx_crystal_bell'
  | 'sfx_brass_chime'
  | 'sfx_elevator_ding_dong'
  | 'sfx_triple_chime_up'
  | 'sfx_temple_gong_mini'
  | 'sfx_tubular_bell_hit'
  | 'sfx_glass_harp_ting'
  | 'sfx_wind_chime_sparkle'
  | 'sfx_sonar_ping'
  | 'sfx_notif_pop_bright'
  | 'sfx_radar_double_ping'
  | 'sfx_hud_lock_on'
  | 'sfx_glass_tap'
  | 'sfx_message_chime'
  | 'sfx_camera_focus_beep'
  | 'sfx_coin_spark'
  | 'sfx_whoosh_fast'
  | 'sfx_whoosh_cinema'
  | 'sfx_riser_tension'
  | 'sfx_swoosh_reverse'
  | 'sfx_electric_zap'
  | 'sfx_air_swipe_crisp'
  | 'sfx_vinyl_spin_up'
  | 'sfx_curtain_shimmer'
  | 'sfx_sub_drop_punch'
  | 'sfx_wood_knock_double'
  | 'sfx_rim_snap'
  | 'sfx_pop_bubble'
  | 'sfx_typewriter_ding'
  | 'sfx_dramatic_boom'
  | 'sfx_finger_snap'
  | 'sfx_attention_stinger';

export interface StudioSfxPreset {
  id: StudioSfxId;
  label: string;
  category: StudioSfxCategory;
  description: string;
  durationSec: number;
}

export const STUDIO_SFX_PRESETS: StudioSfxPreset[] = [
  // 1. Sonnettes & Alarmes (8)
  {
    id: 'sfx_vintage_alarm_bell',
    label: 'Sonnette réveil mécanique',
    category: 'alarms',
    description: 'Martèlement rapide de petite cloche réveil qui capte l’attention',
    durationSec: 1.25,
  },
  {
    id: 'sfx_desk_bell_double',
    label: 'Sonnette comptoir double',
    category: 'alarms',
    description: 'Deux coups nets de petite sonnette métallique brillante',
    durationSec: 0.95,
  },
  {
    id: 'sfx_school_bell_ring',
    label: 'Sonnerie d’appel vive',
    category: 'alarms',
    description: 'Sonnerie continue claire façon cloche d’annonce',
    durationSec: 1.4,
  },
  {
    id: 'sfx_urgent_clock_ring',
    label: 'Réveil urgent 3 rafales',
    category: 'alarms',
    description: 'Trois rafales courtes de sonnette pour souligner un point clé',
    durationSec: 1.35,
  },
  {
    id: 'sfx_emergency_klaxon',
    label: 'Alerte sirène double',
    category: 'alarms',
    description: 'Double impulsion montante pour prévenir d’un moment crucial',
    durationSec: 1.1,
  },
  {
    id: 'sfx_digital_beep_triple',
    label: 'Alarme numérique 3 bips',
    category: 'alarms',
    description: 'Trois bips électroniques secs et ultra lisibles',
    durationSec: 0.85,
  },
  {
    id: 'sfx_warning_siren_blip',
    label: 'Signal d’alerte montant',
    category: 'alarms',
    description: 'Double sirène courte ascendante haute visibilité',
    durationSec: 0.9,
  },
  {
    id: 'sfx_timer_buzzer',
    label: 'Buzzer fin de chrono',
    category: 'alarms',
    description: 'Avertisseur sonore ferme façon quiz / minuteur',
    durationSec: 0.8,
  },

  // 2. Cloches & Carillons (8)
  {
    id: 'sfx_crystal_bell',
    label: 'Cloche cristal claire',
    category: 'bells',
    description: 'Tintement cristallin pur avec longue résonance brillante',
    durationSec: 1.3,
  },
  {
    id: 'sfx_brass_chime',
    label: 'Carillon laiton noble',
    category: 'bells',
    description: 'Résonance métallique chaleureuse idéale avant un verset',
    durationSec: 1.5,
  },
  {
    id: 'sfx_elevator_ding_dong',
    label: 'Ding-Dong annonce',
    category: 'bells',
    description: 'Double note classique haute puis basse très reconnaissable',
    durationSec: 1.05,
  },
  {
    id: 'sfx_triple_chime_up',
    label: 'Carillon 3 notes montantes',
    category: 'bells',
    description: 'Arpège ascendant joyeux de trois clochettes',
    durationSec: 1.15,
  },
  {
    id: 'sfx_temple_gong_mini',
    label: 'Petit gong d’ouverture',
    category: 'bells',
    description: 'Coup profond et solennel pour introduire une révélation',
    durationSec: 1.75,
  },
  {
    id: 'sfx_tubular_bell_hit',
    label: 'Cloche tubulaire solennelle',
    category: 'bells',
    description: 'Frappe grave et majestueuse à harmoniques riches',
    durationSec: 1.65,
  },
  {
    id: 'sfx_glass_harp_ting',
    label: 'Tintement verre pur',
    category: 'bells',
    description: 'Note aiguë délicate et aérienne qui éveille l’écoute',
    durationSec: 1.0,
  },
  {
    id: 'sfx_wind_chime_sparkle',
    label: 'Pluie de clochettes',
    category: 'bells',
    description: 'Cascade rapide de quatre tintements scintillants',
    durationSec: 1.25,
  },

  // 3. Pings & Alertes (8)
  {
    id: 'sfx_sonar_ping',
    label: 'Ping sonar profond',
    category: 'pings',
    description: 'Impulsion radar pure avec écho discret',
    durationSec: 1.2,
  },
  {
    id: 'sfx_notif_pop_bright',
    label: 'Notification pop brillante',
    category: 'pings',
    description: 'Bruit de notification moderne vif et net',
    durationSec: 0.45,
  },
  {
    id: 'sfx_radar_double_ping',
    label: 'Double ping précision',
    category: 'pings',
    description: 'Deux pings rapides haute précision pour pointer un mot',
    durationSec: 0.75,
  },
  {
    id: 'sfx_hud_lock_on',
    label: 'Verrouillage focus rapide',
    category: 'pings',
    description: 'Séquence de micro-bips techniques avec validation finale',
    durationSec: 0.7,
  },
  {
    id: 'sfx_glass_tap',
    label: 'Touche verre nette',
    category: 'pings',
    description: 'Clic cristallin sec pour marquer une transition',
    durationSec: 0.35,
  },
  {
    id: 'sfx_message_chime',
    label: 'Alerte message douce',
    category: 'pings',
    description: 'Accord de deux notes douces type notification mobile',
    durationSec: 0.85,
  },
  {
    id: 'sfx_camera_focus_beep',
    label: 'Bip mise au point',
    category: 'pings',
    description: 'Double bip aigu façon appareil photo prêt',
    durationSec: 0.45,
  },
  {
    id: 'sfx_coin_spark',
    label: 'Étincelle réussite',
    category: 'pings',
    description: 'Double note rapide très brillante qui attire l’oreille',
    durationSec: 0.65,
  },

  // 4. Whooshes & Montées (8)
  {
    id: 'sfx_whoosh_fast',
    label: 'Whoosh rapide',
    category: 'transitions',
    description: 'Souffle traversant rapide pour changement de scène',
    durationSec: 0.6,
  },
  {
    id: 'sfx_whoosh_cinema',
    label: 'Souffle cinéma large',
    category: 'transitions',
    description: 'Whoosh profond stéréo avec assise grave',
    durationSec: 1.1,
  },
  {
    id: 'sfx_riser_tension',
    label: 'Montée d’attention',
    category: 'transitions',
    description: 'Crescendo ascendant qui prépare une phrase importante',
    durationSec: 1.6,
  },
  {
    id: 'sfx_swoosh_reverse',
    label: 'Aspiration inversée',
    category: 'transitions',
    description: 'Effet d’aspiration rapide se coupant net sur la parole',
    durationSec: 0.85,
  },
  {
    id: 'sfx_electric_zap',
    label: 'Éclair transition vif',
    category: 'transitions',
    description: 'Décharge synthétique ultra rapide pour coupe franche',
    durationSec: 0.4,
  },
  {
    id: 'sfx_air_swipe_crisp',
    label: 'Balayage stéréo léger',
    category: 'transitions',
    description: 'Passage d’air de gauche à droite très propre',
    durationSec: 0.55,
  },
  {
    id: 'sfx_vinyl_spin_up',
    label: 'Accélération montante',
    category: 'transitions',
    description: 'Glissando harmonique montant en puissance',
    durationSec: 0.9,
  },
  {
    id: 'sfx_curtain_shimmer',
    label: 'Voile scintillant',
    category: 'transitions',
    description: 'Nappe brillante courte pour ouverture de chapitre',
    durationSec: 1.35,
  },

  // 5. Impacts & Accents (8)
  {
    id: 'sfx_sub_drop_punch',
    label: 'Impact basse profond',
    category: 'impacts',
    description: 'Descente sub-basse percutante pour moment fort',
    durationSec: 0.95,
  },
  {
    id: 'sfx_wood_knock_double',
    label: 'Double toc bois',
    category: 'impacts',
    description: 'Deux coups de bois secs façon « écoutez bien »',
    durationSec: 0.6,
  },
  {
    id: 'sfx_rim_snap',
    label: 'Claquement sec',
    category: 'impacts',
    description: 'Frappe sèche percussive haute définition',
    durationSec: 0.3,
  },
  {
    id: 'sfx_pop_bubble',
    label: 'Pop bulle vif',
    category: 'impacts',
    description: 'Petit pop ascendant ludique et immédiat',
    durationSec: 0.25,
  },
  {
    id: 'sfx_typewriter_ding',
    label: 'Clochette machine',
    category: 'impacts',
    description: 'Clic mécanique suivi d’une petite clochette nette',
    durationSec: 0.85,
  },
  {
    id: 'sfx_dramatic_boom',
    label: 'Coup dramatique court',
    category: 'impacts',
    description: 'Impact cinéma grave suivi d’un souffle court',
    durationSec: 1.3,
  },
  {
    id: 'sfx_finger_snap',
    label: 'Claquement de doigt',
    category: 'impacts',
    description: 'Snap organique net pour capter l’attention instantanément',
    durationSec: 0.28,
  },
  {
    id: 'sfx_attention_stinger',
    label: 'Accent choc + cloche',
    category: 'impacts',
    description: 'Double coup basse + harmonique aiguë ultra accrocheuse',
    durationSec: 1.15,
  },
];

export function getSfxPresetById(id: string): StudioSfxPreset | undefined {
  return STUDIO_SFX_PRESETS.find((p) => p.id === id);
}

export function getSfxPresetLabel(id: string): string {
  return getSfxPresetById(id)?.label || 'Effet sonore';
}

function seededNoiseRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function twoPi(freq: number, t: number): number {
  return Math.sin(2 * Math.PI * freq * t);
}

function bellPartialMix(t: number, baseFreq: number, ratios: number[], amps: number[], decays: number[]): number {
  let sum = 0;
  for (let i = 0; i < ratios.length; i++) {
    sum += amps[i] * Math.exp(-decays[i] * t) * Math.sin(2 * Math.PI * baseFreq * ratios[i] * t);
  }
  return sum;
}

/**
 * Synthesizes deterministic, click-free, bounded stereo PCM samples for any of the 40 SFX presets.
 */
export function generateSfxSamples(
  sfxId: StudioSfxId,
  sampleRate = 44100
): { ch0: Float32Array; ch1: Float32Array; durationSec: number } {
  const preset = getSfxPresetById(sfxId) || STUDIO_SFX_PRESETS[0];
  const safeRate = Math.max(8000, Math.min(96000, Math.round(sampleRate)));
  const durationSec = preset.durationSec;
  const totalFrames = Math.max(Math.round(safeRate * 0.15), Math.round(safeRate * durationSec));
  const ch0 = new Float32Array(totalFrames);
  const ch1 = new Float32Array(totalFrames);

  // Hash sfxId deterministically for noise RNG
  let seed = 2166136261;
  for (let i = 0; i < sfxId.length; i++) {
    seed = Math.imul(seed ^ sfxId.charCodeAt(i), 16777619);
  }
  const rng = seededNoiseRng(seed);

  let lpL = 0;
  let lpR = 0;
  let hpL = 0;
  let hpR = 0;
  let prevRawL = 0;
  let prevRawR = 0;
  let phaseA = 0;
  let phaseB = 0;

  for (let i = 0; i < totalFrames; i++) {
    const t = i / safeRate;
    const progress = t / durationSec;
    const wL = rng() * 2 - 1;
    const wR = rng() * 2 - 1;

    let L = 0;
    let R = 0;

    switch (sfxId) {
      case 'sfx_vintage_alarm_bell': {
        // Mechanical clapper striking bell ~22 times/sec
        const strikeHz = 22;
        const strikeLocal = (t * strikeHz) % 1;
        const strikeEnv = Math.exp(-strikeLocal * 12) * (t < 1.0 ? 1 : Math.exp(-(t - 1.0) * 14));
        const body = bellPartialMix(t, 1520, [1, 1.52, 2.13, 2.86], [0.55, 0.35, 0.25, 0.18], [2.2, 3.0, 4.2, 5.5]);
        const ring = body * (0.45 + 0.55 * strikeEnv);
        L = ring * 0.85;
        R = ring * 0.85;
        break;
      }
      case 'sfx_desk_bell_double': {
        const hit1 = t >= 0 ? bellPartialMix(t, 1840, [1, 2.0, 2.76, 3.65], [0.6, 0.35, 0.22, 0.15], [5.2, 7.0, 9.0, 12.0]) : 0;
        const t2 = t - 0.22;
        const hit2 = t2 >= 0 ? bellPartialMix(t2, 1840, [1, 2.0, 2.76, 3.65], [0.68, 0.4, 0.25, 0.16], [4.0, 5.5, 7.5, 10.0]) : 0;
        const mix = (hit1 + hit2) * 0.8;
        L = mix;
        R = mix * 0.96;
        break;
      }
      case 'sfx_school_bell_ring': {
        const mod = 0.55 + 0.45 * Math.abs(Math.sin(2 * Math.PI * 16 * t));
        const env = t < 1.05 ? Math.min(1, t / 0.015) : Math.exp(-(t - 1.05) * 9);
        const s =
          (0.55 * twoPi(1320, t) + 0.32 * twoPi(2015, t) + 0.22 * twoPi(2980, t) + 0.12 * twoPi(4120, t)) *
          mod *
          env *
          0.72;
        L = s;
        R = s * (0.92 + 0.08 * twoPi(8, t));
        break;
      }
      case 'sfx_urgent_clock_ring': {
        const burst = (t >= 0 && t < 0.28) || (t >= 0.4 && t < 0.68) || (t >= 0.8 && t < 1.15);
        const env = burst ? 1 : 0.08;
        const clapper = 0.5 + 0.5 * Math.abs(Math.sin(2 * Math.PI * 24 * t));
        const tail = t > 1.1 ? Math.exp(-(t - 1.1) * 14) : 1;
        const s =
          (0.55 * twoPi(1680, t) + 0.35 * twoPi(2520, t) + 0.2 * twoPi(3480, t)) *
          env *
          clapper *
          tail *
          0.75;
        L = s;
        R = s;
        break;
      }
      case 'sfx_emergency_klaxon': {
        const pulse = t < 0.48 ? t : t >= 0.55 ? t - 0.55 : -1;
        if (pulse >= 0 && pulse < 0.48) {
          const pEnv = Math.min(1, pulse / 0.02) * Math.min(1, (0.48 - pulse) / 0.03);
          const f = 540 + 380 * (pulse / 0.48);
          phaseA += (2 * Math.PI * f) / safeRate;
          phaseB += (2 * Math.PI * (f * 1.01)) / safeRate;
          const saw = (2 * ((phaseA / (2 * Math.PI)) % 1) - 1) * 0.45 + Math.sin(phaseA) * 0.55;
          const sawR = (2 * ((phaseB / (2 * Math.PI)) % 1) - 1) * 0.45 + Math.sin(phaseB) * 0.55;
          L = saw * pEnv * 0.65;
          R = sawR * pEnv * 0.65;
        }
        break;
      }
      case 'sfx_digital_beep_triple': {
        const idx = t < 0.22 ? 0 : t >= 0.27 && t < 0.49 ? 1 : t >= 0.54 && t < 0.8 ? 2 : -1;
        if (idx >= 0) {
          const local = idx === 0 ? t : idx === 1 ? t - 0.27 : t - 0.54;
          const len = idx === 2 ? 0.26 : 0.21;
          const env = Math.min(1, local / 0.008) * Math.min(1, (len - local) / 0.015);
          const freq = idx === 2 ? 2640 : 2200;
          const tone = 0.72 * twoPi(freq, t) + 0.18 * twoPi(freq * 2, t);
          L = tone * Math.max(0, env) * 0.7;
          R = L;
        }
        break;
      }
      case 'sfx_warning_siren_blip': {
        const half = t < 0.42 ? t : t >= 0.46 ? t - 0.46 : -1;
        if (half >= 0) {
          const f = 660 + (half / 0.42) * 920;
          phaseA += (2 * Math.PI * f) / safeRate;
          const env = Math.min(1, half / 0.015) * Math.exp(-half * 2.2);
          L = (0.75 * Math.sin(phaseA) + 0.2 * Math.sin(phaseA * 2)) * env * 0.75;
          R = L;
        }
        break;
      }
      case 'sfx_timer_buzzer': {
        const env = Math.min(1, t / 0.015) * Math.exp(-t * 2.8);
        const mod = 0.75 + 0.25 * twoPi(32, t);
        const s =
          (0.45 * twoPi(440, t) + 0.35 * twoPi(587.33, t) + 0.25 * twoPi(880, t) + 0.15 * twoPi(1320, t)) *
          env *
          mod *
          0.65;
        L = s;
        R = s;
        break;
      }
      case 'sfx_crystal_bell': {
        const s = bellPartialMix(t, 1760, [1, 2.0, 3.01, 4.18], [0.62, 0.3, 0.18, 0.1], [3.2, 4.8, 6.5, 9.0]);
        L = s * 0.82;
        R = bellPartialMix(t, 1763, [1, 2.0, 3.01, 4.18], [0.62, 0.3, 0.18, 0.1], [3.2, 4.8, 6.5, 9.0]) * 0.82;
        break;
      }
      case 'sfx_brass_chime': {
        const sL = bellPartialMix(t, 880, [1, 1.5, 2.41, 3.12], [0.65, 0.38, 0.24, 0.14], [2.4, 3.1, 4.4, 6.0]);
        const sR = bellPartialMix(t, 882, [1, 1.5, 2.41, 3.12], [0.65, 0.38, 0.24, 0.14], [2.4, 3.1, 4.4, 6.0]);
        L = sL * 0.78;
        R = sR * 0.78;
        break;
      }
      case 'sfx_elevator_ding_dong': {
        const ding = bellPartialMix(t, 783.99, [1, 2, 3], [0.65, 0.25, 0.1], [4.5, 6.5, 9.0]);
        const t2 = t - 0.32;
        const dong = t2 >= 0 ? bellPartialMix(t2, 659.25, [1, 2, 3], [0.68, 0.25, 0.1], [3.0, 4.8, 7.0]) : 0;
        L = (ding + dong) * 0.78;
        R = L;
        break;
      }
      case 'sfx_triple_chime_up': {
        const notes = [
          { at: 0, f: 1046.5 },
          { at: 0.16, f: 1318.5 },
          { at: 0.32, f: 1567.98 },
        ];
        let valL = 0;
        let valR = 0;
        for (const n of notes) {
          const dt = t - n.at;
          if (dt >= 0) {
            valL += bellPartialMix(dt, n.f, [1, 2, 3.02], [0.55, 0.24, 0.12], [3.6, 5.2, 7.0]);
            valR += bellPartialMix(dt, n.f * 1.002, [1, 2, 3.02], [0.55, 0.24, 0.12], [3.6, 5.2, 7.0]);
          }
        }
        L = valL * 0.68;
        R = valR * 0.68;
        break;
      }
      case 'sfx_temple_gong_mini': {
        const swell = Math.min(1, t / 0.035);
        const core = bellPartialMix(t, 220, [1, 1.41, 2.0, 2.83, 3.7], [0.6, 0.35, 0.25, 0.16, 0.1], [1.4, 2.0, 2.6, 3.4, 4.5]);
        const s = core * swell * 0.85;
        L = s;
        R = core * swell * 0.83 * (0.95 + 0.05 * twoPi(3.2, t));
        break;
      }
      case 'sfx_tubular_bell_hit': {
        const s = bellPartialMix(t, 523.25, [1, 1.98, 2.99, 4.02], [0.62, 0.34, 0.22, 0.12], [1.8, 2.6, 3.6, 5.2]);
        L = s * 0.8;
        R = bellPartialMix(t, 524.5, [1, 1.98, 2.99, 4.02], [0.62, 0.34, 0.22, 0.12], [1.8, 2.6, 3.6, 5.2]) * 0.8;
        break;
      }
      case 'sfx_glass_harp_ting': {
        const env = Math.min(1, t / 0.01) * Math.exp(-t * 3.8);
        const s = (0.72 * twoPi(2637, t) + 0.22 * twoPi(5274, t)) * env * 0.72;
        L = s;
        R = (0.72 * twoPi(2640, t) + 0.22 * twoPi(5280, t)) * env * 0.72;
        break;
      }
      case 'sfx_wind_chime_sparkle': {
        const freqs = [1760, 2093, 2349, 2637, 3136];
        let valL = 0;
        let valR = 0;
        for (let k = 0; k < freqs.length; k++) {
          const dt = t - k * 0.1;
          if (dt >= 0) {
            const panL = 1 - k * 0.12;
            const panR = 0.52 + k * 0.12;
            const note = bellPartialMix(dt, freqs[k], [1, 2.02], [0.55, 0.2], [4.2, 6.5]);
            valL += note * panL;
            valR += note * panR;
          }
        }
        L = valL * 0.55;
        R = valR * 0.55;
        break;
      }
      case 'sfx_sonar_ping': {
        const ping1 = bellPartialMix(t, 1120, [1, 2.0], [0.75, 0.15], [3.6, 7.0]);
        const tEcho = t - 0.36;
        const ping2 = tEcho >= 0 ? bellPartialMix(tEcho, 1120, [1, 2.0], [0.28, 0.06], [4.0, 8.0]) : 0;
        L = (ping1 + ping2) * 0.82;
        R = L;
        break;
      }
      case 'sfx_notif_pop_bright': {
        const f = t < 0.12 ? 680 + (t / 0.12) * 680 : 1360;
        phaseA += (2 * Math.PI * f) / safeRate;
        const env = Math.min(1, t / 0.006) * Math.exp(-t * 10.5);
        L = (0.75 * Math.sin(phaseA) + 0.2 * Math.sin(phaseA * 2)) * env * 0.8;
        R = L;
        break;
      }
      case 'sfx_radar_double_ping': {
        const p1 = bellPartialMix(t, 1680, [1, 2], [0.7, 0.2], [11.0, 14.0]);
        const t2 = t - 0.18;
        const p2 = t2 >= 0 ? bellPartialMix(t2, 2040, [1, 2], [0.75, 0.22], [8.5, 11.0]) : 0;
        L = (p1 + p2) * 0.8;
        R = L;
        break;
      }
      case 'sfx_hud_lock_on': {
        const steps = [
          { at: 0, dur: 0.06, f: 1400 },
          { at: 0.09, dur: 0.06, f: 1750 },
          { at: 0.18, dur: 0.06, f: 2100 },
          { at: 0.28, dur: 0.36, f: 2450 },
        ];
        let s = 0;
        for (const st of steps) {
          const dt = t - st.at;
          if (dt >= 0 && dt <= st.dur) {
            const e = Math.min(1, dt / 0.005) * Math.exp(-dt * (st.dur > 0.1 ? 8 : 26));
            s += (0.75 * twoPi(st.f, dt) + 0.2 * twoPi(st.f * 1.5, dt)) * e;
          }
        }
        L = s * 0.72;
        R = L;
        break;
      }
      case 'sfx_glass_tap': {
        const env = Math.min(1, t / 0.003) * Math.exp(-t * 22);
        const s = (0.65 * twoPi(2280, t) + 0.25 * twoPi(4560, t) + 0.15 * wL * Math.exp(-t * 60)) * env * 0.8;
        L = s;
        R = s;
        break;
      }
      case 'sfx_message_chime': {
        const n1 = bellPartialMix(t, 880, [1, 2, 3], [0.55, 0.2, 0.08], [5.0, 7.0, 9.0]);
        const t2 = t - 0.13;
        const n2 = t2 >= 0 ? bellPartialMix(t2, 1174.66, [1, 2, 3], [0.6, 0.22, 0.09], [3.8, 5.5, 8.0]) : 0;
        L = (n1 + n2) * 0.76;
        R = L;
        break;
      }
      case 'sfx_camera_focus_beep': {
        const b1 = t < 0.09 ? Math.sin(2 * Math.PI * 2850 * t) * Math.min(1, t / 0.005) * Math.min(1, (0.09 - t) / 0.01) : 0;
        const t2 = t - 0.13;
        const b2 = t2 >= 0 && t2 < 0.12 ? Math.sin(2 * Math.PI * 3150 * t2) * Math.min(1, t2 / 0.005) * Math.min(1, (0.12 - t2) / 0.015) : 0;
        L = (b1 + b2) * 0.68;
        R = L;
        break;
      }
      case 'sfx_coin_spark': {
        const n1 = t < 0.11 ? twoPi(987.77, t) * Math.min(1, t / 0.005) * Math.exp(-t * 14) : 0;
        const t2 = t - 0.09;
        const n2 = t2 >= 0 ? (0.72 * twoPi(1318.51, t2) + 0.22 * twoPi(2637.02, t2)) * Math.min(1, t2 / 0.005) * Math.exp(-t2 * 6.5) : 0;
        L = (n1 + n2) * 0.72;
        R = L;
        break;
      }
      case 'sfx_whoosh_fast': {
        const arch = Math.sin(Math.PI * progress);
        const alpha = 0.08 + 0.45 * arch;
        lpL = lpL * (1 - alpha) + wL * alpha;
        lpR = lpR * (1 - alpha) + wR * alpha;
        const panL = Math.cos(progress * Math.PI * 0.5);
        const panR = Math.sin(progress * Math.PI * 0.5);
        L = lpL * arch * (0.5 + 0.6 * panL) * 0.95;
        R = lpR * arch * (0.5 + 0.6 * panR) * 0.95;
        break;
      }
      case 'sfx_whoosh_cinema': {
        const arch = Math.pow(Math.sin(Math.PI * progress), 1.3);
        lpL = lpL * 0.85 + wL * 0.15;
        lpR = lpR * 0.85 + wR * 0.15;
        const sub = twoPi(68 - 25 * progress, t) * 0.45;
        L = (lpL * 0.8 + sub) * arch * 0.92;
        R = (lpR * 0.8 + sub) * arch * 0.92;
        break;
      }
      case 'sfx_riser_tension': {
        const env = Math.pow(progress, 1.6) * (t > durationSec - 0.04 ? Math.max(0, (durationSec - t) / 0.04) : 1);
        const f = 140 * Math.pow(7, progress);
        phaseA += (2 * Math.PI * f) / safeRate;
        lpL = lpL * 0.7 + wL * 0.3;
        lpR = lpR * 0.7 + wR * 0.3;
        const tone = 0.55 * Math.sin(phaseA) + 0.25 * Math.sin(phaseA * 1.5);
        L = (tone + lpL * 0.55) * env * 0.82;
        R = (tone + lpR * 0.55) * env * 0.82;
        break;
      }
      case 'sfx_swoosh_reverse': {
        const rev = Math.pow(progress, 2.6) * (t > durationSec - 0.03 ? Math.max(0, (durationSec - t) / 0.03) : 1);
        lpL = lpL * 0.78 + wL * 0.22;
        lpR = lpR * 0.78 + wR * 0.22;
        const f = 220 + 1100 * progress * progress;
        phaseA += (2 * Math.PI * f) / safeRate;
        L = (lpL * 0.7 + Math.sin(phaseA) * 0.35) * rev * 0.9;
        R = (lpR * 0.7 + Math.sin(phaseA) * 0.35) * rev * 0.9;
        break;
      }
      case 'sfx_electric_zap': {
        const env = Math.min(1, t / 0.004) * Math.exp(-t * 11);
        const f = 2600 * Math.exp(-t * 14) + 180;
        phaseA += (2 * Math.PI * f) / safeRate;
        const fm = Math.sin(phaseA + 2.4 * twoPi(420, t));
        L = (fm * 0.7 + wL * 0.25) * env * 0.82;
        R = (fm * 0.7 + wR * 0.25) * env * 0.82;
        break;
      }
      case 'sfx_air_swipe_crisp': {
        const arch = Math.sin(Math.PI * progress);
        hpL = 0.82 * (hpL + wL - prevRawL);
        hpR = 0.82 * (hpR + wR - prevRawR);
        prevRawL = wL;
        prevRawR = wR;
        L = hpL * arch * (1 - progress * 0.55) * 0.75;
        R = hpR * arch * (0.45 + progress * 0.55) * 0.75;
        break;
      }
      case 'sfx_vinyl_spin_up': {
        const env = Math.sin(Math.PI * progress);
        const f = 180 + 1150 * Math.pow(progress, 1.5);
        phaseA += (2 * Math.PI * f) / safeRate;
        const s = (0.65 * Math.sin(phaseA) + 0.25 * Math.sin(phaseA * 2) + 0.1 * Math.sin(phaseA * 3)) * env * 0.78;
        L = s;
        R = s;
        break;
      }
      case 'sfx_curtain_shimmer': {
        const env = Math.sin(Math.PI * progress);
        const sL =
          (twoPi(1046.5, t) + 0.7 * twoPi(1318.5, t) + 0.6 * twoPi(1568, t) + 0.5 * twoPi(2093, t)) *
          0.25 *
          env;
        const sR =
          (twoPi(1048.5, t) + 0.7 * twoPi(1321, t) + 0.6 * twoPi(1565, t) + 0.5 * twoPi(2097, t)) *
          0.25 *
          env;
        L = (sL + wL * 0.08 * env) * 0.85;
        R = (sR + wR * 0.08 * env) * 0.85;
        break;
      }
      case 'sfx_sub_drop_punch': {
        const env = Math.min(1, t / 0.006) * Math.exp(-t * 3.8);
        const f = 42 + 160 * Math.exp(-t * 18);
        phaseA += (2 * Math.PI * f) / safeRate;
        const click = wL * Math.exp(-t * 95) * 0.35;
        L = (Math.sin(phaseA) * 0.85 + click) * env * 0.9;
        R = (Math.sin(phaseA) * 0.85 + click) * env * 0.9;
        break;
      }
      case 'sfx_wood_knock_double': {
        const k1 = (0.7 * twoPi(680, t) + 0.3 * twoPi(1090, t)) * Math.exp(-t * 32);
        const t2 = t - 0.18;
        const k2 = t2 >= 0 ? (0.7 * twoPi(740, t2) + 0.3 * twoPi(1180, t2)) * Math.exp(-t2 * 28) : 0;
        L = (k1 + k2) * 0.85;
        R = L;
        break;
      }
      case 'sfx_rim_snap': {
        const env = Math.exp(-t * 28);
        const body = (0.65 * twoPi(1820, t) + 0.35 * twoPi(420, t) + 0.35 * wL * Math.exp(-t * 45)) * env;
        L = body * 0.85;
        R = body * 0.85;
        break;
      }
      case 'sfx_pop_bubble': {
        const f = 310 + 780 * Math.pow(progress, 0.7);
        phaseA += (2 * Math.PI * f) / safeRate;
        const env = Math.sin(Math.PI * progress) * Math.exp(-t * 5);
        L = Math.sin(phaseA) * env * 0.9;
        R = L;
        break;
      }
      case 'sfx_typewriter_ding': {
        const clack = t < 0.05 ? wL * Math.exp(-t * 90) * 0.55 : 0;
        const tBell = t - 0.08;
        const ding = tBell >= 0 ? bellPartialMix(tBell, 2349.3, [1, 2.02, 3.1], [0.62, 0.25, 0.12], [5.5, 7.5, 10]) : 0;
        L = (clack + ding) * 0.8;
        R = L;
        break;
      }
      case 'sfx_dramatic_boom': {
        const env = Math.min(1, t / 0.01) * Math.exp(-t * 2.5);
        const f = 45 + 115 * Math.exp(-t * 14);
        phaseA += (2 * Math.PI * f) / safeRate;
        lpL = lpL * 0.82 + wL * 0.18;
        lpR = lpR * 0.82 + wR * 0.18;
        L = (Math.sin(phaseA) * 0.7 + lpL * Math.exp(-t * 4.5) * 0.65) * env * 0.92;
        R = (Math.sin(phaseA) * 0.7 + lpR * Math.exp(-t * 4.5) * 0.65) * env * 0.92;
        break;
      }
      case 'sfx_finger_snap': {
        const env = Math.exp(-t * 34);
        hpL = 0.76 * (hpL + wL - prevRawL);
        prevRawL = wL;
        const res = 0.6 * twoPi(2450, t) * Math.exp(-t * 48) + 0.45 * hpL * env;
        L = res * 0.85;
        R = res * 0.85;
        break;
      }
      case 'sfx_attention_stinger': {
        const fSub = 52 + 120 * Math.exp(-t * 20);
        phaseA += (2 * Math.PI * fSub) / safeRate;
        const sub = Math.sin(phaseA) * Math.exp(-t * 4.2) * 0.55;
        const bell = bellPartialMix(t, 1567.98, [1, 2, 2.98], [0.55, 0.25, 0.15], [3.2, 4.8, 7.0]);
        L = (sub + bell) * 0.8;
        R = (sub + bell * 0.98) * 0.8;
        break;
      }
    }

    // Soft attack & release boundary ramp (6ms) for zero clicks
    const rampFrames = Math.min(Math.floor(totalFrames / 4), Math.round(safeRate * 0.006));
    let edgeGain = 1;
    if (i < rampFrames) {
      edgeGain = i / Math.max(1, rampFrames);
    } else if (i >= totalFrames - rampFrames) {
      edgeGain = (totalFrames - 1 - i) / Math.max(1, rampFrames);
    }

    ch0[i] = Math.max(-0.95, Math.min(0.95, L * edgeGain));
    ch1[i] = Math.max(-0.95, Math.min(0.95, R * edgeGain));
  }

  return { ch0, ch1, durationSec };
}

export function generateSfxWaveformPeaks(sfxId: StudioSfxId, barCount = 32): number[] {
  const { ch0 } = generateSfxSamples(sfxId, 16000);
  const count = Math.max(8, barCount);
  const bucketSize = Math.max(1, Math.floor(ch0.length / count));
  const peaks: number[] = [];
  let globalMax = 0.001;
  for (let b = 0; b < count; b++) {
    const start = b * bucketSize;
    const end = b === count - 1 ? ch0.length : Math.min(ch0.length, start + bucketSize);
    let maxVal = 0;
    for (let i = start; i < end; i++) {
      const v = Math.abs(ch0[i]);
      if (v > maxVal) maxVal = v;
    }
    if (maxVal > globalMax) globalMax = maxVal;
    peaks.push(maxVal);
  }
  return peaks.map((p) => Number(Math.max(0.08, Math.min(1, p / globalMax)).toFixed(3)));
}

export function createSfxAudioBuffer(ctx: BaseAudioContext, sfxId: StudioSfxId): AudioBuffer {
  const { ch0, ch1 } = generateSfxSamples(sfxId, ctx.sampleRate);
  const buf = ctx.createBuffer(2, ch0.length, ctx.sampleRate);
  buf.getChannelData(0).set(ch0);
  buf.getChannelData(1).set(ch1);
  return buf;
}

let activePreviewSource: AudioBufferSourceNode | null = null;
let activePreviewCtx: AudioContext | null = null;
let activePreviewTimer: ReturnType<typeof setTimeout> | null = null;

export function stopPreviewSfxSound(): void {
  if (activePreviewTimer) {
    clearTimeout(activePreviewTimer);
    activePreviewTimer = null;
  }
  if (activePreviewSource) {
    try {
      activePreviewSource.stop();
    } catch {}
    try {
      activePreviewSource.disconnect();
    } catch {}
    activePreviewSource = null;
  }
}

export async function previewSfxSound(
  sfxId: StudioSfxId,
  existingCtx?: AudioContext | null,
  onEnded?: () => void
): Promise<void> {
  stopPreviewSfxSound();
  if (typeof window === 'undefined') return;
  const AudioContextCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) return;

  const ctx =
    existingCtx && existingCtx.state !== 'closed'
      ? existingCtx
      : activePreviewCtx && activePreviewCtx.state !== 'closed'
      ? activePreviewCtx
      : (activePreviewCtx = new AudioContextCtor());

  if (ctx.state === 'suspended') {
    await ctx.resume().catch(() => {});
  }

  const buf = createSfxAudioBuffer(ctx, sfxId);
  const gain = ctx.createGain();
  gain.gain.value = 0.72;
  gain.connect(ctx.destination);

  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.connect(gain);
  activePreviewSource = src;

  src.onended = () => {
    if (activePreviewSource === src) {
      activePreviewSource = null;
    }
    try {
      gain.disconnect();
    } catch {}
    onEnded?.();
  };
  src.start();

  activePreviewTimer = setTimeout(() => {
    if (activePreviewSource === src) {
      stopPreviewSfxSound();
      onEnded?.();
    }
  }, Math.ceil((buf.duration + 0.15) * 1000));
}
