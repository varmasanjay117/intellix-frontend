import { SectionLabel } from "@/components/assessment-builder/shared/section-label";
import { RichTextEditor } from "@/components/shared/RichTextEditor";

export function QuestionHeader({
  indexLabel,
  questionText,
  onQuestionTextChange,
}: {
  indexLabel: string;
  questionText: string;
  onQuestionTextChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <SectionLabel title={indexLabel} />
      <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-4">
        <RichTextEditor
          value={questionText}
          onChange={onQuestionTextChange}
          placeholder="Type your question prompt here. Add formatting, math, links, and images as needed..."
          minHeight={180}
          className="overflow-hidden rounded-[24px] border-none bg-white shadow-none focus-within:ring-0"
        />
      </div>
    </div>
  );
}
