"use client";

import type { ReactNode } from "react";
import { BookOpen, Library, Plus, Target } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

import { AssessmentBuilderSidebar } from "./AssessmentBuilderSidebar";
import { useAssessmentEditorStore } from "./builder/store";
import type {
  AssessmentBuilderQuestion,
  AssessmentDifficulty,
  AssessmentQuestionType,
} from "./builder/types";

const QUESTION_TYPES: { value: AssessmentQuestionType; label: string }[] = [
  { value: "MCQ_SINGLE", label: "Single Correct" },
  { value: "MCQ_MULTIPLE", label: "Multiple Correct" },
  { value: "TRUE_FALSE", label: "True / False" },
  { value: "FILL_BLANK", label: "Fill in the Blank" },
  { value: "SHORT_ANSWER", label: "Short Answer" },
  { value: "INTEGER", label: "Integer" },
];

// ─── Metadata panel ───────────────────────────────────────────────────────────

function QuestionMetadataPanel({
  totalQuestions,
  totalMarks,
}: {
  totalQuestions: number;
  totalMarks: number;
}) {
  const selected = useAssessmentEditorStore((s) => s.selected);
  const items = useAssessmentEditorStore((s) => s.items);
  const updateQuestion = useAssessmentEditorStore((s) => s.updateQuestion);
  const setQuestionType = useAssessmentEditorStore((s) => s.setQuestionType);

  let selectedQuestion: AssessmentBuilderQuestion | null = null;
  let selectedPassageId: string | undefined;

  if (selected?.kind === "QUESTION") {
    const item = items.find(
      (i) => i.kind === "QUESTION" && i.question.id === selected.questionId,
    );
    if (item?.kind === "QUESTION") selectedQuestion = item.question;
  } else if (selected?.kind === "PASSAGE_QUESTION") {
    const passageItem = items.find(
      (i) => i.kind === "PASSAGE" && i.passage.id === selected.passageId,
    );
    if (passageItem?.kind === "PASSAGE") {
      selectedQuestion =
        passageItem.passage.questions.find(
          (q) => q.id === selected.questionId,
        ) ?? null;
      selectedPassageId = selected.passageId;
    }
  }

  const easyCount = items.reduce((acc, item) => {
    if (item.kind === "QUESTION")
      return acc + (item.question.difficulty === "EASY" ? 1 : 0);
    return (
      acc + item.passage.questions.filter((q) => q.difficulty === "EASY").length
    );
  }, 0);
  const mediumCount = items.reduce((acc, item) => {
    if (item.kind === "QUESTION")
      return acc + (item.question.difficulty === "MEDIUM" ? 1 : 0);
    return (
      acc +
      item.passage.questions.filter((q) => q.difficulty === "MEDIUM").length
    );
  }, 0);
  const hardCount = items.reduce((acc, item) => {
    if (item.kind === "QUESTION")
      return acc + (item.question.difficulty === "HARD" ? 1 : 0);
    return (
      acc + item.passage.questions.filter((q) => q.difficulty === "HARD").length
    );
  }, 0);

  return (
    <aside className="flex w-72 shrink-0 flex-col gap-5 overflow-y-auto border-l border-border/60 bg-card p-4">
      {/* Assessment stats */}
      <div>
        <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Assessment Stats
        </p>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-border/60 bg-muted/30 p-3 text-center">
            <p className="text-2xl font-bold">{totalQuestions}</p>
            <p className="mt-0.5 text-[10px] font-medium text-muted-foreground">
              Questions
            </p>
          </div>
          <div className="rounded-lg border border-border/60 bg-muted/30 p-3 text-center">
            <p className="text-2xl font-bold">{totalMarks}</p>
            <p className="mt-0.5 text-[10px] font-medium text-muted-foreground">
              Total Marks
            </p>
          </div>
        </div>
        {totalQuestions > 0 ? (
          <div className="mt-3 space-y-1.5">
            <div className="flex items-center justify-between rounded-md border border-border/40 bg-muted/20 px-3 py-1.5 text-xs">
              <span className="font-medium text-green-600">Easy</span>
              <span className="font-semibold">{easyCount}</span>
            </div>
            <div className="flex items-center justify-between rounded-md border border-border/40 bg-muted/20 px-3 py-1.5 text-xs">
              <span className="font-medium text-yellow-600">Medium</span>
              <span className="font-semibold">{mediumCount}</span>
            </div>
            <div className="flex items-center justify-between rounded-md border border-border/40 bg-muted/20 px-3 py-1.5 text-xs">
              <span className="font-medium text-red-600">Hard</span>
              <span className="font-semibold">{hardCount}</span>
            </div>
          </div>
        ) : null}
      </div>

      <Separator />

      {/* Selected question metadata */}
      {selectedQuestion ? (
        <div className="space-y-4">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            Question Metadata
          </p>

          <div>
            <Label className="text-xs font-medium text-muted-foreground">
              Question Type
            </Label>
            <Select
              value={selectedQuestion.type}
              onValueChange={(v) =>
                setQuestionType(
                  selectedQuestion!.id,
                  v as AssessmentQuestionType,
                  selectedPassageId,
                )
              }
            >
              <SelectTrigger className="mt-1.5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {QUESTION_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-xs font-medium text-muted-foreground">
              Marks
            </Label>
            <Input
              type="number"
              className="mt-1.5"
              min={0}
              value={selectedQuestion.marks}
              onChange={(e) => {
                const val = Number(e.target.value) || 0;
                updateQuestion(
                  selectedQuestion!.id,
                  (q) => ({ ...q, marks: val }),
                  selectedPassageId,
                );
              }}
            />
          </div>

          <div>
            <Label className="text-xs font-medium text-muted-foreground">
              Difficulty
            </Label>
            <Select
              value={selectedQuestion.difficulty}
              onValueChange={(v) =>
                updateQuestion(
                  selectedQuestion!.id,
                  (q) => ({ ...q, difficulty: v as AssessmentDifficulty }),
                  selectedPassageId,
                )
              }
            >
              <SelectTrigger className="mt-1.5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="EASY">Easy</SelectItem>
                <SelectItem value="MEDIUM">Medium</SelectItem>
                <SelectItem value="HARD">Hard</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center py-8 text-center">
          <div className="mb-3 rounded-full bg-muted/60 p-3">
            <Target className="size-5 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-muted-foreground">
            No question selected
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Select a question to view and edit its metadata
          </p>
        </div>
      )}
    </aside>
  );
}

