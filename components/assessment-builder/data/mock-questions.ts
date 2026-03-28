import type {
  AssessmentItem,
  McqSingleQuestion,
} from "@/components/assessment-builder/lib/types";
import { createPassage, createQuestionByType } from "@/components/assessment-builder/lib/utils";

const standaloneQuestion = createQuestionByType("MCQ_SINGLE", 1) as McqSingleQuestion;
standaloneQuestion.questionText =
  "<p>Which UX principle is most closely associated with reducing cognitive load in a dashboard?</p>";
standaloneQuestion.explanation =
  "<p>Progressive disclosure reveals complexity only when needed, which reduces overload and improves comprehension.</p>";
standaloneQuestion.correctAnswer = standaloneQuestion.options[0]?.id ?? "";

const passage = createPassage(1);
passage.title = "Reading Passage";
passage.content =
  "<p>Design systems help teams move faster by standardizing components, language, and decision-making patterns across products.</p>";

const passageQuestionOne = passage.questions[0];
if (passageQuestionOne.type !== "MCQ_SINGLE") {
  throw new Error("Expected the passage seed question to be MCQ_SINGLE");
}
passageQuestionOne.questionText =
  "<p>According to the passage, what helps teams move faster?</p>";
passageQuestionOne.explanation =
  "<p>The passage explicitly states that design systems help teams move faster.</p>";
passageQuestionOne.correctAnswer = passageQuestionOne.options[0]?.id ?? "";

const passageQuestionTwo = createQuestionByType("TRUE_FALSE", 2);
passageQuestionTwo.questionText =
  "<p>True or False: The passage says design systems only affect visual styling.</p>";
passageQuestionTwo.explanation =
  "<p>False. The passage includes components, language, and decision-making patterns.</p>";
passageQuestionTwo.correctAnswer = "false";

passage.questions = [passageQuestionOne, passageQuestionTwo];

export const mockItems: AssessmentItem[] = [
  { id: standaloneQuestion.id, kind: "QUESTION", question: standaloneQuestion },
  { id: passage.id, kind: "PASSAGE", passage },
];
