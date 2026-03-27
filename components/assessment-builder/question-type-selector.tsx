"use client";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { QUESTION_TYPE_OPTIONS } from "@/components/assessment-builder/lib/constants";
import type { QuestionType } from "@/components/assessment-builder/lib/types";

export function QuestionTypeSelector({
  value,
  onChange,
}: {
  value: QuestionType;
  onChange: (value: QuestionType) => void;
}) {
  return (
    <Select
      value={value}
      onValueChange={(next) => onChange(next as QuestionType)}
    >
      <SelectTrigger className="h-10 min-w-50 rounded-full border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {QUESTION_TYPE_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
