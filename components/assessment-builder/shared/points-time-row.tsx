import type { ReactNode } from "react";
import { Input } from "@/components/ui/input";

export function PointsTimeRow({
  points,
  estimationMinutes,
  onPointsChange,
  onEstimationMinutesChange,
  prefix,
}: {
  points: number;
  estimationMinutes: number;
  onPointsChange: (value: number) => void;
  onEstimationMinutesChange: (value: number) => void;
  prefix?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {prefix}
      <div className="flex min-w-[180px] flex-1 items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2">
        <span className="text-xs font-medium text-slate-500">Estimation time</span>
        <Input
          type="number"
          min={1}
          value={estimationMinutes}
          onChange={(event) => onEstimationMinutesChange(Number(event.target.value) || 1)}
          className="h-8 border-none bg-white text-right shadow-none"
        />
        <span className="text-xs text-slate-400">min</span>
      </div>
      <div className="flex min-w-[150px] items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2">
        <span className="text-xs font-medium text-slate-500">Mark as point</span>
        <Input
          type="number"
          min={0}
          value={points}
          onChange={(event) => onPointsChange(Number(event.target.value) || 0)}
          className="h-8 border-none bg-white text-right shadow-none"
        />
      </div>
    </div>
  );
}
