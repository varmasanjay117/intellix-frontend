"use client";

import { useState } from "react";
import { Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CuratorAIBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="flex items-center gap-3 rounded-xl border border-violet-200 bg-gradient-to-r from-violet-50 to-purple-50 px-4 py-3">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-violet-100">
        <Sparkles className="size-4 text-violet-600" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-violet-900">CuratorAI is ready</p>
        <p className="text-xs text-violet-600 mt-0.5">
          Let AI help you generate, review, and tag questions automatically.
        </p>
      </div>
      <Button
        size="sm"
        className="h-7 shrink-0 bg-violet-600 px-3 text-xs hover:bg-violet-700"
      >
        Try CuratorAI
      </Button>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="shrink-0 rounded-md p-1 text-violet-400 hover:bg-violet-100 hover:text-violet-600 transition-colors"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
