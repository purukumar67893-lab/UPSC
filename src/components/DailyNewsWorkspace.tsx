import React, { useState } from 'react';
import {
  ArrowRight,
  ExternalLink,
  Loader2,
  Newspaper,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { ALL_SUBJECTS, EXAM_CATEGORIES } from '../data/pyqQuestions.ts';
import type {
  DailyNewsItem,
  ExamCategory,
  ExamSubject,
  GroundingSource,
} from '../types/exam.ts';

interface DailyNewsWorkspaceProps {
  mode: 'daily-news' | 'news-to-mcq';
  newsItems: DailyNewsItem[];
  newsSources: GroundingSource[];
  newsDate: string;
  selectedCategory: ExamCategory;
  isLoadingNews: boolean;
  isConvertingNewsId: string | null;
  newsError: string | null;
  onChangeCategory: (category: ExamCategory) => void;
  onRefreshNews: () => void;
  onConvertNewsItemToMcq: (item: DailyNewsItem) => void;
  onConvertCustomNewsToMcq: (payload: {
    title: string;
    summary: string;
    examCategory: ExamCategory;
    subject: ExamSubject;
    count: number;
  }) => Promise<void>;
}

export const DailyNewsWorkspace: React.FC<DailyNewsWorkspaceProps> = ({
  mode,
  newsItems,
  newsSources,
  newsDate,
  selectedCategory,
  isLoadingNews,
  isConvertingNewsId,
  newsError,
  onChangeCategory,
  onRefreshNews,
  onConvertNewsItemToMcq,
  onConvertCustomNewsToMcq,
}) => {
  const [customTitle, setCustomTitle] = useState('');
  const [customSummary, setCustomSummary] = useState('');
  const [customSubject, setCustomSubject] = useState<ExamSubject>('Current Affairs');
  const [customCategory, setCustomCategory] = useState<ExamCategory>(selectedCategory);
  const [customCount, setCustomCount] = useState(4);
  const [isCustomSubmitting, setIsCustomSubmitting] = useState(false);

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim() && !customSummary.trim()) return;
    setIsCustomSubmitting(true);
    try {
      await onConvertCustomNewsToMcq({
        title: customTitle.trim() || 'Current Affairs Briefing',
        summary: customSummary.trim() || customTitle.trim(),
        examCategory: customCategory,
        subject: customSubject,
        count: customCount,
      });
    } finally {
      setIsCustomSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6 lg:px-8">
      {/* Header & Exam Category Tabs */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {mode === 'daily-news'
              ? 'Daily Updated Exam News & Current Affairs'
              : 'News to MCQ Generator'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {mode === 'daily-news'
              ? `Updated daily for all competitive exam categories (${newsDate}) · Tap any news brief to practice MCQs from it.`
              : 'Paste any daily newspaper headline, PIB update, or editorial snippet to convert it into exam-grade MCQs.'}
          </p>
        </div>

        {mode === 'daily-news' && (
          <button
            type="button"
            disabled={isLoadingNews}
            onClick={onRefreshNews}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <RefreshCw className={`h-4 w-4 ${isLoadingNews ? 'animate-spin' : ''}`} />
            <span>{isLoadingNews ? 'Updating News...' : "Refresh Today's News"}</span>
          </button>
        )}
      </div>

      {/* Exam Categories Selector */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {EXAM_CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => {
                onChangeCategory(category);
                setCustomCategory(category);
              }}
              className={`min-h-[44px] rounded-lg border px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                active
                  ? 'border-blue-700 bg-blue-700 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Custom News-to-MCQ Studio (shown prominently in news-to-mcq tab, or compactly in daily-news) */}
      {mode === 'news-to-mcq' && (
        <form
          onSubmit={handleCustomSubmit}
          className="mt-6 rounded-xl border border-slate-200 bg-white p-6"
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label
                htmlFor="custom-news-title"
                className="block text-xs font-semibold tracking-wide text-slate-700"
              >
                News Headline or Topic
              </label>
              <input
                id="custom-news-title"
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="e.g., RBI Monetary Policy Committee keeps repo rate unchanged; launches Unified Lending Interface"
                className="mt-2 min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="custom-news-summary"
                className="block text-xs font-semibold tracking-wide text-slate-700"
              >
                News Details / Editorial Excerpt
              </label>
              <textarea
                id="custom-news-summary"
                rows={4}
                value={customSummary}
                onChange={(e) => setCustomSummary(e.target.value)}
                placeholder="Paste key facts, committee recommendations, constitutional articles, or economic figures from today's news..."
                className="mt-2 w-full rounded-lg border border-slate-300 bg-slate-50 p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="custom-news-subject"
                className="block text-xs font-semibold tracking-wide text-slate-700"
              >
                Subject Focus
              </label>
              <select
                id="custom-news-subject"
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value as ExamSubject)}
                className="mt-2 min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:bg-white focus:outline-none"
              >
                {ALL_SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="custom-news-count"
                className="block text-xs font-semibold tracking-wide text-slate-700"
              >
                Number of MCQs
              </label>
              <select
                id="custom-news-count"
                value={customCount}
                onChange={(e) => setCustomCount(Number(e.target.value))}
                className="mt-2 min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:bg-white focus:outline-none"
              >
                <option value={3}>3 MCQs</option>
                <option value={4}>4 MCQs</option>
                <option value={5}>5 MCQs</option>
                <option value={6}>6 MCQs</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <span className="text-xs text-slate-500">
              Exam target: {customCategory} · Opens directly in the MCQ Practice Arena
            </span>
            <button
              type="submit"
              disabled={isCustomSubmitting || (!customTitle.trim() && !customSummary.trim())}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              {isCustomSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>{isCustomSubmitting ? 'Generating MCQs...' : 'Generate MCQs from News'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Error State */}
      {newsError && (
        <div
          role="alert"
          className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          <span>{newsError}</span>
          <button
            type="button"
            onClick={onRefreshNews}
            className="min-h-[36px] rounded-md border border-red-300 bg-white px-3 py-1 text-xs font-semibold text-red-800 hover:bg-red-50 cursor-pointer"
          >
            Retry Daily Feed
          </button>
        </div>
      )}

      {/* Daily News Cards */}
      <div className="mt-6">
        {mode === 'news-to-mcq' && newsItems.length > 0 && (
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Or pick from today’s {selectedCategory} briefings
          </h2>
        )}

        {isLoadingNews ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {[1, 2, 3, 4].map((skeleton) => (
              <div
                key={skeleton}
                className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white p-6"
              >
                <div className="h-3 w-40 rounded bg-slate-200" />
                <div className="mt-4 h-5 w-3/4 rounded bg-slate-200" />
                <div className="mt-3 h-4 w-full rounded bg-slate-100" />
                <div className="mt-2 h-4 w-5/6 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : newsItems.length === 0 ? (
          <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-8 text-center">
            <Newspaper className="h-7 w-7 text-slate-400" />
            <p className="mt-3 text-sm font-medium text-slate-700">
              Load today’s real-time current affairs briefings for {selectedCategory}.
            </p>
            <button
              type="button"
              onClick={onRefreshNews}
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Fetch Today’s News</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {newsItems.map((item) => {
              const isConverting = isConvertingNewsId === item.id;
              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
                >
                  <div>
                    {/* Zero-pill unboxed metadata line */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
                      <span className="font-semibold text-slate-800">{item.sourceName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.subject}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.examCategory}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{item.publishedDate}</span>
                    </div>

                    <h3 className="mt-2.5 text-lg font-semibold leading-snug text-slate-900">
                      {item.title}
                    </h3>

                    <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                      {item.summary}
                    </p>

                    {item.keyTakeaways.length > 0 && (
                      <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs sm:text-[13px] text-slate-700">
                        {item.keyTakeaways.map((fact, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                            <span>{fact}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <p className="mt-3 text-xs text-slate-600">
                      <span className="font-semibold text-slate-800">Exam Angle: </span>
                      {item.prelimsAngle}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    {item.sourceUrl ? (
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-700"
                      >
                        <span>Read Source</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400">Verified Briefing</span>
                    )}

                    <button
                      type="button"
                      disabled={isConverting}
                      onClick={() => onConvertNewsItemToMcq(item)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                    >
                      {isConverting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Creating MCQs...</span>
                        </>
                      ) : (
                        <>
                          <span>Practice MCQ from News</span>
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Grounded Web Sources Footer */}
        {newsSources.length > 0 && (
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-xs font-semibold tracking-wide text-slate-700">
              Live Grounding Sources ({newsSources.length})
            </div>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              {newsSources.map((src, idx) => (
                <a
                  key={idx}
                  href={src.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-blue-700 hover:underline"
                >
                  <span className="max-w-[260px] truncate">{src.title}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
