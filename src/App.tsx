import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookA,
  BookMarked,
  BookOpen,
  Bot,
  Calendar,
  Compass,
  Cpu,
  FileCheck2,
  Flame,
  GraduationCap,
  Home,
  Landmark,
  Layers,
  LayoutGrid,
  Leaf,
  LogIn,
  Menu,
  Moon,
  Newspaper,
  Scale,
  Search,
  Shield,
  ShieldAlert,
  Sparkles,
  Sun,
  Target,
  TrendingUp,
  User,
  X,
  Youtube,
} from 'lucide-react';
import { AdminDashboardView } from './components/AdminDashboardView.tsx';
import { ArticleLearningView } from './components/ArticleLearningView.tsx';
import { MockTestArenaView } from './components/MockTestArenaView.tsx';
import { QuestionBankView } from './components/QuestionBankView.tsx';
import {
  BookmarksView,
  RevisionNotesView,
  StudentProfileView,
} from './components/StudentHubViews.tsx';
import { WeeklyVocabularyView } from './components/WeeklyVocabularyView.tsx';
import {
  AiStudyAssistantView,
  YoutubeClassesView,
} from './components/YoutubeAndAiViews.tsx';
import { useAuth } from './context/AuthContext.tsx';
import type {
  AiMessage,
  ArticleRecord,
  BookmarkRecord,
  CategoryRecord,
  CognitiveLevel,
  ExamTarget,
  LearningMode,
  MockTestRecord,
  NewsSourceRecord,
  PageRoute,
  PyqRecord,
  QuestionFormat,
  QuestionRecord,
  ResultRecord,
  RevisionNoteRecord,
  StudentProgressRecord,
  SubjectSlug,
  VideoRecord,
  VocabularyWordRecord,
} from './types/platform.ts';

const SUBJECT_META: Record<
  SubjectSlug,
  { label: string; blurb: string; icon: React.ComponentType<{ className?: string }> }
> = {
  geography: {
    label: 'Geography',
    blurb: 'Locations, rivers, borders, physical features & map-based current affairs',
    icon: Compass,
  },
  economy: {
    label: 'Economy',
    blurb: 'RBI policy, budget, inflation, banking, GDP & government economic schemes',
    icon: TrendingUp,
  },
  'science-tech': {
    label: 'Science & Tech',
    blurb: 'Space missions, AI, biotechnology, quantum computing & emerging tech',
    icon: Cpu,
  },
  polity: {
    label: 'Polity',
    blurb: 'Constitution, Parliament, Supreme Court judgments, bills & governance',
    icon: Scale,
  },
  history: {
    label: 'History',
    blurb: 'Heritage sites, historical events, personalities & ancient-to-modern links',
    icon: Landmark,
  },
  environment: {
    label: 'Environment',
    blurb: 'Climate treaties, Ramsar wetlands, national parks, biodiversity & conservation',
    icon: Leaf,
  },
  defence: {
    label: 'Defence',
    blurb: 'DRDO missiles, military exercises, space missions & national security',
    icon: Shield,
  },
};

const SUBJECT_SLUGS: SubjectSlug[] = [
  'geography',
  'economy',
  'science-tech',
  'polity',
  'history',
  'environment',
  'defence',
];

