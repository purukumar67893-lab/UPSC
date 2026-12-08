export type SubjectSlug =
  | 'geography'
  | 'economy'
  | 'science-tech'
  | 'polity'
  | 'history'
  | 'environment'
  | 'defence';

export type ExamTarget = 'UPSC' | 'CDS' | 'CAPF' | 'AFCAT' | 'BPSC' | 'Normal';

export type QuestionFormat =
  | 'mcq'
  | 'statement'
  | 'match'
  | 'assertion_reason'
  | 'descriptive'
  | 'mains_gs1'
  | 'mains_gs2'
  | 'mains_gs3'
  | 'mains_gs4'
  | 'essay';

export type CognitiveLevel = 'Basic' | 'Conceptual' | 'Deep' | 'Analytical' | 'Exam';

export type LearningMode = 'easy' | 'deep';

export type PageRoute =
  | 'home'
  | 'daily-affairs'
  | 'geography'
  | 'economy'
  | 'science-tech'
  | 'polity'
  | 'history'
  | 'environment'
  | 'defence'
  | 'article-detail'
  | 'easy-learning'
  | 'deep-learning'
  | 'upsc-practice'
  | 'cds-practice'
  | 'capf-practice'
  | 'afcat-practice'
  | 'bpsc-practice'
  | 'pyqs'
  | 'expected-questions'
  | 'mock-tests'
  | 'vocabulary'
  | 'youtube-classes'
  | 'ai-assistant'
  | 'bookmarks'
  | 'revision-notes'
  | 'profile'
  | 'admin';

export interface CategoryRecord {
  id: number;
  slug: SubjectSlug;
  name: string;
  description: string;
  sortOrder: number;
}

export interface NewsSourceRecord {
  id: number;
  name: string;
  sourceType: string;
  url: string;
  reliabilityNote: string;
  isActive: boolean;
}

export interface ArticleDeepInsights {
  background: string;
  workingMechanism: string;
  examplesAndApplications: string;
  advantagesAndChallenges: string;
  governmentInitiatives: string;
  indiaPerspective: string;
  conclusion: string;
}

export interface ArticleChartData {
  title: string;
  unit: string;
  items: Array<{ label: string; value: number }>;
}

export interface ArticleRecord {
  id: number;
  slug: string;
  title: string;
  categorySlug: SubjectSlug;
  publishedDate: string;
  scheduledFor?: string | null;
  status: 'draft' | 'pending_approval' | 'published' | 'archived';
  sourceId?: number | null;
  sourceName: string;
  sourceUrl?: string | null;
  isVerified: boolean;
  editorialNote?: string | null;
  summaryJson: {
    what: string;
    where: string;
    when: string;
    why: string;
    authority: string;
  };
  easyExplanation: string;
  deepExplanation: string;
  deepInsightsJson?: ArticleDeepInsights | null;
  prelimsMainsJson?: {
    prelimsFocus: string;
    mainsFocus: string;
    gsPaper: string;
  } | null;
  chartDataJson?: ArticleChartData | null;
  relatedTopicsJson?: string[] | null;
  importantFactsJson: {
    dates: string[];
    locations: string[];
    organizations: string[];
    constitutionalArticles: string[];
    numbers: string[];
    reportsAndIndexes: string[];
    schemes: string[];
  };
  diagramDataJson: {
    diagramType: 'flowchart' | 'timeline' | 'comparison' | 'cycle' | 'table';
    title: string;
    subtitle: string;
    nodes: Array<{ step: string; label: string; detail: string }>;
    tableHeaders?: string[];
    tableRows?: string[][];
  };
  learningTricksJson: Array<{
    title: string;
    mnemonic: string;
    explanation: string;
  }>;
  examConnection: string;
  quickRevisionJson: string[];
  imageUrl?: string | null;
}

export interface QuestionRecord {
  id: number;
  articleId?: number | null;
  articleSlug?: string | null;
  examTarget: ExamTarget;
  questionFormat: QuestionFormat;
  cognitiveLevel?: CognitiveLevel | null;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  subject: string;
  questionText: string;
  statementsJson?: string[] | null;
  optionsJson?: string[] | null;
  correctIndex?: number | null;
  explanation: string;
  wrongOptionsAnalysis?: string | null;
  modelAnswer?: string | null;
  isExpected: boolean;
  relevanceLevel?: 'High' | 'Medium' | 'Low' | null;
  expectedReason?: string | null;
  status: string;
}

export interface PyqRecord {
  id: number;
  examName: 'UPSC' | 'CDS' | 'CAPF' | 'AFCAT' | 'BPSC';
  paperType?: 'Prelims' | 'Mains' | null;
  gsPaper?: string | null;
  year: number;
  subject: string;
  topic: string;
  questionText: string;
  statementsJson?: string[] | null;
  optionsJson: string[];
  correctIndex: number;
  explanation: string;
  isRepeated: boolean;
  repeatedYearsJson?: number[] | null;
  verifiedSource: string;
}

export interface MockTestRecord {
  id: number;
  title: string;
  testType: 'daily_10' | 'daily_25' | 'subject' | 'current_affairs' | 'full_length' | 'pyq';
  examTarget: string;
  subject: string;
  durationMinutes: number;
  questionIdsJson?: number[] | null;
  isPublished: boolean;
}

export interface ResultRecord {
  id: number;
  userUid: string;
  mockTestId?: number | null;
  testTitle: string;
  examTarget: string;
  score: number;
  totalQuestions: number;
  accuracyPct: number;
  timeTakenSeconds: number;
  topicBreakdownJson?: Record<string, { correct: number; total: number }> | null;
  createdAt: string;
}

export interface BookmarkRecord {
  id: number;
  userUid: string;
  itemType: 'article' | 'pyq' | 'question';
  itemId: string;
  title: string;
  category: string;
  createdAt: string;
}

export interface VideoRecord {
  id: number;
  youtubeVideoId: string;
  title: string;
  topic: string;
  categorySlug: string;
  description?: string | null;
  publishedAt: string;
  relatedArticleSlug?: string | null;
  isFeatured: boolean;
}

export interface RevisionNoteRecord {
  id: number;
  userUid: string;
  articleId?: number | null;
  title: string;
  content: string;
  categorySlug: string;
  tagsJson?: string[] | null;
  updatedAt: string;
}

export interface VocabularyWordRecord {
  id: number;
  weekLabel: string;
  word: string;
  partOfSpeech: string;
  simpleMeaning: string;
  hindiMeaning: string;
  synonymsJson: string[];
  antonymsJson: string[];
  exampleSentence: string;
  dailyUsageNote: string;
  quizQuestion: string;
  quizOptionsJson: string[];
  quizCorrectIndex: number;
  isPublished: boolean;
}

export interface RevisionReminder {
  id: string;
  text: string;
  dueDate: string;
  done: boolean;
}

export interface StudentProgressRecord {
  userUid: string;
  readArticleSlugsJson: string[];
  learnedVocabIdsJson: number[];
  practicedPyqIdsJson: number[];
  remindersJson: RevisionReminder[];
}

export interface UserProfileRecord {
  id: number;
  uid: string;
  email: string;
  displayName?: string | null;
  role: 'student' | 'admin';
  targetExam: string;
  preferredMode: 'easy' | 'deep';
}

export interface AiMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
