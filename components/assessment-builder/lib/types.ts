export type QuestionType =
  | "MCQ_SINGLE"
  | "MCQ_MULTIPLE"
  | "TRUE_FALSE"
  | "FILL_BLANK"
  | "SHORT_ANSWER"
  | "INTEGER";

export type DifficultyLevel = "EASY" | "MEDIUM" | "HARD";
export type BloomsLevel =
  | "REMEMBER"
  | "UNDERSTAND"
  | "APPLY"
  | "ANALYZE"
  | "EVALUATE"
  | "CREATE";
export type QuestionStatus =
  | "DRAFT"
  | "REVIEW"
  | "PUBLISHED"
  | "REJECTED"
  | "ARCHIVED";

export type QuestionOption = {
  id: string;
  text: string;
};

type BaseQuestion = {
  id: string;
  questionText: string;
  explanation: string;
  hint: string;
  type: QuestionType;
  difficulty: DifficultyLevel;
  bloomsLevel: BloomsLevel | null;
  marks: number;
  negativeMarks: number;
  timeLimit: number | null;
  tags: string[];
  language: string;
  source: string;
  status: QuestionStatus;
  isPremium: boolean;
};

export type McqSingleQuestion = BaseQuestion & {
  type: "MCQ_SINGLE";
  options: QuestionOption[];
  correctAnswer: string;
};

export type McqMultipleQuestion = BaseQuestion & {
  type: "MCQ_MULTIPLE";
  options: QuestionOption[];
  correctAnswer: string[];
};

export type TrueFalseQuestion = BaseQuestion & {
  type: "TRUE_FALSE";
  correctAnswer: "true" | "false";
};

export type FillBlankQuestion = BaseQuestion & {
  type: "FILL_BLANK";
  correctAnswer: string[];
  options: QuestionOption[];
};

export type ShortAnswerQuestion = BaseQuestion & {
  type: "SHORT_ANSWER";
  correctAnswer: string;
};

export type IntegerQuestion = BaseQuestion & {
  type: "INTEGER";
  correctAnswer: string;
};

export type AssessmentQuestion =
  | McqSingleQuestion
  | McqMultipleQuestion
  | TrueFalseQuestion
  | FillBlankQuestion
  | ShortAnswerQuestion
  | IntegerQuestion;

export type CreateQuestionPayload = {
  pId?: number | null;
  sequenceInPassage?: number | null;
  questionText: string;
  explanation?: string | null;
  hint?: string | null;
  type: QuestionType;
  difficulty: DifficultyLevel;
  bloomsLevel?: BloomsLevel | null;
  marks: number;
  negativeMarks: number;
  timeLimit?: number | null;
  options?: Array<{ id: string; text: string }> | null;
  correctAnswer: string | string[];
  tags?: string[] | null;
  language: string;
  source?: string | null;
  status: QuestionStatus;
  isPremium: boolean;
};
