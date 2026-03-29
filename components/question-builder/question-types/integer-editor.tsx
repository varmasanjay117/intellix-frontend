import { Input } from "@/components/ui/input";
import { QuestionFooterSettings } from "@/components/question-builder/question-footer-settings";
import { PointsTimeRow } from "@/components/question-builder/shared/points-time-row";
import { SectionLabel } from "@/components/question-builder/shared/section-label";
import type { IntegerQuestion } from "@/types/question-builder.types";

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
      <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-slate-700">Correct answer</span>
          <Input
            type="number"
            value={question.correctAnswer}
            onChange={(event) => onChange({ ...question, correctAnswer: event.target.value })}
            className="h-11 border-none bg-white shadow-none"
            placeholder="42"
          />
        </div>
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
