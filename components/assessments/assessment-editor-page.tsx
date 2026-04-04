"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

import { questionApi } from "@/api/question.api";
import { AssessmentPassageEditor } from "@/components/assessments/AssessmentPassageEditor";
import { AssessmentQuestionEditor } from "@/components/assessments/AssessmentQuestionEditor";
import { useAssessmentEditorStore } from "@/components/assessments/builder/store";
import type {
  AssessmentBuilderItem,
  AssessmentBuilderPassage,
  AssessmentBuilderQuestion,
} from "@/components/assessments/builder/types";
import {
  createAssessmentQuestion,
  getAssessmentQuestionCount,
  getAssessmentTotalMarks,
} from "@/components/assessments/builder/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useInfinitePassages,
  useInfiniteQuestions,
  useGetCoursesForFilter,
  useGetLevelsForFilter,
  useGetTopicsForFilter,
  useSaveAssessmentContent,
} from "@/services/question.service";
import {
  useCreateFullTest,
  useGetFullTest,
  useUpdateFullTest,
} from "@/services/test.service";
import type { Passage, Question } from "@/types/question.types";
import type { SaveFullTestInput, TestStatus } from "@/types/test.types";

import { BuilderStep } from "./BuilderStep";
import { PublishStep } from "./PublishStep";
import type { SectionForm, SetupForm } from "./types";
import { defaultSection, defaultSetup } from "./types";

// ─── helpers ──────────────────────────────────────────────────────────────────

