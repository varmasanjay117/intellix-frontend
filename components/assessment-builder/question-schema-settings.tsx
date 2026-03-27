"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { RichTextEditor } from "@/components/shared/RichTextEditor";
import type { AssessmentQuestion } from "@/components/assessment-builder/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

export function QuestionSchemaSettings({
  question,
  onChange,
}: {
  question: AssessmentQuestion;
  onChange: (question: AssessmentQuestion) => void;
}) {
  const [showMoreDetails, setShowMoreDetails] = useState(false);

  return (
    <div className="grid gap-4 rounded-[28px] border border-slate-200 bg-slate-50 p-4">
      <div className="space-y-2">
        <Label>Explanation</Label>
        <div className="rounded-3xl border border-white bg-white p-2">
          <RichTextEditor
            value={question.explanation}
            onChange={(value) => onChange({ ...question, explanation: value })}
            placeholder="Required explanation for this question..."
            minHeight={140}
            className="overflow-hidden rounded-[20px] border-none bg-white shadow-none focus-within:ring-0"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white bg-white px-4 py-3">
        <div>
          <p className="text-sm font-medium text-slate-800">Premium question</p>
          <p className="text-xs text-slate-500">
            Stores the backend `isPremium` flag for this question.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={() => setShowMoreDetails((current) => !current)}
          >
            {showMoreDetails ? <ChevronUp data-icon="inline-start" /> : <ChevronDown data-icon="inline-start" />}
            {showMoreDetails ? "Hide Details" : "Add More Details"}
          </Button>
          <Switch
            checked={question.isPremium}
            onCheckedChange={(checked) => onChange({ ...question, isPremium: checked })}
          />
        </div>
      </div>

      {showMoreDetails ? (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor={`hint-${question.id}`}>Hint</Label>
              <Textarea
                id={`hint-${question.id}`}
                value={question.hint}
                onChange={(event) => onChange({ ...question, hint: event.target.value })}
                className="min-h-[88px] border-none bg-white shadow-none"
                placeholder="Optional plain-text hint"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor={`tags-${question.id}`}>Tags</Label>
              <Input
                id={`tags-${question.id}`}
                value={question.tags.join(", ")}
                onChange={(event) =>
                  onChange({
                    ...question,
                    tags: event.target.value
                      .split(",")
                      .map((tag) => tag.trim())
                      .filter(Boolean),
                  })
                }
                className="h-11 border-none bg-white shadow-none"
                placeholder="algebra, fundamentals"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor={`language-${question.id}`}>Language</Label>
              <Input
                id={`language-${question.id}`}
                value={question.language}
                onChange={(event) =>
                  onChange({ ...question, language: event.target.value || "en" })
                }
                className="h-11 border-none bg-white shadow-none"
                placeholder="en"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor={`source-${question.id}`}>Source</Label>
              <Input
                id={`source-${question.id}`}
                value={question.source}
                onChange={(event) => onChange({ ...question, source: event.target.value })}
                className="h-11 border-none bg-white shadow-none"
                placeholder="Optional source reference"
              />
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
