"use client";

import { create } from "zustand";
import { mockItems } from "@/components/assessment-builder/data/mock-questions";
import type {
  AssessmentItem,
  AssessmentPassage,
  AssessmentQuestion,
  BuilderSelection,
  QuestionType,
} from "@/components/assessment-builder/lib/types";
import {
  convertQuestionType,
  createPassage,
  createQuestionByType,
} from "@/components/assessment-builder/lib/utils";

type AssessmentBuilderState = {
  items: AssessmentItem[];
  selected: BuilderSelection | null;
  replaceBuilderState: (items: AssessmentItem[], selected?: BuilderSelection | null) => void;
  selectNode: (selection: BuilderSelection) => void;
  addQuestion: (type?: QuestionType) => void;
  addPassage: () => void;
  addQuestionToPassage: (passageId: string, type?: QuestionType) => void;
  deleteQuestion: (id: string, passageId?: string) => void;
  deletePassage: (id: string) => void;
  resetBuilder: () => void;
  updateQuestion: (
    id: string,
    updater: (question: AssessmentQuestion) => AssessmentQuestion,
    passageId?: string,
  ) => void;
  updatePassage: (
    id: string,
    updater: (passage: AssessmentPassage) => AssessmentPassage,
  ) => void;
  setQuestionType: (id: string, type: QuestionType, passageId?: string) => void;
};

function getInitialSelection(items: AssessmentItem[]): BuilderSelection | null {
  const firstItem = items[0];
  if (!firstItem) return null;
  if (firstItem.kind === "QUESTION") {
    return { kind: "QUESTION", questionId: firstItem.question.id };
  }
  return { kind: "PASSAGE", passageId: firstItem.passage.id };
}

export const useAssessmentBuilderStore = create<AssessmentBuilderState>((set) => ({
  items: mockItems,
  selected: getInitialSelection(mockItems),
  replaceBuilderState: (items, selected) =>
    set({
      items,
      selected: selected ?? getInitialSelection(items),
    }),
  selectNode: (selection) => set({ selected: selection }),
  addQuestion: (type = "MCQ_SINGLE") =>
    set((state) => {
      const next = createQuestionByType(type, state.items.length + 1);
      return {
        items: [...state.items, { id: next.id, kind: "QUESTION", question: next }],
        selected: { kind: "QUESTION", questionId: next.id },
      };
    }),
  addPassage: () =>
    set((state) => {
      const next = createPassage(state.items.filter((item) => item.kind === "PASSAGE").length + 1);
      return {
        items: [...state.items, { id: next.id, kind: "PASSAGE", passage: next }],
        selected: { kind: "PASSAGE", passageId: next.id },
      };
    }),
  addQuestionToPassage: (passageId, type = "MCQ_SINGLE") =>
    set((state) => {
      const targetPassage = state.items.find(
        (item): item is Extract<AssessmentItem, { kind: "PASSAGE" }> =>
          item.kind === "PASSAGE" && item.passage.id === passageId,
      );
      const nextQuestion = createQuestionByType(
        type,
        (targetPassage?.passage.questions.length ?? 0) + 1,
      );

      return {
        items: state.items.map((item) => {
          if (item.kind !== "PASSAGE" || item.passage.id !== passageId) return item;
          return {
            ...item,
            passage: {
              ...item.passage,
              questions: [...item.passage.questions, nextQuestion],
            },
          };
        }),
        selected: {
          kind: "PASSAGE_QUESTION",
          passageId,
          questionId: nextQuestion.id,
        },
      };
    }),
  deleteQuestion: (id, passageId) =>
    set((state) => {
      const items = state.items
        .map((item) => {
          if (passageId && item.kind === "PASSAGE" && item.passage.id === passageId) {
            return {
              ...item,
              passage: {
                ...item.passage,
                questions: item.passage.questions.filter((question) => question.id !== id),
              },
            };
          }

          if (!passageId && item.kind === "QUESTION" && item.question.id === id) {
            return null;
          }

          return item;
        })
        .filter(Boolean) as AssessmentItem[];

      return {
        items,
        selected: getInitialSelection(items),
      };
    }),
  deletePassage: (id) =>
    set((state) => {
      const items = state.items.filter((item) => !(item.kind === "PASSAGE" && item.passage.id === id));
      return {
        items,
        selected: getInitialSelection(items),
      };
    }),
  resetBuilder: () =>
    set({
      items: mockItems,
      selected: getInitialSelection(mockItems),
    }),
  updateQuestion: (id, updater, passageId) =>
    set((state) => ({
      items: state.items.map((item) => {
        if (passageId && item.kind === "PASSAGE" && item.passage.id === passageId) {
          return {
            ...item,
            passage: {
              ...item.passage,
              questions: item.passage.questions.map((question) =>
                question.id === id ? updater(question) : question,
              ),
            },
          };
        }

        if (!passageId && item.kind === "QUESTION" && item.question.id === id) {
          return {
            ...item,
            question: updater(item.question),
          };
        }

        return item;
      }),
    })),
  updatePassage: (id, updater) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.kind === "PASSAGE" && item.passage.id === id
          ? { ...item, passage: updater(item.passage) }
          : item,
      ),
    })),
  setQuestionType: (id, type, passageId) =>
    set((state) => ({
      items: state.items.map((item) => {
        if (passageId && item.kind === "PASSAGE" && item.passage.id === passageId) {
          return {
            ...item,
            passage: {
              ...item.passage,
              questions: item.passage.questions.map((question) =>
                question.id === id ? convertQuestionType(question, type) : question,
              ),
            },
          };
        }

        if (!passageId && item.kind === "QUESTION" && item.question.id === id) {
          return {
            ...item,
            question: convertQuestionType(item.question, type),
          };
        }

        return item;
      }),
    })),
}));
