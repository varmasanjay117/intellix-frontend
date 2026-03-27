import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { QuestionFooterSettings } from "@/components/assessment-builder/question-footer-settings";
import { PointsTimeRow } from "@/components/assessment-builder/shared/points-time-row";
import { SectionLabel } from "@/components/assessment-builder/shared/section-label";
import type { ShortAnswerQuestion } from "@/components/assessment-builder/lib/types";

export function ShortAnswerEditor({
  question,
  onChange,
}: {
  question: ShortAnswerQuestion;
  onChange: (question: ShortAnswerQuestion) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <SectionLabel title="Answer settings" />
      <div className="grid gap-4 rounded-[28px] border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-slate-700">Placeholder</span>
          <Input
            value={question.placeholder ?? ""}
            onChange={(event) => onChange({ ...question, placeholder: event.target.value })}
            className="h-11 border-none bg-white shadow-none"
            placeholder="Write your answer..."
          />
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-slate-700">Sample answer</span>
          <Textarea
            value={question.sampleAnswer ?? ""}
            onChange={(event) => onChange({ ...question, sampleAnswer: event.target.value })}
            className="min-h-[120px] border-none bg-white shadow-none"
            placeholder="Provide an evaluation rubric or sample response..."
          />
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-slate-700">Max length</span>
          <Input
            type="number"
            value={question.maxLength ?? ""}
            onChange={(event) => onChange({ ...question, maxLength: Number(event.target.value) || undefined })}
            className="h-11 max-w-[200px] border-none bg-white shadow-none"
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
