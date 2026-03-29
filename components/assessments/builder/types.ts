"use client";

export type AssessmentQuestionType =
  | "MCQ_SINGLE"
  | "MCQ_MULTIPLE"
  | "TRUE_FALSE"
  | "FILL_BLANK"
  | "SHORT_ANSWER"
  | "INTEGER";

export type AssessmentDifficulty = "EASY" | "MEDIUM" | "HARD";

export type AssessmentOption = {
  id: string;
  text: string;
};

type BaseQuestion = {
  id: string;
  serverId?: number;
  addedFrom: 1 | 2;
  type: AssessmentQuestionType;
  difficulty: AssessmentDifficulty;
  questionText: string;
  explanation: string;
  marks: number;
};

export type AssessmentMcqSingle = BaseQuestion & {
  type: "MCQ_SINGLE";
  options: AssessmentOption[];
  correctAnswer: string;
};

export type AssessmentMcqMultiple = BaseQuestion & {
  type: "MCQ_MULTIPLE";
  options: AssessmentOption[];
  correctAnswer: string[];
};

export type AssessmentTrueFalse = BaseQuestion & {
  type: "TRUE_FALSE";
  correctAnswer: "true" | "false" | "";
};

export type AssessmentFillBlank = BaseQuestion & {
  type: "FILL_BLANK";
  correctAnswer: string[];
};

export type AssessmentShortAnswer = BaseQuestion & {
  type: "SHORT_ANSWER";
  correctAnswer: string;
};

export type AssessmentInteger = BaseQuestion & {
  type: "INTEGER";
  correctAnswer: string;
};

export type AssessmentBuilderQuestion =
  | AssessmentMcqSingle
  | AssessmentMcqMultiple
  | AssessmentTrueFalse
  | AssessmentFillBlank
  | AssessmentShortAnswer
  | AssessmentInteger;

export type AssessmentBuilderPassage = {
  id: string;
  serverId?: number;
  title: string;
  content: string;
  questions: AssessmentBuilderQuestion[];
};

export type AssessmentBuilderItem =
  | { id: string; kind: "QUESTION"; question: AssessmentBuilderQuestion }
  | { id: string; kind: "PASSAGE"; passage: AssessmentBuilderPassage };

export type AssessmentBuilderSelection =
  | { kind: "QUESTION"; questionId: string }
  | { kind: "PASSAGE"; passageId: string }
  | { kind: "PASSAGE_QUESTION"; passageId: string; questionId: string };
