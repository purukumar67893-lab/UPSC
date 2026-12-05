import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import {
  ALL_SUBJECTS,
  ALL_YEARS,
  CURATED_PYQ_BANK,
  OFFICIAL_PAPERS,
} from './src/data/pyqQuestions.ts';
import type {
  DailyNewsItem,
  ExamCategory,
  ExamSubject,
  ExamYear,
  GroundingSource,
  McqQuestion,
} from './src/types/exam.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Daily news cache keyed by "YYYY-MM-DD|examCategory"
const dailyNewsCache = new Map<
  string,
  {
    date: string;
    examCategory: ExamCategory;
    items: DailyNewsItem[];
    sources: GroundingSource[];
    updatedAt: string;
  }
>();

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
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
    .replace(/&nbsp;/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function classifySubject(text: string): ExamSubject {
  const lower = text.toLowerCase();
  if (/(rbi|gdp|inflation|repo|bank|sebi|budget|tax|fiscal|rupee|export|imf|economy|trade|bond|market)/.test(lower)) {
    return 'Economics';
  }
  if (/(isro|space|quantum|ai|biotech|vaccine|satellite|nuclear|missile|drdo|chip|semiconductor|cyber|tech|science)/.test(lower)) {
    return 'Science & Tech';
  }
  if (/(supreme court|parliament|constitution|bill|amendment|election|governor|cabinet|act|tribunal|judiciary|polity|lok sabha|rajya sabha)/.test(lower)) {
    return 'Polity';
  }
  if (/(climate|forest|wildlife|tiger|wetland|ramsar|carbon|emission|solar|hydrogen|cyclone|river|environment|pollution)/.test(lower)) {
    return 'Environment';
  }
  if (/(heritage|unesco|archaeolog|temple|ancient|history|museum|monument|freedom|dynasty)/.test(lower)) {
    return 'History';
  }
  if (/(monsoon|earthquake|himalaya|ocean|strait|border|island|glacier|geography|dam)/.test(lower)) {
    return 'Geography';
  }
  return 'Current Affairs';
}

function buildPrelimsAngle(subject: ExamSubject, examCategory: ExamCategory): string {
  const map: Record<ExamSubject, string> = {
    Economics: `Relevant for ${examCategory}: track institutional roles (RBI/SEBI/Finance Ministry), statutory mandates, and macroeconomic indicators.`,
    'Science & Tech': `Relevant for ${examCategory}: focus on working principles, launch vehicles/agencies, and real-world applications.`,
    Polity: `Relevant for ${examCategory}: link this development to Constitutional Articles, Parliamentary procedures, and recent Supreme Court rulings.`,
    Environment: `Relevant for ${examCategory}: note protected area locations, international conventions, and climate targets.`,
    History: `Relevant for ${examCategory}: note dynasties, cultural heritage sites, UNESCO tags, and historical timelines.`,
    Geography: `Relevant for ${examCategory}: map the exact region, river basins, strategic straits, or climatic phenomena.`,
    'Current Affairs': `Relevant for ${examCategory}: note key summits, indices, awards, bilateral agreements, and implementing ministries.`,
  };
  return map[subject];
}

function getRssUrlForCategory(category: ExamCategory): string {
  const queries: Record<ExamCategory, string> = {
    'All Exams': 'India RBI OR Parliament OR ISRO OR economy OR policy when:7d',
    'UPSC CSE': 'India Supreme Court OR Parliament OR PIB OR environment OR ISRO when:7d',
    'SSC CGL / CHSL': 'India awards OR appointments OR sports OR summit OR government scheme when:7d',
    'Banking (IBPS / SBI / RBI)': 'RBI OR SEBI OR monetary policy OR banking OR GDP inflation India when:7d',
    'State PCS': 'India state cabinet OR scheme OR heritage OR agriculture OR conservation when:7d',
    'Defence (CDS / NDA)': 'India DRDO OR Indian Army OR Indian Navy OR Air Force OR defence exercise when:7d',
    'Railways & Teaching': 'Indian Railways OR Vande Bharat OR NEP education OR UGC OR ISRO India when:7d',
  };
  const q = encodeURIComponent(queries[category] || queries['All Exams']);
  return `https://news.google.com/rss/search?q=${q}&hl=en-IN&gl=IN&ceid=IN:en`;
}

function parseRssItems(xml: string, examCategory: ExamCategory): {
  items: DailyNewsItem[];
  sources: GroundingSource[];
} {
  const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];
  const items: DailyNewsItem[] = [];
  const sources: GroundingSource[] = [];
  const seenTitles = new Set<string>();

  for (const rawItem of itemMatches) {
    if (items.length >= 8) break;

    const rawTitle = rawItem.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '';
    const rawLink = rawItem.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? '';
    const rawPubDate = rawItem.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] ?? '';
    const rawSource = rawItem.match(/<source[^>]*>([\s\S]*?)<\/source>/)?.[1] ?? '';
    const rawDesc = rawItem.match(/<description>([\s\S]*?)<\/description>/)?.[1] ?? '';

    const fullTitle = decodeXmlEntities(rawTitle);
    const sourceName = decodeXmlEntities(rawSource) || 'News Desk';
    const cleanTitle = fullTitle.endsWith(` - ${sourceName}`)
      ? fullTitle.slice(0, -(` - ${sourceName}`.length)).trim()
      : fullTitle;

    if (!cleanTitle || seenTitles.has(cleanTitle.toLowerCase())) continue;
    seenTitles.add(cleanTitle.toLowerCase());

    const link = decodeXmlEntities(rawLink);
    let publishedDate = getTodayDateString();
    if (rawPubDate) {
      const parsed = new Date(rawPubDate);
      if (!Number.isNaN(parsed.getTime())) {
        publishedDate = parsed.toISOString().slice(0, 10);
      }
    }

    const cleanDesc = decodeXmlEntities(rawDesc);
    const subject = classifySubject(`${cleanTitle} ${cleanDesc}`);
    const summary =
      cleanDesc && cleanDesc.length > cleanTitle.length + 12
        ? cleanDesc
        : `${cleanTitle}. Reported by ${sourceName} on ${publishedDate} — key current affairs development for ${examCategory} preparation.`;

    items.push({
      id: `rss-${publishedDate}-${items.length}-${Math.random().toString(36).slice(2, 6)}`,
      title: cleanTitle,
      summary,
      keyTakeaways: [
        `Category Relevance: ${examCategory} (${subject})`,
        `Reported Source: ${sourceName} (${publishedDate})`,
        'Tap "Practice MCQ from News" below to generate exam-style questions on this topic.',
      ],
      examCategory,
      subject,
      publishedDate,
      sourceName,
      sourceUrl: link || undefined,
      prelimsAngle: buildPrelimsAngle(subject, examCategory),
    });

    if (link) {
      sources.push({
        title: `${sourceName}: ${cleanTitle}`,
        uri: link,
      });
    }
  }

  return { items, sources };
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED') || raw.toLowerCase().includes('quota')) {
    return {
      status: 429,
      message:
        'Gemini API quota limit reached for your current key. Please wait a moment and retry, or select a billing-enabled API key in Settings > Secrets.',
    };
  }
  if (raw.includes('403') || raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 400,
      message:
        'Gemini API key is missing or invalid. Please check your GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  return {
    status: 500,
    message: raw || 'An unexpected AI generation error occurred.',
  };
}

