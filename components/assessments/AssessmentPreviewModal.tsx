"use client";

import { useState, useMemo } from "react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Clock,
  Target,
  BookOpen,
  Shield,
  Layers,
  Activity,
  CheckCircle2,
  Lightbulb,
  FileText,
  AlertCircle,
  Hash,
  Globe,
  Crown,
  RotateCcw,
  Shuffle,
  Eye as EyeIcon,
  BarChart3,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ContentPreview } from "@/components/shared/ContentPreview";
import { useGetFullTest } from "@/services/test.service";
import type { FullTest } from "@/types/test.types";
import type { Question } from "@/types/question.types";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

interface FlatQuestion {
  question: Question;
  sectionName: string;
  passageContent?: string;
  passageTitle?: string | null;
}

type PreviewStep = "overview" | "quiz";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const OPTION_LABELS = ["A", "B", "C", "D", "E", "F"];

function flattenQuestions(test: FullTest): FlatQuestion[] {
  const result: FlatQuestion[] = [];
  for (const section of test.sections) {
    for (const item of section.questions) {
      if (!item) continue;
      if (item.type === "QUESTION" && item.question) {
        result.push({ question: item.question, sectionName: section.name });
      } else if (item.type === "PASSAGE" && item.passage) {
        const { content, title, questions } = item.passage;
        for (const q of questions) {
          result.push({
            question: q,
            sectionName: section.name,
            passageContent: content,
            passageTitle: title,
          });
        }
      }
    }
  }
  return result;
}

function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function statusVariant(status: string) {
  if (status === "PUBLISHED") return "success";
  if (status === "REVIEW") return "warning";
  if (status === "ARCHIVED") return "secondary";
  return "default";
}

function difficultyColor(level: string) {
  if (level === "EASY") return "text-success-700";
  if (level === "MEDIUM") return "text-warning-700";
  return "text-danger-700";
}

// ─── Circular Progress ────────────────────────────────────────────────────────

function CircularProgress({
  current,
  total,
}: {
  current: number;
  total: number;
}) {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const progress = total > 0 ? current / total : 0;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className="relative flex items-center justify-center size-24">
      <svg width="96" height="96" className="-rotate-90">
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke="hsl(var(--border))"
          strokeWidth="7"
        />
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke="hsl(var(--primary))"
          strokeWidth="7"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute text-base font-bold text-foreground">
        {current}/{total}
      </span>
    </div>
  );
}

// ─── Question Options ─────────────────────────────────────────────────────────

