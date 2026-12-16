import { ContinuousTimeline, StudioAyahItem, VideoQualityId } from './mobileVideoStudioUtils';
import {
  VoiceEffectPresetId,
  VoiceEffectSegment,
  clampVoicePitchSemitones,
  normalizeVoiceEffectPresetId,
  normalizeVoiceEffectSegments,
} from './studioVoiceEffects';

export type VoiceNoteThemeId =
  | 'sur_photo_clair'
  | 'sur_photo_noir'
  | 'transparent_glass'
  | 'chat_light'
  | 'chat_dark'
  | 'sanctuary_ivory'
  | 'midnight_gold'
  | 'emerald_mosque'
  | 'dawn_rose'
  | 'desert_dune'
  | 'aurora_plum'
  | 'ocean_twilight'
  | 'neon_pulse'
  | 'royal_calligraphy';

export type VoiceNoteCardStyle = 'none' | 'frosted' | 'soft_card';
export type VoiceNotePlayerButtonStyle = 'glass_circle' | 'accent_orb' | 'minimal_pause';
export type VoiceNoteWaveStyle =
  | 'bars'
  | 'dense_eq'
  | 'dots'
  | 'mirror_line'
  | 'blocks'
  | 'mystery_aura'
  | 'ethereal_silk'
  | 'sacred_peaks'
  | 'neon_pulse'
  | 'heartbeat_ecg'
  | 'orbital_rings'
  | 'minimal_thread'
  | 'crimson_spectrum'
  | 'lunar_constellation'
  | 'velvet_bars'
  | 'sound_horizon'
  | 'led_vu_meter'
  | 'mystic_pendulum';
export type VoiceNoteFontStyle = 'modern' | 'serif' | 'rounded';
export type VoiceNoteLayoutStyle = 'classic' | 'centered_minimal' | 'compact_bottom' | 'editorial_hero';
export type VoiceNoteAudioSource = 'phone' | 'quran';
export type VoiceNoteQuranDisplayMode = 'verses' | 'custom_message';
export type VoiceNoteBackdropMode = 'auto' | 'media' | 'theme';
export type VoiceNoteLongTextMode = 'auto_pages' | 'scroll' | 'static';
export type VoiceNoteTextPosition = 'center' | 'top' | 'bottom';
export type VoiceNoteTextDiscretion = 'discreet' | 'normal' | 'large';

export interface VoiceNoteThemePreset {
  id: VoiceNoteThemeId;
  name: string;
  subtitle: string;
  isPhotoBackdrop?: boolean;
  bgColor: string;
  bgGradientTo?: string;
  radialGlowColor?: string;
  headerColor: string;
  messageColor: string;
  defaultAccentColor: string;
  unplayedWaveColor: string;
  speedPillBg: string;
  speedPillText: string;
  timerColor: string;
  transcriptColor: string;
  footerColor: string;
  frostedBgColor: string;
  softCardBgColor: string;
  neonGlow?: boolean;
  isDark: boolean;
}

