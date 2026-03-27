import { Mic, Upload } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { QuestionFooterSettings } from "@/components/assessment-builder/question-footer-settings";
import { PointsTimeRow } from "@/components/assessment-builder/shared/points-time-row";
import { SectionLabel } from "@/components/assessment-builder/shared/section-label";
import type { AudioQuestion } from "@/components/assessment-builder/lib/types";

export function AudioEditor({
  question,
  onChange,
}: {
  question: AudioQuestion;
  onChange: (question: AudioQuestion) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <SectionLabel title="Audio response" />
      <div className="flex flex-col gap-4 rounded-[28px] border border-slate-200 bg-slate-50 p-4">
        <Textarea
          value={question.prompt}
          onChange={(event) => onChange({ ...question, prompt: event.target.value })}
          className="min-h-[120px] border-none bg-white shadow-none"
          placeholder="Describe the response the learner should record..."
        />
        <p className="text-sm leading-6 text-slate-500">
          Learners will record or upload an audio clip for this response.
        </p>
        <div className="flex min-h-[180px] flex-col items-center justify-center gap-3 rounded-[24px] border border-dashed border-slate-300 bg-white text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-700">
            <Mic className="size-5" />
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-sm font-semibold text-slate-800">Audio recorder / upload area</p>
            <p className="text-xs text-slate-500">Recording and waveform previews can live here.</p>
          </div>
          <Upload className="size-4 text-slate-400" />
        </div>
        <div className="flex max-w-[220px] flex-col gap-2">
          <span className="text-sm font-medium text-slate-700">Max duration (sec)</span>
          <Input
            type="number"
            value={question.maxDurationSec ?? ""}
            onChange={(event) => onChange({ ...question, maxDurationSec: Number(event.target.value) || undefined })}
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
