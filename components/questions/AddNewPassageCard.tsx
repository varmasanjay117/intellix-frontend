"use client";

import { BookOpen, Plus } from "lucide-react";
import { useRouter } from "next/navigation";

export function AddNewPassageCard() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => router.push("/questions/add-update-question?mode=passage")}
      className="flex min-h-[160px] w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-blue-100 bg-blue-50/20 py-8 text-center transition-colors hover:border-blue-300 hover:bg-blue-50/50 group"
    >
      <div className="flex size-10 items-center justify-center rounded-full border-2 border-dashed border-blue-200 text-blue-400 transition-colors group-hover:border-blue-400 group-hover:text-blue-600">
        <BookOpen className="size-5" />
      </div>
      <div>
        <p className="text-sm font-semibold text-blue-600 group-hover:text-blue-700">Add New Passage</p>
        <p className="text-xs text-blue-400 mt-0.5">Group related questions together</p>
      </div>
    </button>
  );
}