export const VOICE_NOTE_THEMES: VoiceNoteThemePreset[] = [
  {
    id: 'sur_photo_clair',
    name: 'Sur Photo • Blanc Pur',
    subtitle: 'Texte & onde flottants directement sur photo/vidéo, sans contour',
    isPhotoBackdrop: true,
    bgColor: '#0F172A',
    headerColor: 'rgba(255, 255, 255, 0.78)',
    messageColor: '#FFFFFF',
    defaultAccentColor: '#FACC15',
    unplayedWaveColor: 'rgba(255, 255, 255, 0.36)',
    speedPillBg: 'rgba(15, 23, 42, 0.45)',
    speedPillText: '#FFFFFF',
    timerColor: 'rgba(255, 255, 255, 0.92)',
    transcriptColor: 'rgba(255, 255, 255, 0.86)',
    footerColor: 'rgba(255, 255, 255, 0.75)',
    frostedBgColor: 'rgba(12, 18, 30, 0.42)',
    softCardBgColor: 'rgba(15, 23, 42, 0.84)',
    isDark: true,
  },
  {
    id: 'sur_photo_noir',
    name: 'Sur Photo • Encre Noire',
    subtitle: 'Texte noir épuré sur fonds clairs ou ivoire, sans contour',
    isPhotoBackdrop: true,
    bgColor: '#F8FAFC',
    headerColor: 'rgba(17, 24, 39, 0.62)',
    messageColor: '#111827',
    defaultAccentColor: '#D97706',
    unplayedWaveColor: 'rgba(17, 24, 39, 0.24)',
    speedPillBg: 'rgba(255, 255, 255, 0.68)',
    speedPillText: '#111827',
    timerColor: '#1F2937',
    transcriptColor: '#1F2937',
    footerColor: 'rgba(17, 24, 39, 0.65)',
    frostedBgColor: 'rgba(255, 255, 255, 0.46)',
    softCardBgColor: 'rgba(255, 255, 255, 0.92)',
    isDark: false,
  },
  {
    id: 'transparent_glass',
    name: 'Sur Photo • Or & Lumière',
    subtitle: 'Libre sans cadre blanc sur vos photos & vidéos',
    isPhotoBackdrop: true,
    bgColor: '#111827',
    headerColor: 'rgba(253, 230, 138, 0.86)',
    messageColor: '#FFFBEB',
    defaultAccentColor: '#F59E0B',
    unplayedWaveColor: 'rgba(255, 255, 255, 0.34)',
    speedPillBg: 'rgba(17, 24, 39, 0.48)',
    speedPillText: '#FEF3C7',
    timerColor: '#FEF3C7',
    transcriptColor: 'rgba(255, 255, 255, 0.85)',
    footerColor: 'rgba(253, 230, 138, 0.78)',
    frostedBgColor: 'rgba(15, 23, 42, 0.44)',
    softCardBgColor: 'rgba(17, 24, 39, 0.86)',
    isDark: true,
  },
  {
    id: 'chat_light',
    name: 'Message Clair',
    subtitle: 'Fond blanc pur & onde dorée style note vocale',
    bgColor: '#FFFFFF',
    headerColor: '#8E8E93',
    messageColor: '#111827',
    defaultAccentColor: '#FACC15',
    unplayedWaveColor: '#E5E7EB',
    speedPillBg: '#F3F4F6',
    speedPillText: '#374151',
    timerColor: '#374151',
    transcriptColor: '#374151',
    footerColor: '#8E8E93',
    frostedBgColor: 'rgba(243, 244, 246, 0.65)',
    softCardBgColor: '#F9FAFB',
    isDark: false,
  },
  {
    id: 'chat_dark',
    name: 'Message Sombre',
    subtitle: 'Mode nuit minimaliste & onde lumineuse',
    bgColor: '#0F1115',
    headerColor: '#9CA3AF',
    messageColor: '#F9FAFB',
    defaultAccentColor: '#FACC15',
    unplayedWaveColor: 'rgba(255, 255, 255, 0.22)',
    speedPillBg: 'rgba(255, 255, 255, 0.12)',
    speedPillText: '#E5E7EB',
    timerColor: '#D1D5DB',
    transcriptColor: '#E5E7EB',
    footerColor: '#9CA3AF',
    frostedBgColor: 'rgba(255, 255, 255, 0.08)',
    softCardBgColor: '#181B22',
    isDark: true,
  },
  {
    id: 'sanctuary_ivory',
    name: 'Ivoire Sanctuaire',
    subtitle: 'Papier ivoire chaleureux & vert émeraude',
    bgColor: '#F6F3EB',
    bgGradientTo: '#EAE4D5',
    radialGlowColor: 'rgba(255, 255, 255, 0.6)',
    headerColor: '#6B716D',
    messageColor: '#1F2421',
    defaultAccentColor: '#1B573E',
    unplayedWaveColor: '#CFC9BB',
    speedPillBg: '#E6E2D8',
    speedPillText: '#1F2421',
    timerColor: '#3A413D',
    transcriptColor: '#1B573E',
    footerColor: '#6B716D',
    frostedBgColor: 'rgba(255, 255, 255, 0.5)',
    softCardBgColor: '#FFFFFF',
    isDark: false,
  },
  {
    id: 'midnight_gold',
    name: 'Nuit Dorée',
    subtitle: 'Bleu nuit profond & or royal',
    bgColor: '#0B1320',
    bgGradientTo: '#060A12',
    radialGlowColor: 'rgba(245, 158, 11, 0.12)',
    headerColor: '#94A3B8',
    messageColor: '#F8FAFC',
    defaultAccentColor: '#F59E0B',
    unplayedWaveColor: 'rgba(248, 250, 252, 0.22)',
    speedPillBg: 'rgba(245, 158, 11, 0.18)',
    speedPillText: '#FDE68A',
    timerColor: '#CBD5E1',
    transcriptColor: '#FDE68A',
    footerColor: '#94A3B8',
    frostedBgColor: 'rgba(15, 23, 42, 0.55)',
    softCardBgColor: '#111C2E',
    isDark: true,
  },
  {
    id: 'emerald_mosque',
    name: 'Émeraude Royale',
    subtitle: 'Dégradé vert mosquée & or champagne',
    bgColor: '#0D3B2B',
    bgGradientTo: '#061D15',
    radialGlowColor: 'rgba(16, 185, 129, 0.16)',
    headerColor: '#A7F3D0',
    messageColor: '#ECFDF5',
    defaultAccentColor: '#FBBF24',
    unplayedWaveColor: 'rgba(236, 253, 245, 0.24)',
    speedPillBg: 'rgba(251, 191, 36, 0.18)',
    speedPillText: '#FDE68A',
    timerColor: '#D1FAE5',
    transcriptColor: '#A7F3D0',
    footerColor: '#6EE7B7',
    frostedBgColor: 'rgba(6, 78, 59, 0.45)',
    softCardBgColor: '#0A2E22',
    isDark: true,
  },
  {
    id: 'dawn_rose',
    name: 'Aube Nacrée',
    subtitle: 'Dégradé aube rosée douce & bordeaux profond',
    bgColor: '#FDF2F4',
    bgGradientTo: '#F5DCE0',
    radialGlowColor: 'rgba(255, 255, 255, 0.65)',
    headerColor: '#9D6B75',
    messageColor: '#3B1822',
    defaultAccentColor: '#BE185D',
    unplayedWaveColor: 'rgba(157, 107, 117, 0.28)',
    speedPillBg: 'rgba(190, 24, 93, 0.1)',
    speedPillText: '#9D174D',
    timerColor: '#6B2D3E',
    transcriptColor: '#9D174D',
    footerColor: '#9D6B75',
    frostedBgColor: 'rgba(255, 255, 255, 0.55)',
    softCardBgColor: '#FFF9FA',
    isDark: false,
  },
  {
    id: 'desert_dune',
    name: 'Sable & Ambre',
    subtitle: 'Ton désert chaleureux & ambre brûlé',
    bgColor: '#F3E7D3',
    bgGradientTo: '#E4CEAE',
    radialGlowColor: 'rgba(255, 250, 240, 0.55)',
    headerColor: '#8C6D4F',
    messageColor: '#3D2714',
    defaultAccentColor: '#C2410C',
    unplayedWaveColor: 'rgba(61, 39, 20, 0.22)',
    speedPillBg: 'rgba(194, 65, 12, 0.12)',
    speedPillText: '#9A3412',
    timerColor: '#5C3D22',
    transcriptColor: '#9A3412',
    footerColor: '#8C6D4F',
    frostedBgColor: 'rgba(255, 248, 238, 0.52)',
    softCardBgColor: '#FBF5EC',
    isDark: false,
  },
  {
    id: 'aurora_plum',
    name: 'Nuit Boréale',
    subtitle: 'Prune cosmique & onde lavande céleste',
    bgColor: '#1A102B',
    bgGradientTo: '#0D0818',
    radialGlowColor: 'rgba(167, 139, 250, 0.18)',
    headerColor: '#C4B5FD',
    messageColor: '#F5F3FF',
    defaultAccentColor: '#38BDF8',
    unplayedWaveColor: 'rgba(245, 243, 255, 0.22)',
    speedPillBg: 'rgba(56, 189, 248, 0.18)',
    speedPillText: '#BAE6FD',
    timerColor: '#DDD6FE',
    transcriptColor: '#C4B5FD',
    footerColor: '#A78BFA',
    frostedBgColor: 'rgba(46, 16, 101, 0.45)',
    softCardBgColor: '#23163B',
    isDark: true,
  },
  {
    id: 'ocean_twilight',
    name: 'Océan Serein',
    subtitle: 'Crépuscule bleu sarcelle & onde turquoise',
    bgColor: '#0A2533',
    bgGradientTo: '#05151E',
    radialGlowColor: 'rgba(45, 212, 191, 0.15)',
    headerColor: '#99F6E4',
    messageColor: '#F0FDFA',
    defaultAccentColor: '#2DD4BF',
    unplayedWaveColor: 'rgba(240, 253, 250, 0.22)',
    speedPillBg: 'rgba(45, 212, 191, 0.16)',
    speedPillText: '#99F6E4',
    timerColor: '#CCFBF1',
    transcriptColor: '#99F6E4',
    footerColor: '#5EEAD4',
    frostedBgColor: 'rgba(15, 48, 66, 0.5)',
    softCardBgColor: '#0F3042',
    isDark: true,
  },
  {
    id: 'neon_pulse',
    name: 'Lueur Néon',
    subtitle: 'Noir absolu & halo lumineux sur l’onde',
    bgColor: '#050507',
    bgGradientTo: '#090910',
    radialGlowColor: 'rgba(16, 185, 129, 0.14)',
    headerColor: '#9CA3AF',
    messageColor: '#FFFFFF',
    defaultAccentColor: '#10B981',
    unplayedWaveColor: 'rgba(255, 255, 255, 0.18)',
    speedPillBg: 'rgba(255, 255, 255, 0.1)',
    speedPillText: '#FFFFFF',
    timerColor: '#E5E7EB',
    transcriptColor: '#D1D5DB',
    footerColor: '#9CA3AF',
    frostedBgColor: 'rgba(20, 20, 28, 0.55)',
    softCardBgColor: '#111116',
    neonGlow: true,
    isDark: true,
  },
  {
    id: 'royal_calligraphy',
    name: 'Parchemin Doré',
    subtitle: 'Parchemin crème & écriture calligraphique',
    bgColor: '#FAF5E8',
    bgGradientTo: '#EFE4CA',
    radialGlowColor: 'rgba(255, 252, 244, 0.7)',
    headerColor: '#92794A',
    messageColor: '#2B2110',
    defaultAccentColor: '#B45309',
    unplayedWaveColor: 'rgba(146, 121, 74, 0.26)',
    speedPillBg: 'rgba(180, 83, 9, 0.1)',
    speedPillText: '#92400E',
    timerColor: '#4A391C',
    transcriptColor: '#78350F',
    footerColor: '#92794A',
    frostedBgColor: 'rgba(255, 251, 240, 0.55)',
    softCardBgColor: '#FFFDF7',
    isDark: false,
  },
];

export const VOICE_NOTE_ACCENT_SWATCHES: Array<{ label: string; hex: string }> = [
  { label: 'Jaune Solaire', hex: '#FACC15' },
  { label: 'Or Ambre', hex: '#F59E0B' },
  { label: 'Émeraude', hex: '#10B981' },
  { label: 'Vert Sanctuaire', hex: '#1B573E' },
  { label: 'Turquoise', hex: '#2DD4BF' },
  { label: 'Bleu Ciel', hex: '#38BDF8' },
  { label: 'Violet', hex: '#8B5CF6' },
  { label: 'Rose', hex: '#EC4899' },
  { label: 'Blanc Pur', hex: '#FFFFFF' },
  { label: 'Noir Profond', hex: '#111827' },
];

export const VOICE_NOTE_CARD_STYLES: Array<{
  id: VoiceNoteCardStyle;
  label: string;
}> = [
  { id: 'none', label: 'Sans contour' },
  { id: 'frosted', label: 'Verre léger' },
  { id: 'soft_card', label: 'Carte unie' },
];

export const VOICE_NOTE_PLAYER_BUTTON_STYLES: Array<{
  id: VoiceNotePlayerButtonStyle;
  label: string;
}> = [
  { id: 'glass_circle', label: 'Bouton Verre' },
  { id: 'accent_orb', label: 'Bouton Plein' },
  { id: 'minimal_pause', label: 'Icône seule' },
];

export const VOICE_NOTE_WAVE_STYLES: Array<{
  id: VoiceNoteWaveStyle;
  label: string;
  tag?: string;
}> = [
  { id: 'bars', label: 'Barres' },
  { id: 'dense_eq', label: 'Égaliseur' },
  { id: 'velvet_bars', label: 'Velours', tag: 'Studio' },
  { id: 'led_vu_meter', label: 'VU-Mètre', tag: 'Studio' },
  { id: 'dots', label: 'Perles' },
  { id: 'mirror_line', label: 'Miroir' },
  { id: 'blocks', label: 'Blocs' },
  { id: 'mystery_aura', label: 'Aura Mystère', tag: 'Mystérieux' },
  { id: 'ethereal_silk', label: 'Brume Éthérée', tag: 'Mystérieux' },
  { id: 'crimson_spectrum', label: 'Spectre Vague', tag: 'Mystérieux' },
  { id: 'sound_horizon', label: 'Horizon Ombre', tag: 'Mystérieux' },
  { id: 'lunar_constellation', label: 'Constellation', tag: 'Mystérieux' },
  { id: 'mystic_pendulum', label: 'Souffle Profond', tag: 'Mystérieux' },
  { id: 'sacred_peaks', label: 'Pics Sacrés', tag: 'Mystérieux' },
  { id: 'heartbeat_ecg', label: 'Battement', tag: 'Mystérieux' },
  { id: 'orbital_rings', label: 'Éclipse', tag: 'Mystérieux' },
  { id: 'neon_pulse', label: 'Néon Halo' },
  { id: 'minimal_thread', label: 'Fil Cinéma' },
];