function stripHtmlContent(value: string) {
  return value
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeRichText(value?: string | null, fallback = "") {
  if (!value) return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return /<[^>]+>/.test(trimmed) ? trimmed : `<p>${trimmed}</p>`;
}

function questionFromApi(question: Question): AssessmentBuilderQuestion {
  const base = {
    id: `question-${question.qId}`,
    serverId: question.qId,
    addedFrom: question.addedFrom ?? 1,
    questionText: normalizeRichText(question.questionText, ""),
    explanation: normalizeRichText(question.explanation, ""),
    type: question.type as AssessmentBuilderQuestion["type"],
    difficulty: question.difficulty,
    marks: question.marks,
    options: question.options?.map((o) => ({
      id: String(o.id),
      text: normalizeRichText(o.text, ""),
    })),
    correctAnswer:
      question.correctAnswer != null ? String(question.correctAnswer) : "",
    hint: normalizeRichText(question.hint, ""),
  } as const;

  switch (question.type) {
    case "MCQ_SINGLE":
      return {
        ...base,
        type: "MCQ_SINGLE",
        options: (question.options ?? []).map((o) => ({
          id: String(o.id),
          text: normalizeRichText(o.text, ""),
        })),
        correctAnswer:
          question.correctAnswer != null ? String(question.correctAnswer) : "",
      };
    case "MCQ_MULTIPLE":
      return {
        ...base,
        type: "MCQ_MULTIPLE",
        options: (question.options ?? []).map((o) => ({
          id: String(o.id),
          text: normalizeRichText(o.text, ""),
        })),
        correctAnswer: Array.isArray(question.correctAnswer)
          ? question.correctAnswer.map(String)
          : question.correctAnswer != null
            ? [String(question.correctAnswer)]
            : [],
      };
    case "TRUE_FALSE":
      return {
        ...base,
        type: "TRUE_FALSE",
        correctAnswer: question.correctAnswer === "false" ? "false" : "true",
      };
    case "FILL_BLANK":
      return {
        ...base,
        type: "FILL_BLANK",
        correctAnswer: Array.isArray(question.correctAnswer)
          ? question.correctAnswer
          : question.correctAnswer
            ? [question.correctAnswer]
            : [],
      };
    case "SHORT_ANSWER":
      return {
        ...base,
        type: "SHORT_ANSWER",
        correctAnswer:
          typeof question.correctAnswer === "string"
            ? question.correctAnswer
            : "",
      };
    case "INTEGER":
      return {
        ...base,
        type: "INTEGER",
        correctAnswer:
          typeof question.correctAnswer === "string"
            ? question.correctAnswer
            : "",
      };
    default:
      return createAssessmentQuestion("MCQ_SINGLE", 1);
  }
}

function passageFromApi(passage: Passage): AssessmentBuilderPassage {
  return {
    id: `passage-${passage.pId}`,
    serverId: passage.pId,
    title: passage.title ?? "",
    content: normalizeRichText(passage.content, ""),
    questions: (passage.questions ?? []).map(questionFromApi),
  };
}

function validateQuestion(
  question: AssessmentBuilderQuestion,
  indexLabel: string,
) {
  if (!stripHtmlContent(question.questionText))
    return `${indexLabel}: question text is required.`;
  if (!stripHtmlContent(question.explanation))
    return `${indexLabel}: explanation is required.`;

  switch (question.type) {
    case "MCQ_SINGLE": {
      const filled = question.options.filter((o) => stripHtmlContent(o.text));
      if (filled.length < 2)
        return `${indexLabel}: single MCQ needs at least 2 options.`;
      if (!question.correctAnswer)
        return `${indexLabel}: select one correct option.`;
      return null;
    }
    case "MCQ_MULTIPLE": {
      const filled = question.options.filter((o) => stripHtmlContent(o.text));
      if (filled.length < 2)
        return `${indexLabel}: multiple MCQ needs at least 2 options.`;
      if (question.correctAnswer.length < 2)
        return `${indexLabel}: select at least 2 correct options.`;
      return null;
    }
    case "TRUE_FALSE":
      return question.correctAnswer
        ? null
        : `${indexLabel}: true/false needs a correct answer.`;
    case "FILL_BLANK":
      return question.correctAnswer.some((a) => a.trim())
        ? null
        : `${indexLabel}: fill blank needs at least one answer.`;
    case "SHORT_ANSWER":
    case "INTEGER":
      return question.correctAnswer.trim()
        ? null
        : `${indexLabel}: answer is required.`;
  }
}

function validatePassage(passage: AssessmentBuilderPassage, index: number) {
  if (!stripHtmlContent(passage.content))
    return `Passage ${index + 1}: content is required.`;
  if (!passage.questions.length)
    return `Passage ${index + 1}: add at least one child question.`;
  for (const [qi, question] of passage.questions.entries()) {
    const error = validateQuestion(
      question,
      `Passage ${index + 1} Question ${qi + 1}`,
    );
    if (error) return error;
  }
  return null;
}

function getErrorMessage(error: unknown, fallback: string) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data
      ?.message ?? (error instanceof Error ? error.message : fallback)
  );
}

function buildMaps(cId: number | null, lId: number | null, tId: number | null) {
  const maps: SaveFullTestInput["maps"] = [];
  if (cId) maps.push({ targetType: "COURSE", cId });
  if (lId) maps.push({ targetType: "LEVEL", lId });
  if (tId) maps.push({ targetType: "TOPIC", tId });
  return maps;
}

function toQuestionPayload(question: AssessmentBuilderQuestion) {
  return {
    qId: question.addedFrom === 1 ? (question.serverId ?? null) : question.serverId ?? null,
    addedFrom: question.addedFrom,
    questionText: question.questionText,
    explanation: question.explanation || null,
    hint: null,
    type: question.type,
    difficulty: question.difficulty,
    bloomsLevel: null,
    marks: question.marks,
    negativeMarks: 0,
    timeLimit: null,
    options:
      "options" in question
        ? question.options.filter((option) => stripHtmlContent(option.text))
        : null,
    correctAnswer: question.correctAnswer,
    language: "en",
    source: null,
    status: "PUBLISHED" as const,
    isPremium: false,
    tags: null,
  };
}

function toPassagePayload(passage: AssessmentBuilderPassage) {
  return {
    title: passage.title || undefined,
    content: passage.content,
    totalMarks:
      passage.questions.reduce((sum, question) => sum + question.marks, 0) ||
      undefined,
    language: "en",
    source: undefined,
    status: "PUBLISHED" as const,
    isPremium: false,
  };
}

