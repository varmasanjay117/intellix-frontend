"use client";

import { stripHtml } from "@/lib/strip-html";

import type {
  AssessmentBuilderItem,
  AssessmentBuilderPassage,
  AssessmentBuilderQuestion,
  AssessmentOption,
  AssessmentQuestionType,
} from "./types";

let idCounter = 0;

function createId(prefix: string) {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

function createOption(id: number, label: string): AssessmentOption {
  return {
    id: String(id),
    text: label,
  };
}

export function createAssessmentQuestion(
  type: AssessmentQuestionType,
  index: number,
): AssessmentBuilderQuestion {
  const base = {
    id: createId("question"),
    addedFrom: 2 as const,
    type,
    difficulty: "MEDIUM" as const,
    questionText: `<p>Question ${index}</p>`,
    explanation: "<p>Add a short explanation.</p>",
    marks: 1,
  };

  switch (type) {
    case "MCQ_SINGLE":
      return {
        ...base,
        type,
        options: [createOption(1, "Option A"), createOption(2, "Option B")],
        correctAnswer: "",
      };
    case "MCQ_MULTIPLE":
      return {
        ...base,
        type,
        options: [createOption(1, "Option A"), createOption(2, "Option B")],
        correctAnswer: [],
      };
    case "TRUE_FALSE":
      return {
        ...base,
        type,
        correctAnswer: "",
      };
    case "FILL_BLANK":
      return {
        ...base,
        type,
        questionText: "<p>Type the missing answer in the blank.</p>",
        correctAnswer: [""],
      };
    case "SHORT_ANSWER":
      return {
        ...base,
        type,
        correctAnswer: "",
      };
    case "INTEGER":
      return {
        ...base,
        type,
        correctAnswer: "",
      };
  }
}

export function createAssessmentPassage(index: number): AssessmentBuilderPassage {
  return {
    id: createId("passage"),
    title: `Passage ${index}`,
    content: "<p>Add the paragraph for this passage.</p>",
    questions: [createAssessmentQuestion("MCQ_SINGLE", 1)],
  };
}

export function convertAssessmentQuestionType(
  question: AssessmentBuilderQuestion,
  type: AssessmentQuestionType,
): AssessmentBuilderQuestion {
  const next = createAssessmentQuestion(type, 1);
  return {
    ...next,
    id: question.id,
    serverId: question.serverId,
    addedFrom: question.addedFrom,
    questionText: question.questionText,
    explanation: question.explanation,
    difficulty: question.difficulty,
    marks: question.marks,
  } as AssessmentBuilderQuestion;
}

export function getAssessmentItemPreview(item: AssessmentBuilderItem) {
  if (item.kind === "QUESTION") {
    return stripHtml(item.question.questionText || "Untitled question");
  }
  return stripHtml(item.passage.title || item.passage.content || "Untitled passage");
}

export function getAssessmentQuestionCount(items: AssessmentBuilderItem[]) {
  return items.reduce((count, item) => {
    if (item.kind === "QUESTION") return count + 1;
    return count + item.passage.questions.length;
  }, 0);
}

export function getAssessmentTotalMarks(items: AssessmentBuilderItem[]) {
  return items.reduce((total, item) => {
    if (item.kind === "QUESTION") return total + item.question.marks;
    return total + item.passage.questions.reduce((sum, question) => sum + question.marks, 0);
  }, 0);
}