function QuestionOptions({ question }: { question: Question }) {
  const { type, options, correctAnswer } = question;

  if (type === "TRUE_FALSE") {
    const correct = Array.isArray(correctAnswer)
      ? correctAnswer[0]
      : correctAnswer;
    return (
      <div className="grid grid-cols-2 gap-3">
        {["True", "False"].map((opt) => {
          const isCorrect = correct?.toLowerCase() === opt.toLowerCase();
          return (
            <div
              key={opt}
              className={cn(
                "flex items-center gap-2 rounded-lg border px-4 py-3",
                isCorrect
                  ? "border-success-400 bg-success-50 text-success-700"
                  : "border-border text-foreground",
              )}
            >
              {isCorrect ? (
                <CheckCircle2 className="size-4 shrink-0 text-success-600" />
              ) : (
                <span className="size-4 shrink-0 rounded-full border-2 border-current opacity-40" />
              )}
              <span className="text-sm font-medium">{opt}</span>
            </div>
          );
        })}
      </div>
    );
  }

  if (type === "FILL_BLANK" || type === "SHORT_ANSWER" || type === "INTEGER") {
    const answer = Array.isArray(correctAnswer)
      ? correctAnswer.join(", ")
      : correctAnswer;
    return (
      <div className="rounded-lg border border-success-200 bg-success-50 p-4">
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-success-600">
          Correct Answer
        </p>
        <p className="text-sm font-semibold text-success-800">
          {answer || "—"}
        </p>
      </div>
    );
  }

  if (!options?.length) return null;

  const correctIds = Array.isArray(correctAnswer)
    ? correctAnswer
    : correctAnswer
      ? [correctAnswer]
      : [];

  return (
    <div className="grid grid-cols-2 gap-3">
      {options.map((opt, idx) => {
        const isCorrect = correctIds.includes(opt.id) || opt.isCorrect;
        return (
          <div
            key={opt.id}
            className={cn(
              "flex items-start gap-3 rounded-lg border p-3 transition-colors",
              isCorrect ? "border-success-400 bg-success-50" : "border-border",
            )}
          >
            <span
              className={cn(
                "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded text-xs font-bold",
                isCorrect
                  ? "bg-success-500 text-white"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {OPTION_LABELS[idx] ?? idx + 1}
            </span>
            <div className="min-w-0 flex-1">
              <ContentPreview
                htmlContent={opt.text}
                className="text-sm text-foreground"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Quiz Step ────────────────────────────────────────────────────────────────

function QuizStep({ questions }: { questions: FlatQuestion[] }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  const total = questions.length;
  const flat = questions[currentIdx];

  if (!flat) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
        No questions found in this assessment.
      </div>
    );
  }

  const { question, sectionName, passageContent, passageTitle } = flat;

  const handleNavigate = (idx: number) => {
    setCurrentIdx(idx);
    setShowHint(false);
    setShowExplanation(false);
  };

  return (
    <div className="flex h-full flex-col">
      {/* Section label */}
      <div className="mb-3 flex items-center gap-2">
        <span className="rounded bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
          {sectionName}
        </span>
        <span className="text-[11px] text-muted-foreground">
          {question.type.replace(/_/g, " ")}
        </span>
        <span
          className={cn(
            "ml-auto text-[11px] font-medium capitalize",
            difficultyColor(question.difficulty),
          )}
        >
          {question.difficulty.toLowerCase()}
        </span>
      </div>

      <div className="flex min-h-0 flex-1 gap-6 overflow-hidden">
        {/* Left: question content */}
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto pr-1 min-w-0">
          <p className="text-[11px] font-medium text-muted-foreground">
            Question {currentIdx + 1} of {total}
          </p>

          {/* Passage */}
          {passageContent && (
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              {passageTitle && (
                <p className="mb-1 text-xs font-semibold text-foreground">
                  {passageTitle}
                </p>
              )}
              <ContentPreview
                htmlContent={passageContent}
                className="text-sm text-muted-foreground"
              />
            </div>
          )}

          {/* Question text */}
          <div className="text-sm font-medium leading-relaxed text-foreground">
            <ContentPreview htmlContent={question.questionText} />
          </div>

          {/* Options */}
          <QuestionOptions question={question} />

          {/* Marks info */}
          <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <Target className="size-3" />
              {question.marks} mark{question.marks !== 1 ? "s" : ""}
            </span>
            {question.negativeMarks > 0 && (
              <span className="flex items-center gap-1 text-danger-600">
                <AlertCircle className="size-3" />−{question.negativeMarks}{" "}
                negative
              </span>
            )}
          </div>

          {/* Hint */}
          {question.hint && (
            <div className="rounded-lg border border-warning-200 bg-warning-50">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="flex w-full items-center gap-2 px-3 py-2.5 text-xs font-medium text-warning-700 transition-colors hover:bg-warning-100"
              >
                <Lightbulb className="size-3.5" />
                {showHint ? "Hide hint" : "Show hint"}
              </button>
              {showHint && (
                <div className="border-t border-warning-200 px-3 pb-3 pt-2">
                  <ContentPreview
                    htmlContent={question.hint}
                    className="text-sm text-warning-800"
                  />
                </div>
              )}
            </div>
          )}

          {/* Explanation */}
          {question.explanation && (
            <div className="rounded-lg border border-primary/20 bg-primary/5">
              <button
                type="button"
                onClick={() => setShowExplanation((v) => !v)}
                className="flex w-full items-center gap-2 px-3 py-2.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
              >
                <BookOpen className="size-3.5" />
                {showExplanation ? "Hide explanation" : "Show explanation"}
              </button>
              {showExplanation && (
                <div className="border-t border-primary/20 px-3 pb-3 pt-2">
                  <ContentPreview
                    htmlContent={question.explanation}
                    className="text-sm text-foreground"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: progress circle */}
        <div className="flex shrink-0 flex-col items-center gap-3 pt-6">
          <CircularProgress current={currentIdx + 1} total={total} />
          <p className="text-[11px] text-muted-foreground">Progress</p>
        </div>
      </div>

      {/* Navigation */}
      <div className="mt-4 flex shrink-0 items-center gap-1.5 border-t border-border pt-4">
        <Button
          variant="outline"
          size="sm"
          disabled={currentIdx === 0}
          onClick={() => handleNavigate(currentIdx - 1)}
        >
          <ChevronLeft className="size-3.5" />
          Prev
        </Button>

        <div className="flex flex-1 flex-wrap items-center justify-center gap-1 overflow-hidden">
          {Array.from({ length: total }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleNavigate(i)}
              className={cn(
                "flex size-7 items-center justify-center rounded-md border text-xs font-medium transition-colors",
                i === currentIdx
                  ? "border-transparent bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-accent",
              )}
            >
              {i + 1}
            </button>
          ))}
        </div>

        <Button
          variant="outline"
          size="sm"
          disabled={currentIdx === total - 1}
          onClick={() => handleNavigate(currentIdx + 1)}
        >
          Next
          <ChevronRight className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}

// ─── Overview Step ────────────────────────────────────────────────────────────

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Icon className="size-3.5 shrink-0" />
        {label}
      </div>
      <div className="text-xs font-medium text-foreground">{value}</div>
    </div>
  );
}

function BooleanBadge({ value }: { value: boolean }) {
  return (
    <Badge variant={value ? "success" : "secondary"}>
      {value ? "Yes" : "No"}
    </Badge>
  );
}

function OverviewStep({ test }: { test: FullTest }) {
  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto">
      {/* Instructions */}
      {test.instructions && (
        <section>
          <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <FileText className="size-3.5" />
            Instructions
          </h3>
          <div className="rounded-lg border border-border bg-muted/20 px-4 py-3">
            <ContentPreview
              htmlContent={test.instructions}
              className="text-sm text-foreground"
            />
          </div>
        </section>
      )}

      {/* Assessment Summary */}
      <section>
        <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <BarChart3 className="size-3.5" />
          Assessment Summary
        </h3>
        <div className="rounded-lg border border-border bg-muted/20 px-4 divide-y divide-border/60">
          <InfoRow
            icon={Hash}
            label="Test Code"
            value={<span className="font-mono">{test.testCode}</span>}
          />
          <InfoRow
            icon={Activity}
            label="Type"
            value={test.type.replace(/_/g, " ")}
          />
          <InfoRow icon={EyeIcon} label="Visibility" value={test.visibility} />
          <InfoRow
            icon={Clock}
            label="Duration"
            value={formatDuration(test.duration)}
          />
          <InfoRow icon={Target} label="Total Marks" value={test.totalMarks} />
          <InfoRow
            icon={AlertCircle}
            label="Passing Marks"
            value={test.passingMarks ?? "—"}
          />
          <InfoRow
            icon={BookOpen}
            label="Total Questions"
            value={test.totalQuestions}
          />
          <InfoRow icon={Globe} label="Language" value={test.language} />
          {test.tags?.length ? (
            <div className="flex items-center justify-between gap-3 py-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Hash className="size-3.5 shrink-0" />
                Tags
              </div>
              <div className="flex flex-wrap justify-end gap-1">
                {test.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium capitalize text-muted-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
          <InfoRow
            icon={Crown}
            label="Premium"
            value={<BooleanBadge value={test.isPremium} />}
          />
        </div>
      </section>

      {/* Integrity & Review */}
      <section>
        <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <Shield className="size-3.5" />
          Integrity &amp; Review
        </h3>
        <div className="rounded-lg border border-border bg-muted/20 px-4 divide-y divide-border/60">
          <InfoRow
            icon={AlertCircle}
            label="Negative Marking"
            value={<BooleanBadge value={test.negativeMarking} />}
          />
          <InfoRow
            icon={Shuffle}
            label="Shuffle Questions"
            value={<BooleanBadge value={test.shuffleQuestions} />}
          />
          <InfoRow
            icon={Shuffle}
            label="Shuffle Options"
            value={<BooleanBadge value={test.shuffleOptions} />}
          />
          <InfoRow
            icon={EyeIcon}
            label="Show Result"
            value={<BooleanBadge value={test.showResult} />}
          />
          <InfoRow
            icon={BookOpen}
            label="Show Solution"
            value={<BooleanBadge value={test.showSolution} />}
          />
          <InfoRow
            icon={RotateCcw}
            label="Allow Review"
            value={<BooleanBadge value={test.allowReview} />}
          />
          <InfoRow icon={Hash} label="Max Attempts" value={test.maxAttempts} />
        </div>
      </section>

      {/* Section Breakdown */}
      <section>
        <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <Layers className="size-3.5" />
          Section Breakdown
        </h3>
        <div className="flex flex-col gap-2">
          {test.sections.map((section) => (
            <div
              key={section.sectionId}
              className="rounded-lg border border-border bg-muted/20 p-3"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-foreground">
                  {section.name}
                </p>
                <Badge variant="secondary">{section.type}</Badge>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[11px]">
                <div>
                  <p className="text-muted-foreground">Questions</p>
                  <p className="mt-0.5 font-semibold text-foreground">
                    {section.totalQuestionsInSection}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Marks</p>
                  <p className="mt-0.5 font-semibold text-foreground">
                    {section.totalMarks}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Duration</p>
                  <p className="mt-0.5 font-semibold text-foreground">
                    {section.duration ? formatDuration(section.duration) : "—"}
                  </p>
                </div>
              </div>
              {section.questionsToAttempt && (
                <p className="mt-2 text-[11px] text-muted-foreground">
                  Attempt any{" "}
                  <span className="font-semibold text-foreground">
                    {section.questionsToAttempt}
                  </span>{" "}
                  questions
                </p>
              )}
              {section.description && (
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  {section.description}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Status & Lifecycle */}
      <section>
        <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <Activity className="size-3.5" />
          Status &amp; Lifecycle
        </h3>
        <div className="rounded-lg border border-border bg-muted/20 px-4 divide-y divide-border/60">
          <InfoRow
            icon={Activity}
            label="Status"
            value={
              <Badge
                variant={
                  statusVariant(test.status) as
                    | "default"
                    | "success"
                    | "warning"
                    | "secondary"
                    | "danger"
                }
              >
                {test.status}
              </Badge>
            }
          />
          <InfoRow
            icon={Clock}
            label="Created"
            value={new Intl.DateTimeFormat("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }).format(new Date(test.createdAt))}
          />
          {test.updatedAt && (
            <InfoRow
              icon={Clock}
              label="Last Updated"
              value={new Intl.DateTimeFormat("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              }).format(new Date(test.updatedAt))}
            />
          )}
          {test.startTime && (
            <InfoRow
              icon={Clock}
              label="Start Time"
              value={new Intl.DateTimeFormat("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              }).format(new Date(test.startTime))}
            />
          )}
          {test.endTime && (
            <InfoRow
              icon={Clock}
              label="End Time"
              value={new Intl.DateTimeFormat("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              }).format(new Date(test.endTime))}
            />
          )}
        </div>
      </section>
    </div>
  );
}

// ─── Main Modal ───────────────────────────────────────────────────────────────

interface AssessmentPreviewModalProps {
  testId: number | null;
  open: boolean;
  onClose: () => void;
}

export function AssessmentPreviewModal({
  testId,
  open,
  onClose,
}: AssessmentPreviewModalProps) {
  const [step, setStep] = useState<PreviewStep>("overview");

  const { data: test, isLoading } = useGetFullTest(
    testId ?? 0,
    open && !!testId,
  );

  const flatQuestions = useMemo(
    () => (test ? flattenQuestions(test) : []),
    [test],
  );

  // Reset to overview whenever modal opens
  const handleOpenChange = (value: boolean) => {
    if (!value) {
      onClose();
      setStep("overview");
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex max-h-[90vh] w-full max-w-4xl flex-col gap-0 overflow-hidden p-0">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-border px-5 py-4">
          <div className="min-w-0 flex-1">
            <DialogTitle className="truncate text-sm font-semibold text-foreground">
              {test?.title ?? "Assessment Preview"}
            </DialogTitle>
            {test && (
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {test.totalQuestions} questions ·{" "}
                {formatDuration(test.duration)}
              </p>
            )}
          </div>

          {/* Tab switcher */}
          {test && (
            <div className="flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-1">
              <button
                type="button"
                onClick={() => setStep("overview")}
                className={cn(
                  "rounded-md px-3 py-1 text-xs font-medium transition-colors",
                  step === "overview"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => setStep("quiz")}
                disabled={flatQuestions.length === 0}
                className={cn(
                  "rounded-md px-3 py-1 text-xs font-medium transition-colors disabled:opacity-40",
                  step === "quiz"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                Questions ({flatQuestions.length})
              </button>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-auto px-5 py-4">
          {isLoading ? (
            <div className="flex h-full items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="size-8 animate-spin rounded-full border-2 border-border border-t-primary" />
                <p className="text-xs text-muted-foreground">
                  Loading assessment…
                </p>
              </div>
            </div>
          ) : !test ? (
            <div className="flex h-full items-center justify-center">
              <p className="text-sm text-muted-foreground">
                Assessment not found.
              </p>
            </div>
          ) : step === "overview" ? (
            <OverviewStep test={test} />
          ) : (
            <QuizStep questions={flatQuestions} />
          )}
        </div>

        {/* Footer */}
        {test && step === "overview" && (
          <div className="flex shrink-0 items-center justify-between border-t border-border px-5 py-3">
            <p className="text-[11px] text-muted-foreground">
              {flatQuestions.length} question
              {flatQuestions.length !== 1 ? "s" : ""} across{" "}
              {test.sections.length} section
              {test.sections.length !== 1 ? "s" : ""}
            </p>
            <Button
              size="sm"
              onClick={() => setStep("quiz")}
              disabled={flatQuestions.length === 0}
            >
              Preview Questions
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