function toInputDateTime(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

function toIsoDateTime(value: string) {
  if (!value) return null;
  return new Date(value).toISOString();
}

// ─── QuestionBankDialog ───────────────────────────────────────────────────────

const Q_TYPE_LABELS: Record<string, string> = {
  MCQ_SINGLE: "MCQ",
  MCQ_MULTIPLE: "Multi",
  TRUE_FALSE: "T/F",
  FILL_BLANK: "Fill",
  SHORT_ANSWER: "Short",
  INTEGER: "Integer",
};

function DifficultyBadge({ difficulty }: { difficulty: string }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
        difficulty === "EASY" && "border-emerald-200 bg-emerald-100 text-emerald-700",
        difficulty === "MEDIUM" && "border-amber-200 bg-amber-100 text-amber-700",
        difficulty === "HARD" && "border-red-200 bg-red-100 text-red-700",
        !["EASY", "MEDIUM", "HARD"].includes(difficulty) &&
          "border-border bg-muted text-muted-foreground",
      )}
    >
      {difficulty}
    </span>
  );
}

function QuestionBankDialog({
  open,
  onOpenChange,
  onAddQuestions,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddQuestions: (questions: AssessmentBuilderQuestion[]) => void;
}) {
  const [tab, setTab] = useState<"QUESTIONS" | "PASSAGES">("QUESTIONS");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selected, setSelected] = useState<Map<number, AssessmentBuilderQuestion>>(new Map());
  const [expandedPassages, setExpandedPassages] = useState<Set<number>>(new Set());
  const [passageChildren, setPassageChildren] = useState<Map<number, Question[]>>(new Map());
  const [loadingPassages, setLoadingPassages] = useState<Set<number>>(new Set());
  const sentinelRef = useRef<HTMLDivElement>(null);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  // Reset on close
  useEffect(() => {
    if (!open) {
      setSelected(new Map());
      setExpandedPassages(new Set());
      setSearch("");
    }
  }, [open]);

  const questionsQuery = useInfiniteQuestions(debouncedSearch, open && tab === "QUESTIONS");
  const passagesQuery = useInfinitePassages(debouncedSearch, open && tab === "PASSAGES");

  const allQuestions = useMemo(() => {
    const seen = new Set<number>();
    return (questionsQuery.data?.pages.flatMap((p) => p.data.data) ?? []).filter((q) => {
      if (seen.has(q.qId)) return false;
      seen.add(q.qId);
      return true;
    });
  }, [questionsQuery.data]);

  const allPassages = useMemo(() => {
    const seen = new Set<number>();
    return (passagesQuery.data?.pages.flatMap((p) => p.data.data) ?? []).filter((p) => {
      if (seen.has(p.pId)) return false;
      seen.add(p.pId);
      return true;
    });
  }, [passagesQuery.data]);

  // Infinite scroll sentinel
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        if (tab === "QUESTIONS" && questionsQuery.hasNextPage && !questionsQuery.isFetchingNextPage) {
          void questionsQuery.fetchNextPage();
        }
        if (tab === "PASSAGES" && passagesQuery.hasNextPage && !passagesQuery.isFetchingNextPage) {
          void passagesQuery.fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [tab, questionsQuery, passagesQuery]);

  const toggleQuestion = (q: Question) => {
    setSelected((prev) => {
      const next = new Map(prev);
      if (next.has(q.qId)) {
        next.delete(q.qId);
      } else {
        next.set(q.qId, questionFromApi(q));
      }
      return next;
    });
  };

  const togglePassageExpand = async (p: Passage) => {
    const isOpen = expandedPassages.has(p.pId);
    setExpandedPassages((prev) => {
      const n = new Set(prev);
      isOpen ? n.delete(p.pId) : n.add(p.pId);
      return n;
    });
    if (!isOpen && !passageChildren.has(p.pId)) {
      setLoadingPassages((prev) => new Set([...prev, p.pId]));
      try {
        const res = await questionApi.getPassageById(p.pId);
        setPassageChildren((prev) => new Map([...prev, [p.pId, res.data.data.questions ?? []]]));
      } finally {
        setLoadingPassages((prev) => {
          const n = new Set(prev);
          n.delete(p.pId);
          return n;
        });
      }
    }
  };

  const handleAdd = () => {
    const questions = [...selected.values()];
    if (!questions.length) return;
    onAddQuestions(questions);
    setSelected(new Map());
    onOpenChange(false);
  };

  const activeQuery = tab === "QUESTIONS" ? questionsQuery : passagesQuery;
  const selectedCount = selected.size;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[82vh] max-w-4xl flex-col gap-0 overflow-hidden p-0">
        {/* Header */}
        <DialogHeader className="flex-row items-center gap-3 border-b border-border/60 px-5 py-4 space-y-0">
          <div className="flex-1">
            <DialogTitle className="text-base font-semibold">Question Bank</DialogTitle>
            <DialogDescription className="mt-0.5 text-xs">
              Select questions and click &ldquo;Add to Assessment&rdquo;
            </DialogDescription>
          </div>
          <Button size="sm" disabled={selectedCount === 0} onClick={handleAdd}>
            Add{selectedCount > 0 ? ` ${selectedCount}` : ""} to Assessment
          </Button>
        </DialogHeader>

        {/* Toolbar */}
        <div className="flex shrink-0 items-center gap-3 border-b border-border/60 px-5 py-3">
          <Tabs
            value={tab}
            onValueChange={(v) => {
              setTab(v as typeof tab);
              setSelected(new Map());
            }}
          >
            <TabsList className="h-8">
              <TabsTrigger value="QUESTIONS" className="px-3 text-xs">
                Questions
              </TabsTrigger>
              <TabsTrigger value="PASSAGES" className="px-3 text-xs">
                Passages
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={tab === "QUESTIONS" ? "Search questions…" : "Search passages…"}
              className="h-8 pl-8 text-sm"
            />
          </div>
          {selectedCount > 0 && (
            <span className="shrink-0 text-xs text-muted-foreground">
              {selectedCount} selected
            </span>
          )}
        </div>

        {/* Table */}
        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 z-10 border-b border-border/60 bg-background">
              <tr>
                <th className="w-10 px-4 py-2.5" />
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-muted-foreground">
                  Question
                </th>
                <th className="w-24 px-3 py-2.5 text-left text-xs font-semibold text-muted-foreground">
                  Type
                </th>
                <th className="w-28 px-3 py-2.5 text-left text-xs font-semibold text-muted-foreground">
                  Difficulty
                </th>
                <th className="w-16 px-3 py-2.5 text-right text-xs font-semibold text-muted-foreground">
                  Marks
                </th>
              </tr>
            </thead>
            <tbody>
              {/* ── Questions tab ── */}
              {tab === "QUESTIONS" &&
                allQuestions.map((q) => (
                  <tr
                    key={q.qId}
                    className="cursor-pointer border-b border-border/40 hover:bg-muted/40"
                    onClick={() => toggleQuestion(q)}
                  >
                    <td
                      className="px-4 py-2.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Checkbox
                        checked={selected.has(q.qId)}
                        onCheckedChange={() => toggleQuestion(q)}
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="line-clamp-2 text-xs leading-relaxed">
                        {stripHtmlContent(q.questionText) || "Untitled question"}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <Badge variant="secondary" className="text-[10px]">
                        {Q_TYPE_LABELS[q.type] ?? q.type}
                      </Badge>
                    </td>
                    <td className="px-3 py-2.5">
                      <DifficultyBadge difficulty={q.difficulty} />
                    </td>
                    <td className="px-3 py-2.5 text-right text-xs font-medium">
                      {q.marks}
                    </td>
                  </tr>
                ))}

              {/* ── Passages tab ── */}
              {tab === "PASSAGES" &&
                allPassages.map((p) => (
                  <Fragment key={p.pId}>
                    {/* Passage header row */}
                    <tr
                      className="cursor-pointer border-b border-border/40 bg-muted/20 hover:bg-muted/30"
                      onClick={() => void togglePassageExpand(p)}
                    >
                      <td className="px-4 py-2.5 text-center">
                        {expandedPassages.has(p.pId) ? (
                          <ChevronDown className="size-4 text-muted-foreground" />
                        ) : (
                          <ChevronRight className="size-4 text-muted-foreground" />
                        )}
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="text-xs font-medium">
                          {p.title || stripHtmlContent(p.content) || "Untitled passage"}
                        </span>
                        <span className="ml-2 text-[10px] text-muted-foreground">
                          {p.childCount ?? 0} question{(p.childCount ?? 0) !== 1 ? "s" : ""} — expand to select
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <Badge variant="outline" className="text-[10px]">
                          Passage
                        </Badge>
                      </td>
                      <td className="px-3 py-2.5 text-xs text-muted-foreground">—</td>
                      <td className="px-3 py-2.5 text-right text-xs font-medium">
                        {p.totalMarks ?? "—"}
                      </td>
                    </tr>

                    {/* Child question rows */}
                    {expandedPassages.has(p.pId) &&
                      (loadingPassages.has(p.pId) ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="py-3 text-center text-xs text-muted-foreground"
                          >
                            Loading questions…
                          </td>
                        </tr>
                      ) : (
                        (passageChildren.get(p.pId) ?? []).map((q) => (
                          <tr
                            key={q.qId}
                            className="cursor-pointer border-b border-border/40 bg-muted/5 hover:bg-muted/30"
                            onClick={() => toggleQuestion(q)}
                          >
                            <td
                              className="py-2.5 pl-10 pr-3"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Checkbox
                                checked={selected.has(q.qId)}
                                onCheckedChange={() => toggleQuestion(q)}
                              />
                            </td>
                            <td className="px-3 py-2.5">
                              <span className="line-clamp-2 text-xs leading-relaxed">
                                {stripHtmlContent(q.questionText) || "Untitled question"}
                              </span>
                            </td>
                            <td className="px-3 py-2.5">
                              <Badge variant="secondary" className="text-[10px]">
                                {Q_TYPE_LABELS[q.type] ?? q.type}
                              </Badge>
                            </td>
                            <td className="px-3 py-2.5">
                              <DifficultyBadge difficulty={q.difficulty} />
                            </td>
                            <td className="px-3 py-2.5 text-right text-xs font-medium">
                              {q.marks}
                            </td>
                          </tr>
                        ))
                      ))}
                  </Fragment>
                ))}
            </tbody>
          </table>

          {/* Loading first page */}
          {activeQuery.isLoading && (
            <div className="flex items-center justify-center py-12 text-xs text-muted-foreground">
              Loading…
            </div>
          )}

          {/* Empty state */}
          {!activeQuery.isLoading &&
            (tab === "QUESTIONS" ? allQuestions : allPassages).length === 0 && (
              <div className="flex items-center justify-center py-12 text-xs text-muted-foreground">
                No {tab === "QUESTIONS" ? "questions" : "passages"} found
              </div>
            )}

          {/* Infinite scroll sentinel */}
          <div ref={sentinelRef} className="h-px" />

          {/* Fetching next page */}
          {activeQuery.isFetchingNextPage && (
            <div className="flex items-center justify-center py-3 text-xs text-muted-foreground">
              Loading more…
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function AssessmentEditorPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode") ?? "create";
  const testId = Number(searchParams.get("testId") ?? 0);

  const [view, setView] = useState<"builder" | "publish">("builder");
  const [setup, setSetup] = useState<SetupForm>(defaultSetup);
  const [section, setSection] = useState<SectionForm>(defaultSection);
  const [cId, setCId] = useState<number | null>(null);
  const [lId, setLId] = useState<number | null>(null);
  const [tId, setTId] = useState<number | null>(null);
  const [questionBankOpen, setQuestionBankOpen] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const items = useAssessmentEditorStore((s) => s.items);
  const selected = useAssessmentEditorStore((s) => s.selected);
  const replaceBuilderState = useAssessmentEditorStore((s) => s.replaceState);

  const fullTestQuery = useGetFullTest(testId, mode === "update" && !!testId);
  const saveContentMutation = useSaveAssessmentContent();
  const createTestMutation = useCreateFullTest();
  const updateTestMutation = useUpdateFullTest();

  const coursesQuery = useGetCoursesForFilter();
  const levelsQuery = useGetLevelsForFilter(cId);
  const topicsQuery = useGetTopicsForFilter(lId);

  useEffect(() => {
    if (initialized) return;

    if (mode === "update" && fullTestQuery.data) {
      const ft = fullTestQuery.data;
      setSetup({
        title: ft.title,
        duration: ft.duration,
        totalMarks: ft.totalMarks,
        totalQuestions: ft.totalQuestions,
        type: ft.type,
        instructions: ft.instructions ?? "",
        videoUrl: ft.videoUrl ?? "",
        visibility: ft.visibility,
        status: ft.status,
        passingMarks: ft.passingMarks ?? null,
        maxAttempts: ft.maxAttempts,
        language: ft.language,
        tags: (ft.tags ?? []).join(", "),
        thumbnailUrl: ft.thumbnailUrl ?? "",
        shuffleQuestions: ft.shuffleQuestions,
        shuffleOptions: ft.shuffleOptions,
        showResult: ft.showResult,
        showSolution: ft.showSolution,
        allowReview: ft.allowReview,
        negativeMarking: ft.negativeMarking,
        startTime: toInputDateTime(ft.startTime),
        endTime: toInputDateTime(ft.endTime),
      });
      setCId(ft.maps.find((m) => m.targetType === "COURSE")?.cId ?? null);
      setLId(ft.maps.find((m) => m.targetType === "LEVEL")?.lId ?? null);
      setTId(ft.maps.find((m) => m.targetType === "TOPIC")?.tId ?? null);

      const firstSection = ft.sections[0];
      if (firstSection) {
        setSection({
          name: firstSection.name,
          description: firstSection.description ?? "",
          type: firstSection.type,
          questionsToAttempt: firstSection.questionsToAttempt ?? null,
          duration: firstSection.duration ?? null,
        });
        const nextItems: AssessmentBuilderItem[] = firstSection.questions
          .filter(Boolean)
          .map((item) => {
            if (item?.type === "QUESTION" && item.question) {
              const q = questionFromApi(item.question);
              return { id: q.id, kind: "QUESTION" as const, question: q };
            }
            if (item?.type === "PASSAGE" && item.passage) {
              const p = passageFromApi(item.passage);
              return { id: p.id, kind: "PASSAGE" as const, passage: p };
            }
            return null;
          })
          .filter(Boolean) as AssessmentBuilderItem[];

        replaceBuilderState(
          nextItems,
          nextItems[0]?.kind === "QUESTION"
            ? { kind: "QUESTION", questionId: nextItems[0].question.id }
            : nextItems[0]?.kind === "PASSAGE"
              ? { kind: "PASSAGE", passageId: nextItems[0].passage.id }
              : null,
        );
      } else {
        replaceBuilderState([], null);
      }
      setInitialized(true);
      return;
    }

    if (mode !== "update") {
      replaceBuilderState([], null);
      setInitialized(true);
    }
  }, [fullTestQuery.data, initialized, mode, replaceBuilderState]);

  const standaloneQuestions = items
    .filter(
      (i): i is Extract<AssessmentBuilderItem, { kind: "QUESTION" }> =>
        i.kind === "QUESTION",
    )
    .map((i) => i.question);
  const passages = items
    .filter(
      (i): i is Extract<AssessmentBuilderItem, { kind: "PASSAGE" }> =>
        i.kind === "PASSAGE",
    )
    .map((i) => i.passage);

  const totalQuestions = getAssessmentQuestionCount(items);
  const totalMarks = getAssessmentTotalMarks(items);

  const selectedContent = useMemo(() => {
    if (!selected) return null;
    if (selected.kind === "QUESTION") {
      const q = standaloneQuestions.find((i) => i.id === selected.questionId);
      return q ? <AssessmentQuestionEditor question={q} /> : null;
    }
    if (selected.kind === "PASSAGE") {
      const p = passages.find((i) => i.id === selected.passageId);
      return p ? <AssessmentPassageEditor passage={p} /> : null;
    }
    const p = passages.find((i) => i.id === selected.passageId);
    const qi =
      p?.questions.findIndex((i) => i.id === selected.questionId) ?? -1;
    const q = p?.questions[qi];
    return p && q ? (
      <AssessmentQuestionEditor question={q} passageId={p.id} />
    ) : null;
  }, [passages, selected, standaloneQuestions]);

  const addBankQuestions = (questions: AssessmentBuilderQuestion[]) => {
    if (!questions.length) return;
    const newItems = questions.map((q) => ({
      id: q.id,
      kind: "QUESTION" as const,
      question: q,
    }));
    replaceBuilderState(
      [...items, ...newItems],
      { kind: "QUESTION", questionId: newItems[0].question.id },
    );
  };

  const validateFull = () => {
    if (!setup.title.trim()) return "Assessment title is required.";
    if (!setup.duration || setup.duration < 1)
      return "Duration must be at least 1 minute.";
    if (!setup.maxAttempts || setup.maxAttempts < 1)
      return "Max attempts must be at least 1.";
    if (setup.type === "LIVE" && (!setup.startTime || !setup.endTime)) {
      return "LIVE assessments require both start and end time.";
    }
    if (!items.length) return "Add at least one question or passage.";
    for (const [i, q] of standaloneQuestions.entries()) {
      const err = validateQuestion(q, `Question ${i + 1}`);
      if (err) return err;
    }
    for (const [i, p] of passages.entries()) {
      const err = validatePassage(p, i);
      if (err) return err;
    }
    if (section.type === "OPTIONAL") {
      if (
        !section.questionsToAttempt ||
        section.questionsToAttempt >= totalQuestions
      ) {
        return "Optional section requires questions to attempt less than total questions.";
      }
    }
    return null;
  };

  const handleSubmit = async (nextStatus: TestStatus) => {
    const err = validateFull();
    if (err) {
      toast.error(err);
      return;
    }

    try {
      const savedContent = await saveContentMutation.mutateAsync({
        lId,
        tId,
        standaloneQuestions: standaloneQuestions.map((q) => toQuestionPayload(q)),
        passages: passages.map((p) => ({
          pId: p.serverId ?? null,
          ...toPassagePayload(p),
          questions: p.questions.map((q) => toQuestionPayload(q)),
        })),
      });

      const savedQuestions = savedContent.data.data.standaloneQuestions;
      const savedPassages = savedContent.data.data.passages;
      let qi = 0,
        pi = 0;

      const sectionQuestions = items.map((item, idx) => {
        if (item.kind === "QUESTION") {
          const saved = savedQuestions[qi++];
          return {
            qId: saved.qId,
            sequenceNo: idx + 1,
            marksOverride: null,
            negativeMarksOverride: null,
          };
        }
        const saved = savedPassages[pi++];
        return {
          pId: saved.pId,
          sequenceNo: idx + 1,
          marksOverride: null,
          negativeMarksOverride: null,
        };
      });

      const payload: SaveFullTestInput = {
        title: setup.title.trim(),
        description: null,
        instructions: setup.instructions || null,
        thumbnailUrl: setup.thumbnailUrl || null,
        videoUrl: setup.videoUrl || null,
        type: setup.type,
        status: nextStatus,
        visibility: setup.visibility,
        duration: setup.duration,
        startTime: toIsoDateTime(setup.startTime),
        endTime: toIsoDateTime(setup.endTime),
        totalMarks,
        passingMarks: setup.passingMarks,
        totalQuestions,
        negativeMarking: setup.negativeMarking,
        shuffleQuestions: setup.shuffleQuestions,
        shuffleOptions: setup.shuffleOptions,
        showResult: setup.showResult,
        showSolution: setup.showSolution,
        allowReview: setup.allowReview,
        maxAttempts: setup.maxAttempts,
        language: setup.language,
        tags: setup.tags
          ? setup.tags
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
          : [],
        isPremium: setup.visibility === "PREMIUM",
        maps: buildMaps(cId, lId, tId),
        sections: [
          {
            name: section.name.trim() || "Main Section",
            description: section.description || null,
            sequenceNo: 1,
            type: section.type,
            totalQuestionsInSection: totalQuestions,
            questionsToAttempt:
              section.type === "OPTIONAL" ? section.questionsToAttempt : null,
            duration: section.duration,
            totalMarks,
            negativeMarking: setup.negativeMarking,
            questions: sectionQuestions,
          },
        ],
      };

      if (mode === "update" && testId) {
        await updateTestMutation.mutateAsync({ testId, data: payload });
      } else {
        await createTestMutation.mutateAsync(payload);
      }

      toast.success(
        mode === "update" ? "Assessment updated." : "Assessment created.",
      );
      router.push("/assessments");
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to save assessment."));
    }
  };

  const busy =
    fullTestQuery.isLoading ||
    saveContentMutation.isPending ||
    createTestMutation.isPending ||
    updateTestMutation.isPending;

  return (
    <div className="h-screen flex flex-col">
      <QuestionBankDialog
        open={questionBankOpen}
        onOpenChange={setQuestionBankOpen}
        onAddQuestions={addBankQuestions}
      />

      {/* ── Top header ── */}
      <header className="flex shrink-0 items-center gap-3 border-b border-border/60 bg-background px-4 py-2.5">
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 text-muted-foreground"
          onClick={() => router.push("/assessments")}
        >
          <ChevronLeft className="size-4" />
          Assessments
        </Button>

        <div className="mx-2 h-5 w-px bg-border" />

        {/* Inline title */}
        <input
          value={setup.title}
          onChange={(e) => setSetup((s) => ({ ...s, title: e.target.value }))}
          placeholder="Untitled Assessment"
          className="min-w-0 flex-1 bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground"
        />

        {/* Duration pill */}
        <div className="flex items-center gap-1.5 rounded-full border border-border/60 bg-muted/40 px-3 py-1">
          <input
            type="number"
            min={1}
            value={setup.duration}
            onChange={(e) =>
              setSetup((s) => ({ ...s, duration: Number(e.target.value) || 1 }))
            }
            className="w-10 bg-transparent text-right text-xs font-semibold outline-none"
          />
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            min
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleSubmit("DRAFT")}
            disabled={busy}
          >
            Save Draft
          </Button>
          <Button size="sm" onClick={() => setView("publish")}>
            Publish Assessment
          </Button>
        </div>
      </header>

      {/* ── Content ── */}
      <main className="flex-1 overflow-hidden">
        {view === "builder" ? (
          <BuilderStep
            selectedContent={selectedContent}
            totalQuestions={totalQuestions}
            totalMarks={totalMarks}
            onOpenQuestionBank={() => setQuestionBankOpen(true)}
            onNext={() => setView("publish")}
          />
        ) : (
          <PublishStep
            setup={setup}
            setSetup={setSetup}
            section={section}
            setSection={setSection}
            cId={cId}
            setCId={setCId}
            lId={lId}
            setLId={setLId}
            tId={tId}
            setTId={setTId}
            totalQuestions={totalQuestions}
            totalMarks={totalMarks}
            busy={busy}
            courses={coursesQuery.data ?? []}
            levels={levelsQuery.data ?? []}
            topics={topicsQuery.data ?? []}
            onBack={() => setView("builder")}
            onSubmit={handleSubmit}
          />
        )}
      </main>
    </div>
  );
}