async function generateWithFallback(
  ai: GoogleGenAI,
  params: Omit<Parameters<GoogleGenAI['models']['generateContent']>[0], 'model'>
) {
  try {
    return await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      ...params,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
      return await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: params.contents,
        config: {
          ...params.config,
          thinkingConfig: undefined,
        },
      });
    }
    throw err;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Serve public assets explicitly so /assets/aistudio/*.pdf always resolves in both dev and prod
  app.use(express.static(path.resolve(__dirname, 'public')));

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, date: getTodayDateString() });
  });

  // UPSC Prelims 2021-2026 & UnlockIAS-compatible Question Bank API
  const handleQuestionsQuery = (req: express.Request, res: express.Response) => {
    const yearsParam = String(req.query.years || '');
    const subjectsParam = String(req.query.subjects || '');
    const repeatedOnly = req.query.repeatedOnly === 'true';
    const examCategory = String(req.query.examCategory || 'All Exams');

    const selectedYears = yearsParam
      ? yearsParam
          .split(',')
          .map((y) => Number(y.trim()))
          .filter((y): y is ExamYear => (ALL_YEARS as readonly number[]).includes(y))
      : [...ALL_YEARS];

    const selectedSubjects = subjectsParam
      ? subjectsParam
          .split(',')
          .map((s) => s.trim())
          .filter((s): s is ExamSubject => (ALL_SUBJECTS as readonly string[]).includes(s))
      : [...ALL_SUBJECTS];

    const filtered = CURATED_PYQ_BANK.filter((q) => {
      const yearMatch =
        selectedYears.length === 0 ||
        selectedYears.includes(q.year) ||
        (q.repeatedYears?.some((ry) => selectedYears.includes(ry)) ?? false);
      const subjectMatch =
        selectedSubjects.length === 0 || selectedSubjects.includes(q.subject);
      const repeatedMatch = !repeatedOnly || q.isRepeated;
      const categoryMatch =
        examCategory === 'All Exams' ||
        q.examCategory === 'All Exams' ||
        q.examCategory === examCategory;

      return yearMatch && subjectMatch && repeatedMatch && categoryMatch;
    });

    res.json({
      count: filtered.length,
      years: selectedYears,
      subjects: selectedSubjects,
      repeatedOnly,
      questions: filtered,
      officialPapers: OFFICIAL_PAPERS,
    });
  };

  app.get('/api/questions', handleQuestionsQuery);
  app.get('/api/upsc-prelims-2026-gs-questions', handleQuestionsQuery);

  // Unlimited MCQ Generator using Gemini (with model fallback and clean quota error reporting)
  app.post('/api/questions/generate', async (req, res) => {
    try {
      const {
        years = [...ALL_YEARS],
        subjects = ['Economics', 'History', 'Science & Tech', 'Current Affairs'],
        examCategory = 'UPSC CSE',
        repeatedOnly = false,
        count = 5,
        excludeQuestions = [],
      } = req.body ?? {};

      const safeCount = Math.min(Math.max(Number(count) || 5, 1), 10);
      const yearList = Array.isArray(years) && years.length > 0 ? years : [...ALL_YEARS];
      const subjectList =
        Array.isArray(subjects) && subjects.length > 0 ? subjects : [...ALL_SUBJECTS];
      const recentStems = Array.isArray(excludeQuestions)
        ? excludeQuestions.slice(-15).join(' | ')
        : '';

      const ai = getAiClient();

      const prompt = `Generate ${safeCount} authentic, high-rigor multiple-choice questions (MCQs) for Indian competitive exams.
Target Exam Category: ${examCategory}
Selected Years Focus (2021-2026): ${yearList.join(', ')}
Selected Subjects: ${subjectList.join(', ')}
Mode: ${
        repeatedOnly
          ? 'REPEATED PYQ THEMES ONLY — every question MUST test a high-yield recurring concept that has appeared across multiple years between 2021 and 2026, and specify realistic repeatedYears and a clear repeatPatternNote.'
          : 'Mix of UPSC Prelims GS-style statement-based questions, conceptual MCQs, and current affairs.'
      }
${recentStems ? `Avoid duplicating these recent question stems: ${recentStems}` : ''}

Rules:
- Each question must have exactly 4 distinct options (do NOT prefix options with A., B., C., D.).
- Include "statements" array when using UPSC-style numbered statements ("1. ...", "2. ..."), or empty array [] for direct single-stem MCQs.
- "subject" MUST be one of: Economics, History, Science & Tech, Polity, Geography, Environment, Current Affairs.
- "year" MUST be one of the numbers: ${yearList.join(', ')}.
- Provide a crisp, factually accurate "explanation" citing constitutional articles, economic bodies, historical dates, or scientific mechanisms.`;

      const response = await generateWithFallback(ai, {
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                statements: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                correctIndex: { type: Type.INTEGER },
                explanation: { type: Type.STRING },
                subject: { type: Type.STRING },
                year: { type: Type.INTEGER },
                isRepeated: { type: Type.BOOLEAN },
                repeatedYears: {
                  type: Type.ARRAY,
                  items: { type: Type.INTEGER },
                },
                repeatPatternNote: { type: Type.STRING },
              },
              required: [
                'question',
                'options',
                'correctIndex',
                'explanation',
                'subject',
                'year',
                'isRepeated',
              ],
            },
          },
        },
      });

      const raw = JSON.parse((response.text ?? '[]').trim()) as Array<Record<string, unknown>>;

      const normalized: McqQuestion[] = raw
        .filter((item) => Array.isArray(item.options) && item.options.length === 4)
        .map((item, idx) => {
          const validSubject = (ALL_SUBJECTS as readonly string[]).includes(String(item.subject))
            ? (item.subject as ExamSubject)
            : (subjectList[idx % subjectList.length] as ExamSubject);

          const rawYear = Number(item.year);
          const validYear = (ALL_YEARS as readonly number[]).includes(rawYear)
            ? (rawYear as ExamYear)
            : (yearList[idx % yearList.length] as ExamYear);

          const rawCorrect = Number(item.correctIndex);
          const correctIndex = rawCorrect >= 0 && rawCorrect <= 3 ? rawCorrect : 0;

          const repeatedYears = Array.isArray(item.repeatedYears)
            ? item.repeatedYears
                .map(Number)
                .filter((y): y is ExamYear => (ALL_YEARS as readonly number[]).includes(y))
            : undefined;

          return {
            id: `ai-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
            question: String(item.question || ''),
            statements:
              Array.isArray(item.statements) && item.statements.length > 0
                ? item.statements.map(String)
                : undefined,
            options: [
              String((item.options as string[])[0]),
              String((item.options as string[])[1]),
              String((item.options as string[])[2]),
              String((item.options as string[])[3]),
            ],
            correctIndex,
            explanation: String(item.explanation || ''),
            subject: validSubject,
            year: validYear,
            examCategory: examCategory as ExamCategory,
            isRepeated: Boolean(item.isRepeated || repeatedOnly),
            repeatedYears:
              repeatedYears && repeatedYears.length > 0
                ? repeatedYears
                : item.isRepeated || repeatedOnly
                  ? [2022, validYear]
                  : undefined,
            repeatPatternNote: item.repeatPatternNote
              ? String(item.repeatPatternNote)
              : undefined,
            source: 'AI Unlimited',
          };
        });

      res.json({ questions: normalized });
    } catch (err: unknown) {
      const { status, message } = formatGeminiError(err);
      console.error('Error generating MCQs:', message);
      res.status(status).json({ error: message });
    }
  });

  // Live Daily Updated News via real RSS feeds for all exam categories (immune to AI quota limits)
  app.get('/api/news/daily', async (req, res) => {
    try {
      const examCategory = (String(req.query.examCategory || 'All Exams') as ExamCategory);
      const force = req.query.force === 'true';
      const today = getTodayDateString();
      const cacheKey = `${today}|${examCategory}`;

      if (!force && dailyNewsCache.has(cacheKey)) {
        return res.json(dailyNewsCache.get(cacheKey));
      }

      const rssUrl = getRssUrlForCategory(examCategory);
      const rssRes = await fetch(rssUrl, {
        headers: { 'User-Agent': 'ExamPulseGS/1.0' },
        signal: AbortSignal.timeout(8000),
      });

      if (!rssRes.ok) {
        throw new Error(`Daily news feed responded with status ${rssRes.status}`);
      }

      const xmlText = await rssRes.text();
      let { items, sources } = parseRssItems(xmlText, examCategory);

      // Secondary RSS fallback to The Hindu National feed if search feed returned empty
      if (items.length === 0) {
        const hinduRes = await fetch('https://www.thehindu.com/news/national/feeder/default.rss', {
          headers: { 'User-Agent': 'ExamPulseGS/1.0' },
          signal: AbortSignal.timeout(8000),
        });
        if (hinduRes.ok) {
          const hinduXml = await hinduRes.text();
          const parsedHindu = parseRssItems(hinduXml, examCategory);
          items = parsedHindu.items;
          sources = parsedHindu.sources;
        }
      }

      if (items.length === 0) {
        return res.status(502).json({
          error: 'Daily news feed returned no articles right now. Please tap Refresh Today\'s News.',
        });
      }

      const payload = {
        date: today,
        examCategory,
        items,
        sources: sources.slice(0, 8),
        updatedAt: new Date().toISOString(),
      };

      dailyNewsCache.set(cacheKey, payload);
      res.json(payload);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to fetch daily exam news.';
      console.error('Error fetching daily news:', message);
      res.status(502).json({ error: message });
    }
  });

  // Convert any News Item or Custom Current Affairs Topic into Exam-Grade MCQs
  app.post('/api/news/to-mcq', async (req, res) => {
    try {
      const {
        title,
        summary,
        keyTakeaways = [],
        examCategory = 'UPSC CSE',
        subject = 'Current Affairs',
        count = 4,
      } = req.body ?? {};

      if (!title && !summary) {
        return res.status(400).json({ error: 'News headline or summary is required.' });
      }

      const safeCount = Math.min(Math.max(Number(count) || 4, 1), 6);
      const ai = getAiClient();

      const prompt = `Convert the following current affairs news briefing into ${safeCount} exam-authentic MCQs tailored for ${examCategory} aspirants.

News Headline: ${title}
Summary: ${summary}
Key Facts: ${Array.isArray(keyTakeaways) ? keyTakeaways.join('; ') : ''}
Primary Subject: ${subject}

Requirements:
- Include both factual/policy questions and analytical statement-based MCQs matching ${examCategory} difficulty.
- Each MCQ must have 4 options (no "A.", "B." prefixes), 0-indexed correctIndex (0-3), and a detailed explanation linking the news to static GS concepts.
- Set year to 2026.`;

      const response = await generateWithFallback(ai, {
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                statements: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                correctIndex: { type: Type.INTEGER },
                explanation: { type: Type.STRING },
                subject: { type: Type.STRING },
                isRepeated: { type: Type.BOOLEAN },
                repeatPatternNote: { type: Type.STRING },
              },
              required: [
                'question',
                'options',
                'correctIndex',
                'explanation',
                'subject',
              ],
            },
          },
        },
      });

      const raw = JSON.parse((response.text ?? '[]').trim()) as Array<Record<string, unknown>>;

      const questions: McqQuestion[] = raw
        .filter((item) => Array.isArray(item.options) && item.options.length === 4)
        .map((item, idx) => {
          const validSubject = (ALL_SUBJECTS as readonly string[]).includes(String(item.subject))
            ? (item.subject as ExamSubject)
            : (subject as ExamSubject);
          const rawCorrect = Number(item.correctIndex);
          const correctIndex = rawCorrect >= 0 && rawCorrect <= 3 ? rawCorrect : 0;

          return {
            id: `news-mcq-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
            question: String(item.question || ''),
            statements:
              Array.isArray(item.statements) && item.statements.length > 0
                ? item.statements.map(String)
                : undefined,
            options: [
              String((item.options as string[])[0]),
              String((item.options as string[])[1]),
              String((item.options as string[])[2]),
              String((item.options as string[])[3]),
            ],
            correctIndex,
            explanation: String(item.explanation || ''),
            subject: validSubject,
            year: 2026,
            examCategory: examCategory as ExamCategory,
            isRepeated: Boolean(item.isRepeated),
            repeatPatternNote: item.repeatPatternNote
              ? String(item.repeatPatternNote)
              : undefined,
            source: 'Daily News MCQ',
            newsSourceTitle: String(title || 'Daily Current Affairs'),
          };
        });

      res.json({ questions });
    } catch (err: unknown) {
      const { status, message } = formatGeminiError(err);
      console.error('Error converting news to MCQ:', message);
      res.status(status).json({ error: message });
    }
  });

  // Vite middleware in development, static dist in production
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
    console.log(`ExamPulse GS server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server error:', err);
  process.exit(1);
});