export const VOICE_NOTE_FONT_STYLES: Array<{
  id: VoiceNoteFontStyle;
  label: string;
}> = [
  { id: 'modern', label: 'Moderne' },
  { id: 'serif', label: 'Éditorial' },
  { id: 'rounded', label: 'Douce' },
];

export const VOICE_NOTE_LAYOUT_STYLES: Array<{
  id: VoiceNoteLayoutStyle;
  label: string;
}> = [
  { id: 'classic', label: 'Classique' },
  { id: 'centered_minimal', label: 'Minimal' },
  { id: 'compact_bottom', label: 'Bas (Reels)' },
  { id: 'editorial_hero', label: 'Éditorial' },
];

export const VOICE_NOTE_MESSAGE_PRESETS: Array<{ label: string; text: string }> = [
  {
    label: 'Rappel Coran',
    text: '« Assez de musique pour aujourd’hui écoute un peu de coran et apaise ton cœur ! »',
  },
  {
    label: 'Sérénité du cœur',
    text: '« N’est-ce point par l’évocation d’Allah que se tranquillisent les cœurs ? »',
  },
  {
    label: 'Pause spirituelle',
    text: '« Prends une minute loin du bruit, respire et écoute la Parole d’Allah. »',
  },
];

export interface VoiceNoteConfig {
  audioSource: VoiceNoteAudioSource;
  quranDisplayMode: VoiceNoteQuranDisplayMode;
  backdropMode: VoiceNoteBackdropMode;
  showQuranArabic: boolean;
  showQuranPhonetics: boolean;
  showQuranFrench: boolean;
  headerLabel: string;
  messageText: string;
  longTextMode: VoiceNoteLongTextMode;
  textPosition: VoiceNoteTextPosition;
  textDiscretion: VoiceNoteTextDiscretion;
  transcriptLabel: string;
  footerLabel: string;
  themeId: VoiceNoteThemeId;
  cardStyle: VoiceNoteCardStyle;
  waveStyle: VoiceNoteWaveStyle;
  fontStyle: VoiceNoteFontStyle;
  layoutStyle: VoiceNoteLayoutStyle;
  accentColor: string;
  showSpeedBadge: boolean;
  showTranscriptLabel: boolean;
  showPlayerChrome: boolean;
  playerButtonStyle?: VoiceNotePlayerButtonStyle;
  voiceEffectId: VoiceEffectPresetId;
  voicePitchSemitones: number | null;
  voiceEffectSegments: VoiceEffectSegment[];
}

export const DEFAULT_VOICE_NOTE_CONFIG: VoiceNoteConfig = {
  audioSource: 'phone',
  quranDisplayMode: 'verses',
  backdropMode: 'auto',
  showQuranArabic: true,
  showQuranPhonetics: true,
  showQuranFrench: true,
  headerLabel: 'TODAY',
  messageText: '« Assez de musique pour aujourd’hui écoute un peu de coran et apaise ton cœur ! »',
  longTextMode: 'auto_pages',
  textPosition: 'center',
  textDiscretion: 'normal',
  transcriptLabel: 'Show transcript',
  footerLabel: '',
  themeId: 'sur_photo_clair',
  cardStyle: 'none',
  waveStyle: 'bars',
  fontStyle: 'modern',
  layoutStyle: 'classic',
  accentColor: '#FACC15',
  showSpeedBadge: true,
  showTranscriptLabel: true,
  showPlayerChrome: true,
  playerButtonStyle: 'glass_circle',
  voiceEffectId: 'original',
  voicePitchSemitones: null,
  voiceEffectSegments: [],
};

export interface ImportedVoiceAudioItem {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  durationSec: number;
  createdAt: number;
  peaks: number[];
  buffer: AudioBuffer;
}

export interface VoiceAudioInterval {
  id: string;
  startSec: number;
  endSec: number;
}

