import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  ArticleRecord,
  CognitiveLevel,
  ExamTarget,
  QuestionFormat,
  SubjectSlug,
} from '../types/platform.ts';

let hydrogenCooldownUntil = 0;

function isTransientAiError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  const lower = msg.toLowerCase();
  return (
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('504') ||
    msg.includes('DEADLINE_EXCEEDED') ||
    msg.includes('NOT_FOUND') ||
    lower.includes('high demand') ||
    lower.includes('deadline') ||
    lower.includes('timeout') ||
    lower.includes('aborted') ||
    lower.includes('fetch failed')
  );
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 15000,
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();
  if (
    raw.includes('429') ||
    raw.includes('RESOURCE_EXHAUSTED') ||
    lower.includes('quota')
  ) {
    return {
      status: 429,
      message:
        'Gemini API quota limit reached for your current key. Please wait a moment and retry, or select a billing-enabled API key in Settings > Secrets.',
    };
  }
  if (
    raw.includes('504') ||
    raw.includes('DEADLINE_EXCEEDED') ||
    lower.includes('deadline') ||
    lower.includes('timeout')
  ) {
    return {
      status: 504,
      message:
        'The AI service took too long to respond under load. Please retry in a moment.',
    };
  }
  if (
    raw.includes('503') ||
    raw.includes('UNAVAILABLE') ||
    lower.includes('high demand')
  ) {
    return {
      status: 503,
      message:
        'The AI model is temporarily experiencing high demand. Please retry in a few seconds.',
    };
  }
  if (
    raw.includes('403') ||
    raw.includes('PERMISSION_DENIED') ||
    raw.includes('API_KEY_INVALID')
  ) {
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

export async function generateWithFallback(
  ai: GoogleGenAI,
  params: Omit<Parameters<GoogleGenAI['models']['generateContent']>[0], 'model'>
) {
  const attempts: Array<{ model: string; delayMs: number }> =
    Date.now() < hydrogenCooldownUntil
      ? [
          { model: 'gemini-3.5-flash-lite', delayMs: 0 },
          { model: 'gemini-3.5-flash-lite', delayMs: 700 },
          { model: 'gemini-3.5-flash-lite', delayMs: 1500 },
        ]
      : [
          { model: 'gemini-4-hydrogen', delayMs: 0 },
          { model: 'gemini-3.5-flash-lite', delayMs: 200 },
          { model: 'gemini-3.5-flash-lite', delayMs: 900 },
          { model: 'gemini-3.5-flash-lite', delayMs: 1800 },
        ];

  let lastErr: unknown;
  for (const step of attempts) {
    if (step.delayMs > 0) {
      await sleep(step.delayMs);
    }
    try {
      const config =
        step.model === 'gemini-4-hydrogen'
          ? params.config
          : { ...params.config, thinkingConfig: undefined };
      return await ai.models.generateContent({
        model: step.model,
        contents: params.contents,
        config,
      });
    } catch (err) {
      lastErr = err;
      if (step.model === 'gemini-4-hydrogen' && isTransientAiError(err)) {
        // Skip slow/overloaded primary model for 5 minutes so retries complete in ~2-3s
        hydrogenCooldownUntil = Date.now() + 5 * 60 * 1000;
      }
      if (!isTransientAiError(err)) {
        throw err;
      }
    }
  }
  throw lastErr;
}

export async function generateExamQuestionsFromContext(input: {
  topicTitle: string;
  contextText: string;
  subject: string;
  examTarget: ExamTarget;
  questionFormat: QuestionFormat;
  cognitiveLevel?: CognitiveLevel;
  count: number;
  isExpected?: boolean;
}) {
  const ai = getAiClient();
  const safeCount = Math.min(Math.max(input.count, 1), 4);

  const formatGuide: Record<QuestionFormat, string> = {
    mcq: 'Standard 4-option competitive exam MCQ with crisp factual/analytical stem.',
    statement:
      'UPSC Prelims style numbered statements ("1. ...", "2. ...", "3. ...") in the statements array and option combinations like "1 and 2 only".',
    match:
      'Match-the-following pairs ("A. ... — 1. ...", "B. ... — 2. ...") in the statements array and 4 pair combinations in options.',
    assertion_reason:
      'Assertion (A) and Reason (R) in statements array, with standard 4 Assertion-Reason options.',
    descriptive:
      'Normal conceptual/understanding question (Basic, Conceptual, Deep, or Analytical as taught by Prof. S. P. Goyal). Leave options array empty [] and provide a clear structured modelAnswer.',
    mains_gs1:
      'UPSC Mains GS Paper 1 (History, Culture, Society, Geography) descriptive question (150/250 words). Leave options array empty [] and provide a structured Introduction-Body-Conclusion modelAnswer.',
    mains_gs2:
      'UPSC Mains GS Paper 2 (Polity, Constitution, Governance, IR) descriptive question (150/250 words). Leave options array empty [] and provide a structured modelAnswer.',
    mains_gs3:
      'UPSC Mains GS Paper 3 (Economy, Science & Tech, Environment, Internal Security) descriptive question. Leave options array empty [] and provide a structured modelAnswer.',
    mains_gs4:
      'UPSC Mains GS Paper 4 (Ethics, Integrity & Aptitude) analytical/case question. Leave options array empty [] and provide a structured ethical framework modelAnswer.',
    essay:
      'UPSC Civil Services Essay theme (philosophical or socio-economic-tech). Leave options array empty [] and provide a comprehensive multi-dimensional Essay Outline in modelAnswer.',
  };

  const cognitiveNote = input.cognitiveLevel
    ? `Cognitive Depth: ${input.cognitiveLevel} level.`
    : '';

  const prompt = `You are a senior exam mentor at IAS Classroom (Prof. S. P. Goyal pedagogy).
Generate ${safeCount} authentic ${input.examTarget} practice questions based strictly on this verified topic and context.

Topic: ${input.topicTitle}
Subject: ${input.subject}
Format: ${input.questionFormat} (${formatGuide[input.questionFormat]})
${cognitiveNote}
Expected Question Mode: ${
    input.isExpected
      ? 'YES — explain why this topic has High/Medium/Low relevance for upcoming exams as an analytical practice prediction (never claim certainty).'
      : 'Standard practice drill'
  }

Verified Context:
${input.contextText.slice(0, 2800)}

Rules:
- Never label these newly generated questions as Previous Year Questions (PYQs).
- For MCQ/statement/match/assertion_reason, provide exactly 4 options (without "A.", "B." prefixes) and 0-indexed correctIndex (0..3).
- For descriptive, mains_gs1..4, and essay formats, leave optionsJson as [] and provide a concise structured modelAnswer.
- Keep explanation and wrongOptionsAnalysis crisp and exam-focused.
- Difficulty must be "Easy", "Medium", or "Hard".`;

  const response = await generateWithFallback(ai, {
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            questionText: { type: Type.STRING },
            statementsJson: { type: Type.ARRAY, items: { type: Type.STRING } },
            optionsJson: { type: Type.ARRAY, items: { type: Type.STRING } },
            correctIndex: { type: Type.INTEGER },
            explanation: { type: Type.STRING },
            wrongOptionsAnalysis: { type: Type.STRING },
            modelAnswer: { type: Type.STRING },
            difficulty: { type: Type.STRING },
            relevanceLevel: { type: Type.STRING },
            expectedReason: { type: Type.STRING },
          },
          required: ['questionText', 'explanation', 'difficulty'],
        },
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '[]').trim()) as Array<Record<string, unknown>>;
  return parsed.map((q) => ({
    examTarget: input.examTarget,
    questionFormat: input.questionFormat,
    cognitiveLevel: input.cognitiveLevel || 'Conceptual',
    difficulty:
      q.difficulty === 'Easy' || q.difficulty === 'Hard' ? q.difficulty : 'Medium',
    subject: input.subject,
    questionText: String(q.questionText || ''),
    statementsJson: Array.isArray(q.statementsJson) ? q.statementsJson.map(String) : [],
    optionsJson: Array.isArray(q.optionsJson) ? q.optionsJson.map(String).slice(0, 4) : [],
    correctIndex:
      typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex <= 3
        ? q.correctIndex
        : 0,
    explanation: String(q.explanation || ''),
    wrongOptionsAnalysis: String(q.wrongOptionsAnalysis || ''),
    modelAnswer: String(q.modelAnswer || ''),
    isExpected: Boolean(input.isExpected),
    relevanceLevel:
      q.relevanceLevel === 'Low' || q.relevanceLevel === 'Medium'
        ? q.relevanceLevel
        : 'High',
    expectedReason: input.isExpected
      ? String(
          q.expectedReason ||
            'Analytical practice prediction based on current policy relevance (not a guaranteed exam question).'
        )
      : '',
  }));
}

