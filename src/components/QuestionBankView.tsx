import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  CognitiveLevel,
  ExamTarget,
  PyqRecord,
  QuestionFormat,
  QuestionRecord,
} from '../types/platform.ts';

interface QuestionBankViewProps {
  mode: 'exam-practice' | 'pyqs' | 'expected';
  examFilter?: ExamTarget;
  questions: QuestionRecord[];
  pyqs: PyqRecord[];
  bookmarkedIds: Set<string>;
  onToggleBookmark: (
    itemType: 'pyq' | 'question',
    itemId: string,
    title: string,
    category: string
  ) => void;
  onMarkPyqPracticed?: (pyqId: number) => void;
  onGenerateQuestions: (payload: {
    examTarget: ExamTarget;
    questionFormat: QuestionFormat;
    cognitiveLevel?: CognitiveLevel;
    subject: string;
    topicTitle: string;
    isExpected: boolean;
    count: number;
  }) => Promise<void>;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const QuestionBankView: React.FC<QuestionBankViewProps> = ({
  mode,
  examFilter = 'UPSC',
  questions,
  pyqs,
  bookmarkedIds,
  onToggleBookmark,
  onMarkPyqPracticed,
  onGenerateQuestions,
}) => {
  const [selectedExam, setSelectedExam] = useState<string>(
    mode === 'exam-practice' ? examFilter : 'All'
  );
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [selectedFormat, setSelectedFormat] = useState<string>('All');
  const [selectedRelevance, setSelectedRelevance] = useState<string>('All');
  const [selectedPaperType, setSelectedPaperType] = useState<'All' | 'Prelims' | 'Mains'>('All');
  const [selectedYear, setSelectedYear] = useState<string>('All');
  const [repeatedPyqOnly, setRepeatedPyqOnly] = useState<boolean>(false);

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  // Generator controls
  const [genTopic, setGenTopic] = useState<string>('IndiaAI Mission, RBI Liquidity & Constitutional Delimitation');
  const [genSubject, setGenSubject] = useState<string>('Science & Technology');
  const [genFormat, setGenFormat] = useState<QuestionFormat>('statement');
  const [genCognitive, setGenCognitive] = useState<CognitiveLevel>('Conceptual');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [genError, setGenError] = useState<string | null>(null);

  React.useEffect(() => {
    if (mode === 'exam-practice') {
      setSelectedExam(examFilter);
      setCurrentIndex(0);
    } else {
      setSelectedExam('All');
      setCurrentIndex(0);
    }
  }, [mode, examFilter]);

  const pyqYears = useMemo(
    () => Array.from(new Set(pyqs.map((p) => p.year))).sort((a, b) => b - a),
    [pyqs]
  );

  const filteredPyqs = useMemo(() => {
    return pyqs.filter((p) => {
      if (selectedExam !== 'All' && p.examName !== selectedExam) return false;
      if (selectedPaperType !== 'All' && (p.paperType || 'Prelims') !== selectedPaperType) {
        return false;
      }
      if (selectedYear !== 'All' && String(p.year) !== selectedYear) return false;
      if (
        selectedSubject !== 'All' &&
        !p.subject.toLowerCase().includes(selectedSubject.toLowerCase())
      ) {
        return false;
      }
      if (repeatedPyqOnly && !p.isRepeated) return false;
      return true;
    });
  }, [
    pyqs,
    selectedExam,
    selectedPaperType,
    selectedYear,
    selectedSubject,
    repeatedPyqOnly,
  ]);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (mode === 'expected' && !q.isExpected) return false;
      if (
        mode === 'exam-practice' &&
        selectedExam !== 'All' &&
        q.examTarget !== selectedExam &&
        q.examTarget !== 'Normal'
      ) {
        return false;
      }
      if (mode === 'expected' && selectedExam !== 'All' && q.examTarget !== selectedExam) {
        return false;
      }
      if (
        selectedSubject !== 'All' &&
        !q.subject.toLowerCase().includes(selectedSubject.toLowerCase())
      ) {
        return false;
      }
      if (selectedFormat !== 'All' && q.questionFormat !== selectedFormat) return false;
      if (
        mode === 'expected' &&
        selectedRelevance !== 'All' &&
        q.relevanceLevel !== selectedRelevance
      ) {
        return false;
      }
      return true;
    });
  }, [questions, mode, selectedExam, selectedSubject, selectedFormat, selectedRelevance]);

  const activeList = mode === 'pyqs' ? filteredPyqs : filteredQuestions;
  const safeIdx = Math.min(currentIndex, Math.max(0, activeList.length - 1));

  const handleGenerate = async () => {
    setIsGenerating(true);
    setGenError(null);
    try {
      await onGenerateQuestions({
        examTarget: (selectedExam === 'All' ? 'UPSC' : selectedExam) as ExamTarget,
        questionFormat: genFormat,
        cognitiveLevel: genCognitive,
        subject: genSubject,
        topicTitle: genTopic,
        isExpected: mode === 'expected',
        count: 3,
      });
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Unable to generate questions.');
    } finally {
      setIsGenerating(false);
    }
  };

  const title =
    mode === 'pyqs'
      ? 'Verified Previous Year Questions (Prelims & Mains PYQs)'
      : mode === 'expected'
        ? 'Future Expected Questions, Mains Themes & Essay Analysis'
        : `${selectedExam === 'All' ? 'All Exams' : selectedExam} Practice (Prelims, Mains GS 1–4 & Normal Questions)`;

  const subtitle =
    mode === 'pyqs'
      ? 'Strictly verified official questions separated by Prelims & Mains, exam, year, and topic. Newly generated practice questions are never labeled as PYQs.'
      : mode === 'expected'
        ? 'Analytical practice predictions across Prelims, Expected Mains GS 1–4, and Probable Essay themes. Explicitly labeled as practice predictions—never guaranteed exam questions.'
        : 'Practice Prelims MCQs, Statement-Based, Match-the-Following, Assertion-Reasoning, UPSC Mains GS 1–4, Essay themes, and Prof. S. P. Goyal style Normal understanding questions.';

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
          {title}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>
      </div>

      {/* Filters Row */}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <select
          aria-label="Filter by exam"
          value={selectedExam}
          onChange={(e) => {
            setSelectedExam(e.target.value);
            setCurrentIndex(0);
          }}
          className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100"
        >
          <option value="All">All Exams</option>
          <option value="UPSC">UPSC Civil Services</option>
          <option value="CDS">CDS</option>
          <option value="CAPF">CAPF</option>
          <option value="AFCAT">AFCAT</option>
          <option value="BPSC">BPSC</option>
        </select>

        <select
          aria-label="Filter by subject"
          value={selectedSubject}
          onChange={(e) => {
            setSelectedSubject(e.target.value);
            setCurrentIndex(0);
          }}
          className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100"
        >
          <option value="All">All 7 Subjects</option>
          <option value="Geography">Geography</option>
          <option value="Economy">Economy</option>
          <option value="Science">Science &amp; Technology</option>
          <option value="Polity">Polity</option>
          <option value="History">History</option>
          <option value="Environment">Environment</option>
          <option value="Defence">Defence</option>
        </select>

        {mode === 'pyqs' && (
          <>
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-1">
              {(['All', 'Prelims', 'Mains'] as const).map((pt) => (
                <button
                  key={pt}
                  type="button"
                  onClick={() => {
                    setSelectedPaperType(pt);
                    setCurrentIndex(0);
                  }}
                  className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold cursor-pointer ${
                    selectedPaperType === pt
                      ? 'bg-[#0F294A] text-white'
                      : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {pt === 'All' ? 'All Papers' : `${pt} PYQs`}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter PYQ year"
              value={selectedYear}
              onChange={(e) => {
                setSelectedYear(e.target.value);
                setCurrentIndex(0);
              }}
              className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm font-mono text-slate-900 dark:text-slate-100"
            >
              <option value="All">All Years</option>
              {pyqYears.map((yr) => (
                <option key={yr} value={String(yr)}>
                  {yr}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setRepeatedPyqOnly((prev) => !prev);
                setCurrentIndex(0);
              }}
              className={`min-h-[42px] rounded-lg border px-4 py-2 text-xs sm:text-sm font-semibold cursor-pointer ${
                repeatedPyqOnly
                  ? 'border-amber-600 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300'
                  : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
              }`}
            >
              {repeatedPyqOnly ? '✓ Repeated Themes Only' : 'Repeated PYQs Only'}
            </button>
          </>
        )}

        {mode !== 'pyqs' && (
          <select
            aria-label="Filter by question format"
            value={selectedFormat}
            onChange={(e) => {
              setSelectedFormat(e.target.value);
              setCurrentIndex(0);
            }}
            className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100"
          >
            <option value="All">All Prelims, Mains &amp; Normal Formats</option>
            <option value="mcq">Prelims: Standard MCQ</option>
            <option value="statement">Prelims: Statement-Based</option>
            <option value="match">Prelims: Match-the-Following</option>
            <option value="assertion_reason">Prelims: Assertion &amp; Reason</option>
            <option value="mains_gs1">Mains GS Paper 1</option>
            <option value="mains_gs2">Mains GS Paper 2</option>
            <option value="mains_gs3">Mains GS Paper 3</option>
            <option value="mains_gs4">Mains GS Paper 4 (Ethics)</option>
            <option value="essay">Probable Essay Themes</option>
            <option value="descriptive">Normal Understanding Questions</option>
          </select>
        )}

        {mode === 'expected' && (
          <select
            aria-label="Filter by relevance"
            value={selectedRelevance}
            onChange={(e) => {
              setSelectedRelevance(e.target.value);
              setCurrentIndex(0);
            }}
            className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100"
          >
            <option value="All">All Relevance Levels</option>
            <option value="High">High Relevance</option>
            <option value="Medium">Medium Relevance</option>
            <option value="Low">Low Relevance</option>
          </select>
        )}
      </div>

      {/* On-Demand Generator */}
      {mode !== 'pyqs' && (
        <div className="mt-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={genTopic}
              onChange={(e) => setGenTopic(e.target.value)}
              placeholder="Enter any topic or current-affairs theme..."
              className="min-h-[42px] flex-1 min-w-[200px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
            <select
              value={genSubject}
              onChange={(e) => setGenSubject(e.target.value)}
              className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100"
            >
              <option value="Science & Technology">Science &amp; Technology</option>
              <option value="Economy">Economy</option>
              <option value="Polity">Polity</option>
              <option value="Geography">Geography</option>
              <option value="History">History</option>
              <option value="Environment">Environment</option>
              <option value="Defence">Defence</option>
            </select>
            <select
              value={genFormat}
              onChange={(e) => setGenFormat(e.target.value as QuestionFormat)}
              className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100"
            >
              <option value="statement">Prelims Statement-Based</option>
              <option value="mcq">Prelims Standard MCQ</option>
              <option value="match">Prelims Match-the-Following</option>
              <option value="assertion_reason">Prelims Assertion &amp; Reason</option>
              <option value="mains_gs1">Mains GS Paper 1</option>
              <option value="mains_gs2">Mains GS Paper 2</option>
              <option value="mains_gs3">Mains GS Paper 3</option>
              <option value="mains_gs4">Mains GS Paper 4</option>
              <option value="essay">Probable Essay Theme</option>
              <option value="descriptive">Normal Understanding Question</option>
            </select>
            <select
              value={genCognitive}
              onChange={(e) => setGenCognitive(e.target.value as CognitiveLevel)}
              className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100"
            >
              <option value="Basic">Basic</option>
              <option value="Conceptual">Conceptual</option>
              <option value="Deep">Deep</option>
              <option value="Analytical">Analytical</option>
            </select>
            <button
              type="button"
              disabled={isGenerating}
              onClick={handleGenerate}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0F294A] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#163A66] disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              {isGenerating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>
                {isGenerating
                  ? 'Generating...'
                  : mode === 'expected'
                    ? 'Generate Expected Analysis'
                    : 'Generate Questions'}
              </span>
            </button>
          </div>
          {genError && (
            <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-900">
              {genError}
            </div>
          )}
        </div>
      )}

      {/* Active Question Card */}
      <div className="mt-6">
        {activeList.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-600 dark:text-slate-400">
            No questions match this filter combination. Try switching filters or generating new practice questions above.
          </div>
        ) : mode === 'pyqs' ? (
          (() => {
            const p = filteredPyqs[safeIdx];
            const ansKey = `pyq-${p.id}`;
            const userPick = answers[ansKey];
            const isAnswered = userPick !== undefined;
            const isMainsPyq = p.paperType === 'Mains' || !p.optionsJson?.length;
            const isMarked = bookmarkedIds.has(`pyq:${p.id}`);

            return (
              <article className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                    <span className="font-semibold text-[#0F294A] dark:text-amber-400">
                      {p.examName} {p.year} · {p.paperType || 'Prelims'}
                      {p.gsPaper ? ` (${p.gsPaper})` : ''}
                    </span>
                    <span>·</span>
                    <span>{p.subject}</span>
                    <span>·</span>
                    <span>{p.topic}</span>
                    <span>·</span>
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                      Verified: {p.verifiedSource}
                    </span>
                    {p.isRepeated && (
                      <>
                        <span>·</span>
                        <span className="font-semibold text-amber-700 dark:text-amber-400">
                          Repeated ({p.repeatedYearsJson?.join(', ')})
                        </span>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onToggleBookmark('pyq', String(p.id), p.questionText.slice(0, 90), p.subject)
                    }
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      isMarked
                        ? 'border-amber-600 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <Bookmark className={`h-3.5 w-3.5 ${isMarked ? 'fill-amber-600' : ''}`} />
                    <span>{isMarked ? 'Saved' : 'Bookmark'}</span>
                  </button>
                </div>

                <h2 className="mt-5 text-base sm:text-lg font-semibold leading-relaxed text-slate-950 dark:text-white">
                  <span className="mr-2 font-mono text-sm text-[#0F294A] dark:text-amber-400">
                    Q{safeIdx + 1}.
                  </span>
                  {p.questionText}
                </h2>

                {p.statementsJson && p.statementsJson.length > 0 && (
                  <div className="mt-4 space-y-2 rounded-lg bg-slate-50 dark:bg-slate-950 p-4 text-sm text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800">
                    {p.statementsJson.map((s, idx) => (
                      <p key={idx}>{s}</p>
                    ))}
                  </div>
                )}

                {isMainsPyq ? (
                  <div className="mt-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-sm text-slate-800 dark:text-slate-200">
                    <div className="text-xs font-semibold text-[#0F294A] dark:text-amber-400 mb-1.5">
                      Verified Mains Answer Approach &amp; Syllabus Linkage
                    </div>
                    <p className="leading-relaxed">{p.explanation}</p>
                  </div>
                ) : (
                  <>
                    <div className="mt-6 space-y-2.5">
                      {p.optionsJson.map((opt, optIdx) => {
                        const picked = userPick === optIdx;
                        const right = p.correctIndex === optIdx;
                        let cls =
                          'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 hover:border-blue-600';
                        if (isAnswered) {
                          if (right) {
                            cls = 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40';
                          } else if (picked) {
                            cls = 'border-red-600 bg-red-50 dark:bg-red-950/40';
                          }
                        }
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => {
                              setAnswers((prev) => ({ ...prev, [ansKey]: optIdx }));
                              onMarkPyqPracticed?.(p.id);
                            }}
                            className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm cursor-pointer ${cls}`}
                          >
                            <span>
                              <strong className="mr-2 font-mono">{OPTION_LETTERS[optIdx]}.</strong>
                              {opt}
                            </span>
                            {isAnswered && right && (
                              <Check className="h-4 w-4 shrink-0 text-emerald-700" />
                            )}
                            {isAnswered && picked && !right && (
                              <X className="h-4 w-4 shrink-0 text-red-700" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && (
                      <div className="mt-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-sm text-slate-800 dark:text-slate-200">
                        <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                          Verified Answer: {OPTION_LETTERS[p.correctIndex]}
                        </div>
                        <p className="mt-1.5 leading-relaxed">{p.explanation}</p>
                      </div>
                    )}
                  </>
                )}

                <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 pt-5">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={safeIdx === 0}
                      onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2 text-sm font-semibold text-slate-800 dark:text-slate-100 disabled:opacity-45 cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>Previous Question</span>
                    </button>
                    <button
                      type="button"
                      disabled={safeIdx >= filteredPyqs.length - 1}
                      onClick={() =>
                        setCurrentIndex((prev) => Math.min(filteredPyqs.length - 1, prev + 1))
                      }
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F294A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#163A66] disabled:opacity-45 cursor-pointer"
                    >
                      <span>Next Question</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {safeIdx + 1} / {filteredPyqs.length}
                  </span>
                </div>
              </article>
            );
          })()
        ) : (
          (() => {
            const q = filteredQuestions[safeIdx];
            const ansKey = `q-${q.id}`;
            const userPick = answers[ansKey];
            const isAnswered = userPick !== undefined;
            const isDescriptive =
              q.questionFormat === 'descriptive' ||
              q.questionFormat.startsWith('mains_') ||
              q.questionFormat === 'essay' ||
              !q.optionsJson?.length;
            const isMarked = bookmarkedIds.has(`question:${q.id}`);

            return (
              <article className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                    <span className="font-semibold text-[#0F294A] dark:text-amber-400">
                      {q.examTarget}
                    </span>
                    <span>·</span>
                    <span className="uppercase">{q.questionFormat.replace('_', ' ')}</span>
                    {q.cognitiveLevel && (
                      <>
                        <span>·</span>
                        <span>{q.cognitiveLevel}</span>
                      </>
                    )}
                    <span>·</span>
                    <span>{q.subject}</span>
                    <span>·</span>
                    <span>Difficulty: {q.difficulty}</span>
                    {q.isExpected && (
                      <>
                        <span>·</span>
                        <span className="font-semibold text-amber-700 dark:text-amber-400">
                          Practice Prediction ({q.relevanceLevel || 'High'} Relevance)
                        </span>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onToggleBookmark(
                        'question',
                        String(q.id),
                        q.questionText.slice(0, 90),
                        q.subject
                      )
                    }
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      isMarked
                        ? 'border-amber-600 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <Bookmark className={`h-3.5 w-3.5 ${isMarked ? 'fill-amber-600' : ''}`} />
                    <span>{isMarked ? 'Saved' : 'Bookmark'}</span>
                  </button>
                </div>

                {q.isExpected && q.expectedReason && (
                  <div className="mt-4 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 px-4 py-2.5 text-xs text-amber-950 dark:text-amber-200">
                    <strong>Practice Prediction Rationale:</strong> {q.expectedReason}
                  </div>
                )}

                <h2 className="mt-5 text-base sm:text-lg font-semibold leading-relaxed text-slate-950 dark:text-white">
                  <span className="mr-2 font-mono text-sm text-[#0F294A] dark:text-amber-400">
                    Q{safeIdx + 1}.
                  </span>
                  {q.questionText}
                </h2>

                {q.statementsJson && q.statementsJson.length > 0 && (
                  <div className="mt-4 space-y-2 rounded-lg bg-slate-50 dark:bg-slate-950 p-4 text-sm text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800">
                    {q.statementsJson.map((s, idx) => (
                      <p key={idx}>{s}</p>
                    ))}
                  </div>
                )}

                {isDescriptive ? (
                  <div className="mt-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-sm text-slate-800 dark:text-slate-200 whitespace-pre-line">
                    <div className="text-xs font-semibold text-[#0F294A] dark:text-amber-400 mb-1.5">
                      Structured Model Answer &amp; Key Points
                    </div>
                    {q.modelAnswer || q.explanation}
                  </div>
                ) : (
                  <>
                    <div className="mt-6 space-y-2.5">
                      {q.optionsJson?.map((opt, optIdx) => {
                        const picked = userPick === optIdx;
                        const right = q.correctIndex === optIdx;
                        let cls =
                          'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 hover:border-blue-600';
                        if (isAnswered) {
                          if (right) {
                            cls = 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40';
                          } else if (picked) {
                            cls = 'border-red-600 bg-red-50 dark:bg-red-950/40';
                          }
                        }
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() =>
                              setAnswers((prev) => ({ ...prev, [ansKey]: optIdx }))
                            }
                            className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm cursor-pointer ${cls}`}
                          >
                            <span>
                              <strong className="mr-2 font-mono">{OPTION_LETTERS[optIdx]}.</strong>
                              {opt}
                            </span>
                            {isAnswered && right && (
                              <Check className="h-4 w-4 shrink-0 text-emerald-700" />
                            )}
                            {isAnswered && picked && !right && (
                              <X className="h-4 w-4 shrink-0 text-red-700" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && (
                      <div className="mt-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-sm text-slate-800 dark:text-slate-200 space-y-2">
                        <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                          Answer: {OPTION_LETTERS[q.correctIndex ?? 0]}
                        </div>
                        <p className="leading-relaxed">{q.explanation}</p>
                        {q.wrongOptionsAnalysis && (
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            <strong>Why other options are incorrect:</strong> {q.wrongOptionsAnalysis}
                          </p>
                        )}
                      </div>
                    )}
                  </>
                )}

                <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 pt-5">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={safeIdx === 0}
                      onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2 text-sm font-semibold text-slate-800 dark:text-slate-100 disabled:opacity-45 cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>Previous Question</span>
                    </button>
                    <button
                      type="button"
                      disabled={safeIdx >= filteredQuestions.length - 1}
                      onClick={() =>
                        setCurrentIndex((prev) =>
                          Math.min(filteredQuestions.length - 1, prev + 1)
                        )
                      }
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F294A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#163A66] disabled:opacity-45 cursor-pointer"
                    >
                      <span>Next Question</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {safeIdx + 1} / {filteredQuestions.length}
                  </span>
                </div>
              </article>
            );
          })()
        )}
      </div>
    </div>
  );
};