const ROUTE_SEO: Record<PageRoute, { title: string; description: string }> = {
  home: {
    title: 'IAS Classroom | Smart Current Affairs & UPSC Exam Preparation',
    description:
      'Daily verified current affairs, easy & deep concept notes, PYQs, mock tests, and Prof. S. P. Goyal classes for UPSC, CDS, CAPF, AFCAT, and BPSC.',
  },
  'daily-affairs': {
    title: 'Daily Current Affairs | IAS Classroom',
    description:
      'Date-wise verified current affairs from PIB, RBI, ISRO, and Government of India sources across 7 core GS subjects.',
  },
  geography: {
    title: 'Geography Current Affairs | IAS Classroom',
    description:
      'Map-based current affairs, physical geography, strategic ports, rivers, and borders for UPSC & Defence exams.',
  },
  economy: {
    title: 'Economy Current Affairs | IAS Classroom',
    description:
      'RBI monetary policy, GDP, inflation, budget, taxation, and economic schemes simplified for Prelims & Mains.',
  },
  'science-tech': {
    title: 'Science & Technology Current Affairs | IAS Classroom',
    description:
      'ISRO space missions, artificial intelligence, biotechnology, semiconductors, and quantum technology for UPSC Prelims & Mains.',
  },
  polity: {
    title: 'Polity & Governance Current Affairs | IAS Classroom',
    description:
      'Constitutional developments, Supreme Court verdicts, bills, acts, and governance analysis.',
  },
  history: {
    title: 'History & Culture Current Affairs | IAS Classroom',
    description:
      'UNESCO heritage sites, archaeological findings, personalities, and static history linkages.',
  },
  environment: {
    title: 'Environment & Ecology Current Affairs | IAS Classroom',
    description:
      'Ramsar wetlands, climate conventions, wildlife conservation, and biodiversity updates.',
  },
  defence: {
    title: 'Defence & Space Current Affairs | IAS Classroom',
    description:
      'DRDO indigenous systems, military exercises, ISRO space missions, and defence procurement.',
  },
  'article-detail': {
    title: 'Current Affairs Lesson | IAS Classroom',
    description:
      'Structured Easy Mode and Deep Concept learning module with facts, diagrams, mnemonics, and practice questions.',
  },
  'easy-learning': {
    title: 'Easy Learning Hub — Diagrams, Facts & Tricks | IAS Classroom',
    description:
      'Beginner-friendly conceptual explanations, visual flowcharts, and memory tricks across daily current affairs.',
  },
  'deep-learning': {
    title: 'Deep Concept Learning — Mains & Static Linkages | IAS Classroom',
    description:
      'Analytical GS depth, institutional context, and static syllabus integration for UPSC Civil Services.',
  },
  'upsc-practice': {
    title: 'UPSC CSE Practice Questions | IAS Classroom',
    description:
      'Statement-based, match-the-following, assertion-reason, and UPSC Prelims/Mains practice.',
  },
  'cds-practice': {
    title: 'CDS Exam Practice Questions | IAS Classroom',
    description: 'Combined Defence Services GS and current affairs practice drills.',
  },
  'capf-practice': {
    title: 'CAPF AC Practice Questions | IAS Classroom',
    description: 'CAPF Assistant Commandant GS objective and descriptive practice.',
  },
  'afcat-practice': {
    title: 'AFCAT Exam Practice Questions | IAS Classroom',
    description: 'Air Force Common Admission Test GK, defence, and static practice.',
  },
  'bpsc-practice': {
    title: 'BPSC Exam Practice Questions | IAS Classroom',
    description: 'Bihar Public Service Commission GS and current affairs practice.',
  },
  pyqs: {
    title: 'Verified Previous Year Questions (PYQs) | IAS Classroom',
    description:
      'Strictly verified official UPSC, CDS, CAPF, AFCAT, and BPSC previous year questions with detailed explanations.',
  },
  'expected-questions': {
    title: 'Expected Questions & Future Exam Analysis | IAS Classroom',
    description:
      'High-yield analytical practice predictions with relevance ratings and exam rationale.',
  },
  'mock-tests': {
    title: 'Timed Mock Tests & Daily Quizzes | IAS Classroom',
    description:
      'Daily 10Q and 25Q current affairs quizzes, subject tests, and weak-topic analytics.',
  },
  vocabulary: {
    title: 'Weekly English Vocabulary & Quiz | IAS Classroom',
    description:
      'High-yield editorial vocabulary with simple English & Hindi meanings, synonyms, antonyms, and interactive weekly quizzes.',
  },
  'youtube-classes': {
    title: 'Learn with Prof. S. P. Goyal — YouTube Classes | IAS Classroom',
    description:
      'Official video lectures and India Yearbook revision sessions from @IASClassroomwithProfSPGoyal.',
  },
  'ai-assistant': {
    title: 'Smart AI Study Assistant | IAS Classroom',
    description:
      'Ask doubts grounded in verified IAS Classroom articles with source citations and quick revision prompts.',
  },
  bookmarks: {
    title: 'Saved Bookmarks | IAS Classroom',
    description: 'Your saved articles, verified PYQs, and high-yield practice questions.',
  },
  'revision-notes': {
    title: 'Personal Revision Notes | IAS Classroom',
    description: 'Create and organize crisp Prelims and Mains revision notes.',
  },
  profile: {
    title: 'Student Profile & Analytics | IAS Classroom',
    description: 'Track your accuracy, completed mock tests, target exam, and learning preferences.',
  },
  admin: {
    title: 'Admin Editorial Console | IAS Classroom',
    description: 'Protected editorial review queue, PYQ manager, and daily news pipeline.',
  },
};

function parseHashState(): { route: PageRoute; articleSlug: string | null } {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { route: 'home', articleSlug: null };
  if (raw.startsWith('article/')) {
    const slug = raw.slice('article/'.length).trim();
    return { route: 'article-detail', articleSlug: slug || null };
  }
  const validRoutes = Object.keys(ROUTE_SEO) as PageRoute[];
  if (validRoutes.includes(raw as PageRoute)) {
    return { route: raw as PageRoute, articleSlug: null };
  }
  return { route: 'home', articleSlug: null };
}

