import { MediaActions } from "@/components/assessment-builder/shared/media-actions";
import { SectionLabel } from "@/components/assessment-builder/shared/section-label";
import { Textarea } from "@/components/ui/textarea";

export function QuestionHeader({
  indexLabel,
  title,
  onTitleChange,
}: {
  indexLabel: string;
  title: string;
  onTitleChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <SectionLabel title={indexLabel} />
      <div className="flex gap-4 rounded-[28px] border border-slate-200 bg-slate-50 p-4">
        <Textarea
          value={title}
          onChange={(event) => onTitleChange(event.target.value)}
          className="min-h-[128px] border-none bg-transparent px-0 py-0 text-base leading-7 text-slate-900 shadow-none placeholder:text-slate-400"
          placeholder="Type your question prompt here..."
        />
        <MediaActions />
      </div>
    </div>
  );
}
