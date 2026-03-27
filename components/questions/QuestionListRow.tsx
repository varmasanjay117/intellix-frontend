"use client";

import { MoreVertical, Trash2, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { stripHtml } from "@/lib/strip-html";
import type { Question, QuestionType, QuestionStatus } from "@/types/question.types";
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

interface QuestionListRowProps {
  question: Question;
  onEdit?: (question: Question) => void;
  onDelete?: (question: Question) => void;
}

export function QuestionListRow({ question, onEdit, onDelete }: QuestionListRowProps) {
  const plainText = stripHtml(question.questionText);

  return (
    <div className="group flex items-center gap-4 rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm hover:shadow-md transition-shadow">
      {/* Type badge */}
      <span className="w-12 shrink-0 rounded bg-gray-100 px-1.5 py-0.5 text-center text-[11px] font-semibold text-gray-600">
        {question.questionType ? TYPE_LABELS[question.questionType] : "—"}
      </span>

      {/* Question text */}
      <p className="flex-1 line-clamp-1 text-sm text-gray-800">{plainText}</p>

      {/* Status */}
      <div className="shrink-0">
        {question.status && (
          <Badge variant={STATUS_VARIANT[question.status]} className="text-[11px]">
            {question.status.charAt(0).toUpperCase() + question.status.slice(1)}
          </Badge>
        )}
      </div>

      {/* Difficulty */}
      <span
        className={cn(
          "shrink-0 text-xs capitalize",
          question.difficulty === "easy"
            ? "text-green-600"
            : question.difficulty === "medium"
              ? "text-yellow-600"
              : question.difficulty === "hard"
                ? "text-red-600"
                : "text-muted-foreground",
        )}
      >
        {question.difficulty ?? "—"}
      </span>

      {/* Marks */}
      <span className="shrink-0 text-xs text-muted-foreground">
        {question.marks != null ? `${question.marks}m` : "—"}
      </span>

      {/* Actions */}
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
  );
}
