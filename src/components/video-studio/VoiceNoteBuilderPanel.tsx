import React, { useEffect, useRef, useState } from 'react';
import {
  AudioLines,
  BookOpen,
  Captions,
  Check,
  ChevronRight,
  Clock,
  Headphones,
  Layers,
  Loader2,
  MessageSquareQuote,
  Move,
  Plus,
  RotateCcw,
  Scissors,
  Search,
  SlidersHorizontal,
  Square,
  Tag,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { StudioCategoryBar } from './StudioCategoryAccordion';
import {
  CanvasElementTransform,
  StudioCanvasElementId,
  StudioCanvasElementsConfig,
  normalizeCanvasElementsConfig,
} from '../../utils/studioCanvasElements';
import { ALL_114_SURAHS } from '../../data/quranSurahs';
import { RECITERS } from '../../data/islamicData';
import { Reciter } from '../../types';
import {
  StudioSurahSelection,
  normalizeVerseRange,
} from '../../utils/mobileVideoStudioUtils';
import { formatStudioBytes } from '../../utils/studioMediaLibrary';
import {
  ImportedVoiceAudioItem,
  VOICE_NOTE_MESSAGE_PRESETS,
  VoiceAudioInterval,
  VoiceNoteConfig,
  VoiceNoteLongTextMode,
  VoiceNoteTextDiscretion,
  VoiceNoteTextPosition,
  formatVoiceNoteElapsedTime,
  isFullAudioIntervalSelection,
  normalizeVoiceAudioIntervals,
  normalizeVoiceNoteConfig,
  parseTimeInputToSeconds,
  resampleWaveformPeaks,
  suggestNextVoiceAudioInterval,
} from '../../utils/voiceNoteUtils';
import {
  VOICE_EFFECT_CATEGORIES,
  VOICE_EFFECT_PRESETS,
  VoiceEffectCategoryId,
  VoiceEffectPresetId,
  VoiceEffectSegment,
  clampVoicePitchSemitones,
  createVoiceEffectSegmentId,
  getVoiceEffectPreset,
  normalizeVoiceEffectSegments,
  previewVoiceEffectSnippet,
  resolveEffectiveVoicePitchSemitones,
  stopPreviewVoiceEffectSnippet,
} from '../../utils/studioVoiceEffects';

interface TimeBoxInputProps {
  valueSec: number;
  maxSec: number;
  minSec: number;
  ariaLabel: string;
  testId?: string;
  onCommitSec: (sec: number) => void;
}

const TimeBoxInput: React.FC<TimeBoxInputProps> = ({
  valueSec,
  maxSec,
  minSec,
  ariaLabel,
  testId,
  onCommitSec,
}) => {
  const [draft, setDraft] = useState(() => formatVoiceNoteElapsedTime(valueSec));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setDraft(formatVoiceNoteElapsedTime(valueSec));
    }
  }, [valueSec, focused]);

  const commit = () => {
    const parsed = parseTimeInputToSeconds(draft);
    if (parsed !== null) {
      const clamped = Math.max(minSec, Math.min(maxSec, parsed));
      onCommitSec(Number(clamped.toFixed(2)));
      setDraft(formatVoiceNoteElapsedTime(clamped));
    } else {
      setDraft(formatVoiceNoteElapsedTime(valueSec));
    }
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      data-testid={testId}
      aria-label={ariaLabel}
      value={draft}
      onFocus={() => setFocused(true)}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => {
        setFocused(false);
        commit();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.currentTarget.blur();
        }
      }}
      className="w-14 h-7 px-1.5 rounded-lg studio-input-inset text-center font-mono text-[11px] font-bold text-[#1F2421] tabular-nums shrink-0"
    />
  );
};

interface VoiceNoteBuilderPanelProps {
  audioLibrary: ImportedVoiceAudioItem[];
  activeAudioId: string | null;
  isImportingAudio: boolean;
  audioImportError: string | null;
  onImportAudioFile: (file: File) => void;
  onSelectAudioId: (id: string) => void;
  onRemoveAudioId: (id: string) => void;
  onClearImportError: () => void;
  config: VoiceNoteConfig;
  onChangeConfig: (patch: Partial<VoiceNoteConfig>) => void;
  // Audio time intervals (for both Phone Audio and Quran)
  activeAudioTotalSec: number;
  activeRawPeaks: number[];
  activeIntervals: VoiceAudioInterval[];
  onChangeIntervals: (next: VoiceAudioInterval[]) => void;
  // Quran integration props
  selectedSurahs: StudioSurahSelection[];
  playlistSummaryLabel: string;
  isLoadingVerses: boolean;
  isDecodingQuranPeaks: boolean;
  isApplyingVoiceEffect?: boolean;
  voiceEffectProgress?: number;
  voiceEffectError?: string | null;
  onClearVoiceEffectError?: () => void;
  reciterId: string;
  selectedReciter: Reciter;
  onOpenSurahPicker: () => void;
  onApplySurahCompilation: (surahNums: number[]) => void;
  onUpdateSurahRange: (selectionId: string, startAyah: number, endAyah: number) => void;
  onSelectReciter: (reciter: Reciter) => void;
  subtitleCount?: number;
  subtitlesEnabled?: boolean;
  onOpenSubtitlesDrawer?: () => void;
  simTimeSec?: number;
  canvasElements?: StudioCanvasElementsConfig;
  isCanvasEditMode?: boolean;
  onToggleCanvasEditMode?: () => void;
  onUpdateCanvasElement?: (
    id: StudioCanvasElementId,
    patch: Partial<CanvasElementTransform>
  ) => void;
  onResetCanvasElements?: () => void;
}

