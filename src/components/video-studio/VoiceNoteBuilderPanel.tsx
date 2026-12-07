import React, { useRef } from 'react';
import {
  AudioLines,
  Check,
  Loader2,
  MessageSquareQuote,
  Trash2,
  Upload,
} from 'lucide-react';
import { formatStudioBytes } from '../../utils/studioMediaLibrary';
import {
  ImportedVoiceAudioItem,
  VOICE_NOTE_MESSAGE_PRESETS,
  VoiceNoteConfig,
  formatVoiceNoteElapsedTime,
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
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

      {/* Audio Import Section */}
      <section className="space-y-3">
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
            Sélectionnez un fichier audio, un mémo vocal ou une récitation sur votre téléphone ou ordinateur : il se charge instantanément avec son onde animée.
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

      {/* Message & Captions Section */}
      <section className="pt-4 border-t border-[#D4D1C8] space-y-3.5">
        <div className="flex items-center gap-2 text-xs font-bold text-[#1F2421]">
          <MessageSquareQuote className="w-3.5 h-3.5 text-[#1B573E] shrink-0" />
          <span>Message affiché</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {VOICE_NOTE_MESSAGE_PRESETS.map((preset) => {
            const active = config.messageText.trim() === preset.text.trim();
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
          value={config.messageText}
          onChange={(e) => onChangeConfig({ messageText: e.target.value })}
          placeholder="Écrivez votre citation ou rappel..."
          className="w-full px-3.5 py-2.5 rounded-2xl studio-input-inset text-xs sm:text-sm text-[#1F2421] leading-relaxed resize-none"
        />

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
                    config.headerLabel === chip ? 'studio-pill-mint' : 'studio-pill-raised'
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
            value={config.headerLabel}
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
                aria-pressed={config.showTranscriptLabel}
                onClick={() =>
                  onChangeConfig({ showTranscriptLabel: !config.showTranscriptLabel })
                }
                className={`h-5 px-2 rounded-full text-[10px] font-semibold cursor-pointer transition-all ${
                  config.showTranscriptLabel ? 'studio-pill-mint' : 'studio-pill-raised'
                }`}
              >
                {config.showTranscriptLabel ? 'Affiché' : 'Masqué'}
              </button>
            </div>
            <input
              id="voice-note-transcript-input"
              type="text"
              disabled={!config.showTranscriptLabel}
              value={config.transcriptLabel}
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
              value={config.footerLabel}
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
