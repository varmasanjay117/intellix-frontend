"use client";

import { X, SlidersHorizontal } from "lucide-react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { useGetCoursesForFilter, useGetLevelsForFilter, useGetTopicsForFilter } from "@/services/question.service";
import { cn } from "@/lib/utils";
import type { QuestionBankFilters, QuestionType } from "@/types/question.types";
import { Button } from "@/components/ui/button";

type TypePill = {
  label: string;
  value: QuestionType | 'PASSAGE' | null;
};

const TYPE_PILLS: TypePill[] = [
  { label: "All", value: null },
  { label: "Multiple Choice", value: "MCQ_SINGLE" },
  { label: "True / False", value: "TRUE_FALSE" },
  { label: "Fill in the Blank", value: "FILL_BLANK" },
  { label: "Passages", value: "PASSAGE" },
];

interface QuestionFilterBarProps {
  filters: QuestionBankFilters;
  advancedFilterCount: number;
  onFilterChange: (updates: Partial<QuestionBankFilters>) => void;
  onOpenAdvanced: () => void;
}

export function QuestionFilterBar({ filters, advancedFilterCount, onFilterChange, onOpenAdvanced }: QuestionFilterBarProps) {
  const { data: courses = [] } = useGetCoursesForFilter();
  const { data: levels = [] } = useGetLevelsForFilter(filters.cId);
  const { data: topics = [] } = useGetTopicsForFilter(filters.lId);

  return (
    <div className="flex flex-col gap-3">
      {/* Row 1: Type pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {TYPE_PILLS.map((pill) => {
          const active = filters.typeFilter === pill.value;
          return (
            <button
              key={String(pill.value)}
              type="button"
              onClick={() => onFilterChange({ typeFilter: pill.value })}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors border",
                active
                  ? "bg-green-600 border-green-600 text-white shadow-sm"
                  : "bg-white border-gray-200 text-gray-600 hover:border-green-300 hover:text-green-700",
                pill.value === "PASSAGE" && !active && "border-blue-200 text-blue-600 hover:border-blue-400",
                pill.value === "PASSAGE" && active && "bg-blue-600 border-blue-600 text-white",
              )}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      {/* Row 2: Cascade dropdowns + Advanced */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Course */}
        <div className="relative">
          <Select
            value={filters.cId ? String(filters.cId) : ""}
            onValueChange={(v) => onFilterChange({ cId: v ? Number(v) : null, lId: null, tId: null })}
          >
            <SelectTrigger className="h-8 w-[160px] text-xs">
              <SelectValue placeholder="All Courses" />
            </SelectTrigger>
            <SelectContent>
              {courses.map((c) => (
                <SelectItem key={c.cId} value={String(c.cId)}>
                  {c.courseDisplayName || c.courseName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {filters.cId && (
            <button
              type="button"
              onClick={() => onFilterChange({ cId: null, lId: null, tId: null })}
              className="absolute right-7 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-gray-400 hover:text-gray-600"
            >
              <X className="size-3" />
            </button>
          )}
        </div>

        {/* Level */}
        <div className="relative">
          <Select
            value={filters.lId ? String(filters.lId) : ""}
            onValueChange={(v) => onFilterChange({ lId: v ? Number(v) : null, tId: null })}
            disabled={!filters.cId}
          >
            <SelectTrigger className="h-8 w-[140px] text-xs">
              <SelectValue placeholder="All Levels" />
            </SelectTrigger>
            <SelectContent>
              {levels.map((l) => (
                <SelectItem key={l.lId} value={String(l.lId)}>
                  {l.levelDisplayName || l.levelName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {filters.lId && (
            <button
              type="button"
              onClick={() => onFilterChange({ lId: null, tId: null })}
              className="absolute right-7 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-gray-400 hover:text-gray-600"
            >
              <X className="size-3" />
            </button>
          )}
        </div>

        {/* Topic */}
        <div className="relative">
          <Select
            value={filters.tId ? String(filters.tId) : ""}
            onValueChange={(v) => onFilterChange({ tId: v ? Number(v) : null })}
            disabled={!filters.lId}
          >
            <SelectTrigger className="h-8 w-[140px] text-xs">
              <SelectValue placeholder="All Topics" />
            </SelectTrigger>
            <SelectContent>
              {topics.map((t) => (
                <SelectItem key={t.tId} value={String(t.tId)}>
                  {t.topicDisplayName || t.topicName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {filters.tId && (
            <button
              type="button"
              onClick={() => onFilterChange({ tId: null })}
              className="absolute right-7 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-gray-400 hover:text-gray-600"
            >
              <X className="size-3" />
            </button>
          )}
        </div>

        {/* Advanced Filters */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onOpenAdvanced}
          className={cn("h-8 gap-1.5 ml-auto", advancedFilterCount > 0 && "border-green-500 text-green-700")}
        >
          <SlidersHorizontal className="size-3.5" />
          Advanced Filters
          {advancedFilterCount > 0 && (
            <span className="flex size-4 items-center justify-center rounded-full bg-green-600 text-[10px] font-bold text-white">
              {advancedFilterCount}
            </span>
          )}
        </Button>
      </div>
    </div>
  );
}
