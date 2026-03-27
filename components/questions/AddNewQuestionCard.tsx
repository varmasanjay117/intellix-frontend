"use client";

import { Plus } from "lucide-react";

interface AddNewQuestionCardProps {
  onClick?: () => void;
}

export function AddNewQuestionCard({ onClick }: AddNewQuestionCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-200 bg-white py-8 text-sm font-medium text-gray-400 transition-colors hover:border-gray-300 hover:text-gray-500"
    >
      <Plus className="size-4" />
      Add New Question
    </button>
  );
}
