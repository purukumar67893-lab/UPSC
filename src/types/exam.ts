export type ExamSubject =
  | 'Economics'
  | 'History'
  | 'Science & Tech'
  | 'Polity'
  | 'Geography'
  | 'Environment'
  | 'Current Affairs';

export type ExamYear = 2021 | 2022 | 2023 | 2024 | 2025 | 2026;

export type ExamCategory =
  | 'All Exams'
  | 'UPSC CSE'
  | 'SSC CGL / CHSL'
  | 'Banking (IBPS / SBI / RBI)'
  | 'State PCS'
  | 'Defence (CDS / NDA)'
  | 'Railways & Teaching';

export interface McqQuestion {
  id: string;
  question: string;
  statements?: string[];
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  subject: ExamSubject;
  year: ExamYear;
  examCategory: ExamCategory;
  isRepeated: boolean;
  repeatedYears?: ExamYear[];
  repeatPatternNote?: string;
  source: 'PYQ Archive' | 'Daily News MCQ' | 'AI Unlimited';
  newsSourceTitle?: string;
}

export interface DailyNewsItem {
  id: string;
  title: string;
  summary: string;
  keyTakeaways: string[];
  examCategory: ExamCategory;
  subject: ExamSubject;
  publishedDate: string;
  sourceName: string;
  sourceUrl?: string;
  prelimsAngle: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface OfficialPaperAsset {
  year: ExamYear;
  title: string;
  paperCode: string;
  fileUrl: string;
  fileSize: string;
}
