export type QuestionType =
  | "MCQ_SINGLE"
  | "MCQ_MULTIPLE"
  | "TRUE_FALSE"
  | "FILL_BLANK"
  | "SHORT_ANSWER"
  | "INTEGER"
  | "VIDEO"
  | "AUDIO";

export type QuestionOption = {
  id: string;
  text: string;
  isCorrect: boolean;
};

export type FillBlankSegment =
  | { kind: "text"; value: string }
  | { kind: "blank"; id: string; answer: string };

export type FillBlankAnswerOption = {
  id: string;
  text: string;
  isCorrect?: boolean;
};

export type BaseQuestion = {
  id: string;
  title: string;
  required: boolean;
  points: number;
  estimationMinutes: number;
  type: QuestionType;
};

export type McqSingleQuestion = BaseQuestion & {
  type: "MCQ_SINGLE";
  randomizeOptions: boolean;
  answerWithImage: boolean;
  options: QuestionOption[];
};

export type McqMultipleQuestion = BaseQuestion & {
  type: "MCQ_MULTIPLE";
  randomizeOptions: boolean;
  answerWithImage: boolean;
  options: QuestionOption[];
};

export type TrueFalseQuestion = BaseQuestion & {
  type: "TRUE_FALSE";
  correctAnswer: boolean;
};

export type FillBlankQuestion = BaseQuestion & {
  type: "FILL_BLANK";
  textSegments: FillBlankSegment[];
  answerOptions: FillBlankAnswerOption[];
};

export type ShortAnswerQuestion = BaseQuestion & {
  type: "SHORT_ANSWER";
  placeholder?: string;
  sampleAnswer?: string;
  maxLength?: number;
};

export type IntegerQuestion = BaseQuestion & {
  type: "INTEGER";
  correctAnswer: number | null;
  minValue?: number;
  maxValue?: number;
};

export type VideoQuestion = BaseQuestion & {
  type: "VIDEO";
  prompt: string;
  maxDurationSec?: number;
};

export type AudioQuestion = BaseQuestion & {
  type: "AUDIO";
  prompt: string;
  maxDurationSec?: number;
};

export type AssessmentQuestion =
  | McqSingleQuestion
  | McqMultipleQuestion
  | TrueFalseQuestion
  | FillBlankQuestion
  | ShortAnswerQuestion
  | IntegerQuestion
  | VideoQuestion
  | AudioQuestion;
