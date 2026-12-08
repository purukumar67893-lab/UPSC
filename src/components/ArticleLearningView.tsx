import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  ExternalLink,
  Layers,
  Lightbulb,
  Loader2,
  MapPin,
  Minus,
  Play,
  Plus,
  Sparkles,
  X,
  Youtube,
} from 'lucide-react';
import type {
  ArticleRecord,
  CognitiveLevel,
  ExamTarget,
  LearningMode,
  QuestionFormat,
  QuestionRecord,
  VideoRecord,
} from '../types/platform.ts';

interface ArticleLearningViewProps {
  article: ArticleRecord;
  relatedQuestions: QuestionRecord[];
  relatedVideos: VideoRecord[];
  initialMode?: LearningMode;
  isBookmarked: boolean;
  isRead: boolean;
  onBack: () => void;
  onToggleBookmark: (article: ArticleRecord) => void;
  onMarkRead: (slug: string) => void;
  onAskAiAboutArticle: (article: ArticleRecord) => void;
  onSaveToRevisionNotes: (article: ArticleRecord) => void;
  onOpenRelatedVideo: () => void;
  onGenerateArticleQuestions: (
    article: ArticleRecord,
    examTarget: ExamTarget,
    format: QuestionFormat,
    cognitiveLevel?: CognitiveLevel
  ) => Promise<void>;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const ArticleLearningView: React.FC<ArticleLearningViewProps> = ({
  article,
  relatedQuestions,
  relatedVideos,
  initialMode = 'easy',
  isBookmarked,
  isRead,
  onBack,
  onToggleBookmark,
  onMarkRead,
  onAskAiAboutArticle,
  onSaveToRevisionNotes,
  onOpenRelatedVideo,
  onGenerateArticleQuestions,
}) => {
  const [learningMode, setLearningMode] = useState<LearningMode>(initialMode);
  const [fontScale, setFontScale] = useState<'base' | 'lg' | 'xl'>('base');
  const [readingProgress, setReadingProgress] = useState<number>(0);
  const [activeDiagramIdx, setActiveDiagramIdx] = useState<number>(0);

  // Inline question practice state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [genExam, setGenExam] = useState<ExamTarget>('UPSC');
  const [genFormat, setGenFormat] = useState<QuestionFormat>('statement');
  const [genCognitive, setGenCognitive] = useState<CognitiveLevel>('Conceptual');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [genError, setGenError] = useState<string | null>(null);

  useEffect(() => {
    setLearningMode(initialMode);
    setActiveDiagramIdx(0);
  }, [initialMode, article.id]);

  useEffect(() => {
    const handleScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (docHeight <= 0) {
        setReadingProgress(100);
        return;
      }
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / docHeight) * 100)));
      setReadingProgress(pct);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [article.id]);

  const proseSizeClass =
    fontScale === 'xl'
      ? 'text-[18px] leading-[1.8]'
      : fontScale === 'lg'
        ? 'text-[16.5px] leading-[1.75]'
        : 'text-[15px] leading-[1.7]';

  const handleGenerate = async () => {
    setIsGenerating(true);
    setGenError(null);
    try {
      await onGenerateArticleQuestions(article, genExam, genFormat, genCognitive);
    } catch (err) {
      setGenError(
        err instanceof Error ? err.message : 'Unable to generate questions right now.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const chartItems = article.chartDataJson?.items ?? [];
  const maxChartVal = chartItems.reduce((m, item) => Math.max(m, item.value), 1);

  return (
    <div className="mx-auto max-w-[1140px] px-4 py-6 sm:px-6 lg:px-8">
      {/* Slim Reading Progress Bar */}
      <div className="fixed top-0 left-0 right-0 z-40 h-1 bg-slate-200/70 dark:bg-slate-800">
        <div
          className="h-full bg-amber-600 transition-transform duration-150 origin-left"
          style={{ transform: `scaleX(${readingProgress / 100})` }}
        />
      </div>

      {/* Top Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Feed</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1">
            <button
              type="button"
              aria-label="Decrease font size"
              onClick={() => setFontScale((prev) => (prev === 'xl' ? 'lg' : 'base'))}
              className="flex h-8 w-8 items-center justify-center rounded text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="px-2 font-mono text-xs text-slate-600 dark:text-slate-300">
              {fontScale === 'base' ? 'A' : fontScale === 'lg' ? 'A+' : 'A++'}
            </span>
            <button
              type="button"
              aria-label="Increase font size"
              onClick={() => setFontScale((prev) => (prev === 'base' ? 'lg' : 'xl'))}
              className="flex h-8 w-8 items-center justify-center rounded text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onMarkRead(article.slug)}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs sm:text-sm font-semibold cursor-pointer ${
              isRead
                ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-50'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{isRead ? 'Read Complete' : 'Mark as Read'}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleBookmark(article)}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs sm:text-sm font-semibold cursor-pointer ${
              isBookmarked
                ? 'border-amber-600 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-amber-600' : ''}`} />
            <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
          </button>

          <button
            type="button"
            onClick={() => onSaveToRevisionNotes(article)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <BookOpen className="h-4 w-4" />
            <span>Save Quick Note</span>
          </button>

          <button
            type="button"
            onClick={() => onAskAiAboutArticle(article)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F294A] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#163A66] cursor-pointer"
          >
            <Bot className="h-4 w-4" />
            <span>Ask AI Tutor</span>
          </button>
        </div>
      </div>

      {/* Article Header & Zero-Pill Metadata */}
      <header className="mt-6">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-600 dark:text-slate-400">
          <span className="font-semibold capitalize text-[#0F294A] dark:text-amber-400">
            {article.categorySlug === 'science-tech'
              ? 'Science & Technology'
              : article.categorySlug}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{article.publishedDate}</span>
          <span aria-hidden="true">·</span>
          <span>Source: {article.sourceName}</span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
            {article.isVerified ? 'Primary Source Verified' : 'Editorial Brief'}
          </span>
          {article.sourceUrl && (
            <>
              <span aria-hidden="true">·</span>
              <a
                href={article.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-blue-800 dark:text-amber-400 hover:underline"
              >
                <span>Original Source</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </>
          )}
        </div>

        <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
          {article.title}
        </h1>

        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          {article.editorialNote ||
            'Verified factual briefing separated clearly from exam-oriented editorial analysis.'}
        </p>

        {article.imageUrl && (
          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950">
            <img
              src={article.imageUrl}
              alt={article.title}
              referrerPolicy="no-referrer"
              className="max-h-[360px] w-full object-cover"
            />
          </div>
        )}
      </header>

      {/* A. NEWS SUMMARY */}
      <section className="mt-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900 p-6">
        <h2 className="text-lg font-bold text-[#0F294A] dark:text-amber-400">
          A. News Summary (Verified Primary Facts)
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              What Happened
            </div>
            <p className="mt-1 text-sm leading-relaxed text-slate-900 dark:text-slate-100">
              {article.summaryJson.what}
            </p>
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Why It Is Important
            </div>
            <p className="mt-1 text-sm leading-relaxed text-slate-900 dark:text-slate-100">
              {article.summaryJson.why}
            </p>
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Where &amp; When
            </div>
            <p className="mt-1 text-sm text-slate-900 dark:text-slate-100">
              {article.summaryJson.where} · {article.summaryJson.when}
            </p>
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Authority / Organization Involved
            </div>
            <p className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
              {article.summaryJson.authority}
            </p>
          </div>
        </div>

        {/* Prelims & Mains Relevance Box */}
        {article.prelimsMainsJson && (
          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-200 dark:border-slate-800 pt-4 sm:grid-cols-2">
            <div>
              <div className="text-xs font-semibold text-[#0F294A] dark:text-amber-400">
                Prelims Focus
              </div>
              <p className="mt-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                {article.prelimsMainsJson.prelimsFocus}
              </p>
            </div>
            <div>
              <div className="text-xs font-semibold text-[#0F294A] dark:text-amber-400">
                Mains Focus ({article.prelimsMainsJson.gsPaper})
              </div>
              <p className="mt-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                {article.prelimsMainsJson.mainsFocus}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* B. CONCEPT EXPLANATION (Easy Mode vs Deep Concept Mode + Structured Sections) */}
      <section className="mt-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h2 className="text-lg font-bold text-[#0F294A] dark:text-amber-400">
              B. Detailed Concept Explanation
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Switch between Easy Introduction and Deep Concept Mode (Mechanism, Challenges &amp; India Perspective)
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Explanation depth mode"
            className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={learningMode === 'easy'}
              onClick={() => setLearningMode('easy')}
              className={`min-h-[38px] rounded-md px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                learningMode === 'easy'
                  ? 'bg-white dark:bg-slate-950 text-[#0F294A] dark:text-amber-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              Easy Mode
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={learningMode === 'deep'}
              onClick={() => setLearningMode('deep')}
              className={`min-h-[38px] rounded-md px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                learningMode === 'deep'
                  ? 'bg-[#0F294A] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              Deep Concept Mode
            </button>
          </div>
        </div>

        <div className={`mt-5 ${proseSizeClass} text-slate-800 dark:text-slate-200 whitespace-pre-line`}>
          {learningMode === 'easy' ? article.easyExplanation : article.deepExplanation}
        </div>

        {/* Structured Deep Breakdown (Background, Mechanism, Examples, Challenges, Initiatives, India Perspective, Conclusion) */}
        {article.deepInsightsJson && (
          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-200 dark:border-slate-800 pt-6 md:grid-cols-2">
            {(
              [
                ['Background & Context', article.deepInsightsJson.background],
                ['Working Mechanism', article.deepInsightsJson.workingMechanism],
                ['Examples & Real-World Applications', article.deepInsightsJson.examplesAndApplications],
                ['Advantages & Key Challenges', article.deepInsightsJson.advantagesAndChallenges],
                ['Government Initiatives', article.deepInsightsJson.governmentInitiatives],
                ['India’s Perspective & Way Forward', `${article.deepInsightsJson.indiaPerspective}\n\nConclusion: ${article.deepInsightsJson.conclusion}`],
              ] as const
            ).map(([heading, body]) => (
              <div
                key={heading}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-4"
              >
                <h3 className="text-xs font-bold text-[#0F294A] dark:text-amber-400">
                  {heading}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
                  {body}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* C. IMPORTANT FACTS */}
      <section className="mt-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <h2 className="text-lg font-bold text-[#0F294A] dark:text-amber-400">
          C. Important Prelims &amp; Mains Facts
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(
            [
              ['Dates & Timelines', article.importantFactsJson.dates],
              ['Locations & Map Points', article.importantFactsJson.locations],
              ['Organizations & Bodies', article.importantFactsJson.organizations],
              ['Constitutional Articles / Acts', article.importantFactsJson.constitutionalArticles],
              ['Key Numbers & Thresholds', article.importantFactsJson.numbers],
              ['Reports & Indexes', article.importantFactsJson.reportsAndIndexes],
              ['Government Schemes', article.importantFactsJson.schemes],
            ] as const
          ).map(([label, list]) =>
            list && list.length > 0 ? (
              <div
                key={label}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-4"
              >
                <div className="text-xs font-semibold text-slate-700 dark:text-amber-400">
                  {label}
                </div>
                <ul className="mt-2 space-y-1.5 text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                  {list.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null
          )}
        </div>
      </section>

      {/* D. VISUAL LEARNING SYSTEM (Interactive Diagram + SVG Chart + Map Focus + Comparison Table) */}
      <section className="mt-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-amber-600" />
            <h2 className="text-lg font-bold text-[#0F294A] dark:text-amber-400">
              D. Visual Learning System — {article.diagramDataJson.title}
            </h2>
          </div>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {article.diagramDataJson.subtitle} (Click any stage below to inspect details)
          </p>
        </div>

        {/* Interactive Stage Explorer */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {article.diagramDataJson.nodes.map((node, idx) => {
            const selected = activeDiagramIdx === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveDiagramIdx(idx)}
                className={`rounded-lg border p-4 text-left transition-colors cursor-pointer ${
                  selected
                    ? 'border-[#0F294A] bg-blue-50/60 dark:bg-blue-950/30 dark:border-amber-500'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:border-blue-500'
                }`}
              >
                <div className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
                  {node.step}
                </div>
                <div className="mt-1 text-sm font-bold text-slate-950 dark:text-white">
                  {node.label}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {node.detail}
                </p>
              </button>
            );
          })}
        </div>

        {/* Data Chart (SVG Bar Visualization) + Map Location Pinboard */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {chartItems.length > 0 && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-5">
              <div className="text-xs font-bold text-[#0F294A] dark:text-amber-400">
                {article.chartDataJson?.title}
              </div>
              <div className="mt-4 space-y-3">
                {chartItems.map((item) => {
                  const widthPct = Math.max(8, Math.round((item.value / maxChartVal) * 100));
                  return (
                    <div key={item.label}>
                      <div className="flex items-center justify-between text-xs font-medium text-slate-800 dark:text-slate-200">
                        <span>{item.label}</span>
                        <span className="font-mono font-bold tabular-nums">
                          {item.value} {article.chartDataJson?.unit}
                        </span>
                      </div>
                      <div className="mt-1 h-3 w-full overflow-hidden rounded bg-slate-200 dark:bg-slate-800">
                        <div
                          className="h-full rounded bg-[#0F294A] dark:bg-amber-500 transition-all duration-300"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {article.importantFactsJson.locations.length > 0 && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0F294A] dark:text-amber-400">
                <MapPin className="h-4 w-4 text-amber-600" />
                <span>Geographical Map &amp; Key Places in Focus</span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {article.importantFactsJson.locations.map((loc, lIdx) => (
                  <div
                    key={lIdx}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200"
                  >
                    {loc}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Comparison Table when present */}
        {article.diagramDataJson.tableHeaders &&
          article.diagramDataJson.tableRows &&
          article.diagramDataJson.tableRows.length > 0 && (
            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#0F294A] text-white">
                  <tr>
                    {article.diagramDataJson.tableHeaders.map((h, i) => (
                      <th key={i} className="px-4 py-3 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-950">
                  {article.diagramDataJson.tableRows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-900">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-4 py-3 ${
                            cIdx === 0
                              ? 'font-semibold text-slate-950 dark:text-white'
                              : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </section>

      {/* E. TRICKS TO LEARN & F. EXAM CONNECTION & G. QUICK REVISION */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-amber-600" />
            <h2 className="text-lg font-bold text-[#0F294A] dark:text-amber-400">
              E. Tricks &amp; Mnemonics to Remember
            </h2>
          </div>
          <div className="mt-4 space-y-4">
            {article.learningTricksJson.map((trick, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 p-4"
              >
                <div className="text-xs font-semibold text-amber-900 dark:text-amber-300">
                  {trick.title}
                </div>
                <div className="mt-1 font-mono text-sm font-bold text-slate-950 dark:text-white">
                  {trick.mnemonic}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {trick.explanation}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-[#0F294A] dark:text-amber-400">
              F. Static Syllabus &amp; Related Topics
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {article.examConnection}
            </p>
            {article.relatedTopicsJson && article.relatedTopicsJson.length > 0 && (
              <div className="mt-3 text-xs text-slate-600 dark:text-slate-400">
                <strong className="text-slate-800 dark:text-slate-200">Related Topics: </strong>
                {article.relatedTopicsJson.join(' · ')}
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
            <h2 className="text-lg font-bold text-[#0F294A] dark:text-amber-400">
              G. Last-Minute Quick Revision
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-800 dark:text-slate-200">
              {article.quickRevisionJson.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-0.5 font-mono text-xs font-bold text-amber-700 dark:text-amber-400 tabular-nums">
                    0{idx + 1}.
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* RELATED YOUTUBE CLASSES (@IASClassroomwithProfSPGoyal) */}
      {relatedVideos.length > 0 && (
        <section className="mt-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-2">
              <Youtube className="h-5 w-5 text-red-600" />
              <div>
                <h2 className="text-lg font-bold text-[#0F294A] dark:text-amber-400">
                  Related Video Lectures — IAS Classroom with Prof. S. P. Goyal
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Watch official lectures &amp; India Yearbook insights connected to this topic
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <a
                href="https://www.youtube.com/@IASClassroomwithProfSPGoyal?sub_confirmation=1"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                <Youtube className="h-4 w-4" />
                <span>Subscribe on YouTube</span>
              </a>
              <button
                type="button"
                onClick={onOpenRelatedVideo}
                className="min-h-[38px] rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                All Classes
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {relatedVideos.slice(0, 3).map((vid) => (
              <button
                key={vid.id}
                type="button"
                onClick={onOpenRelatedVideo}
                className="flex flex-col overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-left hover:border-blue-600 cursor-pointer"
              >
                <div className="relative aspect-video w-full bg-slate-200 dark:bg-slate-800">
                  <img
                    src={`https://i.ytimg.com/vi/${vid.youtubeVideoId}/hqdefault.jpg`}
                    alt={vid.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded bg-slate-950/85 px-2 py-0.5 text-[11px] font-semibold text-white">
                    <Play className="h-3 w-3" />
                    Watch
                  </span>
                </div>
                <div className="p-3">
                  <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                    {vid.publishedAt} · {vid.topic}
                  </div>
                  <div className="mt-1 text-xs font-bold text-slate-950 dark:text-white line-clamp-2">
                    {vid.title}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Article-Based Exam Question Generator (Prelims, Mains GS1-4, Essay & Normal) */}
      <section className="mt-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h2 className="text-lg font-bold text-[#0F294A] dark:text-amber-400">
              Practice Questions (Prelims, Mains GS 1–4 &amp; Normal Understanding)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Solve UPSC, CDS, CAPF, AFCAT, BPSC Prelims MCQs, Mains GS 1–4 analytical questions, and Prof. S. P. Goyal conceptual drills
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Exam target"
              value={genExam}
              onChange={(e) => setGenExam(e.target.value as ExamTarget)}
              className="min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100"
            >
              <option value="UPSC">UPSC CSE</option>
              <option value="CDS">CDS</option>
              <option value="CAPF">CAPF</option>
              <option value="AFCAT">AFCAT</option>
              <option value="BPSC">BPSC</option>
              <option value="Normal">Normal Topic Mode</option>
            </select>

            <select
              aria-label="Question format"
              value={genFormat}
              onChange={(e) => setGenFormat(e.target.value as QuestionFormat)}
              className="min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100"
            >
              <option value="statement">Prelims Statement-Based</option>
              <option value="mcq">Prelims Standard MCQ</option>
              <option value="match">Prelims Match-the-Following</option>
              <option value="assertion_reason">Prelims Assertion &amp; Reason</option>
              <option value="mains_gs1">UPSC Mains GS Paper 1</option>
              <option value="mains_gs2">UPSC Mains GS Paper 2</option>
              <option value="mains_gs3">UPSC Mains GS Paper 3</option>
              <option value="mains_gs4">UPSC Mains GS Paper 4</option>
              <option value="essay">UPSC Essay Theme</option>
              <option value="descriptive">Normal Understanding Question</option>
            </select>

            <select
              aria-label="Cognitive depth"
              value={genCognitive}
              onChange={(e) => setGenCognitive(e.target.value as CognitiveLevel)}
              className="min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100"
            >
              <option value="Basic">Basic Level</option>
              <option value="Conceptual">Conceptual Level</option>
              <option value="Deep">Deep Understanding</option>
              <option value="Analytical">Analytical Level</option>
            </select>

            <button
              type="button"
              disabled={isGenerating}
              onClick={handleGenerate}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0F294A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163A66] disabled:opacity-60 cursor-pointer"
            >
              {isGenerating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              <span>{isGenerating ? 'Generating...' : 'Generate 3 Questions'}</span>
            </button>
          </div>
        </div>

        {genError && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
            {genError}
          </div>
        )}

        <div className="mt-5 space-y-5">
          {relatedQuestions.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No questions attached yet. Use the selector above to generate Prelims, Mains GS 1–4, or Normal topic questions from this article.
            </p>
          ) : (
            relatedQuestions.map((q, idx) => {
              const userPick = selectedAnswers[q.id];
              const isAnswered = userPick !== undefined;
              const isDescriptive =
                q.questionFormat === 'descriptive' ||
                q.questionFormat.startsWith('mains_') ||
                q.questionFormat === 'essay' ||
                !q.optionsJson?.length;

              return (
                <div
                  key={q.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 p-5"
                >
                  <div className="flex flex-wrap items-center gap-x-2 text-xs font-medium text-slate-500 dark:text-slate-400">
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
                    <span>{q.difficulty}</span>
                    {q.isExpected && (
                      <>
                        <span>·</span>
                        <span className="font-semibold text-amber-700 dark:text-amber-400">
                          Practice Prediction ({q.relevanceLevel || 'High'} Relevance)
                        </span>
                      </>
                    )}
                  </div>

                  <h3 className="mt-2 text-base font-semibold text-slate-950 dark:text-white">
                    Q{idx + 1}. {q.questionText}
                  </h3>

                  {q.statementsJson && q.statementsJson.length > 0 && (
                    <div className="mt-3 space-y-1.5 rounded bg-white dark:bg-slate-900 p-3 text-sm text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800">
                      {q.statementsJson.map((s, sIdx) => (
                        <p key={sIdx}>{s}</p>
                      ))}
                    </div>
                  )}

                  {isDescriptive ? (
                    <div className="mt-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-sm text-slate-800 dark:text-slate-200 whitespace-pre-line">
                      <div className="text-xs font-semibold text-[#0F294A] dark:text-amber-400 mb-1">
                        Structured Model Answer &amp; Approach
                      </div>
                      {q.modelAnswer || q.explanation}
                    </div>
                  ) : (
                    <>
                      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {q.optionsJson?.map((opt, optIdx) => {
                          const picked = userPick === optIdx;
                          const right = q.correctIndex === optIdx;
                          let cls =
                            'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-blue-600';
                          if (isAnswered) {
                            if (right) {
                              cls =
                                'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-slate-950 dark:text-white';
                            } else if (picked) {
                              cls =
                                'border-red-600 bg-red-50 dark:bg-red-950/40 text-slate-950 dark:text-white';
                            }
                          }
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() =>
                                setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                              }
                              className={`flex min-h-[44px] items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left text-sm cursor-pointer ${cls}`}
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
                        <div className="mt-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-xs sm:text-sm text-slate-800 dark:text-slate-200 space-y-2">
                          <div>
                            <span className="font-semibold text-emerald-800 dark:text-emerald-400">
                              Correct Answer ({OPTION_LETTERS[q.correctIndex ?? 0]}):{' '}
                            </span>
                            {q.explanation}
                          </div>
                          {q.wrongOptionsAnalysis && (
                            <div className="text-slate-600 dark:text-slate-400">
                              <span className="font-semibold">Why other options are incorrect: </span>
                              {q.wrongOptionsAnalysis}
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
};
