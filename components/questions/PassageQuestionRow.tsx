"use client";

import { MoreVertical, Trash2, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { stripHtml } from "@/lib/strip-html";
import type { Question, QuestionType, QuestionStatus } from "@/types/question.types";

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

interface PassageQuestionRowProps {
  question: Question;
  index: number;
  onEdit?: (question: Question) => void;
  onDelete?: (question: Question) => void;
}

export function PassageQuestionRow({ question, index, onEdit, onDelete }: PassageQuestionRowProps) {
  const plainText = stripHtml(question.questionText);

  return (
    <div className="group flex items-center gap-3 rounded-lg border border-blue-50 bg-blue-50/30 px-3 py-2.5 hover:bg-blue-50/60 transition-colors">
      {/* Index */}
      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[11px] font-semibold text-blue-600">
        {index + 1}
      </span>

      {/* Type */}
      {question.questionType && (
        <span className="shrink-0 rounded bg-white px-1.5 py-0.5 text-[11px] font-semibold text-gray-600 border border-gray-100">
          {TYPE_LABELS[question.questionType]}
        </span>
      )}

      {/* Question text */}
      <p className="flex-1 line-clamp-1 text-sm text-gray-700">{plainText}</p>

      {/* Status */}
      {question.status && (
        <Badge variant={STATUS_VARIANT[question.status]} className="shrink-0 text-[11px]">
          {question.status}
        </Badge>
      )}

      {/* Marks */}
      {question.marks != null && (
        <span className="shrink-0 text-xs text-muted-foreground">{question.marks}m</span>
      )}

      {/* Actions */}
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="shrink-0 rounded-md p-0.5 text-gray-400 opacity-0 group-hover:opacity-100 hover:bg-white hover:text-gray-600 transition-all"
          >
            <MoreVertical className="size-3.5" />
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
