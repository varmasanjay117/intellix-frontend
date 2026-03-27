"use client";

import { useEffect, useState } from "react";
import { Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

const STORAGE_KEY = "curatorai_banner_dismissed";

export function CuratorAIBanner() {
  const [dismissed, setDismissed] = useState(true); // start hidden to avoid hydration flash
  const router = useRouter();

  useEffect(() => {
    setDismissed(localStorage.getItem(STORAGE_KEY) === "true");
  }, []);

  const dismiss = () => {
    localStorage.setItem(STORAGE_KEY, "true");
    setDismissed(true);
  };

  if (dismissed) return null;

  return (
    <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50/60 px-4 py-3">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-green-100">
        <Sparkles className="size-4 text-green-600" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-green-900">Curator AI Assistant</p>
        <p className="text-xs text-green-700 mt-0.5">
          Bulk generate 10 questions from any URL or PDF
        </p>
      </div>
      <Button
        size="lg"
        className="shrink-0 bg-green-600 hover:bg-green-700 text-white px-4"
        onClick={() => router.push("/questions/curator-ai")}
      >
        Start Generating
      </Button>
      <button
        type="button"
        onClick={dismiss}
        className="shrink-0 rounded-md p-1 text-green-500 hover:bg-green-100 hover:text-green-700 transition-colors"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
