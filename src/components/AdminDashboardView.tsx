import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Check,
  Edit3,
  Loader2,
  Plus,
  RefreshCw,
  Shield,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import type {
  ArticleRecord,
  CategoryRecord,
  NewsSourceRecord,
  PyqRecord,
  QuestionRecord,
  SubjectSlug,
  UserProfileRecord,
  VideoRecord,
  VocabularyWordRecord,
} from '../types/platform.ts';

interface AdminDashboardViewProps {
  onRefreshPublicData: () => Promise<void>;
}

interface AdminAnalytics {
  totalArticles: number;
  publishedArticles: number;
  pendingArticles: number;
  totalQuestions: number;
  pendingQuestions: number;
  totalPyqs: number;
  totalUsers: number;
  totalVocab: number;
  totalMockAttempts: number;
  articleCountByCategory: Record<string, number>;
}

interface DailySyncRunInfo {
  syncDate: string;
  status: string;
  triggeredBy: string;
  articlesPublished: number;
  scheduledPublished: number;
  questionsGenerated: number;
  mockTestsUpdated: number;
  videosSynced: number;
  vocabularyGenerated: number;
  summaryNote?: string | null;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  onRefreshPublicData,
}) => {
  const { firebaseUser, profile, authFetch, signInWithGoogle } = useAuth();
  const [adminTab, setAdminTab] = useState<
    'pipeline' | 'articles' | 'categories' | 'pyqs' | 'vocabulary' | 'videos' | 'users'
  >('pipeline');

  const [articles, setArticles] = useState<ArticleRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [questions, setQuestions] = useState<QuestionRecord[]>([]);
  const [pyqs, setPyqs] = useState<PyqRecord[]>([]);
  const [sources, setSources] = useState<NewsSourceRecord[]>([]);
  const [videos, setVideos] = useState<VideoRecord[]>([]);
  const [vocabulary, setVocabulary] = useState<VocabularyWordRecord[]>([]);
  const [usersList, setUsersList] = useState<UserProfileRecord[]>([]);
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [latestSyncRun, setLatestSyncRun] = useState<DailySyncRunInfo | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isRunningPipeline, setIsRunningPipeline] = useState(false);
  const [isRunningFullSync, setIsRunningFullSync] = useState(false);
  const [isGeneratingVocab, setIsGeneratingVocab] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Manual Article Creation & Edit
  const [newArtTitle, setNewArtTitle] = useState('');
  const [newArtCat, setNewArtCat] = useState<SubjectSlug>('science-tech');
  const [newArtSource, setNewArtSource] = useState('Press Information Bureau (PIB)');
  const [newArtImage, setNewArtImage] = useState('');
  const [newArtEasy, setNewArtEasy] = useState('');
  const [newArtDeep, setNewArtDeep] = useState('');
  const [newArtSchedule, setNewArtSchedule] = useState('');
  const [editingArticleId, setEditingArticleId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editImage, setEditImage] = useState('');

  // Category Form
  const [catSlug, setCatSlug] = useState('');
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  // Manual PYQ Creation
  const [pyqExam, setPyqExam] = useState<'UPSC' | 'CDS' | 'CAPF' | 'AFCAT' | 'BPSC'>('UPSC');
  const [pyqPaperType, setPyqPaperType] = useState<'Prelims' | 'Mains'>('Prelims');
  const [pyqGsPaper, setPyqGsPaper] = useState('Prelims GS');
  const [pyqYear, setPyqYear] = useState(2025);
  const [pyqSubject, setPyqSubject] = useState('Science & Technology');
  const [pyqTopic, setPyqTopic] = useState('');
  const [pyqText, setPyqText] = useState('');
  const [pyqOptA, setPyqOptA] = useState('');
  const [pyqOptB, setPyqOptB] = useState('');
  const [pyqOptC, setPyqOptC] = useState('');
  const [pyqOptD, setPyqOptD] = useState('');
  const [pyqCorrect, setPyqCorrect] = useState(0);
  const [pyqExp, setPyqExp] = useState('');

  // Weekly Vocabulary Form
  const [vocabWeek, setVocabWeek] = useState('Week 2 · Dec 2026');
  const [vocabWord, setVocabWord] = useState('');
  const [vocabPos, setVocabPos] = useState('Noun');
  const [vocabSimple, setVocabSimple] = useState('');
  const [vocabHindi, setVocabHindi] = useState('');
  const [vocabSynonyms, setVocabSynonyms] = useState('');
  const [vocabAntonyms, setVocabAntonyms] = useState('');
  const [vocabExample, setVocabExample] = useState('');

  // Manual Video Creation
  const [vidId, setVidId] = useState('');
  const [vidTitle, setVidTitle] = useState('');
  const [vidCat, setVidCat] = useState('science-tech');

  const loadAdminOverview = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await authFetch('/api/admin/overview');
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to load admin overview.');
      }
      const data = await res.json();
      setArticles(data.articles || []);
      setCategories(data.categories || []);
      setQuestions(data.questions || []);
      setPyqs(data.pyqs || []);
      setSources(data.sources || []);
      setVideos(data.videos || []);
      setVocabulary(data.vocabulary || []);
      setUsersList(data.users || []);
      setAnalytics(data.analytics || null);
      setLatestSyncRun(data.latestSyncRun || null);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Unable to load admin data.');
    } finally {
      setIsLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    if (firebaseUser && profile?.role === 'admin') {
      loadAdminOverview();
    }
  }, [firebaseUser, profile, loadAdminOverview]);

  if (!firebaseUser) {
    return (
      <div className="mx-auto max-w-[820px] px-4 py-12 text-center">
        <Shield className="mx-auto h-10 w-10 text-[#0F294A] dark:text-amber-400" />
        <h1 className="mt-3 text-2xl font-bold text-slate-950 dark:text-white">
          Protected Admin Dashboard
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Sign in with an authorized administrator Google account to review AI news &amp; question queues, manage categories, verified PYQs, weekly vocabulary, videos, and analytics.
        </p>
        <button
          type="button"
          onClick={signInWithGoogle}
          className="mt-5 min-h-[44px] rounded-lg bg-[#0F294A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163A66] cursor-pointer"
        >
          Sign in as Admin
        </button>
      </div>
    );
  }

  if (profile?.role !== 'admin') {
    return (
      <div className="mx-auto max-w-[820px] px-4 py-12 text-center">
        <Shield className="mx-auto h-10 w-10 text-red-600" />
        <h1 className="mt-3 text-xl font-bold text-slate-950 dark:text-white">
          Administrator Access Required
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Signed in as <strong>{firebaseUser.email}</strong> (Student role). Only verified administrators can approve content, run the automated pipeline, or manage users.
        </p>
      </div>
    );
  }

  const handleRunPipeline = async () => {
    setIsRunningPipeline(true);
    setStatusMsg(null);
    try {
      const res = await authFetch('/api/admin/pipeline/run', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Pipeline run failed.');
      setStatusMsg(
        `Automated collector processed ${data.queuedCount} exam-relevant articles into Pending Approval queue.`
      );
      await loadAdminOverview();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Pipeline error.');
    } finally {
      setIsRunningPipeline(false);
    }
  };

  const handleRunFullDailySync = async () => {
    setIsRunningFullSync(true);
    setStatusMsg(null);
    try {
      const res = await authFetch('/api/admin/auto-sync/run', {
        method: 'POST',
        body: JSON.stringify({ force: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Daily auto-sync failed.');
      setStatusMsg(data.summary?.summaryNote || 'Daily platform update completed.');
      await loadAdminOverview();
      await onRefreshPublicData();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Auto-sync error.');
    } finally {
      setIsRunningFullSync(false);
    }
  };

  const handleApproveArticle = async (id: number, status: string) => {
    const res = await authFetch(`/api/admin/articles/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await loadAdminOverview();
      await onRefreshPublicData();
      setStatusMsg(`Article #${id} updated to "${status}".`);
    }
  };

  const handleSaveArticleEdit = async (id: number) => {
    const res = await authFetch(`/api/admin/articles/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        title: editTitle.trim(),
        imageUrl: editImage.trim(),
      }),
    });
    if (res.ok) {
      setEditingArticleId(null);
      await loadAdminOverview();
      await onRefreshPublicData();
      setStatusMsg('Article details updated.');
    }
  };

  const handleDeleteArticle = async (id: number) => {
    const res = await authFetch(`/api/admin/articles/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await loadAdminOverview();
      await onRefreshPublicData();
    }
  };

  const handleQuestionDecision = async (id: number, approve: boolean) => {
    if (approve) {
      await authFetch(`/api/admin/questions/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'published' }),
      });
    } else {
      await authFetch(`/api/admin/questions/${id}`, { method: 'DELETE' });
    }
    await loadAdminOverview();
    await onRefreshPublicData();
  };

  const handleCreateManualArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newArtTitle.trim()) return;
    const res = await authFetch('/api/admin/articles', {
      method: 'POST',
      body: JSON.stringify({
        title: newArtTitle,
        categorySlug: newArtCat,
        sourceName: newArtSource,
        imageUrl: newArtImage.trim(),
        easyExplanation: newArtEasy || newArtTitle,
        deepExplanation: newArtDeep || newArtEasy || newArtTitle,
        scheduledFor: newArtSchedule || null,
        status: newArtSchedule ? 'draft' : 'published',
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setNewArtTitle('');
      setNewArtImage('');
      setNewArtEasy('');
      setNewArtDeep('');
      setNewArtSchedule('');
      await loadAdminOverview();
      await onRefreshPublicData();
      setStatusMsg('Manual article saved.');
    } else {
      setStatusMsg(data.error || 'Failed to create article.');
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catSlug.trim() || !catName.trim()) return;
    const res = await authFetch('/api/admin/categories', {
      method: 'POST',
      body: JSON.stringify({ slug: catSlug, name: catName, description: catDesc }),
    });
    if (res.ok) {
      setCatSlug('');
      setCatName('');
      setCatDesc('');
      await loadAdminOverview();
      await onRefreshPublicData();
      setStatusMsg('Category saved.');
    }
  };

  const handleCreatePyq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pyqText.trim()) return;
    const res = await authFetch('/api/admin/pyqs', {
      method: 'POST',
      body: JSON.stringify({
        examName: pyqExam,
        paperType: pyqPaperType,
        gsPaper: pyqGsPaper,
        year: pyqYear,
        subject: pyqSubject,
        topic: pyqTopic || pyqSubject,
        questionText: pyqText,
        optionsJson:
          pyqPaperType === 'Mains' ? [] : [pyqOptA, pyqOptB, pyqOptC, pyqOptD],
        correctIndex: pyqCorrect,
        explanation: pyqExp,
        verifiedSource: `${pyqExam} ${pyqPaperType} ${pyqYear} Official Paper`,
      }),
    });
    if (res.ok) {
      setPyqText('');
      setPyqOptA('');
      setPyqOptB('');
      setPyqOptC('');
      setPyqOptD('');
      setPyqExp('');
      await loadAdminOverview();
      await onRefreshPublicData();
      setStatusMsg('Verified PYQ added to database.');
    }
  };

  const handleAddVocab = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vocabWord.trim() || !vocabSimple.trim()) return;
    const res = await authFetch('/api/admin/vocabulary', {
      method: 'POST',
      body: JSON.stringify({
        weekLabel: vocabWeek,
        word: vocabWord,
        partOfSpeech: vocabPos,
        simpleMeaning: vocabSimple,
        hindiMeaning: vocabHindi,
        synonymsJson: vocabSynonyms.split(',').map((s) => s.trim()).filter(Boolean),
        antonymsJson: vocabAntonyms.split(',').map((s) => s.trim()).filter(Boolean),
        exampleSentence: vocabExample,
        isPublished: true,
      }),
    });
    if (res.ok) {
      setVocabWord('');
      setVocabSimple('');
      setVocabHindi('');
      setVocabSynonyms('');
      setVocabAntonyms('');
      setVocabExample('');
      await loadAdminOverview();
      await onRefreshPublicData();
      setStatusMsg('Vocabulary word published.');
    }
  };

  const handleGenerateVocabBatch = async () => {
    setIsGeneratingVocab(true);
    setStatusMsg(null);
    try {
      const res = await authFetch('/api/admin/vocabulary/generate', {
        method: 'POST',
        body: JSON.stringify({ weekLabel: vocabWeek }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Vocabulary generation failed.');
      await loadAdminOverview();
      setStatusMsg(
        `Generated ${data.words?.length || 0} vocabulary cards into Pending Approval queue.`
      );
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Unable to generate vocabulary.');
    } finally {
      setIsGeneratingVocab(false);
    }
  };

  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vidId.trim() || !vidTitle.trim()) return;
    const res = await authFetch('/api/admin/videos', {
      method: 'POST',
      body: JSON.stringify({
        youtubeVideoId: vidId.trim(),
        title: vidTitle.trim(),
        categorySlug: vidCat,
      }),
    });
    if (res.ok) {
      setVidId('');
      setVidTitle('');
      await loadAdminOverview();
      await onRefreshPublicData();
      setStatusMsg('YouTube video added.');
    }
  };

  const pendingArticles = articles.filter((a) => a.status === 'pending_approval');
  const pendingQuestions = questions.filter((q) => q.status === 'pending_approval');
  const pendingVocab = vocabulary.filter((v) => !v.isPublished);
  const totalPendingCount = pendingArticles.length + pendingQuestions.length + pendingVocab.length;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
            Admin Editorial &amp; Platform Console
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Approve AI-collected news, questions, and vocabulary; manage categories, verified PYQs, YouTube lectures, and site analytics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isRunningFullSync}
            onClick={handleRunFullDailySync}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F294A] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#163A66] disabled:opacity-60 cursor-pointer"
          >
            {isRunningFullSync ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 text-amber-400" />
            )}
            <span>
              {isRunningFullSync ? 'Updating All Modules...' : 'Run Full Daily Update Now'}
            </span>
          </button>

          <button
            type="button"
            disabled={isRunningPipeline}
            onClick={handleRunPipeline}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
          >
            {isRunningPipeline ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            <span>
              {isRunningPipeline ? 'Queuing Review...' : 'Queue News for Review'}
            </span>
          </button>
        </div>
      </div>

      {latestSyncRun && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-bold text-[#0F294A] dark:text-amber-400">
              Automatic Daily Update ({latestSyncRun.syncDate})
            </span>
            <span className="text-slate-600 dark:text-slate-400">
              {' · '}
              {latestSyncRun.summaryNote}
            </span>
          </div>
          <div className="font-mono text-xs text-slate-500 tabular-nums">
            News: +{latestSyncRun.articlesPublished} · Qs: +{latestSyncRun.questionsGenerated} · Videos: {latestSyncRun.videosSynced} · Vocab: +{latestSyncRun.vocabularyGenerated}
          </div>
        </div>
      )}

      {statusMsg && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 dark:bg-blue-950/30 dark:border-blue-900 px-4 py-3 text-sm text-slate-900 dark:text-blue-200">
          {statusMsg}
        </div>
      )}

      {/* Admin Sub-Navigation */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['pipeline', `Approval Queue (${totalPendingCount})`],
            ['articles', `Articles (${articles.length})`],
            ['categories', `Categories (${categories.length})`],
            ['pyqs', `Verified PYQs (${pyqs.length})`],
            ['vocabulary', `Weekly Vocab (${vocabulary.length})`],
            ['videos', `Videos & Sources (${videos.length})`],
            ['users', `Users & Analytics`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setAdminTab(id)}
            className={`min-h-[40px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
              adminTab === id
                ? 'border-[#0F294A] bg-[#0F294A] text-white'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-sm text-slate-500">Loading admin console...</div>
      ) : adminTab === 'pipeline' ? (
        <div className="space-y-6">
          {/* Pending Articles */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold">Pending AI-Collected Articles ({pendingArticles.length})</h2>
            {pendingArticles.length === 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-sm text-slate-500">
                No pending articles right now. Click &quot;Run Daily News Pipeline&quot; to fetch verified PIB/RBI/ISRO items for review.
              </div>
            ) : (
              pendingArticles.map((art) => (
                <div
                  key={art.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-slate-500">
                      <span className="uppercase font-semibold text-amber-700">
                        {art.categorySlug}
                      </span>{' '}
                      · {art.sourceName} · {art.publishedDate}
                    </div>
                    <h3 className="mt-1 text-base font-bold">{art.title}</h3>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {art.easyExplanation}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleApproveArticle(art.id, 'published')}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                    >
                      <Check className="h-4 w-4" />
                      <span>Approve &amp; Publish</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteArticle(art.id)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>

          {/* Pending AI Questions */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold">Pending AI Questions ({pendingQuestions.length})</h2>
            {pendingQuestions.length === 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-sm text-slate-500">
                No AI-generated questions waiting for moderation.
              </div>
            ) : (
              pendingQuestions.map((q) => (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-[#0F294A] dark:text-amber-400">
                      {q.examTarget} · {q.subject} · {q.questionFormat}
                    </div>
                    <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
                      {q.questionText}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleQuestionDecision(q.id, true)}
                      className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuestionDecision(q.id, false)}
                      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>

          {/* Pending Vocabulary */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold">Pending Weekly Vocabulary ({pendingVocab.length})</h2>
            {pendingVocab.length === 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-sm text-slate-500">
                No unpublished vocabulary cards waiting for review.
              </div>
            ) : (
              pendingVocab.map((v) => (
                <div
                  key={v.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-xs text-slate-500">{v.weekLabel} · {v.partOfSpeech}</div>
                    <div className="text-sm font-bold">{v.word} — {v.simpleMeaning}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await authFetch(`/api/admin/vocabulary/${v.id}`, {
                          method: 'PATCH',
                          body: JSON.stringify({ isPublished: true }),
                        });
                        await loadAdminOverview();
                        await onRefreshPublicData();
                      }}
                      className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await authFetch(`/api/admin/vocabulary/${v.id}`, { method: 'DELETE' });
                        await loadAdminOverview();
                      }}
                      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>
        </div>
      ) : adminTab === 'articles' ? (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateManualArticle}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
          >
            <h2 className="text-base font-bold">Manual Article Creation, Image &amp; Scheduling</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <input
                type="text"
                value={newArtTitle}
                onChange={(e) => setNewArtTitle(e.target.value)}
                placeholder="Article Headline"
                className="min-h-[42px] sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <select
                value={newArtCat}
                onChange={(e) => setNewArtCat(e.target.value as SubjectSlug)}
                className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
              >
                <option value="geography">Geography</option>
                <option value="economy">Economy</option>
                <option value="science-tech">Science &amp; Technology</option>
                <option value="polity">Polity</option>
                <option value="history">History</option>
                <option value="environment">Environment</option>
                <option value="defence">Defence</option>
              </select>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <input
                type="text"
                value={newArtSource}
                onChange={(e) => setNewArtSource(e.target.value)}
                placeholder="Verified Source Name"
                className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={newArtImage}
                onChange={(e) => setNewArtImage(e.target.value)}
                placeholder="Optional Image URL (https://... or /assets/...)"
                className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                type="date"
                value={newArtSchedule}
                onChange={(e) => setNewArtSchedule(e.target.value)}
                className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <textarea
              rows={2}
              value={newArtEasy}
              onChange={(e) => setNewArtEasy(e.target.value)}
              placeholder="Easy Mode Explanation..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 text-sm"
            />
            <textarea
              rows={3}
              value={newArtDeep}
              onChange={(e) => setNewArtDeep(e.target.value)}
              placeholder="Deep Concept Explanation & Static Links..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 text-sm"
            />
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0F294A] px-4 py-2 text-xs sm:text-sm font-semibold text-white cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Save &amp; Publish Article</span>
            </button>
          </form>

          <div className="space-y-3">
            {articles.map((art) => (
              <div
                key={art.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-500">
                      <span className="uppercase font-semibold">{art.status}</span> ·{' '}
                      {art.categorySlug} · {art.publishedDate}
                    </div>
                    <div className="text-sm font-bold">{art.title}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (editingArticleId === art.id) {
                          setEditingArticleId(null);
                        } else {
                          setEditingArticleId(art.id);
                          setEditTitle(art.title);
                          setEditImage(art.imageUrl || '');
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                    {art.status !== 'published' && (
                      <button
                        type="button"
                        onClick={() => handleApproveArticle(art.id, 'published')}
                        className="rounded border border-emerald-600 px-3 py-1 text-xs font-semibold text-emerald-700 cursor-pointer"
                      >
                        Publish
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleApproveArticle(art.id, 'archived')}
                      className="rounded border border-slate-300 px-3 py-1 text-xs font-semibold cursor-pointer"
                    >
                      Archive
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteArticle(art.id)}
                      className="rounded border border-red-200 px-3 py-1 text-xs font-semibold text-red-700 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {editingArticleId === art.id && (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto] border-t border-slate-100 dark:border-slate-800 pt-3">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      placeholder="Headline"
                      className="min-h-[38px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-xs"
                    />
                    <input
                      type="text"
                      value={editImage}
                      onChange={(e) => setEditImage(e.target.value)}
                      placeholder="Image URL"
                      className="min-h-[38px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveArticleEdit(art.id)}
                      className="min-h-[38px] rounded-lg bg-[#0F294A] px-4 text-xs font-semibold text-white cursor-pointer"
                    >
                      Save Changes
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : adminTab === 'categories' ? (
        <div className="space-y-5">
          <form
            onSubmit={handleSaveCategory}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 grid grid-cols-1 gap-3 sm:grid-cols-4"
          >
            <input
              type="text"
              value={catSlug}
              onChange={(e) => setCatSlug(e.target.value)}
              placeholder="Slug (e.g., science-tech)"
              className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
            />
            <input
              type="text"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="Display Name"
              className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
            />
            <input
              type="text"
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              placeholder="Short syllabus description"
              className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
            />
            <button
              type="submit"
              className="min-h-[42px] rounded-lg bg-[#0F294A] px-4 text-sm font-semibold text-white cursor-pointer"
            >
              Add / Update Category
            </button>
          </form>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {categories.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
              >
                <div className="font-mono text-xs text-amber-700 dark:text-amber-400">
                  #{c.slug}
                </div>
                <div className="mt-0.5 text-sm font-bold">{c.name}</div>
                <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">{c.description}</div>
              </div>
            ))}
          </div>
        </div>
      ) : adminTab === 'pyqs' ? (
        <form
          onSubmit={handleCreatePyq}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
        >
          <h2 className="text-base font-bold">Add Verified Prelims / Mains PYQ</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-6">
            <select
              value={pyqExam}
              onChange={(e) => setPyqExam(e.target.value as typeof pyqExam)}
              className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="UPSC">UPSC</option>
              <option value="CDS">CDS</option>
              <option value="CAPF">CAPF</option>
              <option value="AFCAT">AFCAT</option>
              <option value="BPSC">BPSC</option>
            </select>
            <select
              value={pyqPaperType}
              onChange={(e) => setPyqPaperType(e.target.value as 'Prelims' | 'Mains')}
              className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="Prelims">Prelims</option>
              <option value="Mains">Mains</option>
            </select>
            <input
              type="text"
              value={pyqGsPaper}
              onChange={(e) => setPyqGsPaper(e.target.value)}
              placeholder="Paper (GS1 / GS2 / GS3)"
              className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              type="number"
              value={pyqYear}
              onChange={(e) => setPyqYear(Number(e.target.value))}
              className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={pyqSubject}
              onChange={(e) => setPyqSubject(e.target.value)}
              placeholder="Subject"
              className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={pyqTopic}
              onChange={(e) => setPyqTopic(e.target.value)}
              placeholder="Topic"
              className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <textarea
            rows={2}
            value={pyqText}
            onChange={(e) => setPyqText(e.target.value)}
            placeholder="Verified PYQ Question Stem..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 text-sm"
          />
          {pyqPaperType === 'Prelims' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={pyqOptA}
                onChange={(e) => setPyqOptA(e.target.value)}
                placeholder="Option A"
                className="min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
              />
              <input
                type="text"
                value={pyqOptB}
                onChange={(e) => setPyqOptB(e.target.value)}
                placeholder="Option B"
                className="min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
              />
              <input
                type="text"
                value={pyqOptC}
                onChange={(e) => setPyqOptC(e.target.value)}
                placeholder="Option C"
                className="min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
              />
              <input
                type="text"
                value={pyqOptD}
                onChange={(e) => setPyqOptD(e.target.value)}
                placeholder="Option D"
                className="min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
              />
            </div>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[180px_1fr]">
            {pyqPaperType === 'Prelims' && (
              <select
                value={pyqCorrect}
                onChange={(e) => setPyqCorrect(Number(e.target.value))}
                className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
              >
                <option value={0}>Correct: Option A</option>
                <option value={1}>Correct: Option B</option>
                <option value={2}>Correct: Option C</option>
                <option value={3}>Correct: Option D</option>
              </select>
            )}
            <input
              type="text"
              value={pyqExp}
              onChange={(e) => setPyqExp(e.target.value)}
              placeholder="Detailed Verified Explanation / Mains Approach"
              className="min-h-[42px] sm:col-span-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
            />
          </div>
          <button
            type="submit"
            className="min-h-[42px] rounded-lg bg-[#0F294A] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
          >
            Add Verified PYQ
          </button>
        </form>
      ) : adminTab === 'vocabulary' ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div>
              <h2 className="text-base font-bold">Weekly English Vocabulary Manager</h2>
              <p className="text-xs text-slate-500">
                Add words manually or generate AI weekly batches into the approval queue.
              </p>
            </div>
            <button
              type="button"
              disabled={isGeneratingVocab}
              onClick={handleGenerateVocabBatch}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0F294A] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
            >
              {isGeneratingVocab ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4 text-amber-400" />
              )}
              <span>AI Generate 3 Weekly Words</span>
            </button>
          </div>

          <form
            onSubmit={handleAddVocab}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <input
                type="text"
                value={vocabWeek}
                onChange={(e) => setVocabWeek(e.target.value)}
                placeholder="Week Label"
                className="min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
              />
              <input
                type="text"
                value={vocabWord}
                onChange={(e) => setVocabWord(e.target.value)}
                placeholder="Word (e.g., Sovereign)"
                className="min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
              />
              <input
                type="text"
                value={vocabPos}
                onChange={(e) => setVocabPos(e.target.value)}
                placeholder="Part of speech"
                className="min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
              />
              <input
                type="text"
                value={vocabHindi}
                onChange={(e) => setVocabHindi(e.target.value)}
                placeholder="Hindi Meaning"
                className="min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
              />
            </div>
            <input
              type="text"
              value={vocabSimple}
              onChange={(e) => setVocabSimple(e.target.value)}
              placeholder="Simple English Meaning"
              className="min-h-[40px] w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={vocabSynonyms}
                onChange={(e) => setVocabSynonyms(e.target.value)}
                placeholder="Synonyms (comma separated)"
                className="min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
              />
              <input
                type="text"
                value={vocabAntonyms}
                onChange={(e) => setVocabAntonyms(e.target.value)}
                placeholder="Antonyms (comma separated)"
                className="min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
              />
            </div>
            <input
              type="text"
              value={vocabExample}
              onChange={(e) => setVocabExample(e.target.value)}
              placeholder="Example sentence"
              className="min-h-[40px] w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
            />
            <button
              type="submit"
              className="min-h-[40px] rounded-lg bg-[#0F294A] px-4 text-xs sm:text-sm font-semibold text-white cursor-pointer"
            >
              Publish Vocabulary Word
            </button>
          </form>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {vocabulary.map((v) => (
              <div
                key={v.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs text-slate-500">
                    {v.weekLabel} · {v.isPublished ? 'Published' : 'Pending Approval'}
                  </div>
                  <div className="text-sm font-bold">
                    {v.word} ({v.hindiMeaning})
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await authFetch(`/api/admin/vocabulary/${v.id}`, { method: 'DELETE' });
                    await loadAdminOverview();
                    await onRefreshPublicData();
                  }}
                  className="text-xs font-semibold text-red-600 cursor-pointer"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : adminTab === 'videos' ? (
        <div className="space-y-6">
          <form
            onSubmit={handleAddVideo}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-wrap gap-3"
          >
            <input
              type="text"
              value={vidId}
              onChange={(e) => setVidId(e.target.value)}
              placeholder="YouTube Video ID (e.g. xwJ9mMpLbAE)"
              className="min-h-[42px] flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
            />
            <input
              type="text"
              value={vidTitle}
              onChange={(e) => setVidTitle(e.target.value)}
              placeholder="Video Title"
              className="min-h-[42px] flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
            />
            <select
              value={vidCat}
              onChange={(e) => setVidCat(e.target.value)}
              className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
            >
              <option value="economy">Economy</option>
              <option value="science-tech">Science &amp; Technology</option>
              <option value="polity">Polity</option>
              <option value="geography">Geography</option>
              <option value="history">History</option>
              <option value="environment">Environment</option>
              <option value="defence">Defence</option>
            </select>
            <button
              type="submit"
              className="min-h-[42px] rounded-lg bg-[#0F294A] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
            >
              Add Video
            </button>
          </form>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {videos.map((v) => (
              <div
                key={v.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
              >
                <div className="text-xs text-slate-500">
                  {v.youtubeVideoId} · {v.categorySlug}
                </div>
                <div className="text-sm font-bold">{v.title}</div>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold">Verified Primary News Sources ({sources.length})</h3>
            {sources.map((s) => (
              <div
                key={s.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
              >
                <div className="text-xs font-semibold text-amber-700">{s.sourceType}</div>
                <div className="text-sm font-bold">{s.name}</div>
                <div className="text-xs text-slate-500">
                  {s.url} — {s.reliabilityNote}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {analytics && (
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
              <div className="flex items-center gap-2 text-base font-bold">
                <BarChart3 className="h-5 w-5 text-[#0F294A] dark:text-amber-400" />
                <span>Website Analytics &amp; Content Coverage</span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                  <div className="text-xs text-slate-500">Published / Total Articles</div>
                  <div className="mt-1 font-mono text-lg font-bold tabular-nums">
                    {analytics.publishedArticles} / {analytics.totalArticles}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                  <div className="text-xs text-slate-500">Questions / PYQs</div>
                  <div className="mt-1 font-mono text-lg font-bold tabular-nums">
                    {analytics.totalQuestions} / {analytics.totalPyqs}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                  <div className="text-xs text-slate-500">Weekly Vocab Cards</div>
                  <div className="mt-1 font-mono text-lg font-bold tabular-nums">
                    {analytics.totalVocab}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                  <div className="text-xs text-slate-500">Mock Test Attempts</div>
                  <div className="mt-1 font-mono text-lg font-bold tabular-nums">
                    {analytics.totalMockAttempts}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Articles Distribution by Category
                </div>
                {Object.entries(analytics.articleCountByCategory).map(([slug, cnt]) => {
                  const maxVal = Math.max(
                    1,
                    ...Object.values(analytics.articleCountByCategory)
                  );
                  const widthPct = Math.round((cnt / maxVal) * 100);
                  return (
                    <div key={slug}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="capitalize font-medium">{slug}</span>
                        <span className="font-mono font-semibold tabular-nums">{cnt}</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#0F294A] dark:bg-amber-500"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <div className="space-y-3">
            <h2 className="text-base font-bold">Registered Aspirants &amp; Admins ({usersList.length})</h2>
            {usersList.map((u) => (
              <div
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
              >
                <div>
                  <div className="text-sm font-bold">{u.email}</div>
                  <div className="text-xs text-slate-500">
                    Target: {u.targetExam} · Mode: {u.preferredMode}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const nextRole = u.role === 'admin' ? 'student' : 'admin';
                    await authFetch(`/api/admin/users/${u.id}`, {
                      method: 'PATCH',
                      body: JSON.stringify({ role: nextRole }),
                    });
                    await loadAdminOverview();
                  }}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  Role: {u.role} (Toggle)
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
