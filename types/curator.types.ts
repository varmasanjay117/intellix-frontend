import type { ApiResponse } from "./course.types";
import type {
  DifficultyLevel,
  BloomsLevel,
  QuestionType,
  QuestionOption,
  QuestionMappingTag,
  QuestionStatus,
} from "./question.types";

// ─── Request Types ───────────────────────────────────────────────────────────

export type CuratorSourceType = "url" | "pdf";

export interface GenerateQuestionsRequest {
  sourceType: CuratorSourceType;
  url?: string;
  pdfPath?: string;
  missionId?: string;
  questionTypeId: number; // 1-5
  bloomLevelId: number; // 1-6
  difficulty: "easy" | "medium" | "hard";
  count: number; // max 20
  marks: number;
  language: string;
  includeAnswer: boolean;
  includeExplanation: boolean;
}

export interface UpdateDraftQuestionRequest {
  questionText?: string;
  type?: QuestionType;
  difficulty?: DifficultyLevel;
  bloomsLevel?: BloomsLevel | null;
  marks?: number;
  negativeMarks?: number;
  timeLimit?: number | null;
  options?: QuestionOption[] | null;
  correctAnswer?: string | string[];
  explanation?: string | null;
  hint?: string | null;
  tags?: string[] | null;
}

// ─── Response Types ──────────────────────────────────────────────────────────

export type DraftQuestionStatus = "pending" | "approved" | "rejected";
export type DraftBatchStatus = "processing" | "completed" | "partial" | "failed";

export interface DraftQuestion {
  draftId: string;
  batchId: string;
  questionText: string;
  type: QuestionType;
  difficulty: DifficultyLevel;
  bloomsLevel: BloomsLevel | null;
  marks: number;
  negativeMarks: number;
  timeLimit: number | null;
  options: QuestionOption[] | null;
  correctAnswer: string | string[] | null;
  explanation: string | null;
  hint: string | null;
  tags: string[] | null;
  status: DraftQuestionStatus;
  approvedQId: number | null;
  curatorId: string | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface DraftBatch {
  batchId: string;
  missionId: string | null;
  sourceType: CuratorSourceType;
  sourceUrl: string | null;
  sourcePdfPath: string | null;
  questionTypeId: number;
  bloomLevelId: number;
  difficulty: string;
  count: number;
  marks: number;
  language: string;
  includeAnswer: boolean;
  includeExplanation: boolean;
  status: DraftBatchStatus;
  errorMessage: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string | null;
}

export interface GenerateQuestionsResponse {
  message: string;
  draftBatchId: string;
  questions: DraftQuestion[];
  status: DraftBatchStatus;
}

export interface BatchDetailResponse {
  message: string;
  batch: DraftBatch;
  questions: DraftQuestion[];
}

export interface ApproveDraftResponse {
  message: string;
  draft: DraftQuestion;
  publishedQId: number;
}

export interface ApproveAllResponse {
  message: string;
  approved: number;
  failed: number;
  publishedQIds: number[];
}

export interface PdfValidationResult {
  valid: boolean;
  error?: string;
  errorCode?: string;
}

// ─── UI State Types ──────────────────────────────────────────────────────────

export const QUESTION_TYPE_OPTIONS: { value: number; label: string; dbValue: string }[] = [
  { value: 1, label: "MCQ Single", dbValue: "MCQ_SINGLE" },
  { value: 2, label: "MCQ Multiple", dbValue: "MCQ_MULTIPLE" },
  { value: 3, label: "True / False", dbValue: "TRUE_FALSE" },
  { value: 4, label: "Fill in Blank", dbValue: "FILL_BLANK" },
  { value: 5, label: "Short Answer", dbValue: "SHORT_ANSWER" },
];

export const BLOOM_LEVEL_OPTIONS: { value: number; label: string }[] = [
  { value: 1, label: "Remember" },
  { value: 2, label: "Understand" },
  { value: 3, label: "Apply" },
  { value: 4, label: "Analyze" },
  { value: 5, label: "Evaluate" },
  { value: 6, label: "Create" },
];

export const DIFFICULTY_OPTIONS: { value: string; label: string }[] = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];

export interface CuratorFormState {
  sourceType: CuratorSourceType;
  url: string;
  pdfPath: string;
  missionId: string;
  questionTypeId: number;
  bloomLevelId: number;
  difficulty: "easy" | "medium" | "hard";
  count: number;
  marks: number;
  language: string;
  includeAnswer: boolean;
  includeExplanation: boolean;
}

export const DEFAULT_FORM_STATE: CuratorFormState = {
  sourceType: "url",
  url: "",
  pdfPath: "",
  missionId: "",
  questionTypeId: 1,
  bloomLevelId: 2,
  difficulty: "medium",
  count: 10,
  marks: 1,
  language: "en",
  includeAnswer: true,
  includeExplanation: true,
};
