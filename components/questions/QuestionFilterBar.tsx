"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useGetCoursesForFilter, useGetLevelsForFilter, useGetTopicsForFilter } from "@/services/question.service";
import { cn } from "@/lib/utils";
import type { QuestionBankFilters, QuestionLibraryMode, QuestionType } from "@/types/question.types";

const QUESTION_TYPES: Array<{ label: string; value: QuestionType | "ALL" }> = [
  { label: "All Types", value: "ALL" },
  { label: "Single MCQ", value: "MCQ_SINGLE" },
  { label: "Multiple MCQ", value: "MCQ_MULTIPLE" },
  { label: "True / False", value: "TRUE_FALSE" },
  { label: "Fill Blank", value: "FILL_BLANK" },
  { label: "Short Answer", value: "SHORT_ANSWER" },
  { label: "Integer", value: "INTEGER" },
];

interface QuestionFilterBarProps {
  filters: QuestionBankFilters;
  advancedFilterCount: number;
  onFilterChange: (updates: Partial<QuestionBankFilters>) => void;
  onOpenAdvanced: () => void;
  onClearFilters: () => void;
}

function setModeButtonClass(active: boolean) {
  return cn(
    "rounded-full px-4 py-2 text-sm font-medium transition-colors border",
    active
      ? "border-slate-900 bg-slate-900 text-white"
      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900",
  );
}

export function QuestionFilterBar({
  filters,
  advancedFilterCount,
  onFilterChange,
  onOpenAdvanced,
  onClearFilters,
}: QuestionFilterBarProps) {
  const { data: courses = [] } = useGetCoursesForFilter();
  const { data: levels = [] } = useGetLevelsForFilter(filters.cId);
  const { data: topics = [] } = useGetTopicsForFilter(filters.lId);

  const setMode = (mode: QuestionLibraryMode) =>
    onFilterChange({
      mode,
      page: 1,
      typeFilter: mode === "PASSAGES" ? "PASSAGE" : null,
    });

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode("QUESTIONS")}
            className={setModeButtonClass(filters.mode === "QUESTIONS")}
          >
            Questions
          </button>
          <button
            type="button"
            onClick={() => setMode("PASSAGES")}
            className={setModeButtonClass(filters.mode === "PASSAGES")}
          >
            Passages
          </button>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="h-9 rounded-full px-3 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            Clear all
          </Button>
        </div>

        <div className="grid gap-3 xl:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(140px,1fr))_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={filters.search}
              onChange={(event) => onFilterChange({ search: event.target.value, page: 1 })}
              placeholder={
                filters.mode === "PASSAGES"
                  ? "Search passage title or content"
                  : "Search question text"
              }
              className="h-10 rounded-xl border-slate-200 pl-9 shadow-none"
            />
            {filters.search ? (
              <button
                type="button"
                onClick={() => onFilterChange({ search: "", page: 1 })}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:text-slate-700"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>

          {filters.mode === "QUESTIONS" ? (
            <div className="relative">
              <Select
                value={filters.typeFilter && filters.typeFilter !== "PASSAGE" ? filters.typeFilter : "ALL"}
                onValueChange={(value) =>
                  onFilterChange({
                    typeFilter: value === "ALL" ? null : (value as QuestionType),
                    questionTypes: [],
                    page: 1,
                  })
                }
              >
                <SelectTrigger className="h-10 rounded-xl border-slate-200 shadow-none">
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
              {filters.typeFilter && filters.typeFilter !== "PASSAGE" ? (
                <button
                  type="button"
                  onClick={() => onFilterChange({ typeFilter: null, page: 1 })}
                  className="absolute right-8 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:text-slate-700"
                >
                  <X className="size-3" />
                </button>
              ) : null}
            </div>
          ) : (
            <div className="h-10 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-3 text-sm text-slate-500 flex items-center">
              Passage mode
            </div>
          )}

          <div className="relative">
            <Select
              value={filters.cId ? String(filters.cId) : "ALL"}
              onValueChange={(v) =>
                onFilterChange({ cId: v !== "ALL" ? Number(v) : null, lId: null, tId: null, page: 1 })
              }
            >
              <SelectTrigger className="h-10 rounded-xl border-slate-200 shadow-none">
                <SelectValue placeholder="All Courses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Courses</SelectItem>
                {courses.map((c) => (
                  <SelectItem key={c.cId} value={String(c.cId)}>
                    {c.courseDisplayName || c.courseName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {filters.cId ? (
              <button
                type="button"
                onClick={() => onFilterChange({ cId: null, lId: null, tId: null, page: 1 })}
                className="absolute right-8 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:text-slate-700"
              >
                <X className="size-3" />
              </button>
            ) : null}
          </div>

          <div className="relative">
            <Select
              value={filters.lId ? String(filters.lId) : "ALL"}
              onValueChange={(v) =>
                onFilterChange({ lId: v !== "ALL" ? Number(v) : null, tId: null, page: 1 })
              }
              disabled={!filters.cId}
            >
              <SelectTrigger className="h-10 rounded-xl border-slate-200 shadow-none">
                <SelectValue placeholder="All Levels" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Levels</SelectItem>
                {levels.map((l) => (
                  <SelectItem key={l.lId} value={String(l.lId)}>
                    {l.levelDisplayName || l.levelName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {filters.lId ? (
              <button
                type="button"
                onClick={() => onFilterChange({ lId: null, tId: null, page: 1 })}
                className="absolute right-8 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:text-slate-700"
              >
                <X className="size-3" />
              </button>
            ) : null}
          </div>

          <div className="relative">
            <Select
              value={filters.tId ? String(filters.tId) : "ALL"}
              onValueChange={(v) => onFilterChange({ tId: v !== "ALL" ? Number(v) : null, page: 1 })}
              disabled={!filters.lId}
            >
              <SelectTrigger className="h-10 rounded-xl border-slate-200 shadow-none">
                <SelectValue placeholder="All Topics" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Topics</SelectItem>
                {topics.map((t) => (
                  <SelectItem key={t.tId} value={String(t.tId)}>
                    {t.topicDisplayName || t.topicName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {filters.tId ? (
              <button
                type="button"
                onClick={() => onFilterChange({ tId: null, page: 1 })}
                className="absolute right-8 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:text-slate-700"
              >
                <X className="size-3" />
              </button>
            ) : null}
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={onOpenAdvanced}
            className={cn(
              "h-10 rounded-xl border-slate-200",
              advancedFilterCount > 0 && "border-emerald-500 text-emerald-700",
            )}
          >
            <SlidersHorizontal className="size-4" />
            Filters
            {advancedFilterCount > 0 ? (
              <span className="ml-1 flex size-5 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-bold text-white">
                {advancedFilterCount}
              </span>
            ) : null}
          </Button>
        </div>
      </div>
    </div>
  );
}
