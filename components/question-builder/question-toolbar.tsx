import { GripVertical } from "lucide-react";
import { QuestionTypeSelector } from "@/components/question-builder/question-type-selector";
import { ExampleQuestionPanel } from "@/components/question-builder/example-question-panel";
import type {
  BloomsLevel,
  DifficultyLevel,
  QuestionStatus,
  QuestionType,
} from "@/types/question-builder.types";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const difficultyOptions: DifficultyLevel[] = ["EASY", "MEDIUM", "HARD"];
const bloomsOptions: BloomsLevel[] = [
  "REMEMBER",
  "UNDERSTAND",
  "APPLY",
  "ANALYZE",
  "EVALUATE",
  "CREATE",
];
const statusOptions: QuestionStatus[] = [
  "DRAFT",
  "REVIEW",
  "PUBLISHED",
  "REJECTED",
  "ARCHIVED",
];

function FieldWrapper({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </span>
      {children}
    </div>
  );
}

export function QuestionToolbar({
  type,
  difficulty,
  bloomsLevel,
  status,
  onTypeChange,
  onDifficultyChange,
  onBloomsLevelChange,
  onStatusChange,
}: {
  type: QuestionType;
  difficulty: DifficultyLevel;
  bloomsLevel: BloomsLevel | null;
  status: QuestionStatus;
  onTypeChange: (type: QuestionType) => void;
  onDifficultyChange: (value: DifficultyLevel) => void;
  onBloomsLevelChange: (value: BloomsLevel | null) => void;
  onStatusChange: (value: QuestionStatus) => void;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-wrap items-end gap-4">

        <FieldWrapper label="Question Type">
          <QuestionTypeSelector value={type} onChange={onTypeChange} />
        </FieldWrapper>

        <FieldWrapper label="Difficulty">
          <Select
            value={difficulty}
            onValueChange={(value) =>
              onDifficultyChange(value as DifficultyLevel)
            }
          >
            <SelectTrigger className="h-10 min-w-45 rounded-full border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {difficultyOptions.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </FieldWrapper>

        <FieldWrapper label="Bloom Level">
          <Select
            value={bloomsLevel ?? "NONE"}
            onValueChange={(value) =>
              onBloomsLevelChange(
                value === "NONE" ? null : (value as BloomsLevel),
              )
            }
          >
            <SelectTrigger className="h-10  min-w-45 rounded-full border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="NONE">None</SelectItem>
                {bloomsOptions.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </FieldWrapper>

        <FieldWrapper label="Status">
          <Select
            value={status}
            onValueChange={(value) => onStatusChange(value as QuestionStatus)}
          >
            <SelectTrigger className="h-10 min-w-45 rounded-full border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {statusOptions.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </FieldWrapper>
      </div>

      <ExampleQuestionPanel />
    </div>
  );
}
