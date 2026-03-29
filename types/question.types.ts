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
export type QuestionLibraryMode = 'QUESTIONS' | 'PASSAGES';

export interface QuestionOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface QuestionMappingTag {
  cId: number | null;
  lId: number | null;
  levelName: string | null;
  tId: number | null;
  topicName: string | null;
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

export interface CreatePassageInput {
  title?: string;
  content: string;
  totalMarks?: number;
  language: string;
  source?: string;
  status: QuestionStatus;
  isPremium: boolean;
  lId?: number | null;
  tId?: number | null;
}

export interface SaveAssessmentQuestionInput extends CreateQuestionInput {
  qId?: number | null;
  addedFrom?: 1 | 2;
}

export interface SaveAssessmentPassageInput extends CreatePassageInput {
  pId?: number | null;
  questions: SaveAssessmentQuestionInput[];
}

export interface SaveAssessmentContentInput {
  lId?: number | null;
  tId?: number | null;
  standaloneQuestions: SaveAssessmentQuestionInput[];
  passages: SaveAssessmentPassageInput[];
}

export interface Question {
  qId: number;
  questionId: string;       // "Q000001"
  pId: number | null;       // null = standalone
  addedFrom?: 1 | 2;
  questionText: string;     // HTML
  type: QuestionType;
  difficulty: DifficultyLevel;
  bloomsLevel: BloomsLevel | null;
  marks: number;
  negativeMarks: number;
  timeLimit?: number | null;
  status: QuestionStatus;
  isPremium: boolean;
  tags: string[] | null;
  options?: QuestionOption[];
  explanation?: string;
  hint?: string | null;
  correctAnswer?: string | string[];
  language?: string;
  source?: string | null;
  tId?: number | null;
  mappedTo?: QuestionMappingTag[];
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
  source?: string | null;
  status: QuestionStatus;
  isPremium: boolean;
  childCount?: number;      // from list endpoint
  questions?: Question[];   // only in getPassageById
  mappedTo?: QuestionMappingTag[];
  tId?: number | null;
  createdAt: string;
  updatedAt?: string;
}

export type BankItem =
  | { itemType: 'QUESTION'; data: Question; sortDate: string }
  | { itemType: 'PASSAGE'; data: Passage; childCount: number; sortDate: string };

export interface QuestionBankFilters {
  mode: QuestionLibraryMode;
  search: string;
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
  page: number;
  limit: number;
}

export type { ApiResponse, PaginatedApiResponse };
