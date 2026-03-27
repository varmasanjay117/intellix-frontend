import type { DragEndEvent } from "@dnd-kit/core";
import { Plus } from "lucide-react";
import { QuestionFooterSettings } from "@/components/assessment-builder/question-footer-settings";
import { PointsTimeRow } from "@/components/assessment-builder/shared/points-time-row";
import { SectionLabel } from "@/components/assessment-builder/shared/section-label";
import { SortableChoiceItem } from "@/components/assessment-builder/shared/sortable-choice-item";
import { SortableList } from "@/components/assessment-builder/shared/sortable-list";
import type { McqMultipleQuestion } from "@/components/assessment-builder/lib/types";
import { createId, reorderItems } from "@/components/assessment-builder/lib/utils";
import { Button } from "@/components/ui/button";

export function McqMultipleEditor({
  question,
  onChange,
}: {
  question: McqMultipleQuestion;
  onChange: (question: McqMultipleQuestion) => void;
}) {
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }

    const activeIndex = question.options.findIndex((item) => item.id === active.id);
    const overIndex = question.options.findIndex((item) => item.id === over.id);
    if (activeIndex === -1 || overIndex === -1) {
      return;
    }

    onChange({ ...question, options: reorderItems(question.options, activeIndex, overIndex) });
  };

  return (
    <div className="flex flex-col gap-5">
      <SectionLabel title="Choices" />
      <SortableList ids={question.options.map((option) => option.id)} onDragEnd={handleDragEnd}>
        <div className="flex flex-col gap-3">
          {question.options.map((option) => (
            <SortableChoiceItem
              key={option.id}
              id={option.id}
              text={option.text}
              checked={question.correctAnswer.includes(option.id)}
              control="checkbox"
              onCheckedChange={(checked) =>
                onChange({
                  ...question,
                  correctAnswer: checked
                    ? [...question.correctAnswer, option.id]
                    : question.correctAnswer.filter((item) => item !== option.id),
                })
              }
              onTextChange={(value) =>
                onChange({
                  ...question,
                  options: question.options.map((item) =>
                    item.id === option.id ? { ...item, text: value } : item,
                  ),
                })
              }
              onDelete={() =>
                onChange({
                  ...question,
                  options: question.options.filter((item) => item.id !== option.id),
                  correctAnswer: question.correctAnswer.filter((item) => item !== option.id),
                })
              }
            />
          ))}
        </div>
      </SortableList>

      <div className="flex justify-end">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-full"
          onClick={() =>
            onChange({
              ...question,
              options: [...question.options, { id: createId("option"), text: "" }],
            })
          }
        >
          <Plus data-icon="inline-start" />
          Add option
        </Button>
      </div>

      <QuestionFooterSettings>
        <PointsTimeRow
          marks={question.marks}
          negativeMarks={question.negativeMarks}
          timeLimit={question.timeLimit}
          onPointsChange={(marks) => onChange({ ...question, marks })}
          onNegativeMarksChange={(negativeMarks) => onChange({ ...question, negativeMarks })}
          onTimeLimitChange={(timeLimit) => onChange({ ...question, timeLimit })}
        />
      </QuestionFooterSettings>
    </div>
  );
}
