import type { ReactNode } from "react";
import { Input } from "@/components/ui/input";

export function PointsTimeRow({
  marks,
  negativeMarks,
  timeLimit,
  onPointsChange,
  onNegativeMarksChange,
  onTimeLimitChange,
  prefix,
}: {
  marks: number;
  negativeMarks: number;
  timeLimit: number | null;
  onPointsChange: (value: number) => void;
  onNegativeMarksChange: (value: number) => void;
  onTimeLimitChange: (value: number | null) => void;
  prefix?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {prefix}
      <div className="flex min-w-[180px] flex-1 items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2">
        <span className="text-xs font-medium text-slate-500">Time limit</span>
        <Input
          type="number"
          min={1}
          value={timeLimit ?? ""}
          onChange={(event) =>
            onTimeLimitChange(event.target.value === "" ? null : Number(event.target.value) || null)
          }
          className="h-8 border-none bg-white text-right shadow-none"
        />
        <span className="text-xs text-slate-400">sec</span>
      </div>
      <div className="flex min-w-[150px] items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2">
        <span className="text-xs font-medium text-slate-500">Marks</span>
        <Input
          type="number"
          min={1}
          value={marks}
          onChange={(event) => onPointsChange(Number(event.target.value) || 0)}
          className="h-8 border-none bg-white text-right shadow-none"
        />
      </div>
      <div className="flex min-w-[150px] items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2">
        <span className="text-xs font-medium text-slate-500">Negative</span>
        <Input
          type="number"
          min={0}
          value={negativeMarks}
          onChange={(event) => onNegativeMarksChange(Number(event.target.value) || 0)}
          className="h-8 border-none bg-white text-right shadow-none"
        />
      </div>
    </div>
  );
}