export function createVoiceAudioIntervalId(): string {
  return `iv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Formats seconds cleanly as M:SS or H:MM:SS (e.g. 0:15, 2:08).
 */
export function parseTimeInputToSeconds(raw: string): number | null {
  const trimmed = (raw || '').trim();
  if (!trimmed) return null;
  if (/^\d+(\.\d+)?$/.test(trimmed)) {
    const val = Number(trimmed);
    return Number.isFinite(val) && val >= 0 ? val : null;
  }
  const parts = trimmed.split(':').map((p) => Number(p.trim()));
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return null;
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  return null;
}

export function normalizeVoiceAudioIntervals(
  intervals: VoiceAudioInterval[] | undefined,
  totalAudioSec: number
): VoiceAudioInterval[] {
  const safeTotal = Number.isFinite(totalAudioSec) && totalAudioSec > 0 ? totalAudioSec : 0;
  if (safeTotal <= 0) return [];
  const minSpan = Math.min(0.5, safeTotal);

  if (!Array.isArray(intervals) || intervals.length === 0) {
    return [{ id: 'iv_full', startSec: 0, endSec: Number(safeTotal.toFixed(2)) }];
  }

  const out: VoiceAudioInterval[] = [];
  for (let i = 0; i < intervals.length; i++) {
    const raw = intervals[i];
    if (!raw) continue;
    let s = Number.isFinite(raw.startSec) ? Math.max(0, Math.min(safeTotal - minSpan, raw.startSec)) : 0;
    let e = Number.isFinite(raw.endSec) ? Math.max(s + minSpan, Math.min(safeTotal, raw.endSec)) : safeTotal;
    if (e - s < minSpan) {
      e = Math.min(safeTotal, s + minSpan);
      s = Math.max(0, e - minSpan);
    }
    out.push({
      id: raw.id || `iv_${i + 1}`,
      startSec: Number(s.toFixed(2)),
      endSec: Number(e.toFixed(2)),
    });
  }

  return out.length > 0
    ? out
    : [{ id: 'iv_full', startSec: 0, endSec: Number(safeTotal.toFixed(2)) }];
}

export function isFullAudioIntervalSelection(
  intervals: VoiceAudioInterval[] | undefined,
  totalAudioSec: number
): boolean {
  if (!intervals || intervals.length === 0) return true;
  if (intervals.length > 1) return false;
  const iv = intervals[0];
  return iv.startSec <= 0.15 && Math.abs(iv.endSec - totalAudioSec) <= 0.25;
}

export function suggestNextVoiceAudioInterval(
  existing: VoiceAudioInterval[],
  totalAudioSec: number
): VoiceAudioInterval {
  const safeTotal = Math.max(0.5, totalAudioSec || 1);
  const norm = normalizeVoiceAudioIntervals(existing, safeTotal);
  const lastEnd = norm.length > 0 ? norm[norm.length - 1].endSec : 0;
  if (lastEnd + 1 < safeTotal) {
    const startSec = Number(lastEnd.toFixed(2));
    const endSec = Number(Math.min(safeTotal, startSec + Math.min(20, safeTotal - startSec)).toFixed(2));
    return { id: createVoiceAudioIntervalId(), startSec, endSec };
  }
  const span = Math.min(15, safeTotal * 0.5);
  return {
    id: createVoiceAudioIntervalId(),
    startSec: 0,
    endSec: Number(Math.max(0.5, span).toFixed(2)),
  };
}

export interface SlicedSequenceResult {
  decodedItems: Array<{
    ayahNum: number;
    buffer: AudioBuffer | null;
    trimStartSec: number;
    effectiveDurationSec: number;
  }>;
  timeline: ContinuousTimeline;
  ayahs: StudioAyahItem[];
}

/**
 * Slices a sequence of audio buffers (single phone audio OR multi-verse Quran recitation)
 * according to one or more user-selected raw time intervals [startSec, endSec].
 */
export function sliceDecodedSequenceByTimeIntervals(
  decoded: Array<{
    ayahNum: number;
    buffer: AudioBuffer | null;
    trimStartSec: number;
    effectiveDurationSec: number;
  }>,
  baseAyahs: StudioAyahItem[] | undefined,
  intervals: VoiceAudioInterval[] | undefined,
  paceMultiplier: number = 1
): SlicedSequenceResult {
  const safeRate = Math.max(0.5, Math.min(2.0, paceMultiplier || 1));
  if (!decoded || decoded.length === 0) {
    return {
      decodedItems: [],
      timeline: { segments: [], totalDurationSec: 0 },
      ayahs: [],
    };
  }

  // Compute raw cumulative spans for each buffer item
  const rawSpans: Array<{ start: number; end: number; dur: number }> = [];
  let rawCursor = 0;
  for (let i = 0; i < decoded.length; i++) {
    const d = decoded[i];
    const dur =
      d.effectiveDurationSec > 0
        ? d.effectiveDurationSec
        : d.buffer?.duration && d.buffer.duration > 0
        ? d.buffer.duration
        : 4;
    rawSpans.push({ start: rawCursor, end: rawCursor + dur, dur });
    rawCursor += dur;
  }

  const totalRawSec = rawCursor;
  const activeIntervals = normalizeVoiceAudioIntervals(intervals, totalRawSec);

  const outDecoded: SlicedSequenceResult['decodedItems'] = [];
  const outSegments: ContinuousTimeline['segments'] = [];
  const outAyahs: StudioAyahItem[] = [];
  let timelineCursorSec = 0;

  for (const iv of activeIntervals) {
    for (let i = 0; i < decoded.length; i++) {
      const span = rawSpans[i];
      const overlapStart = Math.max(iv.startSec, span.start);
      const overlapEnd = Math.min(iv.endSec, span.end);
      const overlapDur = overlapEnd - overlapStart;

      if (overlapDur <= 0.05) continue;

      const localOffset = overlapStart - span.start;
      const src = decoded[i];
      const segDur = Number((overlapDur / safeRate).toFixed(3));

      outDecoded.push({
        ayahNum: src.ayahNum,
        buffer: src.buffer,
        trimStartSec: Number(((src.trimStartSec || 0) + localOffset).toFixed(3)),
        effectiveDurationSec: Number(overlapDur.toFixed(3)),
      });

      outSegments.push({
        index: outSegments.length,
        ayahNum: src.ayahNum,
        startSec: Number(timelineCursorSec.toFixed(3)),
        endSec: Number((timelineCursorSec + segDur).toFixed(3)),
        durationSec: segDur,
      });

      if (baseAyahs && baseAyahs[i]) {
        outAyahs.push(baseAyahs[i]);
      } else {
        outAyahs.push({
          num: src.ayahNum || outSegments.length,
          ar: '',
          tr: '',
          fr: '',
        });
      }

      timelineCursorSec += segDur;
    }
  }

  return {
    decodedItems: outDecoded,
    timeline: {
      segments: outSegments,
      totalDurationSec: Number(timelineCursorSec.toFixed(3)),
    },
    ayahs: outAyahs,
  };
}

export function normalizeVoiceNoteConfig(
  raw?: Partial<VoiceNoteConfig> | null
): VoiceNoteConfig {
  const merged = {
    ...DEFAULT_VOICE_NOTE_CONFIG,
    ...(raw || {}),
  };
  const validTheme = VOICE_NOTE_THEMES.some((t) => t.id === merged.themeId)
    ? merged.themeId
    : DEFAULT_VOICE_NOTE_CONFIG.themeId;
  const validCard: VoiceNoteCardStyle =
    merged.cardStyle === 'none' ||
    merged.cardStyle === 'frosted' ||
    merged.cardStyle === 'soft_card'
      ? merged.cardStyle
      : 'none';
  const validWave: VoiceNoteWaveStyle = VOICE_NOTE_WAVE_STYLES.some(
    (ws) => ws.id === merged.waveStyle
  )
    ? (merged.waveStyle as VoiceNoteWaveStyle)
    : 'bars';
  const validFont: VoiceNoteFontStyle =
    merged.fontStyle === 'modern' ||
    merged.fontStyle === 'serif' ||
    merged.fontStyle === 'rounded'
      ? merged.fontStyle
      : 'modern';
  const validLayout: VoiceNoteLayoutStyle =
    merged.layoutStyle === 'classic' ||
    merged.layoutStyle === 'centered_minimal' ||
    merged.layoutStyle === 'compact_bottom' ||
    merged.layoutStyle === 'editorial_hero'
      ? merged.layoutStyle
      : 'classic';

  const validBackdropMode: VoiceNoteBackdropMode =
    merged.backdropMode === 'media' || merged.backdropMode === 'theme'
      ? merged.backdropMode
      : 'auto';

  const validLongTextMode: VoiceNoteLongTextMode =
    merged.longTextMode === 'scroll' || merged.longTextMode === 'static'
      ? merged.longTextMode
      : 'auto_pages';

  const validTextPosition: VoiceNoteTextPosition =
    merged.textPosition === 'top' || merged.textPosition === 'bottom'
      ? merged.textPosition
      : 'center';

  const validTextDiscretion: VoiceNoteTextDiscretion =
    merged.textDiscretion === 'discreet' || merged.textDiscretion === 'large'
      ? merged.textDiscretion
      : 'normal';

  return {
    ...merged,
    audioSource: merged.audioSource === 'quran' ? 'quran' : 'phone',
    quranDisplayMode:
      merged.quranDisplayMode === 'custom_message' ? 'custom_message' : 'verses',
    backdropMode: validBackdropMode,
    longTextMode: validLongTextMode,
    textPosition: validTextPosition,
    textDiscretion: validTextDiscretion,
    showQuranArabic: merged.showQuranArabic !== false,
    showQuranPhonetics: merged.showQuranPhonetics !== false,
    showQuranFrench: merged.showQuranFrench !== false,
    themeId: validTheme,
    cardStyle: validCard,
    waveStyle: validWave,
    fontStyle: validFont,
    layoutStyle: validLayout,
    showPlayerChrome: merged.showPlayerChrome !== false,
    playerButtonStyle:
      merged.playerButtonStyle === 'accent_orb' ||
      merged.playerButtonStyle === 'minimal_pause'
        ? merged.playerButtonStyle
        : 'glass_circle',
    voiceEffectId: normalizeVoiceEffectPresetId(merged.voiceEffectId),
    voicePitchSemitones:
      typeof merged.voicePitchSemitones === 'number' &&
      Number.isFinite(merged.voicePitchSemitones)
        ? clampVoicePitchSemitones(merged.voicePitchSemitones)
        : null,
    voiceEffectSegments: normalizeVoiceEffectSegments(merged.voiceEffectSegments),
  };
}

export interface TimedTextPage {
  lines: string[];
  startSec: number;
  endSec: number;
  pageIndex: number;
  totalPages: number;
}

function wrapParagraphWords(
  text: string,
  maxWidth: number,
  measureWidth: (s: string) => number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = '';

  const pushOversizedWord = (word: string) => {
    let chunk = '';
    for (const ch of word) {
      const candidate = chunk + ch;
      if (chunk && measureWidth(candidate) > maxWidth) {
        lines.push(chunk);
        chunk = ch;
      } else {
        chunk = candidate;
      }
    }
    if (chunk) current = chunk;
  };

  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (measureWidth(candidate) <= maxWidth) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        current = '';
      }
      if (measureWidth(w) <= maxWidth) {
        current = w;
      } else {
        pushOversizedWord(w);
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Wraps arbitrary-length text (supporting explicit newlines and long unbroken tokens)
 * into clean lines constrained by `maxWidth`.
 */
export function wrapUnlimitedVideoTextLines(
  rawText: string,
  maxWidth: number,
  measureWidth: (s: string) => number
): string[] {
  const safeW = Math.max(40, maxWidth);
  const paragraphs = String(rawText || '')
    .replace(/\r\n/g, '\n')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const allLines: string[] = [];
  for (const p of paragraphs) {
    const pLines = wrapParagraphWords(p, safeW, measureWidth);
    allLines.push(...pLines);
  }
  return allLines;
}

/**
 * Splits unlimited-length text into readable, sentence-respecting pages
 * distributed proportionally across `totalDurationSec`.
 */
export function splitLongTextIntoTimedPages(
  rawText: string,
  maxWidth: number,
  measureWidth: (s: string) => number,
  maxLinesPerPage: number,
  totalDurationSec: number
): TimedTextPage[] {
  const clean = String(rawText || '').trim();
  if (!clean) return [];
  const safeMaxLines = Math.max(1, Math.floor(maxLinesPerPage || 3));
  const safeTotalDur = Math.max(0.5, totalDurationSec || 12);

  // Split by paragraphs first, then sentences while keeping punctuation attached
  const paragraphs = clean
    .replace(/\r\n/g, '\n')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const sentenceUnits: string[] = [];
  for (const p of paragraphs) {
    const parts = p
      .split(/(?<=[.!?؟۔;:])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length > 0) {
      sentenceUnits.push(...parts);
    }
  }

  const rawPages: string[][] = [];
  let currentLines: string[] = [];

  for (const unit of sentenceUnits) {
    const unitLines = wrapParagraphWords(unit, Math.max(40, maxWidth), measureWidth);
    if (unitLines.length === 0) continue;

    if (unitLines.length > safeMaxLines) {
      if (currentLines.length > 0) {
        rawPages.push(currentLines);
        currentLines = [];
      }
      for (let i = 0; i < unitLines.length; i += safeMaxLines) {
        const slice = unitLines.slice(i, i + safeMaxLines);
        if (slice.length === safeMaxLines) {
          rawPages.push(slice);
        } else {
          currentLines = slice;
        }
      }
      continue;
    }

    if (currentLines.length + unitLines.length <= safeMaxLines) {
      currentLines.push(...unitLines);
    } else {
      if (currentLines.length > 0) {
        rawPages.push(currentLines);
      }
      currentLines = [...unitLines];
    }
  }
  if (currentLines.length > 0) {
    rawPages.push(currentLines);
  }

  if (rawPages.length === 0) return [];

  const weights = rawPages.map((lines) =>
    Math.max(12, lines.join(' ').length)
  );
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const totalPages = rawPages.length;

  let cursorSec = 0;
  return rawPages.map((lines, idx) => {
    const dur =
      idx === totalPages - 1
        ? Math.max(0.2, safeTotalDur - cursorSec)
        : (weights[idx] / totalWeight) * safeTotalDur;
    const startSec = cursorSec;
    const endSec = startSec + dur;
    cursorSec = endSec;
    return {
      lines,
      startSec,
      endSec,
      pageIndex: idx,
      totalPages,
    };
  });
}

export function resolvePagedTextFrame(
  pages: TimedTextPage[],
  currentSec: number
): { activePage: TimedTextPage | null; alpha: number } {
  if (!pages || pages.length === 0) {
    return { activePage: null, alpha: 1 };
  }
  if (pages.length === 1) {
    return { activePage: pages[0], alpha: 1 };
  }
  const safeSec = Math.max(0, currentSec);
  let active = pages[pages.length - 1];
  for (let i = 0; i < pages.length; i++) {
    if (safeSec < pages[i].endSec - 0.001 || i === pages.length - 1) {
      active = pages[i];
      break;
    }
  }
  const segDur = Math.max(0.2, active.endSec - active.startSec);
  const localT = Math.max(0, Math.min(segDur, safeSec - active.startSec));
  const fadeWindow = Math.min(0.32, segDur * 0.18);
  let alpha = 1;
  if (fadeWindow > 0.02) {
    if (active.pageIndex > 0 && localT < fadeWindow) {
      const t = localT / fadeWindow;
      alpha = 0.15 + 0.85 * (t * t * (3 - 2 * t));
    } else if (active.pageIndex < active.totalPages - 1 && segDur - localT < fadeWindow) {
      const t = (segDur - localT) / fadeWindow;
      alpha = 0.15 + 0.85 * (t * t * (3 - 2 * t));
    }
  }
  return { activePage: active, alpha };
}

export function getVoiceNoteThemePreset(themeId?: string | null): VoiceNoteThemePreset {
  return VOICE_NOTE_THEMES.find((t) => t.id === themeId) || VOICE_NOTE_THEMES[0];
}

export function isVoiceNotePhotoTheme(themeId?: string | null): boolean {
  const theme = getVoiceNoteThemePreset(themeId);
  return Boolean(theme.isPhotoBackdrop);
}

/**
 * Resolves the active verse & index at `currentSec` for Quran-backed voice notes.
 */
export function resolveActiveQuranVoiceVerse(
  quranAyahs: StudioAyahItem[] | undefined,
  timeline: ContinuousTimeline | undefined,
  currentSec: number
): { ayah: StudioAyahItem | null; segIndex: number } {
  if (!quranAyahs || quranAyahs.length === 0) {
    return { ayah: null, segIndex: 0 };
  }
  const segs = timeline?.segments || [];
  if (segs.length === 0) {
    return { ayah: quranAyahs[0], segIndex: 0 };
  }
  let activeIdx = 0;
  for (let i = 0; i < segs.length; i++) {
    if (currentSec >= segs[i].startSec - 0.001) {
      activeIdx = i;
    } else {
      break;
    }
  }
  const ayah = quranAyahs[Math.min(activeIdx, quranAyahs.length - 1)] || quranAyahs[0];
  return { ayah, segIndex: activeIdx };
}

/**
 * Formats seconds like a voice memo clock (`0:01`, `0:39`, `1:05`, `1:02:05`).
 */
export function formatVoiceNoteElapsedTime(totalSec: number): string {
  if (!Number.isFinite(totalSec) || totalSec < 0) return '0:00';
  const rounded = Math.floor(totalSec);
  const hours = Math.floor(rounded / 3600);
  const mins = Math.floor((rounded % 3600) / 60);
  const secs = rounded % 60;
  if (hours > 0) {
    return `${hours}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * Extracts normalized [0.14 .. 1.0] waveform peaks from raw PCM samples
 * with percentile dynamic range expansion so natural vocal rises and pauses stay expressive.
 */
export function extractWaveformPeaksFromChannelData(
  channelData: Float32Array | number[],
  barCount: number = 160
): number[] {
  const safeCount = Math.max(8, Math.min(240, Math.round(barCount) || 160));
  const len = channelData?.length || 0;
  if (len === 0) {
    return Array.from({ length: safeCount }, () => 0.25);
  }

  const rawRms: number[] = new Array(safeCount).fill(0);
  const blockSize = Math.max(1, len / safeCount);
  let maxVal = 0.0001;

  for (let i = 0; i < safeCount; i++) {
    const start = Math.floor(i * blockSize);
    const end = Math.min(len, Math.max(start + 1, Math.floor((i + 1) * blockSize)));
    const span = end - start;
    const step = Math.max(1, Math.floor(span / 160));
    let sumSq = 0;
    let peak = 0;
    let samples = 0;

    for (let j = start; j < end; j += step) {
      const s = Math.abs(channelData[j] || 0);
      sumSq += s * s;
      if (s > peak) peak = s;
      samples++;
    }

    const rms = samples > 0 ? Math.sqrt(sumSq / samples) : 0;
    const energy = rms * 0.72 + peak * 0.28;
    rawRms[i] = energy;
    if (energy > maxVal) maxVal = energy;
  }

  const sorted = [...rawRms].sort((a, b) => a - b);
  const lowIdx = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.08));
  const highIdx = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.97));
  const pLow = sorted[lowIdx] ?? 0;
  const pHigh = Math.max(sorted[highIdx] ?? maxVal, maxVal * 0.92);

  // If signal has real dynamic variation, stretch [floor..ceil] so pauses drop low and peaks rise high
  const hasRealRange = pHigh - pLow > maxVal * 0.14;
  const floorVal = hasRealRange ? pLow * 0.85 : 0;
  const ceilVal = Math.max(floorVal + 0.0001, hasRealRange ? pHigh : maxVal);

  return rawRms.map((val) => {
    const rel = Math.max(0, Math.min(1, (val - floorVal) / (ceilVal - floorVal)));
    const curved = Math.pow(rel, 1.42);
    return Number((0.14 + curved * 0.86).toFixed(3));
  });
}

