import type {
  AssessmentQuestion,
  AudioQuestion,
  FillBlankQuestion,
  IntegerQuestion,
  McqMultipleQuestion,
  McqSingleQuestion,
  QuestionOption,
  QuestionType,
  ShortAnswerQuestion,
  VideoQuestion,
} from "@/components/assessment-builder/lib/types";
import { stripHtml } from "@/lib/strip-html";

let idCounter = 0;

export function createId(prefix: string) {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

export function reorderItems<T>(items: T[], activeIndex: number, overIndex: number) {
  const next = [...items];
  const [moved] = next.splice(activeIndex, 1);
  next.splice(overIndex, 0, moved);
  return next;
}

export function getQuestionPreview(question: AssessmentQuestion) {
  switch (question.type) {
    case "VIDEO":
    case "AUDIO":
      return stripHtml(question.prompt || question.title || "Untitled prompt");
    case "FILL_BLANK":
      return question.textSegments
        .map((segment, index) => (segment.kind === "text" ? segment.value : `Blank ${index + 1}`))
        .join(" ")
        .trim();
    default:
      return stripHtml(question.title || "Untitled question");
  }
}

function createOption(text: string, isCorrect = false): QuestionOption {
  return { id: createId("option"), text, isCorrect };
}

export function createQuestionByType(type: QuestionType, index: number): AssessmentQuestion {
  const base = {
    id: createId("question"),
    title: `New question ${index}`,
    required: false,
    points: 1,
    estimationMinutes: 1,
    type,
  } as const;

  switch (type) {
    case "MCQ_SINGLE":
      return {
        ...base,
        type,
        randomizeOptions: false,
        answerWithImage: false,
        options: [
          createOption("Option A", true),
          createOption("Option B"),
          createOption("Option C"),
          createOption("Option D"),
        ],
      } satisfies McqSingleQuestion;
    case "MCQ_MULTIPLE":
      return {
        ...base,
        type,
        randomizeOptions: false,
        answerWithImage: false,
        options: [
          createOption("Option A", true),
          createOption("Option B", true),
          createOption("Option C"),
          createOption("Option D"),
        ],
      } satisfies McqMultipleQuestion;
    case "TRUE_FALSE":
      return {
        ...base,
        type,
        correctAnswer: true,
      };
    case "FILL_BLANK":
      return {
        ...base,
        type,
        title: "Design systems help teams maintain consistency by defining reusable components and shared standards.",
        textSegments: [
          { kind: "text", value: "Design systems help teams maintain" },
          { kind: "blank", id: createId("blank"), answer: "consistency" },
          { kind: "text", value: "by defining reusable" },
          { kind: "blank", id: createId("blank"), answer: "components" },
          { kind: "text", value: "and shared standards." },
        ],
        answerOptions: [
          { id: createId("answer"), text: "consistency", isCorrect: true },
          { id: createId("answer"), text: "components", isCorrect: true },
          { id: createId("answer"), text: "campaigns", isCorrect: false },
          { id: createId("answer"), text: "spreadsheets", isCorrect: false },
        ],
      } satisfies FillBlankQuestion;
    case "SHORT_ANSWER":
      return {
        ...base,
        type,
        placeholder: "Share a concise design rationale...",
        sampleAnswer: "",
        maxLength: 280,
      } satisfies ShortAnswerQuestion;
    case "INTEGER":
      return {
        ...base,
        type,
        correctAnswer: null,
        minValue: 0,
        maxValue: 100,
      } satisfies IntegerQuestion;
    case "VIDEO":
      return {
        ...base,
        type,
        prompt: "Record a short explanation of your approach.",
        maxDurationSec: 120,
      } satisfies VideoQuestion;
    case "AUDIO":
      return {
        ...base,
        type,
        prompt: "Share an audio reflection on your decision process.",
        maxDurationSec: 90,
      } satisfies AudioQuestion;
  }
}

export function convertQuestionType(question: AssessmentQuestion, type: QuestionType): AssessmentQuestion {
  const next = createQuestionByType(type, 1);
  return {
    ...next,
    id: question.id,
    title: question.title,
    required: question.required,
    points: question.points,
    estimationMinutes: question.estimationMinutes,
  } as AssessmentQuestion;
}
