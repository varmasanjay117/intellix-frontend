"use client";

import { CheckCircle2, Pencil, Trash2 } from "lucide-react";

import type { Assessment } from "@/types/assessment.types";

const COMPLEXITY_STYLES = {
  low: "text-emerald-700",
  medium: "text-amber-700",
  high: "text-rose-700",
} as const;

const COMPLEXITY_LABELS = {
  low: "Low",
  medium: "Medium",
  high: "High",
} as const;

interface AssessmentCardProps {
  assessment: Assessment;
  selected: boolean;
  onToggle: (id: string) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export function AssessmentCard({
  assessment,
  selected,
  onToggle,
  onEdit,
  onDelete,
}: AssessmentCardProps) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      onClick={() => onToggle(assessment.id)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onToggle(assessment.id);
        }
      }}
      className={[
        "group flex h-full min-h-[320px] cursor-pointer flex-col rounded-2xl border bg-white p-6 text-left shadow-sm transition-all duration-200",
        "hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30",
        selected
          ? "border-emerald-500 shadow-md ring-1 ring-emerald-500/20"
          : "border-slate-200 hover:border-slate-300",
      ].join(" ")}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {assessment.tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium capitalize text-slate-600"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {onEdit ? (
            <button
              type="button"
              aria-label={`Edit ${assessment.title}`}
              onClick={(event) => {
                event.stopPropagation();
                onEdit(assessment.id);
              }}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <Pencil className="h-4 w-4" />
            </button>
          ) : null}

          {onDelete ? (
            <button
              type="button"
              aria-label={`Delete ${assessment.title}`}
              onClick={(event) => {
                event.stopPropagation();
                onDelete(assessment.id);
              }}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          ) : null}

          {selected ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-500" strokeWidth={2.5} />
          ) : (
            <span className="flex h-5 w-5 rounded-full border-2 border-slate-300 bg-white transition-colors group-hover:border-emerald-400" />
          )}
        </div>
      </div>

      <div className="mt-5">
        <h3 className="text-[18px] font-semibold leading-snug text-slate-900">
          {assessment.title}
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">
          {assessment.description}
        </p>
      </div>

      <div className="mt-auto grid grid-cols-3 gap-3 border-t border-slate-100 pt-5">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-slate-500">Questions</p>
          <p className="mt-1 text-sm font-semibold text-slate-900">
            {assessment.questionCount}
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-slate-500">Duration</p>
          <p className="mt-1 text-sm font-semibold text-slate-900">
            {assessment.durationMinutes} min
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-slate-500">Complexity level</p>
          <div className="mt-1 flex items-center gap-2">
            <span
              className={[
                "h-2 w-2 rounded-full bg-current",
                COMPLEXITY_STYLES[assessment.complexity],
              ].join(" ")}
            />
            <span
              className={[
                "text-sm font-semibold",
                COMPLEXITY_STYLES[assessment.complexity],
              ].join(" ")}
            >
              {COMPLEXITY_LABELS[assessment.complexity]}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
