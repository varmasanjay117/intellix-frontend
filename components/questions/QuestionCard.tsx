"use client";

import { Crown, Eye, Pencil, ChevronDown, Copy, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { stripHtml } from "@/lib/strip-html";
import { cn } from "@/lib/utils";
import type { Question, QuestionType, QuestionStatus, DifficultyLevel } from "@/types/question.types";
import { useRouter } from "next/navigation";

const TYPE_LABELS: Record<QuestionType, string> = {
  MCQ_SINGLE: "MULTIPLE CHOICE",
  MCQ_MULTIPLE: "MULTI-SELECT",
  TRUE_FALSE: "TRUE / FALSE",
  FILL_BLANK: "FILL IN THE BLANK",
  SHORT_ANSWER: "SHORT ANSWER",
  INTEGER: "INTEGER",
  VIDEO: "VIDEO",
  AUDIO: "AUDIO",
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

const DIFF_CONFIG: Record<DifficultyLevel, { dot: string; label: string }> = {
  EASY:   { dot: "bg-green-500",  label: "EASY" },
  MEDIUM: { dot: "bg-amber-500",  label: "MEDIUM" },
  HARD:   { dot: "bg-red-500",    label: "HARD" },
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

interface QuestionCardProps {
  question: Question;
  onView?: (q: Question) => void;
  onDelete?: (q: Question) => void;
}

export function QuestionCard({ question, onView, onDelete }: QuestionCardProps) {
  const router = useRouter();
  const plain = stripHtml(question.questionText);
  const diff = DIFF_CONFIG[question.difficulty];
  const levelNames = Array.from(
    new Set(question.mappedTo?.map((mapping) => mapping.levelName).filter(Boolean) ?? []),
  ) as string[];
  const topicNames = Array.from(
    new Set(question.mappedTo?.map((mapping) => mapping.topicName).filter(Boolean) ?? []),
  ) as string[];

  return (
    <div className="group relative flex flex-col gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={cn("rounded px-2 py-0.5 text-[10px] font-bold tracking-wide", TYPE_COLORS[question.type])}>
            {TYPE_LABELS[question.type]}
          </span>
          {question.isPremium && (
            <span className="flex items-center gap-0.5 rounded bg-yellow-50 px-1.5 py-0.5 text-[10px] font-semibold text-yellow-700">
              <Crown className="size-2.5" /> PREMIUM
            </span>
          )}
        </div>

        {/* Hover actions */}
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
          <Popover>
            <PopoverTrigger asChild>
              <button type="button" className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
                <ChevronDown className="size-3.5" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-36 p-1" align="end">
              <button type="button" className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-xs hover:bg-gray-50">
                <Copy className="size-3" /> Duplicate
              </button>
              <button
                type="button"
                onClick={() => onDelete?.(question)}
                className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-xs text-red-600 hover:bg-red-50"
              >
                <Trash2 className="size-3" /> Delete
              </button>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Question text */}
      <div className="flex items-start justify-between gap-2">
        <p className="flex-1 min-w-0 line-clamp-3 text-sm font-medium text-gray-800 leading-snug">{plain}</p>
        <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-600">
          {question.marks} PTS
        </span>
      </div>

      {levelNames.length > 0 || topicNames.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {levelNames.slice(0, 2).map((levelName) => (
            <span
              key={levelName}
              className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-600"
            >
              Level: {levelName}
            </span>
          ))}
          {topicNames.slice(0, 2).map((topicName) => (
            <span
              key={topicName}
              className="rounded-full bg-blue-50 px-2 py-1 text-[10px] font-medium text-blue-700"
            >
              Topic: {topicName}
            </span>
          ))}
          {levelNames.length + topicNames.length > 4 ? (
            <span className="rounded-full bg-slate-50 px-2 py-1 text-[10px] font-medium text-slate-500">
              +{levelNames.length + topicNames.length - 4} more
            </span>
          ) : null}
        </div>
      ) : null}

      {/* Footer */}
      <div className="flex items-center justify-between gap-2 text-[11px] text-gray-400">
        <div className="flex items-center gap-1.5">
          <span className={cn("size-1.5 rounded-full", diff.dot)} />
          <span className="font-medium text-gray-500">{diff.label}</span>
          <span className="text-gray-300">·</span>
          <span>{fmtDate(question.createdAt)}</span>
        </div>
        <Badge variant={STATUS_VARIANT[question.status]} className="text-[10px]">
          {question.status}
        </Badge>
      </div>
    </div>
  );
}
