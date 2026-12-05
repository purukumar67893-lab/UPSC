import React, { useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  ALL_SUBJECTS,
  ALL_YEARS,
  EXAM_CATEGORIES,
} from '../data/pyqQuestions.ts';
import type {
  ExamCategory,
  ExamSubject,
  ExamYear,
  McqQuestion,
} from '../types/exam.ts';

interface McqPracticeWorkspaceProps {
  questions: McqQuestion[];
  currentIndex: number;
  selectedAnswers: Record<string, number>;
  bookmarkedIds: Record<string, boolean>;
  selectedYears: ExamYear[];
  selectedSubjects: ExamSubject[];
  selectedCategory: ExamCategory;
  repeatedOnly: boolean;
  activeNewsContext: string | null;
  isLoadingQuestions: boolean;
  isGeneratingMore: boolean;
  errorMessage: string | null;
  onToggleYear: (year: ExamYear) => void;
  onSelectAllYears: () => void;
  onToggleSubject: (subject: ExamSubject) => void;
  onSelectAllSubjects: () => void;
  onChangeCategory: (category: ExamCategory) => void;
  onToggleRepeatedOnly: () => void;
  onSelectOption: (questionId: string, optionIndex: number) => void;
  onToggleBookmark: (questionId: string) => void;
  onPreviousQuestion: () => void;
  onNextQuestion: () => void;
  onJumpToQuestion: (index: number) => void;
  onGenerateUnlimited: (count?: number) => void;
  onResetSession: () => void;
  onClearNewsContext: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const McqPracticeWorkspace: React.FC<McqPracticeWorkspaceProps> = ({
  questions,
  currentIndex,
  selectedAnswers,
  bookmarkedIds,
  selectedYears,
  selectedSubjects,
  selectedCategory,
  repeatedOnly,
  activeNewsContext,
  isLoadingQuestions,
  isGeneratingMore,
  errorMessage,
  onToggleYear,
  onSelectAllYears,
  onToggleSubject,
  onSelectAllSubjects,
  onChangeCategory,
  onToggleRepeatedOnly,
  onSelectOption,
  onToggleBookmark,
  onPreviousQuestion,
  onNextQuestion,
  onJumpToQuestion,
  onGenerateUnlimited,
  onResetSession,
  onClearNewsContext,
}) => {
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const currentQuestion = questions[currentIndex] ?? null;

  const totalAttempted = questions.filter((q) => selectedAnswers[q.id] !== undefined).length;
  const totalCorrect = questions.filter(
    (q) => selectedAnswers[q.id] !== undefined && selectedAnswers[q.id] === q.correctIndex
  ).length;
  const accuracyPct =
    totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

  const selectedOption = currentQuestion ? selectedAnswers[currentQuestion.id] : undefined;
  const isAnswered = selectedOption !== undefined;
  const isRevealed = currentQuestion
    ? isAnswered || Boolean(revealedIds[currentQuestion.id])
    : false;
  const isBookmarked = currentQuestion ? Boolean(bookmarkedIds[currentQuestion.id]) : false;

  const handleToggleReveal = () => {
    if (!currentQuestion) return;
    setRevealedIds((prev) => ({
      ...prev,
      [currentQuestion.id]: !prev[currentQuestion.id],
    }));
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6 lg:px-8">
      {/* Mobile Filter Drawer Trigger */}
      <div className="mb-4 flex items-center justify-between lg:hidden">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((prev) => !prev)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-xs active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          <span>{mobileFiltersOpen ? 'Hide Year & Subject Ticks' : 'Filter Years (2021–2026) & Subjects'}</span>
        </button>
        <span className="font-mono text-xs text-slate-600 tabular-nums">
          {questions.length} MCQs loaded
        </span>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[310px_minmax(0,1fr)] lg:items-start">
        {/* Left Filter Rail: Years 2021-2026 Ticks, Subjects Ticks, Repeated Filter */}
        <aside
          className={`${
            mobileFiltersOpen ? 'block' : 'hidden'
          } rounded-xl border border-slate-200 bg-white p-5 lg:sticky lg:top-6 lg:block`}
        >
          {/* Exam Category Selector */}
          <div className="pb-5 border-b border-slate-200">
            <label
              htmlFor="exam-category-select"
              className="block text-xs font-semibold tracking-wide text-slate-700"
            >
              Exam Category
            </label>
            <select
              id="exam-category-select"
              value={selectedCategory}
              onChange={(e) => onChangeCategory(e.target.value as ExamCategory)}
              className="mt-2 min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 focus:border-blue-700 focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700/20"
            >
              {EXAM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Years 2021 to 2026 Tick Boxes */}
          <div className="py-5 border-b border-slate-200">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-wide text-slate-700">
                Years (2021–2026)
              </span>
              <button
                type="button"
                onClick={onSelectAllYears}
                className="min-h-[32px] px-2 text-xs font-medium text-blue-700 hover:underline focus-visible:outline-2 focus-visible:outline-blue-700"
              >
                Tick all
              </button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {ALL_YEARS.map((year) => {
                const checked = selectedYears.includes(year);
                return (
                  <button
                    key={year}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => onToggleYear(year)}
                    className={`flex min-h-[44px] items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                      checked
                        ? 'border-blue-700 bg-blue-50/70 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition-colors ${
                        checked
                          ? 'border-blue-700 bg-blue-700 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {checked && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                    <span className="font-mono tabular-nums">{year}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Subjects Tick Boxes */}
          <div className="py-5 border-b border-slate-200">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-wide text-slate-700">
                Subjects &amp; Current Affairs
              </span>
              <button
                type="button"
                onClick={onSelectAllSubjects}
                className="min-h-[32px] px-2 text-xs font-medium text-blue-700 hover:underline focus-visible:outline-2 focus-visible:outline-blue-700"
              >
                Tick all
              </button>
            </div>
            <div className="mt-3 space-y-1.5">
              {ALL_SUBJECTS.map((subject) => {
                const checked = selectedSubjects.includes(subject);
                return (
                  <button
                    key={subject}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => onToggleSubject(subject)}
                    className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                      checked
                        ? 'border-blue-700 bg-blue-50/70 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition-colors ${
                        checked
                          ? 'border-blue-700 bg-blue-700 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {checked && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                    <span className="truncate">{subject}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Repeated Questions Tick Box */}
          <div className="pt-5">
            <button
              type="button"
              role="checkbox"
              aria-checked={repeatedOnly}
              onClick={onToggleRepeatedOnly}
              className={`flex min-h-[48px] w-full items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                repeatedOnly
                  ? 'border-amber-600 bg-amber-50/80 text-slate-900'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                  repeatedOnly
                    ? 'border-amber-600 bg-amber-600 text-white'
                    : 'border-slate-300 bg-white'
                }`}
              >
                {repeatedOnly && <Check className="h-3.5 w-3.5 stroke-[3]" />}
              </span>
              <div>
                <div className="leading-snug">Repeated Questions Only</div>
                <div className="text-xs font-normal text-slate-500">
                  High-frequency 2021–2026 PYQ themes
                </div>
              </div>
            </button>
          </div>
        </aside>

        {/* Main MCQ Stage */}
        <section className="min-w-0 space-y-5">
          {/* Active News-to-MCQ Context Banner (only shown when practicing from a News story) */}
          {activeNewsContext && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/60 px-4 py-3 text-sm text-slate-800">
              <div className="min-w-0">
                <span className="font-semibold text-blue-900">Practicing News-to-MCQ: </span>
                <span className="text-slate-700">{activeNewsContext}</span>
              </div>
              <button
                type="button"
                onClick={onClearNewsContext}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-md border border-blue-300 bg-white px-3 py-1 text-xs font-semibold text-blue-800 hover:bg-blue-50 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                <span>Return to PYQ Bank</span>
              </button>
            </div>
          )}

          {/* Session Metrics & Actions Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600 font-mono tabular-nums">
              <span className="font-semibold text-slate-900">
                {questions.length > 0
                  ? `Question ${currentIndex + 1} of ${questions.length}`
                  : '0 Questions'}
              </span>
              <span aria-hidden="true">·</span>
              <span>Attempted: {totalAttempted}</span>
              <span aria-hidden="true">·</span>
              <span>
                Correct: {totalCorrect} ({accuracyPct}%)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onResetSession}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Answers</span>
              </button>
              <button
                type="button"
                disabled={isGeneratingMore}
                onClick={() => onGenerateUnlimited(5)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                {isGeneratingMore ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
                <span>{isGeneratingMore ? 'Generating MCQs...' : 'Load +5 Unlimited MCQs'}</span>
              </button>
            </div>
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
            >
              <span>{errorMessage}</span>
              <button
                type="button"
                onClick={() => onGenerateUnlimited(5)}
                className="min-h-[36px] rounded-md border border-red-300 bg-white px-3 py-1 text-xs font-semibold text-red-800 hover:bg-red-50 cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {/* Question Card */}
          {isLoadingQuestions ? (
            <div className="flex min-h-[360px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-8 text-center">
              <Loader2 className="h-7 w-7 animate-spin text-blue-700" />
              <p className="mt-3 text-sm font-medium text-slate-700">
                Loading UPSC &amp; Competitive Exam MCQs...
              </p>
            </div>
          ) : !currentQuestion ? (
            <div className="flex min-h-[340px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-8 text-center">
              <h2 className="text-lg font-semibold text-slate-900">
                No curated PYQs match this exact filter combination
              </h2>
              <p className="mt-2 max-w-md text-sm text-slate-600">
                Generate fresh unlimited MCQs tailored to your ticked years and subjects right now.
              </p>
              <button
                type="button"
                disabled={isGeneratingMore}
                onClick={() => onGenerateUnlimited(5)}
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
              >
                {isGeneratingMore ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                <span>Generate 5 Unlimited MCQs</span>
              </button>
            </div>
          ) : (
            <article className="rounded-xl border border-slate-200 bg-white p-5 sm:p-8">
              {/* Zero-pill unboxed metadata header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-600">
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {currentQuestion.year}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{currentQuestion.subject}</span>
                  <span aria-hidden="true">·</span>
                  <span>{currentQuestion.examCategory}</span>
                  <span aria-hidden="true">·</span>
                  <span>{currentQuestion.source}</span>
                  {currentQuestion.isRepeated && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-amber-700">
                        Repeated Question
                        {currentQuestion.repeatedYears && currentQuestion.repeatedYears.length > 0
                          ? ` (${currentQuestion.repeatedYears.join(', ')})`
                          : ''}
                      </span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleReveal}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-700"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>{isRevealed ? 'Hide Explanation' : 'Show Answer'}</span>
                  </button>
                  <button
                    type="button"
                    aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
                    aria-pressed={isBookmarked}
                    onClick={() => onToggleBookmark(currentQuestion.id)}
                    className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-700 ${
                      isBookmarked
                        ? 'border-blue-700 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-blue-700' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Question Stem */}
              <div className="mt-5">
                <h2 className="text-base sm:text-lg font-semibold leading-relaxed text-slate-900">
                  <span className="mr-2 font-mono text-sm font-semibold text-blue-700 tabular-nums">
                    Q{currentIndex + 1}.
                  </span>
                  {currentQuestion.question}
                </h2>

                {currentQuestion.statements && currentQuestion.statements.length > 0 && (
                  <div className="mt-4 space-y-2.5 rounded-lg bg-slate-50 p-4 text-sm sm:text-[15px] leading-relaxed text-slate-800">
                    {currentQuestion.statements.map((stmt, idx) => (
                      <p key={idx}>{stmt}</p>
                    ))}
                  </div>
                )}
              </div>

              {/* 4 Tap-Friendly Option Buttons */}
              <div className="mt-6 space-y-3" role="radiogroup" aria-label="Answer options">
                {currentQuestion.options.map((optionText, optIdx) => {
                  const isUserPick = selectedOption === optIdx;
                  const isRightAnswer = currentQuestion.correctIndex === optIdx;
                  const showState = isRevealed;

                  let buttonClasses =
                    'border-slate-200 bg-white text-slate-900 hover:border-blue-400 hover:bg-blue-50/40';
                  let badgeClasses = 'border-slate-300 bg-slate-50 text-slate-700';

                  if (showState) {
                    if (isRightAnswer) {
                      buttonClasses = 'border-emerald-600 bg-emerald-50/70 text-slate-950';
                      badgeClasses = 'border-emerald-700 bg-emerald-700 text-white';
                    } else if (isUserPick && !isRightAnswer) {
                      buttonClasses = 'border-red-600 bg-red-50/70 text-slate-950';
                      badgeClasses = 'border-red-700 bg-red-700 text-white';
                    } else {
                      buttonClasses = 'border-slate-200 bg-white text-slate-500';
                    }
                  } else if (isUserPick) {
                    buttonClasses = 'border-blue-700 bg-blue-50 text-slate-950';
                    badgeClasses = 'border-blue-700 bg-blue-700 text-white';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      role="radio"
                      aria-checked={isUserPick}
                      onClick={() => onSelectOption(currentQuestion.id, optIdx)}
                      className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm sm:text-[15px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${buttonClasses}`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border font-mono text-xs font-semibold ${badgeClasses}`}
                        >
                          {OPTION_LETTERS[optIdx]}
                        </span>
                        <span className="leading-snug">{optionText}</span>
                      </div>

                      {showState && isRightAnswer && (
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-800 whitespace-nowrap">
                          <Check className="h-4 w-4" />
                          <span>Correct</span>
                        </span>
                      )}
                      {showState && isUserPick && !isRightAnswer && (
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-red-800 whitespace-nowrap">
                          <X className="h-4 w-4" />
                          <span>Incorrect</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation & Repeat-Pattern Breakdown */}
              {isRevealed && (
                <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:p-5">
                  <div className="text-xs font-semibold tracking-wide text-slate-700">
                    Detailed Explanation · Answer {OPTION_LETTERS[currentQuestion.correctIndex]}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-800">
                    {currentQuestion.explanation}
                  </p>
                  {currentQuestion.isRepeated && currentQuestion.repeatPatternNote && (
                    <p className="mt-3 pt-3 border-t border-slate-200 text-xs leading-relaxed text-amber-900">
                      <span className="font-semibold">Repeated Exam Pattern: </span>
                      {currentQuestion.repeatPatternNote}
                    </p>
                  )}
                </div>
              )}

              {/* Primary Navigation Footer: Previous Question (Back) right next to Next Question */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={onPreviousQuestion}
                    disabled={currentIndex === 0}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Previous Question</span>
                  </button>

                  <button
                    type="button"
                    onClick={onNextQuestion}
                    disabled={isGeneratingMore}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                  >
                    {isGeneratingMore && currentIndex >= questions.length - 1 ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Loading Next Set...</span>
                      </>
                    ) : (
                      <>
                        <span>
                          {currentIndex >= questions.length - 1
                            ? 'Next Question (Load More)'
                            : 'Next Question'}
                        </span>
                        <ChevronRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>

                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {currentIndex + 1} / {questions.length}
                </span>
              </div>
            </article>
          )}

          {/* Question Palette Grid for Direct Jump */}
          {questions.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <span className="text-xs font-semibold tracking-wide text-slate-700">
                  Question Navigator ({questions.length})
                </span>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                  <span>Current: Blue</span>
                  <span>Correct: Green</span>
                  <span>Incorrect: Red</span>
                  <span>Bookmarked: Starred</span>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {questions.map((q, idx) => {
                  const ans = selectedAnswers[q.id];
                  const answered = ans !== undefined;
                  const correct = answered && ans === q.correctIndex;
                  const isCurrent = idx === currentIndex;
                  const marked = Boolean(bookmarkedIds[q.id]);

                  let paletteClass =
                    'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400';
                  if (answered && correct) {
                    paletteClass = 'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold';
                  } else if (answered && !correct) {
                    paletteClass = 'border-red-600 bg-red-50 text-red-900 font-semibold';
                  }
                  if (isCurrent) {
                    paletteClass =
                      'border-blue-700 bg-blue-700 text-white font-semibold ring-2 ring-blue-700/25';
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => onJumpToQuestion(idx)}
                      aria-label={`Go to question ${idx + 1}${marked ? ' (bookmarked)' : ''}`}
                      className={`relative flex h-10 min-w-[40px] items-center justify-center rounded-lg border px-2 font-mono text-xs tabular-nums transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-700 ${paletteClass}`}
                    >
                      {idx + 1}
                      {marked && (
                        <span
                          aria-hidden="true"
                          className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border border-white bg-amber-500"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
