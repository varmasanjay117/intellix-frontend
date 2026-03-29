"use client";

import { Plus } from "lucide-react";

import { RichTextEditor } from "@/components/shared/RichTextEditor/RichTextEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { useAssessmentEditorStore } from "./builder/store";
import type { AssessmentBuilderPassage } from "./builder/types";

export function AssessmentPassageEditor({
  passage,
}: {
  passage: AssessmentBuilderPassage;
}) {
  const updatePassage = useAssessmentEditorStore((state) => state.updatePassage);
  const addQuestionToPassage = useAssessmentEditorStore((state) => state.addQuestionToPassage);

  return (
    <div className="space-y-6 rounded-xl border border-border/60 bg-card p-6 shadow-xs">
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_160px]">
        <div>
          <Label className="text-xs font-medium text-muted-foreground">Passage Title</Label>
          <Input
            className="mt-2"
            value={passage.title}
            onChange={(event) =>
              updatePassage(passage.id, (current) => ({
                ...current,
                title: event.target.value,
              }))
            }
            placeholder="Optional title"
          />
        </div>
        <div className="flex items-end">
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => addQuestionToPassage(passage.id)}
          >
            <Plus data-icon="inline-start" />
            Add question
          </Button>
        </div>
      </div>

      <div>
        <Label className="text-xs font-medium text-muted-foreground">Passage Paragraph</Label>
        <RichTextEditor
          value={passage.content}
          onChange={(value) =>
            updatePassage(passage.id, (current) => ({
              ...current,
              content: value,
            }))
          }
          minHeight={260}
          className="mt-2"
          placeholder="Write the passage..."
        />
      </div>

      <div className="rounded-xl bg-muted/30 p-4">
        <p className="text-sm font-medium">Questions in this passage</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {passage.questions.length} question{passage.questions.length !== 1 ? "s" : ""} attached.
          Select a child question from the left panel to edit it.
        </p>
      </div>
    </div>
  );
}
