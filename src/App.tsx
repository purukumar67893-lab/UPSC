import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import {
  ALL_SUBJECTS,
  ALL_YEARS,
  CURATED_PYQ_BANK,
} from './data/pyqQuestions.ts';
import { McqPracticeWorkspace } from './components/McqPracticeWorkspace.tsx';
import { DailyNewsWorkspace } from './components/DailyNewsWorkspace.tsx';
import { OfficialPapersView } from './components/OfficialPapersView.tsx';
import type {
  DailyNewsItem,
  ExamCategory,
  ExamSubject,
  ExamYear,
  GroundingSource,
  McqQuestion,
} from './types/exam.ts';

type AppTab = 'practice' | 'daily-news' | 'news-to-mcq' | 'papers';

const STORAGE_ANSWERS_KEY = 'exampulse_selected_answers_v1';
const STORAGE_BOOKMARKS_KEY = 'exampulse_bookmarks_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('practice');

  // Filter Ticks State (2021–2026 & Subjects)
  const [selectedYears, setSelectedYears] = useState<ExamYear[]>([...ALL_YEARS]);
  const [selectedSubjects, setSelectedSubjects] = useState<ExamSubject[]>([...ALL_SUBJECTS]);
  const [selectedCategory, setSelectedCategory] = useState<ExamCategory>('All Exams');
  const [repeatedOnly, setRepeatedOnly] = useState<boolean>(false);

  // MCQ Arena State
  const [questions, setQuestions] = useState<McqQuestion[]>(CURATED_PYQ_BANK);
  const [aiAddedQuestions, setAiAddedQuestions] = useState<McqQuestion[]>([]);
  const aiAddedRef = useRef<McqQuestion[]>([]);
  aiAddedRef.current = aiAddedQuestions;
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [activeNewsContext, setActiveNewsContext] = useState<string | null>(null);
  const [newsDeckQuestions, setNewsDeckQuestions] = useState<McqQuestion[] | null>(null);

  const [isLoadingQuestions, setIsLoadingQuestions] = useState<boolean>(false);
  const [isGeneratingMore, setIsGeneratingMore] = useState<boolean>(false);
  const [mcqError, setMcqError] = useState<string | null>(null);

  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ANSWERS_KEY);
      return saved ? (JSON.parse(saved) as Record<string, number>) : {};
    } catch {
      return {};
    }
  });

  const [bookmarkedIds, setBookmarkedIds] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_BOOKMARKS_KEY);
      return saved ? (JSON.parse(saved) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  // Daily News State
  const [newsItems, setNewsItems] = useState<DailyNewsItem[]>([]);
  const [newsSources, setNewsSources] = useState<GroundingSource[]>([]);
  const [newsDate, setNewsDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [newsLoadedCategory, setNewsLoadedCategory] = useState<ExamCategory | null>(null);
  const [isLoadingNews, setIsLoadingNews] = useState<boolean>(false);
  const [isConvertingNewsId, setIsConvertingNewsId] = useState<string | null>(null);
  const [newsError, setNewsError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ANSWERS_KEY, JSON.stringify(selectedAnswers));
    } catch {
      // Ignore storage quota errors
    }
  }, [selectedAnswers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BOOKMARKS_KEY, JSON.stringify(bookmarkedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [bookmarkedIds]);

  // Fetch filtered PYQs from backend API whenever ticks change
  const loadFilteredPyqs = useCallback(
    async (
      years: ExamYear[],
      subjects: ExamSubject[],
      category: ExamCategory,
      repeated: boolean,
      extraAi: McqQuestion[]
    ) => {
      setIsLoadingQuestions(true);
      setMcqError(null);
      try {
        const params = new URLSearchParams({
          years: years.join(','),
          subjects: subjects.join(','),
          examCategory: category,
          repeatedOnly: String(repeated),
        });
        const res = await fetch(`/api/upsc-prelims-2026-gs-questions?${params.toString()}`);
        if (!res.ok) {
          throw new Error('Failed to load question bank.');
        }
        const data = (await res.json()) as { questions: McqQuestion[] };
        const matchingAi = extraAi.filter((q) => {
          const yearOk = years.length === 0 || years.includes(q.year);
          const subjOk = subjects.length === 0 || subjects.includes(q.subject);
          const repOk = !repeated || q.isRepeated;
          const catOk =
            category === 'All Exams' ||
            q.examCategory === 'All Exams' ||
            q.examCategory === category;
          return yearOk && subjOk && repOk && catOk;
        });

        setQuestions([...data.questions, ...matchingAi]);
        setCurrentIndex(0);
      } catch (err) {
        setMcqError(
          err instanceof Error ? err.message : 'Unable to load filtered questions.'
        );
      } finally {
        setIsLoadingQuestions(false);
      }
    },
    []
  );

  useEffect(() => {
    if (newsDeckQuestions !== null) return;
    loadFilteredPyqs(
      selectedYears,
      selectedSubjects,
      selectedCategory,
      repeatedOnly,
      aiAddedRef.current
    );
  }, [
    selectedYears,
    selectedSubjects,
    selectedCategory,
    repeatedOnly,
    newsDeckQuestions,
    loadFilteredPyqs,
  ]);

  // Fetch daily news when entering news tabs or changing category while in news tab
  const fetchDailyNews = useCallback(
    async (category: ExamCategory, force = false) => {
      setIsLoadingNews(true);
      setNewsError(null);
      setNewsLoadedCategory(category);
      try {
        const params = new URLSearchParams({
          examCategory: category,
          force: String(force),
        });
        const res = await fetch(`/api/news/daily?${params.toString()}`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Failed to fetch daily exam news.');
        }
        setNewsItems(data.items || []);
        setNewsSources(data.sources || []);
        setNewsDate(data.date || new Date().toISOString().slice(0, 10));
      } catch (err) {
        setNewsError(
          err instanceof Error ? err.message : 'Could not fetch live daily news.'
        );
      } finally {
        setIsLoadingNews(false);
      }
    },
    []
  );

  useEffect(() => {
    if (
      (activeTab === 'daily-news' || activeTab === 'news-to-mcq') &&
      newsLoadedCategory !== selectedCategory
    ) {
      fetchDailyNews(selectedCategory, false);
    }
  }, [activeTab, selectedCategory, newsLoadedCategory, fetchDailyNews]);

  // Generate unlimited MCQs via Gemini API
  const handleGenerateUnlimited = useCallback(
    async (count = 5, advanceToNew = false) => {
      setIsGeneratingMore(true);
      setMcqError(null);
      try {
        const currentDeck = newsDeckQuestions ?? questions;
        const excludeQuestions = currentDeck.map((q) => q.question);

        const res = await fetch('/api/questions/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            years: selectedYears,
            subjects: selectedSubjects,
            examCategory: selectedCategory,
            repeatedOnly,
            count,
            excludeQuestions,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Failed to generate unlimited MCQs.');
        }

        const newItems = (data.questions || []) as McqQuestion[];
        if (newItems.length === 0) {
          throw new Error('No new questions were returned. Please try again.');
        }

        if (newsDeckQuestions !== null) {
          const prevLen = newsDeckQuestions.length;
          setNewsDeckQuestions([...newsDeckQuestions, ...newItems]);
          if (advanceToNew) {
            setCurrentIndex(prevLen);
          }
        } else {
          const prevLen = questions.length;
          setAiAddedQuestions((prev) => [...prev, ...newItems]);
          setQuestions((prev) => [...prev, ...newItems]);
          if (advanceToNew || prevLen === 0) {
            setCurrentIndex(prevLen);
          }
        }
      } catch (err) {
        setMcqError(
          err instanceof Error ? err.message : 'Error generating unlimited MCQs.'
        );
      } finally {
        setIsGeneratingMore(false);
      }
    },
    [
      newsDeckQuestions,
      questions,
      selectedYears,
      selectedSubjects,
      selectedCategory,
      repeatedOnly,
    ]
  );

  // Convert a Daily News card into MCQs and open in Practice Workspace
  const handleConvertNewsItemToMcq = async (item: DailyNewsItem) => {
    setIsConvertingNewsId(item.id);
    setNewsError(null);
    try {
      const res = await fetch('/api/news/to-mcq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: item.title,
          summary: item.summary,
          keyTakeaways: item.keyTakeaways,
          examCategory: item.examCategory,
          subject: item.subject,
          count: 4,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create MCQs from this news.');
      }
      const generated = (data.questions || []) as McqQuestion[];
      if (generated.length === 0) {
        throw new Error('No MCQs generated from this news item.');
      }
      setNewsDeckQuestions(generated);
      setActiveNewsContext(item.title);
      setCurrentIndex(0);
      setActiveTab('practice');
    } catch (err) {
      setNewsError(
        err instanceof Error ? err.message : 'Failed to convert news to MCQs.'
      );
    } finally {
      setIsConvertingNewsId(null);
    }
  };

  // Convert Custom News text into MCQs
  const handleConvertCustomNewsToMcq = async (payload: {
    title: string;
    summary: string;
    examCategory: ExamCategory;
    subject: ExamSubject;
    count: number;
  }) => {
    setNewsError(null);
    const res = await fetch('/api/news/to-mcq', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setNewsError(data.error || 'Failed to generate MCQs from news.');
      return;
    }
    const generated = (data.questions || []) as McqQuestion[];
    if (generated.length > 0) {
      setNewsDeckQuestions(generated);
      setActiveNewsContext(payload.title);
      setCurrentIndex(0);
      setActiveTab('practice');
    }
  };

  const displayedQuestions = newsDeckQuestions ?? questions;

  // Navigation Handlers (Back & Next side-by-side)
  const handlePreviousQuestion = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNextQuestion = () => {
    if (currentIndex < displayedQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      handleGenerateUnlimited(5, true);
    }
  };

  // Tick Handlers
  const handleToggleYear = (year: ExamYear) => {
    setNewsDeckQuestions(null);
    setActiveNewsContext(null);
    setSelectedYears((prev) =>
      prev.includes(year) ? prev.filter((y) => y !== year) : [...prev, year].sort()
    );
  };

  const handleSelectAllYears = () => {
    setNewsDeckQuestions(null);
    setActiveNewsContext(null);
    setSelectedYears([...ALL_YEARS]);
  };

  const handleToggleSubject = (subject: ExamSubject) => {
    setNewsDeckQuestions(null);
    setActiveNewsContext(null);
    setSelectedSubjects((prev) =>
      prev.includes(subject) ? prev.filter((s) => s !== subject) : [...prev, subject]
    );
  };

  const handleSelectAllSubjects = () => {
    setNewsDeckQuestions(null);
    setActiveNewsContext(null);
    setSelectedSubjects([...ALL_SUBJECTS]);
  };

  const handlePracticeOfficialYear = (year: 2023 | 2024 | 2025 | 2026) => {
    setNewsDeckQuestions(null);
    setActiveNewsContext(null);
    setSelectedYears([year]);
    setSelectedSubjects([...ALL_SUBJECTS]);
    setRepeatedOnly(false);
    setActiveTab('practice');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('practice')}
            className="text-left text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-700"
          >
            ExamPulse GS
          </button>

          {/* Zone 2: 4 Single-line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            {(
              [
                ['practice', 'MCQ Bank'],
                ['daily-news', 'Daily News'],
                ['news-to-mcq', 'News to MCQ'],
                ['papers', 'PYQ Papers'],
              ] as const
            ).map(([tabId, label]) => {
              const isActive = activeTab === tabId;
              return (
                <button
                  key={tabId}
                  type="button"
                  onClick={() => setActiveTab(tabId)}
                  className={`min-h-[40px] border-b-2 px-1 py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-700 ${
                    isActive
                      ? 'border-blue-700 font-semibold text-slate-900'
                      : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              disabled={isGeneratingMore}
              onClick={() => {
                setActiveTab('practice');
                handleGenerateUnlimited(5, true);
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              {isGeneratingMore ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>Unlimited MCQs</span>
            </button>
          </div>
        </div>

        {/* Mobile Nav Strip (non-sticky, touch-friendly) */}
        <nav
          aria-label="Mobile navigation"
          className="flex md:hidden items-center gap-1 overflow-x-auto border-t border-slate-100 px-4 py-1.5"
        >
          {(
            [
              ['practice', 'MCQ Bank'],
              ['daily-news', 'Daily News'],
              ['news-to-mcq', 'News to MCQ'],
              ['papers', 'PYQ Papers'],
            ] as const
          ).map(([tabId, label]) => {
            const isActive = activeTab === tabId;
            return (
              <button
                key={tabId}
                type="button"
                onClick={() => setActiveTab(tabId)}
                className={`min-h-[40px] rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-blue-50 text-blue-800'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {activeTab === 'practice' && (
          <McqPracticeWorkspace
            questions={displayedQuestions}
            currentIndex={currentIndex}
            selectedAnswers={selectedAnswers}
            bookmarkedIds={bookmarkedIds}
            selectedYears={selectedYears}
            selectedSubjects={selectedSubjects}
            selectedCategory={selectedCategory}
            repeatedOnly={repeatedOnly}
            activeNewsContext={activeNewsContext}
            isLoadingQuestions={isLoadingQuestions}
            isGeneratingMore={isGeneratingMore}
            errorMessage={mcqError}
            onToggleYear={handleToggleYear}
            onSelectAllYears={handleSelectAllYears}
            onToggleSubject={handleToggleSubject}
            onSelectAllSubjects={handleSelectAllSubjects}
            onChangeCategory={(cat) => {
              setNewsDeckQuestions(null);
              setActiveNewsContext(null);
              setSelectedCategory(cat);
            }}
            onToggleRepeatedOnly={() => {
              setNewsDeckQuestions(null);
              setActiveNewsContext(null);
              setRepeatedOnly((prev) => !prev);
            }}
            onSelectOption={(questionId, optionIndex) =>
              setSelectedAnswers((prev) => ({
                ...prev,
                [questionId]: optionIndex,
              }))
            }
            onToggleBookmark={(questionId) =>
              setBookmarkedIds((prev) => ({
                ...prev,
                [questionId]: !prev[questionId],
              }))
            }
            onPreviousQuestion={handlePreviousQuestion}
            onNextQuestion={handleNextQuestion}
            onJumpToQuestion={(idx) => setCurrentIndex(idx)}
            onGenerateUnlimited={(count = 5) => handleGenerateUnlimited(count, false)}
            onResetSession={() => {
              setSelectedAnswers({});
              setCurrentIndex(0);
            }}
            onClearNewsContext={() => {
              setNewsDeckQuestions(null);
              setActiveNewsContext(null);
              setCurrentIndex(0);
            }}
          />
        )}

        {(activeTab === 'daily-news' || activeTab === 'news-to-mcq') && (
          <DailyNewsWorkspace
            mode={activeTab}
            newsItems={newsItems}
            newsSources={newsSources}
            newsDate={newsDate}
            selectedCategory={selectedCategory}
            isLoadingNews={isLoadingNews}
            isConvertingNewsId={isConvertingNewsId}
            newsError={newsError}
            onChangeCategory={(cat) => setSelectedCategory(cat)}
            onRefreshNews={() => fetchDailyNews(selectedCategory, true)}
            onConvertNewsItemToMcq={handleConvertNewsItemToMcq}
            onConvertCustomNewsToMcq={handleConvertCustomNewsToMcq}
          />
        )}

        {activeTab === 'papers' && (
          <OfficialPapersView onPracticeYear={handlePracticeOfficialYear} />
        )}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="mt-12 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-4 py-5 text-xs text-slate-500 sm:px-6 lg:px-8">
          <span>ExamPulse GS · UPSC Prelims 2021–2026 &amp; All Competitive Exams</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('practice')}
              className="hover:text-slate-800 cursor-pointer"
            >
              MCQ Bank
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('daily-news')}
              className="hover:text-slate-800 cursor-pointer"
            >
              Daily News
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('papers')}
              className="hover:text-slate-800 cursor-pointer"
            >
              PYQ Papers
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
