import type { ReactNode } from "react";

export function CreateQuestionBar({ actions }: { actions: ReactNode }) {
  return (
    <div className="sticky bottom-4 flex justify-center">
      <div
        className="flex items-center gap-2 rounded-full px-3 py-2.5"
        style={{
          background:
            "linear-gradient(145deg, hsl(var(--card)) 0%, hsl(var(--primary-100)) 100%)",
          border: "2.5px solid hsl(var(--primary-200))",
          boxShadow:
            "0 8px 20px -4px hsl(var(--primary-500) / 0.18), 0 4px 0 0 hsl(var(--primary-200)), inset 0 1.5px 0 rgba(255,255,255,0.9)",
        }}
      >
        {actions}
      </div>
    </div>
  );
}
