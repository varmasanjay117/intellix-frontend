"use client";

import { Search, SlidersHorizontal, LayoutGrid, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { BankItemType, QuestionFilters } from "@/types/question.types";

const TYPE_PILLS: { label: string; value: BankItemType | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Questions", value: "question" },
  { label: "Passages", value: "passage" },
];

interface QuestionFilterBarProps {
  filters: QuestionFilters;
  activeType: BankItemType | "all";
  viewMode: "grid" | "list";
  onTypeChange: (type: BankItemType | "all") => void;
  onSearchChange: (search: string) => void;
  onViewModeChange: (mode: "grid" | "list") => void;
  onOpenAdvancedFilters: () => void;
  hasActiveFilters: boolean;
}

export function QuestionFilterBar({
  filters,
  activeType,
  viewMode,
  onTypeChange,
  onSearchChange,
  onViewModeChange,
  onOpenAdvancedFilters,
  hasActiveFilters,
}: QuestionFilterBarProps) {
  return (
    <div className="flex flex-col gap-3">
      {/* Type pills + view toggle row */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1 rounded-lg bg-gray-100 p-1">
          {TYPE_PILLS.map((pill) => (
            <button
              key={pill.value}
              type="button"
              onClick={() => onTypeChange(pill.value)}
              className={cn(
                "rounded-md px-3 py-1 text-sm font-medium transition-colors",
                activeType === pill.value
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700",
              )}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {/* View mode toggle */}
          <div className="flex items-center rounded-md border border-border overflow-hidden">
            <button
              type="button"
              onClick={() => onViewModeChange("grid")}
              className={cn(
                "flex h-8 w-8 items-center justify-center transition-colors",
                viewMode === "grid"
                  ? "bg-gray-100 text-gray-900"
                  : "text-gray-400 hover:text-gray-600",
              )}
            >
              <LayoutGrid className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange("list")}
              className={cn(
                "flex h-8 w-8 items-center justify-center transition-colors",
                viewMode === "list"
                  ? "bg-gray-100 text-gray-900"
                  : "text-gray-400 hover:text-gray-600",
              )}
            >
              <List className="size-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Search + advanced filter row */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search questions or passages..."
            value={filters.search ?? ""}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn(
            "h-9 gap-1.5",
            hasActiveFilters && "border-primary text-primary",
          )}
          onClick={onOpenAdvancedFilters}
        >
          <SlidersHorizontal className="size-4" />
          Filters
          {hasActiveFilters && (
            <span className="flex size-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground font-bold">
              !
            </span>
          )}
        </Button>
      </div>
    </div>
  );
}
