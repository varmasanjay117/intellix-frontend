"use client";

import { useState } from "react";
import { Crown, Eye, Pencil, Trash2, ChevronDown, ChevronRight, BookOpen, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useGetPassageById } from "@/services/question.service";
import { PassageQuestionRow } from "./PassageQuestionRow";
import type { Passage, Question, QuestionStatus } from "@/types/question.types";
import { useRouter } from "next/navigation";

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

interface PassageListRowProps {
  passage: Passage;
  onView?: (p: Passage) => void;
  onDelete?: (p: Passage) => void;
  onDeleteQuestion?: (q: Question) => void;
  onViewQuestion?: (q: Question) => void;
}

export function PassageListRow({ passage, onView, onDelete, onDeleteQuestion, onViewQuestion }: PassageListRowProps) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const { data: fullPassage, isLoading } = useGetPassageById(passage.pId, expanded);
  const questions = fullPassage?.questions ?? [];
  const childCount = passage.childCount ?? questions.length;
  const levelNames = Array.from(
    new Set(passage.mappedTo?.map((mapping) => mapping.levelName).filter(Boolean) ?? []),
  ) as string[];
  const topicNames = Array.from(
    new Set(passage.mappedTo?.map((mapping) => mapping.topicName).filter(Boolean) ?? []),
  ) as string[];
  const mappingSummary = [levelNames[0], topicNames[0]].filter(Boolean).join(" • ");

  return (
    <div className="rounded-xl border border-blue-100 bg-white shadow-sm overflow-hidden">
      {/* Main row */}
      <div className="group flex items-center gap-3 px-4 py-3 hover:bg-blue-50/20 transition-colors">
        {/* Expand toggle */}
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="shrink-0 rounded-md p-1 text-blue-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
        >
          {expanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
        </button>

        {/* Type badge */}
        <span className="flex shrink-0 items-center gap-1 rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 w-[72px] justify-center">
          <BookOpen className="size-2.5" /> PASSAGE
        </span>

        {/* Premium */}
        {passage.isPremium && <Crown className="size-3.5 shrink-0 text-yellow-500" />}

        {/* Title + child count */}
        <div className="flex-1 min-w-0 flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className={cn("line-clamp-1 text-sm font-medium text-gray-800", !passage.title && "italic text-gray-400")}>
                {passage.title ?? "Untitled Passage"}
              </p>
              <span className="shrink-0 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-600">
                {childCount} Q
              </span>
            </div>
            {mappingSummary ? (
              <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{mappingSummary}</p>
            ) : null}
          </div>
        </div>

        {/* Blank for difficulty col */}
        <span className="shrink-0 w-16" />

        {/* Total marks */}
        <span className="shrink-0 text-xs font-medium text-gray-600 w-10 text-right">
          {passage.totalMarks != null ? `${passage.totalMarks}pts` : "—"}
        </span>

        {/* Status */}
        <div className="shrink-0 w-24 text-right">
          <Badge variant={STATUS_VARIANT[passage.status]} className="text-[10px]">
            {passage.status}
          </Badge>
        </div>

        {/* Date */}
        <span className="shrink-0 text-xs text-gray-400 w-24 text-right">{fmtDate(passage.createdAt)}</span>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button type="button" onClick={() => onView?.(passage)} className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
            <Eye className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => router.push(`/questions/add-update-question?pId=${passage.pId}&mode=update`)}
            className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            <Pencil className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete?.(passage)}
            className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Expanded child questions */}
      {expanded && (
        <div className="border-t border-blue-50 bg-blue-50/20 px-6 py-3 flex flex-col gap-1.5">
          {isLoading ? (
            <div className="flex items-center gap-2 py-2 text-xs text-gray-400">
              <div className="size-3 animate-spin rounded-full border border-gray-300 border-t-gray-600" />
              Loading questions…
            </div>
          ) : questions.length > 0 ? (
            questions.map((q, i) => (
              <PassageQuestionRow
                key={q.qId}
                question={q}
                index={i}
                onView={onViewQuestion}
                onEdit={(q) => router.push(`/questions/add-update-question?qId=${q.qId}&mode=update`)}
                onDelete={onDeleteQuestion}
              />
            ))
          ) : (
            <p className="py-2 text-center text-xs text-gray-400">No questions yet.</p>
          )}
          <button
            type="button"
            onClick={() => router.push(`/questions/add-update-question?pId=${passage.pId}&mode=add-child`)}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-blue-200 py-2 text-xs font-medium text-blue-500 hover:border-blue-300 hover:text-blue-600 transition-colors mt-1"
          >
            <Plus className="size-3" />
            Add question to passage
          </button>
        </div>
      )}
    </div>
  );
}
