import type { QuestionType } from "@/types/question-builder.types";

export interface ExampleOption {
  id: string;
  text: string;
}

export interface ExampleQuestion {
  type: QuestionType;
  questionText: string;
  description: string; // one-line explanation of this type
  options?: ExampleOption[];
  correctAnswer: string | string[];
  marks: number;
  negativeMarks: number;
  explanation: string;
  hint?: string;
}

export const EXAMPLE_QUESTIONS: Record<QuestionType, ExampleQuestion> = {
  MCQ_SINGLE: {
    type: "MCQ_SINGLE",
    description: "One correct answer from multiple options",
    questionText: "What is the chemical formula of water?",
    options: [
      { id: "A", text: "H₂O₂" },
      { id: "B", text: "H₂O" },
      { id: "C", text: "CO₂" },
      { id: "D", text: "NaCl" },
    ],
    correctAnswer: "B",
    marks: 2,
    negativeMarks: 0.5,
    explanation:
      "Water is composed of two hydrogen atoms and one oxygen atom, giving it the chemical formula H₂O.",
    hint: "Think about the molecules you learned in basic chemistry.",
  },

  MCQ_MULTIPLE: {
    type: "MCQ_MULTIPLE",
    description: "Two or more correct answers from the options",
    questionText: "Which of the following are <strong>object-oriented</strong> programming languages?",
    options: [
      { id: "A", text: "Python" },
      { id: "B", text: "HTML" },
      { id: "C", text: "Java" },
      { id: "D", text: "CSS" },
      { id: "E", text: "C++" },
    ],
    correctAnswer: ["A", "C", "E"],
    marks: 3,
    negativeMarks: 1,
    explanation:
      "Python, Java, and C++ support object-oriented programming paradigms. HTML and CSS are markup/style languages, not programming languages.",
    hint: "Eliminate markup and styling languages first.",
  },

  TRUE_FALSE: {
    type: "TRUE_FALSE",
    description: "Student selects True or False",
    questionText: "The Earth revolves around the Sun.",
    correctAnswer: "true",
    marks: 1,
    negativeMarks: 0,
    explanation:
      "The Earth orbits the Sun in an elliptical path, completing one revolution approximately every 365.25 days.",
    hint: "Think about what 'revolves around' means in the solar system context.",
  },

  FILL_BLANK: {
    type: "FILL_BLANK",
    description: "Student types the missing word(s)",
    questionText: "The process by which plants make food using sunlight is called ______.",
    correctAnswer: ["Photosynthesis", "photosynthesis"],
    marks: 2,
    negativeMarks: 0,
    explanation:
      "Photosynthesis is the process used by plants to convert light energy (usually from the Sun) into chemical energy stored in glucose.",
    hint: "It involves chlorophyll and sunlight.",
  },

  SHORT_ANSWER: {
    type: "SHORT_ANSWER",
    description: "Student writes a brief text answer",
    questionText:
      "Explain Newton's First Law of Motion in your own words.",
    correctAnswer: "An object at rest stays at rest, and an object in motion stays in motion unless acted upon by an external force.",
    marks: 4,
    negativeMarks: 0,
    explanation:
      "Newton's First Law (Law of Inertia) states that an object will remain in its state of rest or uniform motion unless acted on by an unbalanced external force.",
    hint: "Consider what happens to a ball rolling on a frictionless surface.",
  },

  INTEGER: {
    type: "INTEGER",
    description: "Student enters a whole number as the answer",
    questionText:
      "A triangle has two angles measuring 65° and 75°. What is the measure of the third angle (in degrees)?",
    correctAnswer: "40",
    marks: 2,
    negativeMarks: 0.5,
    explanation:
      "The sum of all interior angles in a triangle is 180°. So the third angle = 180 − 65 − 75 = 40°.",
    hint: "Remember: angles in a triangle always sum to 180°.",
  },
};
