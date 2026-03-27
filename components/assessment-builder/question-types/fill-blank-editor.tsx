import type { DragEndEvent } from "@dnd-kit/core";
import { CirclePlus, Plus, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QuestionFooterSettings } from "@/components/assessment-builder/question-footer-settings";
import { PointsTimeRow } from "@/components/assessment-builder/shared/points-time-row";
import { SectionLabel } from "@/components/assessment-builder/shared/section-label";
import { SortableChoiceItem } from "@/components/assessment-builder/shared/sortable-choice-item";
import { SortableList } from "@/components/assessment-builder/shared/sortable-list";
import type { FillBlankQuestion } from "@/components/assessment-builder/lib/types";
import { createId, reorderItems } from "@/components/assessment-builder/lib/utils";
import { cn } from "@/lib/utils";

function syncCorrectAnswers(question: FillBlankQuestion) {
  const correctAnswers = question.textSegments
    .filter((segment): segment is Extract<FillBlankQuestion["textSegments"][number], { kind: "blank" }> => segment.kind === "blank")
    .map((segment) => segment.answer);

  const incorrectOptions = question.answerOptions.filter((option) => !option.isCorrect);
  const correctOptions = correctAnswers.map((answer, index) => ({
    id: question.answerOptions[index]?.id ?? createId("answer"),
    text: answer,
    isCorrect: true,
  }));

  return { ...question, answerOptions: [...correctOptions, ...incorrectOptions] };
}

export function FillBlankEditor({
  question,
  onChange,
}: {
  question: FillBlankQuestion;
  onChange: (question: FillBlankQuestion) => void;
}) {
  const blanks = question.textSegments.filter((segment) => segment.kind === "blank");

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }
    const activeIndex = question.answerOptions.findIndex((item) => item.id === active.id);
    const overIndex = question.answerOptions.findIndex((item) => item.id === over.id);
    if (activeIndex === -1 || overIndex === -1) {
      return;
    }
    onChange({ ...question, answerOptions: reorderItems(question.answerOptions, activeIndex, overIndex) });
  };

  return (
    <div className="flex flex-col gap-5">
      <SectionLabel
        title="Sentence builder"
        trailing={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={() =>
              onChange({
                ...question,
                textSegments: [
                  ...question.textSegments,
                  { kind: "text", value: " " },
                  { kind: "blank", id: createId("blank"), answer: `Answer ${blanks.length + 1}` },
                ],
              })
            }
          >
            <CirclePlus data-icon="inline-start" />
            Add blank
          </Button>
        }
      />

      <div className="flex flex-col gap-4 rounded-[28px] border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-wrap items-center gap-2">
          {question.textSegments.map((segment, index) =>
            segment.kind === "text" ? (
              <Input
                key={`${segment.kind}-${index}`}
                value={segment.value}
                onChange={(event) =>
                  onChange({
                    ...question,
                    textSegments: question.textSegments.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, value: event.target.value } : item,
                    ),
                  })
                }
                className="h-10 min-w-[120px] flex-1 border-none bg-white shadow-none"
              />
            ) : (
              <div
                key={segment.id}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2"
              >
                <span className="flex size-5 items-center justify-center rounded-full bg-slate-900 text-[11px] font-semibold text-white">
                  {blanks.findIndex((item) => item.id === segment.id) + 1}
                </span>
                <Input
                  value={segment.answer}
                  onChange={(event) =>
                    onChange(
                      syncCorrectAnswers({
                        ...question,
                        textSegments: question.textSegments.map((item) =>
                          item.kind === "blank" && item.id === segment.id
                            ? { ...item, answer: event.target.value }
                            : item,
                        ),
                      }),
                    )
                  }
                  className="h-8 min-w-[120px] border-none bg-transparent px-0 shadow-none"
                />
              </div>
            ),
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {blanks.map((blank, index) => (
            <Badge key={blank.id} className="rounded-full bg-white px-3 py-1.5 text-slate-600">
              Blank {index + 1}: {blank.answer || "Empty"}
            </Badge>
          ))}
        </div>
      </div>

      <SectionLabel
        title="Answer bank"
        trailing={
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full"
              onClick={() =>
                onChange({
                  ...question,
                  answerOptions: [
                    ...question.answerOptions,
                    { id: createId("answer"), text: `Distractor ${question.answerOptions.length + 1}`, isCorrect: false },
                  ],
                })
              }
            >
              <Plus data-icon="inline-start" />
              Add answers incorrect
            </Button>
            <Button
              type="button"
              size="sm"
              className="rounded-full"
              onClick={() =>
                onChange(
                  syncCorrectAnswers({
                    ...question,
                    textSegments: [
                      ...question.textSegments,
                      { kind: "text", value: " " },
                      { kind: "blank", id: createId("blank"), answer: `Correct ${blanks.length + 1}` },
                    ],
                  }),
                )
              }
            >
              <Sparkles data-icon="inline-start" />
              Add answers correct
            </Button>
          </div>
        }
      />

      <SortableList ids={question.answerOptions.map((option) => option.id)} onDragEnd={handleDragEnd}>
        <div className="flex flex-col gap-3">
          {question.answerOptions.map((option) => {
            const correctIndex = question.answerOptions
              .filter((item) => item.isCorrect)
              .findIndex((item) => item.id === option.id);

            return (
              <SortableChoiceItem
                key={option.id}
                id={option.id}
                text={option.text}
                checked={Boolean(option.isCorrect)}
                control="checkbox"
                onCheckedChange={(checked) => {
                  if (checked) {
                    return;
                  }
                  onChange({
                    ...question,
                    answerOptions: question.answerOptions.map((item) =>
                      item.id === option.id ? { ...item, isCorrect: false } : item,
                    ),
                  });
                }}
                onTextChange={(value) =>
                  onChange(
                    option.isCorrect
                      ? syncCorrectAnswers({
                          ...question,
                          textSegments: question.textSegments.map((item) => {
                            if (item.kind !== "blank") {
                              return item;
                            }
                            const blankIndex = blanks.findIndex((blank) => blank.id === item.id);
                            return blankIndex === correctIndex ? { ...item, answer: value } : item;
                          }),
                        })
                      : {
                          ...question,
                          answerOptions: question.answerOptions.map((item) =>
                            item.id === option.id ? { ...item, text: value } : item,
                          ),
                        },
                  )
                }
                onDelete={() =>
                  onChange({
                    ...question,
                    answerOptions: question.answerOptions.filter((item) => item.id !== option.id),
                  })
                }
                badge={
                  <Badge
                    className={cn(
                      "rounded-full px-2.5 py-1",
                      option.isCorrect ? "bg-emerald-50 text-emerald-700" : "bg-white text-slate-500",
                    )}
                  >
                    {option.isCorrect ? `Correct ${correctIndex + 1}` : "Incorrect"}
                  </Badge>
                }
              />
            );
          })}
        </div>
      </SortableList>

      <QuestionFooterSettings>
        <PointsTimeRow
          points={question.points}
          estimationMinutes={question.estimationMinutes}
          onPointsChange={(points) => onChange({ ...question, points })}
          onEstimationMinutesChange={(estimationMinutes) => onChange({ ...question, estimationMinutes })}
        />
      </QuestionFooterSettings>
    </div>
  );
}
