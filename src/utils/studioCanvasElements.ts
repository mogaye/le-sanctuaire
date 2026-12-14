export type StudioCanvasElementId =
  | 'header'
  | 'main_text'
  | 'sound_bar'
  | 'footer'
  | 'custom_overlay'
  | 'watermark';

export interface CanvasElementTransform {
  visible: boolean;
  /** Horizontal offset as percentage of canvas width (-48 to +48) */
  offsetX: number;
  /** Vertical offset as percentage of canvas height (-48 to +48) */
  offsetY: number;
}

export type StudioCanvasElementsConfig = Record<
  StudioCanvasElementId,
  CanvasElementTransform
>;

export const STUDIO_CANVAS_ELEMENT_IDS: StudioCanvasElementId[] = [
  'header',
  'main_text',
  'sound_bar',
  'footer',
  'custom_overlay',
  'watermark',
];

export const DEFAULT_CANVAS_ELEMENT_TRANSFORM: CanvasElementTransform = {
  visible: true,
  offsetX: 0,
  offsetY: 0,
};

export const DEFAULT_STUDIO_CANVAS_ELEMENTS: StudioCanvasElementsConfig = {
  header: { ...DEFAULT_CANVAS_ELEMENT_TRANSFORM },
  main_text: { ...DEFAULT_CANVAS_ELEMENT_TRANSFORM },
  sound_bar: { ...DEFAULT_CANVAS_ELEMENT_TRANSFORM },
  footer: { ...DEFAULT_CANVAS_ELEMENT_TRANSFORM },
  custom_overlay: { ...DEFAULT_CANVAS_ELEMENT_TRANSFORM },
  watermark: { ...DEFAULT_CANVAS_ELEMENT_TRANSFORM },
};

export function clampCanvasOffsetPct(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  const clamped = Math.max(-48, Math.min(48, value));
  return Math.round(clamped * 10) / 10;
}

export function normalizeCanvasElementTransform(
  raw?: Partial<CanvasElementTransform> | null
): CanvasElementTransform {
  return {
    visible: raw?.visible !== false,
    offsetX: clampCanvasOffsetPct(raw?.offsetX),
    offsetY: clampCanvasOffsetPct(raw?.offsetY),
  };
}

export function normalizeCanvasElementsConfig(
  raw?: Partial<Record<StudioCanvasElementId, Partial<CanvasElementTransform>>> | null
): StudioCanvasElementsConfig {
  const src = raw || {};
  return {
    header: normalizeCanvasElementTransform(src.header),
    main_text: normalizeCanvasElementTransform(src.main_text),
    sound_bar: normalizeCanvasElementTransform(src.sound_bar),
    footer: normalizeCanvasElementTransform(src.footer),
    custom_overlay: normalizeCanvasElementTransform(src.custom_overlay),
    watermark: normalizeCanvasElementTransform(src.watermark),
  };
}

export function resetCanvasElementsConfig(): StudioCanvasElementsConfig {
  return normalizeCanvasElementsConfig(null);
}

export function serializeCanvasElementsConfig(
  raw?: Partial<Record<StudioCanvasElementId, Partial<CanvasElementTransform>>> | null
): string {
  const norm = normalizeCanvasElementsConfig(raw);
  return STUDIO_CANVAS_ELEMENT_IDS.map((id) => {
    const item = norm[id];
    return `${id}:${item.visible ? '1' : '0'}:${item.offsetX}:${item.offsetY}`;
  }).join('|');
}

export function hasModifiedCanvasElements(
  raw?: Partial<Record<StudioCanvasElementId, Partial<CanvasElementTransform>>> | null
): boolean {
  const norm = normalizeCanvasElementsConfig(raw);
  return STUDIO_CANVAS_ELEMENT_IDS.some((id) => {
    const item = norm[id];
    return !item.visible || item.offsetX !== 0 || item.offsetY !== 0;
  });
}

export function resolveElementTranslationPx(
  transform: Partial<CanvasElementTransform> | undefined | null,
  width: number,
  height: number
): { visible: boolean; dx: number; dy: number } {
  const norm = normalizeCanvasElementTransform(transform);
  return {
    visible: norm.visible,
    dx: Math.round((norm.offsetX / 100) * width),
    dy: Math.round((norm.offsetY / 100) * height),
  };
}

export interface StudioCanvasElementDescriptor {
  id: StudioCanvasElementId;
  label: string;
  description: string;
  baseCenterXPct: number;
  baseCenterYPct: number;
  boxWidthPct: number;
  boxHeightPct: number;
}

