"use client";

import { Lock, Minus, Plus } from "lucide-react";

import { RichTextEditor } from "@/components/shared/RichTextEditor/RichTextEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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

export function AssessmentQuestionEditor({
  question,
  passageId,
}: {
  question: AssessmentBuilderQuestion;
  passageId?: string;
}) {
  const updateQuestion = useAssessmentEditorStore(
    (state) => state.updateQuestion,
  );

  const update = (
    updater: (current: AssessmentBuilderQuestion) => AssessmentBuilderQuestion,
  ) => updateQuestion(question.id, updater, passageId);

  const resequenceOptions = (
    current: AssessmentMcqSingle | AssessmentMcqMultiple,
    nextOptions: Array<{ id: string; text: string }>,
  ) => {
    const idMap = new Map<string, string>();
    const normalizedOptions = nextOptions.map((option, index) => {
      const nextId = String(index + 1);
      idMap.set(option.id, nextId);
      return { ...option, id: nextId };
    });

    if (current.type === "MCQ_SINGLE") {
      return {
        ...current,
        options: normalizedOptions,
        correctAnswer: idMap.get(current.correctAnswer) ?? "",
      };
    }

    return {
      ...current,
      options: normalizedOptions,
      correctAnswer: current.correctAnswer
        .map((id) => idMap.get(id))
        .filter((value): value is string => Boolean(value)),
    };
  };

  // Bank-imported questions are locked from editing
  if (question.addedFrom === 1) {
    const lockedSingle =
      question.type === "MCQ_SINGLE" ? (question as AssessmentMcqSingle) : null;
    const lockedMultiple =
      question.type === "MCQ_MULTIPLE"
        ? (question as AssessmentMcqMultiple)
        : null;
    const lockedTrueFalse =
      question.type === "TRUE_FALSE" ? (question as AssessmentTrueFalse) : null;
    const lockedFillBlank =
      question.type === "FILL_BLANK" ? (question as AssessmentFillBlank) : null;
    const lockedShortOrInt =
      question.type === "SHORT_ANSWER" || question.type === "INTEGER"
        ? (question as AssessmentShortAnswer | AssessmentInteger)
        : null;

    return (
      <div className="space-y-4 rounded-xl border border-border/60 bg-card p-5 shadow-xs">
        {/* Lock banner */}
        <div className="flex items-center gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <Lock className="size-4 shrink-0" />
          <span>
            Imported from Question Bank — view only. Edit in the Question Bank
            to make changes.
          </span>
        </div>

        {/* Question text */}
        <div>
          <Label className="text-xs font-medium text-muted-foreground">
            Question
          </Label>
          <div
            className="prose prose-sm mt-2 rounded-lg border border-border/60 bg-muted/20 p-3 text-sm"
            dangerouslySetInnerHTML={{ __html: question.questionText }}
          />
        </div>
        {/* MCQ options */}
        {lockedSingle || lockedMultiple ? (
          <div>
            <Label className="text-xs font-medium text-muted-foreground">
              Options
            </Label>
            <div className="mt-2 space-y-2">
              {(lockedSingle?.options ?? lockedMultiple?.options ?? []).map(
                (option, idx) => {
                  const isCorrect = lockedSingle
                    ? lockedSingle.correctAnswer === option.id
                    : (lockedMultiple?.correctAnswer ?? []).includes(option.id);
                  return (
                    <div
                      key={option.id}
                      className={`flex items-start gap-3 rounded-lg border px-4 py-2.5 text-sm ${
                        isCorrect
                          ? "border-green-300 bg-green-50 text-green-800"
                          : "border-border/60 bg-muted/20"
                      }`}
                    >
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span
                        className="flex-1"
                        dangerouslySetInnerHTML={{
                          __html: option.text || `Option ${idx + 1}`,
                        }}
                      />
                      {isCorrect && (
                        <span className="shrink-0 text-[10px] font-bold uppercase tracking-wide text-green-600">
                          Correct
                        </span>
                      )}
                    </div>
                  );
                },
              )}
            </div>
          </div>
        ) : null}

        {/* True / False */}
        {lockedTrueFalse ? (
          <div>
            <Label className="text-xs font-medium text-muted-foreground">
              Correct Answer
            </Label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(["true", "false"] as const).map((val) => {
                const isCorrect = lockedTrueFalse.correctAnswer === val;
                return (
                  <div
                    key={val}
                    className={`rounded-lg border px-4 py-3 text-sm font-medium capitalize ${
                      isCorrect
                        ? "border-green-300 bg-green-50 text-green-800"
                        : "border-border/60 bg-muted/20 text-muted-foreground"
                    }`}
                  >
                    {val}
                    {isCorrect && (
                      <span className="ml-2 text-[10px] font-bold uppercase tracking-wide text-green-600">
                        ✓ Correct
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Fill blank */}
        {lockedFillBlank ? (
          <div>
            <Label className="text-xs font-medium text-muted-foreground">
              Accepted Answers
            </Label>
            <div className="mt-2 flex flex-wrap gap-2">
              {lockedFillBlank.correctAnswer.map((ans, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-green-300 bg-green-50 px-3 py-1 text-sm font-medium text-green-800"
                >
                  {ans}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        {/* Short answer / Integer */}
        {lockedShortOrInt ? (
          <div>
            <Label className="text-xs font-medium text-muted-foreground">
              Correct Answer
            </Label>
            <div className="mt-2 rounded-lg border border-green-300 bg-green-50 px-4 py-2.5 text-sm font-medium text-green-800">
              {lockedShortOrInt.correctAnswer}
            </div>
          </div>
        ) : null}

        {/* Explanation */}
        {question.explanation ? (
          <div>
            <Label className="text-xs font-medium text-muted-foreground">
              Explanation
            </Label>
            <div
              className="prose prose-sm mt-2 rounded-lg border border-border/60 bg-muted/20 p-3 text-sm"
              dangerouslySetInnerHTML={{ __html: question.explanation }}
            />
          </div>
        ) : null}
      </div>
    );
  }

  const singleQuestion =
    question.type === "MCQ_SINGLE" ? (question as AssessmentMcqSingle) : null;
  const multipleQuestion =
    question.type === "MCQ_MULTIPLE"
      ? (question as AssessmentMcqMultiple)
      : null;
  const trueFalseQuestion =
    question.type === "TRUE_FALSE" ? (question as AssessmentTrueFalse) : null;
  const fillBlankQuestion =
    question.type === "FILL_BLANK" ? (question as AssessmentFillBlank) : null;
  const shortAnswerQuestion =
    question.type === "SHORT_ANSWER"
      ? (question as AssessmentShortAnswer)
      : null;
  const integerQuestion =
    question.type === "INTEGER" ? (question as AssessmentInteger) : null;

  return (
    <div className="space-y-4 rounded-xl border border-border/60 bg-card p-5 shadow-xs">
      <div>
        <Label className="text-xs font-medium text-muted-foreground">
          Question
        </Label>
        <RichTextEditor
          value={question.questionText}
          onChange={(value) =>
            update((current) => ({
              ...current,
              questionText: value,
            }))
          }
          minHeight={140}
          className="mt-2"
          placeholder="Write the question..."
        />
      </div>

      {singleQuestion || multipleQuestion ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-medium text-muted-foreground">
              Options
            </Label>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() =>
                update((current) => {
                  const next = current as
                    | AssessmentMcqSingle
                    | AssessmentMcqMultiple;
                  return resequenceOptions(next, [
                    ...next.options,
                    { id: String(next.options.length + 1), text: "" },
                  ]);
                })
              }
            >
              <Plus data-icon="inline-start" />
              Add option
            </Button>
          </div>

          <div className="space-y-3">
            {(singleQuestion?.options ?? multipleQuestion?.options ?? []).map(
              (option, index) => {
                const checked = singleQuestion
                  ? singleQuestion.correctAnswer === option.id
                  : (multipleQuestion?.correctAnswer ?? []).includes(option.id);

                return (
                  <div
                    key={option.id}
                    className="flex items-center gap-3 rounded-lg bg-muted/30 p-3"
                  >
                    <input
                      type={
                        question.type === "MCQ_SINGLE" ? "radio" : "checkbox"
                      }
                      checked={checked}
                      onChange={() =>
                        update((current) => {
                          if (current.type === "MCQ_SINGLE") {
                            return { ...current, correctAnswer: option.id };
                          }

                          const nextCurrent = current as AssessmentMcqMultiple;
                          const nextAnswers =
                            nextCurrent.correctAnswer.includes(option.id)
                              ? nextCurrent.correctAnswer.filter(
                                  (item: string) => item !== option.id,
                                )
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
                            const next = current as
                              | AssessmentMcqSingle
                              | AssessmentMcqMultiple;
                            return resequenceOptions(
                              next,
                              next.options.map((item) =>
                                item.id === option.id
                                  ? { ...item, text: value }
                                  : item,
                              ),
                            );
                          })
                        }
                        minHeight={96}
                        className="bg-background"
                        placeholder={`Option ${index + 1}`}
                        toolbarVisibility="focus"
                      />
                    </div>
                    {(singleQuestion?.options.length ??
                      multipleQuestion?.options.length ??
                      0) > 2 ? (
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        onClick={() =>
                          update((current) => {
                            const next = current as
                              | AssessmentMcqSingle
                              | AssessmentMcqMultiple;
                            return resequenceOptions(
                              next,
                              next.options.filter(
                                (item) => item.id !== option.id,
                              ),
                            );
                          })
                        }
                      >
                        <Minus />
                      </Button>
                    ) : null}
                  </div>
                );
              },
            )}
          </div>
        </div>
      ) : null}

      {trueFalseQuestion ? (
        <div className="space-y-3">
          <Label className="text-xs font-medium text-muted-foreground">
            Correct Answer
          </Label>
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
            <Label className="text-xs font-medium text-muted-foreground">
              Accepted Answers
            </Label>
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
              <div
                key={`${fillBlankQuestion.id}-blank-${index}`}
                className="flex items-center gap-3"
              >
                <Input
                  value={answer}
                  onChange={(event) =>
                    update((current) => {
                      const next = current as AssessmentFillBlank;
                      return {
                        ...next,
                        correctAnswer: next.correctAnswer.map(
                          (item: string, itemIndex: number) =>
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
                            (_: string, itemIndex: number) =>
                              itemIndex !== index,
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
            value={
              shortAnswerQuestion?.correctAnswer ??
              integerQuestion?.correctAnswer ??
              ""
            }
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
        <Label className="text-xs font-medium text-muted-foreground">
          Explanation
        </Label>
        <RichTextEditor
          value={question.explanation}
          onChange={(value) =>
            update((current) => ({
              ...current,
              explanation: value,
            }))
          }
          minHeight={100}
          className="mt-2"
          placeholder="Explain the answer..."
        />
      </div>
    </div>
  );
}
