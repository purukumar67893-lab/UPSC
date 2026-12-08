import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

// 1. Users (linked to Firebase Auth UID)
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').default(''),
  role: text('role').notNull().default('student'), // 'student' | 'admin'
  targetExam: text('target_exam').notNull().default('UPSC'), // 'UPSC' | 'CDS' | 'CAPF' | 'AFCAT' | 'BPSC'
  preferredMode: text('preferred_mode').notNull().default('easy'), // 'easy' | 'deep'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 2. Categories (7 core IAS Classroom subjects including Science & Technology)
export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
});

// 3. News Sources (PIB, Govt of India, Prof. S. P. Goyal, ThinkFit, Verified RSS)
export const newsSources = pgTable('news_sources', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  sourceType: text('source_type').notNull(),
  url: text('url').notNull(),
  reliabilityNote: text('reliability_note').notNull().default('Primary verified source'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 4. Articles (Full structured learning modules + visual charts & deep insights)
export const articles = pgTable('articles', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  categorySlug: text('category_slug').notNull(),
  publishedDate: text('published_date').notNull(),
  scheduledFor: text('scheduled_for'),
  status: text('status').notNull().default('published'), // 'draft' | 'pending_approval' | 'published' | 'archived'
  sourceId: integer('source_id'),
  sourceName: text('source_name').notNull(),
  sourceUrl: text('source_url').default(''),
  isVerified: boolean('is_verified').notNull().default(true),
  editorialNote: text('editorial_note').default(
    'Facts verified from primary sources; exam connections and tricks reflect editorial analysis.'
  ),
  summaryJson: jsonb('summary_json')
    .$type<{
      what: string;
      where: string;
      when: string;
      why: string;
      authority: string;
    }>()
    .notNull(),
  easyExplanation: text('easy_explanation').notNull(),
  deepExplanation: text('deep_explanation').notNull(),
  deepInsightsJson: jsonb('deep_insights_json').$type<{
    background: string;
    workingMechanism: string;
    examplesAndApplications: string;
    advantagesAndChallenges: string;
    governmentInitiatives: string;
    indiaPerspective: string;
    conclusion: string;
  }>(),
  prelimsMainsJson: jsonb('prelims_mains_json').$type<{
    prelimsFocus: string;
    mainsFocus: string;
    gsPaper: string;
  }>(),
  chartDataJson: jsonb('chart_data_json').$type<{
    title: string;
    unit: string;
    items: Array<{ label: string; value: number }>;
  }>(),
  relatedTopicsJson: jsonb('related_topics_json').$type<string[]>().default([]),
  importantFactsJson: jsonb('important_facts_json')
    .$type<{
      dates: string[];
      locations: string[];
      organizations: string[];
      constitutionalArticles: string[];
      numbers: string[];
      reportsAndIndexes: string[];
      schemes: string[];
    }>()
    .notNull(),
  diagramDataJson: jsonb('diagram_data_json')
    .$type<{
      diagramType: 'flowchart' | 'timeline' | 'comparison' | 'cycle' | 'table';
      title: string;
      subtitle: string;
      nodes: Array<{ step: string; label: string; detail: string }>;
      tableHeaders?: string[];
      tableRows?: string[][];
    }>()
    .notNull(),
  learningTricksJson: jsonb('learning_tricks_json')
    .$type<Array<{ title: string; mnemonic: string; explanation: string }>>()
    .notNull(),
  examConnection: text('exam_connection').notNull(),
  quickRevisionJson: jsonb('quick_revision_json').$type<string[]>().notNull(),
  imageUrl: text('image_url').default(''),
  authorUid: text('author_uid').default('system'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 5. Practice, Mains GS1-4, Essay, Normal & Expected Questions
export const questions = pgTable('questions', {
  id: serial('id').primaryKey(),
  articleId: integer('article_id'),
  articleSlug: text('article_slug').default(''),
  examTarget: text('exam_target').notNull().default('UPSC'),
  questionFormat: text('question_format').notNull().default('mcq'),
  cognitiveLevel: text('cognitive_level').default('Conceptual'),
  difficulty: text('difficulty').notNull().default('Medium'),
  subject: text('subject').notNull(),
  questionText: text('question_text').notNull(),
  statementsJson: jsonb('statements_json').$type<string[]>().default([]),
  optionsJson: jsonb('options_json').$type<string[]>().default([]),
  correctIndex: integer('correct_index').default(0),
  explanation: text('explanation').notNull(),
  wrongOptionsAnalysis: text('wrong_options_analysis').default(''),
  modelAnswer: text('model_answer').default(''),
  isExpected: boolean('is_expected').notNull().default(false),
  relevanceLevel: text('relevance_level').default('High'),
  expectedReason: text('expected_reason').default(''),
  status: text('status').notNull().default('published'), // 'pending_approval' | 'published'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 6. Verified Previous Year Questions (Prelims & Mains separation)
export const pyqs = pgTable('pyqs', {
  id: serial('id').primaryKey(),
  examName: text('exam_name').notNull(),
  paperType: text('paper_type').notNull().default('Prelims'), // 'Prelims' | 'Mains'
  gsPaper: text('gs_paper').default('Prelims GS'),
  year: integer('year').notNull(),
  subject: text('subject').notNull(),
  topic: text('topic').notNull(),
  questionText: text('question_text').notNull(),
  statementsJson: jsonb('statements_json').$type<string[]>().default([]),
  optionsJson: jsonb('options_json').$type<string[]>().notNull(),
  correctIndex: integer('correct_index').notNull(),
  explanation: text('explanation').notNull(),
  isRepeated: boolean('is_repeated').notNull().default(false),
  repeatedYearsJson: jsonb('repeated_years_json').$type<number[]>().default([]),
  verifiedSource: text('verified_source').notNull().default('Official Exam Paper'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 7. Mock Tests
export const mockTests = pgTable('mock_tests', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  testType: text('test_type').notNull(),
  examTarget: text('exam_target').notNull().default('UPSC'),
  subject: text('subject').notNull().default('All Subjects'),
  durationMinutes: integer('duration_minutes').notNull().default(15),
  questionIdsJson: jsonb('question_ids_json').$type<number[]>().default([]),
  isPublished: boolean('is_published').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 8. Test Results & Weak-Topic History
export const results = pgTable('results', {
  id: serial('id').primaryKey(),
  userUid: text('user_uid').notNull(),
  mockTestId: integer('mock_test_id'),
  testTitle: text('test_title').notNull(),
  examTarget: text('exam_target').notNull(),
  score: integer('score').notNull(),
  totalQuestions: integer('total_questions').notNull(),
  accuracyPct: integer('accuracy_pct').notNull(),
  timeTakenSeconds: integer('time_taken_seconds').notNull().default(0),
  topicBreakdownJson: jsonb('topic_breakdown_json')
    .$type<Record<string, { correct: number; total: number }>>()
    .default({}),
  answersJson: jsonb('answers_json').$type<Record<string, number>>().default({}),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 9. Bookmarks
export const bookmarks = pgTable('bookmarks', {
  id: serial('id').primaryKey(),
  userUid: text('user_uid').notNull(),
  itemType: text('item_type').notNull(),
  itemId: text('item_id').notNull(),
  title: text('title').notNull(),
  category: text('category').notNull().default('General'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 10. YouTube Classes (@IASClassroomwithProfSPGoyal)
export const videos = pgTable('videos', {
  id: serial('id').primaryKey(),
  youtubeVideoId: text('youtube_video_id').notNull().unique(),
  title: text('title').notNull(),
  topic: text('topic').notNull().default('Current Affairs'),
  categorySlug: text('category_slug').notNull().default('economy'),
  description: text('description').default(''),
  publishedAt: text('published_at').notNull(),
  relatedArticleSlug: text('related_article_slug').default(''),
  isFeatured: boolean('is_featured').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 11. Revision Notes
export const revisionNotes = pgTable('revision_notes', {
  id: serial('id').primaryKey(),
  userUid: text('user_uid').notNull(),
  articleId: integer('article_id'),
  title: text('title').notNull(),
  content: text('content').notNull(),
  categorySlug: text('category_slug').notNull().default('general'),
  tagsJson: jsonb('tags_json').$type<string[]>().default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 12. AI Study Assistant Conversations
export const aiConversations = pgTable('ai_conversations', {
  id: serial('id').primaryKey(),
  userUid: text('user_uid').notNull(),
  articleId: integer('article_id'),
  title: text('title').notNull(),
  messagesJson: jsonb('messages_json')
    .$type<Array<{ role: 'user' | 'assistant'; content: string; timestamp: string }>>()
    .notNull()
    .default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 13. Weekly English Vocabulary
export const vocabularyWords = pgTable('vocabulary_words', {
  id: serial('id').primaryKey(),
  weekLabel: text('week_label').notNull(),
  word: text('word').notNull(),
  partOfSpeech: text('part_of_speech').notNull().default('Noun'),
  simpleMeaning: text('simple_meaning').notNull(),
  hindiMeaning: text('hindi_meaning').notNull(),
  synonymsJson: jsonb('synonyms_json').$type<string[]>().notNull().default([]),
  antonymsJson: jsonb('antonyms_json').$type<string[]>().notNull().default([]),
  exampleSentence: text('example_sentence').notNull(),
  dailyUsageNote: text('daily_usage_note').notNull(),
  quizQuestion: text('quiz_question').notNull(),
  quizOptionsJson: jsonb('quiz_options_json').$type<string[]>().notNull().default([]),
  quizCorrectIndex: integer('quiz_correct_index').notNull().default(0),
  isPublished: boolean('is_published').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 14. Student Daily Reading, Vocab, PYQ Progress & Revision Reminders
export const studentProgress = pgTable('student_progress', {
  id: serial('id').primaryKey(),
  userUid: text('user_uid').notNull().unique(),
  readArticleSlugsJson: jsonb('read_article_slugs_json').$type<string[]>().notNull().default([]),
  learnedVocabIdsJson: jsonb('learned_vocab_ids_json').$type<number[]>().notNull().default([]),
  practicedPyqIdsJson: jsonb('practiced_pyq_ids_json').$type<number[]>().notNull().default([]),
  remindersJson: jsonb('reminders_json')
    .$type<Array<{ id: string; text: string; dueDate: string; done: boolean }>>()
    .notNull()
    .default([]),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 15. Daily Automatic Platform Sync Log (prevents duplicate daily runs & records per-module updates)
export const dailySyncRuns = pgTable('daily_sync_runs', {
  id: serial('id').primaryKey(),
  syncDate: text('sync_date').notNull().unique(),
  status: text('status').notNull().default('completed'), // 'running' | 'completed' | 'partial'
  triggeredBy: text('triggered_by').notNull().default('scheduler'),
  articlesPublished: integer('articles_published').notNull().default(0),
  scheduledPublished: integer('scheduled_published').notNull().default(0),
  questionsGenerated: integer('questions_generated').notNull().default(0),
  mockTestsUpdated: integer('mock_tests_updated').notNull().default(0),
  videosSynced: integer('videos_synced').notNull().default(0),
  vocabularyGenerated: integer('vocabulary_generated').notNull().default(0),
  summaryNote: text('summary_note').default(''),
  ranAt: timestamp('ran_at').defaultNow().notNull(),
});

