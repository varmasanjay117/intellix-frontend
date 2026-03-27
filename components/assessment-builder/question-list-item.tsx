"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QUESTION_TYPE_LABELS, QUESTION_TYPE_TONES } from "@/components/assessment-builder/lib/constants";
import type { AssessmentQuestion } from "@/components/assessment-builder/lib/types";
import { getQuestionPreview } from "@/components/assessment-builder/lib/utils";
import { cn } from "@/lib/utils";

export function QuestionListItem({
  question,
  index,
  selected,
  onClick,
  onDelete,
}: {
  question: AssessmentQuestion;
  index: number;
  selected: boolean;
  onClick: () => void;
  onDelete: () => void;
}) {
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: question.id,
  });

  return (
    <div
      ref={setNodeRef}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick();
        }
      }}
      role="button"
      tabIndex={0}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "flex w-full items-start gap-3 rounded-2xl border px-3 py-3 text-left transition",
        selected
          ? "border-slate-300 bg-white shadow-sm shadow-slate-200/70"
          : "border-transparent bg-slate-50 hover:border-slate-200 hover:bg-white",
        isDragging && "shadow-lg shadow-slate-200/70",
      )}
    >
      <div
        className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-xs font-semibold text-slate-500"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-3.5" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-400">{String(index + 1).padStart(2, "0")}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="rounded-full text-slate-400 hover:text-rose-600"
            onClick={(event) => {
              event.stopPropagation();
              onDelete();
            }}
          >
            <Trash2 />
          </Button>
        </div>
        <p className="truncate text-sm font-medium text-slate-800">{getQuestionPreview(question)}</p>
        <Badge className={cn("w-fit rounded-full px-2.5 py-1 text-[11px]", QUESTION_TYPE_TONES[question.type])}>
          {QUESTION_TYPE_LABELS[question.type]}
        </Badge>
      </div>
    </div>
  );
}
