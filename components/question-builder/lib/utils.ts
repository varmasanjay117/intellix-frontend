import type {
  AssessmentItem,
  AssessmentPassage,
  AssessmentQuestion,
  CreatePassagePayload,
  CreateQuestionPayload,
  FillBlankQuestion,
  IntegerQuestion,
  McqMultipleQuestion,
  McqSingleQuestion,
  QuestionOption,
  QuestionType,
  ShortAnswerQuestion,
  TrueFalseQuestion,
} from "@/types/question-builder.types";
import { stripHtml } from "@/lib/strip-html";

let idCounter = 0;

export function createId(prefix: string) {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

export function getQuestionPreview(question: AssessmentQuestion) {
  return stripHtml(question.questionText || "Untitled question");
}

export function getPassagePreview(passage: AssessmentPassage) {
  return stripHtml(passage.title || passage.content || "Untitled passage");
}

export function reorderItems<T>(items: T[], activeIndex: number, overIndex: number) {
  const next = [...items];
  const [moved] = next.splice(activeIndex, 1);
  next.splice(overIndex, 0, moved);
  return next;
}

export function getNextOptionId(options: QuestionOption[]) {
  const maxId = options.reduce((max, option) => {
    const value = Number(option.id)
    return Number.isFinite(value) ? Math.max(max, value) : max
  }, 0)

  return String(maxId + 1)
}

function normalizeOptions(
  options: QuestionOption[]
): { options: QuestionOption[]; idMap: Map<string, string> } {
  const idMap = new Map<string, string>()
  const normalized = options.map((option, index) => {
    const nextId = String(index + 1)
    idMap.set(String(option.id), nextId)
    return { id: nextId, text: option.text }
  })

  return { options: normalized, idMap }
}

function createBaseQuestion(type: QuestionType, index: number) {
  return {
    id: createId("question"),
    questionText: `<p>New question ${index}</p>`,
    explanation: "<p>Explain why this answer is correct.</p>",
    hint: "",
    type,
    difficulty: "MEDIUM" as const,
    bloomsLevel: null,
    marks: 1,
    negativeMarks: 0,
    timeLimit: null,
    tags: [],
    language: "en",
    source: "",
    status: "PUBLISHED" as const,
    isPremium: false,
  };
}

export function createQuestionByType(type: QuestionType, index: number): AssessmentQuestion {
  const base = createBaseQuestion(type, index);

  switch (type) {
    case "MCQ_SINGLE":
      return {
        ...base,
        type,
        options: [
          { id: "1", text: "Option A" },
          { id: "2", text: "Option B" },
          { id: "3", text: "Option C" },
          { id: "4", text: "Option D" },
        ],
        correctAnswer: "",
      } satisfies McqSingleQuestion;
    case "MCQ_MULTIPLE":
      return {
        ...base,
        type,
        options: [
          { id: "1", text: "Option A" },
          { id: "2", text: "Option B" },
          { id: "3", text: "Option C" },
          { id: "4", text: "Option D" },
        ],
        correctAnswer: [],
      } satisfies McqMultipleQuestion;
    case "TRUE_FALSE":
      return {
        ...base,
        type,
        correctAnswer: "true",
      } satisfies TrueFalseQuestion;
    case "FILL_BLANK":
      return {
        ...base,
        type,
        questionText: "<p>Complete the blanks in this sentence.</p>",
        correctAnswer: ["Answer 1"],
        options: [],
      } satisfies FillBlankQuestion;
    case "SHORT_ANSWER":
      return {
        ...base,
        type,
        correctAnswer: "",
      } satisfies ShortAnswerQuestion;
    case "INTEGER":
      return {
        ...base,
        type,
        correctAnswer: "",
      } satisfies IntegerQuestion;
  }
}

export function createPassage(index: number): AssessmentPassage {
  return {
    id: createId("passage"),
    title: `Reading Passage ${index}`,
    content: "<p>Add the passage paragraph here.</p>",
    totalMarks: null,
    language: "en",
    source: "",
    status: "PUBLISHED",
    isPremium: false,
    questions: [createQuestionByType("MCQ_SINGLE", 1)],
  };
}

export function convertQuestionType(question: AssessmentQuestion, type: QuestionType): AssessmentQuestion {
  const next = createQuestionByType(type, 1);
  return {
    ...next,
    id: question.id,
    questionText: question.questionText,
    explanation: question.explanation,
    hint: question.hint,
    difficulty: question.difficulty,
    bloomsLevel: question.bloomsLevel,
    marks: question.marks,
    negativeMarks: question.negativeMarks,
    timeLimit: question.timeLimit,
    tags: question.tags,
    language: question.language,
    source: question.source,
    status: question.status,
    isPremium: question.isPremium,
  } as AssessmentQuestion;
}

export function questionToPayload(question: AssessmentQuestion): CreateQuestionPayload {
  const rawOptions = "options" in question && question.options.length > 0 ? question.options : null
  const normalized = rawOptions ? normalizeOptions(rawOptions) : null
  const normalizedCorrectAnswer = Array.isArray(question.correctAnswer)
    ? question.correctAnswer.map((answer) => normalized?.idMap.get(String(answer)) ?? String(answer))
    : normalized?.idMap.get(String(question.correctAnswer)) ?? String(question.correctAnswer)

  return {
    questionText: question.questionText,
    explanation: question.explanation || null,
    hint: question.hint || null,
    type: question.type,
    difficulty: question.difficulty,
    bloomsLevel: question.bloomsLevel,
    marks: question.marks,
    negativeMarks: question.negativeMarks,
    timeLimit: question.timeLimit,
    options: normalized?.options ?? null,
    correctAnswer: normalizedCorrectAnswer,
    language: question.language,
    source: question.source || null,
    status: question.status,
    isPremium: question.isPremium,
    tags: question.tags.length > 0 ? question.tags : null,
  };
}

export function passageToPayload(passage: AssessmentPassage): CreatePassagePayload {
  return {
    title: passage.title || undefined,
    content: passage.content,
    totalMarks: passage.totalMarks ?? undefined,
    language: passage.language,
    source: passage.source || undefined,
    status: passage.status,
    isPremium: passage.isPremium,
  };
}

export function getQuestionCount(items: AssessmentItem[]) {
  return items.reduce((count, item) => {
    if (item.kind === "QUESTION") return count + 1;
    return count + item.passage.questions.length;
  }, 0);
}
