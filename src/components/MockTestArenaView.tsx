import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Play,
  RotateCcw,
  Trophy,
  X,
} from 'lucide-react';
import type {
  MockTestRecord,
  PyqRecord,
  QuestionRecord,
  ResultRecord,
} from '../types/platform.ts';

interface MockTestArenaViewProps {
  mockTests: MockTestRecord[];
  questions: QuestionRecord[];
  pyqs: PyqRecord[];
  pastResults: ResultRecord[];
  isSignedIn: boolean;
  onSaveResult: (payload: {
    mockTestId?: number;
    testTitle: string;
    examTarget: string;
    score: number;
    totalQuestions: number;
    accuracyPct: number;
    timeTakenSeconds: number;
    topicBreakdownJson: Record<string, { correct: number; total: number }>;
    answersJson: Record<string, number>;
  }) => Promise<void>;
}

interface TestItem {
  key: string;
  subject: string;
  questionText: string;
  statements?: string[];
  options: string[];
  correctIndex: number;
  explanation: string;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const MockTestArenaView: React.FC<MockTestArenaViewProps> = ({
  mockTests,
  questions,
  pyqs,
  pastResults,
  isSignedIn,
  onSaveResult,
}) => {
  const [activeTest, setActiveTest] = useState<MockTestRecord | null>(null);
  const [testItems, setTestItems] = useState<TestItem[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [totalDurationSec, setTotalDurationSec] = useState<number>(0);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  const buildDeckForTest = (test: MockTestRecord): TestItem[] => {
    const objectiveQs: TestItem[] = questions
      .filter((q) => q.optionsJson && q.optionsJson.length === 4)
      .map((q) => ({
        key: `q-${q.id}`,
        subject: q.subject,
        questionText: q.questionText,
        statements: q.statementsJson || [],
        options: q.optionsJson || [],
        correctIndex: q.correctIndex ?? 0,
        explanation: q.explanation,
      }));

    const pyqItems: TestItem[] = pyqs.map((p) => ({
      key: `pyq-${p.id}`,
      subject: p.subject,
      questionText: `${p.examName} ${p.year}: ${p.questionText}`,
      statements: p.statementsJson || [],
      options: p.optionsJson,
      correctIndex: p.correctIndex,
      explanation: p.explanation,
    }));

    if (test.testType === 'pyq') {
      return pyqItems.slice(0, 10);
    }
    if (test.testType === 'subject') {
      const matched = [...objectiveQs, ...pyqItems].filter((i) =>
        i.subject.toLowerCase().includes(test.subject.toLowerCase()) ||
        test.subject === 'All Subjects'
      );
      return (matched.length > 0 ? matched : [...objectiveQs, ...pyqItems]).slice(0, 10);
    }
    if (test.testType === 'daily_10') {
      return [...objectiveQs, ...pyqItems].slice(0, 10);
    }
    return [...objectiveQs, ...pyqItems].slice(0, 25);
  };

  const handleStartTest = (test: MockTestRecord) => {
    const deck = buildDeckForTest(test);
    const secs = test.durationMinutes * 60;
    setActiveTest(test);
    setTestItems(deck);
    setCurrentIdx(0);
    setAnswers({});
    setTotalDurationSec(secs);
    setSecondsLeft(secs);
    setIsSubmitted(false);
  };

  const handleFinishTest = async () => {
    if (!activeTest || isSubmitted) return;
    setIsSubmitted(true);

    let score = 0;
    const breakdown: Record<string, { correct: number; total: number }> = {};

    for (const item of testItems) {
      if (!breakdown[item.subject]) {
        breakdown[item.subject] = { correct: 0, total: 0 };
      }
      breakdown[item.subject].total += 1;
      if (answers[item.key] === item.correctIndex) {
        score += 1;
        breakdown[item.subject].correct += 1;
      }
    }

    const totalQuestions = Math.max(1, testItems.length);
    const accuracyPct = Math.round((score / totalQuestions) * 100);
    const timeTakenSeconds = Math.max(1, totalDurationSec - secondsLeft);

    if (isSignedIn) {
      await onSaveResult({
        mockTestId: activeTest.id,
        testTitle: activeTest.title,
        examTarget: activeTest.examTarget,
        score,
        totalQuestions,
        accuracyPct,
        timeTakenSeconds,
        topicBreakdownJson: breakdown,
        answersJson: answers,
      });
    }
  };

  useEffect(() => {
    if (!activeTest || isSubmitted) return;
    if (secondsLeft <= 0) {
      handleFinishTest();
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeTest, isSubmitted, secondsLeft]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (activeTest && testItems.length > 0) {
    if (isSubmitted) {
      const score = testItems.filter((item) => answers[item.key] === item.correctIndex).length;
      const accuracy = Math.round((score / testItems.length) * 100);
      const breakdown: Record<string, { correct: number; total: number }> = {};
      for (const item of testItems) {
        if (!breakdown[item.subject]) breakdown[item.subject] = { correct: 0, total: 0 };
        breakdown[item.subject].total += 1;
        if (answers[item.key] === item.correctIndex) breakdown[item.subject].correct += 1;
      }

      return (
        <div className="mx-auto max-w-[1100px] px-4 py-6 sm:px-6 lg:px-8 space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
              <div>
                <div className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                  Test Scorecard &amp; Weak-Topic Analysis
                </div>
                <h1 className="mt-1 text-2xl font-bold text-slate-950 dark:text-white">
                  {activeTest.title}
                </h1>
              </div>
              <button
                type="button"
                onClick={() => setActiveTest(null)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2 text-sm font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>All Mock Tests</span>
              </button>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
                <div className="text-xs text-slate-500">Score</div>
                <div className="mt-1 font-mono text-2xl font-bold text-[#0F294A] dark:text-amber-400 tabular-nums">
                  {score} / {testItems.length}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
                <div className="text-xs text-slate-500">Accuracy</div>
                <div className="mt-1 font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {accuracy}%
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
                <div className="text-xs text-slate-500">Attempted</div>
                <div className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {Object.keys(answers).length}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
                <div className="text-xs text-slate-500">Time Taken</div>
                <div className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {formatTimer(Math.max(1, totalDurationSec - secondsLeft))}
                </div>
              </div>
            </div>

            {/* Weak-Topic Breakdown */}
            <div className="mt-6">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Subject &amp; Weak-Topic Breakdown
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {Object.entries(breakdown).map(([subj, stat]) => {
                  const pct = Math.round((stat.correct / stat.total) * 100);
                  return (
                    <div
                      key={subj}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span>{subj}</span>
                        <span className="font-mono tabular-nums">
                          {stat.correct}/{stat.total} ({pct}%)
                        </span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className={`h-full ${pct >= 60 ? 'bg-emerald-600' : 'bg-amber-600'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Detailed Solutions */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-950 dark:text-white">
              Detailed Solutions
            </h2>
            {testItems.map((item, idx) => {
              const userPick = answers[item.key];
              const isCorrect = userPick === item.correctIndex;
              return (
                <div
                  key={item.key}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-500">
                      Q{idx + 1} · {item.subject}
                    </span>
                    <span className={isCorrect ? 'text-emerald-700' : 'text-red-700'}>
                      {userPick === undefined
                        ? 'Unattempted'
                        : isCorrect
                          ? '✓ Correct'
                          : `✕ Your Answer: ${OPTION_LETTERS[userPick]}`}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-950 dark:text-white">
                    {item.questionText}
                  </p>
                  <p className="mt-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    <strong>Correct ({OPTION_LETTERS[item.correctIndex]}): </strong>
                    {item.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    const q = testItems[currentIdx];
    const picked = answers[q.key];

    return (
      <div className="mx-auto max-w-[1000px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-4">
          <div>
            <div className="text-xs font-semibold text-slate-500">{activeTest.title}</div>
            <div className="font-mono text-sm font-bold text-slate-950 dark:text-white tabular-nums">
              Question {currentIdx + 1} of {testItems.length}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-[#0F294A] dark:text-amber-400 tabular-nums">
              <Clock className="h-4 w-4" />
              {formatTimer(secondsLeft)}
            </span>
            <button
              type="button"
              onClick={handleFinishTest}
              className="min-h-[40px] rounded-lg bg-emerald-700 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-800 cursor-pointer"
            >
              Submit Test
            </button>
          </div>
        </div>

        <article className="mt-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
          <div className="text-xs font-semibold text-[#0F294A] dark:text-amber-400">
            {q.subject}
          </div>
          <h2 className="mt-2 text-base sm:text-lg font-semibold leading-relaxed text-slate-950 dark:text-white">
            {q.questionText}
          </h2>
          {q.statements && q.statements.length > 0 && (
            <div className="mt-4 space-y-2 rounded-lg bg-slate-50 dark:bg-slate-950 p-4 text-sm text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800">
              {q.statements.map((s, i) => (
                <p key={i}>{s}</p>
              ))}
            </div>
          )}

          <div className="mt-6 space-y-2.5">
            {q.options.map((opt, optIdx) => {
              const selected = picked === optIdx;
              return (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [q.key]: optIdx }))}
                  className={`flex min-h-[48px] w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm cursor-pointer ${
                    selected
                      ? 'border-[#0F294A] bg-blue-50/70 dark:bg-blue-950/40 font-semibold text-slate-950 dark:text-white'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:border-blue-500'
                  }`}
                >
                  <span className="font-mono font-bold">{OPTION_LETTERS[optIdx]}.</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-7 flex items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 pt-5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((p) => Math.max(0, p - 1))}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-semibold disabled:opacity-45 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Previous Question</span>
              </button>
              <button
                type="button"
                disabled={currentIdx >= testItems.length - 1}
                onClick={() => setCurrentIdx((p) => Math.min(testItems.length - 1, p + 1))}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F294A] px-5 py-2 text-sm font-semibold text-white disabled:opacity-45 cursor-pointer"
              >
                <span>Next Question</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setActiveTest(null)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Exit Test
            </button>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
          Daily Practice &amp; Timed Mock Tests
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Daily 10-question and 25-question quizzes, subject-wise drills, full-length mock tests, and verified PYQ assessments with weak-topic analysis.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {mockTests.map((test) => (
          <article
            key={test.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
          >
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-[#0F294A] dark:text-amber-400">
                  {test.examTarget}
                </span>
                <span>·</span>
                <span>{test.subject}</span>
                <span>·</span>
                <span className="font-mono tabular-nums">{test.durationMinutes} min</span>
              </div>
              <h2 className="mt-2 text-lg font-bold text-slate-950 dark:text-white">
                {test.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => handleStartTest(test)}
              className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#0F294A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#163A66] cursor-pointer"
            >
              <Play className="h-4 w-4" />
              <span>Start Timed Test</span>
            </button>
          </article>
        ))}
      </div>

      {/* Performance History */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-amber-600" />
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">
            Your Performance History
          </h2>
        </div>

        {!isSignedIn ? (
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
            Sign in with Google from the top bar or Student Profile to persist your mock test scores and weak-topic analytics across sessions.
          </p>
        ) : pastResults.length === 0 ? (
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
            Complete any mock test above to record your score history here.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="py-2.5 pr-4">Test</th>
                  <th className="py-2.5 pr-4">Exam</th>
                  <th className="py-2.5 pr-4">Score</th>
                  <th className="py-2.5 pr-4">Accuracy</th>
                  <th className="py-2.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {pastResults.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 pr-4 font-medium text-slate-900 dark:text-white">
                      {r.testTitle}
                    </td>
                    <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">
                      {r.examTarget}
                    </td>
                    <td className="py-3 pr-4 font-mono tabular-nums">
                      {r.score} / {r.totalQuestions}
                    </td>
                    <td className="py-3 pr-4 font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {r.accuracyPct}%
                    </td>
                    <td className="py-3 font-mono text-xs text-slate-500 tabular-nums">
                      {String(r.createdAt).slice(0, 10)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
