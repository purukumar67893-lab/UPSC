import React, { useMemo, useState } from 'react';
import {
  BookA,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Search,
  X,
} from 'lucide-react';
import type { VocabularyWordRecord } from '../types/platform.ts';

interface WeeklyVocabularyViewProps {
  vocabulary: VocabularyWordRecord[];
  learnedIds: number[];
  isSignedIn: boolean;
  onToggleLearned: (vocabId: number) => Promise<void>;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const WeeklyVocabularyView: React.FC<WeeklyVocabularyViewProps> = ({
  vocabulary,
  learnedIds,
  isSignedIn,
  onToggleLearned,
}) => {
  const [selectedWeek, setSelectedWeek] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'cards' | 'quiz'>('cards');
  const [learnedOnlyFilter, setLearnedOnlyFilter] = useState<'all' | 'unlearned' | 'learned'>('all');

  // Interactive Quiz State
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizChecked, setQuizChecked] = useState<Record<number, boolean>>({});

  const weeks = useMemo(
    () => Array.from(new Set(vocabulary.map((v) => v.weekLabel))),
    [vocabulary]
  );

  const filteredWords = useMemo(() => {
    return vocabulary.filter((w) => {
      if (selectedWeek !== 'All' && w.weekLabel !== selectedWeek) return false;
      const isLearned = learnedIds.includes(w.id);
      if (learnedOnlyFilter === 'learned' && !isLearned) return false;
      if (learnedOnlyFilter === 'unlearned' && isLearned) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${w.word} ${w.simpleMeaning} ${w.hindiMeaning} ${(w.synonymsJson || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [vocabulary, selectedWeek, learnedOnlyFilter, learnedIds, searchQuery]);

  const quizPool = useMemo(() => {
    const base = selectedWeek === 'All' ? vocabulary : vocabulary.filter((v) => v.weekLabel === selectedWeek);
    return base.filter((v) => Array.isArray(v.quizOptionsJson) && v.quizOptionsJson.length > 0);
  }, [vocabulary, selectedWeek]);

  const activeQuizItem = quizPool[quizIdx] || null;

  const quizScore = useMemo(() => {
    let correct = 0;
    let attempted = 0;
    for (const item of quizPool) {
      if (quizChecked[item.id]) {
        attempted += 1;
        if (quizAnswers[item.id] === item.quizCorrectIndex) {
          correct += 1;
        }
      }
    }
    return { correct, attempted };
  }, [quizPool, quizChecked, quizAnswers]);

  const learnedCount = vocabulary.filter((v) => learnedIds.includes(v.id)).length;
  const pctLearned = vocabulary.length > 0 ? Math.round((learnedCount / vocabulary.length) * 100) : 0;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0F294A] dark:text-amber-400">
            <BookA className="h-4 w-4" />
            <span>UPSC Editorial &amp; Essay Vocabulary Builder</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
            Weekly English Vocabulary &amp; Daily Usage
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Master high-frequency editorial, economic, and governance terms with simple English &amp; Hindi meanings, synonyms, antonyms, and weekly quizzes.
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="inline-flex rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-1">
          <button
            type="button"
            onClick={() => setViewMode('cards')}
            className={`min-h-[40px] rounded-md px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              viewMode === 'cards'
                ? 'bg-[#0F294A] text-white'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Study Cards ({filteredWords.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setViewMode('quiz');
              setQuizIdx(0);
            }}
            className={`min-h-[40px] rounded-md px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              viewMode === 'quiz'
                ? 'bg-[#0F294A] text-white'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Weekly Quiz ({quizPool.length})
          </button>
        </div>
      </div>

      {/* Progress Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500">Total Curated Words</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-950 dark:text-white">
            {vocabulary.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500">Words Marked Learned</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
            {learnedCount} / {vocabulary.length} ({pctLearned}%)
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500">Weekly Quiz Score</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#0F294A] dark:text-amber-400">
            {quizScore.correct} / {quizScore.attempted}
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <select
          aria-label="Filter by week"
          value={selectedWeek}
          onChange={(e) => {
            setSelectedWeek(e.target.value);
            setQuizIdx(0);
          }}
          className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm font-medium"
        >
          <option value="All">All Weeks ({vocabulary.length})</option>
          {weeks.map((wk) => (
            <option key={wk} value={wk}>
              {wk}
            </option>
          ))}
        </select>

        {viewMode === 'cards' && (
          <>
            <div className="relative flex-1 min-w-[210px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search word, Hindi meaning, synonym..."
                className="min-h-[42px] w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            <select
              aria-label="Filter learned status"
              value={learnedOnlyFilter}
              onChange={(e) => setLearnedOnlyFilter(e.target.value as typeof learnedOnlyFilter)}
              className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm font-medium"
            >
              <option value="all">All Status</option>
              <option value="unlearned">Still Learning</option>
              <option value="learned">Marked Learned</option>
            </select>
          </>
        )}
      </div>

      {/* Main Body */}
      {viewMode === 'cards' ? (
        filteredWords.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500">
            No vocabulary words match your active filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filteredWords.map((w) => {
              const isLearned = learnedIds.includes(w.id);
              return (
                <article
                  key={w.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        <span className="font-semibold text-[#0F294A] dark:text-amber-400">
                          {w.weekLabel}
                        </span>
                        {' · '}
                        <span>{w.partOfSpeech}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleLearned(w.id)}
                        className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                          isLearned
                            ? 'border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                            : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{isLearned ? 'Learned' : isSignedIn ? 'Mark Learned' : 'Sign in to Track'}</span>
                      </button>
                    </div>

                    <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
                      <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                        {w.word}
                      </h2>
                      {w.hindiMeaning && (
                        <span className="text-sm font-semibold text-amber-700 dark:text-amber-400">
                          {w.hindiMeaning}
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                      <strong className="font-semibold">Simple Meaning:</strong> {w.simpleMeaning}
                    </p>

                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                        <div className="font-semibold text-emerald-700 dark:text-emerald-400">
                          Synonyms
                        </div>
                        <div className="mt-1 text-slate-700 dark:text-slate-300">
                          {(w.synonymsJson || []).join(', ') || '—'}
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                        <div className="font-semibold text-red-700 dark:text-red-400">
                          Antonyms
                        </div>
                        <div className="mt-1 text-slate-700 dark:text-slate-300">
                          {(w.antonymsJson || []).join(', ') || '—'}
                        </div>
                      </div>
                    </div>

                    {w.exampleSentence && (
                      <div className="mt-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 p-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        <strong className="text-slate-950 dark:text-white">Example:</strong>{' '}
                        &ldquo;{w.exampleSentence}&rdquo;
                      </div>
                    )}

                    {w.dailyUsageNote && (
                      <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        <strong className="text-slate-900 dark:text-slate-200">Daily Usage &amp; Exam Tip:</strong>{' '}
                        {w.dailyUsageNote}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : activeQuizItem ? (
        <section className="mx-auto max-w-[820px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F294A] dark:text-amber-400">
              <HelpCircle className="h-4 w-4" />
              <span>{activeQuizItem.weekLabel}</span>
            </span>
            <span className="font-mono tabular-nums">
              Question {quizIdx + 1} of {quizPool.length}
            </span>
          </div>

          <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white">
            {activeQuizItem.quizQuestion}
          </h2>

          <div className="space-y-2.5">
            {activeQuizItem.quizOptionsJson.map((opt, idx) => {
              const selected = quizAnswers[activeQuizItem.id] === idx;
              const isChecked = Boolean(quizChecked[activeQuizItem.id]);
              const isRight = idx === activeQuizItem.quizCorrectIndex;

              let btnClass =
                'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100';
              if (isChecked) {
                if (isRight) {
                  btnClass =
                    'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100';
                } else if (selected) {
                  btnClass =
                    'border-red-600 bg-red-50 dark:bg-red-950/40 text-red-950 dark:text-red-100';
                }
              } else if (selected) {
                btnClass =
                  'border-[#0F294A] bg-blue-50/70 dark:bg-blue-950/40 text-slate-950 dark:text-white';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (isChecked) return;
                    setQuizAnswers((prev) => ({ ...prev, [activeQuizItem.id]: idx }));
                  }}
                  className={`flex min-h-[46px] w-full items-center gap-3 rounded-lg border px-4 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${btnClass}`}
                >
                  <span className="font-mono text-xs font-bold">{OPTION_LETTERS[idx]}.</span>
                  <span className="flex-1">{opt}</span>
                  {isChecked && isRight && <Check className="h-4 w-4 text-emerald-600 shrink-0" />}
                  {isChecked && selected && !isRight && <X className="h-4 w-4 text-red-600 shrink-0" />}
                </button>
              );
            })}
          </div>

          {quizChecked[activeQuizItem.id] && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300 space-y-1">
              <div>
                <strong className="text-slate-950 dark:text-white">{activeQuizItem.word}</strong>{' '}
                ({activeQuizItem.hindiMeaning}): {activeQuizItem.simpleMeaning}
              </div>
              {activeQuizItem.exampleSentence && (
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  Example: &ldquo;{activeQuizItem.exampleSentence}&rdquo;
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 pt-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={quizIdx === 0}
                onClick={() => setQuizIdx((i) => Math.max(0, i - 1))}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                disabled={quizIdx >= quizPool.length - 1}
                onClick={() => setQuizIdx((i) => Math.min(quizPool.length - 1, i + 1))}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {!quizChecked[activeQuizItem.id] && (
              <button
                type="button"
                disabled={quizAnswers[activeQuizItem.id] === undefined}
                onClick={() =>
                  setQuizChecked((prev) => ({ ...prev, [activeQuizItem.id]: true }))
                }
                className="min-h-[42px] rounded-lg bg-[#0F294A] px-5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#163A66] disabled:opacity-50 cursor-pointer"
              >
                Check Answer
              </button>
            )}
          </div>
        </section>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500">
          No quiz questions available for this week yet.
        </div>
      )}
    </div>
  );
};
