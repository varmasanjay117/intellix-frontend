import { Input } from "@/components/ui/input";
import { QuestionFooterSettings } from "@/components/assessment-builder/question-footer-settings";
import { PointsTimeRow } from "@/components/assessment-builder/shared/points-time-row";
import { SectionLabel } from "@/components/assessment-builder/shared/section-label";
import type { IntegerQuestion } from "@/components/assessment-builder/lib/types";

export function IntegerEditor({
  question,
  onChange,
}: {
  question: IntegerQuestion;
  onChange: (question: IntegerQuestion) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <SectionLabel title="Numeric answer" />
      <div className="grid gap-4 rounded-[28px] border border-slate-200 bg-slate-50 p-4 md:grid-cols-3">
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-slate-700">Correct answer</span>
          <Input
            type="number"
            value={question.correctAnswer ?? ""}
            onChange={(event) =>
              onChange({ ...question, correctAnswer: event.target.value === "" ? null : Number(event.target.value) })
            }
            className="h-11 border-none bg-white shadow-none"
          />
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-slate-700">Min value</span>
          <Input
            type="number"
            value={question.minValue ?? ""}
            onChange={(event) => onChange({ ...question, minValue: Number(event.target.value) || undefined })}
            className="h-11 border-none bg-white shadow-none"
          />
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-slate-700">Max value</span>
          <Input
            type="number"
            value={question.maxValue ?? ""}
            onChange={(event) => onChange({ ...question, maxValue: Number(event.target.value) || undefined })}
            className="h-11 border-none bg-white shadow-none"
          />
        </div>
      </div>

      <QuestionFooterSettings>
        <PointsTimeRow
          points={question.points}
          estimationMinutes={question.estimationMinutes}
          onPointsChange={(points) => onChange({ ...question, points })}
          onEstimationMinutesChange={(estimationMinutes) => onChange({ ...question, estimationMinutes })}
        />
      </QuestionFooterSettings>
    </div>
  );
}