export function extractWaveformPeaksFromAudioBuffer(
  buffer: AudioBuffer,
  barCount: number = 160
): number[] {
  const safeCount = Math.max(8, Math.min(240, Math.round(barCount) || 160));
  if (!buffer || buffer.length === 0) {
    return Array.from({ length: safeCount }, () => 0.25);
  }
  const ch0 = buffer.getChannelData(0);
  if (buffer.numberOfChannels <= 1) {
    return extractWaveformPeaksFromChannelData(ch0, safeCount);
  }
  const ch1 = buffer.getChannelData(1);
  const len = ch0.length;
  const rawRms: number[] = new Array(safeCount).fill(0);
  const blockSize = Math.max(1, len / safeCount);
  let maxVal = 0.0001;

  for (let i = 0; i < safeCount; i++) {
    const start = Math.floor(i * blockSize);
    const end = Math.min(len, Math.max(start + 1, Math.floor((i + 1) * blockSize)));
    const span = end - start;
    const step = Math.max(1, Math.floor(span / 160));
    let sumSq = 0;
    let peak = 0;
    let samples = 0;

    for (let j = start; j < end; j += step) {
      const s = (Math.abs(ch0[j] || 0) + Math.abs(ch1[j] || 0)) * 0.5;
      sumSq += s * s;
      if (s > peak) peak = s;
      samples++;
    }

    const rms = samples > 0 ? Math.sqrt(sumSq / samples) : 0;
    const energy = rms * 0.72 + peak * 0.28;
    rawRms[i] = energy;
    if (energy > maxVal) maxVal = energy;
  }

  const sorted = [...rawRms].sort((a, b) => a - b);
  const lowIdx = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.08));
  const highIdx = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.97));
  const pLow = sorted[lowIdx] ?? 0;
  const pHigh = Math.max(sorted[highIdx] ?? maxVal, maxVal * 0.92);

  const hasRealRange = pHigh - pLow > maxVal * 0.14;
  const floorVal = hasRealRange ? pLow * 0.85 : 0;
  const ceilVal = Math.max(floorVal + 0.0001, hasRealRange ? pHigh : maxVal);

  return rawRms.map((val) => {
    const rel = Math.max(0, Math.min(1, (val - floorVal) / (ceilVal - floorVal)));
    const curved = Math.pow(rel, 1.42);
    return Number((0.14 + curved * 0.86).toFixed(3));
  });
}

