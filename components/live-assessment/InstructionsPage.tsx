"use client";

import { Clock, FileText, Star, AlertTriangle, CheckCircle2, BookOpen } from "lucide-react";
import type { LiveTest } from "@/types/live-assessment.types";

interface Props {
  test: LiveTest;
  onStart: () => void;
  isStarting: boolean;
}

export function InstructionsPage({ test, onStart, isStarting }: Props) {
  const formattedEnd = test.endTime
    ? new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(new Date(test.endTime))
    : null;

  const stats = [
    {
      icon: FileText,
      label: "Total Questions",
      value: test.totalQuestions,
      color: "bg-blue-50 text-blue-600",
    },
    {
      icon: Clock,
      label: "Duration",
      value: `${test.duration} min`,
      color: "bg-purple-50 text-purple-600",
    },
    {
      icon: Star,
      label: "Total Marks",
      value: test.totalMarks,
      color: "bg-amber-50 text-amber-600",
    },
    ...(test.passingMarks
      ? [
          {
            icon: CheckCircle2,
            label: "Passing Marks",
            value: test.passingMarks,
            color: "bg-emerald-50 text-emerald-600",
          },
        ]
      : []),
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#f8f9fa]">

      {/* Navbar */}
      <header className="flex h-16 items-center border-b border-slate-200 bg-white px-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900">
            <span className="text-sm font-bold text-white">I</span>
          </div>
          <span className="text-base font-semibold text-slate-900">Intellix</span>
          <span className="mx-2 h-5 w-px bg-slate-300" />
          <span className="text-sm text-slate-500">{test.title}</span>
        </div>
      </header>

      {/* Body */}
      <div className="mx-auto w-full max-w-2xl flex-1 px-4 py-10">

        {/* Title card */}
        <div className="mb-6 overflow-hidden rounded-2xl bg-slate-900 px-8 py-8 text-white shadow-lg">
          <div className="mb-2 flex items-center gap-2 text-slate-400">
            <BookOpen className="h-4 w-4" />
            <span className="text-xs font-medium uppercase tracking-wide">Live Assessment</span>
          </div>
          <h1 className="text-2xl font-bold leading-snug">{test.title}</h1>
          {test.description && (
            <div
              className="mt-2 text-sm leading-relaxed text-slate-300 prose-invert"
              dangerouslySetInnerHTML={{ __html: test.description }}
            />
          )}
          {formattedEnd && (
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-200">
              <Clock className="h-3.5 w-3.5" />
              Closes {formattedEnd}
            </p>
          )}
        </div>

        {/* Stats grid */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map(({ icon: Icon, label, value, color }) => (
            <div
              key={label}
              className="flex flex-col items-center rounded-xl border border-slate-200 bg-white px-4 py-5 shadow-sm"
            >
              <div className={`mb-2 flex h-10 w-10 items-center justify-center rounded-full ${color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold text-slate-900">{value}</span>
              <span className="mt-0.5 text-center text-[11px] text-slate-500">{label}</span>
            </div>
          ))}
        </div>

        {/* Warnings */}
        {test.negativeMarking && (
          <div className="mb-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p className="text-sm text-amber-700">
              <span className="font-semibold">Negative marking is enabled.</span> Incorrect answers will deduct marks.
            </p>
          </div>
        )}

        {/* Instructions */}
        {test.instructions && (
          <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-slate-700">
              <FileText className="h-4 w-4" />
              Instructions
            </h2>
            <div
              className="prose prose-sm max-w-none text-sm leading-relaxed text-slate-600"
              dangerouslySetInnerHTML={{ __html: test.instructions }}
            />
          </div>
        )}

        {/* Rules checklist */}
        <div className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-700">
            Before you begin
          </h2>
          <ul className="space-y-2.5">
            {[
              "Make sure you have a stable internet connection.",
              "Do not refresh or close the browser during the assessment.",
              "Once started, the timer cannot be paused.",
              "Submit before the deadline — the assessment auto-submits when time runs out.",
            ].map((rule) => (
              <li key={rule} className="flex items-start gap-2.5 text-sm text-slate-600">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                {rule}
              </li>
            ))}
          </ul>
        </div>

        {/* CTA */}
        <button
          type="button"
          onClick={onStart}
          disabled={isStarting}
          className="w-full rounded-xl bg-slate-900 py-4 text-sm font-bold tracking-wide text-white shadow-md transition-all hover:bg-slate-700 active:scale-[0.99] disabled:opacity-60"
        >
          {isStarting ? "Starting…" : "Start Assessment →"}
        </button>
      </div>
    </div>
  );
}
