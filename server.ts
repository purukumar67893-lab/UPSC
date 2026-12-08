import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { and, desc, eq, ilike, or } from 'drizzle-orm';
import { db } from './src/db/index.ts';
import {
  aiConversations,
  articles,
  bookmarks,
  categories,
  mockTests,
  newsSources,
  pyqs,
  questions,
  results,
  revisionNotes,
  studentProgress,
  users,
  videos,
  vocabularyWords,
} from './src/db/schema.ts';
import { ensureSeeded, syncYoutubeChannelVideos } from './src/db/seed.ts';
import {
  optionalAuth,
  requireAdmin,
  requireAuth,
  type AuthRequest,
} from './src/middleware/auth.ts';
import {
  formatGeminiError,
  generateArticleModuleFromHeadline,
  generateExamQuestionsFromContext,
  generateWeeklyVocabularyItems,
  runAiStudyAssistant,
} from './src/services/aiService.ts';
import type {
  ArticleRecord,
  CognitiveLevel,
  ExamTarget,
  QuestionFormat,
  SubjectSlug,
} from './src/types/platform.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function classifySubjectSlug(text: string): SubjectSlug {
  const lower = text.toLowerCase();
  if (/(rbi|gdp|inflation|repo|bank|sebi|budget|tax|fiscal|economy|trade|upi)/.test(lower)) {
    return 'economy';
  }
  if (/(ai |artificial intelligence|semiconductor|quantum|biotech|isro|space|spadex|gaganyaan|science|tech|digital)/.test(lower)) {
    return 'science-tech';
  }
  if (/(supreme court|parliament|constitution|bill|amendment|election|polity|act|tribunal)/.test(lower)) {
    return 'polity';
  }
  if (/(climate|forest|wildlife|tiger|wetland|ramsar|carbon|environment|pollution)/.test(lower)) {
    return 'environment';
  }
  if (/(drdo|missile|army|navy|air force|defence|exercise|submarine|security)/.test(lower)) {
    return 'defence';
  }
  if (/(heritage|unesco|archaeolog|temple|ancient|history|freedom|dynasty)/.test(lower)) {
    return 'history';
  }
  return 'geography';
}

function isExamRelevantHeadline(title: string): boolean {
  const lower = title.toLowerCase();
  const excluded =
    /(bollywood|cricket|ipl|celebrity|horoscope|astrology|box office|gossip|wedding|bigg boss|trailer)/;
  if (excluded.test(lower)) return false;
  return true;
}

