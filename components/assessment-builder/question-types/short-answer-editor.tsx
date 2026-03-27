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
      <SectionLabel title="Expected answer" />
      <Textarea
        value={question.correctAnswer}
        onChange={(event) => onChange({ ...question, correctAnswer: event.target.value })}
        className="min-h-[160px] rounded-[28px] border border-slate-200 bg-slate-50 p-4 shadow-none"
        placeholder="Provide the expected short answer or rubric guidance..."
      />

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
