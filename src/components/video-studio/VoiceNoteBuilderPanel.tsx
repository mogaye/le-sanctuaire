import React, { useRef } from 'react';
import {
  AudioLines,
  BookOpen,
  Check,
  ChevronRight,
  Headphones,
  Layers,
  Loader2,
  MessageSquareQuote,
  Trash2,
  Upload,
} from 'lucide-react';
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
  VoiceNoteConfig,
  formatVoiceNoteElapsedTime,
  normalizeVoiceNoteConfig,
  resampleWaveformPeaks,
} from '../../utils/voiceNoteUtils';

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
  // Quran integration props
  selectedSurahs: StudioSurahSelection[];
  playlistSummaryLabel: string;
  isLoadingVerses: boolean;
  isDecodingQuranPeaks: boolean;
  reciterId: string;
  selectedReciter: Reciter;
  onOpenSurahPicker: () => void;
  onApplySurahCompilation: (surahNums: number[]) => void;
  onUpdateSurahRange: (selectionId: string, startAyah: number, endAyah: number) => void;
  onSelectReciter: (reciter: Reciter) => void;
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
  selectedSurahs,
  playlistSummaryLabel,
  isLoadingVerses,
  isDecodingQuranPeaks,
  reciterId,
  selectedReciter,
  onOpenSurahPicker,
  onApplySurahCompilation,
  onUpdateSurahRange,
  onSelectReciter,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const vn = normalizeVoiceNoteConfig(config);
  const isQuranSource = vn.audioSource === 'quran';
  const primarySel = selectedSurahs[0];
  const primaryMeta = primarySel
    ? ALL_114_SURAHS.find((s) => s.number === primarySel.surahNumber) || ALL_114_SURAHS[0]
    : ALL_114_SURAHS[0];
  const primaryNorm = primarySel
    ? normalizeVerseRange(primarySel.startAyah, primarySel.endAyah, primaryMeta.numberOfAyahs)
    : { startAyah: 1, endAyah: Math.min(5, primaryMeta.numberOfAyahs) };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportAudioFile(file);
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-5" data-testid="voice-note-builder-panel">
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg,.opus,.webm,.flac,.amr,.3gp,.mp4"
        data-testid="voice-note-audio-file-input"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Audio Source Switcher: Téléphone vs Coran */}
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
              <AudioLines className="w-3.5 h-3.5 text-[#1B573E] shrink-0" />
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
                    ? 'Importer un autre audio (MP3, M4A, WAV...)'
                    : 'Importer un audio du téléphone'}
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
                        ? 'bg-[#E3F3EC] border-[#1B573E]/30 shadow-sm'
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
                          <Check className="w-3.5 h-3.5 text-[#13251D] stroke-[2.6]" />
                        ) : (
                          <AudioLines className="w-3.5 h-3.5 text-[#565C58]" />
                        )}
                      </span>

                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-[#1F2421] truncate">
                          {item.name}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10.5px] font-mono font-semibold text-[#1B573E] tabular-nums">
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
                                  backgroundColor: isActive ? '#1B573E' : '#9CA3AF',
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
                  <Layers className="w-3.5 h-3.5 text-[#13251D]" />
                </span>
                <span className="text-xs font-bold text-[#1F2421] truncate">
                  {playlistSummaryLabel}
                </span>
              </span>
              <ChevronRight className="w-4 h-4 text-[#565C58] shrink-0" />
            </button>
            {(isLoadingVerses || isDecodingQuranPeaks) && (
              <Loader2 className="w-4 h-4 animate-spin text-[#1B573E] shrink-0" />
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
                <Headphones className="w-3.5 h-3.5 text-[#1B573E]" />
                <span>Récitateur</span>
              </span>
              <span className="text-[11px] font-semibold text-[#1B573E] truncate max-w-[60%]">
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
                      <div className="text-[10.5px] text-[#565C58] truncate">{r.style}</div>
                    </div>
                    {active && <Check className="w-3.5 h-3.5 text-[#13251D] stroke-[2.6] shrink-0" />}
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
                Mon message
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

      {/* Message & Captions Section */}
      <section className="pt-4 border-t border-[#D4D1C8] space-y-3.5">
        {(!isQuranSource || vn.quranDisplayMode === 'custom_message') && (
          <>
            <div className="flex items-center gap-2 text-xs font-bold text-[#1F2421]">
              <MessageSquareQuote className="w-3.5 h-3.5 text-[#1B573E] shrink-0" />
              <span>Message affiché</span>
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
              rows={3}
              data-testid="voice-note-message-input"
              aria-label="Message affiché sur la vidéo"
              value={vn.messageText}
              onChange={(e) => onChangeConfig({ messageText: e.target.value })}
              placeholder="Écrivez votre citation ou rappel..."
              className="w-full px-3.5 py-2.5 rounded-2xl studio-input-inset text-xs sm:text-sm text-[#1F2421] leading-relaxed resize-none"
            />
          </>
        )}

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
      </section>
    </div>
  );
};
