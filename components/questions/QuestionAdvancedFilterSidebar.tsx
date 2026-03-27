"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { QuestionFilters, QuestionType, QuestionStatus, BloomsLevel, DifficultyLevel } from "@/types/question.types";

interface QuestionAdvancedFilterSidebarProps {
  open: boolean;
  filters: QuestionFilters;
  onFiltersChange: (filters: QuestionFilters) => void;
  onClose: () => void;
  onReset: () => void;
}

export function QuestionAdvancedFilterSidebar({
  open,
  filters,
  onFiltersChange,
  onClose,
  onReset,
}: QuestionAdvancedFilterSidebarProps) {
  if (!open) return null;

  const set = <K extends keyof QuestionFilters>(key: K, value: QuestionFilters[K] | undefined) => {
    onFiltersChange({ ...filters, [key]: value || undefined });
  };

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-l border-border bg-background">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h3 className="text-sm font-semibold text-gray-900">Advanced Filters</h3>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-4">
        {/* Question Type */}
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-medium text-gray-700">Question Type</Label>
          <Select
            value={filters.questionType ?? ""}
            onValueChange={(v) => set("questionType", v as QuestionType)}
          >
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="Any type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="mcq">Multiple Choice (MCQ)</SelectItem>
              <SelectItem value="msq">Multiple Select (MSQ)</SelectItem>
              <SelectItem value="true_false">True / False</SelectItem>
              <SelectItem value="short_answer">Short Answer</SelectItem>
              <SelectItem value="long_answer">Long Answer</SelectItem>
              <SelectItem value="fill_blank">Fill in the Blank</SelectItem>
              <SelectItem value="match">Match the Following</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Status */}
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-medium text-gray-700">Status</Label>
          <Select
            value={filters.status ?? ""}
            onValueChange={(v) => set("status", v as QuestionStatus)}
          >
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="Any status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="review">In Review</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Difficulty */}
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-medium text-gray-700">Difficulty</Label>
          <Select
            value={filters.difficulty ?? ""}
            onValueChange={(v) => set("difficulty", v as DifficultyLevel)}
          >
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="Any difficulty" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="easy">Easy</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="hard">Hard</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Bloom's Level */}
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-medium text-gray-700">Bloom's Level</Label>
          <Select
            value={filters.bloomsLevel ?? ""}
            onValueChange={(v) => set("bloomsLevel", v as BloomsLevel)}
          >
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="Any level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="remember">Remember</SelectItem>
              <SelectItem value="understand">Understand</SelectItem>
              <SelectItem value="apply">Apply</SelectItem>
              <SelectItem value="analyze">Analyze</SelectItem>
              <SelectItem value="evaluate">Evaluate</SelectItem>
              <SelectItem value="create">Create</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="border-t border-border p-4">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-full h-8 text-xs"
          onClick={onReset}
        >
          Reset Filters
        </Button>
      </div>
    </aside>
  );
}
