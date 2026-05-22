"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Sparkles,
  Link as LinkIcon,
  FileText,
  Loader2,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Trash2,
  Edit3,
  ArrowLeft,
  RefreshCw,
  Upload,
  Brain,
  Filter,
  Languages,
} from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  useGenerateQuestions,
  useGetBatch,
  useValidatePdf,
  useApproveDraft,
  useApproveAllInBatch,
  useUpdateDraft,
  useRejectDraft,
} from "@/services/curator.service";
import type {
  CuratorFormState,
  CuratorSourceType,
  DraftQuestion,
  DraftBatch,
  GenerateQuestionsRequest,
} from "@/types/curator.types";
import {
  QUESTION_TYPE_OPTIONS,
  BLOOM_LEVEL_OPTIONS,
  DIFFICULTY_OPTIONS,
  DEFAULT_FORM_STATE,
} from "@/types/curator.types";
import type { QuestionOption } from "@/types/question.types";
import { stripHtml } from "@/lib/strip-html";

// ─── Constants ───────────────────────────────────────────────────────────────

const STORAGE_KEY = "curatorai_form_state";

// ─── Component ───────────────────────────────────────────────────────────────

export function CuratorAIPage() {
  const router = useRouter();

  // ─── Form State ─────────────────────────────────────────────────────────

  const [form, setForm] = useState<CuratorFormState>(() => {
    if (typeof window === "undefined") return DEFAULT_FORM_STATE;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? { ...DEFAULT_FORM_STATE, ...JSON.parse(saved) } : DEFAULT_FORM_STATE;
    } catch {
      return DEFAULT_FORM_STATE;
    }
  });

  // Persist form state to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
  }, [form]);

  const updateForm = useCallback(<K extends keyof CuratorFormState>(
    key: K,
    value: CuratorFormState[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  // ─── API Hooks ──────────────────────────────────────────────────────────

  const [activeBatchId, setActiveBatchId] = useState<string | null>(null);

  const generateMutation = useGenerateQuestions();
  const validatePdfMutation = useValidatePdf();
  const approveDraftMutation = useApproveDraft();
  const approveAllMutation = useApproveAllInBatch();
  const updateDraftMutation = useUpdateDraft();
  const rejectDraftMutation = useRejectDraft();

  const batchQuery = useGetBatch(activeBatchId);
  const batch = batchQuery.data?.batch;
  const questions = batchQuery.data?.questions ?? [];

  // ─── Computed State ─────────────────────────────────────────────────────

  const isProcessing = batch?.status === "processing";
  const hasError = batch?.status === "failed";
  const isComplete = batch?.status === "completed" || batch?.status === "partial";

  const pendingCount = questions.filter((q) => q.status === "pending").length;
  const approvedCount = questions.filter((q) => q.status === "approved").length;
  const rejectedCount = questions.filter((q) => q.status === "rejected").length;

  // ─── Handlers ───────────────────────────────────────────────────────────

  const handleGenerate = useCallback(async () => {
    // Build request
    const request: GenerateQuestionsRequest = {
      sourceType: form.sourceType,
      questionTypeId: form.questionTypeId,
      bloomLevelId: form.bloomLevelId,
      difficulty: form.difficulty,
      count: form.count,
      marks: form.marks,
      language: form.language,
      includeAnswer: form.includeAnswer,
      includeExplanation: form.includeExplanation,
    };

    if (form.sourceType === "url") {
      if (!form.url.trim()) {
        toast.error("Please enter a URL");
        return;
      }
      request.url = form.url.trim();
    } else {
      if (!form.pdfPath.trim()) {
        toast.error("Please enter a PDF path or upload a file");
        return;
      }
      request.pdfPath = form.pdfPath.trim();
    }

    if (form.missionId.trim()) {
      request.missionId = form.missionId.trim();
    }

    toast.promise(generateMutation.mutateAsync(request), {
      loading: "Starting question generation...",
      success: (res) => {
        setActiveBatchId(res.data.draftBatchId);
        return `Generation started! Batch ID: ${res.data.draftBatchId.slice(0, 8)}...`;
      },
      error: (err: any) => {
        const msg = err?.response?.data?.message || err.message || "Generation failed";
        return `Error: ${msg}`;
      },
    });
  }, [form, generateMutation]);

  const handleApprove = useCallback(
    async (draftId: string) => {
      toast.promise(approveDraftMutation.mutateAsync(draftId), {
        loading: "Approving question...",
        success: "Question approved and published!",
        error: (err: any) => {
          const msg = err?.response?.data?.message || "Approval failed";
          return `Error: ${msg}`;
        },
      });
    },
    [approveDraftMutation],
  );

  const handleApproveAll = useCallback(async () => {
    if (!activeBatchId || pendingCount === 0) return;
    toast.promise(approveAllMutation.mutateAsync(activeBatchId), {
      loading: `Approving ${pendingCount} questions...`,
      success: (res) => `Approved ${res.data.approved} questions!`,
      error: (err: any) => {
        const msg = err?.response?.data?.message || "Bulk approval failed";
        return `Error: ${msg}`;
      },
    });
  }, [activeBatchId, pendingCount, approveAllMutation]);

  const handleReject = useCallback(
    async (draftId: string) => {
      toast.promise(rejectDraftMutation.mutateAsync(draftId), {
        loading: "Rejecting question...",
        success: "Question rejected",
        error: (err: any) => {
          const msg = err?.response?.data?.message || "Rejection failed";
          return `Error: ${msg}`;
        },
      });
    },
    [rejectDraftMutation],
  );

  const handleNewGeneration = useCallback(() => {
    setActiveBatchId(null);
  }, []);

  // ─── Render: Form View ──────────────────────────────────────────────────

  if (!activeBatchId) {
    return (
      <div className="mx-auto max-w-3xl space-y-8">
        {/* Header */}
        <div>
          <Button
            variant="ghost"
            size="sm"
            className="mb-4 -ml-2 text-muted-foreground hover:text-foreground"
            onClick={() => router.push("/questions")}
          >
            <ArrowLeft className="mr-1 size-4" />
            Back to Question Bank
          </Button>
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-green-400 to-emerald-600 shadow-md">
              <Brain className="size-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Curator AI Assistant</h1>
              <p className="text-sm text-muted-foreground">
                Generate questions from any article URL or PDF document
              </p>
            </div>
          </div>
        </div>

        {/* Source Input */}
        <Card className="p-6">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Source
          </h2>
          <Tabs
            value={form.sourceType}
            onValueChange={(v) => updateForm("sourceType", v as CuratorSourceType)}
          >
            <TabsList className="mb-4 grid w-full grid-cols-2">
              <TabsTrigger value="url" className="gap-2">
                <LinkIcon className="size-4" />
                URL / Article Link
              </TabsTrigger>
              <TabsTrigger value="pdf" className="gap-2">
                <FileText className="size-4" />
                PDF Document
              </TabsTrigger>
            </TabsList>

            {form.sourceType === "url" ? (
              <div className="space-y-2">
                <Label htmlFor="sourceUrl">Article URL</Label>
                <Input
                  id="sourceUrl"
                  placeholder="https://example.com/article"
                  value={form.url}
                  onChange={(e) => updateForm("url", e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Paste a link to any article or webpage. We&apos;ll extract the main content.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="pdfPath">PDF File Path</Label>
                <Input
                  id="pdfPath"
                  placeholder="/uploads/document.pdf"
                  value={form.pdfPath}
                  onChange={(e) => updateForm("pdfPath", e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Enter the path to a PDF on the server, or upload one via the Upload section.
                </p>
              </div>
            )}
          </Tabs>
        </Card>

        {/* Configuration */}
        <Card className="p-6">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Question Configuration
          </h2>
          <div className="grid gap-6 sm:grid-cols-2">
            {/* Question Type */}
            <div className="space-y-2">
              <Label>Question Type</Label>
              <Select
                value={String(form.questionTypeId)}
                onValueChange={(v) => updateForm("questionTypeId", Number(v))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {QUESTION_TYPE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={String(opt.value)}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Bloom's Level */}
            <div className="space-y-2">
              <Label>Bloom&apos;s Taxonomy Level</Label>
              <Select
                value={String(form.bloomLevelId)}
                onValueChange={(v) => updateForm("bloomLevelId", Number(v))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {BLOOM_LEVEL_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={String(opt.value)}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Difficulty */}
            <div className="space-y-2">
              <Label>Difficulty</Label>
              <Select
                value={form.difficulty}
                onValueChange={(v) =>
                  updateForm("difficulty", v as "easy" | "medium" | "hard")
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DIFFICULTY_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Count */}
            <div className="space-y-2">
              <Label>Number of Questions</Label>
              <Select
                value={String(form.count)}
                onValueChange={(v) => updateForm("count", Number(v))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 5, 10, 15, 20].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n} questions
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Marks */}
            <div className="space-y-2">
              <Label>Marks per Question</Label>
              <Select
                value={String(form.marks)}
                onValueChange={(v) => updateForm("marks", Number(v))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5, 10].map((m) => (
                    <SelectItem key={m} value={String(m)}>
                      {m} mark{m > 1 ? "s" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Language */}
            <div className="space-y-2">
              <Label>Language</Label>
              <Select
                value={form.language}
                onValueChange={(v) => updateForm("language", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="hi">Hindi</SelectItem>
                  <SelectItem value="es">Spanish</SelectItem>
                  <SelectItem value="fr">French</SelectItem>
                  <SelectItem value="de">German</SelectItem>
                  <SelectItem value="zh">Chinese</SelectItem>
                  <SelectItem value="ar">Arabic</SelectItem>
                  <SelectItem value="ja">Japanese</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Toggles */}
          <div className="mt-6 flex flex-wrap gap-6">
            <div className="flex items-center gap-3">
              <Switch
                checked={form.includeAnswer}
                onCheckedChange={(v) => updateForm("includeAnswer", v)}
              />
              <Label className="cursor-pointer">
                Include Answer
              </Label>
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={form.includeExplanation}
                onCheckedChange={(v) => updateForm("includeExplanation", v)}
              />
              <Label className="cursor-pointer">
                Include Explanation
              </Label>
            </div>
          </div>
        </Card>

        {/* Generate Button */}
        <Button
          size="lg"
          className="w-full gap-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700 shadow-lg shadow-green-500/25"
          onClick={handleGenerate}
          disabled={generateMutation.isPending}
        >
          {generateMutation.isPending ? (
            <>
              <Loader2 className="size-5 animate-spin" />
              Starting Generation...
            </>
          ) : (
            <>
              <Sparkles className="size-5" />
              Generate {form.count} Questions
            </>
          )}
        </Button>
      </div>
    );
  }

  // ─── Render: Results View ───────────────────────────────────────────────

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleNewGeneration}
          >
            <ArrowLeft className="mr-1 size-4" />
            New Generation
          </Button>
          <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-1.5">
            <Brain className="size-4 text-green-500" />
            <span className="text-sm font-mono text-muted-foreground">
              {activeBatchId?.slice(0, 8)}...
            </span>
          </div>
        </div>

        {/* Batch Status Badge */}
        <div className="flex items-center gap-3">
          {isProcessing && (
            <Badge variant="secondary" className="gap-1.5 border-yellow-200 bg-yellow-50 text-yellow-700">
              <Loader2 className="size-3 animate-spin" />
              Generating...
            </Badge>
          )}
          {isComplete && (
            <Badge variant="secondary" className="gap-1.5 border-green-200 bg-green-50 text-green-700">
              <CheckCircle2 className="size-3" />
              {batch?.status === "partial" ? "Partially Complete" : "Complete"}
            </Badge>
          )}
          {hasError && (
            <Badge variant="secondary" className="gap-1.5 border-red-200 bg-red-50 text-red-700">
              <XCircle className="size-3" />
              Failed
            </Badge>
          )}

          {/* Action buttons */}
          {isComplete && pendingCount > 0 && (
            <Button
              size="sm"
              variant="default"
              className="gap-1.5 bg-green-600 hover:bg-green-700"
              onClick={handleApproveAll}
              disabled={approveAllMutation.isPending}
            >
              {approveAllMutation.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <CheckCircle2 className="size-4" />
              )}
              Approve All ({pendingCount})
            </Button>
          )}
        </div>
      </div>

      {/* Stats Row */}
      {!isProcessing && (
        <div className="grid grid-cols-3 gap-3">
          <Card className="flex items-center gap-3 p-4 border-yellow-200 bg-yellow-50/50">
            <Clock className="size-5 text-yellow-600" />
            <div>
              <p className="text-2xl font-bold text-yellow-700">{pendingCount}</p>
              <p className="text-xs text-yellow-600">Pending</p>
            </div>
          </Card>
          <Card className="flex items-center gap-3 p-4 border-green-200 bg-green-50/50">
            <CheckCircle2 className="size-5 text-green-600" />
            <div>
              <p className="text-2xl font-bold text-green-700">{approvedCount}</p>
              <p className="text-xs text-green-600">Approved</p>
            </div>
          </Card>
          <Card className="flex items-center gap-3 p-4 border-red-200 bg-red-50/50">
            <XCircle className="size-5 text-red-600" />
            <div>
              <p className="text-2xl font-bold text-red-700">{rejectedCount}</p>
              <p className="text-xs text-red-600">Rejected</p>
            </div>
          </Card>
        </div>
      )}

      {/* Error Message */}
      {hasError && batch?.errorMessage && (
        <Card className="border-red-200 bg-red-50 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-red-500" />
            <div>
              <p className="font-semibold text-red-800">Generation Failed</p>
              <p className="mt-1 text-sm text-red-600">{batch.errorMessage}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Loading Skeleton */}
      {isProcessing && questions.length === 0 && (
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Card key={i} className="p-5">
              <Skeleton className="mb-3 h-5 w-3/4" />
              <Skeleton className="mb-2 h-4 w-full" />
              <Skeleton className="h-4 w-1/2" />
            </Card>
          ))}
        </div>
      )}

      {/* Question Cards */}
      <div className="space-y-3">
        {questions.map((question) => (
          <DraftQuestionCard
            key={question.draftId}
            question={question}
            onApprove={handleApprove}
            onReject={handleReject}
            onUpdate={updateDraftMutation}
            isApproving={approveDraftMutation.isPending}
            isRejecting={rejectDraftMutation.isPending}
          />
        ))}
      </div>

      {/* Empty State */}
      {!isProcessing && questions.length === 0 && (
        <Card className="flex flex-col items-center gap-3 border-dashed p-12">
          <Brain className="size-12 text-muted-foreground/30" />
          <p className="text-lg font-medium text-muted-foreground">No questions generated</p>
          <p className="text-sm text-muted-foreground/70">
            {hasError
              ? "The generation failed. Check the error above and try again."
              : "Try adjusting your source or configuration and generate again."}
          </p>
        </Card>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Draft Question Card
// ═══════════════════════════════════════════════════════════════════════════════

interface DraftQuestionCardProps {
  question: DraftQuestion;
  onApprove: (draftId: string) => void;
  onReject: (draftId: string) => void;
  onUpdate: ReturnType<typeof useUpdateDraft>;
  isApproving: boolean;
  isRejecting: boolean;
}

function DraftQuestionCard({
  question,
  onApprove,
  onReject,
  onUpdate,
  isApproving,
  isRejecting,
}: DraftQuestionCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    questionText: "",
    explanation: "",
    hint: "",
    marks: 0,
  });

  const isPending = question.status === "pending";
  const isApproved = question.status === "approved";
  const isRejected = question.status === "rejected";

  const options = (question.options ?? []) as QuestionOption[];
  const correctAnswer = question.correctAnswer;
  const tags = (question.tags ?? []) as string[];

  // Status badge config
  const statusBadge = isApproved
    ? { icon: CheckCircle2, color: "border-green-200 bg-green-50 text-green-700", label: "Approved" }
    : isRejected
      ? { icon: XCircle, color: "border-red-200 bg-red-50 text-red-700", label: "Rejected" }
      : { icon: Clock, color: "border-yellow-200 bg-yellow-50 text-yellow-700", label: "Pending" };

  const StatusIcon = statusBadge.icon;

  const handleEditOpen = () => {
    setEditForm({
      questionText: stripHtml(question.questionText),
      explanation: stripHtml(question.explanation ?? ""),
      hint: question.hint ?? "",
      marks: question.marks,
    });
    setEditOpen(true);
  };

  const handleEditSave = async () => {
    await onUpdate.mutateAsync({
      draftId: question.draftId,
      data: {
        questionText: editForm.questionText,
        explanation: editForm.explanation || null,
        hint: editForm.hint || null,
        marks: editForm.marks,
      },
    });
    setEditOpen(false);
    toast.success("Question updated");
  };

  return (
    <>
      <Card
        className={cn(
          "group transition-all duration-200 hover:border-primary/20",
          isApproved && "opacity-75",
          isRejected && "opacity-60",
        )}
      >
        <div className="p-5">
          <div className="flex items-start gap-4">
            {/* Expand toggle */}
            <button
              onClick={() => setExpanded(!expanded)}
              className="mt-1 shrink-0 rounded p-0.5 text-muted-foreground hover:text-foreground transition-colors"
            >
              {expanded ? (
                <ChevronUp className="size-4" />
              ) : (
                <ChevronDown className="size-4" />
              )}
            </button>

            {/* Content */}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="text-sm font-medium leading-relaxed">
                  {stripHtml(question.questionText)}
                </p>
                <Badge variant="secondary" className={cn("shrink-0 gap-1 text-xs border", statusBadge.color)}>
                  <StatusIcon className="size-3" />
                  {statusBadge.label}
                </Badge>
              </div>

              {/* Meta chips */}
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Badge variant="secondary" className="text-xs">
                  {question.type.replace("_", " ")}
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  {question.difficulty}
                </Badge>
                {question.bloomsLevel && (
                  <Badge variant="secondary" className="text-xs">
                    {question.bloomsLevel}
                  </Badge>
                )}
                <Badge variant="secondary" className="text-xs">
                  {question.marks} mark{question.marks > 1 ? "s" : ""}
                </Badge>
              </div>

              {/* Options (expanded) */}
              {expanded && (
                <div className="mt-4 space-y-3 border-t pt-4">
                  {options.length > 0 && (
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Options
                      </p>
                      <div className="grid gap-1.5 sm:grid-cols-2">
                        {options.map((opt) => {
                          const isCorrect =
                            Array.isArray(correctAnswer)
                              ? correctAnswer.includes(String(opt.id))
                              : String(correctAnswer) === String(opt.id);
                          return (
                            <div
                              key={opt.id}
                              className={cn(
                                "flex items-center gap-2 rounded-md border px-3 py-2 text-sm",
                                isCorrect
                                  ? "border-green-300 bg-green-50 font-medium text-green-800"
                                  : "bg-muted/30 text-muted-foreground",
                              )}
                            >
                              <span className="flex size-5 shrink-0 items-center justify-center rounded-full border text-xs font-bold">
                                {opt.id}
                              </span>
                              <span className="truncate">{opt.text}</span>
                              {isCorrect && (
                                <CheckCircle2 className="ml-auto size-3.5 shrink-0 text-green-600" />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Answer for non-MCQ */}
                  {options.length === 0 && correctAnswer && (
                    <div>
                      <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Correct Answer
                      </p>
                      <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-800">
                        {Array.isArray(correctAnswer) ? correctAnswer.join(", ") : String(correctAnswer)}
                      </p>
                    </div>
                  )}

                  {/* Explanation */}
                  {question.explanation && (
                    <div>
                      <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Explanation
                      </p>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {stripHtml(question.explanation)}
                      </p>
                    </div>
                  )}

                  {/* Hint */}
                  {question.hint && (
                    <div>
                      <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Hint
                      </p>
                      <p className="text-sm italic text-muted-foreground">
                        {question.hint}
                      </p>
                    </div>
                  )}

                  {/* Tags */}
                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs border">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {/* Approved link */}
                  {isApproved && question.approvedQId && (
                    <div className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
                      Published as Question ID:{" "}
                      <span className="font-mono font-bold">Q{String(question.approvedQId).padStart(6, "0")}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Action buttons */}
            {isPending && (
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 text-muted-foreground hover:text-foreground"
                  onClick={handleEditOpen}
                  title="Edit"
                >
                  <Edit3 className="size-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                  onClick={() => onApprove(question.draftId)}
                  disabled={isApproving}
                  title="Approve"
                >
                  <CheckCircle2 className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                  onClick={() => onReject(question.draftId)}
                  disabled={isRejecting}
                  title="Reject"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Draft Question</DialogTitle>
            <DialogDescription>
              Modify the question text, explanation, hint, or marks before approving.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Question Text</Label>
              <Textarea
                value={editForm.questionText}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, questionText: e.target.value }))
                }
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>Explanation</Label>
              <Textarea
                value={editForm.explanation}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, explanation: e.target.value }))
                }
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Hint</Label>
                <Input
                  value={editForm.hint}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, hint: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Marks</Label>
                <Input
                  type="number"
                  value={editForm.marks}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, marks: Number(e.target.value) || 0 }))
                  }
                  min={1}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleEditSave}
              disabled={onUpdate.isPending}
            >
              {onUpdate.isPending ? (
                <>
                  <Loader2 className="mr-1 size-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
