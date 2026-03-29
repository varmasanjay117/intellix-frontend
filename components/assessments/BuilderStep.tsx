"use client";

import type { ReactNode } from "react";
import { BookOpen, Library, Plus } from "lucide-react";

import { CreateQuestionBar } from "@/components/question-builder/create-question-bar";
import { QuestionSidebar } from "@/components/question-builder/question-sidebar";
import { Button } from "@/components/ui/button";

interface BuilderStepProps {
  selectedContent: ReactNode | null;
  onOpenQuestionBank: () => void;
  onAddQuestion: () => void;
  onAddPassage: () => void;
  onBack: () => void;
  onNext: () => void;
}

export function BuilderStep({
  selectedContent,
  onOpenQuestionBank,
  onAddQuestion,
  onAddPassage,
  onBack,
  onNext,
}: BuilderStepProps) {
  return (
    <div className="mx-auto w-full max-w-6xl flex flex-col gap-5">
      <div className="flex min-h-170 gap-5">
        <QuestionSidebar />

        <div className="flex min-w-0 flex-1 flex-col gap-5">
          {/* Toolbar */}
          <div
            className="overflow-hidden rounded-[20px]"
            style={{
              background: "linear-gradient(145deg, hsl(var(--card)) 0%, hsl(var(--primary-100)) 100%)",
              border: "2.5px solid hsl(var(--primary-200))",
              boxShadow:
                "0 8px 24px -4px hsl(var(--primary-500) / 0.12), inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -3px 0 hsl(var(--primary-200) / 0.55)",
            }}
          >
            <div className="flex items-center gap-3 border-b-[2.5px] border-primary-200 bg-primary-100 px-5 py-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground shadow-[0_3px_0_0_hsl(var(--primary-800))]">
                02
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">Build Questions</p>
                <p className="text-xs text-muted-foreground">Add, reorder, and fine-tune every question</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2 px-5 py-3">
              <Button
                variant="outline"
                size="sm"
                className="cursor-pointer rounded-xl border-2 border-secondary-200 bg-secondary-100 text-secondary-700 hover:bg-secondary-200 hover:text-secondary-800"
                onClick={onOpenQuestionBank}
              >
                <Library data-icon="inline-start" />
                Question Bank
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="cursor-pointer rounded-xl border-2 border-warning-200 bg-warning-100 text-warning-700 hover:bg-warning-200 hover:text-warning-800"
                onClick={onAddPassage}
              >
                <BookOpen data-icon="inline-start" />
                Add Passage
              </Button>
              <Button
                size="sm"
                className="clay-btn-primary cursor-pointer rounded-xl"
                onClick={onAddQuestion}
              >
                <Plus data-icon="inline-start" />
                Add Question
              </Button>
            </div>
          </div>

          {/* Editor area */}
          <div
            className="flex-1 overflow-hidden rounded-[20px] p-5"
            style={{
              background: "hsl(var(--card))",
              border: "2.5px solid hsl(var(--primary-200))",
              boxShadow:
                "0 8px 24px -4px hsl(var(--primary-500) / 0.10), inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -3px 0 hsl(var(--primary-200) / 0.45)",
            }}
          >
            {selectedContent ?? (
              <div className="flex h-full min-h-105 items-center justify-center rounded-2xl border-2 border-dashed border-primary-200 bg-primary-100/40 text-sm text-muted-foreground">
                Select or add a question or passage to start composing.
              </div>
            )}
          </div>

          {/* Sticky action bar */}
          <CreateQuestionBar
            actions={
              <>
                <Button
                  variant="ghost"
                  className="cursor-pointer rounded-xl text-muted-foreground hover:text-foreground"
                  onClick={onBack}
                >
                  Back
                </Button>
                <Button
                  className="clay-btn-primary cursor-pointer rounded-xl"
                  onClick={onNext}
                >
                  Review &amp; Publish
                </Button>
              </>
            }
          />
        </div>
      </div>
    </div>
  );
}
