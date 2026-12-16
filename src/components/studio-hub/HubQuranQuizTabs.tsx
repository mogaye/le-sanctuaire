import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  ClipboardPaste,
  HelpCircle,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ALL_114_SURAHS } from '../../data/quranSurahs';
import { RECITERS } from '../../data/islamicData';
import {
  ISLAMIC_QUIZ_PACKS,
  QUIZ_CATEGORIES,
  QuizCategoryId,
  QuizQuestionItem,
  getQuestionsByPackId,
} from '../../data/islamicQuizBank';
import { parsePastedQuizText } from '../../utils/quizTextParser';
import type { HubQuranSelection, HubQuizDraft } from '../../utils/studioProjectSelection';

interface HubQuranTabProps {
  selection: HubQuranSelection;
  onChange: (next: HubQuranSelection) => void;
  onLaunchQuranInStudio: () => void;
}

export const HubQuranTab: React.FC<HubQuranTabProps> = ({
  selection,
  onChange,
  onLaunchQuranInStudio,
}) => {
  const [search, setSearch] = useState('');

  const selectedSurah = useMemo(
    () => ALL_114_SURAHS.find((s) => s.number === selection.surahNumber) || ALL_114_SURAHS[0],
    [selection.surahNumber]
  );

  const filteredSurahs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return ALL_114_SURAHS.slice(0, 36);
    return ALL_114_SURAHS.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.frenchTranslation.toLowerCase().includes(q) ||
        s.arabicName.includes(q) ||
        String(s.number) === q
    );
  }, [search]);

  const handleSelectSurah = (surahNum: number) => {
    const meta = ALL_114_SURAHS.find((s) => s.number === surahNum) || ALL_114_SURAHS[0];
    onChange({
      ...selection,
      surahNumber: meta.number,
      startAyah: 1,
      endAyah: Math.min(meta.numberOfAyahs, meta.numberOfAyahs <= 15 ? meta.numberOfAyahs : 7),
    });
  };

  return (
    <div data-testid="studio-hub-quran-tab" className="space-y-4">
      <div className="rounded-2xl studio-surface-raised p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <h2 className="text-sm sm:text-base font-extrabold text-[#1F2421]">
            Préparer une récitation du Coran
          </h2>
          <p className="text-xs text-[#565C58]">
            Choisissez la sourate, les versets et le récitateur avant d’ouvrir le studio.
          </p>
        </div>
        <button
          type="button"
          data-testid="studio-hub-launch-quran-btn"
          onClick={onLaunchQuranInStudio}
          className="h-9 px-4 rounded-full studio-pill-mint text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Ouvrir ce Coran dans le studio</span>
        </button>
      </div>

      {/* Selected Summary & Range Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-1 rounded-2xl bg-[#F4F2EC] border border-[#D4D1C8] p-4 space-y-4 shadow-[0_6px_18px_-8px_rgba(24,28,26,0.14)]">
          <div className="space-y-1">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#1D4ED8]">
              Sourate choisie
            </span>
            <h3 className="text-lg font-extrabold text-[#1F2421]">
              {selectedSurah.number}. {selectedSurah.name}
            </h3>
            <p className="text-xs text-[#565C58]">
              {selectedSurah.frenchTranslation} · {selectedSurah.numberOfAyahs} versets
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="space-y-1">
              <span className="text-[11px] font-bold text-[#4F5551]">Verset début</span>
              <input
                type="number"
                min={1}
                max={selectedSurah.numberOfAyahs}
                value={selection.startAyah}
                onChange={(e) => {
                  const v = Math.max(
                    1,
                    Math.min(selectedSurah.numberOfAyahs, Number(e.target.value) || 1)
                  );
                  onChange({
                    ...selection,
                    startAyah: v,
                    endAyah: Math.max(v, selection.endAyah),
                  });
                }}
                className="w-full h-9 px-3 rounded-xl studio-input-inset text-sm font-bold text-[#1F2421] tabular-nums"
              />
            </label>

            <label className="space-y-1">
              <span className="text-[11px] font-bold text-[#4F5551]">Verset fin</span>
              <input
                type="number"
                min={selection.startAyah}
                max={selectedSurah.numberOfAyahs}
                value={selection.endAyah}
                onChange={(e) => {
                  const v = Math.max(
                    selection.startAyah,
                    Math.min(selectedSurah.numberOfAyahs, Number(e.target.value) || selection.startAyah)
                  );
                  onChange({ ...selection, endAyah: v });
                }}
                className="w-full h-9 px-3 rounded-xl studio-input-inset text-sm font-bold text-[#1F2421] tabular-nums"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-[11px] font-bold text-[#4F5551]">Récitateur audio</span>
            <select
              value={selection.reciterId}
              onChange={(e) => onChange({ ...selection, reciterId: e.target.value })}
              className="w-full h-9 px-3 rounded-xl studio-input-inset text-xs font-bold text-[#1F2421]"
            >
              {RECITERS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Surah Search Grid */}
        <div className="lg:col-span-2 rounded-2xl bg-[#F4F2EC] border border-[#D4D1C8] p-4 space-y-3 shadow-[0_6px_18px_-8px_rgba(24,28,26,0.14)]">
          <div className="relative">
            <Search className="w-4 h-4 text-[#565C58] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher une sourate (nom ou numéro)…"
              className="w-full h-9 pl-9 pr-3 rounded-xl studio-input-inset text-xs font-semibold text-[#1F2421] placeholder:text-[#787E7A]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-[340px] overflow-y-auto pr-1">
            {filteredSurahs.map((s) => {
              const active = s.number === selection.surahNumber;
              return (
                <button
                  key={s.number}
                  type="button"
                  onClick={() => handleSelectSurah(s.number)}
                  className={`p-2.5 rounded-xl text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                    active
                      ? 'studio-pill-mint'
                      : 'studio-pill-raised text-[#1F2421]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold truncate">
                      {s.number}. {s.name}
                    </div>
                    <div
                      className={`text-[10px] truncate ${
                        active ? 'text-white/85' : 'text-[#565C58]'
                      }`}
                    >
                      {s.frenchName} · {s.numberOfAyahs} v.
                    </div>
                  </div>
                  {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
          {!search.trim() && (
            <p className="text-[11px] text-[#6D736E]">
              Tapez le nom ou le numéro d’une sourate pour afficher les 114 sourates.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

interface HubQuizTabProps {
  quizDraft: HubQuizDraft;
  onChange: (next: HubQuizDraft) => void;
  onLaunchQuizInStudio: () => void;
}

export const HubQuizTab: React.FC<HubQuizTabProps> = ({
  quizDraft,
  onChange,
  onLaunchQuizInStudio,
}) => {
  const [pasteText, setPasteText] = useState('');
  const [pasteFeedback, setPasteFeedback] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newQ, setNewQ] = useState('');
  const [newCategory, setNewCategory] = useState<QuizCategoryId>('coran');
  const [newOpts, setNewOpts] = useState<[string, string, string, string]>(['', '', '', '']);
  const [newCorrect, setNewCorrect] = useState<0 | 1 | 2 | 3>(0);

  const handleLoadPack = (packId: string) => {
    const items = getQuestionsByPackId(packId);
    const pack = ISLAMIC_QUIZ_PACKS.find((p) => p.id === packId);
    onChange({
      title: pack ? `Quiz · ${pack.title}` : quizDraft.title,
      questions: items,
    });
    setPasteFeedback(`${items.length} questions chargées depuis « ${pack?.title || 'Pack'} ».`);
  };

  const handleImportPastedText = () => {
    if (!pasteText.trim()) return;
    const parsed = parsePastedQuizText(pasteText);
    if (!parsed.questions || parsed.questions.length === 0) {
      setPasteFeedback('Aucune question détectée. Essayez un format Question / A) B) C) D) / Réponse.');
      return;
    }
    const normalized: QuizQuestionItem[] = parsed.questions.map((q, idx) => ({
      id: `hubq_${Date.now().toString(36)}_${idx}`,
      category: q.category || 'coran',
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    }));
    onChange({
      title: parsed.quizTitle || quizDraft.title || 'Quiz Islam',
      questions: [...quizDraft.questions, ...normalized],
    });
    setPasteText('');
    setPasteFeedback(`${normalized.length} question${normalized.length > 1 ? 's' : ''} ajoutée${normalized.length > 1 ? 's' : ''} !`);
  };

  const handleAddManualQuestion = () => {
    if (!newQ.trim()) return;
    const filledOpts: [string, string, string, string] = [
      newOpts[0].trim() || 'Option A',
      newOpts[1].trim() || 'Option B',
      newOpts[2].trim() || 'Option C',
      newOpts[3].trim() || 'Option D',
    ];
    const item: QuizQuestionItem = {
      id: `hubq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      category: newCategory,
      question: newQ.trim(),
      options: filledOpts,
      correctIndex: newCorrect,
    };
    onChange({
      ...quizDraft,
      questions: [...quizDraft.questions, item],
    });
    setNewQ('');
    setNewOpts(['', '', '', '']);
    setNewCorrect(0);
    setShowAddForm(false);
  };

  const handleRemoveQuestion = (id: string) => {
    onChange({
      ...quizDraft,
      questions: quizDraft.questions.filter((q) => q.id !== id),
    });
  };

  return (
    <div data-testid="studio-hub-quiz-tab" className="space-y-4">
      <div className="rounded-2xl studio-surface-raised p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <h2 className="text-sm sm:text-base font-extrabold text-[#1F2421]">
            Questions du Quiz
          </h2>
          <p className="text-xs text-[#565C58]">
            Importez ou écrivez vos questions ici avant d’ouvrir le studio en mode Quiz.
          </p>
        </div>
        <button
          type="button"
          data-testid="studio-hub-launch-quiz-btn"
          onClick={onLaunchQuizInStudio}
          className="h-9 px-4 rounded-full studio-pill-mint text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Ouvrir ce Quiz dans le studio</span>
        </button>
      </div>

      {/* Title & Packs */}
      <div className="rounded-2xl bg-[#F4F2EC] border border-[#D4D1C8] p-4 space-y-3 shadow-[0_6px_18px_-8px_rgba(24,28,26,0.14)]">
        <label className="block space-y-1">
          <span className="text-[11px] font-bold text-[#4F5551]">Titre du Quiz</span>
          <input
            type="text"
            value={quizDraft.title}
            onChange={(e) => onChange({ ...quizDraft, title: e.target.value })}
            placeholder="Ex. : Quiz Ramadan · Niveau 1"
            className="w-full h-9 px-3 rounded-xl studio-input-inset text-sm font-bold text-[#1F2421]"
          />
        </label>

        <div className="space-y-1.5">
          <span className="text-[11px] font-bold text-[#4F5551] inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#1D4ED8]" />
            <span>Packs rapides</span>
          </span>
          <div className="flex flex-wrap gap-1.5">
            {ISLAMIC_QUIZ_PACKS.map((pack) => (
              <button
                key={pack.id}
                type="button"
                onClick={() => handleLoadPack(pack.id)}
                className="h-7 px-3 rounded-full studio-pill-raised text-[11px] font-bold text-[#1F2421] cursor-pointer"
              >
                {pack.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Paste Questions Box */}
      <div className="rounded-2xl bg-[#F4F2EC] border border-[#D4D1C8] p-4 space-y-2.5 shadow-[0_6px_18px_-8px_rgba(24,28,26,0.14)]">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-extrabold text-[#1F2421] inline-flex items-center gap-1.5">
            <ClipboardPaste className="w-3.5 h-3.5 text-[#1D4ED8]" />
            <span>Coller des questions en texte</span>
          </span>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="h-7 px-3 rounded-full studio-pill-blue-soft text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>Ajouter une question</span>
          </button>
        </div>

        <textarea
          rows={4}
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          placeholder={`Collez vos questions ici (ex. :\n1. Combien de piliers compte l'Islam ?\nA) 3\nB) 5\nC) 6\nD) 7\nRéponse : B)`}
          className="w-full p-3 rounded-xl studio-input-inset text-xs font-medium text-[#1F2421] placeholder:text-[#787E7A] resize-y"
        />

        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-[11px] font-medium text-[#1D4ED8]">
            {pasteFeedback || ''}
          </span>
          <button
            type="button"
            disabled={!pasteText.trim()}
            onClick={handleImportPastedText}
            className="h-8 px-4 rounded-full studio-pill-mint disabled:opacity-45 text-xs font-bold cursor-pointer"
          >
            Importer le texte
          </button>
        </div>

        {showAddForm && (
          <div className="mt-3 pt-3 border-t border-[#DDDBD2] space-y-2.5">
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={newQ}
                onChange={(e) => setNewQ(e.target.value)}
                placeholder="Écrivez votre question…"
                className="flex-1 min-w-[200px] h-9 px-3 rounded-xl studio-input-inset text-xs font-bold text-[#1F2421]"
              />
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as QuizCategoryId)}
                className="h-9 px-3 rounded-xl studio-input-inset text-xs font-bold text-[#1F2421]"
              >
                {QUIZ_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.shortLabel}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {([0, 1, 2, 3] as const).map((idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setNewCorrect(idx)}
                    title="Bonne réponse"
                    className={`w-7 h-7 rounded-full text-[11px] font-bold shrink-0 cursor-pointer ${
                      newCorrect === idx
                        ? 'studio-pill-mint'
                        : 'studio-pill-raised text-[#565C58]'
                    }`}
                  >
                    {['A', 'B', 'C', 'D'][idx]}
                  </button>
                  <input
                    type="text"
                    value={newOpts[idx]}
                    onChange={(e) => {
                      const next = [...newOpts] as [string, string, string, string];
                      next[idx] = e.target.value;
                      setNewOpts(next);
                    }}
                    placeholder={`Réponse ${['A', 'B', 'C', 'D'][idx]}`}
                    className="flex-1 h-8 px-2.5 rounded-lg studio-input-inset text-xs font-medium text-[#1F2421]"
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="h-8 px-3 rounded-full studio-pill-raised text-xs font-bold text-[#4F5551] cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={!newQ.trim()}
                onClick={handleAddManualQuestion}
                className="h-8 px-4 rounded-full studio-pill-mint disabled:opacity-45 text-xs font-bold cursor-pointer"
              >
                Enregistrer la question
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Prepared Questions List */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-extrabold text-[#1F2421]">
            Questions prêtes pour le studio ({quizDraft.questions.length})
          </h3>
          {quizDraft.questions.length > 0 && (
            <button
              type="button"
              onClick={() => onChange({ ...quizDraft, questions: [] })}
              className="text-[11px] font-bold text-[#B91C1C] hover:underline cursor-pointer"
            >
              Tout effacer
            </button>
          )}
        </div>

        {quizDraft.questions.length === 0 ? (
          <div className="rounded-2xl studio-input-inset p-6 text-center text-xs text-[#565C58]">
            Aucune question préparée pour l’instant. Choisissez un pack, collez un texte ou ajoutez une question ci-dessus.
          </div>
        ) : (
          <div className="space-y-2">
            {quizDraft.questions.map((q, idx) => (
              <div
                key={q.id}
                className="rounded-2xl bg-[#F4F2EC] border border-[#D4D1C8] p-3 flex items-start justify-between gap-3 shadow-[0_3px_10px_-6px_rgba(24,28,26,0.14)]"
              >
                <div className="min-w-0 space-y-1">
                  <div className="text-xs font-extrabold text-[#1F2421]">
                    <span className="text-[#1D4ED8] mr-1.5">Q{idx + 1}.</span>
                    {q.question}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {q.options.map((opt, oi) => (
                      <span
                        key={oi}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          oi === q.correctIndex
                            ? 'bg-[#DCFCE7] text-[#166534] border border-[#86EFAC]'
                            : 'bg-[#EAE8E1] text-[#4F5551]'
                        }`}
                      >
                        {['A', 'B', 'C', 'D'][oi]}: {opt}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveQuestion(q.id)}
                  aria-label="Retirer la question"
                  className="w-7 h-7 rounded-full bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] text-[#B91C1C] flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