async function getOrCreateStudentProgress(userUid: string) {
  const existing = await db
    .select()
    .from(studentProgress)
    .where(eq(studentProgress.userUid, userUid))
    .limit(1);
  if (existing.length > 0) return existing[0];

  const inserted = await db
    .insert(studentProgress)
    .values({
      userUid,
      readArticleSlugsJson: [],
      learnedVocabIdsJson: [],
      practicedPyqIdsJson: [],
      remindersJson: [],
    })
    .returning();
  return inserted[0];
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));
  app.use(express.static(path.resolve(__dirname, 'public')));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, date: new Date().toISOString().slice(0, 10) });
  });

  // SEO: robots.txt and dynamic sitemap.xml
  app.get('/robots.txt', (req, res) => {
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml\n`
    );
  });

  app.get('/sitemap.xml', async (req, res) => {
    try {
      await ensureSeeded();
      const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(
        /\/+$/,
        ''
      );
      const publishedArticles = await db
        .select({ slug: articles.slug, publishedDate: articles.publishedDate })
        .from(articles)
        .where(eq(articles.status, 'published'));

      const staticPaths = [
        '/',
        '/#daily-affairs',
        '/#geography',
        '/#economy',
        '/#science-tech',
        '/#polity',
        '/#history',
        '/#environment',
        '/#defence',
        '/#pyqs',
        '/#expected-questions',
        '/#mock-tests',
        '/#vocabulary',
        '/#youtube-classes',
      ];

      const urls = [
        ...staticPaths.map(
          (p) =>
            `<url><loc>${baseUrl}${p}</loc><changefreq>daily</changefreq><priority>0.8</priority></url>`
        ),
        ...publishedArticles.map(
          (a) =>
            `<url><loc>${baseUrl}/#article/${a.slug}</loc><lastmod>${a.publishedDate}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>`
        ),
      ].join('');

      res.type('application/xml').send(
        `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`
      );
    } catch (err) {
      console.error('Sitemap generation failed:', err);
      res.status(500).send('Unable to generate sitemap');
    }
  });

  // Bootstrap endpoint: loads all core public platform data cleanly
  app.get('/api/bootstrap', async (_req, res) => {
    try {
      await ensureSeeded();
      const [
        allCategories,
        allSources,
        publishedArticles,
        publishedQuestions,
        allPyqs,
        allMockTests,
        allVideos,
        publishedVocabulary,
      ] = await Promise.all([
        db.select().from(categories).orderBy(categories.sortOrder),
        db.select().from(newsSources),
        db
          .select()
          .from(articles)
          .where(eq(articles.status, 'published'))
          .orderBy(desc(articles.publishedDate), desc(articles.id)),
        db
          .select()
          .from(questions)
          .where(eq(questions.status, 'published'))
          .orderBy(desc(questions.id)),
        db.select().from(pyqs).orderBy(desc(pyqs.year), desc(pyqs.id)),
        db.select().from(mockTests).where(eq(mockTests.isPublished, true)),
        db.select().from(videos).orderBy(desc(videos.publishedAt)),
        db
          .select()
          .from(vocabularyWords)
          .where(eq(vocabularyWords.isPublished, true))
          .orderBy(desc(vocabularyWords.id)),
      ]);

      res.json({
        categories: allCategories,
        sources: allSources,
        articles: publishedArticles,
        questions: publishedQuestions,
        pyqs: allPyqs,
        mockTests: allMockTests,
        videos: allVideos,
        vocabulary: publishedVocabulary,
      });
    } catch (err) {
      console.error('Bootstrap error:', err);
      res.status(500).json({ error: 'Failed to load IAS Classroom platform data.' });
    }
  });

  // Articles Query & Search
  app.get('/api/articles', async (req, res) => {
    try {
      await ensureSeeded();
      const category = String(req.query.category || '').trim();
      const date = String(req.query.date || '').trim();
      const q = String(req.query.q || '').trim();

      const conditions = [eq(articles.status, 'published')];
      if (category && category !== 'all') {
        conditions.push(eq(articles.categorySlug, category));
      }
      if (date) {
        conditions.push(eq(articles.publishedDate, date));
      }
      if (q) {
        conditions.push(
          or(
            ilike(articles.title, `%${q}%`),
            ilike(articles.easyExplanation, `%${q}%`),
            ilike(articles.examConnection, `%${q}%`)
          )!
        );
      }

      const rows = await db
        .select()
        .from(articles)
        .where(and(...conditions))
        .orderBy(desc(articles.publishedDate), desc(articles.id));

      res.json({ articles: rows });
    } catch (err) {
      console.error('Failed to query articles:', err);
      res.status(500).json({ error: 'Failed to load articles.' });
    }
  });

  app.get('/api/articles/:slug', async (req, res) => {
    try {
      await ensureSeeded();
      const rows = await db
        .select()
        .from(articles)
        .where(eq(articles.slug, req.params.slug))
        .limit(1);
      if (rows.length === 0) {
        return res.status(404).json({ error: 'Article not found.' });
      }
      const articleQuestions = await db
        .select()
        .from(questions)
        .where(and(eq(questions.articleId, rows[0].id), eq(questions.status, 'published')));

      res.json({ article: rows[0], questions: articleQuestions });
    } catch (err) {
      console.error('Failed to fetch article detail:', err);
      res.status(500).json({ error: 'Failed to load article details.' });
    }
  });

  // Sync latest YouTube videos from @IASClassroomwithProfSPGoyal
  app.post('/api/videos/sync', async (_req, res) => {
    try {
      const count = await syncYoutubeChannelVideos();
      const allVideos = await db.select().from(videos).orderBy(desc(videos.publishedAt));
      res.json({ synced: count, videos: allVideos });
    } catch (err) {
      console.error('Failed to sync YouTube feed:', err);
      res.status(502).json({ error: 'Failed to refresh YouTube classes.' });
    }
  });

  // Generate Questions (Prelims, Mains GS1-4, Essay, Normal Conceptual)
  app.post('/api/questions/generate', async (req, res) => {
    try {
      const {
        articleId,
        examTarget = 'UPSC',
        questionFormat = 'mcq',
        cognitiveLevel = 'Conceptual',
        subject = 'Polity',
        topicTitle = 'Current Affairs & Static Syllabus',
        contextText = '',
        count = 3,
        isExpected = false,
        requireApproval = false,
      } = req.body ?? {};

      let resolvedArticle: ArticleRecord | null = null;
      if (articleId) {
        const found = await db
          .select()
          .from(articles)
          .where(eq(articles.id, Number(articleId)))
          .limit(1);
        if (found.length > 0) {
          resolvedArticle = found[0] as unknown as ArticleRecord;
        }
      }

      const generated = await generateExamQuestionsFromContext({
        topicTitle: resolvedArticle ? resolvedArticle.title : String(topicTitle),
        contextText: resolvedArticle
          ? `${resolvedArticle.summaryJson.what}\n${resolvedArticle.deepExplanation}\n${resolvedArticle.examConnection}`
          : String(contextText || `${topicTitle} for ${examTarget} examination`),
        subject: resolvedArticle ? resolvedArticle.categorySlug : String(subject),
        examTarget: examTarget as ExamTarget,
        questionFormat: questionFormat as QuestionFormat,
        cognitiveLevel: cognitiveLevel as CognitiveLevel,
        count: Number(count) || 3,
        isExpected: Boolean(isExpected),
      });

      const inserted = await db
        .insert(questions)
        .values(
          generated.map((g) => ({
            ...g,
            articleId: resolvedArticle ? resolvedArticle.id : null,
            articleSlug: resolvedArticle ? resolvedArticle.slug : '',
            status: requireApproval ? 'pending_approval' : 'published',
          }))
        )
        .returning();

      res.json({ questions: inserted });
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      console.error('Question generation failed:', message);
      res.status(status).json({ error: message });
    }
  });

  // Smart AI Study Assistant (article-grounded + saves conversation if signed in)
  app.post('/api/ai/assistant', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const {
        question,
        articleId,
        conversationId,
        history = [],
        taskType,
      } = req.body ?? {};

      if (!question || !String(question).trim()) {
        return res.status(400).json({ error: 'Please enter a question for the Study Assistant.' });
      }

      let articleContext: ArticleRecord | null = null;
      if (articleId) {
        const rows = await db
          .select()
          .from(articles)
          .where(eq(articles.id, Number(articleId)))
          .limit(1);
        if (rows.length > 0) {
          articleContext = rows[0] as unknown as ArticleRecord;
        }
      }

      const answer = await runAiStudyAssistant({
        question: String(question),
        article: articleContext,
        history: Array.isArray(history) ? history : [],
        taskType: taskType ? String(taskType) : undefined,
      });

      const nowIso = new Date().toISOString();
      const updatedMessages = [
        ...(Array.isArray(history) ? history : []),
        { role: 'user' as const, content: String(question), timestamp: nowIso },
        { role: 'assistant' as const, content: answer, timestamp: nowIso },
      ];

      let savedConvId: number | null = conversationId ? Number(conversationId) : null;
      if (req.user) {
        if (savedConvId) {
          await db
            .update(aiConversations)
            .set({ messagesJson: updatedMessages, updatedAt: new Date() })
            .where(
              and(
                eq(aiConversations.id, savedConvId),
                eq(aiConversations.userUid, req.user.uid)
              )
            );
        } else {
          const inserted = await db
            .insert(aiConversations)
            .values({
              userUid: req.user.uid,
              articleId: articleContext ? articleContext.id : null,
              title: articleContext
                ? articleContext.title.slice(0, 80)
                : String(question).slice(0, 80),
              messagesJson: updatedMessages,
            })
            .returning();
          savedConvId = inserted[0]?.id ?? null;
        }
      }

      res.json({ answer, conversationId: savedConvId });
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      console.error('AI Study Assistant failed:', message);
      res.status(status).json({ error: message });
    }
  });

  // --- Authenticated Student Routes ---
  app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
    res.json({ user: req.dbUser });
  });

  app.patch('/api/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { targetExam, preferredMode, displayName } = req.body ?? {};
      const updated = await db
        .update(users)
        .set({
          ...(targetExam ? { targetExam: String(targetExam) } : {}),
          ...(preferredMode ? { preferredMode: String(preferredMode) } : {}),
          ...(displayName !== undefined ? { displayName: String(displayName) } : {}),
        })
        .where(eq(users.uid, req.user!.uid))
        .returning();
      res.json({ user: updated[0] });
    } catch (err) {
      console.error('Failed to update profile:', err);
      res.status(500).json({ error: 'Failed to update profile.' });
    }
  });

  // Student Progress & Revision Reminders
  app.get('/api/progress', requireAuth, async (req: AuthRequest, res) => {
    try {
      const progress = await getOrCreateStudentProgress(req.user!.uid);
      res.json({ progress });
    } catch (err) {
      console.error('Failed to load progress:', err);
      res.status(500).json({ error: 'Failed to load student progress.' });
    }
  });

  app.post('/api/progress/read-article', requireAuth, async (req: AuthRequest, res) => {
    try {
      const slug = String(req.body?.slug || '').trim();
      if (!slug) return res.status(400).json({ error: 'Article slug required.' });
      const current = await getOrCreateStudentProgress(req.user!.uid);
      const next = Array.from(new Set([...(current.readArticleSlugsJson || []), slug]));
      const updated = await db
        .update(studentProgress)
        .set({ readArticleSlugsJson: next, updatedAt: new Date() })
        .where(eq(studentProgress.userUid, req.user!.uid))
        .returning();
      res.json({ progress: updated[0] });
    } catch (err) {
      console.error('Failed to record read article:', err);
      res.status(500).json({ error: 'Failed to update reading progress.' });
    }
  });

  app.post('/api/progress/vocab-learned', requireAuth, async (req: AuthRequest, res) => {
    try {
      const vocabId = Number(req.body?.vocabId);
      if (!vocabId) return res.status(400).json({ error: 'vocabId required.' });
      const current = await getOrCreateStudentProgress(req.user!.uid);
      const existing = current.learnedVocabIdsJson || [];
      const next = existing.includes(vocabId)
        ? existing.filter((id) => id !== vocabId)
        : [...existing, vocabId];
      const updated = await db
        .update(studentProgress)
        .set({ learnedVocabIdsJson: next, updatedAt: new Date() })
        .where(eq(studentProgress.userUid, req.user!.uid))
        .returning();
      res.json({ progress: updated[0] });
    } catch (err) {
      console.error('Failed to update vocabulary progress:', err);
      res.status(500).json({ error: 'Failed to update vocabulary progress.' });
    }
  });

  app.post('/api/progress/pyq-practiced', requireAuth, async (req: AuthRequest, res) => {
    try {
      const pyqId = Number(req.body?.pyqId);
      if (!pyqId) return res.status(400).json({ error: 'pyqId required.' });
      const current = await getOrCreateStudentProgress(req.user!.uid);
      const next = Array.from(new Set([...(current.practicedPyqIdsJson || []), pyqId]));
      const updated = await db
        .update(studentProgress)
        .set({ practicedPyqIdsJson: next, updatedAt: new Date() })
        .where(eq(studentProgress.userUid, req.user!.uid))
        .returning();
      res.json({ progress: updated[0] });
    } catch (err) {
      console.error('Failed to update PYQ progress:', err);
      res.status(500).json({ error: 'Failed to update PYQ progress.' });
    }
  });

  app.post('/api/progress/reminders', requireAuth, async (req: AuthRequest, res) => {
    try {
      const text = String(req.body?.text || '').trim();
      const dueDate = String(req.body?.dueDate || new Date().toISOString().slice(0, 10));
      if (!text) return res.status(400).json({ error: 'Reminder text required.' });
      const current = await getOrCreateStudentProgress(req.user!.uid);
      const next = [
        ...(current.remindersJson || []),
        { id: `rem-${Date.now()}`, text, dueDate, done: false },
      ];
      const updated = await db
        .update(studentProgress)
        .set({ remindersJson: next, updatedAt: new Date() })
        .where(eq(studentProgress.userUid, req.user!.uid))
        .returning();
      res.json({ progress: updated[0] });
    } catch (err) {
      console.error('Failed to add reminder:', err);
      res.status(500).json({ error: 'Failed to add reminder.' });
    }
  });

  app.patch('/api/progress/reminders/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const current = await getOrCreateStudentProgress(req.user!.uid);
      const next = (current.remindersJson || []).map((r) =>
        r.id === req.params.id ? { ...r, done: !r.done } : r
      );
      const updated = await db
        .update(studentProgress)
        .set({ remindersJson: next, updatedAt: new Date() })
        .where(eq(studentProgress.userUid, req.user!.uid))
        .returning();
      res.json({ progress: updated[0] });
    } catch (err) {
      console.error('Failed to toggle reminder:', err);
      res.status(500).json({ error: 'Failed to toggle reminder.' });
    }
  });

  app.delete('/api/progress/reminders/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const current = await getOrCreateStudentProgress(req.user!.uid);
      const next = (current.remindersJson || []).filter((r) => r.id !== req.params.id);
      const updated = await db
        .update(studentProgress)
        .set({ remindersJson: next, updatedAt: new Date() })
        .where(eq(studentProgress.userUid, req.user!.uid))
        .returning();
      res.json({ progress: updated[0] });
    } catch (err) {
      console.error('Failed to delete reminder:', err);
      res.status(500).json({ error: 'Failed to delete reminder.' });
    }
  });

  app.get('/api/bookmarks', requireAuth, async (req: AuthRequest, res) => {
    try {
      const rows = await db
        .select()
        .from(bookmarks)
        .where(eq(bookmarks.userUid, req.user!.uid))
        .orderBy(desc(bookmarks.createdAt));
      res.json({ bookmarks: rows });
    } catch (err) {
      console.error('Failed to load bookmarks:', err);
      res.status(500).json({ error: 'Failed to load bookmarks.' });
    }
  });

  app.post('/api/bookmarks', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { itemType, itemId, title, category = 'General' } = req.body ?? {};
      if (!itemType || !itemId || !title) {
        return res.status(400).json({ error: 'itemType, itemId, and title are required.' });
      }
      const existing = await db
        .select()
        .from(bookmarks)
        .where(
          and(
            eq(bookmarks.userUid, req.user!.uid),
            eq(bookmarks.itemType, String(itemType)),
            eq(bookmarks.itemId, String(itemId))
          )
        );
      if (existing.length > 0) {
        return res.json({ bookmark: existing[0] });
      }
      const inserted = await db
        .insert(bookmarks)
        .values({
          userUid: req.user!.uid,
          itemType: String(itemType),
          itemId: String(itemId),
          title: String(title),
          category: String(category),
        })
        .returning();
      res.json({ bookmark: inserted[0] });
    } catch (err) {
      console.error('Failed to save bookmark:', err);
      res.status(500).json({ error: 'Failed to save bookmark.' });
    }
  });

  app.delete('/api/bookmarks/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      await db
        .delete(bookmarks)
        .where(
          and(
            eq(bookmarks.id, Number(req.params.id)),
            eq(bookmarks.userUid, req.user!.uid)
          )
        );
      res.json({ ok: true });
    } catch (err) {
      console.error('Failed to remove bookmark:', err);
      res.status(500).json({ error: 'Failed to remove bookmark.' });
    }
  });

  app.get('/api/notes', requireAuth, async (req: AuthRequest, res) => {
    try {
      const rows = await db
        .select()
        .from(revisionNotes)
        .where(eq(revisionNotes.userUid, req.user!.uid))
        .orderBy(desc(revisionNotes.updatedAt));
      res.json({ notes: rows });
    } catch (err) {
      console.error('Failed to fetch notes:', err);
      res.status(500).json({ error: 'Failed to load revision notes.' });
    }
  });

  app.post('/api/notes', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { title, content, categorySlug = 'general', articleId = null, tags = [] } =
        req.body ?? {};
      if (!title || !content) {
        return res.status(400).json({ error: 'Title and content are required.' });
      }
      const inserted = await db
        .insert(revisionNotes)
        .values({
          userUid: req.user!.uid,
          articleId: articleId ? Number(articleId) : null,
          title: String(title),
          content: String(content),
          categorySlug: String(categorySlug),
          tagsJson: Array.isArray(tags) ? tags.map(String) : [],
        })
        .returning();
      res.json({ note: inserted[0] });
    } catch (err) {
      console.error('Failed to save note:', err);
      res.status(500).json({ error: 'Failed to save revision note.' });
    }
  });

  app.delete('/api/notes/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      await db
        .delete(revisionNotes)
        .where(
          and(
            eq(revisionNotes.id, Number(req.params.id)),
            eq(revisionNotes.userUid, req.user!.uid)
          )
        );
      res.json({ ok: true });
    } catch (err) {
      console.error('Failed to delete note:', err);
      res.status(500).json({ error: 'Failed to delete revision note.' });
    }
  });

  app.get('/api/results', requireAuth, async (req: AuthRequest, res) => {
    try {
      const rows = await db
        .select()
        .from(results)
        .where(eq(results.userUid, req.user!.uid))
        .orderBy(desc(results.createdAt));
      res.json({ results: rows });
    } catch (err) {
      console.error('Failed to fetch results:', err);
      res.status(500).json({ error: 'Failed to load test results.' });
    }
  });

  app.post('/api/results', requireAuth, async (req: AuthRequest, res) => {
    try {
      const {
        mockTestId = null,
        testTitle,
        examTarget = 'UPSC',
        score,
        totalQuestions,
        accuracyPct,
        timeTakenSeconds = 0,
        topicBreakdownJson = {},
        answersJson = {},
      } = req.body ?? {};

      const inserted = await db
        .insert(results)
        .values({
          userUid: req.user!.uid,
          mockTestId: mockTestId ? Number(mockTestId) : null,
          testTitle: String(testTitle || 'Practice Test'),
          examTarget: String(examTarget),
          score: Number(score) || 0,
          totalQuestions: Number(totalQuestions) || 1,
          accuracyPct: Number(accuracyPct) || 0,
          timeTakenSeconds: Number(timeTakenSeconds) || 0,
          topicBreakdownJson,
          answersJson,
        })
        .returning();
      res.json({ result: inserted[0] });
    } catch (err) {
      console.error('Failed to record test result:', err);
      res.status(500).json({ error: 'Failed to save test result.' });
    }
  });

  app.get('/api/ai/conversations', requireAuth, async (req: AuthRequest, res) => {
    try {
      const rows = await db
        .select()
        .from(aiConversations)
        .where(eq(aiConversations.userUid, req.user!.uid))
        .orderBy(desc(aiConversations.updatedAt));
      res.json({ conversations: rows });
    } catch (err) {
      console.error('Failed to load AI conversations:', err);
      res.status(500).json({ error: 'Failed to load AI conversations.' });
    }
  });

  // --- Protected Admin Dashboard Routes ---
  app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
    try {
      const [
        allArticles,
        allCategories,
        allQuestions,
        allPyqs,
        allSources,
        allVideos,
        allUsers,
        allVocab,
        allResults,
      ] = await Promise.all([
        db.select().from(articles).orderBy(desc(articles.id)),
        db.select().from(categories).orderBy(categories.sortOrder),
        db.select().from(questions).orderBy(desc(questions.id)),
        db.select().from(pyqs).orderBy(desc(pyqs.id)),
        db.select().from(newsSources),
        db.select().from(videos).orderBy(desc(videos.id)),
        db.select().from(users).orderBy(desc(users.createdAt)),
        db.select().from(vocabularyWords).orderBy(desc(vocabularyWords.id)),
        db.select().from(results),
      ]);

      const articleCountByCategory: Record<string, number> = {};
      for (const a of allArticles) {
        articleCountByCategory[a.categorySlug] =
          (articleCountByCategory[a.categorySlug] || 0) + 1;
      }

      res.json({
        articles: allArticles,
        categories: allCategories,
        questions: allQuestions,
        pyqs: allPyqs,
        sources: allSources,
        videos: allVideos,
        users: allUsers,
        vocabulary: allVocab,
        analytics: {
          totalArticles: allArticles.length,
          publishedArticles: allArticles.filter((a) => a.status === 'published').length,
          pendingArticles: allArticles.filter((a) => a.status === 'pending_approval').length,
          totalQuestions: allQuestions.length,
          pendingQuestions: allQuestions.filter((q) => q.status === 'pending_approval').length,
          totalPyqs: allPyqs.length,
          totalUsers: allUsers.length,
          totalVocab: allVocab.length,
          totalMockAttempts: allResults.length,
          articleCountByCategory,
        },
      });
    } catch (err) {
      console.error('Admin overview failed:', err);
      res.status(500).json({ error: 'Failed to load admin dashboard data.' });
    }
  });

  app.post('/api/admin/categories', requireAdmin, async (req, res) => {
    try {
      const { slug, name, description, sortOrder = 10 } = req.body ?? {};
      if (!slug || !name) {
        return res.status(400).json({ error: 'Category slug and name are required.' });
      }
      const inserted = await db
        .insert(categories)
        .values({
          slug: slugify(String(slug)),
          name: String(name),
          description: String(description || name),
          sortOrder: Number(sortOrder) || 10,
        })
        .onConflictDoUpdate({
          target: categories.slug,
          set: { name: String(name), description: String(description || name) },
        })
        .returning();
      res.json({ category: inserted[0] });
    } catch (err) {
      console.error('Save category failed:', err);
      res.status(500).json({ error: 'Failed to save category.' });
    }
  });

  app.post('/api/admin/articles', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const body = req.body ?? {};
      const title = String(body.title || '').trim();
      if (!title) return res.status(400).json({ error: 'Article title is required.' });

      const imageUrl = String(body.imageUrl || '').trim();
      if (imageUrl && !/^https?:\/\//i.test(imageUrl) && !imageUrl.startsWith('/')) {
        return res.status(400).json({ error: 'Image URL must start with https:// or /.' });
      }

      const slug = `${slugify(title)}-${Date.now().toString(36).slice(-4)}`;
      const inserted = await db
        .insert(articles)
        .values({
          slug,
          title,
          categorySlug: String(body.categorySlug || 'polity'),
          publishedDate: String(body.publishedDate || new Date().toISOString().slice(0, 10)),
          scheduledFor: body.scheduledFor ? String(body.scheduledFor) : null,
          status: String(body.status || 'pending_approval'),
          sourceName: String(body.sourceName || 'Press Information Bureau (PIB)'),
          sourceUrl: String(body.sourceUrl || ''),
          isVerified: body.isVerified !== false,
          summaryJson: body.summaryJson || {
            what: title,
            where: 'India',
            when: new Date().toISOString().slice(0, 10),
            why: 'Relevant for competitive examination preparation.',
            authority: 'Government of India',
          },
          easyExplanation: String(body.easyExplanation || title),
          deepExplanation: String(body.deepExplanation || title),
          importantFactsJson: body.importantFactsJson || {
            dates: [],
            locations: [],
            organizations: [],
            constitutionalArticles: [],
            numbers: [],
            reportsAndIndexes: [],
            schemes: [],
          },
          diagramDataJson: body.diagramDataJson || {
            diagramType: 'flowchart',
            title: `${title} — Concept Flow`,
            subtitle: 'Structured overview',
            nodes: [{ step: '01', label: 'Core Policy', detail: title }],
          },
          learningTricksJson: Array.isArray(body.learningTricksJson)
            ? body.learningTricksJson
            : [],
          examConnection: String(body.examConnection || 'UPSC Prelims & Mains GS'),
          quickRevisionJson: Array.isArray(body.quickRevisionJson)
            ? body.quickRevisionJson
            : [title],
          imageUrl,
          authorUid: req.user!.uid,
        })
        .returning();
      res.json({ article: inserted[0] });
    } catch (err) {
      console.error('Create article failed:', err);
      res.status(500).json({ error: 'Failed to create article.' });
    }
  });

  app.patch('/api/admin/articles/:id', requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const body = req.body ?? {};
      const updated = await db
        .update(articles)
        .set({
          ...(body.status ? { status: String(body.status) } : {}),
          ...(body.title ? { title: String(body.title) } : {}),
          ...(body.categorySlug ? { categorySlug: String(body.categorySlug) } : {}),
          ...(body.easyExplanation ? { easyExplanation: String(body.easyExplanation) } : {}),
          ...(body.deepExplanation ? { deepExplanation: String(body.deepExplanation) } : {}),
          ...(body.imageUrl !== undefined ? { imageUrl: String(body.imageUrl) } : {}),
          ...(body.scheduledFor !== undefined
            ? { scheduledFor: body.scheduledFor ? String(body.scheduledFor) : null }
            : {}),
          updatedAt: new Date(),
        })
        .where(eq(articles.id, id))
        .returning();
      res.json({ article: updated[0] });
    } catch (err) {
      console.error('Update article failed:', err);
      res.status(500).json({ error: 'Failed to update article.' });
    }
  });

  app.delete('/api/admin/articles/:id', requireAdmin, async (req, res) => {
    try {
      await db.delete(articles).where(eq(articles.id, Number(req.params.id)));
      res.json({ ok: true });
    } catch (err) {
      console.error('Delete article failed:', err);
      res.status(500).json({ error: 'Failed to delete article.' });
    }
  });

  app.post('/api/admin/pyqs', requireAdmin, async (req, res) => {
    try {
      const body = req.body ?? {};
      const inserted = await db
        .insert(pyqs)
        .values({
          examName: String(body.examName || 'UPSC'),
          paperType: body.paperType === 'Mains' ? 'Mains' : 'Prelims',
          gsPaper: String(body.gsPaper || (body.paperType === 'Mains' ? 'GS2' : 'Prelims GS')),
          year: Number(body.year) || 2025,
          subject: String(body.subject || 'Polity'),
          topic: String(body.topic || 'General Studies'),
          questionText: String(body.questionText || ''),
          statementsJson: Array.isArray(body.statementsJson) ? body.statementsJson : [],
          optionsJson: Array.isArray(body.optionsJson) ? body.optionsJson : [],
          correctIndex: Number(body.correctIndex) || 0,
          explanation: String(body.explanation || ''),
          isRepeated: Boolean(body.isRepeated),
          repeatedYearsJson: Array.isArray(body.repeatedYearsJson)
            ? body.repeatedYearsJson
            : [],
          verifiedSource: String(body.verifiedSource || 'Official Question Paper'),
        })
        .returning();
      res.json({ pyq: inserted[0] });
    } catch (err) {
      console.error('Add PYQ failed:', err);
      res.status(500).json({ error: 'Failed to add verified PYQ.' });
    }
  });

  app.patch('/api/admin/questions/:id', requireAdmin, async (req, res) => {
    try {
      const updated = await db
        .update(questions)
        .set({ status: String(req.body?.status || 'published') })
        .where(eq(questions.id, Number(req.params.id)))
        .returning();
      res.json({ question: updated[0] });
    } catch (err) {
      console.error('Update question failed:', err);
      res.status(500).json({ error: 'Failed to update question status.' });
    }
  });

  app.delete('/api/admin/questions/:id', requireAdmin, async (req, res) => {
    try {
      await db.delete(questions).where(eq(questions.id, Number(req.params.id)));
      res.json({ ok: true });
    } catch (err) {
      console.error('Delete question failed:', err);
      res.status(500).json({ error: 'Failed to delete question.' });
    }
  });

  // Admin Weekly Vocabulary management + AI generation (queued pending approval)
  app.post('/api/admin/vocabulary', requireAdmin, async (req, res) => {
    try {
      const body = req.body ?? {};
      if (!body.word || !body.simpleMeaning) {
        return res.status(400).json({ error: 'Word and simpleMeaning are required.' });
      }
      const inserted = await db
        .insert(vocabularyWords)
        .values({
          weekLabel: String(body.weekLabel || 'Week 2 · Dec 2026'),
          word: String(body.word).trim(),
          partOfSpeech: String(body.partOfSpeech || 'Noun'),
          simpleMeaning: String(body.simpleMeaning),
          hindiMeaning: String(body.hindiMeaning || ''),
          synonymsJson: Array.isArray(body.synonymsJson) ? body.synonymsJson.map(String) : [],
          antonymsJson: Array.isArray(body.antonymsJson) ? body.antonymsJson.map(String) : [],
          exampleSentence: String(body.exampleSentence || ''),
          dailyUsageNote: String(body.dailyUsageNote || ''),
          quizQuestion: String(body.quizQuestion || `Choose the meaning of ${body.word}:`),
          quizOptionsJson: Array.isArray(body.quizOptionsJson)
            ? body.quizOptionsJson.map(String)
            : [String(body.simpleMeaning), 'Opposite', 'Unrelated', 'None'],
          quizCorrectIndex: Number(body.quizCorrectIndex) || 0,
          isPublished: body.isPublished !== false,
        })
        .returning();
      res.json({ word: inserted[0] });
    } catch (err) {
      console.error('Add vocabulary failed:', err);
      res.status(500).json({ error: 'Failed to save vocabulary word.' });
    }
  });

  app.post('/api/admin/vocabulary/generate', requireAdmin, async (req, res) => {
    try {
      const weekLabel = String(req.body?.weekLabel || 'Week 3 · Dec 2026');
      const items = await generateWeeklyVocabularyItems(weekLabel, 3);
      const inserted = await db.insert(vocabularyWords).values(items).returning();
      res.json({ words: inserted });
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.patch('/api/admin/vocabulary/:id', requireAdmin, async (req, res) => {
    try {
      const updated = await db
        .update(vocabularyWords)
        .set({ isPublished: Boolean(req.body?.isPublished) })
        .where(eq(vocabularyWords.id, Number(req.params.id)))
        .returning();
      res.json({ word: updated[0] });
    } catch (err) {
      console.error('Update vocabulary failed:', err);
      res.status(500).json({ error: 'Failed to update vocabulary word.' });
    }
  });

  app.delete('/api/admin/vocabulary/:id', requireAdmin, async (req, res) => {
    try {
      await db.delete(vocabularyWords).where(eq(vocabularyWords.id, Number(req.params.id)));
      res.json({ ok: true });
    } catch (err) {
      console.error('Delete vocabulary failed:', err);
      res.status(500).json({ error: 'Failed to delete vocabulary word.' });
    }
  });

  app.post('/api/admin/sources', requireAdmin, async (req, res) => {
    try {
      const { name, sourceType = 'Government', url, reliabilityNote = '' } = req.body ?? {};
      const inserted = await db
        .insert(newsSources)
        .values({
          name: String(name),
          sourceType: String(sourceType),
          url: String(url || ''),
          reliabilityNote: String(reliabilityNote || 'Verified source'),
          isActive: true,
        })
        .returning();
      res.json({ source: inserted[0] });
    } catch (err) {
      console.error('Add source failed:', err);
      res.status(500).json({ error: 'Failed to add news source.' });
    }
  });

  app.post('/api/admin/videos', requireAdmin, async (req, res) => {
    try {
      const {
        youtubeVideoId,
        title,
        topic = 'Current Affairs',
        categorySlug = 'economy',
        description = '',
      } = req.body ?? {};
      const inserted = await db
        .insert(videos)
        .values({
          youtubeVideoId: String(youtubeVideoId).trim(),
          title: String(title).trim(),
          topic: String(topic),
          categorySlug: String(categorySlug),
          description: String(description),
          publishedAt: new Date().toISOString().slice(0, 10),
          isFeatured: false,
        })
        .returning();
      res.json({ video: inserted[0] });
    } catch (err) {
      console.error('Add video failed:', err);
      res.status(500).json({ error: 'Failed to add YouTube video.' });
    }
  });

  app.patch('/api/admin/users/:id', requireAdmin, async (req, res) => {
    try {
      const role = req.body?.role === 'admin' ? 'admin' : 'student';
      const updated = await db
        .update(users)
        .set({ role })
        .where(eq(users.id, Number(req.params.id)))
        .returning();
      res.json({ user: updated[0] });
    } catch (err) {
      console.error('Update user role failed:', err);
      res.status(500).json({ error: 'Failed to update user role.' });
    }
  });

  // Automated Daily Update Pipeline (RSS Fetch -> Exam Filter -> Categorize -> Gemini Structure -> Pending Admin Approval)
  app.post('/api/admin/pipeline/run', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const rssUrl =
        'https://news.google.com/rss/search?q=India+PIB+OR+RBI+OR+ISRO+OR+Parliament+OR+Ramsar+when:3d&hl=en-IN&gl=IN&ceid=IN:en';
      const rssRes = await fetch(rssUrl, {
        headers: { 'User-Agent': 'IASClassroomPipeline/1.0' },
        signal: AbortSignal.timeout(8000),
      });
      if (!rssRes.ok) {
        throw new Error(`RSS feed returned ${rssRes.status}`);
      }
      const xml = await rssRes.text();
      const rawItems = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];
      const createdArticles = [];

      for (const item of rawItems) {
        if (createdArticles.length >= 2) break;
        const rawTitle = decodeXmlEntities(item.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '');
        const sourceName =
          decodeXmlEntities(item.match(/<source[^>]*>([\s\S]*?)<\/source>/)?.[1] ?? '') ||
          'Verified RSS';
        const link = decodeXmlEntities(item.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? '');
        const cleanTitle = rawTitle.endsWith(` - ${sourceName}`)
          ? rawTitle.slice(0, -(` - ${sourceName}`.length)).trim()
          : rawTitle;

        if (!cleanTitle || !isExamRelevantHeadline(cleanTitle)) continue;

        const slugBase = slugify(cleanTitle);
        const existing = await db
          .select({ id: articles.id })
          .from(articles)
          .where(ilike(articles.slug, `${slugBase}%`))
          .limit(1);
        if (existing.length > 0) continue;

        const categorySlug = classifySubjectSlug(cleanTitle);
        const today = new Date().toISOString().slice(0, 10);

        const generated = await generateArticleModuleFromHeadline({
          headline: cleanTitle,
          sourceName,
          sourceUrl: link,
          publishedDate: today,
          categorySlug,
        });

        const inserted = await db
          .insert(articles)
          .values({
            slug: `${slugBase}-${Date.now().toString(36).slice(-4)}`,
            title: String(generated.title || cleanTitle),
            categorySlug,
            publishedDate: today,
            status: 'pending_approval',
            sourceName,
            sourceUrl: link,
            isVerified: true,
            summaryJson: generated.summaryJson,
            easyExplanation: String(generated.easyExplanation),
            deepExplanation: String(generated.deepExplanation),
            deepInsightsJson: generated.deepInsightsJson,
            prelimsMainsJson: generated.prelimsMainsJson,
            relatedTopicsJson: generated.relatedTopicsJson || [],
            importantFactsJson: generated.importantFactsJson,
            diagramDataJson: generated.diagramDataJson,
            learningTricksJson: generated.learningTricksJson,
            examConnection: String(generated.examConnection),
            quickRevisionJson: generated.quickRevisionJson,
            authorUid: req.user!.uid,
          })
          .returning();

        if (inserted[0]) {
          createdArticles.push(inserted[0]);
        }
      }

      res.json({
        queuedCount: createdArticles.length,
        articles: createdArticles,
      });
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      console.error('Automated daily pipeline failed:', message);
      res.status(status).json({ error: message });
    }
  });

  // Vite middleware in dev, dist static in prod
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`IAS Classroom server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server error:', err);
  process.exit(1);
});
