"use client";

import type { ReactNode } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";
import { RichTextEditor } from "@/components/shared/RichTextEditor";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

export function SortableChoiceItem({
  id,
  text,
  checked,
  onCheckedChange,
  onTextChange,
  onDelete,
  control,
  badge,
}: {
  id: string;
  text: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  onTextChange: (value: string) => void;
  onDelete: () => void;
  control: "radio" | "checkbox";
  badge?: ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3",
        isDragging && "shadow-lg shadow-slate-200/70",
      )}
    >
      <button
        type="button"
        className="flex size-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-4" />
      </button>

      {control === "checkbox" ? (
        <Checkbox checked={checked} onCheckedChange={(value) => onCheckedChange(value === true)} />
      ) : (
        <button
          type="button"
          onClick={() => onCheckedChange(true)}
          className={cn(
            "flex size-5 shrink-0 items-center justify-center rounded-full border transition",
            checked ? "border-slate-900 bg-slate-900" : "border-slate-300 bg-white",
          )}
        >
          <span className={cn("size-2 rounded-full bg-white", !checked && "opacity-0")} />
        </button>
      )}

      <RichTextEditor
        value={text}
        onChange={onTextChange}
        placeholder="Choice text"
        minHeight={40}
        toolbarVisibility="focus"
        className="flex-1 overflow-hidden rounded-2xl border-none bg-white shadow-none focus-within:ring-1 focus-within:ring-slate-300"
        editorContentClassName="[&_.ProseMirror]:min-h-[40px] [&_.ProseMirror]:px-3 [&_.ProseMirror]:py-2.5 [&_.ProseMirror]:text-sm [&_.ProseMirror]:leading-6"
      />

      {badge}

      <Button type="button" variant="ghost" size="icon-sm" className="rounded-full" onClick={onDelete}>
        <Trash2 />
      </Button>
    </div>
  );
}
