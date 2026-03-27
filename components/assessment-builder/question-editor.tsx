"use client";

import { QuestionCardShell } from "@/components/assessment-builder/question-card-shell";
import { QuestionHeader } from "@/components/assessment-builder/question-header";
import { QuestionToolbar } from "@/components/assessment-builder/question-toolbar";
import { AudioEditor } from "@/components/assessment-builder/question-types/audio-editor";
import { FillBlankEditor } from "@/components/assessment-builder/question-types/fill-blank-editor";
import { IntegerEditor } from "@/components/assessment-builder/question-types/integer-editor";
import { McqMultipleEditor } from "@/components/assessment-builder/question-types/mcq-multiple-editor";
import { McqSingleEditor } from "@/components/assessment-builder/question-types/mcq-single-editor";
import { ShortAnswerEditor } from "@/components/assessment-builder/question-types/short-answer-editor";
import { TrueFalseEditor } from "@/components/assessment-builder/question-types/true-false-editor";
import { VideoEditor } from "@/components/assessment-builder/question-types/video-editor";
import { useAssessmentBuilderStore } from "@/components/assessment-builder/lib/store";
import type { AssessmentQuestion } from "@/components/assessment-builder/lib/types";

export function QuestionEditor({ question }: { question: AssessmentQuestion }) {
  const questions = useAssessmentBuilderStore((state) => state.questions);
  const updateQuestion = useAssessmentBuilderStore((state) => state.updateQuestion);
  const setQuestionType = useAssessmentBuilderStore((state) => state.setQuestionType);

  const index = questions.findIndex((item) => item.id === question.id);

  const renderEditor = () => {
    switch (question.type) {
      case "MCQ_SINGLE":
        return (
          <McqSingleEditor
            question={question}
            onChange={(next) => updateQuestion(question.id, () => next)}
          />
        );
      case "MCQ_MULTIPLE":
        return (
          <McqMultipleEditor
            question={question}
            onChange={(next) => updateQuestion(question.id, () => next)}
          />
        );
      case "TRUE_FALSE":
        return (
          <TrueFalseEditor
            question={question}
            onChange={(next) => updateQuestion(question.id, () => next)}
          />
        );
      case "FILL_BLANK":
        return (
          <FillBlankEditor
            question={question}
            onChange={(next) => updateQuestion(question.id, () => next)}
          />
        );
      case "SHORT_ANSWER":
        return (
          <ShortAnswerEditor
            question={question}
            onChange={(next) => updateQuestion(question.id, () => next)}
          />
        );
      case "INTEGER":
        return (
          <IntegerEditor
            question={question}
            onChange={(next) => updateQuestion(question.id, () => next)}
          />
        );
      case "VIDEO":
        return (
          <VideoEditor
            question={question}
            onChange={(next) => updateQuestion(question.id, () => next)}
          />
        );
      case "AUDIO":
        return (
          <AudioEditor
            question={question}
            onChange={(next) => updateQuestion(question.id, () => next)}
          />
        );
    }
  };

  return (
    <QuestionCardShell
      toolbar={
        <QuestionToolbar
          type={question.type}
          onTypeChange={(type) => setQuestionType(question.id, type)}
          required={question.required}
          onRequiredChange={(required) => updateQuestion(question.id, (current) => ({ ...current, required }))}
        />
      }
      header={
        <QuestionHeader
          indexLabel={`Question ${index + 1}${question.required ? "*" : ""}`}
          title={question.title}
          onTitleChange={(title) => updateQuestion(question.id, (current) => ({ ...current, title }))}
        />
      }
      footer={null}
    >
      {renderEditor()}
    </QuestionCardShell>
  );
}
