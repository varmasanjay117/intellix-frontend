"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";

export function AddNewQuestionCard() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => router.push("/questions/add-update-question")}
      className="flex min-h-[160px] w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-200 bg-white py-8 text-center transition-colors hover:border-green-300 hover:bg-green-50/30 group"
    >
      <div className="flex size-10 items-center justify-center rounded-full border-2 border-dashed border-gray-300 text-gray-400 transition-colors group-hover:border-green-400 group-hover:text-green-600">
        <Plus className="size-5" />
      </div>
      <div>
        <p className="text-sm font-semibold text-gray-700 group-hover:text-green-700">Add New Question</p>
        <p className="text-xs text-gray-400 mt-0.5">Manual or AI-assisted creation</p>
      </div>
    </button>
  );
}
