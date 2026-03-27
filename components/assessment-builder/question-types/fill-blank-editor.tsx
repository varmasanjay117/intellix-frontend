import { Plus } from "lucide-react";
import { QuestionFooterSettings } from "@/components/assessment-builder/question-footer-settings";
import { PointsTimeRow } from "@/components/assessment-builder/shared/points-time-row";
import { SectionLabel } from "@/components/assessment-builder/shared/section-label";
import type { FillBlankQuestion } from "@/components/assessment-builder/lib/types";
import { createId } from "@/components/assessment-builder/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function FillBlankEditor({
  question,
  onChange,
}: {
  question: FillBlankQuestion;
  onChange: (question: FillBlankQuestion) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <SectionLabel title="Accepted answers" />
      <div className="flex flex-col gap-3 rounded-[28px] border border-slate-200 bg-slate-50 p-4">
        {question.correctAnswer.map((answer, index) => (
          <div key={`${question.id}-answer-${index}`} className="flex items-center gap-3">
            <Input
              value={answer}
              onChange={(event) =>
                onChange({
                  ...question,
                  correctAnswer: question.correctAnswer.map((item, itemIndex) =>
                    itemIndex === index ? event.target.value : item,
                  ),
                })
              }
              className="h-11 border-none bg-white shadow-none"
              placeholder={`Answer ${index + 1}`}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full"
              onClick={() =>
                onChange({
                  ...question,
                  correctAnswer: question.correctAnswer.filter((_, itemIndex) => itemIndex !== index),
                })
              }
              disabled={question.correctAnswer.length === 1}
            >
              Remove
            </Button>
          </div>
        ))}

        <div className="flex justify-between gap-3 rounded-2xl border border-white bg-white p-3">
          <Input
            value={question.options.map((option) => option.text).join(", ")}
            onChange={(event) =>
              onChange({
                ...question,
                options: event.target.value
                  .split(",")
                  .map((item) => item.trim())
                  .filter(Boolean)
                  .map((text) => ({ id: createId("answer-option"), text })),
              })
            }
            className="h-11 border-none shadow-none"
            placeholder="Optional answer bank, comma separated"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={() =>
              onChange({
                ...question,
                correctAnswer: [...question.correctAnswer, ""],
              })
            }
          >
            <Plus data-icon="inline-start" />
            Add blank
          </Button>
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
