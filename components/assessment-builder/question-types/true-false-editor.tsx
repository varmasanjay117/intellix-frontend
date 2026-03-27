import { Check } from "lucide-react";
import { QuestionFooterSettings } from "@/components/assessment-builder/question-footer-settings";
import { PointsTimeRow } from "@/components/assessment-builder/shared/points-time-row";
import { SectionLabel } from "@/components/assessment-builder/shared/section-label";
import type { TrueFalseQuestion } from "@/components/assessment-builder/lib/types";
import { cn } from "@/lib/utils";

const choices = [
  { label: "True", value: "true" },
  { label: "False", value: "false" },
] as const;

export function TrueFalseEditor({
  question,
  onChange,
}: {
  question: TrueFalseQuestion;
  onChange: (question: TrueFalseQuestion) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <SectionLabel title="Correct answer" />
      <div className="grid gap-3 md:grid-cols-2">
        {choices.map((choice) => (
          <button
            key={choice.label}
            type="button"
            onClick={() => onChange({ ...question, correctAnswer: choice.value })}
            className={cn(
              "flex items-center justify-between rounded-[24px] border px-5 py-5 text-left transition",
              question.correctAnswer === choice.value
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-slate-50 text-slate-700",
            )}
          >
            <span className="text-base font-semibold">{choice.label}</span>
            {question.correctAnswer === choice.value ? <Check className="size-4" /> : null}
          </button>
        ))}
      </div>

      <QuestionFooterSettings>
        <PointsTimeRow
          marks={question.marks}
          negativeMarks={question.negativeMarks}
          timeLimit={question.timeLimit}
          onPointsChange={(marks) => onChange({ ...question, marks })}
          onNegativeMarksChange={(negativeMarks) => onChange({ ...question, negativeMarks })}
          onTimeLimitChange={(timeLimit) => onChange({ ...question, timeLimit })}
        />
      </QuestionFooterSettings>
    </div>
  );
}
