"use client";

import { QuestionCardShell } from "@/components/assessment-builder/question-card-shell";
import { QuestionHeader } from "@/components/assessment-builder/question-header";
import { QuestionSchemaSettings } from "@/components/assessment-builder/question-schema-settings";
import { QuestionToolbar } from "@/components/assessment-builder/question-toolbar";
import { FillBlankEditor } from "@/components/assessment-builder/question-types/fill-blank-editor";
import { IntegerEditor } from "@/components/assessment-builder/question-types/integer-editor";
import { McqMultipleEditor } from "@/components/assessment-builder/question-types/mcq-multiple-editor";
import { McqSingleEditor } from "@/components/assessment-builder/question-types/mcq-single-editor";
import { ShortAnswerEditor } from "@/components/assessment-builder/question-types/short-answer-editor";
import { TrueFalseEditor } from "@/components/assessment-builder/question-types/true-false-editor";
import { useAssessmentBuilderStore } from "@/components/assessment-builder/lib/store";
import type { AssessmentQuestion } from "@/components/assessment-builder/lib/types";

export function QuestionEditor({
  question,
  passageId,
  index,
}: {
  question: AssessmentQuestion;
  passageId?: string;
  index?: number;
}) {
  const items = useAssessmentBuilderStore((state) => state.items);
  const updateQuestion = useAssessmentBuilderStore((state) => state.updateQuestion);
  const setQuestionType = useAssessmentBuilderStore((state) => state.setQuestionType);

  const questionIndex =
    index ??
    items.filter((item) => item.kind === "QUESTION").findIndex((item) => item.question.id === question.id);

  const handleQuestionChange = (next: AssessmentQuestion) => {
    updateQuestion(question.id, () => next, passageId);
  };

  const renderEditor = () => {
    switch (question.type) {
      case "MCQ_SINGLE":
        return <McqSingleEditor question={question} onChange={handleQuestionChange} />;
      case "MCQ_MULTIPLE":
        return <McqMultipleEditor question={question} onChange={handleQuestionChange} />;
      case "TRUE_FALSE":
        return <TrueFalseEditor question={question} onChange={handleQuestionChange} />;
      case "FILL_BLANK":
        return <FillBlankEditor question={question} onChange={handleQuestionChange} />;
      case "SHORT_ANSWER":
        return <ShortAnswerEditor question={question} onChange={handleQuestionChange} />;
      case "INTEGER":
        return <IntegerEditor question={question} onChange={handleQuestionChange} />;
    }
  };

  return (
    <QuestionCardShell
      toolbar={
        <QuestionToolbar
          type={question.type}
          difficulty={question.difficulty}
          bloomsLevel={question.bloomsLevel}
          status={question.status}
          onTypeChange={(type) => setQuestionType(question.id, type, passageId)}
          onDifficultyChange={(difficulty) =>
            updateQuestion(question.id, (current) => ({ ...current, difficulty }), passageId)
          }
          onBloomsLevelChange={(bloomsLevel) =>
            updateQuestion(question.id, (current) => ({ ...current, bloomsLevel }), passageId)
          }
          onStatusChange={(status) =>
            updateQuestion(question.id, (current) => ({ ...current, status }), passageId)
          }
        />
      }
      header={
        <QuestionHeader
          indexLabel={`Question ${questionIndex + 1}`}
          questionText={question.questionText}
          onQuestionTextChange={(questionText) =>
            updateQuestion(question.id, (current) => ({ ...current, questionText }), passageId)
          }
        />
      }
      footer={null}
    >
      <div className="flex flex-col gap-6">
        {renderEditor()}
        <QuestionSchemaSettings question={question} onChange={handleQuestionChange} />
      </div>
    </QuestionCardShell>
  );
}
