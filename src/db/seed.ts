import { eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  articles,
  categories,
  mockTests,
  newsSources,
  pyqs,
  questions,
  videos,
  vocabularyWords,
} from './schema.ts';
import {
  SEED_ARTICLES,
  SEED_CATEGORIES,
  SEED_EXTRA_PYQS,
  SEED_EXTRA_QUESTIONS,
  SEED_MOCK_TESTS,
  SEED_PYQS,
  SEED_QUESTIONS,
  SEED_SCIENCE_TECH_ARTICLES,
  SEED_SOURCES,
  SEED_VOCABULARY,
} from './seedData.ts';

let seedPromise: Promise<void> | null = null;

export const PROF_SP_GOYAL_CHANNEL_ID = 'UCtii5ZGLIxc6uU14voXh7Aw';

export function decodeXmlText(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function mapVideoCategory(title: string): string {
  const lower = title.toLowerCase();
  if (/(econom|budget|rbi|bank|gdp|fiscal|tax|trade)/.test(lower)) return 'economy';
  if (/(ai |artificial intelligence|quantum|semiconductor|biotech|isro|space|spadex|gaganyaan|science|tech)/.test(lower)) {
    return 'science-tech';
  }
  if (/(polity|parliament|supreme court|constitut|bill|act|election)/.test(lower)) return 'polity';
  if (/(geograph|river|monsoon|map|border|sea|mountain)/.test(lower)) return 'geography';
  if (/(histor|culture|heritage|ancient|freedom|yearbook)/.test(lower)) return 'history';
  if (/(environ|climate|ramsar|wildlife|forest|carbon|ecology)/.test(lower)) return 'environment';
  if (/(defen|missile|army|navy|air force|drdo)/.test(lower)) return 'defence';
  return 'economy';
}

export async function syncYoutubeChannelVideos() {
  try {
    const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${PROF_SP_GOYAL_CHANNEL_ID}`;
    const res = await fetch(feedUrl, {
      headers: { 'User-Agent': 'IASClassroomPlatform/1.0' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return 0;

    const xml = await res.text();
    const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) ?? [];
    let syncedCount = 0;

    for (let i = 0; i < Math.min(entries.length, 15); i++) {
      const entry = entries[i];
      const videoId = entry.match(/<yt:videoId>([\s\S]*?)<\/yt:videoId>/)?.[1]?.trim();
      const rawTitle = entry.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '';
      const rawDesc = entry.match(/<media:description>([\s\S]*?)<\/media:description>/)?.[1] ?? '';
      const rawPub = entry.match(/<published>([\s\S]*?)<\/published>/)?.[1] ?? '';

      if (!videoId || !rawTitle) continue;
      const title = decodeXmlText(rawTitle);
      const description = decodeXmlText(rawDesc).slice(0, 320);
      const publishedAt = rawPub ? rawPub.slice(0, 10) : new Date().toISOString().slice(0, 10);
      const categorySlug = mapVideoCategory(title);

      await db
        .insert(videos)
        .values({
          youtubeVideoId: videoId,
          title,
          topic: categorySlug.charAt(0).toUpperCase() + categorySlug.slice(1),
          categorySlug,
          description,
          publishedAt,
          relatedArticleSlug: '',
          isFeatured: i === 0,
        })
        .onConflictDoUpdate({
          target: videos.youtubeVideoId,
          set: {
            title,
            description,
            publishedAt,
            categorySlug,
          },
        });
      syncedCount++;
    }
    return syncedCount;
  } catch (err) {
    console.error('YouTube feed sync warning:', err instanceof Error ? err.message : err);
    return 0;
  }
}

export async function ensureSeeded() {
  if (!seedPromise) {
    seedPromise = (async () => {
      try {
        // 1. Categories (ensure all 7 categories including science-tech exist)
        for (const cat of SEED_CATEGORIES) {
          await db
            .insert(categories)
            .values({ ...cat })
            .onConflictDoUpdate({
              target: categories.slug,
              set: {
                name: cat.name,
                description: cat.description,
                sortOrder: cat.sortOrder,
              },
            });
        }

        // 2. News Sources
        const srcCount = await db
          .select({ count: sql<number>`count(*)` })
          .from(newsSources);
        if (Number(srcCount[0]?.count ?? 0) === 0) {
          await db.insert(newsSources).values([...SEED_SOURCES]).onConflictDoNothing();
        }

        // 3. Articles (Base 6 + Science & Technology additions)
        const allSeedArticles = [...SEED_ARTICLES, ...SEED_SCIENCE_TECH_ARTICLES].map((a) => ({
          ...a,
          diagramDataJson: {
            ...a.diagramDataJson,
            diagramType: a.diagramDataJson.diagramType as
              | 'flowchart'
              | 'timeline'
              | 'comparison'
              | 'cycle'
              | 'table',
          },
        }));
        await db.insert(articles).values(allSeedArticles).onConflictDoNothing();

        // 4. Verified PYQs (Prelims & Mains)
        const pyqCount = await db
          .select({ count: sql<number>`count(*)` })
          .from(pyqs);
        if (Number(pyqCount[0]?.count ?? 0) === 0) {
          await db.insert(pyqs).values([...SEED_PYQS, ...SEED_EXTRA_PYQS]);
        } else {
          const mainsPyqs = await db
            .select({ count: sql<number>`count(*)` })
            .from(pyqs)
            .where(eq(pyqs.paperType, 'Mains'));
          if (Number(mainsPyqs[0]?.count ?? 0) === 0) {
            await db.insert(pyqs).values(SEED_EXTRA_PYQS);
          }
        }

        // 5. Practice, Mains GS1-4, Essay & Normal Questions
        const allArticles = await db.select().from(articles);
        const slugToId = new Map(allArticles.map((a) => [a.slug, a.id]));

        const qCount = await db
          .select({ count: sql<number>`count(*)` })
          .from(questions);
        if (Number(qCount[0]?.count ?? 0) === 0) {
          const rows = [...SEED_QUESTIONS, ...SEED_EXTRA_QUESTIONS].map((q) => ({
            ...q,
            articleId: q.articleSlug ? slugToId.get(q.articleSlug) ?? null : null,
          }));
          await db.insert(questions).values(rows);
        } else {
          const mainsQs = await db
            .select({ count: sql<number>`count(*)` })
            .from(questions)
            .where(eq(questions.questionFormat, 'mains_gs3'));
          if (Number(mainsQs[0]?.count ?? 0) === 0) {
            const extraRows = SEED_EXTRA_QUESTIONS.map((q) => ({
              ...q,
              articleId: q.articleSlug ? slugToId.get(q.articleSlug) ?? null : null,
            }));
            await db.insert(questions).values(extraRows);
          }
        }

        // 6. Mock Tests
        const mockCount = await db
          .select({ count: sql<number>`count(*)` })
          .from(mockTests);
        if (Number(mockCount[0]?.count ?? 0) === 0) {
          await db.insert(mockTests).values(SEED_MOCK_TESTS);
        }

        // 7. Weekly English Vocabulary
        const vocabCount = await db
          .select({ count: sql<number>`count(*)` })
          .from(vocabularyWords);
        if (Number(vocabCount[0]?.count ?? 0) === 0) {
          await db.insert(vocabularyWords).values(SEED_VOCABULARY);
        }

        // 8. Real YouTube Videos from @IASClassroomwithProfSPGoyal
        const vidCount = await db
          .select({ count: sql<number>`count(*)` })
          .from(videos);
        if (Number(vidCount[0]?.count ?? 0) === 0) {
          await syncYoutubeChannelVideos();
        }
      } catch (err) {
        console.error('Database seeding failed:', err);
        seedPromise = null;
        throw err;
      }
    })();
  }
  return seedPromise;
}