/**
 * Extracts unified normalized waveform peaks across an array of decoded Quran verse buffers
 * aligned proportionally with the continuous timeline segments.
 */
export function extractWaveformPeaksFromVerseBuffers(
  decodedItems: Array<{
    buffer: AudioBuffer | null;
    trimStartSec?: number;
    effectiveDurationSec?: number;
  }>,
  timeline: ContinuousTimeline,
  barCount: number = 160
): number[] {
  const safeCount = Math.max(12, Math.min(240, Math.round(barCount) || 160));
  const segs = timeline?.segments || [];
  if (!decodedItems || decodedItems.length === 0 || segs.length === 0) {
    return resampleWaveformPeaks([], safeCount);
  }

  const totalDur = Math.max(0.5, timeline.totalDurationSec);
  const out: number[] = [];

  for (let i = 0; i < segs.length; i++) {
    const seg = segs[i];
    const item = decodedItems[i];
    const barsForSeg =
      i === segs.length - 1
        ? Math.max(1, safeCount - out.length)
        : Math.max(1, Math.round((seg.durationSec / totalDur) * safeCount));

    if (!item?.buffer || item.buffer.length === 0) {
      for (let b = 0; b < barsForSeg && out.length < safeCount; b++) {
        out.push(0.28);
      }
      continue;
    }

    const sr = item.buffer.sampleRate || 44100;
    const ch = item.buffer.getChannelData(0);
    const startSample = Math.max(0, Math.floor((item.trimStartSec || 0) * sr));
    const durSec =
      item.effectiveDurationSec && item.effectiveDurationSec > 0
        ? item.effectiveDurationSec
        : item.buffer.duration;
    const endSample = Math.min(
      ch.length,
      Math.max(startSample + 1, Math.floor(startSample + durSec * sr))
    );
    const slice = ch.subarray(startSample, endSample);
    const segPeaks = extractWaveformPeaksFromChannelData(slice, Math.max(8, barsForSeg));
    const fitted = resampleWaveformPeaks(segPeaks, barsForSeg);
    for (const p of fitted) {
      if (out.length < safeCount) out.push(p);
    }
  }

  return resampleWaveformPeaks(out, safeCount);
}

export function resampleWaveformPeaks(peaks: number[], targetCount: number): number[] {
  const safeCount = Math.max(8, Math.min(240, Math.round(targetCount) || 40));
  if (!Array.isArray(peaks) || peaks.length === 0) {
    return Array.from({ length: safeCount }, (_, i) =>
      Number((0.22 + 0.62 * Math.abs(Math.sin(i * 0.68 + 0.4) * Math.cos(i * 0.27))).toFixed(3))
    );
  }
  if (peaks.length === safeCount) return peaks;

  const out: number[] = new Array(safeCount);
  for (let i = 0; i < safeCount; i++) {
    const pos = (i / Math.max(1, safeCount - 1)) * (peaks.length - 1);
    const lo = Math.floor(pos);
    const hi = Math.min(peaks.length - 1, lo + 1);
    const frac = pos - lo;
    const val = peaks[lo] * (1 - frac) + peaks[hi] * frac;
    out[i] = Math.max(0.12, Math.min(1, Number(val.toFixed(3))));
  }
  return out;
}

export interface VoiceNoteLiveAudioEnvelope {
  fps: number;
  totalDurationSec: number;
  frameCount: number;
  energy: Float32Array;
  onset: Float32Array;
  bands: Float32Array;
}

export interface SampledLiveAudioFrame {
  energy: number;
  onset: number;
  bands: [number, number, number, number, number, number];
}

const LIVE_BAND_COUNT = 6;
const LIVE_TARGET_FREQS_HZ = [105, 240, 520, 1100, 2300, 4600];

function normalizeFloatArrayWithPercentiles(
  raw: Float32Array,
  lowPct: number = 0.08,
  highPct: number = 0.97,
  gamma: number = 1.15
): Float32Array {
  const n = raw.length;
  const out = new Float32Array(n);
  if (n === 0) return out;

  let maxVal = 0;
  for (let i = 0; i < n; i++) {
    if (raw[i] > maxVal) maxVal = raw[i];
  }
  if (maxVal <= 1e-6) return out;

  const sorted = Array.from(raw).sort((a, b) => a - b);
  const pLow = sorted[Math.min(n - 1, Math.floor(n * lowPct))] ?? 0;
  const pHigh = Math.max(sorted[Math.min(n - 1, Math.floor(n * highPct))] ?? maxVal, maxVal * 0.88);
  const hasRange = pHigh - pLow > maxVal * 0.08;
  const floorVal = hasRange ? pLow * 0.9 : 0;
  const ceilVal = Math.max(floorVal + 1e-5, hasRange ? pHigh : maxVal);

  for (let i = 0; i < n; i++) {
    const rel = Math.max(0, Math.min(1, (raw[i] - floorVal) / (ceilVal - floorVal)));
    out[i] = Math.pow(rel, gamma);
  }
  return out;
}

/**
 * Extracts a deterministic ~40fps raw audio envelope (instantaneous energy, transient onset,
 * and 6 Goertzel frequency bands) aligned directly with `timeline` and `paceMultiplier`
 * so live playback and MP4 export react frame-for-frame to real sound.
 */
