import { and, desc, eq, gte, ilike, lte, sql } from 'drizzle-orm';
import { db } from '../db/index.ts';
import {
  articles,
  dailySyncRuns,
  mockTests,
  questions,
  vocabularyWords,
} from '../db/schema.ts';
import { syncYoutubeChannelVideos } from '../db/seed.ts';
import {
  generateArticleModuleFromHeadline,
  generateExamQuestionsFromContext,
  generateWeeklyVocabularyItems,
} from './aiService.ts';
import type { SubjectSlug } from '../types/platform.ts';

let activeSyncPromise: Promise<DailySyncSummary> | null = null;
let lastCheckedIstDate: string | null = null;

export interface DailySyncSummary {
  syncDate: string;
  skipped: boolean;
  status: 'completed' | 'partial';
  articlesPublished: number;
  scheduledPublished: number;
  questionsGenerated: number;
  mockTestsUpdated: number;
  videosSynced: number;
  vocabularyGenerated: number;
  summaryNote: string;
}

export function getIndiaDateString(date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function getCurrentWeekLabel(date = new Date()): string {
  const istStr = getIndiaDateString(date);
  const [yStr, mStr, dStr] = istStr.split('-');
  const day = Number(dStr) || 1;
  const weekNum = Math.min(5, Math.ceil(day / 7));
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  const monthIdx = Math.max(0, Math.min(11, (Number(mStr) || 1) - 1));
  return `Week ${weekNum} · ${monthNames[monthIdx]} ${yStr}`;
}

export function slugifyText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

export function decodeXmlEntities(text: string): string {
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

export function classifySubjectSlug(text: string): SubjectSlug {
  const lower = text.toLowerCase();
  if (/(rbi|gdp|inflation|repo|bank|sebi|budget|tax|fiscal|economy|trade|upi)/.test(lower)) {
    return 'economy';
  }
  if (
    /(ai |artificial intelligence|semiconductor|quantum|biotech|isro|space|spadex|gaganyaan|science|tech|digital)/.test(
      lower
    )
  ) {
    return 'science-tech';
  }
  if (
    /(supreme court|parliament|constitution|bill|amendment|election|polity|act|tribunal)/.test(
      lower
    )
  ) {
    return 'polity';
  }
  if (
    /(climate|forest|wildlife|tiger|wetland|ramsar|carbon|environment|pollution)/.test(
      lower
    )
  ) {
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

export function isExamRelevantHeadline(title: string): boolean {
  const lower = title.toLowerCase();
  const excluded =
    /(bollywood|cricket|ipl|celebrity|horoscope|astrology|box office|gossip|wedding|bigg boss|trailer)/;
  if (excluded.test(lower)) return false;
  return true;
}

export async function runAutomaticDailyPlatformUpdate(options?: {
  force?: boolean;
  triggeredBy?: 'scheduler' | 'request' | 'admin';
  autoPublishNews?: boolean;
}): Promise<DailySyncSummary> {
  if (activeSyncPromise) {
    return activeSyncPromise;
  }

  const runPromise: Promise<DailySyncSummary> = (async (): Promise<DailySyncSummary> => {
    const todayIst = getIndiaDateString();
    const force = Boolean(options?.force);
    const triggeredBy = options?.triggeredBy ?? 'scheduler';
    const autoPublishNews = options?.autoPublishNews !== false;

    const existingRun = await db
      .select()
      .from(dailySyncRuns)
      .where(eq(dailySyncRuns.syncDate, todayIst))
      .limit(1);

    if (!force && existingRun.length > 0 && existingRun[0].status === 'completed') {
      lastCheckedIstDate = todayIst;
      return {
        syncDate: todayIst,
        skipped: true,
        status: 'completed',
        articlesPublished: existingRun[0].articlesPublished,
        scheduledPublished: existingRun[0].scheduledPublished,
        questionsGenerated: existingRun[0].questionsGenerated,
        mockTestsUpdated: existingRun[0].mockTestsUpdated,
        videosSynced: existingRun[0].videosSynced,
        vocabularyGenerated: existingRun[0].vocabularyGenerated,
        summaryNote: existingRun[0].summaryNote || 'Already synced today.',
      };
    }

    await db
      .insert(dailySyncRuns)
      .values({
        syncDate: todayIst,
        status: 'running',
        triggeredBy,
        summaryNote: 'Running daily platform update...',
      })
      .onConflictDoUpdate({
        target: dailySyncRuns.syncDate,
        set: {
          status: 'running',
          triggeredBy,
          ranAt: new Date(),
        },
      });

    let scheduledPublished = 0;
    let articlesPublished = 0;
    let questionsGenerated = 0;
    let mockTestsUpdated = 0;
    let videosSynced = 0;
    let vocabularyGenerated = 0;
    const notes: string[] = [];
    let hadError = false;

    // 1. Auto-publish any scheduled draft articles whose date has arrived
    try {
      const promoted = await db
        .update(articles)
        .set({
          status: 'published',
          publishedDate: todayIst,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(articles.status, 'draft'),
            lte(articles.scheduledFor, todayIst)
          )
        )
        .returning({ id: articles.id });
      scheduledPublished = promoted.length;
      if (scheduledPublished > 0) {
        notes.push(`Published ${scheduledPublished} scheduled article(s)`);
      }
    } catch (err) {
      hadError = true;
      notes.push(
        `Scheduled publish skipped: ${err instanceof Error ? err.message : 'error'}`
      );
    }

    // 2. Fetch latest verified Indian current affairs RSS & structure daily articles
    try {
      const todayExistingArticles = await db
        .select({ id: articles.id })
        .from(articles)
        .where(
          and(
            eq(articles.publishedDate, todayIst),
            eq(articles.status, 'published')
          )
        );

      const targetPerDay = force ? 2 : 1;
      const shouldFetchNews = force || todayExistingArticles.length < 3;

      if (shouldFetchNews) {
        const rssUrl =
          'https://news.google.com/rss/search?q=India+PIB+OR+RBI+OR+ISRO+OR+Parliament+OR+Ramsar+when:2d&hl=en-IN&gl=IN&ceid=IN:en';
        const rssRes = await fetch(rssUrl, {
          headers: { 'User-Agent': 'IASClassroomAutoSync/1.0' },
          signal: AbortSignal.timeout(8000),
        });
        if (rssRes.ok) {
          const xml = await rssRes.text();
          const rawItems = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];

          for (const item of rawItems) {
            if (articlesPublished >= targetPerDay) break;
            const rawTitle = decodeXmlEntities(
              item.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ''
            );
            const sourceName =
              decodeXmlEntities(
                item.match(/<source[^>]*>([\s\S]*?)<\/source>/)?.[1] ?? ''
              ) || 'Verified RSS';
            const link = decodeXmlEntities(
              item.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? ''
            );
            const cleanTitle = rawTitle.endsWith(` - ${sourceName}`)
              ? rawTitle.slice(0, -(` - ${sourceName}`.length)).trim()
              : rawTitle;

            if (!cleanTitle || !isExamRelevantHeadline(cleanTitle)) continue;

            const slugBase = slugifyText(cleanTitle);
            if (!slugBase) continue;
            const duplicate = await db
              .select({ id: articles.id })
              .from(articles)
              .where(ilike(articles.slug, `${slugBase}%`))
              .limit(1);
            if (duplicate.length > 0) continue;

            const categorySlug = classifySubjectSlug(cleanTitle);
            const generated = await generateArticleModuleFromHeadline({
              headline: cleanTitle,
              sourceName,
              sourceUrl: link,
              publishedDate: todayIst,
              categorySlug,
            });

            await db.insert(articles).values({
              slug: `${slugBase}-${Date.now().toString(36).slice(-4)}`,
              title: String(generated.title || cleanTitle),
              categorySlug,
              publishedDate: todayIst,
              status: autoPublishNews ? 'published' : 'pending_approval',
              sourceName,
              sourceUrl: link,
              isVerified: true,
              editorialNote:
                'Daily automated current-affairs update structured from primary verified feed; editable anytime in Admin Console.',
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
              authorUid: 'auto-daily-updater',
            });
            articlesPublished += 1;
          }
        }
      }
      if (articlesPublished > 0) {
        notes.push(`Published ${articlesPublished} new daily news lesson(s)`);
      }
    } catch (err) {
      hadError = true;
      notes.push(
        `News RSS sync warning: ${err instanceof Error ? err.message.slice(0, 120) : 'error'}`
      );
    }

    // 3. Daily Practice & Expected Questions Refresh
    try {
      const todayMidnight = new Date(`${todayIst}T00:00:00+05:30`);
      const recentQuestions = await db
        .select({ id: questions.id })
        .from(questions)
        .where(
          and(
            eq(questions.status, 'published'),
            gte(questions.createdAt, todayMidnight)
          )
        );

      if (force || recentQuestions.length < 3) {
        const latestArticles = await db
          .select()
          .from(articles)
          .where(eq(articles.status, 'published'))
          .orderBy(desc(articles.publishedDate), desc(articles.id))
          .limit(2);

        const targetArt = latestArticles[0];
        if (targetArt) {
          const batch = await generateExamQuestionsFromContext({
            topicTitle: targetArt.title,
            contextText: `${targetArt.summaryJson.what}\n${targetArt.deepExplanation}\n${targetArt.examConnection}`,
            subject: targetArt.categorySlug,
            examTarget: 'UPSC',
            questionFormat: 'statement',
            cognitiveLevel: 'Analytical',
            count: 2,
            isExpected: true,
          });
          if (batch.length > 0) {
            await db.insert(questions).values(
              batch.map((q) => ({
                ...q,
                articleId: targetArt.id,
                articleSlug: targetArt.slug,
                status: 'published',
              }))
            );
            questionsGenerated += batch.length;
          }
        }
      }
      if (questionsGenerated > 0) {
        notes.push(`Added ${questionsGenerated} daily expected practice question(s)`);
      }
    } catch (err) {
      hadError = true;
      notes.push(
        `Daily questions warning: ${err instanceof Error ? err.message.slice(0, 120) : 'error'}`
      );
    }

    // 4. Refresh Today's Daily 10Q Current Affairs Mock Test
    try {
      const dailyTitle = `Daily Current Affairs 10Q Quiz (${todayIst})`;
      const existingDailyMock = await db
        .select({ id: mockTests.id })
        .from(mockTests)
        .where(eq(mockTests.title, dailyTitle))
        .limit(1);

      const latestMcqs = await db
        .select({ id: questions.id })
        .from(questions)
        .where(
          and(
            eq(questions.status, 'published'),
            sql`jsonb_array_length(${questions.optionsJson}) >= 4`
          )
        )
        .orderBy(desc(questions.id))
        .limit(10);

      const qIds = latestMcqs.map((q) => q.id);
      if (qIds.length > 0) {
        if (existingDailyMock.length === 0) {
          await db.insert(mockTests).values({
            title: dailyTitle,
            testType: 'daily_10',
            examTarget: 'UPSC',
            subject: 'Current Affairs',
            durationMinutes: 12,
            questionIdsJson: qIds,
            isPublished: true,
          });
          mockTestsUpdated = 1;
        } else {
          await db
            .update(mockTests)
            .set({ questionIdsJson: qIds, isPublished: true })
            .where(eq(mockTests.id, existingDailyMock[0].id));
          mockTestsUpdated = 1;
        }
        notes.push(`Refreshed ${dailyTitle}`);
      }
    } catch (err) {
      hadError = true;
      notes.push(
        `Daily mock test warning: ${err instanceof Error ? err.message.slice(0, 120) : 'error'}`
      );
    }

    // 5. Sync Latest YouTube Channel Lectures (@IASClassroomwithProfSPGoyal)
    try {
      videosSynced = await syncYoutubeChannelVideos();
      if (videosSynced > 0) {
        notes.push(`Synced ${videosSynced} YouTube lecture(s)`);
      }
    } catch (err) {
      hadError = true;
      notes.push(
        `YouTube sync warning: ${err instanceof Error ? err.message.slice(0, 120) : 'error'}`
      );
    }

    // 6. Weekly English Vocabulary Auto-Refresh (generates new cards on new week)
    try {
      const currentWeek = getCurrentWeekLabel();
      const existingWeekVocab = await db
        .select({ id: vocabularyWords.id })
        .from(vocabularyWords)
        .where(eq(vocabularyWords.weekLabel, currentWeek));

      if (existingWeekVocab.length === 0) {
        const items = await generateWeeklyVocabularyItems(currentWeek, 4);
        if (items.length > 0) {
          await db.insert(vocabularyWords).values(
            items.map((w) => ({
              ...w,
              isPublished: true,
            }))
          );
          vocabularyGenerated = items.length;
          notes.push(`Published ${vocabularyGenerated} words for ${currentWeek}`);
        }
      }
    } catch (err) {
      hadError = true;
      notes.push(
        `Vocabulary sync warning: ${err instanceof Error ? err.message.slice(0, 120) : 'error'}`
      );
    }

    const finalStatus: 'completed' | 'partial' = hadError ? 'partial' : 'completed';
    const summaryNote =
      notes.length > 0
        ? notes.join(' · ')
        : `All modules verified up-to-date for ${todayIst}.`;

    await db
      .update(dailySyncRuns)
      .set({
        status: finalStatus,
        articlesPublished,
        scheduledPublished,
        questionsGenerated,
        mockTestsUpdated,
        videosSynced,
        vocabularyGenerated,
        summaryNote,
        ranAt: new Date(),
      })
      .where(eq(dailySyncRuns.syncDate, todayIst));

    lastCheckedIstDate = todayIst;

    return {
      syncDate: todayIst,
      skipped: false,
      status: finalStatus,
      articlesPublished,
      scheduledPublished,
      questionsGenerated,
      mockTestsUpdated,
      videosSynced,
      vocabularyGenerated,
      summaryNote,
    };
  })().finally(() => {
    activeSyncPromise = null;
  });

  activeSyncPromise = runPromise;
  return runPromise;
}

export function triggerDailyUpdateIfNewDay() {
  const todayIst = getIndiaDateString();
  if (lastCheckedIstDate === todayIst || activeSyncPromise) {
    return;
  }
  runAutomaticDailyPlatformUpdate({ triggeredBy: 'request' }).catch((err) => {
    console.error('Background daily sync failed:', err);
  });
}
