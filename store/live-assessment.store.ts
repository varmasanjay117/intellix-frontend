import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  LiveTestQuestion,
  SubmitAnswerInput,
  SubmitAttemptResponse,
} from "@/types/live-assessment.types";

// ─────────────────────────────────────────────────────────────────────────────
// Phase
// ─────────────────────────────────────────────────────────────────────────────

export type LiveAssessmentPhase =
  | "loading"
  | "not_started"
  | "ended"
  | "instructions"
  | "quiz"
  | "user_details"
  | "submitting"
  | "result"
  | "thankyou";

// ─────────────────────────────────────────────────────────────────────────────
// State shape
// Answers are stored as Record<string, SubmitAnswerInput> so they are
// JSON-serialisable (Map is not). Keys are testQuestionId as string.
// ─────────────────────────────────────────────────────────────────────────────

interface LiveAssessmentState {
  // Which assessment this state belongs to
  storedTestId: number | null;

  phase: LiveAssessmentPhase;

  // Attempt tracking
  attemptId: string | null;
  endTime: string | null;

  // Questions resolved after startAttempt (shuffled order applied)
  orderedQuestions: LiveTestQuestion[];
  optionOrder: Record<string, string[]>;

  // Serialisable answer store
  answers: Record<string, SubmitAnswerInput>;

  // Navigator position — persisted so refresh lands on the same question
  currentQuestionIndex: number;

  // Post-submit
  guestName: string;
  submitResult: SubmitAttemptResponse | null;
}

// ─────────────────────────────────────────────────────────────────────────────
// Actions
// ─────────────────────────────────────────────────────────────────────────────

interface LiveAssessmentActions {
  // Called on mount — if stored testId differs, wipe state first
  initForTest: (testId: number) => void;

  setPhase: (phase: LiveAssessmentPhase) => void;

  setAttemptStarted: (payload: {
    attemptId: string;
    endTime: string | null;
    orderedQuestions: LiveTestQuestion[];
    optionOrder: Record<string, string[]>;
  }) => void;

  setAnswer: (tqId: number, answer: Partial<SubmitAnswerInput>) => void;

  setCurrentQuestionIndex: (index: number) => void;

  setSubmitResult: (result: SubmitAttemptResponse, name: string) => void;

  // Clears everything — called after result is shown or on explicit reset
  reset: () => void;
}

// ─────────────────────────────────────────────────────────────────────────────
// Default state
// ─────────────────────────────────────────────────────────────────────────────

const DEFAULT_STATE: LiveAssessmentState = {
  storedTestId:         null,
  phase:                "loading",
  attemptId:            null,
  endTime:              null,
  orderedQuestions:     [],
  optionOrder:          {},
  answers:              {},
  currentQuestionIndex: 0,
  guestName:            "",
  submitResult:         null,
};

// ─────────────────────────────────────────────────────────────────────────────
// Store
// ─────────────────────────────────────────────────────────────────────────────

export const useLiveAssessmentStore = create<LiveAssessmentState & LiveAssessmentActions>()(
  persist(
    (set, get) => ({
      ...DEFAULT_STATE,

      initForTest(testId) {
        // If this is a different assessment than what's stored, wipe old state
        if (get().storedTestId !== testId) {
          set({ ...DEFAULT_STATE, storedTestId: testId });
        }
        // If same test and we have an active attempt with a valid endTime, keep state
        // (user refreshed mid-quiz — restore their position)
      },

      setPhase(phase) {
        set({ phase });
      },

      setAttemptStarted({ attemptId, endTime, orderedQuestions, optionOrder }) {
        set({
          attemptId,
          endTime,
          orderedQuestions,
          optionOrder,
          answers:              {},
          currentQuestionIndex: 0,
          phase:                "quiz",
        });
      },

      setAnswer(tqId, answer) {
        const key = String(tqId);
        const existing = get().answers[key] ?? { testQuestionId: tqId };
        set((state) => ({
          answers: {
            ...state.answers,
            [key]: { ...existing, ...answer, testQuestionId: tqId },
          },
        }));
      },

      setCurrentQuestionIndex(index) {
        set({ currentQuestionIndex: index });
      },

      setSubmitResult(result, name) {
        set({
          submitResult: result,
          guestName:    name,
          phase:        result.showResult ? "result" : "thankyou",
        });
      },

      reset() {
        set({ ...DEFAULT_STATE });
      },
    }),
    {
      name:    "intellix-live-assessment",
      storage: createJSONStorage(() => localStorage),
      // Only persist the fields needed to restore session; skip transient UI phases
      partialize: (state) => ({
        storedTestId:         state.storedTestId,
        phase:                state.phase,
        attemptId:            state.attemptId,
        endTime:              state.endTime,
        orderedQuestions:     state.orderedQuestions,
        optionOrder:          state.optionOrder,
        answers:              state.answers,
        currentQuestionIndex: state.currentQuestionIndex,
        guestName:            state.guestName,
        submitResult:         state.submitResult,
      }),
    },
  ),
);

// ─────────────────────────────────────────────────────────────────────────────
// Selector helpers — convert answers record → Map for component consumption
// ─────────────────────────────────────────────────────────────────────────────

export function answersToMap(
  answers: Record<string, SubmitAnswerInput>,
): Map<number, SubmitAnswerInput> {
  return new Map(
    Object.entries(answers).map(([k, v]) => [Number(k), v]),
  );
}

export function answersToArray(
  answers: Record<string, SubmitAnswerInput>,
): SubmitAnswerInput[] {
  return Object.values(answers);
}