export async function runAiStudyAssistant(input: {
  question: string;
  article?: ArticleRecord | null;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  taskType?: string;
}) {
  const ai = getAiClient();

  const articleContext = input.article
    ? `PRIMARY VERIFIED ARTICLE CONTEXT:
Title: ${input.article.title}
Category: ${input.article.categorySlug}
Source: ${input.article.sourceName} (${input.article.publishedDate}) ${input.article.sourceUrl || ''}
Summary: What=${input.article.summaryJson.what}; Where=${input.article.summaryJson.where}; When=${input.article.summaryJson.when}; Why=${input.article.summaryJson.why}; Authority=${input.article.summaryJson.authority}
Easy Explanation: ${input.article.easyExplanation}
Deep Explanation: ${input.article.deepExplanation}
Important Facts: ${JSON.stringify(input.article.importantFactsJson)}
Exam Connection: ${input.article.examConnection}
Quick Revision: ${input.article.quickRevisionJson.join(' | ')}`
    : 'No single article locked — assist across UPSC, CDS, CAPF, AFCAT, and BPSC static + current affairs syllabus.';

  const systemInstruction = `You are the IAS Classroom Smart Study Assistant (inspired by Prof. S. P. Goyal's rigorous, concept-first exam pedagogy).
Rules:
1. Prioritize the website's verified article content provided below as your primary factual context.
2. Always include explicit Source Reference notes in factual answers (e.g. "Source: Reserve Bank of India (RBI) · 2026-12-08").
3. Distinguish clearly between verified primary facts and editorial/exam analysis.
4. NEVER invent fake previous-year questions (PYQs) or claim certainty about future examination questions.
5. Structure responses cleanly with readable headings and bullet points for UPSC, CDS, CAPF, AFCAT, and BPSC aspirants.

${articleContext}`;

  const historyTranscript = input.history
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'Student' : 'Assistant'}: ${m.content}`)
    .join('\n\n');

  const prompt = `${historyTranscript ? `Previous conversation:\n${historyTranscript}\n\n` : ''}${
    input.taskType ? `Requested Study Mode: ${input.taskType}\n` : ''
  }Student Question: ${input.question}`;

  const response = await generateWithFallback(ai, {
    contents: prompt,
    config: {
      systemInstruction,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });

  return (response.text ?? 'Unable to generate a response right now.').trim();
}

export async function generateArticleModuleFromHeadline(input: {
  headline: string;
  sourceName: string;
  sourceUrl: string;
  publishedDate: string;
  categorySlug: SubjectSlug;
}) {
  const ai = getAiClient();

  const prompt = `Transform this verified Indian current-affairs news item into a complete IAS Classroom learning article for UPSC, CDS, CAPF, AFCAT, and BPSC aspirants.
