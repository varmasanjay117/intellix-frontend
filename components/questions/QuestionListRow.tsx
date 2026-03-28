"use client";

import { Crown, Eye, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { stripHtml } from "@/lib/strip-html";
import { cn } from "@/lib/utils";
import type { Question, QuestionType, QuestionStatus, DifficultyLevel } from "@/types/question.types";
import { useRouter } from "next/navigation";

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

const DIFF_DOT: Record<DifficultyLevel, string> = {
  EASY: "bg-green-500",
  MEDIUM: "bg-amber-500",
  HARD: "bg-red-500",
};

const STATUS_VARIANT: Record<QuestionStatus, "default" | "success" | "warning" | "danger" | "secondary"> = {
  DRAFT:     "default",
  REVIEW:    "warning",
  PUBLISHED: "success",
  ARCHIVED:  "secondary",
  REJECTED:  "danger",
};

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

interface QuestionListRowProps {
  question: Question;
  onView?: (q: Question) => void;
  onDelete?: (q: Question) => void;
}

export function QuestionListRow({ question, onView, onDelete }: QuestionListRowProps) {
  const router = useRouter();
  const plain = stripHtml(question.questionText);
  const levelNames = Array.from(
    new Set(question.mappedTo?.map((mapping) => mapping.levelName).filter(Boolean) ?? []),
  ) as string[];
  const topicNames = Array.from(
    new Set(question.mappedTo?.map((mapping) => mapping.topicName).filter(Boolean) ?? []),
  ) as string[];
  const mappingSummary = [levelNames[0], topicNames[0]].filter(Boolean).join(" • ");

  return (
    <div className="group flex items-center gap-3 rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm hover:shadow-md transition-shadow">
      {/* Type */}
      <span className={cn("shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold w-12 text-center", TYPE_COLORS[question.type])}>
        {TYPE_LABELS[question.type]}
      </span>

      {/* Premium icon */}
      {question.isPremium && <Crown className="size-3.5 shrink-0 text-yellow-500" />}

      {/* Question text */}
      <div className="min-w-0 flex-1">
        <p className="line-clamp-1 text-sm text-gray-800">{plain}</p>
        {mappingSummary ? (
          <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{mappingSummary}</p>
        ) : null}
      </div>

      {/* Difficulty */}
      <div className="flex shrink-0 items-center gap-1 text-xs text-gray-500">
        <span className={cn("size-1.5 rounded-full", DIFF_DOT[question.difficulty])} />
        {question.difficulty}
      </div>

      {/* Marks */}
      <span className="shrink-0 text-xs font-medium text-gray-600 w-10 text-right">{question.marks}pts</span>

      {/* Status */}
      <div className="shrink-0 w-24 text-right">
        <Badge variant={STATUS_VARIANT[question.status]} className="text-[10px]">
          {question.status}
        </Badge>
      </div>

      {/* Date */}
      <span className="shrink-0 text-xs text-gray-400 w-24 text-right">{fmtDate(question.createdAt)}</span>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <button type="button" onClick={() => onView?.(question)} className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
          <Eye className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={() => router.push(`/questions/add-update-question?qId=${question.qId}&mode=update`)}
          className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
        >
          <Pencil className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onDelete?.(question)}
          className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>
    </div>
  );
}
