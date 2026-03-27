"use client";

import { create } from "zustand";
import { mockQuestions } from "@/components/assessment-builder/data/mock-questions";
import type { AssessmentQuestion, QuestionType } from "@/components/assessment-builder/lib/types";
import { convertQuestionType, createQuestionByType, reorderItems } from "@/components/assessment-builder/lib/utils";

type AssessmentBuilderState = {
  questions: AssessmentQuestion[];
  selectedQuestionId: string;
  selectQuestion: (id: string) => void;
  addQuestion: (type?: QuestionType) => void;
  deleteQuestion: (id: string) => void;
  resetBuilder: () => void;
  updateQuestion: (
    id: string,
    updater: (question: AssessmentQuestion) => AssessmentQuestion,
  ) => void;
  setQuestionType: (id: string, type: QuestionType) => void;
  reorderQuestions: (activeId: string, overId: string) => void;
};

export const useAssessmentBuilderStore = create<AssessmentBuilderState>((set) => ({
  questions: mockQuestions,
  selectedQuestionId: mockQuestions[0]?.id ?? "",
  selectQuestion: (id) => set({ selectedQuestionId: id }),
  addQuestion: (type = "MCQ_SINGLE") =>
    set((state) => {
      const next = createQuestionByType(type, state.questions.length + 1);
      return {
        questions: [...state.questions, next],
        selectedQuestionId: next.id,
      };
    }),
  deleteQuestion: (id) =>
    set((state) => {
      const nextQuestions = state.questions.filter((question) => question.id !== id);
      const nextSelectedId =
        state.selectedQuestionId === id
          ? nextQuestions[0]?.id ?? ""
          : state.selectedQuestionId;

      return {
        questions: nextQuestions,
        selectedQuestionId: nextSelectedId,
      };
    }),
  resetBuilder: () =>
    set({
      questions: mockQuestions,
      selectedQuestionId: mockQuestions[0]?.id ?? "",
    }),
  updateQuestion: (id, updater) =>
    set((state) => ({
      questions: state.questions.map((question) =>
        question.id === id ? updater(question) : question,
      ),
    })),
  setQuestionType: (id, type) =>
    set((state) => ({
      questions: state.questions.map((question) =>
        question.id === id ? convertQuestionType(question, type) : question,
      ),
    })),
  reorderQuestions: (activeId, overId) =>
    set((state) => {
      const activeIndex = state.questions.findIndex((item) => item.id === activeId);
      const overIndex = state.questions.findIndex((item) => item.id === overId);
      if (activeIndex === -1 || overIndex === -1 || activeIndex === overIndex) {
        return state;
      }
      return {
        questions: reorderItems(state.questions, activeIndex, overIndex),
      };
    }),
}));