Headline: ${input.headline}
Source: ${input.sourceName}
Published Date: ${input.publishedDate}
Subject Category: ${input.categorySlug}

Rules:
- Stay strictly factual; do NOT invent statistics, fake constitutional articles, or fake events. If exact figures aren't in the headline, explain the verified statutory/institutional framework accurately.
- Provide BOTH a beginner-friendly Easy Mode explanation AND a rigorous Deep Concept Mode explanation connecting static syllabus topics.
- Provide deepInsightsJson (background, workingMechanism, examplesAndApplications, advantagesAndChallenges, governmentInitiatives, indiaPerspective, conclusion).
- Provide prelimsMainsJson (prelimsFocus, mainsFocus, gsPaper) and relatedTopicsJson (3 related syllabus topics).
- Provide structured Summary (what, where, when, why, authority), Important Facts arrays, Diagram Data (flowchart/timeline/table with 3-4 clear steps), 1-2 Mnemonics/Tricks, Static Exam Connection, and 4 Quick Revision bullets.`;

  const response = await generateWithFallback(ai, {
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          summaryJson: {
            type: Type.OBJECT,
            properties: {
              what: { type: Type.STRING },
              where: { type: Type.STRING },
              when: { type: Type.STRING },
              why: { type: Type.STRING },
              authority: { type: Type.STRING },
            },
            required: ['what', 'where', 'when', 'why', 'authority'],
          },
          easyExplanation: { type: Type.STRING },
          deepExplanation: { type: Type.STRING },
          deepInsightsJson: {
            type: Type.OBJECT,
            properties: {
              background: { type: Type.STRING },
              workingMechanism: { type: Type.STRING },
              examplesAndApplications: { type: Type.STRING },
              advantagesAndChallenges: { type: Type.STRING },
              governmentInitiatives: { type: Type.STRING },
              indiaPerspective: { type: Type.STRING },
              conclusion: { type: Type.STRING },
            },
            required: [
              'background',
              'workingMechanism',
              'examplesAndApplications',
              'advantagesAndChallenges',
              'governmentInitiatives',
              'indiaPerspective',
              'conclusion',
            ],
          },
          prelimsMainsJson: {
            type: Type.OBJECT,
            properties: {
              prelimsFocus: { type: Type.STRING },
              mainsFocus: { type: Type.STRING },
              gsPaper: { type: Type.STRING },
            },
            required: ['prelimsFocus', 'mainsFocus', 'gsPaper'],
          },
          relatedTopicsJson: { type: Type.ARRAY, items: { type: Type.STRING } },
          importantFactsJson: {
            type: Type.OBJECT,
            properties: {
              dates: { type: Type.ARRAY, items: { type: Type.STRING } },
              locations: { type: Type.ARRAY, items: { type: Type.STRING } },
              organizations: { type: Type.ARRAY, items: { type: Type.STRING } },
              constitutionalArticles: { type: Type.ARRAY, items: { type: Type.STRING } },
              numbers: { type: Type.ARRAY, items: { type: Type.STRING } },
              reportsAndIndexes: { type: Type.ARRAY, items: { type: Type.STRING } },
              schemes: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: [
              'dates',
              'locations',
              'organizations',
              'constitutionalArticles',
              'numbers',
              'reportsAndIndexes',
              'schemes',
            ],
          },
          diagramDataJson: {
            type: Type.OBJECT,
            properties: {
              diagramType: { type: Type.STRING },
              title: { type: Type.STRING },
              subtitle: { type: Type.STRING },
              nodes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    step: { type: Type.STRING },
                    label: { type: Type.STRING },
                    detail: { type: Type.STRING },
                  },
                  required: ['step', 'label', 'detail'],
                },
              },
            },
            required: ['diagramType', 'title', 'subtitle', 'nodes'],
          },
          learningTricksJson: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                mnemonic: { type: Type.STRING },
                explanation: { type: Type.STRING },
              },
              required: ['title', 'mnemonic', 'explanation'],
            },
          },
          examConnection: { type: Type.STRING },
          quickRevisionJson: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: [
          'title',
          'summaryJson',
          'easyExplanation',
          'deepExplanation',
          'deepInsightsJson',
          'prelimsMainsJson',
          'relatedTopicsJson',
          'importantFactsJson',
          'diagramDataJson',
          'learningTricksJson',
          'examConnection',
          'quickRevisionJson',
        ],
      },
    },
  });

  return JSON.parse((response.text ?? '{}').trim());
}

export async function generateWeeklyVocabularyItems(weekLabel: string, count = 4) {
  const ai = getAiClient();
  const safeCount = Math.min(Math.max(count, 1), 6);

  const prompt = `Generate ${safeCount} high-value UPSC / CDS / CAPF / Essay English vocabulary words for the weekly deck "${weekLabel}".
