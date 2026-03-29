"use client";

import { create } from "zustand";

import type {
  AssessmentBuilderItem,
  AssessmentBuilderPassage,
  AssessmentBuilderQuestion,
  AssessmentBuilderSelection,
  AssessmentQuestionType,
} from "./types";
import {
  convertAssessmentQuestionType,
  createAssessmentPassage,
  createAssessmentQuestion,
} from "./utils";

type AssessmentBuilderState = {
  items: AssessmentBuilderItem[];
  selected: AssessmentBuilderSelection | null;
  replaceState: (
    items: AssessmentBuilderItem[],
    selected?: AssessmentBuilderSelection | null,
  ) => void;
  selectNode: (selection: AssessmentBuilderSelection) => void;
  addQuestion: (type?: AssessmentQuestionType) => void;
  addPassage: () => void;
  addQuestionToPassage: (passageId: string, type?: AssessmentQuestionType) => void;
  updateQuestion: (
    id: string,
    updater: (question: AssessmentBuilderQuestion) => AssessmentBuilderQuestion,
    passageId?: string,
  ) => void;
  updatePassage: (
    id: string,
    updater: (passage: AssessmentBuilderPassage) => AssessmentBuilderPassage,
  ) => void;
  deleteQuestion: (id: string, passageId?: string) => void;
  deletePassage: (id: string) => void;
  setQuestionType: (id: string, type: AssessmentQuestionType, passageId?: string) => void;
};

function getInitialSelection(items: AssessmentBuilderItem[]): AssessmentBuilderSelection | null {
  const firstItem = items[0];
  if (!firstItem) return null;
  if (firstItem.kind === "QUESTION") {
    return { kind: "QUESTION", questionId: firstItem.question.id };
  }
  return { kind: "PASSAGE", passageId: firstItem.passage.id };
}

export const useAssessmentEditorStore = create<AssessmentBuilderState>((set) => ({
  items: [],
  selected: null,
  replaceState: (items, selected) =>
    set({
      items,
      selected: selected ?? getInitialSelection(items),
    }),
  selectNode: (selection) => set({ selected: selection }),
  addQuestion: (type = "MCQ_SINGLE") =>
    set((state) => {
      const question = createAssessmentQuestion(type, state.items.length + 1);
      return {
        items: [...state.items, { id: question.id, kind: "QUESTION", question }],
        selected: { kind: "QUESTION", questionId: question.id },
      };
    }),
  addPassage: () =>
    set((state) => {
      const passage = createAssessmentPassage(
        state.items.filter((item) => item.kind === "PASSAGE").length + 1,
      );
      return {
        items: [...state.items, { id: passage.id, kind: "PASSAGE", passage }],
        selected: { kind: "PASSAGE", passageId: passage.id },
      };
    }),
  addQuestionToPassage: (passageId, type = "MCQ_SINGLE") =>
    set((state) => {
      const passage = state.items.find(
        (item): item is Extract<AssessmentBuilderItem, { kind: "PASSAGE" }> =>
          item.kind === "PASSAGE" && item.passage.id === passageId,
      );
      const question = createAssessmentQuestion(
        type,
        (passage?.passage.questions.length ?? 0) + 1,
      );

      return {
        items: state.items.map((item) => {
          if (item.kind !== "PASSAGE" || item.passage.id !== passageId) return item;
          return {
            ...item,
            passage: {
              ...item.passage,
              questions: [...item.passage.questions, question],
            },
          };
        }),
        selected: {
          kind: "PASSAGE_QUESTION",
          passageId,
          questionId: question.id,
        },
      };
    }),
  updateQuestion: (id, updater, passageId) =>
    set((state) => ({
      items: state.items.map((item) => {
        if (!passageId && item.kind === "QUESTION" && item.question.id === id) {
          return { ...item, question: updater(item.question) };
        }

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
  deleteQuestion: (id, passageId) =>
    set((state) => {
      const items = state.items
        .map((item) => {
          if (!passageId && item.kind === "QUESTION" && item.question.id === id) {
            return null;
          }

          if (passageId && item.kind === "PASSAGE" && item.passage.id === passageId) {
            return {
              ...item,
              passage: {
                ...item.passage,
                questions: item.passage.questions.filter((question) => question.id !== id),
              },
            };
          }

          return item;
        })
        .filter(Boolean) as AssessmentBuilderItem[];

      return {
        items,
        selected: getInitialSelection(items),
      };
    }),
  deletePassage: (id) =>
    set((state) => {
      const items = state.items.filter(
        (item) => !(item.kind === "PASSAGE" && item.passage.id === id),
      );
      return {
        items,
        selected: getInitialSelection(items),
      };
    }),
  setQuestionType: (id, type, passageId) =>
    set((state) => ({
      items: state.items.map((item) => {
        if (!passageId && item.kind === "QUESTION" && item.question.id === id) {
          return {
            ...item,
            question: convertAssessmentQuestionType(item.question, type),
          };
        }

        if (passageId && item.kind === "PASSAGE" && item.passage.id === passageId) {
          return {
            ...item,
            passage: {
              ...item.passage,
              questions: item.passage.questions.map((question) =>
                question.id === id
                  ? convertAssessmentQuestionType(question, type)
                  : question,
              ),
            },
          };
        }

        return item;
      }),
    })),
}));
