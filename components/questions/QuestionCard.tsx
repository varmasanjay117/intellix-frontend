"use client";

import { MoreVertical, Trash2, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { stripHtml } from "@/lib/strip-html";
import type { Question, QuestionType, QuestionStatus, DifficultyLevel, BloomsLevel } from "@/types/question.types";
import { cn } from "@/lib/utils";

const TYPE_LABELS: Record<QuestionType, string> = {
  mcq: "MCQ",
  msq: "MSQ",
  true_false: "T/F",
  short_answer: "Short",
  long_answer: "Long",
  fill_blank: "Fill",
  match: "Match",
};

const STATUS_VARIANT: Record<QuestionStatus, "default" | "success" | "warning" | "danger"> = {
  draft: "default",
  review: "warning",
  approved: "success",
  rejected: "danger",
};

const STATUS_LABELS: Record<QuestionStatus, string> = {
  draft: "Draft",
  review: "In Review",
  approved: "Approved",
  rejected: "Rejected",
};

const DIFFICULTY_COLORS: Record<DifficultyLevel, string> = {
  easy: "text-green-600 bg-green-50",
  medium: "text-yellow-600 bg-yellow-50",
  hard: "text-red-600 bg-red-50",
};

interface QuestionCardProps {
  question: Question;
  onEdit?: (question: Question) => void;
  onDelete?: (question: Question) => void;
}

export function QuestionCard({ question, onEdit, onDelete }: QuestionCardProps) {
  const plainText = stripHtml(question.questionText);

  return (
    <div className="group relative flex flex-col gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {question.questionType && (
            <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[11px] font-semibold text-gray-600">
              {TYPE_LABELS[question.questionType]}
            </span>
          )}
          {question.status && (
            <Badge variant={STATUS_VARIANT[question.status]} className="text-[11px]">
              {STATUS_LABELS[question.status]}
            </Badge>
          )}
          {question.difficulty && (
            <span
              className={cn(
                "rounded px-1.5 py-0.5 text-[11px] font-medium",
                DIFFICULTY_COLORS[question.difficulty],
              )}
            >
              {question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1)}
            </span>
          )}
        </div>

        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="shrink-0 rounded-md p-1 text-gray-400 opacity-0 group-hover:opacity-100 hover:bg-gray-100 hover:text-gray-600 transition-all"
            >
              <MoreVertical className="size-4" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-36 p-1" align="end">
            <button
              type="button"
              onClick={() => onEdit?.(question)}
              className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
            >
              <Pencil className="size-3.5" /> Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete?.(question)}
              className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-destructive hover:bg-red-50"
            >
              <Trash2 className="size-3.5" /> Delete
            </button>
          </PopoverContent>
        </Popover>
      </div>

      {/* Question text */}
      <p className="line-clamp-3 text-sm text-gray-800 leading-relaxed">{plainText}</p>

      {/* Footer */}
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          {question.marks != null && (
            <span>{question.marks} mark{question.marks !== 1 ? "s" : ""}</span>
          )}
          {question.bloomsLevel && (
            <span className="capitalize">{question.bloomsLevel}</span>
          )}
        </div>
        {question.tags && question.tags.length > 0 && (
          <div className="flex items-center gap-1">
            {question.tags.slice(0, 2).map((tag) => (
              <span key={tag} className="rounded bg-gray-50 px-1.5 py-0.5 text-[10px] text-gray-500">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
