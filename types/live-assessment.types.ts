export type WindowStatus = "OPEN" | "ENDED" | "NOT_STARTED";

export type QuestionType =
  | "MCQ_SINGLE"
  | "MCQ_MULTIPLE"
  | "TRUE_FALSE"
  | "FILL_BLANK"
  | "SHORT_ANSWER"
  | "INTEGER"
  | "VIDEO"
  | "AUDIO";

export interface QuestionOption {
  id: string;
  text: string;
}

export interface LiveQuestion {
  qId: number;
  questionId: string;
  questionText: string;
  explanation?: string | null;
  hint?: string | null;
  type: QuestionType;
  difficulty: string;
  marks: number;
  negativeMarks: number;
  timeLimit?: number | null;
  options?: QuestionOption[] | null;
  // correctAnswer intentionally absent — stripped server-side
}

export interface LivePassageChildQuestion extends LiveQuestion {
  sequenceInPassage?: number | null;
  pId?: number | null;
}

export interface LivePassage {
  pId: number;
  passageId: string;
  title?: string | null;
  content: string;
  totalMarks?: number | null;
  language: string;
  source?: string | null;
  questions: LivePassageChildQuestion[];
}

export interface LiveTestQuestion {
  testQuestionId: number;
  sequenceNo: number;
  marksOverride?: number | null;
  negativeMarksOverride?: number | null;
  type: "QUESTION" | "PASSAGE";
  question?: LiveQuestion | null;
  passage?: LivePassage | null;
}

export interface LiveTestSection {
  sectionId: number;
  name: string;
  description?: string | null;
  sequenceNo: number;
  type: string;
  totalQuestionsInSection?: number | null;
  questionsToAttempt?: number | null;
  duration?: number | null;
  totalMarks?: number | null;
  negativeMarking?: boolean | null;
  questions: LiveTestQuestion[];
}

export interface LiveTest {
  testId: number;
  testCode?: string | null;
  title: string;
  description?: string | null;
  instructions?: string | null;
  thumbnailUrl?: string | null;
  duration: number;
  startTime: string | null;
  endTime: string | null;
  totalMarks: number;
  passingMarks?: number | null;
  totalQuestions: number;
  negativeMarking: boolean;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  showResult: boolean;
  showSolution: boolean;
  language: string;
  sections: LiveTestSection[];
}

export interface LiveAssessmentDetails {
  windowStatus: WindowStatus;
  test: LiveTest | { testId: number; title: string; startTime: string | null; endTime: string | null };
}

export interface AttemptStartResponse {
  attemptId: string;
  endTime: string | null;
  questionOrder: number[];
  optionOrder: Record<string, string[]>;
}

export interface SubmitAnswerInput {
  testQuestionId: number;
  selectedOptionId?: string | null;
  selectedOptionIds?: string[] | null;
  textAnswer?: string | null;
  timeTaken?: number | null;
}

export interface SubmitAttemptInput {
  guestUser: { name: string; email: string };
  answers: SubmitAnswerInput[];
  totalTimeTaken: number;
}

export interface SolutionAnswer {
  testQuestionId: number;
  selectedOptionId?: string | null;
  selectedOptionIds?: string[] | null;
  textAnswer?: string | null;
  isCorrect: boolean;
  marksAwarded: number;
  correctAnswer: string | string[] | null;
}

export interface SubmitAttemptResponse {
  showResult: boolean;
  showSolution: boolean;
  updatedPoints?: number | null;
  totalScore?: number;
  totalMarks?: number;
  isPassed?: boolean | null;
  passingMarks?: number | null;
  answers?: SolutionAnswer[] | null;
}
