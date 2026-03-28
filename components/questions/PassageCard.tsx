"use client";

import { useState } from "react";
import { Crown, Eye, Pencil, ChevronDown, ChevronRight, Copy, Trash2, Plus, BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { stripHtml } from "@/lib/strip-html";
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

interface PassageCardProps {
  passage: Passage;
  onView?: (p: Passage) => void;
  onDelete?: (p: Passage) => void;
  onDeleteQuestion?: (q: Question) => void;
  onViewQuestion?: (q: Question) => void;
}

export function PassageCard({ passage, onView, onDelete, onDeleteQuestion, onViewQuestion }: PassageCardProps) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const { data: fullPassage, isLoading } = useGetPassageById(passage.pId, expanded);
  const questions = fullPassage?.questions ?? [];
  const childCount = passage.childCount ?? questions.length;
  const plain = stripHtml(passage.content);
  const levelNames = Array.from(
    new Set(passage.mappedTo?.map((mapping) => mapping.levelName).filter(Boolean) ?? []),
  ) as string[];
  const topicNames = Array.from(
    new Set(passage.mappedTo?.map((mapping) => mapping.topicName).filter(Boolean) ?? []),
  ) as string[];

  return (
    <div className="group relative flex flex-col gap-0 rounded-xl border border-blue-100 bg-white shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      {/* Left border accent */}
      <div className="absolute inset-y-0 left-0 w-[3px] bg-blue-400" />

      <div className="flex flex-col gap-3 pl-5 pr-4 pt-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
              <BookOpen className="size-2.5" /> PASSAGE
            </span>
            {passage.isPremium && (
              <span className="flex items-center gap-0.5 rounded bg-yellow-50 px-1.5 py-0.5 text-[10px] font-semibold text-yellow-700">
                <Crown className="size-2.5" /> PREMIUM
              </span>
            )}
          </div>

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
            <Popover>
              <PopoverTrigger asChild>
                <button type="button" className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
                  <ChevronDown className="size-3.5" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-40 p-1" align="end">
                <button
                  type="button"
                  onClick={() => router.push(`/questions/add-update-question?pId=${passage.pId}&mode=add-child`)}
                  className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-xs hover:bg-gray-50"
                >
                  <Plus className="size-3" /> Add Question
                </button>
                <button type="button" className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-xs hover:bg-gray-50">
                  <Copy className="size-3" /> Duplicate
                </button>
                <button
                  type="button"
                  onClick={() => onDelete?.(passage)}
                  className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-xs text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="size-3" /> Delete
                </button>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {/* Title + pts */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <p className={cn("text-sm font-semibold text-gray-800 leading-snug", !passage.title && "italic text-gray-400")}>
              {passage.title ?? "Untitled Passage"}
            </p>
            <p className="mt-1 line-clamp-2 text-xs text-gray-500 leading-relaxed">{plain}</p>
            {levelNames.length > 0 || topicNames.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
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
              </div>
            ) : null}
          </div>
          {passage.totalMarks != null && (
            <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-600">
              {passage.totalMarks} PTS
            </span>
          )}
        </div>

        {/* Divider */}
        <div className="h-px bg-gray-100" />

        {/* Expand toggle */}
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-gray-700 transition-colors pb-0.5"
        >
          {expanded ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
          {childCount} Question{childCount !== 1 ? "s" : ""}
          <span className="text-gray-400">{expanded ? "· Collapse" : "· Expand"}</span>
        </button>
      </div>

      {/* Expanded questions */}
      {expanded && (
        <div className="flex flex-col gap-1.5 border-t border-gray-100 bg-gray-50/50 px-4 py-3">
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

      {/* Footer */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 text-[11px] text-gray-400 border-t border-gray-50">
        <span>{fmtDate(passage.createdAt)}</span>
        <Badge variant={STATUS_VARIANT[passage.status]} className="text-[10px]">
          {passage.status}
        </Badge>
      </div>
    </div>
  );
}