// ─── BuilderStep ──────────────────────────────────────────────────────────────

interface BuilderStepProps {
  selectedContent: ReactNode | null;
  totalQuestions: number;
  totalMarks: number;
  onOpenQuestionBank: () => void;
  onNext: () => void;
}

export function BuilderStep({
  selectedContent,
  totalQuestions,
  totalMarks,
  onOpenQuestionBank,
  onNext,
}: BuilderStepProps) {
  const addQuestion = useAssessmentEditorStore((state) => state.addQuestion);
  const addPassage = useAssessmentEditorStore((state) => state.addPassage);

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left: Assessment Outline */}
      <div className="w-72 shrink-0 overflow-y-auto border-r border-border/60">
        <AssessmentBuilderSidebar />
      </div>

      {/* Middle: Question Editor */}
      <div className="relative flex flex-1 flex-col overflow-hidden">
        {/* Editor content */}
        <div className="flex-1 overflow-y-auto p-6">
          {selectedContent ?? (
            <div className="flex h-full min-h-100 items-center justify-center rounded-xl bg-muted/20 text-sm text-muted-foreground">
              Add a question or passage to start building this assessment.
            </div>
          )}
        </div>

        {/* Floating action bar — absolutely overlays content at bottom center */}
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
          <div className="flex items-center gap-1 rounded-full border border-border/60 bg-background/95 px-2 py-2 shadow-xl backdrop-blur-sm">
            <Button
              variant="ghost"
              size="sm"
              className="rounded-full"
              onClick={onOpenQuestionBank}
            >
              <Library data-icon="inline-start" />
              Add from Question Bank
            </Button>
            <div className="h-4 w-px bg-border/60" />

            <Button
              variant="ghost"
              size="sm"
              className="rounded-full"
              onClick={() => addQuestion()}
            >
              <Plus data-icon="inline-start" />
              Add Question
            </Button>
            <div className="h-4 w-px bg-border/60" />
            <Button
              variant="ghost"
              size="sm"
              className="rounded-full"
              onClick={() => addPassage()}
            >
              <BookOpen data-icon="inline-start" />
              Add Passage
            </Button>
            <div className="h-4 w-px bg-border/60" />
            <Button size="sm" className="rounded-full" onClick={onNext}>
              Next
            </Button>
          </div>
        </div>
      </div>

      {/* Right: Question Metadata Panel */}
      <QuestionMetadataPanel
        totalQuestions={totalQuestions}
        totalMarks={totalMarks}
      />
    </div>
  );
}