export const VoiceNoteBuilderPanel: React.FC<VoiceNoteBuilderPanelProps> = ({
  audioLibrary,
  activeAudioId,
  isImportingAudio,
  audioImportError,
  onImportAudioFile,
  onSelectAudioId,
  onRemoveAudioId,
  onClearImportError,
  config,
  onChangeConfig,
  activeAudioTotalSec,
  activeRawPeaks,
  activeIntervals,
  onChangeIntervals,
  selectedSurahs,
  playlistSummaryLabel,
  isLoadingVerses,
  isDecodingQuranPeaks,
  isApplyingVoiceEffect = false,
  voiceEffectProgress = 0,
  voiceEffectError = null,
  onClearVoiceEffectError,
  reciterId,
  selectedReciter,
  onOpenSurahPicker,
  onApplySurahCompilation,
  onUpdateSurahRange,
  onSelectReciter,
  subtitleCount = 0,
  subtitlesEnabled = true,
  onOpenSubtitlesDrawer,
  simTimeSec,
  canvasElements,
  isCanvasEditMode = false,
  onToggleCanvasEditMode,
  onUpdateCanvasElement,
  onResetCanvasElements,
}) => {
  const normCanvasEls = normalizeCanvasElementsConfig(canvasElements);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [openCategory, setOpenCategory] = useState<string | null>(null);
  const [isPreviewingVoiceFx, setIsPreviewingVoiceFx] = useState<boolean>(false);
  const [voiceFxCategory, setVoiceFxCategory] =
    useState<VoiceEffectCategoryId>('all');
  const [voiceFxQuery, setVoiceFxQuery] = useState<string>('');
  const toggleCategory = (id: string) =>
    setOpenCategory((prev) => (prev === id ? null : id));
  const vn = normalizeVoiceNoteConfig(config);
  const activeVoiceItem =
    audioLibrary.find((a) => a.id === activeAudioId) || audioLibrary[0] || null;
  const activeVoicePreset = getVoiceEffectPreset(vn.voiceEffectId);
  const effectivePitchSt = resolveEffectiveVoicePitchSemitones(
    vn.voiceEffectId,
    vn.voicePitchSemitones
  );
  const filteredVoicePresets = VOICE_EFFECT_PRESETS.filter((preset) => {
    if (voiceFxCategory !== 'all' && preset.category !== voiceFxCategory) {
      return false;
    }
    const q = voiceFxQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      preset.label.toLowerCase().includes(q) ||
      preset.shortLabel.toLowerCase().includes(q) ||
      preset.description.toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    return () => {
      stopPreviewVoiceEffectSnippet();
    };
  }, []);
  const isQuranSource = vn.audioSource === 'quran';
  const primarySel = selectedSurahs[0];
  const primaryMeta = primarySel
    ? ALL_114_SURAHS.find((s) => s.number === primarySel.surahNumber) || ALL_114_SURAHS[0]
    : ALL_114_SURAHS[0];
  const primaryNorm = primarySel
    ? normalizeVerseRange(primarySel.startAyah, primarySel.endAyah, primaryMeta.numberOfAyahs)
    : { startAyah: 1, endAyah: Math.min(5, primaryMeta.numberOfAyahs) };

  const normalizedIntervals = normalizeVoiceAudioIntervals(activeIntervals, activeAudioTotalSec);
  const isFullSelected = isFullAudioIntervalSelection(normalizedIntervals, activeAudioTotalSec);
  const selectedTotalSec = normalizedIntervals.reduce(
    (sum, iv) => sum + Math.max(0, iv.endSec - iv.startSec),
    0
  );
  const overviewBars = resampleWaveformPeaks(activeRawPeaks, 56);
  const messageCharCount = vn.messageText.trim().length;
  const approxLinesCount = messageCharCount > 0 ? Math.max(1, Math.ceil(messageCharCount / 36)) : 0;
  const approxPagesCount =
    approxLinesCount > 3 ? Math.max(1, Math.ceil(approxLinesCount / 3)) : 1;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportAudioFile(file);
    }
    e.target.value = '';
  };

  const updateInterval = (idx: number, startSec: number, endSec: number) => {
    const next = normalizedIntervals.map((iv, i) =>
      i === idx
        ? {
            ...iv,
            startSec: Number(Math.max(0, Math.min(activeAudioTotalSec - 0.5, startSec)).toFixed(2)),
            endSec: Number(
              Math.max(
                Math.min(activeAudioTotalSec, startSec + 0.5),
                Math.min(activeAudioTotalSec, endSec)
              ).toFixed(2)
            ),
          }
        : iv
    );
    onChangeIntervals(next);
  };

  return (
    <div className="space-y-2.5" data-testid="voice-note-builder-panel">
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*,video/*,.mp3,.m4a,.aac,.wav,.ogg,.opus,.webm,.flac,.amr,.3gp,.mp4,.mov,.m4v,.mkv"
        data-testid="voice-note-audio-file-input"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* 1. Audio Source (Phone or Quran) */}
      <StudioCategoryBar
        id="audio_source"
        title="Choisir ou importer l’audio de la vidéo"
        summary={
          !isQuranSource
            ? audioLibrary.length > 0
              ? `Audio téléphone · ${audioLibrary.length} fichier${audioLibrary.length > 1 ? 's' : ''}`
              : 'Importer un fichier audio ou une vidéo sonore'
            : `Récitation du Coran · ${playlistSummaryLabel}`
        }
        icon={AudioLines}
        isOpen={openCategory === 'audio_source'}
        onToggle={() => toggleCategory('audio_source')}
      >
        <div className="space-y-2">
          <div className="text-xs font-bold text-[#1F2421]">Source audio de la Note</div>
          <div
            role="tablist"
            aria-label="Source audio"
            className="grid grid-cols-2 gap-1.5 p-1 rounded-full studio-well-inset text-xs font-semibold"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isQuranSource}
              data-testid="voice-note-source-phone"
              onClick={() => onChangeConfig({ audioSource: 'phone' })}
              className={`h-9 px-3 rounded-full inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all truncate ${
                !isQuranSource ? 'studio-pill-mint' : 'text-[#4F5551] hover:text-[#1F2421]'
              }`}
            >
              <AudioLines className="w-3.5 h-3.5 shrink-0" />
              <span>Audio téléphone</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isQuranSource}
              data-testid="voice-note-source-quran"
              onClick={() => onChangeConfig({ audioSource: 'quran' })}
              className={`h-9 px-3 rounded-full inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all truncate ${
                isQuranSource ? 'studio-pill-mint' : 'text-[#4F5551] hover:text-[#1F2421]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>Coran (Récitation)</span>
            </button>
          </div>
        </div>

        {/* SOURCE 1: PHONE AUDIO IMPORT */}
        {!isQuranSource && (
          <section className="space-y-3 pt-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1F2421]">
                <AudioLines className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                <span>Audio depuis votre téléphone</span>
              </div>
              {audioLibrary.length > 0 && (
                <span className="text-[11px] font-mono font-semibold text-[#565C58] tabular-nums">
                  {audioLibrary.length} audio{audioLibrary.length > 1 ? 's' : ''}
                </span>
              )}
            </div>

          <button
            type="button"
            data-testid="voice-note-import-audio-btn"
            disabled={isImportingAudio}
            onClick={() => fileInputRef.current?.click()}
            className="w-full h-12 px-4 rounded-2xl studio-pill-mint flex items-center justify-center gap-2.5 text-xs sm:text-sm font-bold cursor-pointer transition-all disabled:opacity-60"
          >
            {isImportingAudio ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>Chargement de l’audio...</span>
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 shrink-0" />
                <span>
                  {audioLibrary.length > 0
                    ? 'Importer un autre audio / vidéo (MP3, M4A, MP4...)'
                    : 'Importer un audio ou une vidéo'}
                </span>
              </>
            )}
          </button>

          {audioImportError && (
            <div className="rounded-2xl px-3.5 py-2.5 bg-[#FCE8E6] border border-[#DC2626]/25 text-[#991B1B] text-xs flex items-center justify-between gap-2">
              <span className="leading-snug">{audioImportError}</span>
              <button
                type="button"
                onClick={onClearImportError}
                className="text-[11px] font-bold underline shrink-0 cursor-pointer"
              >
                OK
              </button>
            </div>
          )}

          {audioLibrary.length === 0 ? (
            <div className="rounded-2xl studio-input-inset px-3.5 py-3 text-[11.5px] text-[#565C58] leading-relaxed">
              Sélectionnez un fichier audio ou mémo vocal sur votre téléphone : il se charge instantanément avec son onde animée.
            </div>
          ) : (
            <div className="space-y-2">
              {audioLibrary.map((item) => {
                const isActive = item.id === activeAudioId;
                const miniPeaks = resampleWaveformPeaks(item.peaks, 26);
                return (
                  <div
                    key={item.id}
                    data-testid={`voice-note-audio-item-${item.id}`}
                    className={`rounded-2xl p-2.5 flex items-center gap-2.5 transition-all border ${
                      isActive
                        ? 'bg-[#EFF6FF] border-[#2563EB]/35 shadow-sm'
                        : 'bg-[#F4F2EC] border-[#CECBC2] hover:bg-white/80'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectAudioId(item.id)}
                      className="flex-1 min-w-0 flex items-center gap-2.5 text-left cursor-pointer"
                    >
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                          isActive ? 'studio-pill-mint' : 'studio-pill-raised'
                        }`}
                      >
                        {isActive ? (
                          <Check className="w-3.5 h-3.5 text-white stroke-[2.6]" />
                        ) : (
                          <AudioLines className="w-3.5 h-3.5 text-[#565C58]" />
                        )}
                      </span>

                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-[#1F2421] truncate">
                          {item.name}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10.5px] font-mono font-semibold text-[#1D4ED8] tabular-nums">
                            {formatVoiceNoteElapsedTime(item.durationSec)}
                          </span>
                          <span className="text-[10px] text-[#6B716D] tabular-nums">
                            • {formatStudioBytes(item.sizeBytes)}
                          </span>
                          <div className="flex items-center gap-[2px] h-3 ml-auto shrink-0" aria-hidden="true">
                            {miniPeaks.map((p, idx) => (
                              <span
                                key={idx}
                                className="w-[2px] rounded-full"
                                style={{
                                  height: `${Math.max(25, Math.round(p * 100))}%`,
                                  backgroundColor: isActive ? '#2563EB' : '#9CA3AF',
                                }}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      aria-label={`Supprimer ${item.name}`}
                      onClick={() => onRemoveAudioId(item.id)}
                      className="w-7 h-7 rounded-full studio-pill-raised hover:bg-[#EE9B98]/40 text-[#9B3431] flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}

              <button
                type="button"
                data-testid="voice-note-open-voice-fx-shortcut"
                onClick={() => setOpenCategory('voice_effect')}
                className="w-full h-9 px-3 rounded-xl studio-pill-raised text-[11px] font-bold text-[#1D4ED8] flex items-center justify-between gap-2 cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5 truncate">
                  <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                  <span>Modèle de voix : {activeVoicePreset.label}</span>
                </span>
                <span className="text-[10px] font-mono tabular-nums text-[#4F5551]">
                  {effectivePitchSt === 0
                    ? '0 st'
                    : `${effectivePitchSt > 0 ? '+' : ''}${effectivePitchSt} st`}
                </span>
              </button>
            </div>
          )}

        </section>
        )}

        {/* SOURCE 2: QURAN SURAH + VERSES + RECITER */}
        {isQuranSource && (
          <section className="space-y-3.5 pt-1" data-testid="voice-note-quran-section">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              data-testid="voice-note-quran-surah-btn"
              onClick={onOpenSurahPicker}
              className="flex-1 min-w-0 h-11 px-3.5 rounded-2xl studio-pill-raised flex items-center justify-between gap-2 cursor-pointer transition-all"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span className="w-7 h-7 rounded-xl studio-pill-mint flex items-center justify-center shrink-0">
                  <Layers className="w-3.5 h-3.5 text-white" />
                </span>
                <span className="text-xs font-bold text-[#1F2421] truncate">
                  {playlistSummaryLabel}
                </span>
              </span>
              <ChevronRight className="w-4 h-4 text-[#565C58] shrink-0" />
            </button>
            {(isLoadingVerses || isDecodingQuranPeaks) && (
              <Loader2 className="w-4 h-4 animate-spin text-[#2563EB] shrink-0" />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => onApplySurahCompilation([1])}
              className="h-7 px-3 rounded-full studio-pill-raised font-semibold cursor-pointer"
            >
              Al-Fatiha
            </button>
            <button
              type="button"
              onClick={() => onApplySurahCompilation([112, 113, 114])}
              className="h-7 px-3 rounded-full studio-pill-raised font-semibold cursor-pointer"
            >
              3 Qul
            </button>
            {primarySel && (
              <button
                type="button"
                onClick={() =>
                  onUpdateSurahRange(primarySel.id, 1, Math.min(10, primaryMeta.numberOfAyahs))
                }
                className="h-7 px-3 rounded-full studio-pill-raised font-semibold cursor-pointer"
              >
                1→{Math.min(10, primaryMeta.numberOfAyahs)}
              </button>
            )}
          </div>

          {primarySel && (
            <div className="grid grid-cols-2 gap-2">
              <select
                aria-label="Premier verset"
                value={primaryNorm.startAyah}
                onChange={(e) => {
                  const nextStart = Number(e.target.value);
                  onUpdateSurahRange(
                    primarySel.id,
                    nextStart,
                    Math.max(nextStart, primaryNorm.endAyah)
                  );
                }}
                className="w-full h-9 px-3 rounded-xl studio-input-inset text-xs font-semibold text-[#1F2421] tabular-nums cursor-pointer"
              >
                {Array.from({ length: primaryMeta.numberOfAyahs }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n} className="bg-white text-[#1F2421]">
                    Du verset {n}
                  </option>
                ))}
              </select>
              <select
                aria-label="Dernier verset"
                value={primaryNorm.endAyah}
                onChange={(e) => {
                  const nextEnd = Number(e.target.value);
                  onUpdateSurahRange(primarySel.id, primaryNorm.startAyah, nextEnd);
                }}
                className="w-full h-9 px-3 rounded-xl studio-input-inset text-xs font-semibold text-[#1F2421] tabular-nums cursor-pointer"
              >
                {Array.from(
                  { length: primaryMeta.numberOfAyahs - primaryNorm.startAyah + 1 },
                  (_, i) => primaryNorm.startAyah + i
                ).map((n) => (
                  <option key={n} value={n} className="bg-white text-[#1F2421]">
                    Au verset {n}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Reciter Compact Selector */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-[#1F2421] inline-flex items-center gap-1.5">
                <Headphones className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <span>Récitateur</span>
              </span>
              <span className="text-[11px] font-semibold text-[#1D4ED8] truncate max-w-[60%]">
                {selectedReciter.name}
              </span>
            </div>
            <div className="divide-y divide-[#D4D1C8] rounded-2xl studio-input-inset px-2 py-1 max-h-[170px] overflow-y-auto no-scrollbar">
              {RECITERS.map((r) => {
                const active = r.id === reciterId;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => onSelectReciter(r)}
                    className={`w-full py-2 px-2.5 flex items-center justify-between gap-2 text-left cursor-pointer transition-all rounded-xl my-0.5 ${
                      active ? 'studio-pill-mint' : 'text-[#1F2421] hover:bg-white/75'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{r.name}</div>
                      <div
                        className={`text-[10.5px] truncate ${
                          active ? 'text-white/85' : 'text-[#565C58]'
                        }`}
                      >
                        {r.style}
                      </div>
                    </div>
                    {active && <Check className="w-3.5 h-3.5 text-white stroke-[2.6] shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Display Mode: Synchronized Quran Verses OR Custom Quote */}
          <div className="space-y-2 pt-2 border-t border-[#D4D1C8]">
            <div className="text-[11px] font-bold text-[#1F2421]">
              Texte affiché sur la Note Audio
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-full studio-well-inset text-xs font-semibold">
              <button
                type="button"
                data-testid="voice-note-quran-display-verses"
                onClick={() => onChangeConfig({ quranDisplayMode: 'verses' })}
                className={`h-8 rounded-full cursor-pointer transition-all ${
                  vn.quranDisplayMode === 'verses'
                    ? 'studio-pill-mint'
                    : 'text-[#4F5551] hover:text-[#1F2421]'
                }`}
              >
                Versets du Coran
              </button>
              <button
                type="button"
                data-testid="voice-note-quran-display-custom"
                onClick={() => onChangeConfig({ quranDisplayMode: 'custom_message' })}
                className={`h-8 rounded-full cursor-pointer transition-all ${
                  vn.quranDisplayMode === 'custom_message'
                    ? 'studio-pill-mint'
                    : 'text-[#4F5551] hover:text-[#1F2421]'
                }`}
              >
                Texte libre
              </button>
            </div>

            {vn.quranDisplayMode === 'verses' && (
              <div className="flex flex-wrap gap-1.5 pt-1 text-xs font-semibold">
                {[
                  {
                    label: 'Arabe',
                    val: vn.showQuranArabic,
                    toggle: () => onChangeConfig({ showQuranArabic: !vn.showQuranArabic }),
                  },
                  {
                    label: 'Phonétique',
                    val: vn.showQuranPhonetics,
                    toggle: () =>
                      onChangeConfig({ showQuranPhonetics: !vn.showQuranPhonetics }),
                  },
                  {
                    label: 'Français',
                    val: vn.showQuranFrench,
                    toggle: () => onChangeConfig({ showQuranFrench: !vn.showQuranFrench }),
                  },
                ].map((lang) => (
                  <button
                    key={lang.label}
                    type="button"
                    aria-pressed={lang.val}
                    onClick={lang.toggle}
                    className={`h-7 px-3 rounded-full inline-flex items-center gap-1 cursor-pointer transition-all ${
                      lang.val ? 'studio-pill-mint' : 'studio-pill-raised text-[#565C58]'
                    }`}
                  >
                    {lang.val && <Check className="w-3 h-3 stroke-[2.5]" />}
                    <span>{lang.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
        )}
      </StudioCategoryBar>

      {/* 1b. VOICE MODULATION & MODELS (for imported phone audio) */}
      {!isQuranSource && (
        <StudioCategoryBar
          id="voice_effect"
          title={`Modèle de voix & Effets (${VOICE_EFFECT_PRESETS.length})`}
          summary={`${activeVoicePreset.label}${
            effectivePitchSt !== 0
              ? ` • ${effectivePitchSt > 0 ? '+' : ''}${effectivePitchSt} st`
              : ''
          }${
            vn.voiceEffectSegments.length > 0
              ? ` • ${vn.voiceEffectSegments.length} période(s)`
              : ''
          }`}
          icon={SlidersHorizontal}
          isOpen={openCategory === 'voice_effect'}
          onToggle={() => toggleCategory('voice_effect')}
        >
          <section data-testid="voice-note-voice-effects-panel" className="space-y-3">
            {activeVoiceItem ? (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#4F5551] truncate">
                  Audio : {activeVoiceItem.name}
                </span>
                <button
                  type="button"
                  data-testid="voice-note-voice-fx-preview-btn"
                  onClick={() => {
                    if (isPreviewingVoiceFx) {
                      stopPreviewVoiceEffectSnippet();
                      setIsPreviewingVoiceFx(false);
                      return;
                    }
                    setIsPreviewingVoiceFx(true);
                    const startSec =
                      typeof simTimeSec === 'number' &&
                      Number.isFinite(simTimeSec) &&
                      simTimeSec > 0.25 &&
                      simTimeSec < Math.max(0, activeAudioTotalSec - 0.5)
                        ? simTimeSec
                        : normalizedIntervals[0]?.startSec || 0;
                    previewVoiceEffectSnippet(
                      activeVoiceItem.buffer,
                      vn.voiceEffectId,
                      vn.voicePitchSemitones,
                      startSec,
                      3.5,
                      () => setIsPreviewingVoiceFx(false)
                    ).catch(() => setIsPreviewingVoiceFx(false));
                  }}
                  className={`h-7 px-2.5 rounded-full text-[10.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 ${
                    isPreviewingVoiceFx
                      ? 'bg-[#2563EB] text-white'
                      : 'studio-pill-mint'
                  }`}
                >
                  {isPreviewingVoiceFx ? (
                    <>
                      <Square className="w-2.5 h-2.5 fill-current" />
                      <span>Arrêter</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Écouter (3,5s)</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="rounded-xl studio-input-inset px-3 py-2 text-[11px] text-[#565C58]">
                Importez un audio ci-dessus pour écouter et appliquer le rendu sur votre voix.
              </div>
            )}

            {isApplyingVoiceEffect && (
              <div
                data-testid="voice-note-voice-fx-progress"
                className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-2 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold text-[#1D4ED8]">
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Loader2 className="w-3 h-3 animate-spin shrink-0" />
                    <span className="truncate">
                      Application de « {activeVoicePreset.label} »…
                    </span>
                  </span>
                  <span className="font-mono font-bold tabular-nums shrink-0">
                    {Math.max(0, Math.min(100, Math.round(voiceEffectProgress)))}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#DBEAFE] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#2563EB] transition-all duration-200"
                    style={{ width: `${Math.max(4, Math.min(100, voiceEffectProgress))}%` }}
                  />
                </div>
              </div>
            )}

            {voiceEffectError && (
              <div
                data-testid="voice-note-voice-fx-error"
                className="rounded-xl bg-[#FEE2E2] border border-[#FECACA] px-2.5 py-2 flex items-center justify-between gap-2 text-[10.5px] font-semibold text-[#991B1B]"
              >
                <span className="leading-snug">{voiceEffectError}</span>
                {onClearVoiceEffectError && (
                  <button
                    type="button"
                    onClick={onClearVoiceEffectError}
                    className="text-[10px] underline shrink-0 cursor-pointer"
                  >
                    Fermer
                  </button>
                )}
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="relative flex-1">
                  <Search className="w-3 h-3 text-[#6D736E] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    data-testid="voice-note-voice-fx-search"
                    value={voiceFxQuery}
                    onChange={(e) => setVoiceFxQuery(e.target.value)}
                    placeholder="Rechercher grave mystérieux, robot, écho, grande salle, micro…"
                    className="w-full h-7 pl-7 pr-2.5 rounded-full studio-input-inset text-[11px] text-[#1F2421] placeholder:text-[#787E7A]"
                  />
                </div>
                <span className="text-[10px] font-mono font-bold text-[#1D4ED8] tabular-nums shrink-0">
                  {filteredVoicePresets.length} / {VOICE_EFFECT_PRESETS.length}
                </span>
              </div>

              <div className="flex flex-wrap gap-1">
                {VOICE_EFFECT_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    data-testid={`voice-note-fx-cat-${cat.id}`}
                    onClick={() => setVoiceFxCategory(cat.id)}
                    className={`h-6 px-2 rounded-full text-[10px] font-semibold cursor-pointer whitespace-nowrap transition-all ${
                      voiceFxCategory === cat.id
                        ? 'studio-pill-mint'
                        : 'bg-white/75 text-[#4F5551] ring-1 ring-[#D4D1C8] hover:bg-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredVoicePresets.length === 0 ? (
              <div className="py-4 rounded-xl studio-input-inset text-center text-[11px] text-[#565C58]">
                Aucun modèle de voix trouvé pour cette recherche.
              </div>
            ) : (
              <div
                data-testid="voice-note-voice-fx-grid"
                className="grid grid-cols-2 gap-1.5 max-h-[280px] overflow-y-auto no-scrollbar pr-0.5"
              >
                {filteredVoicePresets.map((preset) => {
                  const selected = vn.voiceEffectId === preset.id;
                  const pitchLabel =
                    preset.defaultPitchSemitones !== 0
                      ? `${preset.defaultPitchSemitones > 0 ? '+' : ''}${preset.defaultPitchSemitones}`
                      : null;
                  const badgeText =
                    preset.category === 'mystery_fx'
                      ? pitchLabel
                        ? `${pitchLabel} · FX`
                        : 'Sound FX'
                      : pitchLabel
                      ? pitchLabel
                      : preset.echoMix && preset.echoMix > 0
                      ? 'Écho'
                      : preset.reverbMix >= 0.15
                      ? 'Salle'
                      : preset.id.startsWith('mic_') || preset.id.includes('condenser')
                      ? 'Micro'
                      : null;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      data-testid={`voice-note-fx-${preset.id}`}
                      aria-pressed={selected}
                      onClick={() => {
                        stopPreviewVoiceEffectSnippet();
                        setIsPreviewingVoiceFx(false);
                        onChangeConfig({
                          voiceEffectId: preset.id,
                          voicePitchSemitones: null,
                        });
                      }}
                      className={`p-2 rounded-xl text-left cursor-pointer transition-all ${
                        selected
                          ? 'studio-pill-mint'
                          : 'bg-white/85 hover:bg-white ring-1 ring-[#D4D1C8] text-[#1F2421]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-bold truncate">
                          {preset.label}
                        </span>
                        {badgeText && (
                          <span
                            className={`text-[9.5px] font-mono tabular-nums shrink-0 ${
                              selected ? 'text-white/90' : 'text-[#1D4ED8]'
                            }`}
                          >
                            {badgeText}
                          </span>
                        )}
                      </div>
                      <div
                        className={`text-[9.5px] truncate mt-0.5 ${
                          selected ? 'text-white/85' : 'text-[#565C58]'
                        }`}
                      >
                        {preset.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="rounded-2xl studio-input-inset p-2.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[10.5px]">
                <span className="font-bold text-[#1F2421]">
                  Ton : Grave ↔ Aigu
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-[#1D4ED8] tabular-nums">
                    {effectivePitchSt === 0
                      ? 'Normal (0 st)'
                      : `${effectivePitchSt > 0 ? '+' : ''}${effectivePitchSt} st`}
                  </span>
                  {(vn.voiceEffectId !== 'original' ||
                    vn.voicePitchSemitones !== null) && (
                    <button
                      type="button"
                      onClick={() =>
                        onChangeConfig({
                          voiceEffectId: 'original',
                          voicePitchSemitones: null,
                        })
                      }
                      aria-label="Réinitialiser la voix"
                      className="text-[10px] font-semibold text-[#565C58] hover:text-[#1D4ED8] inline-flex items-center gap-0.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Origine</span>
                    </button>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[9.5px] font-semibold text-[#565C58] shrink-0">
                  Très grave
                </span>
                <input
                  type="range"
                  data-testid="voice-note-pitch-slider"
                  min={-10}
                  max={10}
                  step={0.5}
                  value={effectivePitchSt}
                  onChange={(e) => {
                    const v = clampVoicePitchSemitones(Number(e.target.value));
                    onChangeConfig({ voicePitchSemitones: v });
                  }}
                  className="flex-1 studio-range-mint cursor-pointer"
                />
                <span className="text-[9.5px] font-semibold text-[#565C58] shrink-0">
                  Aigu
                </span>
              </div>
            </div>

            {/* Timed voice modulation periods [startSec -> endSec] */}
            <div
              data-testid="voice-note-voice-fx-segments-panel"
              className="rounded-2xl studio-input-inset p-2.5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10.5px] font-bold text-[#1F2421] flex items-center gap-1.5">
                    <Clock className="w-3 h-3 text-[#1D4ED8] shrink-0" />
                    <span>Périodes modulées (Début → Fin)</span>
                  </div>
                  <div className="text-[9.5px] text-[#565C58] leading-snug">
                    Rendez la voix grave ou modulée uniquement entre deux moments précis.
                  </div>
                </div>
                <button
                  type="button"
                  data-testid="voice-note-add-fx-segment-btn"
                  onClick={() => {
                    const safeMax = Math.max(1, activeAudioTotalSec || 30);
                    const lastEnd =
                      vn.voiceEffectSegments.length > 0
                        ? vn.voiceEffectSegments[vn.voiceEffectSegments.length - 1].endSec
                        : 0;
                    const baseStart =
                      typeof simTimeSec === 'number' && simTimeSec > 0.1 && simTimeSec < safeMax - 0.5
                        ? simTimeSec
                        : lastEnd < safeMax - 0.5
                        ? lastEnd
                        : 0;
                    const s = Number(Math.max(0, Math.min(safeMax - 0.5, baseStart)).toFixed(2));
                    const e = Number(Math.min(safeMax, s + 4).toFixed(2));
                    const nextSeg: VoiceEffectSegment = {
                      id: createVoiceEffectSegmentId(),
                      startSec: s,
                      endSec: e,
                      voiceEffectId:
                        vn.voiceEffectId !== 'original' ? vn.voiceEffectId : 'gentle_grave_2',
                      voicePitchSemitones: null,
                    };
                    onChangeConfig({
                      voiceEffectSegments: normalizeVoiceEffectSegments(
                        [...vn.voiceEffectSegments, nextSeg],
                        safeMax > 1 ? safeMax : undefined
                      ),
                    });
                  }}
                  className="h-7 px-2.5 rounded-full studio-pill-mint text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Plus className="w-3 h-3" />
                  <span>Ajouter période</span>
                </button>
              </div>

              {vn.voiceEffectSegments.length > 0 && (
                <div className="space-y-2 pt-1">
                  {vn.voiceEffectSegments.map((seg, idx) => {
                    const segPitch = resolveEffectiveVoicePitchSemitones(
                      seg.voiceEffectId,
                      seg.voicePitchSemitones
                    );
                    const maxTotal = Math.max(1, activeAudioTotalSec || 3600);
                    const updateSeg = (patch: Partial<VoiceEffectSegment>) => {
                      const next = vn.voiceEffectSegments.map((item) =>
                        item.id === seg.id ? { ...item, ...patch } : item
                      );
                      onChangeConfig({
                        voiceEffectSegments: normalizeVoiceEffectSegments(next),
                      });
                    };

                    return (
                      <div
                        key={seg.id}
                        data-testid={`voice-note-fx-segment-${idx}`}
                        className="rounded-xl bg-white/85 ring-1 ring-[#D4D1C8] p-2 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-1.5 flex-wrap">
                          <div className="flex items-center gap-1 text-[10px]">
                            <span className="font-mono font-bold text-[#1D4ED8]">
                              #{idx + 1}
                            </span>
                            <TimeBoxInput
                              valueSec={seg.startSec}
                              minSec={0}
                              maxSec={Math.max(0, seg.endSec - 0.1)}
                              ariaLabel={`Début période ${idx + 1}`}
                              testId={`voice-note-fx-seg-start-${idx}`}
                              onCommitSec={(val) => updateSeg({ startSec: val })}
                            />
                            <span className="text-[#565C58] font-bold">→</span>
                            <TimeBoxInput
                              valueSec={seg.endSec}
                              minSec={seg.startSec + 0.1}
                              maxSec={maxTotal}
                              ariaLabel={`Fin période ${idx + 1}`}
                              testId={`voice-note-fx-seg-end-${idx}`}
                              onCommitSec={(val) => updateSeg({ endSec: val })}
                            />
                          </div>

                          <div className="flex items-center gap-1">
                            {typeof simTimeSec === 'number' && (
                              <button
                                type="button"
                                title="Définir le début sur le curseur de lecture"
                                onClick={() => {
                                  const s = Number(Math.max(0, simTimeSec).toFixed(2));
                                  const dur = Math.max(0.5, seg.endSec - seg.startSec);
                                  updateSeg({
                                    startSec: s,
                                    endSec: Number((s + dur).toFixed(2)),
                                  });
                                }}
                                className="h-6 px-1.5 rounded-lg studio-pill-raised text-[9.5px] font-bold text-[#1D4ED8] cursor-pointer"
                              >
                                Curseur
                              </button>
                            )}
                            {activeVoiceItem && (
                              <button
                                type="button"
                                title="Écouter cet extrait modulé"
                                onClick={() => {
                                  setIsPreviewingVoiceFx(true);
                                  previewVoiceEffectSnippet(
                                    activeVoiceItem.buffer,
                                    seg.voiceEffectId,
                                    seg.voicePitchSemitones,
                                    seg.startSec,
                                    Math.min(4, Math.max(1, seg.endSec - seg.startSec)),
                                    () => setIsPreviewingVoiceFx(false)
                                  ).catch(() => setIsPreviewingVoiceFx(false));
                                }}
                                className="w-6 h-6 rounded-full studio-pill-raised text-[#1D4ED8] flex items-center justify-center cursor-pointer"
                              >
                                <Volume2 className="w-3 h-3" />
                              </button>
                            )}
                            <button
                              type="button"
                              aria-label={`Supprimer période ${idx + 1}`}
                              onClick={() =>
                                onChangeConfig({
                                  voiceEffectSegments: vn.voiceEffectSegments.filter(
                                    (x) => x.id !== seg.id
                                  ),
                                })
                              }
                              className="w-6 h-6 rounded-full studio-pill-raised text-[#9B3431] flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-[1fr_auto] items-center gap-1.5">
                          <select
                            data-testid={`voice-note-fx-seg-model-${idx}`}
                            aria-label={`Modèle période ${idx + 1}`}
                            value={seg.voiceEffectId}
                            onChange={(e) =>
                              updateSeg({
                                voiceEffectId: e.target.value as VoiceEffectPresetId,
                                voicePitchSemitones: null,
                              })
                            }
                            className="h-7 px-2 rounded-lg bg-white ring-1 ring-[#C6C3BA] text-[10.5px] font-bold text-[#1D4ED8] cursor-pointer min-w-0"
                          >
                            {VOICE_EFFECT_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                              <optgroup key={cat.id} label={cat.groupLabel}>
                                {VOICE_EFFECT_PRESETS.filter((p) => p.category === cat.id).map(
                                  (preset) => (
                                    <option key={preset.id} value={preset.id}>
                                      {preset.label}
                                      {preset.defaultPitchSemitones !== 0
                                        ? ` (${preset.defaultPitchSemitones > 0 ? '+' : ''}${preset.defaultPitchSemitones} st)`
                                        : ''}
                                    </option>
                                  )
                                )}
                              </optgroup>
                            ))}
                          </select>
                          <span className="font-mono text-[10px] font-bold text-[#1D4ED8] tabular-nums px-1">
                            {segPitch > 0 ? `+${segPitch}` : segPitch} st
                          </span>
                        </div>

                        <input
                          type="range"
                          min={-10}
                          max={10}
                          step={0.5}
                          aria-label={`Hauteur tonale période ${idx + 1}`}
                          value={segPitch}
                          onChange={(e) =>
                            updateSeg({
                              voicePitchSemitones: clampVoicePitchSemitones(Number(e.target.value)),
                            })
                          }
                          className="w-full studio-range-mint cursor-pointer"
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </StudioCategoryBar>
      )}

      {/* 2. TIME INTERVAL SELECTOR (for active Phone Audio OR Quran Audio) */}
      {activeAudioTotalSec > 0.6 && (
        <StudioCategoryBar
          id="audio_trim"
          title="Couper et garder certains passages de l’audio"
          summary={`${formatVoiceNoteElapsedTime(selectedTotalSec)} sélectionnés sur ${formatVoiceNoteElapsedTime(activeAudioTotalSec)}`}
          icon={Scissors}
          isOpen={openCategory === 'audio_trim'}
          onToggle={() => toggleCategory('audio_trim')}
        >
          <section
            data-testid="voice-note-intervals-panel"
            className="space-y-3"
          >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#1F2421]">
              <Scissors className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
              <span>Intervalles à lire dans la vidéo</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-mono font-bold text-[#1D4ED8] tabular-nums">
                {formatVoiceNoteElapsedTime(selectedTotalSec)} /{' '}
                {formatVoiceNoteElapsedTime(activeAudioTotalSec)}
              </span>
              {!isFullSelected && (
                <button
                  type="button"
                  data-testid="voice-note-intervals-reset-btn"
                  onClick={() => onChangeIntervals([])}
                  title="Tout lire"
                  className="h-6 px-2 rounded-full studio-pill-raised text-[10.5px] font-semibold text-[#1D4ED8] inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                  <span>Tout</span>
                </button>
              )}
            </div>
          </div>

          {/* Visual Waveform Overview Highlighting Active Time Slices */}
          <div
            className="rounded-xl studio-input-inset px-2.5 py-2 flex items-center gap-[2px] h-9"
            aria-label="Aperçu des passages sélectionnés"
          >
            {overviewBars.map((p, idx) => {
              const barTime = (idx / Math.max(1, overviewBars.length - 1)) * activeAudioTotalSec;
              const inSlice = normalizedIntervals.some(
                (iv) => barTime >= iv.startSec && barTime <= iv.endSec
              );
              return (
                <span
                  key={idx}
                  className="flex-1 rounded-full transition-colors"
                  style={{
                    height: `${Math.max(24, Math.round(p * 100))}%`,
                    backgroundColor: inSlice ? '#2563EB' : '#C8C5BC',
                    opacity: inSlice ? 1 : 0.45,
                  }}
                />
              );
            })}
          </div>

          {/* Quick Duration Chips */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            {[15, 30, 60]
              .filter((sec) => sec < activeAudioTotalSec - 0.5)
              .map((sec) => {
                const first: VoiceAudioInterval = normalizedIntervals[0] || {
                  id: 'iv_1',
                  startSec: 0,
                  endSec: sec,
                };
                const active =
                  normalizedIntervals.length === 1 &&
                  Math.abs(first.endSec - first.startSec - sec) <= 0.4;
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => {
                      const start = Math.min(first.startSec, Math.max(0, activeAudioTotalSec - sec));
                      onChangeIntervals([
                        {
                          id: first.id || 'iv_1',
                          startSec: Number(start.toFixed(2)),
                          endSec: Number(Math.min(activeAudioTotalSec, start + sec).toFixed(2)),
                        },
                      ]);
                    }}
                    className={`h-7 px-2.5 rounded-full font-semibold cursor-pointer transition-all ${
                      active ? 'studio-pill-mint' : 'studio-pill-raised'
                    }`}
                  >
                    {sec}s
                  </button>
                );
              })}
            <button
              type="button"
              onClick={() => onChangeIntervals([])}
              className={`h-7 px-2.5 rounded-full font-semibold cursor-pointer transition-all ${
                isFullSelected ? 'studio-pill-mint' : 'studio-pill-raised'
              }`}
            >
              Tout l’audio
            </button>
            {activeAudioTotalSec >= 2 && (
              <button
                type="button"
                data-testid="voice-note-add-interval-btn"
                onClick={() => {
                  const nextIv = suggestNextVoiceAudioInterval(
                    normalizedIntervals,
                    activeAudioTotalSec
                  );
                  onChangeIntervals([...normalizedIntervals, nextIv]);
                }}
                className="h-7 px-2.5 rounded-full studio-pill-mint font-semibold inline-flex items-center gap-1 cursor-pointer ml-auto"
              >
                <Plus className="w-3 h-3" />
                <span>Ajouter intervalle</span>
              </button>
            )}
          </div>

          {/* Individual Interval Controls */}
          <div className="space-y-2.5">
            {normalizedIntervals.map((iv, idx) => {
              const dur = Math.max(0.5, iv.endSec - iv.startSec);
              return (
                <div
                  key={iv.id}
                  data-testid={`voice-note-interval-row-${idx}`}
                  className="rounded-2xl bg-[#F4F2EC] border border-[#CECBC2] p-2.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#1F2421] inline-flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-[#1D4ED8]" />
                      <span>
                        {normalizedIntervals.length > 1
                          ? `Intervalle ${idx + 1}`
                          : 'Passage sélectionné'}
                      </span>
                      <span className="font-mono text-[#1D4ED8] font-semibold">
                        ({formatVoiceNoteElapsedTime(dur)})
                      </span>
                    </span>

                    {normalizedIntervals.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Supprimer intervalle ${idx + 1}`}
                        onClick={() =>
                          onChangeIntervals(normalizedIntervals.filter((_, i) => i !== idx))
                        }
                        className="w-6 h-6 rounded-full studio-pill-raised hover:bg-[#EE9B98]/40 text-[#9B3431] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {/* Début */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10.5px] font-semibold text-[#565C58] w-10 shrink-0">
                      Début
                    </span>
                    <input
                      type="range"
                      data-testid={`voice-note-interval-start-slider-${idx}`}
                      aria-label={`Début intervalle ${idx + 1}`}
                      min={0}
                      max={Math.max(0, Number((iv.endSec - 0.5).toFixed(2)))}
                      step={0.1}
                      value={iv.startSec}
                      onChange={(e) =>
                        updateInterval(idx, Number(e.target.value), iv.endSec)
                      }
                      className="flex-1 min-w-0 studio-range-mint cursor-pointer"
                    />
                    <TimeBoxInput
                      valueSec={iv.startSec}
                      minSec={0}
                      maxSec={Math.max(0, iv.endSec - 0.5)}
                      ariaLabel={`Temps de début intervalle ${idx + 1}`}
                      testId={`voice-note-interval-start-input-${idx}`}
                      onCommitSec={(sec) => updateInterval(idx, sec, iv.endSec)}
                    />
                  </div>

                  {/* Fin */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10.5px] font-semibold text-[#565C58] w-10 shrink-0">
                      Fin
                    </span>
                    <input
                      type="range"
                      data-testid={`voice-note-interval-end-slider-${idx}`}
                      aria-label={`Fin intervalle ${idx + 1}`}
                      min={Math.min(activeAudioTotalSec, Number((iv.startSec + 0.5).toFixed(2)))}
                      max={activeAudioTotalSec}
                      step={0.1}
                      value={iv.endSec}
                      onChange={(e) =>
                        updateInterval(idx, iv.startSec, Number(e.target.value))
                      }
                      className="flex-1 min-w-0 studio-range-mint cursor-pointer"
                    />
                    <TimeBoxInput
                      valueSec={iv.endSec}
                      minSec={Math.min(activeAudioTotalSec, iv.startSec + 0.5)}
                      maxSec={activeAudioTotalSec}
                      ariaLabel={`Temps de fin intervalle ${idx + 1}`}
                      testId={`voice-note-interval-end-input-${idx}`}
                      onCommitSec={(sec) => updateInterval(idx, iv.startSec, sec)}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          </section>
        </StudioCategoryBar>
      )}

      {/* 3. On-Screen Video Text Only */}
      {(!isQuranSource || vn.quranDisplayMode === 'custom_message') && (
        <StudioCategoryBar
          id="screen_text"
          title="Écrire le texte sur la vidéo"
          summary={
            vn.messageText.trim()
              ? `${messageCharCount} caractères · Affiché sur la vidéo`
              : 'Écrire un titre, un rappel ou un texte libre à l’écran'
          }
          icon={MessageSquareQuote}
          isOpen={openCategory === 'screen_text'}
          onToggle={() => toggleCategory('screen_text')}
        >
          <section className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1F2421]">
                <MessageSquareQuote className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                <span>Texte sur la vidéo (longueur libre)</span>
              </div>
              <div className="flex items-center gap-2">
                {messageCharCount > 0 && (
                  <>
                    <span className="text-[10.5px] font-mono text-[#565C58] tabular-nums">
                      {messageCharCount} car.
                      {vn.longTextMode === 'auto_pages' && approxPagesCount > 1
                        ? ` • ${approxPagesCount} pages`
                        : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => onChangeConfig({ messageText: '' })}
                      className="text-[10.5px] font-semibold text-[#9B3431] hover:underline cursor-pointer"
                    >
                      Effacer
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {VOICE_NOTE_MESSAGE_PRESETS.map((preset) => {
                const active = vn.messageText.trim() === preset.text.trim();
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => onChangeConfig({ messageText: preset.text })}
                    className={`h-7 px-2.5 rounded-full text-[11px] font-semibold cursor-pointer transition-all whitespace-nowrap ${
                      active ? 'studio-pill-mint' : 'studio-pill-raised'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <textarea
              rows={4}
              data-testid="voice-note-message-input"
              aria-label="Message affiché sur la vidéo"
              value={vn.messageText}
              onChange={(e) => onChangeConfig({ messageText: e.target.value })}
              placeholder="Écrivez un titre, un rappel ou un message affiché directement sur la vidéo..."
              className="w-full min-h-[96px] max-h-[260px] px-3.5 py-2.5 rounded-2xl studio-input-inset text-xs sm:text-sm text-[#1F2421] leading-relaxed resize-y"
            />

            {/* Long Text Flow + Unobtrusive Placement + Discretion */}
            <div className="space-y-2.5 pt-1">
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-[#565C58]">
                  Affichage du texte long (sans gêner la vidéo)
                </div>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-full studio-well-inset text-[11px] font-semibold">
                  {(
                    [
                      { id: 'auto_pages', label: 'Pages auto' },
                      { id: 'scroll', label: 'Défilement' },
                      { id: 'static', label: 'Bloc fixe' },
                    ] as Array<{ id: VoiceNoteLongTextMode; label: string }>
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      data-testid={`voice-note-long-text-${mode.id}`}
                      onClick={() => onChangeConfig({ longTextMode: mode.id })}
                      className={`h-7 px-1.5 rounded-full cursor-pointer transition-all truncate ${
                        vn.longTextMode === mode.id
                          ? 'studio-pill-mint'
                          : 'text-[#4F5551] hover:text-[#1F2421]'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-[#565C58]">
                    Position du texte
                  </div>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-full studio-well-inset text-[11px] font-semibold">
                    {(
                      [
                        { id: 'center', label: 'Standard' },
                        { id: 'top', label: 'En haut' },
                        { id: 'bottom', label: 'En bas' },
                      ] as Array<{ id: VoiceNoteTextPosition; label: string }>
                    ).map((pos) => (
                      <button
                        key={pos.id}
                        type="button"
                        data-testid={`voice-note-text-pos-${pos.id}`}
                        onClick={() => onChangeConfig({ textPosition: pos.id })}
                        className={`h-7 px-1.5 rounded-full cursor-pointer transition-all truncate ${
                          vn.textPosition === pos.id
                            ? 'studio-pill-mint'
                            : 'text-[#4F5551] hover:text-[#1F2421]'
                        }`}
                      >
                        {pos.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-[#565C58]">
                    Discrétion / Taille
                  </div>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-full studio-well-inset text-[11px] font-semibold">
                    {(
                      [
                        { id: 'discreet', label: 'Discret' },
                        { id: 'normal', label: 'Normal' },
                        { id: 'large', label: 'Grand' },
                      ] as Array<{ id: VoiceNoteTextDiscretion; label: string }>
                    ).map((sz) => (
                      <button
                        key={sz.id}
                        type="button"
                        data-testid={`voice-note-text-size-${sz.id}`}
                        onClick={() => onChangeConfig({ textDiscretion: sz.id })}
                        className={`h-7 px-1.5 rounded-full cursor-pointer transition-all truncate ${
                          vn.textDiscretion === sz.id
                            ? 'studio-pill-mint'
                            : 'text-[#4F5551] hover:text-[#1F2421]'
                        }`}
                      >
                        {sz.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {onUpdateCanvasElement && (
                <div className="pt-2 border-t border-[#DFDDD5] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#565C58]">
                      Déplacer librement le texte (X / Y)
                    </span>
                    <div className="flex items-center gap-1.5">
                      {onToggleCanvasEditMode && (
                        <button
                          type="button"
                          onClick={onToggleCanvasEditMode}
                          className={`h-6 px-2.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                            isCanvasEditMode ? 'studio-pill-mint' : 'studio-pill-raised text-[#1D4ED8]'
                          }`}
                        >
                          <Move className="w-3 h-3" />
                          <span>{isCanvasEditMode ? 'Terminer' : 'Glisser sur vidéo'}</span>
                        </button>
                      )}
                      {(normCanvasEls.main_text.offsetX !== 0 || normCanvasEls.main_text.offsetY !== 0) && (
                        <button
                          type="button"
                          onClick={() => onUpdateCanvasElement('main_text', { offsetX: 0, offsetY: 0 })}
                          className="h-6 px-2 rounded-full studio-pill-raised text-[10px] font-bold text-[#1D4ED8] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-2.5 h-2.5" />
                          <span>Centrer</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="block space-y-0.5">
                      <div className="flex justify-between text-[9.5px] font-semibold text-[#565C58]">
                        <span>Horizontal X</span>
                        <span className="font-mono text-[#1F2421]">
                          {normCanvasEls.main_text.offsetX > 0
                            ? `+${normCanvasEls.main_text.offsetX}%`
                            : `${normCanvasEls.main_text.offsetX}%`}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={-92}
                        max={92}
                        step={0.5}
                        value={normCanvasEls.main_text.offsetX}
                        aria-label="Position X du texte principal"
                        onChange={(e) =>
                          onUpdateCanvasElement('main_text', { offsetX: Number(e.target.value) })
                        }
                        className="w-full studio-range-mint cursor-pointer"
                      />
                    </label>
                    <label className="block space-y-0.5">
                      <div className="flex justify-between text-[9.5px] font-semibold text-[#565C58]">
                        <span>Vertical Y</span>
                        <span className="font-mono text-[#1F2421]">
                          {normCanvasEls.main_text.offsetY > 0
                            ? `+${normCanvasEls.main_text.offsetY}%`
                            : `${normCanvasEls.main_text.offsetY}%`}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={-92}
                        max={92}
                        step={0.5}
                        value={normCanvasEls.main_text.offsetY}
                        aria-label="Position Y du texte principal"
                        onChange={(e) =>
                          onUpdateCanvasElement('main_text', { offsetY: Number(e.target.value) })
                        }
                        className="w-full studio-range-mint cursor-pointer"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          </section>
        </StudioCategoryBar>
      )}

      {/* 4. Header, Transcript Label & Signature */}
      <StudioCategoryBar
        id="card_labels"
        title="Modifier le titre en haut, le libellé et la signature"
        summary={`${vn.headerLabel || 'Sans en-tête'} · ${vn.footerLabel || 'Sans signature'}`}
        icon={Tag}
        isOpen={openCategory === 'card_labels'}
        onToggle={() => toggleCategory('card_labels')}
      >
        <div className="space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="voice-note-header-input"
                className="text-[11px] font-semibold text-[#565C58]"
              >
                En-tête discret
              </label>
            <div className="flex items-center gap-1">
              {['TODAY', "AUJOURD'HUI", 'RAPPEL', ''].map((chip) => (
                <button
                  key={chip || 'none'}
                  type="button"
                  onClick={() => onChangeConfig({ headerLabel: chip })}
                  className={`h-6 px-2 rounded-full text-[10px] font-semibold cursor-pointer transition-all ${
                    vn.headerLabel === chip ? 'studio-pill-mint' : 'studio-pill-raised'
                  }`}
                >
                  {chip || 'Masquer'}
                </button>
              ))}
            </div>
          </div>
          <input
            id="voice-note-header-input"
            type="text"
            value={vn.headerLabel}
            onChange={(e) => onChangeConfig({ headerLabel: e.target.value })}
            placeholder="Ex: TODAY ou AUJOURD'HUI"
            className="w-full h-9 px-3 rounded-xl studio-input-inset text-xs font-medium text-[#1F2421]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="voice-note-transcript-input"
                className="text-[11px] font-semibold text-[#565C58]"
              >
                Libellé sous l’onde
              </label>
              <button
                type="button"
                aria-pressed={vn.showTranscriptLabel}
                onClick={() =>
                  onChangeConfig({ showTranscriptLabel: !vn.showTranscriptLabel })
                }
                className={`h-5 px-2 rounded-full text-[10px] font-semibold cursor-pointer transition-all ${
                  vn.showTranscriptLabel ? 'studio-pill-mint' : 'studio-pill-raised'
                }`}
              >
                {vn.showTranscriptLabel ? 'Affiché' : 'Masqué'}
              </button>
            </div>
            <input
              id="voice-note-transcript-input"
              type="text"
              disabled={!vn.showTranscriptLabel}
              value={vn.transcriptLabel}
              onChange={(e) => onChangeConfig({ transcriptLabel: e.target.value })}
              placeholder="Show transcript"
              className="w-full h-9 px-3 rounded-xl studio-input-inset text-xs font-medium text-[#1F2421] disabled:opacity-50"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="voice-note-footer-input"
              className="text-[11px] font-semibold text-[#565C58] block"
            >
              Signature / Compte (optionnel)
            </label>
            <input
              id="voice-note-footer-input"
              type="text"
              value={vn.footerLabel}
              onChange={(e) => onChangeConfig({ footerLabel: e.target.value })}
              placeholder="Ex: @mon_compte"
              className="w-full h-9 px-3 rounded-xl studio-input-inset text-xs font-medium text-[#1F2421]"
            />
          </div>
        </div>

        {onUpdateCanvasElement && (
          <div className="pt-2 border-t border-[#DFDDD5] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-[#1F2421]">
                Position libre : En-tête, Barre son &amp; Signature
              </span>
              {onResetCanvasElements && (
                <button
                  type="button"
                  onClick={onResetCanvasElements}
                  className="h-6 px-2 rounded-full studio-pill-raised text-[10px] font-semibold text-[#1D4ED8] inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                  <span>Tout centrer</span>
                </button>
              )}
            </div>
            {(
              [
                { id: 'header' as StudioCanvasElementId, label: 'En-tête' },
                { id: 'sound_bar' as StudioCanvasElementId, label: 'Barre son' },
                { id: 'footer' as StudioCanvasElementId, label: 'Signature' },
              ] as const
            ).map((item) => {
              const tr = normCanvasEls[item.id];
              return (
                <div key={item.id} className="grid grid-cols-2 gap-2 p-2 rounded-xl bg-white/75 ring-1 ring-[#DFDDD5]">
                  <label className="block space-y-0.5">
                    <div className="flex justify-between text-[9.5px] font-semibold text-[#565C58]">
                      <span>{item.label} X</span>
                      <span className="font-mono text-[#1F2421]">
                        {tr.offsetX > 0 ? `+${tr.offsetX}%` : `${tr.offsetX}%`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-92}
                      max={92}
                      step={0.5}
                      value={tr.offsetX}
                      aria-label={`Position X ${item.label}`}
                      onChange={(e) =>
                        onUpdateCanvasElement(item.id, { offsetX: Number(e.target.value) })
                      }
                      className="w-full studio-range-mint cursor-pointer"
                    />
                  </label>
                  <label className="block space-y-0.5">
                    <div className="flex justify-between text-[9.5px] font-semibold text-[#565C58]">
                      <span>{item.label} Y</span>
                      <span className="font-mono text-[#1F2421]">
                        {tr.offsetY > 0 ? `+${tr.offsetY}%` : `${tr.offsetY}%`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-92}
                      max={92}
                      step={0.5}
                      value={tr.offsetY}
                      aria-label={`Position Y ${item.label}`}
                      onChange={(e) =>
                        onUpdateCanvasElement(item.id, { offsetY: Number(e.target.value) })
                      }
                      className="w-full studio-range-mint cursor-pointer"
                    />
                  </label>
                </div>
              );
            })}
          </div>
        )}
        </div>
      </StudioCategoryBar>

      {/* 5. Open Full Subtitles Editor */}
      {onOpenSubtitlesDrawer && (
        <StudioCategoryBar
          id="subtitles_drawer"
          title="Gérer et éditer tous les sous-titres (FR / EN)"
          summary={
            subtitleCount > 0
              ? `${subtitleCount} sous-titres actifs · Manuel, Audio ou SRT`
              : 'Créer, modifier les temps ou importer un fichier SRT / VTT'
          }
          icon={Captions}
          isOpen={openCategory === 'subtitles_drawer'}
          onToggle={() => toggleCategory('subtitles_drawer')}
        >
          <p className="text-[11px] text-[#565C58] leading-relaxed">
            Ouvrez l’éditeur complet pour modifier chaque phrase, ajuster les temps sur l’audio ou importer un fichier .SRT / .VTT.
          </p>
          <button
            type="button"
            data-testid="voice-note-open-subtitles-btn"
            onClick={onOpenSubtitlesDrawer}
            className="w-full h-10 px-3.5 rounded-2xl studio-pill-mint flex items-center justify-between gap-2.5 cursor-pointer transition-all"
          >
            <span className="flex items-center gap-2 min-w-0">
              <Captions className="w-4 h-4 text-white shrink-0" />
              <span className="text-xs font-bold text-white truncate">
                Ouvrir l’éditeur de sous-titres
              </span>
            </span>
            <span className="flex items-center gap-1.5 shrink-0">
              {subtitleCount > 0 && (
                <span className="h-5 px-2 rounded-full bg-white/25 text-white text-[10.5px] font-mono font-bold inline-flex items-center">
                  {subtitleCount}
                </span>
              )}
              <ChevronRight className="w-4 h-4 text-white" />
            </span>
          </button>
        </StudioCategoryBar>
      )}
    </div>
  );
};
