"use client";

import { Plus } from "lucide-react";

interface AddNewPassageCardProps {
  onClick?: () => void;
}

export function AddNewPassageCard({ onClick }: AddNewPassageCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-blue-100 bg-blue-50/40 py-8 text-sm font-medium text-blue-400 transition-colors hover:border-blue-200 hover:text-blue-500"
    >
      <Plus className="size-4" />
      Add New Passage
    </button>
  );
}
