"use client";

import { Plus } from "lucide-react";
import { QuestionCardShell } from "@/components/assessment-builder/question-card-shell";
import { SectionLabel } from "@/components/assessment-builder/shared/section-label";
import type { AssessmentPassage } from "@/components/assessment-builder/lib/types";
import { RichTextEditor } from "@/components/shared/RichTextEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

export function PassageEditor({
  passage,
  onChange,
  onAddQuestion,
}: {
  passage: AssessmentPassage;
  onChange: (passage: AssessmentPassage) => void;
  onAddQuestion: () => void;
}) {
  return (
    <QuestionCardShell
      toolbar={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
              Passage
            </p>
            <p className="text-sm font-medium text-slate-800">
              Paragraph with {passage.questions.length} child question{passage.questions.length !== 1 ? "s" : ""}
            </p>
          </div>
          <Button type="button" size="sm" className="rounded-full" onClick={onAddQuestion}>
            <Plus data-icon="inline-start" />
            Add Question
          </Button>
        </div>
      }
      header={
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label htmlFor={`passage-title-${passage.id}`}>Passage title</Label>
            <Input
              id={`passage-title-${passage.id}`}
              value={passage.title}
              onChange={(event) => onChange({ ...passage, title: event.target.value })}
              className="h-11 border-slate-200 bg-slate-50 shadow-none"
              placeholder="Optional title"
            />
          </div>
          <div className="space-y-2">
            <SectionLabel title="Passage content" />
            <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-4">
              <RichTextEditor
                value={passage.content}
                onChange={(content) => onChange({ ...passage, content })}
                placeholder="Write the paragraph or reading passage here..."
                minHeight={220}
                className="overflow-hidden rounded-[24px] border-none bg-white shadow-none focus-within:ring-0"
              />
            </div>
          </div>
        </div>
      }
    >
      <div className="grid gap-4 rounded-[28px] border border-slate-200 bg-slate-50 p-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="space-y-2">
          <Label htmlFor={`passage-total-${passage.id}`}>Total marks</Label>
          <Input
            id={`passage-total-${passage.id}`}
            type="number"
            value={passage.totalMarks ?? ""}
            onChange={(event) =>
              onChange({
                ...passage,
                totalMarks:
                  event.target.value === "" ? null : Number(event.target.value) || null,
              })
            }
            className="h-11 border-none bg-white shadow-none"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`passage-language-${passage.id}`}>Language</Label>
          <Input
            id={`passage-language-${passage.id}`}
            value={passage.language}
            onChange={(event) =>
              onChange({ ...passage, language: event.target.value || "en" })
            }
            className="h-11 border-none bg-white shadow-none"
            placeholder="en"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`passage-source-${passage.id}`}>Source</Label>
          <Input
            id={`passage-source-${passage.id}`}
            value={passage.source}
            onChange={(event) => onChange({ ...passage, source: event.target.value })}
            className="h-11 border-none bg-white shadow-none"
            placeholder="Optional source"
          />
        </div>

        <div className="space-y-2">
          <Label>Status</Label>
          <Select
            value={passage.status}
            onValueChange={(value) => onChange({ ...passage, status: value as AssessmentPassage["status"] })}
          >
            <SelectTrigger className="h-11 border-none bg-white shadow-none">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="DRAFT">DRAFT</SelectItem>
                <SelectItem value="REVIEW">REVIEW</SelectItem>
                <SelectItem value="PUBLISHED">PUBLISHED</SelectItem>
                <SelectItem value="REJECTED">REJECTED</SelectItem>
                <SelectItem value="ARCHIVED">ARCHIVED</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-white bg-white px-4 py-3 md:col-span-2 xl:col-span-4">
          <div>
            <p className="text-sm font-medium text-slate-800">Premium passage</p>
            <p className="text-xs text-slate-500">
              Stores the backend `isPremium` flag for the passage.
            </p>
          </div>
          <Switch
            checked={passage.isPremium}
            onCheckedChange={(checked) => onChange({ ...passage, isPremium: checked })}
          />
        </div>
      </div>
    </QuestionCardShell>
  );
}
