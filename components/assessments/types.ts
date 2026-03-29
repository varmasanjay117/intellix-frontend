import type { SectionType, TestStatus, TestType, TestVisibility } from "@/types/test.types";

export type StepId = "setup" | "builder" | "publish";

export type SetupForm = {
  title: string;
  duration: number;
  totalMarks: number | null;
  totalQuestions: number | null;
  type: TestType;
  instructions: string;
  videoUrl: string;
  visibility: TestVisibility;
  status: TestStatus;
  passingMarks: number | null;
  maxAttempts: number;
  language: string;
  tags: string;
  thumbnailUrl: string;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  showResult: boolean;
  showSolution: boolean;
  allowReview: boolean;
  negativeMarking: boolean;
  startTime: string;
  endTime: string;
};

export type SetupErrors = Partial<
  Record<
    | "title"
    | "duration"
    | "language"
    | "instructions"
    | "totalMarks"
    | "passingMarks"
    | "totalQuestions"
    | "maxAttempts"
    | "videoUrl",
    string
  >
>;

export type SectionForm = {
  name: string;
  description: string;
  type: SectionType;
  questionsToAttempt: number | null;
  duration: number | null;
};

export const defaultSetup: SetupForm = {
  title: "",
  duration: 60,
  totalMarks: null,
  totalQuestions: null,
  type: "PRACTICE",
  instructions: "",
  videoUrl: "",
  visibility: "PUBLIC",
  status: "DRAFT",
  passingMarks: null,
  maxAttempts: 1,
  language: "en",
  tags: "",
  thumbnailUrl: "",
  shuffleQuestions: false,
  shuffleOptions: false,
  showResult: true,
  showSolution: true,
  allowReview: true,
  negativeMarking: false,
  startTime: "",
  endTime: "",
};

export const defaultSection: SectionForm = {
  name: "Main Section",
  description: "",
  type: "FIXED",
  questionsToAttempt: null,
  duration: null,
};