export function extractLiveAudioEnvelopeFromVerseBuffers(
  decodedItems: Array<{
    buffer: AudioBuffer | null;
    trimStartSec?: number;
    effectiveDurationSec?: number;
  }>,
  timeline: ContinuousTimeline,
  paceMultiplier: number = 1,
  fps: number = 40
): VoiceNoteLiveAudioEnvelope {
  const requestedFps = Math.max(20, Math.min(60, Math.round(fps) || 40));
  const totalDurationSec = Math.max(0.2, timeline?.totalDurationSec || 12);
  const maxFrames = 12000;
  const rawFrameCount = Math.ceil(totalDurationSec * requestedFps) + 1;
  const frameCount = Math.max(4, Math.min(maxFrames, rawFrameCount));
  const safeFps =
    rawFrameCount > maxFrames
      ? (frameCount - 1) / totalDurationSec
      : requestedFps;
  const safePace = Math.max(0.5, Math.min(2.0, paceMultiplier || 1));

  const rawEnergy = new Float32Array(frameCount);
  const rawBands = new Float32Array(frameCount * LIVE_BAND_COUNT);
  const segs = timeline?.segments || [];

  if (decodedItems && decodedItems.length > 0 && segs.length > 0) {
    // Pre-cache channel0 arrays to avoid repeated getChannelData overhead
    const chCache = decodedItems.map((d) =>
      d?.buffer && d.buffer.length > 0 ? d.buffer.getChannelData(0) : null
    );
    const srCache = decodedItems.map((d) => d?.buffer?.sampleRate || 44100);

    const winN = 192;
    const hann = new Float32Array(winN);
    for (let k = 0; k < winN; k++) {
      hann[k] = 0.5 * (1 - Math.cos((2 * Math.PI * k) / (winN - 1)));
    }
    const sampleBuf = new Float32Array(winN);

    let segIdx = 0;
    for (let f = 0; f < frameCount; f++) {
      const tSec = Math.min(totalDurationSec - 0.0001, f / safeFps);
      while (segIdx < segs.length - 1 && tSec >= segs[segIdx].endSec) {
        segIdx++;
      }
      const seg = segs[segIdx];
      const item = decodedItems[Math.min(segIdx, decodedItems.length - 1)];
      const ch = chCache[Math.min(segIdx, chCache.length - 1)];
      const sr = srCache[Math.min(segIdx, srCache.length - 1)];
      if (!seg || !item?.buffer || !ch || ch.length === 0) continue;

      const localTimelineSec = Math.max(0, tSec - seg.startSec);
      const bufferSec = (item.trimStartSec || 0) + localTimelineSec * safePace;
      const centerSample = Math.floor(bufferSec * sr);

      // Span ~32ms window across winN samples so bass frequencies stay resolvable at low cost
      const spanSamples = Math.max(winN, Math.floor(sr * 0.032));
      const stride = Math.max(1, Math.floor(spanSamples / winN));
      const startSample = Math.max(0, Math.min(ch.length - 1, centerSample - Math.floor((winN * stride) / 2)));
      const effectiveSr = sr / stride;

      let sumSq = 0;
      let peak = 0;
      for (let k = 0; k < winN; k++) {
        const idx = startSample + k * stride;
        const raw = idx < ch.length ? ch[idx] : 0;
        const abs = Math.abs(raw);
        sumSq += raw * raw;
        if (abs > peak) peak = abs;
        sampleBuf[k] = raw * hann[k];
      }

      const rms = Math.sqrt(sumSq / winN);
      rawEnergy[f] = rms * 0.65 + peak * 0.35;

      // 6 Goertzel frequency bands on the windowed PCM slice
      const nyquistSafe = effectiveSr * 0.44;
      for (let b = 0; b < LIVE_BAND_COUNT; b++) {
        const targetHz = Math.min(nyquistSafe, LIVE_TARGET_FREQS_HZ[b]);
        const omega = (2 * Math.PI * targetHz) / Math.max(100, effectiveSr);
        const coeff = 2 * Math.cos(omega);
        let q0 = 0;
        let q1 = 0;
        let q2 = 0;
        for (let k = 0; k < winN; k++) {
          q0 = coeff * q1 - q2 + sampleBuf[k];
          q2 = q1;
          q1 = q0;
        }
        const magSq = Math.max(0, q1 * q1 + q2 * q2 - q1 * q2 * coeff);
        rawBands[f * LIVE_BAND_COUNT + b] = Math.sqrt(magSq) / (winN * 0.5);
      }
    }
  }

  const normEnergy = normalizeFloatArrayWithPercentiles(rawEnergy, 0.08, 0.97, 1.12);

  // Normalize each band relative to its own dynamic range + track energy floor
  const normBands = new Float32Array(frameCount * LIVE_BAND_COUNT);
  const bandSlice = new Float32Array(frameCount);
  for (let b = 0; b < LIVE_BAND_COUNT; b++) {
    for (let f = 0; f < frameCount; f++) {
      bandSlice[f] = rawBands[f * LIVE_BAND_COUNT + b];
    }
    const normSlice = normalizeFloatArrayWithPercentiles(bandSlice, 0.08, 0.96, 1.05);
    for (let f = 0; f < frameCount; f++) {
      normBands[f * LIVE_BAND_COUNT + b] = normSlice[f];
    }
  }

  // Apply fast-attack, smooth-decay envelope + compute transient onset spikes
  const energy = new Float32Array(frameCount);
  const onset = new Float32Array(frameCount);
  const bands = new Float32Array(frameCount * LIVE_BAND_COUNT);

  let prevE = 0;
  const prevB = new Float32Array(LIVE_BAND_COUNT);
  for (let f = 0; f < frameCount; f++) {
    const rawE = normEnergy[f];
    const smoothE = rawE >= prevE ? prevE + (rawE - prevE) * 0.88 : prevE * 0.68 + rawE * 0.32;
    energy[f] = Math.max(0, Math.min(1, smoothE));

    const prevRawE = f > 0 ? normEnergy[f - 1] : 0;
    const rawJump = Math.max(0, rawE - prevRawE);
    const prevOnset = f > 0 ? onset[f - 1] : 0;
    onset[f] = Math.max(0, Math.min(1, Math.max(rawJump * 2.4, prevOnset * 0.58)));
    prevE = smoothE;

    for (let b = 0; b < LIVE_BAND_COUNT; b++) {
      const idx = f * LIVE_BAND_COUNT + b;
      const rawB = normBands[idx];
      const smoothB = rawB >= prevB[b] ? prevB[b] + (rawB - prevB[b]) * 0.85 : prevB[b] * 0.65 + rawB * 0.35;
      bands[idx] = Math.max(0, Math.min(1, smoothB));
      prevB[b] = smoothB;
    }
  }

  return {
    fps: safeFps,
    totalDurationSec,
    frameCount,
    energy,
    onset,
    bands,
  };
}

export function extractLiveAudioEnvelopeFromAudioBuffer(
  buffer: AudioBuffer | null | undefined,
  paceMultiplier: number = 1,
  fps: number = 40
): VoiceNoteLiveAudioEnvelope | null {
  if (!buffer || buffer.length === 0) return null;
  const dur = buffer.duration > 0 ? buffer.duration : 12;
  const timeline = buildVoiceNoteTimeline(dur, paceMultiplier);
  return extractLiveAudioEnvelopeFromVerseBuffers(
    [{ buffer, trimStartSec: 0, effectiveDurationSec: dur }],
    timeline,
    paceMultiplier,
    fps
  );
}

export function sampleLiveAudioEnvelope(
  envelope: VoiceNoteLiveAudioEnvelope | null | undefined,
  currentSec: number
): SampledLiveAudioFrame | null {
  if (!envelope || envelope.frameCount <= 0) return null;
  const clamped = Math.max(0, Math.min(envelope.totalDurationSec, currentSec));
  const fPos = Math.max(0, Math.min(envelope.frameCount - 1, clamped * envelope.fps));
  const f0 = Math.floor(fPos);
  const f1 = Math.min(envelope.frameCount - 1, f0 + 1);
  const frac = fPos - f0;

  const energy = envelope.energy[f0] * (1 - frac) + envelope.energy[f1] * frac;
  const onset = envelope.onset[f0] * (1 - frac) + envelope.onset[f1] * frac;
  const bands: [number, number, number, number, number, number] = [0, 0, 0, 0, 0, 0];
  const off0 = f0 * LIVE_BAND_COUNT;
  const off1 = f1 * LIVE_BAND_COUNT;
  for (let b = 0; b < LIVE_BAND_COUNT; b++) {
    bands[b] = envelope.bands[off0 + b] * (1 - frac) + envelope.bands[off1 + b] * frac;
  }
  return { energy, onset, bands };
}

export function buildVoiceNoteTimeline(
  durationSec: number,
  paceMultiplier: number = 1
): ContinuousTimeline {
  const safeRate = Math.max(0.5, Math.min(2.0, paceMultiplier || 1));
  const rawDur = Number.isFinite(durationSec) && durationSec > 0.2 ? durationSec : 12;
  const effectiveDur = Number((rawDur / safeRate).toFixed(3));
  return {
    segments: [
      {
        index: 0,
        ayahNum: 1,
        startSec: 0,
        endSec: effectiveDur,
        durationSec: effectiveDur,
      },
    ],
    totalDurationSec: effectiveDur,
  };
}

