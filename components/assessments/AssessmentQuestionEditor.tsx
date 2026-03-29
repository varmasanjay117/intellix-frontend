"use client";

import { Minus, Plus } from "lucide-react";

import { RichTextEditor } from "@/components/shared/RichTextEditor/RichTextEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useAssessmentEditorStore } from "./builder/store";
import type {
  AssessmentBuilderQuestion,
  AssessmentFillBlank,
  AssessmentInteger,
  AssessmentMcqMultiple,
  AssessmentMcqSingle,
  AssessmentShortAnswer,
  AssessmentTrueFalse,
} from "./builder/types";

const QUESTION_TYPES = [
  { value: "MCQ_SINGLE", label: "Single Correct" },
  { value: "MCQ_MULTIPLE", label: "Multiple Correct" },
  { value: "TRUE_FALSE", label: "True / False" },
  { value: "FILL_BLANK", label: "Fill in the Blank" },
  { value: "SHORT_ANSWER", label: "Short Answer" },
  { value: "INTEGER", label: "Integer" },
] as const;

export function AssessmentQuestionEditor({
  question,
  passageId,
}: {
  question: AssessmentBuilderQuestion;
  passageId?: string;
}) {
  const updateQuestion = useAssessmentEditorStore((state) => state.updateQuestion);
  const setQuestionType = useAssessmentEditorStore((state) => state.setQuestionType);

  const update = (updater: (current: AssessmentBuilderQuestion) => AssessmentBuilderQuestion) =>
    updateQuestion(question.id, updater, passageId);

  const singleQuestion =
    question.type === "MCQ_SINGLE" ? (question as AssessmentMcqSingle) : null;
  const multipleQuestion =
    question.type === "MCQ_MULTIPLE" ? (question as AssessmentMcqMultiple) : null;
  const trueFalseQuestion =
    question.type === "TRUE_FALSE" ? (question as AssessmentTrueFalse) : null;
  const fillBlankQuestion =
    question.type === "FILL_BLANK" ? (question as AssessmentFillBlank) : null;
  const shortAnswerQuestion =
    question.type === "SHORT_ANSWER" ? (question as AssessmentShortAnswer) : null;
  const integerQuestion =
    question.type === "INTEGER" ? (question as AssessmentInteger) : null;

  return (
    <div className="space-y-6 rounded-xl border border-border/60 bg-card p-6 shadow-xs">
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <Label className="text-xs font-medium text-muted-foreground">Question Type</Label>
          <Select
            value={question.type}
            onValueChange={(value) =>
              setQuestionType(question.id, value as AssessmentBuilderQuestion["type"], passageId)
            }
          >
            <SelectTrigger className="mt-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {QUESTION_TYPES.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-xs font-medium text-muted-foreground">Difficulty</Label>
          <Select
            value={question.difficulty}
            onValueChange={(value) =>
              update((current) => ({ ...current, difficulty: value as typeof current.difficulty }))
            }
          >
            <SelectTrigger className="mt-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="EASY">Easy</SelectItem>
              <SelectItem value="MEDIUM">Medium</SelectItem>
              <SelectItem value="HARD">Hard</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-xs font-medium text-muted-foreground">Marks</Label>
          <Input
            className="mt-2"
            type="number"
            value={question.marks}
            onChange={(event) =>
              update((current) => ({
                ...current,
                marks: Number(event.target.value) || 1,
              }))
            }
          />
        </div>
      </div>

      <div>
        <Label className="text-xs font-medium text-muted-foreground">Question</Label>
        <RichTextEditor
          value={question.questionText}
          onChange={(value) =>
            update((current) => ({
              ...current,
              questionText: value,
            }))
          }
          minHeight={220}
          className="mt-2"
          placeholder="Write the question..."
        />
      </div>

      {singleQuestion || multipleQuestion ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-medium text-muted-foreground">Options</Label>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() =>
                update((current) => {
                  const next = current as AssessmentMcqSingle | AssessmentMcqMultiple;
                  return {
                    ...next,
                    options: [...next.options, { id: `option-${Date.now()}`, text: "" }],
                  };
                })
              }
            >
              <Plus data-icon="inline-start" />
              Add option
            </Button>
          </div>

          <div className="space-y-3">
            {(singleQuestion?.options ?? multipleQuestion?.options ?? []).map((option, index) => {
              const checked =
                singleQuestion
                  ? singleQuestion.correctAnswer === option.id
                  : (multipleQuestion?.correctAnswer ?? []).includes(option.id);

              return (
                <div
                  key={option.id}
                  className="flex items-center gap-3 rounded-lg bg-muted/30 p-3"
                >
                  <input
                    type={question.type === "MCQ_SINGLE" ? "radio" : "checkbox"}
                    checked={checked}
                    onChange={() =>
                      update((current) => {
                        if (current.type === "MCQ_SINGLE") {
                          return { ...current, correctAnswer: option.id };
                        }

                        const nextCurrent = current as AssessmentMcqMultiple;
                        const nextAnswers = nextCurrent.correctAnswer.includes(option.id)
                          ? nextCurrent.correctAnswer.filter((item: string) => item !== option.id)
                          : [...nextCurrent.correctAnswer, option.id];

                        return { ...nextCurrent, correctAnswer: nextAnswers };
                      })
                    }
                    className="h-4 w-4 accent-current"
                  />
                  <div className="flex-1">
                    <RichTextEditor
                      value={option.text}
                      onChange={(value) =>
                        update((current) => {
                          const next = current as AssessmentMcqSingle | AssessmentMcqMultiple;
                          return {
                            ...next,
                            options: next.options.map((item) =>
                              item.id === option.id ? { ...item, text: value } : item,
                            ),
                          };
                        })
                      }
                      minHeight={96}
                      className="bg-background"
                      placeholder={`Option ${index + 1}`}
                      toolbarVisibility="focus"
                    />
                  </div>
                  {(singleQuestion?.options.length ?? multipleQuestion?.options.length ?? 0) > 2 ? (
                    <Button
                      type="button"
                      size="icon-xs"
                      variant="ghost"
                      onClick={() =>
                        update((current) => {
                          const next = current as AssessmentMcqSingle | AssessmentMcqMultiple;
                          if (next.type === "MCQ_SINGLE") {
                            return {
                              ...next,
                              options: next.options.filter((item) => item.id !== option.id),
                              correctAnswer:
                                next.correctAnswer === option.id ? "" : next.correctAnswer,
                            };
                          }

                          return {
                            ...next,
                            options: next.options.filter((item) => item.id !== option.id),
                            correctAnswer: next.correctAnswer.filter(
                              (item: string) => item !== option.id,
                            ),
                          };
                        })
                      }
                    >
                      <Minus />
                    </Button>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {trueFalseQuestion ? (
        <div className="space-y-3">
          <Label className="text-xs font-medium text-muted-foreground">Correct Answer</Label>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { value: "true", label: "True" },
              { value: "false", label: "False" },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                className={`rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                  trueFalseQuestion.correctAnswer === item.value
                    ? "border-primary/40 bg-accent text-accent-foreground"
                    : "border-border bg-background hover:bg-muted/50"
                }`}
                onClick={() =>
                  update((current) => ({
                    ...(current as AssessmentTrueFalse),
                    correctAnswer: item.value as "true" | "false",
                  }))
                }
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {fillBlankQuestion ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-medium text-muted-foreground">Accepted Answers</Label>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() =>
                update((current) => {
                  const next = current as AssessmentFillBlank;
                  return {
                    ...next,
                    correctAnswer: [...next.correctAnswer, ""],
                  };
                })
              }
            >
              <Plus data-icon="inline-start" />
              Add answer
            </Button>
          </div>

          <div className="space-y-3">
            {fillBlankQuestion.correctAnswer.map((answer, index) => (
              <div key={`${fillBlankQuestion.id}-blank-${index}`} className="flex items-center gap-3">
                <Input
                  value={answer}
                  onChange={(event) =>
                    update((current) => {
                      const next = current as AssessmentFillBlank;
                      return {
                        ...next,
                        correctAnswer: next.correctAnswer.map((item: string, itemIndex: number) =>
                          itemIndex === index ? event.target.value : item,
                        ),
                      };
                    })
                  }
                  placeholder={`Accepted answer ${index + 1}`}
                />
                {fillBlankQuestion.correctAnswer.length > 1 ? (
                  <Button
                    type="button"
                    size="icon-xs"
                    variant="ghost"
                    onClick={() =>
                      update((current) => {
                        const next = current as AssessmentFillBlank;
                        return {
                          ...next,
                          correctAnswer: next.correctAnswer.filter(
                            (_: string, itemIndex: number) => itemIndex !== index,
                          ),
                        };
                      })
                    }
                  >
                    <Minus />
                  </Button>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {shortAnswerQuestion || integerQuestion ? (
        <div>
          <Label className="text-xs font-medium text-muted-foreground">
            Correct Answer
          </Label>
          <Input
            className="mt-2"
            type={integerQuestion ? "number" : "text"}
            value={shortAnswerQuestion?.correctAnswer ?? integerQuestion?.correctAnswer ?? ""}
            onChange={(event) =>
              update((current) => ({
                ...(current as AssessmentShortAnswer | AssessmentInteger),
                correctAnswer: event.target.value,
              }))
            }
            placeholder={
              integerQuestion ? "Enter the correct number" : "Enter the answer"
            }
          />
        </div>
      ) : null}

      <div>
        <Label className="text-xs font-medium text-muted-foreground">Explanation</Label>
        <RichTextEditor
          value={question.explanation}
          onChange={(value) =>
            update((current) => ({
              ...current,
              explanation: value,
            }))
          }
          minHeight={160}
          className="mt-2"
          placeholder="Explain the answer..."
        />
      </div>
    </div>
  );
}
