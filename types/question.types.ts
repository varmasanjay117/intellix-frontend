import { ApiResponse, PaginatedApiResponse } from "./course.types";

export type QuestionType =
  | "mcq"
  | "msq"
  | "true_false"
  | "short_answer"
  | "long_answer"
  | "fill_blank"
  | "match";

export type QuestionStatus = "draft" | "review" | "approved" | "rejected";

export type BloomsLevel =
  | "remember"
  | "understand"
  | "apply"
  | "analyze"
  | "evaluate"
  | "create";

export type DifficultyLevel = "easy" | "medium" | "hard";

export interface QuestionOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface Question {
  qId: number;
  questionId: string;
  questionText: string;
  questionType: QuestionType;
  status: QuestionStatus;
  bloomsLevel?: BloomsLevel;
  difficulty?: DifficultyLevel;
  marks?: number;
  options?: QuestionOption[];
  explanation?: string;
  tags?: string[];
  courseId?: string;
  levelId?: string;
  topicId?: string;
  passageId?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface Passage {
  pId: number;
  passageId: string;
  passageText: string;
  title?: string;
  status: QuestionStatus;
  courseId?: string;
  levelId?: string;
  topicId?: string;
  questionCount?: number;
  createdAt: string;
  updatedAt?: string;
}

export type BankItemType = "question" | "passage";

export interface BankItem {
  type: BankItemType;
  id: number;
  createdAt: string;
  question?: Question;
  passage?: Passage;
}

export interface QuestionFilters {
  type?: BankItemType;
  questionType?: QuestionType;
  status?: QuestionStatus;
  bloomsLevel?: BloomsLevel;
  difficulty?: DifficultyLevel;
  courseId?: string;
  levelId?: string;
  topicId?: string;
  search?: string;
}

export type {
  ApiResponse,
  PaginatedApiResponse,
};
