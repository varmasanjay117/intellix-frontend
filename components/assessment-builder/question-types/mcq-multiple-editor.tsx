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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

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
              checked={option.isCorrect}
              control="checkbox"
              onCheckedChange={(checked) =>
                onChange({
                  ...question,
                  options: question.options.map((item) =>
                    item.id === option.id ? { ...item, isCorrect: checked } : item,
                  ),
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
                })
              }
            />
          ))}
        </div>
      </SortableList>

      <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-slate-700">Answer with image</span>
          <Switch
            checked={question.answerWithImage}
            onCheckedChange={(checked) => onChange({ ...question, answerWithImage: checked })}
          />
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-full"
          onClick={() =>
            onChange({
              ...question,
              options: [...question.options, { id: createId("option"), text: "", isCorrect: false }],
            })
          }
        >
          <Plus data-icon="inline-start" />
          Add option
        </Button>
      </div>

      <QuestionFooterSettings>
        <PointsTimeRow
          points={question.points}
          estimationMinutes={question.estimationMinutes}
          onPointsChange={(points) => onChange({ ...question, points })}
          onEstimationMinutesChange={(estimationMinutes) => onChange({ ...question, estimationMinutes })}
          prefix={
            <div className="flex min-w-[190px] items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2">
              <span className="text-xs font-medium text-slate-500">Randomize order</span>
              <Select
                value={question.randomizeOptions ? "yes" : "no"}
                onValueChange={(value) => onChange({ ...question, randomizeOptions: value === "yes" })}
              >
                <SelectTrigger className="h-8 border-none bg-white shadow-none">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="no">No</SelectItem>
                    <SelectItem value="yes">Yes</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          }
        />
      </QuestionFooterSettings>
    </div>
  );
}
