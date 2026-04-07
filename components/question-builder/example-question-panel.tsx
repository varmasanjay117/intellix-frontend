"use client";

import { useState } from "react";
import { BookOpen, ChevronDown } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { QUESTION_TYPE_OPTIONS, QUESTION_TYPE_TONES } from "@/components/question-builder/lib/constants";
import { EXAMPLE_QUESTIONS } from "@/components/question-builder/lib/example-questions";
import type { QuestionType } from "@/types/question-builder.types";

// ─── Read-only preview ────────────────────────────────────────────────────────

function ExamplePreview({ type }: { type: QuestionType }) {
  const example = EXAMPLE_QUESTIONS[type];
  const correctArr = Array.isArray(example.correctAnswer)
    ? example.correctAnswer
    : [example.correctAnswer];

  return (
    <div className="space-y-5">
      {/* Description badge */}
      <p className="text-xs text-slate-500">{example.description}</p>

      {/* Question text */}
      <div>
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
          Question
        </p>
        <div
          className="rounded-lg border border-slate-100 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800"
          dangerouslySetInnerHTML={{ __html: example.questionText }}
        />
      </div>

      {/* Options (if any) */}
      {example.options && example.options.length > 0 && (
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Options
          </p>
          <div className="space-y-2">
            {example.options.map((opt) => {
              const isCorrect = correctArr.includes(opt.id);
              return (
                <div
                  key={opt.id}
                  className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 text-sm ${
                    isCorrect
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-slate-100 bg-white text-slate-700"
                  }`}
                >
                  <span className="shrink-0 font-bold">{opt.id}.</span>
                  <span className="flex-1" dangerouslySetInnerHTML={{ __html: opt.text }} />
                  {isCorrect && (
                    <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      Correct
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Correct answer for non-option types */}
      {(!example.options || example.options.length === 0) && (
        <div>
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Correct Answer
          </p>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            {Array.isArray(example.correctAnswer)
              ? example.correctAnswer.join(" / ")
              : example.correctAnswer}
          </div>
        </div>
      )}

      {/* Marks row */}
      <div className="flex gap-3">
        <div className="flex-1 rounded-lg border border-slate-100 bg-slate-50 px-4 py-3 text-center">
          <p className="text-lg font-bold text-slate-900">{example.marks}</p>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Marks</p>
        </div>
        <div className="flex-1 rounded-lg border border-slate-100 bg-slate-50 px-4 py-3 text-center">
          <p className="text-lg font-bold text-red-600">−{example.negativeMarks}</p>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Negative</p>
        </div>
      </div>

      {/* Hint */}
      {example.hint && (
        <div>
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">Hint</p>
          <p className="rounded-lg border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            {example.hint}
          </p>
        </div>
      )}

      {/* Explanation */}
      <div>
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">Explanation</p>
        <p className="rounded-lg border border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-600">
          {example.explanation}
        </p>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function ExampleQuestionPanel() {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selected, setSelected] = useState<QuestionType>("MCQ_SINGLE");

  const handleSelect = (type: QuestionType) => {
    setSelected(type);
    setPopoverOpen(false);
    setSheetOpen(true);
  };

  const selectedOption = QUESTION_TYPE_OPTIONS.find((o) => o.value === selected);

  return (
    <>
      <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="h-10 gap-1.5 rounded-full border-slate-200 bg-slate-50 px-4 text-xs font-semibold uppercase tracking-[0.12em] text-slate-600 hover:bg-slate-100"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Examples
            <ChevronDown className="h-3 w-3 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-52 p-1">
          {QUESTION_TYPE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => handleSelect(opt.value)}
              className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm hover:bg-slate-50"
            >
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${QUESTION_TYPE_TONES[opt.value]}`}
              >
                {opt.shortLabel}
              </span>
              <span className="text-xs text-slate-500">{opt.label}</span>
            </button>
          ))}
        </PopoverContent>
      </Popover>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="mb-5">
            <SheetTitle className="flex items-center gap-2 text-base">
              <BookOpen className="h-4 w-4 text-slate-400" />
              Example Question
              {selectedOption && (
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${QUESTION_TYPE_TONES[selected]}`}
                >
                  {selectedOption.shortLabel}
                </span>
              )}
            </SheetTitle>
          </SheetHeader>
          <ExamplePreview type={selected} />
        </SheetContent>
      </Sheet>
    </>
  );
}