export function buildVoiceNoteExportFilename(params: {
  title?: string;
  aspectLabel: string;
  extension: string;
  qualityId?: VideoQualityId;
}): string {
  const aspect = params.aspectLabel.replace(':', 'x');
  const ext = params.extension || 'mp4';
  const qualitySuffix = params.qualityId ? `-${params.qualityId}` : '';
  const slug = (params.title || 'note-audio')
    .toLowerCase()
    .replace(/\.[a-z0-9]{2,5}$/i, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return `${slug || 'note-audio'}-${aspect}${qualitySuffix}.${ext}`;
}

export function cloneAudioBufferChannels(buffer: AudioBuffer): {
  channels: Float32Array[];
  sampleRate: number;
  durationSec: number;
} {
  const channels: Float32Array[] = [];
  const count = Math.min(2, Math.max(1, buffer.numberOfChannels || 1));
  for (let c = 0; c < count; c++) {
    channels.push(new Float32Array(buffer.getChannelData(c)));
  }
  return {
    channels,
    sampleRate: buffer.sampleRate || 44100,
    durationSec: buffer.duration || 0,
  };
}

export function reconstructAudioBuffer(
  audioCtx: BaseAudioContext,
  channels: Float32Array[],
  sampleRate: number
): AudioBuffer {
  const safeChannels = channels.length > 0 ? channels : [new Float32Array(1)];
  const frameLen = Math.max(1, safeChannels[0].length);
  const buf = audioCtx.createBuffer(
    safeChannels.length,
    frameLen,
    Math.max(8000, sampleRate || 44100)
  );
  for (let c = 0; c < safeChannels.length; c++) {
    buf.getChannelData(c).set(safeChannels[c]);
  }
  return buf;
}

export function isSupportedVoiceAudioFile(fileName: string, mimeType: string): boolean {
  const mime = (mimeType || '').toLowerCase();
  if (mime.startsWith('audio/') || mime.startsWith('video/')) return true;
  const lower = (fileName || '').toLowerCase();
  return /\.(mp3|m4a|aac|wav|ogg|opus|webm|flac|amr|3gp|mp4|mov|m4v|mkv|caf)$/.test(lower);
}

// =========================================================================
// PERSISTENT INDEXEDDB STORAGE FOR IMPORTED PHONE AUDIO FILES
// =========================================================================

const AUDIO_DB_NAME = 'le_sanctuaire_audio_db';
const AUDIO_DB_VERSION = 1;
const AUDIO_STORE_NAME = 'voice_notes';

interface StoredVoiceAudioRecord {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  durationSec: number;
  createdAt: number;
  peaks: number[];
  blob: Blob;
}

function openAudioDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(AUDIO_DB_NAME, AUDIO_DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(AUDIO_STORE_NAME)) {
          db.createObjectStore(AUDIO_STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function decodeArrayBufferWithWebAudio(
  arr: ArrayBuffer,
  audioCtx?: AudioContext | null
): Promise<AudioBuffer> {
  const AudioContextCtor =
    typeof window !== 'undefined'
      ? window.AudioContext || (window as any).webkitAudioContext
      : null;
  if (!AudioContextCtor && !audioCtx) {
    throw new Error('AudioContext indisponible sur cet appareil.');
  }

  let localCtx: AudioContext | null = null;
  const ctx =
    audioCtx && audioCtx.state !== 'closed'
      ? audioCtx
      : ((localCtx = new AudioContextCtor()), localCtx);

  try {
    return await ctx.decodeAudioData(arr);
  } finally {
    if (localCtx) {
      localCtx.close().catch(() => {});
    }
  }
}

function compactHeavyVoiceAudioBuffer(
  buffer: AudioBuffer,
  audioCtx?: AudioContext | null
): AudioBuffer {
  const chCount = Math.max(1, buffer.numberOfChannels || 1);
  const needsDecimate = buffer.duration > 90 && buffer.sampleRate > 28000;
  const needsChannelClamp = chCount > 2;
  if (!needsDecimate && !needsChannelClamp) {
    return buffer;
  }

  const targetCh = Math.min(2, chCount);
  const targetRate = needsDecimate
    ? Math.max(12000, Math.round(buffer.sampleRate / 2))
    : Math.max(8000, Math.min(96000, buffer.sampleRate));
  const targetLen = needsDecimate
    ? Math.max(1, Math.floor(buffer.length / 2))
    : Math.max(1, buffer.length);

  try {
    let out: AudioBuffer | null = null;
    if (audioCtx && audioCtx.state !== 'closed') {
      out = audioCtx.createBuffer(targetCh, targetLen, targetRate);
    } else if (typeof OfflineAudioContext !== 'undefined') {
      const tmp = new OfflineAudioContext(targetCh, 1, targetRate);
      out = tmp.createBuffer(targetCh, targetLen, targetRate);
    }
    if (!out) return buffer;

    for (let c = 0; c < targetCh; c++) {
      const src = buffer.getChannelData(c);
      const dst = out.getChannelData(c);
      if (needsDecimate) {
        for (let i = 0; i < targetLen; i++) {
          dst[i] = (src[i * 2] + src[i * 2 + 1]) * 0.5;
        }
      } else {
        dst.set(src);
      }
    }
    return out;
  } catch {
    return buffer;
  }
}

export async function importAndSaveVoiceAudioFile(
  file: File,
  audioCtx?: AudioContext | null
): Promise<ImportedVoiceAudioItem> {
  if (!file || file.size === 0) {
    throw new Error('Fichier audio vide.');
  }
  let arr: ArrayBuffer;
  try {
    arr = await file.arrayBuffer();
  } catch {
    throw new Error('Mémoire insuffisante pour lire ce fichier volumineux sur cet appareil.');
  }
  let buffer: AudioBuffer;
  try {
    const decoded = await decodeArrayBufferWithWebAudio(arr, audioCtx);
    buffer = compactHeavyVoiceAudioBuffer(decoded, audioCtx);
  } catch (err: unknown) {
    if (err instanceof RangeError) {
      throw new Error('Fichier trop lourd pour la mémoire audio du navigateur.');
    }
    throw new Error(
      err instanceof Error && err.message
        ? err.message
        : 'Impossible de décoder la piste sonore de ce fichier sur cet appareil.'
    );
  }
  const peaks = extractWaveformPeaksFromAudioBuffer(buffer, 160);
  await new Promise<void>((r) => setTimeout(r, 0));
  const id = `va_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const item: ImportedVoiceAudioItem = {
    id,
    name: file.name || 'audio-importe',
    mimeType: file.type || 'audio/mpeg',
    sizeBytes: file.size,
    durationSec: buffer.duration,
    createdAt: Date.now(),
    peaks,
    buffer,
  };

  // Skip heavy IndexedDB writes above 80 MB so browser storage doesn't stall or hit quota
  if (file.size <= 80 * 1024 * 1024) {
    const db = await openAudioDb();
    if (db) {
      await new Promise<void>((resolve) => {
        try {
          const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
          const store = tx.objectStore(AUDIO_STORE_NAME);
          const rec: StoredVoiceAudioRecord = {
            id: item.id,
            name: item.name,
            mimeType: item.mimeType,
            sizeBytes: item.sizeBytes,
            durationSec: item.durationSec,
            createdAt: item.createdAt,
            peaks: item.peaks,
            blob: file,
          };
          store.put(rec);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    }
  }

  return item;
}

export async function loadSavedVoiceAudioLibrary(
  audioCtx?: AudioContext | null
): Promise<ImportedVoiceAudioItem[]> {
  const db = await openAudioDb();
  if (!db) return [];

  const records: StoredVoiceAudioRecord[] = await new Promise((resolve) => {
    try {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readonly');
      const req = tx.objectStore(AUDIO_STORE_NAME).getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });

  records.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  const out: ImportedVoiceAudioItem[] = [];
  let decodedBytes = 0;

  for (const rec of records.slice(0, 5)) {
    const recSize = rec.sizeBytes || rec.blob?.size || 0;
    if (decodedBytes > 0 && decodedBytes + recSize > 60 * 1024 * 1024) {
      break;
    }
    try {
      const arr = await rec.blob.arrayBuffer();
      const buffer = await decodeArrayBufferWithWebAudio(arr, audioCtx);
      decodedBytes += recSize;
      out.push({
        id: rec.id,
        name: rec.name,
        mimeType: rec.mimeType,
        sizeBytes: rec.sizeBytes,
        durationSec: buffer.duration || rec.durationSec,
        createdAt: rec.createdAt,
        peaks:
          Array.isArray(rec.peaks) && rec.peaks.length >= 160
            ? rec.peaks
            : extractWaveformPeaksFromAudioBuffer(buffer, 160),
        buffer,
      });
      await new Promise<void>((r) => setTimeout(r, 0));
    } catch {
      // skip corrupted cached audio
    }
  }

  return out;
}

export async function deleteSavedVoiceAudio(id: string): Promise<void> {
  const db = await openAudioDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
      tx.objectStore(AUDIO_STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export interface VoiceAudioLibraryMeta {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  durationSec: number;
  createdAt: number;
}

export async function listSavedVoiceAudioMeta(): Promise<VoiceAudioLibraryMeta[]> {
  const db = await openAudioDb();
  if (!db) return [];

  const records: StoredVoiceAudioRecord[] = await new Promise((resolve) => {
    try {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readonly');
      const req = tx.objectStore(AUDIO_STORE_NAME).getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });

  records.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  return records
    .filter((rec) => rec && typeof rec.id === 'string')
    .map((rec) => ({
      id: rec.id,
      name: rec.name || 'Audio importé',
      mimeType: rec.mimeType || 'audio/mpeg',
      sizeBytes: rec.sizeBytes || rec.blob?.size || 0,
      durationSec: Number.isFinite(rec.durationSec) ? rec.durationSec : 0,
      createdAt: rec.createdAt || 0,
    }));
}

export async function getSavedVoiceAudioBlob(id: string): Promise<Blob | null> {
  if (!id) return null;
  const db = await openAudioDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readonly');
      const req = tx.objectStore(AUDIO_STORE_NAME).get(id);
      req.onsuccess = () => {
        const rec = req.result as StoredVoiceAudioRecord | undefined;
        resolve(rec?.blob instanceof Blob ? rec.blob : null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadSavedVoiceAudioByIds(
  ids: string[],
  audioCtx?: AudioContext | null
): Promise<ImportedVoiceAudioItem[]> {
  if (!Array.isArray(ids) || ids.length === 0) return [];
  const wanted = new Set(ids);
  const db = await openAudioDb();
  if (!db) return [];

  const records: StoredVoiceAudioRecord[] = await new Promise((resolve) => {
    try {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readonly');
      const req = tx.objectStore(AUDIO_STORE_NAME).getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });

  const filtered = records
    .filter((rec) => rec && wanted.has(rec.id) && rec.blob instanceof Blob)
    .sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));

  const out: ImportedVoiceAudioItem[] = [];
  for (const rec of filtered) {
    try {
      const arr = await rec.blob.arrayBuffer();
      const buffer = await decodeArrayBufferWithWebAudio(arr, audioCtx);
      out.push({
        id: rec.id,
        name: rec.name,
        mimeType: rec.mimeType,
        sizeBytes: rec.sizeBytes,
        durationSec: buffer.duration || rec.durationSec,
        createdAt: rec.createdAt,
        peaks:
          Array.isArray(rec.peaks) && rec.peaks.length >= 160
            ? rec.peaks
            : extractWaveformPeaksFromAudioBuffer(buffer, 160),
        buffer,
      });
      await new Promise<void>((r) => setTimeout(r, 0));
    } catch {
      // skip corrupted audio
    }
  }
  return out;
}

