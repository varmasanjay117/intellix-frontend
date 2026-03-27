import { Ellipsis, GripVertical } from "lucide-react";
import { QuestionTypeSelector } from "@/components/assessment-builder/question-type-selector";
import { RequiredToggle } from "@/components/assessment-builder/shared/required-toggle";
import { Button } from "@/components/ui/button";
import type { QuestionType } from "@/components/assessment-builder/lib/types";

export function QuestionToolbar({
  type,
  onTypeChange,
  required,
  onRequiredChange,
}: {
  type: QuestionType;
  onTypeChange: (type: QuestionType) => void;
  required: boolean;
  onRequiredChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-400">
          <GripVertical className="size-4" />
        </div>
        <QuestionTypeSelector value={type} onChange={onTypeChange} />
      </div>

      <div className="flex items-center gap-2">
        <RequiredToggle checked={required} onCheckedChange={onRequiredChange} />
        <Button type="button" variant="ghost" size="icon-sm" className="rounded-full border border-slate-200 bg-slate-50">
          <Ellipsis />
        </Button>
      </div>
    </div>
  );
}
