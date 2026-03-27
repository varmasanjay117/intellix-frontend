"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, MoreVertical, Trash2, Pencil, Plus, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { stripHtml } from "@/lib/strip-html";
import { useGetPassageQuestions } from "@/services/question.service";
import { PassageQuestionRow } from "./PassageQuestionRow";
import type { Passage, Question, QuestionStatus } from "@/types/question.types";

const STATUS_VARIANT: Record<QuestionStatus, "default" | "success" | "warning" | "danger"> = {
  draft: "default",
  review: "warning",
  approved: "success",
  rejected: "danger",
};

interface PassageListRowProps {
  passage: Passage;
  onEdit?: (passage: Passage) => void;
  onDelete?: (passage: Passage) => void;
  onAddQuestion?: (passage: Passage) => void;
  onEditQuestion?: (question: Question) => void;
  onDeleteQuestion?: (question: Question) => void;
}

export function PassageListRow({
  passage,
  onEdit,
  onDelete,
  onAddQuestion,
  onEditQuestion,
  onDeleteQuestion,
}: PassageListRowProps) {
  const [expanded, setExpanded] = useState(false);
  const plainText = stripHtml(passage.passageText);

  const { data: questions, isLoading } = useGetPassageQuestions(passage.pId, expanded);

  return (
    <div className="rounded-xl border border-blue-100 bg-white shadow-sm overflow-hidden">
      {/* Row */}
      <div className="flex items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="shrink-0 rounded-md p-0.5 text-blue-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
        >
          {expanded ? (
            <ChevronDown className="size-4" />
          ) : (
            <ChevronRight className="size-4" />
          )}
        </button>

        <span className="shrink-0 rounded bg-blue-100 px-1.5 py-0.5 text-[11px] font-semibold text-blue-700">
          Passage
        </span>

        <p className="flex-1 line-clamp-1 text-sm text-gray-800">
          {passage.title ?? plainText}
        </p>

        {passage.questionCount != null && (
          <span className="shrink-0 text-xs text-muted-foreground">
            {passage.questionCount}q
          </span>
        )}

        {passage.status && (
          <Badge variant={STATUS_VARIANT[passage.status]} className="shrink-0 text-[11px]">
            {passage.status}
          </Badge>
        )}

        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="shrink-0 rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
            >
              <MoreVertical className="size-4" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-44 p-1" align="end">
            <button
              type="button"
              onClick={() => onAddQuestion?.(passage)}
              className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
            >
              <Plus className="size-3.5" /> Add Question
            </button>
            <button
              type="button"
              onClick={() => onEdit?.(passage)}
              className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
            >
              <Pencil className="size-3.5" /> Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete?.(passage)}
              className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-destructive hover:bg-red-50"
            >
              <Trash2 className="size-3.5" /> Delete
            </button>
          </PopoverContent>
        </Popover>
      </div>

      {/* Expanded child rows */}
      {expanded && (
        <div className="border-t border-blue-50 bg-blue-50/20 px-4 py-3 flex flex-col gap-2">
          {isLoading ? (
            <div className="flex items-center justify-center py-3">
              <Loader2 className="size-5 animate-spin text-blue-400" />
            </div>
          ) : questions && questions.length > 0 ? (
            questions.map((q, i) => (
              <PassageQuestionRow
                key={q.qId}
                question={q}
                index={i}
                onEdit={onEditQuestion}
                onDelete={onDeleteQuestion}
              />
            ))
          ) : (
            <p className="py-3 text-center text-sm text-muted-foreground">No questions yet.</p>
          )}
          <button
            type="button"
            onClick={() => onAddQuestion?.(passage)}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-blue-200 py-2 text-xs font-medium text-blue-500 hover:border-blue-300 hover:text-blue-600 transition-colors mt-1"
          >
            <Plus className="size-3.5" />
            Add question to passage
          </button>
        </div>
      )}
    </div>
  );
}
