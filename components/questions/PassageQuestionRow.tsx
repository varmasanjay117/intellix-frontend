"use client";

import { Pencil, Trash2, GripVertical, Eye } from "lucide-react";
import type { Question, QuestionType } from "@/types/question.types";
import { stripHtml } from "@/lib/strip-html";
import { cn } from "@/lib/utils";

const TYPE_LABELS: Record<QuestionType, string> = {
  MCQ_SINGLE: "MCQ",
  MCQ_MULTIPLE: "MSQ",
  TRUE_FALSE: "T/F",
  FILL_BLANK: "Fill",
  SHORT_ANSWER: "Short",
  INTEGER: "Int",
  VIDEO: "Video",
  AUDIO: "Audio",
};

const TYPE_COLORS: Record<QuestionType, string> = {
  MCQ_SINGLE: "bg-green-50 text-green-700",
  MCQ_MULTIPLE: "bg-green-50 text-green-700",
  TRUE_FALSE: "bg-blue-50 text-blue-700",
  FILL_BLANK: "bg-amber-50 text-amber-700",
  SHORT_ANSWER: "bg-purple-50 text-purple-700",
  INTEGER: "bg-pink-50 text-pink-700",
  VIDEO: "bg-red-50 text-red-700",
  AUDIO: "bg-cyan-50 text-cyan-700",
};

const SEQUENCE_EMOJIS = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩"];

interface PassageQuestionRowProps {
  question: Question;
  index: number;
  onView?: (q: Question) => void;
  onEdit?: (q: Question) => void;
  onDelete?: (q: Question) => void;
}

export function PassageQuestionRow({ question, index, onView, onEdit, onDelete }: PassageQuestionRowProps) {
  const plain = stripHtml(question.questionText);
  const truncated = plain.length > 60 ? plain.slice(0, 60) + "…" : plain;

  return (
    <div className="group flex items-center gap-2.5 rounded-lg border border-gray-100 bg-white px-3 py-2 hover:bg-gray-50 transition-colors">
      {/* Drag handle */}
      <GripVertical className="size-3.5 shrink-0 text-gray-300 group-hover:text-gray-400 cursor-grab" />

      {/* Sequence */}
      <span className="shrink-0 text-sm text-gray-500 select-none">
        {SEQUENCE_EMOJIS[index] ?? `${index + 1}.`}
      </span>

      {/* Type badge */}
      <span className={cn(
        "shrink-0 rounded px-1.5 py-0.5 text-[11px] font-semibold",
        TYPE_COLORS[question.type],
      )}>
        {TYPE_LABELS[question.type]}
      </span>

      {/* Question text */}
      <p className="flex-1 min-w-0 text-xs text-gray-700 truncate">{truncated}</p>

      {/* Marks */}
      <span className="shrink-0 text-[11px] text-gray-400">{question.marks}pt</span>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          type="button"
          onClick={() => onView?.(question)}
          className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors"
        >
          <Eye className="size-3" />
        </button>
        <button
          type="button"
          onClick={() => onEdit?.(question)}
          className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors"
        >
          <Pencil className="size-3" />
        </button>
        <button
          type="button"
          onClick={() => onDelete?.(question)}
          className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <Trash2 className="size-3" />
        </button>
      </div>
    </div>
  );
}
