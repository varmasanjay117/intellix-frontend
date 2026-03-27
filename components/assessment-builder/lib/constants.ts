import type { QuestionType } from "@/components/assessment-builder/lib/types";

export const QUESTION_TYPE_OPTIONS: Array<{ value: QuestionType; label: string; shortLabel: string }> = [
  { value: "MCQ_SINGLE", label: "Single Select MCQ", shortLabel: "Single MCQ" },
  { value: "MCQ_MULTIPLE", label: "Multiple Select MCQ", shortLabel: "Multiple MCQ" },
  { value: "TRUE_FALSE", label: "True / False", shortLabel: "True/False" },
  { value: "FILL_BLANK", label: "Fill in the Blank", shortLabel: "Fill Blank" },
  { value: "SHORT_ANSWER", label: "Short Answer", shortLabel: "Short Answer" },
  { value: "INTEGER", label: "Integer", shortLabel: "Integer" },
  { value: "VIDEO", label: "Video Response", shortLabel: "Video" },
  { value: "AUDIO", label: "Audio Response", shortLabel: "Audio" },
];

export const QUESTION_TYPE_LABELS = Object.fromEntries(
  QUESTION_TYPE_OPTIONS.map((item) => [item.value, item.shortLabel]),
) as Record<QuestionType, string>;

export const QUESTION_TYPE_TONES = {
  MCQ_SINGLE: "bg-slate-100 text-slate-700",
  MCQ_MULTIPLE: "bg-zinc-100 text-zinc-700",
  TRUE_FALSE: "bg-emerald-50 text-emerald-700",
  FILL_BLANK: "bg-amber-50 text-amber-700",
  SHORT_ANSWER: "bg-sky-50 text-sky-700",
  INTEGER: "bg-violet-50 text-violet-700",
  VIDEO: "bg-rose-50 text-rose-700",
  AUDIO: "bg-cyan-50 text-cyan-700",
} as const satisfies Record<QuestionType, string>;