For each word provide:
- word (single English word useful in governance/editorials/Mains)
- partOfSpeech
- simpleMeaning (clear simple English)
- hindiMeaning (accurate Devanagari Hindi meaning)
- synonymsJson (3-4 words)
- antonymsJson (2-3 words)
- exampleSentence (Indian current affairs / UPSC context)
- dailyUsageNote (where/how to apply in exams or daily speech)
- quizQuestion (short 4-option MCQ testing this word)
- quizOptionsJson (4 clean options)
- quizCorrectIndex (0..3)`;

  const response = await generateWithFallback(ai, {
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            word: { type: Type.STRING },
            partOfSpeech: { type: Type.STRING },
            simpleMeaning: { type: Type.STRING },
            hindiMeaning: { type: Type.STRING },
            synonymsJson: { type: Type.ARRAY, items: { type: Type.STRING } },
            antonymsJson: { type: Type.ARRAY, items: { type: Type.STRING } },
            exampleSentence: { type: Type.STRING },
            dailyUsageNote: { type: Type.STRING },
            quizQuestion: { type: Type.STRING },
            quizOptionsJson: { type: Type.ARRAY, items: { type: Type.STRING } },
            quizCorrectIndex: { type: Type.INTEGER },
          },
          required: [
            'word',
            'partOfSpeech',
            'simpleMeaning',
            'hindiMeaning',
            'synonymsJson',
            'antonymsJson',
            'exampleSentence',
            'dailyUsageNote',
            'quizQuestion',
            'quizOptionsJson',
            'quizCorrectIndex',
          ],
        },
      },
    },
  });

  const rows = JSON.parse((response.text ?? '[]').trim()) as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    weekLabel,
    word: String(r.word || ''),
    partOfSpeech: String(r.partOfSpeech || 'Noun'),
    simpleMeaning: String(r.simpleMeaning || ''),
    hindiMeaning: String(r.hindiMeaning || ''),
    synonymsJson: Array.isArray(r.synonymsJson) ? r.synonymsJson.map(String) : [],
    antonymsJson: Array.isArray(r.antonymsJson) ? r.antonymsJson.map(String) : [],
    exampleSentence: String(r.exampleSentence || ''),
    dailyUsageNote: String(r.dailyUsageNote || ''),
    quizQuestion: String(r.quizQuestion || ''),
    quizOptionsJson: Array.isArray(r.quizOptionsJson)
      ? r.quizOptionsJson.map(String).slice(0, 4)
      : [],
    quizCorrectIndex:
      typeof r.quizCorrectIndex === 'number' &&
      r.quizCorrectIndex >= 0 &&
      r.quizCorrectIndex <= 3
        ? r.quizCorrectIndex
        : 0,
    isPublished: false,
  }));
}
