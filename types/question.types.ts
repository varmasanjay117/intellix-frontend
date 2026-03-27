import { ApiResponse, PaginatedApiResponse } from "./course.types";

export type QuestionType =
  | 'MCQ_SINGLE'
  | 'MCQ_MULTIPLE'
  | 'TRUE_FALSE'
  | 'FILL_BLANK'
  | 'SHORT_ANSWER'
  | 'INTEGER'
  | 'VIDEO'
  | 'AUDIO';

export type QuestionStatus = 'DRAFT' | 'REVIEW' | 'PUBLISHED' | 'ARCHIVED' | 'REJECTED';
export type BloomsLevel = 'REMEMBER' | 'UNDERSTAND' | 'APPLY' | 'ANALYZE' | 'EVALUATE' | 'CREATE';
export type DifficultyLevel = 'EASY' | 'MEDIUM' | 'HARD';
export type ContentTypeFilter = 'question' | 'passage' | 'passage_child';

export interface QuestionOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface CreateQuestionOption {
  id: string;
  text: string;
}

export interface CreateQuestionInput {
  pId?: number | null;
  sequenceInPassage?: number | null;
  questionText: string;
  explanation?: string | null;
  hint?: string | null;
  type: Exclude<QuestionType, "VIDEO" | "AUDIO">;
  difficulty: DifficultyLevel;
  bloomsLevel?: BloomsLevel | null;
  marks: number;
  negativeMarks: number;
  timeLimit?: number | null;
  options?: CreateQuestionOption[] | null;
  correctAnswer: string | string[];
  tags?: string[] | null;
  language: string;
  source?: string | null;
  status: QuestionStatus;
  isPremium: boolean;
}

export interface CreateBulkQuestionsInput {
  questions: CreateQuestionInput[];
  lId?: number | null;
  tId?: number | null;
}

export interface Question {
  qId: number;
  questionId: string;       // "Q000001"
  pId: number | null;       // null = standalone
  questionText: string;     // HTML
  type: QuestionType;
  difficulty: DifficultyLevel;
  bloomsLevel: BloomsLevel | null;
  marks: number;
  negativeMarks: number;
  status: QuestionStatus;
  isPremium: boolean;
  tags: string[] | null;
  options?: QuestionOption[];
  explanation?: string;
  tId?: number | null;
  createdAt: string;
  updatedAt?: string;
}

export interface Passage {
  pId: number;
  passageId: string;        // "P000001"
  title: string | null;
  content: string;          // HTML
  totalMarks: number | null;
  language: string;
  status: QuestionStatus;
  isPremium: boolean;
  childCount?: number;      // from list endpoint
  questions?: Question[];   // only in getPassageById
  tId?: number | null;
  createdAt: string;
  updatedAt?: string;
}

export type BankItem =
  | { itemType: 'QUESTION'; data: Question; sortDate: string }
  | { itemType: 'PASSAGE'; data: Passage; childCount: number; sortDate: string };

export interface QuestionBankFilters {
  typeFilter: QuestionType | 'PASSAGE' | null;
  cId: number | null;
  lId: number | null;
  tId: number | null;
  contentTypes: ContentTypeFilter[];
  difficulty: DifficultyLevel[];
  bloomsLevel: BloomsLevel[];
  status: QuestionStatus[];
  questionTypes: QuestionType[];
  marksMin: number | null;
  marksMax: number | null;
  isPremium: boolean;
  hasPassage: boolean;
  dateFrom: string | null;
  dateTo: string | null;
  view: 'grid' | 'list';
}

export type { ApiResponse, PaginatedApiResponse };