function updateMetaTag(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

export default function App() {
  const { firebaseUser, profile, signInWithGoogle, authFetch } = useAuth();

  // Theme state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('ias_theme') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('ias_theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage failure
    }
  }, [darkMode]);

  // Routing state
  const initialHash = parseHashState();
  const [route, setRoute] = useState<PageRoute>(initialHash.route);
  const [activeArticleSlug, setActiveArticleSlug] = useState<string | null>(
    initialHash.articleSlug
  );
  const [articleInitialMode, setArticleInitialMode] = useState<LearningMode>('easy');
  const [aiContextArticleId, setAiContextArticleId] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Platform public data
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [sources, setSources] = useState<NewsSourceRecord[]>([]);
  const [articles, setArticles] = useState<ArticleRecord[]>([]);
  const [questions, setQuestions] = useState<QuestionRecord[]>([]);
  const [pyqs, setPyqs] = useState<PyqRecord[]>([]);
  const [mockTests, setMockTests] = useState<MockTestRecord[]>([]);
  const [videos, setVideos] = useState<VideoRecord[]>([]);
  const [vocabulary, setVocabulary] = useState<VocabularyWordRecord[]>([]);
  const [serverDate, setServerDate] = useState<string>('');
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Authenticated student data
  const [bookmarks, setBookmarks] = useState<BookmarkRecord[]>([]);
  const [notes, setNotes] = useState<RevisionNoteRecord[]>([]);
  const [results, setResults] = useState<ResultRecord[]>([]);
  const [studentProgress, setStudentProgress] = useState<StudentProgressRecord | null>(null);

  // Feed filters (Daily Affairs & Subject Views)
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [sourceFilter, setSourceFilter] = useState<string>('All');
  const [dailyCategoryFilter, setDailyCategoryFilter] = useState<string>('all');

  const showNotice = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 4500);
  }, []);

  const loadBootstrap = useCallback(async (silent = false) => {
    if (!silent) {
      setIsLoadingData(true);
      setLoadError(null);
    }
    try {
      const res = await fetch('/api/bootstrap');
      if (!res.ok) {
        throw new Error('Unable to load IAS Classroom database.');
      }
      const data = await res.json();
      setCategories(data.categories || []);
      setSources(data.sources || []);
      setArticles(data.articles || []);
      setQuestions(data.questions || []);
      setPyqs(data.pyqs || []);
      setMockTests(data.mockTests || []);
      setVideos(data.videos || []);
      setVocabulary(data.vocabulary || []);
      if (data.currentDate) {
        setServerDate(String(data.currentDate));
      }
    } catch (err) {
      if (!silent) {
        setLoadError(err instanceof Error ? err.message : 'Failed to load data.');
      }
    } finally {
      if (!silent) {
        setIsLoadingData(false);
      }
    }
  }, []);

  const loadStudentData = useCallback(async () => {
    if (!firebaseUser) {
      setBookmarks([]);
      setNotes([]);
      setResults([]);
      setStudentProgress(null);
      return;
    }
    try {
      const [bmRes, notesRes, resRes, progRes] = await Promise.all([
        authFetch('/api/bookmarks'),
        authFetch('/api/notes'),
        authFetch('/api/results'),
        authFetch('/api/progress'),
      ]);
      if (bmRes.ok) {
        const d = await bmRes.json();
        setBookmarks(d.bookmarks || []);
      }
      if (notesRes.ok) {
        const d = await notesRes.json();
        setNotes(d.notes || []);
      }
      if (resRes.ok) {
        const d = await resRes.json();
        setResults(d.results || []);
      }
      if (progRes.ok) {
        const d = await progRes.json();
        setStudentProgress(d.progress || null);
      }
    } catch {
      // Ignore silent load errors
    }
  }, [firebaseUser, authFetch]);

  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  // Automatically refresh platform content when returning to tab or when date rolls over
  useEffect(() => {
    let lastRefreshAt = Date.now();
    const checkFreshness = () => {
      const elapsedMs = Date.now() - lastRefreshAt;
      if (elapsedMs > 15 * 60 * 1000) {
        lastRefreshAt = Date.now();
        loadBootstrap(true);
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkFreshness();
      }
    };
    const timer = window.setInterval(checkFreshness, 30 * 60 * 1000);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [loadBootstrap]);

  useEffect(() => {
    loadStudentData();
  }, [loadStudentData]);

  // Listen to browser back/forward hash changes
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashState();
      setRoute(parsed.route);
      setActiveArticleSlug(parsed.articleSlug);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = useCallback(
    (nextRoute: PageRoute, opts?: { articleSlug?: string; learningMode?: LearningMode }) => {
      setRoute(nextRoute);
      setMobileMenuOpen(false);
      if (opts?.learningMode) {
        setArticleInitialMode(opts.learningMode);
      } else if (profile?.preferredMode) {
        setArticleInitialMode(profile.preferredMode);
      }

      if (nextRoute === 'article-detail' && opts?.articleSlug) {
        setActiveArticleSlug(opts.articleSlug);
        window.location.hash = `#article/${opts.articleSlug}`;
      } else {
        setActiveArticleSlug(null);
        window.location.hash = `#${nextRoute}`;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [profile?.preferredMode]
  );

  const openArticle = useCallback(
    (slugOrId: string, mode?: LearningMode) => {
      const match =
        articles.find((a) => a.slug === slugOrId) ||
        articles.find((a) => String(a.id) === slugOrId);
      const slug = match ? match.slug : slugOrId;
      navigateTo('article-detail', {
        articleSlug: slug,
        learningMode: mode || profile?.preferredMode || 'easy',
      });
    },
    [articles, navigateTo, profile?.preferredMode]
  );

  const activeArticle = useMemo(() => {
    if (!activeArticleSlug) return articles[0] || null;
    return articles.find((a) => a.slug === activeArticleSlug) || articles[0] || null;
  }, [articles, activeArticleSlug]);

  // Dynamic SEO tags synced to active page / article
  useEffect(() => {
    const seo = ROUTE_SEO[route] || ROUTE_SEO.home;
    const title =
      route === 'article-detail' && activeArticle
        ? `${activeArticle.title} | IAS Classroom`
        : seo.title;
    const desc =
      route === 'article-detail' && activeArticle
        ? `${activeArticle.summaryJson.what} Source: ${activeArticle.sourceName} (${activeArticle.publishedDate}).`
        : seo.description;

    document.title = title;
    updateMetaTag('meta[name="description"]', 'name', 'description', desc);
    updateMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
    updateMetaTag('meta[property="og:description"]', 'property', 'og:description', desc);

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = window.location.href;
  }, [route, activeArticle]);

  const bookmarkedLookup = useMemo(() => {
    const set = new Set<string>();
    for (const b of bookmarks) {
      set.add(`${b.itemType}:${b.itemId}`);
    }
    return set;
  }, [bookmarks]);

  const handleToggleBookmark = async (
    itemType: 'article' | 'pyq' | 'question',
    itemId: string,
    title: string,
    category: string
  ) => {
    if (!firebaseUser) {
      showNotice('Sign in with Google to save bookmarks to your account.');
      await signInWithGoogle();
      return;
    }
    const existing = bookmarks.find(
      (b) => b.itemType === itemType && b.itemId === itemId
    );
    if (existing) {
      const res = await authFetch(`/api/bookmarks/${existing.id}`, { method: 'DELETE' });
      if (res.ok) {
        setBookmarks((prev) => prev.filter((b) => b.id !== existing.id));
        showNotice('Bookmark removed.');
      }
    } else {
      const res = await authFetch('/api/bookmarks', {
        method: 'POST',
        body: JSON.stringify({ itemType, itemId, title, category }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.bookmark) {
          setBookmarks((prev) => [data.bookmark, ...prev]);
          showNotice('Saved to your Bookmarks.');
        }
      }
    }
  };

  const handleSaveQuickNote = async (article: ArticleRecord) => {
    if (!firebaseUser) {
      showNotice('Sign in with Google to save revision notes.');
      await signInWithGoogle();
      return;
    }
    const content = `${article.summaryJson.what}\n\nQuick Revision:\n- ${article.quickRevisionJson.join(
      '\n- '
    )}\n\nSource: ${article.sourceName} (${article.publishedDate})`;
    const res = await authFetch('/api/notes', {
      method: 'POST',
      body: JSON.stringify({
        articleId: article.id,
        title: article.title,
        content,
        categorySlug: article.categorySlug,
        tags: [article.categorySlug, article.sourceName],
      }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.note) setNotes((prev) => [data.note, ...prev]);
      showNotice('Saved crisp revision note to Revision Notes.');
    }
  };

  const handleGenerateQuestions = async (payload: {
    articleId?: number;
    examTarget: ExamTarget;
    questionFormat: QuestionFormat;
    cognitiveLevel?: CognitiveLevel;
    subject: string;
    topicTitle: string;
    isExpected: boolean;
    count: number;
  }) => {
    const res = await fetch('/api/questions/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to generate questions.');
    }
    if (Array.isArray(data.questions) && data.questions.length > 0) {
      setQuestions((prev) => [...data.questions, ...prev]);
      showNotice(`Added ${data.questions.length} new ${payload.examTarget} practice questions.`);
    }
  };

  const handleMarkArticleRead = async (slug: string) => {
    if (!firebaseUser) {
      showNotice('Sign in with Google to track read articles.');
      await signInWithGoogle();
      return;
    }
    const res = await authFetch('/api/progress/read-article', {
      method: 'POST',
      body: JSON.stringify({ slug }),
    });
    if (res.ok) {
      const data = await res.json();
      setStudentProgress(data.progress || null);
      showNotice('Reading progress updated.');
    }
  };

  const handleToggleVocabLearned = async (vocabId: number) => {
    if (!firebaseUser) {
      showNotice('Sign in with Google to track weekly vocabulary mastery.');
      await signInWithGoogle();
      return;
    }
    const res = await authFetch('/api/progress/vocab-learned', {
      method: 'POST',
      body: JSON.stringify({ vocabId }),
    });
    if (res.ok) {
      const data = await res.json();
      setStudentProgress(data.progress || null);
    }
  };

  const handleMarkPyqPracticed = async (pyqId: number) => {
    if (!firebaseUser) return;
    const res = await authFetch('/api/progress/pyq-practiced', {
      method: 'POST',
      body: JSON.stringify({ pyqId }),
    });
    if (res.ok) {
      const data = await res.json();
      setStudentProgress(data.progress || null);
    }
  };

  const handleAddReminder = async (text: string, dueDate: string) => {
    const res = await authFetch('/api/progress/reminders', {
      method: 'POST',
      body: JSON.stringify({ text, dueDate }),
    });
    if (res.ok) {
      const data = await res.json();
      setStudentProgress(data.progress || null);
    }
  };

  const handleToggleReminder = async (id: string) => {
    const res = await authFetch(`/api/progress/reminders/${id}`, { method: 'PATCH' });
    if (res.ok) {
      const data = await res.json();
      setStudentProgress(data.progress || null);
    }
  };

  const handleDeleteReminder = async (id: string) => {
    const res = await authFetch(`/api/progress/reminders/${id}`, { method: 'DELETE' });
    if (res.ok) {
      const data = await res.json();
      setStudentProgress(data.progress || null);
    }
  };

  const handleSyncVideos = async () => {
    const res = await fetch('/api/videos/sync', { method: 'POST' });
    const data = await res.json();
    if (res.ok && Array.isArray(data.videos)) {
      setVideos(data.videos);
      showNotice('Synced latest videos from @IASClassroomwithProfSPGoyal.');
    }
  };

  const handleAskAssistant = async (payload: {
    question: string;
    articleId?: number | null;
    conversationId?: number | null;
    history: AiMessage[];
    taskType?: string;
  }) => {
    const res = await authFetch('/api/ai/assistant', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'AI Study Assistant could not answer right now.');
    }
    return {
      answer: data.answer as string,
      conversationId: (data.conversationId ?? null) as number | null,
    };
  };

  const handleSaveMockResult = async (payload: {
    mockTestId?: number;
    testTitle: string;
    examTarget: string;
    score: number;
    totalQuestions: number;
    accuracyPct: number;
    timeTakenSeconds: number;
    topicBreakdownJson: Record<string, { correct: number; total: number }>;
    answersJson: Record<string, number>;
  }) => {
    const res = await authFetch('/api/results', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.result) {
        setResults((prev) => [data.result, ...prev]);
        showNotice('Mock test score saved to your performance analytics.');
      }
    }
  };

  // Filtered articles for Daily Affairs & Subject Category pages
  const isSubjectPage = SUBJECT_SLUGS.includes(route as SubjectSlug);
  const availableDates = useMemo(
    () => Array.from(new Set(articles.map((a) => a.publishedDate))).sort().reverse(),
    [articles]
  );
  const availableSources = useMemo(
    () => Array.from(new Set(articles.map((a) => a.sourceName))),
    [articles]
  );

  const filteredArticles = useMemo(() => {
    return articles.filter((art) => {
      if (isSubjectPage && art.categorySlug !== route) return false;
      if (route === 'daily-affairs' && dailyCategoryFilter !== 'all' && art.categorySlug !== dailyCategoryFilter) {
        return false;
      }
      if (dateFilter && art.publishedDate !== dateFilter) return false;
      if (sourceFilter !== 'All' && art.sourceName !== sourceFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${art.title} ${art.summaryJson.what} ${art.examConnection} ${art.sourceName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [articles, isSubjectPage, route, dailyCategoryFilter, dateFilter, sourceFilter, searchQuery]);

  // Navigation items grouped for Sidebar (covers all 25 pages)
  const navGroups: Array<{
    heading: string;
    items: Array<{
      route: PageRoute;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
    }>;
  }> = [
    {
      heading: 'Current Affairs',
      items: [
        { route: 'home', label: 'Home Dashboard', icon: Home },
        { route: 'daily-affairs', label: 'Daily Current Affairs', icon: Newspaper },
        { route: 'geography', label: 'Geography', icon: Compass },
        { route: 'economy', label: 'Economy', icon: TrendingUp },
        { route: 'science-tech', label: 'Science & Tech', icon: Cpu },
        { route: 'polity', label: 'Polity', icon: Scale },
        { route: 'history', label: 'History', icon: Landmark },
        { route: 'environment', label: 'Environment', icon: Leaf },
        { route: 'defence', label: 'Defence', icon: Shield },
      ],
    },
    {
      heading: 'Learning Modes',
      items: [
        { route: 'easy-learning', label: 'Easy Learning Hub', icon: Layers },
        { route: 'deep-learning', label: 'Deep Concept Hub', icon: GraduationCap },
        { route: 'vocabulary', label: 'Weekly Vocabulary', icon: BookA },
      ],
    },
    {
      heading: 'Exams & Tests',
      items: [
        { route: 'upsc-practice', label: 'UPSC Practice', icon: Target },
        { route: 'cds-practice', label: 'CDS Practice', icon: Target },
        { route: 'capf-practice', label: 'CAPF Practice', icon: Target },
        { route: 'afcat-practice', label: 'AFCAT Practice', icon: Target },
        { route: 'bpsc-practice', label: 'BPSC Practice', icon: Target },
        { route: 'pyqs', label: 'Previous Year Questions', icon: FileCheck2 },
        { route: 'expected-questions', label: 'Expected Questions', icon: Flame },
        { route: 'mock-tests', label: 'Mock Tests', icon: LayoutGrid },
      ],
    },
    {
      heading: 'Classes & AI',
      items: [
        { route: 'youtube-classes', label: 'Prof. S. P. Goyal Classes', icon: Youtube },
        { route: 'ai-assistant', label: 'AI Study Assistant', icon: Bot },
      ],
    },
    {
      heading: 'Personal & Admin',
      items: [
        { route: 'bookmarks', label: 'Bookmarks', icon: BookMarked },
        { route: 'revision-notes', label: 'Revision Notes', icon: BookOpen },
        { route: 'profile', label: 'Student Profile', icon: User },
        { route: 'admin', label: 'Admin Dashboard', icon: ShieldAlert },
      ],
    },
  ];

  const renderArticleGrid = (list: ArticleRecord[], modeHint?: LearningMode) => {
    if (list.length === 0) {
      return (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-600 dark:text-slate-400">
          No verified articles match your current search or date filters. Clear filters to view all published lessons.
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {list.map((art) => {
          const isMarked = bookmarkedLookup.has(`article:${art.slug}`);
          return (
            <article
              key={art.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 transition-colors hover:border-blue-600/60"
            >
              <div>
                <div className="flex flex-wrap items-center gap-x-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span className="font-semibold capitalize text-[#0F294A] dark:text-amber-400">
                    {art.categorySlug}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{art.publishedDate}</span>
                  <span aria-hidden="true">·</span>
                  <span>{art.sourceName}</span>
                </div>

                <h2 className="mt-2 text-lg font-bold leading-snug text-slate-950 dark:text-white">
                  {art.title}
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-3">
                  {modeHint === 'deep' ? art.deepExplanation : art.easyExplanation}
                </p>

                {modeHint === 'easy' && art.learningTricksJson[0] && (
                  <div className="mt-3 rounded-lg border border-amber-200 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20 px-3 py-2 text-xs text-amber-950 dark:text-amber-200">
                    <strong>Quick Trick:</strong> {art.learningTricksJson[0].mnemonic}
                  </div>
                )}

                {modeHint === 'deep' && (
                  <div className="mt-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-700 dark:text-slate-300">
                    <strong>Static Link:</strong> {art.examConnection}
                  </div>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openArticle(art.slug, modeHint || 'easy')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0F294A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#163A66] cursor-pointer"
                  >
                    <span>Open {modeHint === 'deep' ? 'Deep Analysis' : 'Full Lesson'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openArticle(art.slug, modeHint === 'deep' ? 'easy' : 'deep')}
                    className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {modeHint === 'deep' ? 'Easy Mode' : 'Deep Mode'}
                  </button>
                </div>

                <button
                  type="button"
                  aria-label="Bookmark article"
                  onClick={() =>
                    handleToggleBookmark('article', art.slug, art.title, art.categorySlug)
                  }
                  className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border cursor-pointer ${
                    isMarked
                      ? 'border-amber-600 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <BookMarked className="h-4 w-4" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    );
  };

  const renderMainContent = () => {
    if (isLoadingData) {
      return (
        <div className="mx-auto max-w-[1200px] px-4 py-16 text-center">
          <div className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            Loading IAS Classroom verified study modules...
          </div>
        </div>
      );
    }

    if (loadError) {
      return (
        <div className="mx-auto max-w-[820px] px-4 py-16 text-center space-y-4">
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-900">
            {loadError}
          </div>
          <button
            type="button"
            onClick={() => loadBootstrap(false)}
            className="min-h-[44px] rounded-lg bg-[#0F294A] px-5 py-2 text-sm font-semibold text-white cursor-pointer"
          >
            Retry Loading
          </button>
        </div>
      );
    }

    // 1. HOME DASHBOARD
    if (route === 'home') {
      const featuredVideo = videos[0];
      return (
        <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 space-y-10">
          {/* Editorial Hero & Quick Actions */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.35fr_1fr] items-center">
              <div>
                <div className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                  IAS Classroom · UPSC, CDS, CAPF, AFCAT &amp; BPSC
                  {serverDate ? ` · Daily Edition ${serverDate}` : ''}
                </div>
                <h1 className="mt-2 text-2xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
                  Smart Current Affairs, Conceptual Clarity &amp; Verified Exam Practice
                </h1>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  Inspired by Prof. S. P. Goyal’s exam-focused pedagogy. Every update separates primary PIB/RBI/Government facts from analysis, offers Easy &amp; Deep Concept Modes, diagrams, mnemonics, verified PYQs, and timed mock tests.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => navigateTo('daily-affairs')}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F294A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163A66] cursor-pointer"
                  >
                    <Newspaper className="h-4 w-4" />
                    <span>Read Daily Current Affairs</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('mock-tests')}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-5 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 cursor-pointer"
                  >
                    <LayoutGrid className="h-4 w-4" />
                    <span>Take Today’s 10Q / 25Q Test</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('pyqs')}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 cursor-pointer"
                  >
                    <FileCheck2 className="h-4 w-4" />
                    <span>Verified PYQs</span>
                  </button>
                </div>
              </div>

              {/* Compact Daily Stats & Featured Lecture */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
                    <div className="text-xs text-slate-500">Verified Briefings</div>
                    <div className="mt-1 font-mono text-2xl font-bold text-[#0F294A] dark:text-amber-400 tabular-nums">
                      {articles.length}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
                    <div className="text-xs text-slate-500">Official PYQs</div>
                    <div className="mt-1 font-mono text-2xl font-bold text-[#0F294A] dark:text-amber-400 tabular-nums">
                      {pyqs.length}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
                    <div className="text-xs text-slate-500">Practice &amp; Expected</div>
                    <div className="mt-1 font-mono text-2xl font-bold text-[#0F294A] dark:text-amber-400 tabular-nums">
                      {questions.length}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
                    <div className="text-xs text-slate-500">Timed Mock Tests</div>
                    <div className="mt-1 font-mono text-2xl font-bold text-[#0F294A] dark:text-amber-400 tabular-nums">
                      {mockTests.length}
                    </div>
                  </div>
                </div>

                {featuredVideo && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 space-y-2.5">
                    <button
                      type="button"
                      onClick={() => navigateTo('youtube-classes')}
                      className="flex w-full items-center gap-3 text-left cursor-pointer"
                    >
                      <img
                        src={`https://i.ytimg.com/vi/${featuredVideo.youtubeVideoId}/mqdefault.jpg`}
                        alt={featuredVideo.title}
                        referrerPolicy="no-referrer"
                        className="h-16 w-28 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold text-red-700 dark:text-amber-400">
                          @IASClassroomwithProfSPGoyal
                        </div>
                        <div className="mt-0.5 text-xs sm:text-sm font-bold text-slate-950 dark:text-white line-clamp-2">
                          {featuredVideo.title}
                        </div>
                      </div>
                    </button>
                    <div className="flex items-center justify-between gap-2 border-t border-slate-200 dark:border-slate-800 pt-2">
                      <button
                        type="button"
                        onClick={() => navigateTo('vocabulary')}
                        className="text-xs font-semibold text-[#0F294A] dark:text-amber-400 hover:underline cursor-pointer"
                      >
                        Weekly Vocabulary ({vocabulary.length} Words) →
                      </button>
                      <a
                        href="https://www.youtube.com/@IASClassroomwithProfSPGoyal?sub_confirmation=1"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-700"
                      >
                        <Youtube className="h-3.5 w-3.5" />
                        <span>Subscribe</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Seven Subject Categories */}
          <section>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                Seven Exam-Focused Current Affairs Pillars
              </h2>
              <button
                type="button"
                onClick={() => navigateTo('daily-affairs')}
                className="text-xs font-semibold text-[#0F294A] dark:text-amber-400 hover:underline cursor-pointer"
              >
                View Date-Wise Archive →
              </button>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {SUBJECT_SLUGS.map((slug) => {
                const meta = SUBJECT_META[slug];
                const Icon = meta.icon;
                const count = articles.filter((a) => a.categorySlug === slug).length;
                return (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => navigateTo(slug)}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-left hover:border-blue-600 cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <Icon className="h-5 w-5 text-[#0F294A] dark:text-amber-400" />
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        {count} {count === 1 ? 'Briefing' : 'Briefings'}
                      </span>
                    </div>
                    <div className="mt-3">
                      <div className="text-base font-bold text-slate-950 dark:text-white">
                        {meta.label}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {meta.blurb}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Latest Daily Briefings */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                Latest Verified Current Affairs Lessons
              </h2>
              <button
                type="button"
                onClick={() => navigateTo('expected-questions')}
                className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
              >
                Explore Expected Questions →
              </button>
            </div>
            {renderArticleGrid(articles.slice(0, 4))}
          </section>

          {/* Verified Primary Sources Footer Note */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <h3 className="text-sm font-bold text-slate-950 dark:text-white">
              Verified Source Policy &amp; Primary Feeds ({sources.length} Sources)
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Content is curated strictly from exam-relevant primary institutions including{' '}
              {sources.map((s) => s.name).join(', ')}. Political gossip and entertainment updates are excluded.
            </p>
          </section>
        </div>
      );
    }

    // 2–8. DAILY CURRENT AFFAIRS & 6 SUBJECT CATEGORY PAGES
    if (route === 'daily-affairs' || isSubjectPage) {
      const pageTitle = isSubjectPage
        ? `${SUBJECT_META[route as SubjectSlug].label} Current Affairs`
        : 'Daily Current Affairs Dashboard';
      const pageDesc = isSubjectPage
        ? SUBJECT_META[route as SubjectSlug].blurb
        : 'Date-wise verified updates filtered exclusively for UPSC, CDS, CAPF, AFCAT, and BPSC.';
      const dbCat = categories.find((c) => c.slug === route);

      return (
        <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 space-y-6">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
              {pageTitle}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {dbCat?.description || pageDesc}
            </p>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles, authorities, static links..."
                className="min-h-[42px] w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            {route === 'daily-affairs' && (
              <select
                aria-label="Filter by subject"
                value={dailyCategoryFilter}
                onChange={(e) => setDailyCategoryFilter(e.target.value)}
                className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm font-medium"
              >
                <option value="all">All 7 Subjects</option>
                {SUBJECT_SLUGS.map((s) => (
                  <option key={s} value={s}>
                    {SUBJECT_META[s].label}
                  </option>
                ))}
              </select>
            )}

            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-slate-400" />
              <select
                aria-label="Filter by date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm font-mono"
              >
                <option value="">All Dates</option>
                {availableDates.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <select
              aria-label="Filter by verified source"
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm font-medium"
            >
              <option value="All">All Primary Sources</option>
              {availableSources.map((src) => (
                <option key={src} value={src}>
                  {src}
                </option>
              ))}
            </select>

            {(searchQuery || dateFilter || sourceFilter !== 'All' || dailyCategoryFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setDateFilter('');
                  setSourceFilter('All');
                  setDailyCategoryFilter('all');
                }}
                className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          {renderArticleGrid(filteredArticles)}
        </div>
      );
    }

    // 9. ARTICLE DETAIL LEARNING PAGE
    if (route === 'article-detail' && activeArticle) {
      const relatedQuestions = questions.filter(
        (q) => q.articleId === activeArticle.id || q.articleSlug === activeArticle.slug
      );
      const relatedVideos = videos.filter(
        (v) =>
          v.relatedArticleSlug === activeArticle.slug ||
          v.categorySlug === activeArticle.categorySlug ||
          v.isFeatured
      );
      const isRead = Boolean(
        studentProgress?.readArticleSlugsJson?.includes(activeArticle.slug)
      );
      return (
        <ArticleLearningView
          article={activeArticle}
          relatedQuestions={relatedQuestions}
          relatedVideos={relatedVideos}
          initialMode={articleInitialMode}
          isBookmarked={bookmarkedLookup.has(`article:${activeArticle.slug}`)}
          isRead={isRead}
          onBack={() => navigateTo('daily-affairs')}
          onToggleBookmark={(art) =>
            handleToggleBookmark('article', art.slug, art.title, art.categorySlug)
          }
          onMarkRead={handleMarkArticleRead}
          onAskAiAboutArticle={(art) => {
            setAiContextArticleId(art.id);
            navigateTo('ai-assistant');
          }}
          onSaveToRevisionNotes={handleSaveQuickNote}
          onOpenRelatedVideo={() => navigateTo('youtube-classes')}
          onGenerateArticleQuestions={(art, examTarget, questionFormat, cognitiveLevel) =>
            handleGenerateQuestions({
              articleId: art.id,
              examTarget,
              questionFormat,
              cognitiveLevel,
              subject: art.categorySlug,
              topicTitle: art.title,
              isExpected: false,
              count: 3,
            })
          }
        />
      );
    }

    // 10 & 11. EASY LEARNING HUB & DEEP CONCEPT HUB
    if (route === 'easy-learning' || route === 'deep-learning') {
      const mode: LearningMode = route === 'easy-learning' ? 'easy' : 'deep';
      return (
        <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 space-y-6">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
              {mode === 'easy'
                ? 'Easy Learning Mode — Simple Explanations, Diagrams & Memory Tricks'
                : 'Deep Concept Learning — UPSC Mains Analysis & Static Syllabus Linkages'}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {mode === 'easy'
                ? 'Every topic explained in plain beginner-friendly language with mnemonics and visual concept flows.'
                : 'Detailed institutional mechanisms, policy significance, and static GS paper integration.'}
            </p>
          </div>
          {renderArticleGrid(articles, mode)}
        </div>
      );
    }

    // 12–16. EXAM PRACTICE PAGES (UPSC, CDS, CAPF, AFCAT, BPSC)
    if (
      route === 'upsc-practice' ||
      route === 'cds-practice' ||
      route === 'capf-practice' ||
      route === 'afcat-practice' ||
      route === 'bpsc-practice'
    ) {
      const examMap: Record<string, ExamTarget> = {
        'upsc-practice': 'UPSC',
        'cds-practice': 'CDS',
        'capf-practice': 'CAPF',
        'afcat-practice': 'AFCAT',
        'bpsc-practice': 'BPSC',
      };
      return (
        <QuestionBankView
          mode="exam-practice"
          examFilter={examMap[route]}
          questions={questions}
          pyqs={pyqs}
          bookmarkedIds={bookmarkedLookup}
          onToggleBookmark={handleToggleBookmark}
          onGenerateQuestions={(payload) => handleGenerateQuestions(payload)}
        />
      );
    }

    // 17. VERIFIED PREVIOUS YEAR QUESTIONS
    if (route === 'pyqs') {
      return (
        <QuestionBankView
          mode="pyqs"
          questions={questions}
          pyqs={pyqs}
          bookmarkedIds={bookmarkedLookup}
          onToggleBookmark={handleToggleBookmark}
          onMarkPyqPracticed={handleMarkPyqPracticed}
          onGenerateQuestions={(payload) => handleGenerateQuestions(payload)}
        />
      );
    }

    // 18. EXPECTED QUESTIONS & FUTURE EXAM ANALYSIS
    if (route === 'expected-questions') {
      return (
        <QuestionBankView
          mode="expected"
          questions={questions}
          pyqs={pyqs}
          bookmarkedIds={bookmarkedLookup}
          onToggleBookmark={handleToggleBookmark}
          onGenerateQuestions={(payload) => handleGenerateQuestions(payload)}
        />
      );
    }

    // 19. MOCK TESTS ARENA
    if (route === 'mock-tests') {
      return (
        <MockTestArenaView
          mockTests={mockTests}
          questions={questions}
          pyqs={pyqs}
          pastResults={results}
          isSignedIn={Boolean(firebaseUser)}
          onSaveResult={handleSaveMockResult}
        />
      );
    }

    // 19B. WEEKLY ENGLISH VOCABULARY
    if (route === 'vocabulary') {
      return (
        <WeeklyVocabularyView
          vocabulary={vocabulary}
          learnedIds={studentProgress?.learnedVocabIdsJson || []}
          isSignedIn={Boolean(firebaseUser)}
          onToggleLearned={handleToggleVocabLearned}
        />
      );
    }

    // 20. YOUTUBE CLASSES (Prof. S. P. Goyal)
    if (route === 'youtube-classes') {
      return (
        <YoutubeClassesView
          videos={videos}
          articles={articles}
          onSyncVideos={handleSyncVideos}
          onOpenArticle={(slug) => openArticle(slug)}
        />
      );
    }

    // 21. AI STUDY ASSISTANT
    if (route === 'ai-assistant') {
      return (
        <AiStudyAssistantView
          articles={articles}
          initialArticleId={aiContextArticleId}
          onAskAssistant={handleAskAssistant}
        />
      );
    }

    // 22. BOOKMARKS
    if (route === 'bookmarks') {
      return (
        <BookmarksView
          bookmarks={bookmarks}
          onOpenArticle={(slug) => openArticle(slug)}
          onRemoveBookmark={async (id) => {
            const res = await authFetch(`/api/bookmarks/${id}`, { method: 'DELETE' });
            if (res.ok) setBookmarks((prev) => prev.filter((b) => b.id !== id));
          }}
        />
      );
    }

    // 23. REVISION NOTES
    if (route === 'revision-notes') {
      return (
        <RevisionNotesView
          notes={notes}
          onCreateNote={async (payload) => {
            const res = await authFetch('/api/notes', {
              method: 'POST',
              body: JSON.stringify(payload),
            });
            if (res.ok) {
              const data = await res.json();
              if (data.note) setNotes((prev) => [data.note, ...prev]);
            }
          }}
          onDeleteNote={async (id) => {
            const res = await authFetch(`/api/notes/${id}`, { method: 'DELETE' });
            if (res.ok) setNotes((prev) => prev.filter((n) => n.id !== id));
          }}
        />
      );
    }

    // 24. STUDENT DASHBOARD & PROFILE
    if (route === 'profile') {
      return (
        <StudentProfileView
          articles={articles}
          pyqs={pyqs}
          vocabulary={vocabulary}
          progress={studentProgress}
          results={results}
          bookmarksCount={bookmarks.length}
          notesCount={notes.length}
          onAddReminder={handleAddReminder}
          onToggleReminder={handleToggleReminder}
          onDeleteReminder={handleDeleteReminder}
          onOpenArticle={(slug) => openArticle(slug)}
          onNavigate={(target) => navigateTo(target)}
        />
      );
    }

    // 25. ADMIN DASHBOARD
    if (route === 'admin') {
      return <AdminDashboardView onRefreshPublicData={loadBootstrap} />;
    }

    return null;
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col">
      {/* 3-Zone Top Header Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
          {/* Zone 1: Brand Wordmark + Mobile Menu Trigger */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation sidebar"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 lg:hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F294A] text-amber-400 font-bold text-sm">
                IC
              </div>
              <span className="text-base sm:text-lg font-bold tracking-tight text-slate-950 dark:text-white whitespace-nowrap">
                IAS Classroom
              </span>
            </button>
          </div>

          {/* Zone 2: 4 Single-Line Primary Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 lg:gap-2"
          >
            {(
              [
                ['daily-affairs', 'Current Affairs'],
                ['pyqs', 'Practice & PYQs'],
                ['mock-tests', 'Mock Tests'],
                ['youtube-classes', 'Prof. Goyal Classes'],
              ] as const
            ).map(([targetRoute, label]) => {
              const active = route === targetRoute;
              return (
                <button
                  key={targetRoute}
                  type="button"
                  onClick={() => navigateTo(targetRoute)}
                  className={`min-h-[40px] rounded-lg px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-slate-100 dark:bg-slate-800 text-[#0F294A] dark:text-amber-400'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100/70 dark:hover:bg-slate-800/70'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <button
            type="button"
            onClick={() => navigateTo('ai-assistant')}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0F294A] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#163A66] whitespace-nowrap cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-amber-400" />
            <span>AI Tutor</span>
          </button>
        </div>
      </header>

      {/* Main Workspace Frame (Collapsible Sidebar + Content Canvas) */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-1">
        {/* Sidebar Navigation (All 25 Pages) */}
        <aside
          className={`${
            mobileMenuOpen ? 'fixed inset-y-16 left-0 z-30 block' : 'hidden'
          } w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 lg:static lg:block overflow-y-auto`}
        >
          <div className="p-4 space-y-5">
            {/* Utility Controls: Theme + Account */}
            <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2">
              <button
                type="button"
                onClick={() => setDarkMode((prev) => !prev)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
              >
                {darkMode ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5" />}
                <span>{darkMode ? 'Light' : 'Dark'}</span>
              </button>

              {firebaseUser ? (
                <button
                  type="button"
                  onClick={() => navigateTo('profile')}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold text-[#0F294A] dark:text-amber-400 hover:bg-white dark:hover:bg-slate-800 truncate cursor-pointer"
                >
                  <User className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">
                    {profile?.role === 'admin' ? 'Admin' : 'Account'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-[#0F294A] px-2.5 py-1 text-xs font-semibold text-white cursor-pointer"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Sign In</span>
                </button>
              )}
            </div>

            {navGroups.map((group) => (
              <div key={group.heading}>
                <div className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {group.heading}
                </div>
                <div className="mt-1.5 space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = route === item.route;
                    return (
                      <button
                        key={item.route}
                        type="button"
                        onClick={() => navigateTo(item.route)}
                        className={`flex min-h-[38px] w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs sm:text-[13px] font-medium transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#0F294A] text-white font-semibold'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Main Content Canvas */}
        <main className="min-w-0 flex-1 pb-14">
          {toastMsg && (
            <div className="mx-auto max-w-[1280px] px-4 pt-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between rounded-lg border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/40 px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-900 dark:text-blue-100">
                <span>{toastMsg}</span>
                <button
                  type="button"
                  aria-label="Dismiss notice"
                  onClick={() => setToastMsg(null)}
                  className="ml-3 text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {renderMainContent()}
        </main>
      </div>
    </div>
  );
}