export function getStudioCanvasElementDescriptors(params: {
  mode: 'quran' | 'voice_note' | 'quiz';
  voiceNoteLayoutStyle?: string;
  voiceNoteTextPosition?: string;
  customOverlayPosition?: 'top' | 'bottom';
  hasCustomOverlayText?: boolean;
  hasVoiceHeader?: boolean;
  hasVoiceFooter?: boolean;
  hasVoiceMessage?: boolean;
  showSurahHeader?: boolean;
  hasWatermarkOrLogo?: boolean;
}): StudioCanvasElementDescriptor[] {
  const list: StudioCanvasElementDescriptor[] = [];

  if (params.mode === 'voice_note') {
    if (params.hasVoiceHeader !== false) {
      list.push({
        id: 'header',
        label: 'En-tête',
        description: 'Titre en haut du lecteur',
        baseCenterXPct: 50,
        baseCenterYPct: params.voiceNoteLayoutStyle === 'compact_bottom' ? 54 : 25,
        boxWidthPct: 58,
        boxHeightPct: 8,
      });
    }
    if (params.hasVoiceMessage !== false) {
      const textY =
        params.voiceNoteTextPosition === 'top'
          ? 16
          : params.voiceNoteTextPosition === 'bottom'
          ? 79
          : params.voiceNoteLayoutStyle === 'compact_bottom'
          ? 64
          : 41;
      list.push({
        id: 'main_text',
        label: 'Texte central',
        description: 'Citation, message ou versets au centre',
        baseCenterXPct: 50,
        baseCenterYPct: textY,
        boxWidthPct: 82,
        boxHeightPct: 20,
      });
    }
    list.push({
      id: 'sound_bar',
      label: 'Barre son',
      description: 'Onde sonore & lecteur audio',
      baseCenterXPct: 50,
      baseCenterYPct: params.voiceNoteLayoutStyle === 'compact_bottom' ? 76 : 58,
      boxWidthPct: 84,
      boxHeightPct: 14,
    });
    if (params.hasVoiceFooter) {
      list.push({
        id: 'footer',
        label: 'Signature',
        description: 'Mention ou @compte sous la barre son',
        baseCenterXPct: 50,
        baseCenterYPct: params.voiceNoteLayoutStyle === 'compact_bottom' ? 86 : 70,
        boxWidthPct: 58,
        boxHeightPct: 7,
      });
    }
  } else if (params.mode === 'quiz') {
    if (params.showSurahHeader !== false) {
      list.push({
        id: 'header',
        label: 'Titre Quiz',
        description: 'Bandeau titre en haut',
        baseCenterXPct: 50,
        baseCenterYPct: 9,
        boxWidthPct: 68,
        boxHeightPct: 9,
      });
    }
    list.push({
      id: 'main_text',
      label: 'Bloc Quiz (Centre)',
      description: 'Question, chrono et choix A/B/C/D',
      baseCenterXPct: 50,
      baseCenterYPct: 50,
      boxWidthPct: 86,
      boxHeightPct: 58,
    });
  } else {
    if (params.showSurahHeader !== false) {
      list.push({
        id: 'header',
        label: 'En-tête Sourate',
        description: 'Nom de sourate & récitateur',
        baseCenterXPct: 50,
        baseCenterYPct: 10,
        boxWidthPct: 68,
        boxHeightPct: 9,
      });
    }
    list.push({
      id: 'main_text',
      label: 'Versets (Centre)',
      description: 'Texte arabe, phonétique & français',
      baseCenterXPct: 50,
      baseCenterYPct: 50,
      boxWidthPct: 84,
      boxHeightPct: 44,
    });
    if (params.hasCustomOverlayText) {
      list.push({
        id: 'custom_overlay',
        label: 'Texte libre',
        description: 'Texte ajouté sur la vidéo',
        baseCenterXPct: 50,
        baseCenterYPct: params.customOverlayPosition === 'top' ? 21 : 79,
        boxWidthPct: 78,
        boxHeightPct: 11,
      });
    }
  }

  if (params.hasWatermarkOrLogo !== false) {
    list.push({
      id: 'watermark',
      label: 'Logo / Filigrane',
      description: 'Logo personnalisé ou signature bas',
      baseCenterXPct: 50,
      baseCenterYPct: 93,
      boxWidthPct: 58,
      boxHeightPct: 8,
    });
  }

  return list;
}
