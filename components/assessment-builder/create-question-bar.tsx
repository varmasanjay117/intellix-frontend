import type { ReactNode } from "react";

export function CreateQuestionBar({ actions }: { actions: ReactNode }) {
  return (
    <div className="sticky bottom-4 flex justify-center">
      <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-3 py-3 shadow-sm shadow-slate-200/60">
        {actions}
      </div>
    </div>
  );
}
