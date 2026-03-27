import type { AssessmentQuestion } from "@/components/assessment-builder/lib/types";
import { createId } from "@/components/assessment-builder/lib/utils";

const mcqSingleCorrectId = createId("option");
const mcqSingleWrongId1 = createId("option");
const mcqSingleWrongId2 = createId("option");
const mcqSingleWrongId3 = createId("option");

const mcqMultipleCorrectId1 = createId("option");
const mcqMultipleCorrectId2 = createId("option");
const mcqMultipleWrongId = createId("option");
const mcqMultipleCorrectId3 = createId("option");

const fillBlankOptionId1 = createId("answer-option");
const fillBlankOptionId2 = createId("answer-option");
const fillBlankOptionId3 = createId("answer-option");

export const mockQuestions: AssessmentQuestion[] = [
  {
    id: createId("question"),
    type: "MCQ_SINGLE",
    questionText:
      "<p>Which UX principle is most closely associated with reducing cognitive load in a dashboard?</p>",
    explanation:
      "<p>Progressive disclosure reveals complexity only when needed, which reduces overload and improves comprehension.</p>",
    hint: "Think about showing only the most relevant information first.",
    difficulty: "MEDIUM",
    bloomsLevel: "UNDERSTAND",
    marks: 2,
    negativeMarks: 0,
    timeLimit: 60,
    tags: ["ux", "dashboard"],
    language: "en",
    source: "Internal design review set",
    status: "PUBLISHED",
    isPremium: false,
    options: [
      { id: mcqSingleCorrectId, text: "Progressive disclosure" },
      { id: mcqSingleWrongId1, text: "Parallax scrolling" },
      { id: mcqSingleWrongId2, text: "Glassmorphism" },
      { id: mcqSingleWrongId3, text: "Infinite navigation" },
    ],
    correctAnswer: mcqSingleCorrectId,
  },
  {
    id: createId("question"),
    type: "MCQ_MULTIPLE",
    questionText:
      "<p>Which practices usually improve mobile form completion rates?</p>",
    explanation:
      "<p>Large tap targets, inline validation, and autofill support reduce friction and improve form completion on mobile devices.</p>",
    hint: "Pick all options that reduce input effort.",
    difficulty: "MEDIUM",
    bloomsLevel: "APPLY",
    marks: 3,
    negativeMarks: 1,
    timeLimit: 75,
    tags: ["forms", "mobile"],
    language: "en",
    source: "Mobile usability checklist",
    status: "PUBLISHED",
    isPremium: false,
    options: [
      { id: mcqMultipleCorrectId1, text: "Large tap targets" },
      { id: mcqMultipleCorrectId2, text: "Inline validation" },
      { id: mcqMultipleWrongId, text: "Tiny placeholder-only labels" },
      { id: mcqMultipleCorrectId3, text: "Autofill-friendly fields" },
    ],
    correctAnswer: [
      mcqMultipleCorrectId1,
      mcqMultipleCorrectId2,
      mcqMultipleCorrectId3,
    ],
  },
  {
    id: createId("question"),
    type: "TRUE_FALSE",
    questionText:
      "<p>True or False: Clear visual hierarchy helps learners scan long assessment questions faster.</p>",
    explanation:
      "<p>True. Strong hierarchy improves readability and helps users focus on the prompt, answer choices, and actions in the correct order.</p>",
    hint: "Think about readability and scanning speed.",
    difficulty: "EASY",
    bloomsLevel: "REMEMBER",
    marks: 1,
    negativeMarks: 0,
    timeLimit: 30,
    tags: ["readability"],
    language: "en",
    source: "",
    status: "PUBLISHED",
    isPremium: false,
    correctAnswer: "true",
  },
  {
    id: createId("question"),
    type: "FILL_BLANK",
    questionText:
      "<p>Good interface writing should feel ____, concise, and ____.</p>",
    explanation:
      "<p>Effective interface writing removes ambiguity and keeps language purposeful, concise, and clear.</p>",
    hint: "Use common UX writing principles.",
    difficulty: "MEDIUM",
    bloomsLevel: "UNDERSTAND",
    marks: 2,
    negativeMarks: 0,
    timeLimit: 45,
    tags: ["ux-writing"],
    language: "en",
    source: "",
    status: "PUBLISHED",
    isPremium: false,
    correctAnswer: ["clear", "purposeful"],
    options: [
      { id: fillBlankOptionId1, text: "clear" },
      { id: fillBlankOptionId2, text: "purposeful" },
      { id: fillBlankOptionId3, text: "decorative" },
    ],
  },
  {
    id: createId("question"),
    type: "SHORT_ANSWER",
    questionText:
      "<p>Explain why visual hierarchy matters in a question-builder experience.</p>",
    explanation:
      "<p>Visual hierarchy guides attention, reduces cognitive effort, and helps authors complete tasks with fewer mistakes.</p>",
    hint: "Answer in 2 to 3 concise sentences.",
    difficulty: "MEDIUM",
    bloomsLevel: "ANALYZE",
    marks: 4,
    negativeMarks: 0,
    timeLimit: 120,
    tags: ["product-design"],
    language: "en",
    source: "Assessment authoring rubric",
    status: "PUBLISHED",
    isPremium: false,
    correctAnswer:
      "Visual hierarchy makes the interface easier to scan, highlights the primary actions, and reduces authoring mistakes.",
  },
  {
    id: createId("question"),
    type: "INTEGER",
    questionText:
      "<p>If a quiz has 12 questions worth 2 marks each, what is the total score?</p>",
    explanation:
      "<p>The total score is 24 because 12 multiplied by 2 equals 24.</p>",
    hint: "Multiply number of questions by marks per question.",
    difficulty: "EASY",
    bloomsLevel: "APPLY",
    marks: 1,
    negativeMarks: 0,
    timeLimit: 30,
    tags: ["arithmetic"],
    language: "en",
    source: "",
    status: "PUBLISHED",
    isPremium: false,
    correctAnswer: "24",
  },
];
