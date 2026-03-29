"use client";

import { QuestionCardShell } from "@/components/question-builder/question-card-shell";
import { QuestionHeader } from "@/components/question-builder/question-header";
import { QuestionSchemaSettings } from "@/components/question-builder/question-schema-settings";
import { QuestionToolbar } from "@/components/question-builder/question-toolbar";
import { FillBlankEditor } from "@/components/question-builder/question-types/fill-blank-editor";
import { IntegerEditor } from "@/components/question-builder/question-types/integer-editor";
import { McqMultipleEditor } from "@/components/question-builder/question-types/mcq-multiple-editor";
import { McqSingleEditor } from "@/components/question-builder/question-types/mcq-single-editor";
import { ShortAnswerEditor } from "@/components/question-builder/question-types/short-answer-editor";
import { TrueFalseEditor } from "@/components/question-builder/question-types/true-false-editor";
import { useQuestionBuilderStore } from "@/store/question-builder.store";
import type { AssessmentQuestion } from "@/types/question-builder.types";

export function QuestionEditor({
  question,
  passageId,
  index,
}: {
  question: AssessmentQuestion;
  passageId?: string;
  index?: number;
}) {
  const items = useQuestionBuilderStore((state) => state.items);
  const updateQuestion = useQuestionBuilderStore((state) => state.updateQuestion);
  const setQuestionType = useQuestionBuilderStore((state) => state.setQuestionType);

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
