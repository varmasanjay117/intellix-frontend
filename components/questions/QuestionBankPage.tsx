"use client";

import { useCallback, useMemo, useState } from "react";
import { BookOpen, LayoutGrid, List, Plus } from "lucide-react";
import { toast } from "sonner";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  AlertDialogRoot,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { QuestionFilterBar } from "./QuestionFilterBar";
import { QuestionAdvancedFilterSidebar } from "./QuestionAdvancedFilterSidebar";
import { QuestionCard } from "./QuestionCard";
import { PassageCard } from "./PassageCard";
import { QuestionListRow } from "./QuestionListRow";
import { PassageListRow } from "./PassageListRow";
import { AddNewQuestionCard } from "./AddNewQuestionCard";
import { AddNewPassageCard } from "./AddNewPassageCard";
import { CuratorAIBanner } from "./CuratorAIBanner";
import {
  useDeletePassage,
  useDeleteQuestion,
  useGetAllPassages,
  useGetAllQuestions,
  useGetPassageById,
  useGetQuestionById,
} from "@/services/question.service";
import type {
  Passage,
  Question,
  QuestionBankFilters,
} from "@/types/question.types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { stripHtml } from "@/lib/strip-html";

const DEFAULT_FILTERS: QuestionBankFilters = {
  mode: "QUESTIONS",
  search: "",
  typeFilter: null,
  cId: null,
  lId: null,
  tId: null,
  contentTypes: [],
  difficulty: [],
  bloomsLevel: [],
  status: [],
  questionTypes: [],
  marksMin: null,
  marksMax: null,
  isPremium: false,
  hasPassage: false,
  dateFrom: null,
  dateTo: null,
  view: "grid",
  page: 1,
  limit: 12,
};

function parseList(value: string | null) {
  return value ? value.split(",").filter(Boolean) : [];
}

function parseFilters(searchParams: URLSearchParams): QuestionBankFilters {
  return {
    mode: searchParams.get("mode") === "PASSAGES" ? "PASSAGES" : "QUESTIONS",
    search: searchParams.get("search") ?? "",
    typeFilter:
      (searchParams.get("typeFilter") as
        | QuestionBankFilters["typeFilter"]
        | null) ?? null,
    cId: searchParams.get("cId") ? Number(searchParams.get("cId")) : null,
    lId: searchParams.get("lId") ? Number(searchParams.get("lId")) : null,
    tId: searchParams.get("tId") ? Number(searchParams.get("tId")) : null,
    contentTypes: parseList(
      searchParams.get("contentTypes"),
    ) as QuestionBankFilters["contentTypes"],
    difficulty: parseList(
      searchParams.get("difficulty"),
    ) as QuestionBankFilters["difficulty"],
    bloomsLevel: parseList(
      searchParams.get("bloomsLevel"),
    ) as QuestionBankFilters["bloomsLevel"],
    status: parseList(
      searchParams.get("status"),
    ) as QuestionBankFilters["status"],
    questionTypes: parseList(
      searchParams.get("questionTypes"),
    ) as QuestionBankFilters["questionTypes"],
    marksMin: searchParams.get("marksMin")
      ? Number(searchParams.get("marksMin"))
      : null,
    marksMax: searchParams.get("marksMax")
      ? Number(searchParams.get("marksMax"))
      : null,
    isPremium: searchParams.get("isPremium") === "1",
    hasPassage: searchParams.get("hasPassage") === "1",
    dateFrom: searchParams.get("dateFrom"),
    dateTo: searchParams.get("dateTo"),
    view: searchParams.get("view") === "list" ? "list" : "grid",
    page: searchParams.get("page") ? Number(searchParams.get("page")) : 1,
    limit: searchParams.get("limit") ? Number(searchParams.get("limit")) : 12,
  };
}

function buildQuery(filters: QuestionBankFilters) {
  const params = new URLSearchParams();

  if (filters.mode !== DEFAULT_FILTERS.mode) params.set("mode", filters.mode);
  if (filters.search) params.set("search", filters.search);
  if (filters.typeFilter) params.set("typeFilter", filters.typeFilter);
  if (filters.cId) params.set("cId", String(filters.cId));
  if (filters.lId) params.set("lId", String(filters.lId));
  if (filters.tId) params.set("tId", String(filters.tId));
  if (filters.contentTypes.length)
    params.set("contentTypes", filters.contentTypes.join(","));
  if (filters.difficulty.length)
    params.set("difficulty", filters.difficulty.join(","));
  if (filters.bloomsLevel.length)
    params.set("bloomsLevel", filters.bloomsLevel.join(","));
  if (filters.status.length) params.set("status", filters.status.join(","));
  if (filters.questionTypes.length)
    params.set("questionTypes", filters.questionTypes.join(","));
  if (filters.marksMin !== null)
    params.set("marksMin", String(filters.marksMin));
  if (filters.marksMax !== null)
    params.set("marksMax", String(filters.marksMax));
  if (filters.isPremium) params.set("isPremium", "1");
  if (filters.hasPassage) params.set("hasPassage", "1");
  if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
  if (filters.dateTo) params.set("dateTo", filters.dateTo);
  if (filters.view !== DEFAULT_FILTERS.view) params.set("view", filters.view);
  if (filters.page !== DEFAULT_FILTERS.page)
    params.set("page", String(filters.page));
  if (filters.limit !== DEFAULT_FILTERS.limit)
    params.set("limit", String(filters.limit));

  return params.toString();
}

export function QuestionBankPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [previewTarget, setPreviewTarget] = useState<
    { kind: "question"; qId: number } | { kind: "passage"; pId: number } | null
  >(null);
  const [deleteTarget, setDeleteTarget] = useState<
    | { kind: "question"; item: Question }
    | { kind: "passage"; item: Passage }
    | null
  >(null);
  const [deletePassageChildTarget, setDeletePassageChildTarget] =
    useState<Question | null>(null);

  const questionsQuery = useGetAllQuestions(filters);
  const passagesQuery = useGetAllPassages(filters);
  const previewQuestionQuery = useGetQuestionById(
    previewTarget?.kind === "question" ? previewTarget.qId : 0,
    previewTarget?.kind === "question",
  );
  const previewPassageQuery = useGetPassageById(
    previewTarget?.kind === "passage" ? previewTarget.pId : 0,
    previewTarget?.kind === "passage",
  );

  const { mutateAsync: deleteQuestion, isPending: deletingQ } =
    useDeleteQuestion();
  const { mutateAsync: deletePassage, isPending: deletingP } =
    useDeletePassage();

  const activeQuery =
    filters.mode === "QUESTIONS" ? questionsQuery : passagesQuery;
  const items = activeQuery.data?.data ?? [];
  const pagination = activeQuery.data?.pagination;
  const isLoading = activeQuery.isLoading;
  const isError = activeQuery.isError;
  const previewQuestion = previewQuestionQuery.data;
  const previewPassage = previewPassageQuery.data;
  const previewLoading =
    previewQuestionQuery.isLoading || previewPassageQuery.isLoading;

  const advancedFilterCount = useMemo(
    () =>
      [
        filters.difficulty.length,
        filters.bloomsLevel.length,
        filters.status.length,
        filters.questionTypes.length,
        filters.contentTypes.length,
        filters.isPremium ? 1 : 0,
        filters.hasPassage ? 1 : 0,
        filters.marksMin !== null ? 1 : 0,
        filters.marksMax !== null ? 1 : 0,
        filters.dateFrom !== null ? 1 : 0,
        filters.dateTo !== null ? 1 : 0,
      ].reduce((a, b) => a + b, 0),
    [filters],
  );

  const handleFilterChange = useCallback(
    (updates: Partial<QuestionBankFilters>) => {
      const next = {
        ...filters,
        ...updates,
        page: updates.page ?? 1,
      };
      const query = buildQuery(next);
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [filters, pathname, router],
  );

  const clearFilters = () => {
    const next: QuestionBankFilters = {
      ...DEFAULT_FILTERS,
      mode: filters.mode,
      view: filters.view,
      limit: filters.limit,
      typeFilter: filters.mode === "PASSAGES" ? "PASSAGE" : null,
    };
    const query = buildQuery(next);
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  };

  const activeFilterChips = useMemo(() => {
    const chips: Array<{ key: string; label: string; onClear: () => void }> =
      [];
    if (filters.search) {
      chips.push({
        key: "search",
        label: `Search: ${filters.search}`,
        onClear: () => handleFilterChange({ search: "" }),
      });
    }
    if (filters.typeFilter && filters.typeFilter !== "PASSAGE") {
      chips.push({
        key: "typeFilter",
        label: `Type: ${filters.typeFilter}`,
        onClear: () => handleFilterChange({ typeFilter: null }),
      });
    }
    if (filters.cId)
      chips.push({
        key: "cId",
        label: `Course #${filters.cId}`,
        onClear: () => handleFilterChange({ cId: null, lId: null, tId: null }),
      });
    if (filters.lId)
      chips.push({
        key: "lId",
        label: `Level #${filters.lId}`,
        onClear: () => handleFilterChange({ lId: null, tId: null }),
      });
    if (filters.tId)
      chips.push({
        key: "tId",
        label: `Topic #${filters.tId}`,
        onClear: () => handleFilterChange({ tId: null }),
      });
    filters.contentTypes.forEach((value) =>
      chips.push({
        key: `contentTypes-${value}`,
        label: `Scope: ${value}`,
        onClear: () =>
          handleFilterChange({
            contentTypes: filters.contentTypes.filter((item) => item !== value),
          }),
      }),
    );
    filters.difficulty.forEach((value) =>
      chips.push({
        key: `difficulty-${value}`,
        label: `Difficulty: ${value}`,
        onClear: () =>
          handleFilterChange({
            difficulty: filters.difficulty.filter((item) => item !== value),
          }),
      }),
    );
    filters.bloomsLevel.forEach((value) =>
      chips.push({
        key: `blooms-${value}`,
        label: `Bloom: ${value}`,
        onClear: () =>
          handleFilterChange({
            bloomsLevel: filters.bloomsLevel.filter((item) => item !== value),
          }),
      }),
    );
    filters.status.forEach((value) =>
      chips.push({
        key: `status-${value}`,
        label: `Status: ${value}`,
        onClear: () =>
          handleFilterChange({
            status: filters.status.filter((item) => item !== value),
          }),
      }),
    );
    filters.questionTypes.forEach((value) =>
      chips.push({
        key: `questionTypes-${value}`,
        label: `Question Type: ${value}`,
        onClear: () =>
          handleFilterChange({
            questionTypes: filters.questionTypes.filter(
              (item) => item !== value,
            ),
          }),
      }),
    );
    if (filters.marksMin !== null)
      chips.push({
        key: "marksMin",
        label: `Min Marks: ${filters.marksMin}`,
        onClear: () => handleFilterChange({ marksMin: null }),
      });
    if (filters.marksMax !== null)
      chips.push({
        key: "marksMax",
        label: `Max Marks: ${filters.marksMax}`,
        onClear: () => handleFilterChange({ marksMax: null }),
      });
    if (filters.isPremium)
      chips.push({
        key: "isPremium",
        label: "Premium Only",
        onClear: () => handleFilterChange({ isPremium: false }),
      });
    if (filters.hasPassage)
      chips.push({
        key: "hasPassage",
        label: "Passage Linked",
        onClear: () => handleFilterChange({ hasPassage: false }),
      });
    if (filters.dateFrom)
      chips.push({
        key: "dateFrom",
        label: `From: ${filters.dateFrom}`,
        onClear: () => handleFilterChange({ dateFrom: null }),
      });
    if (filters.dateTo)
      chips.push({
        key: "dateTo",
        label: `To: ${filters.dateTo}`,
        onClear: () => handleFilterChange({ dateTo: null }),
      });
    return chips;
  }, [filters, handleFilterChange]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.kind === "question") {
        await deleteQuestion(deleteTarget.item.qId);
        toast.success("Question deleted");
      } else {
        await deletePassage(deleteTarget.item.pId);
        toast.success("Passage deleted");
      }
      activeQuery.refetch();
    } catch {
      toast.error("Failed to delete. Please try again.");
    } finally {
      setDeleteTarget(null);
    }
  };

  const confirmDeletePassageChild = async () => {
    if (!deletePassageChildTarget) return;
    try {
      await deleteQuestion(deletePassageChildTarget.qId);
      toast.success("Question deleted");
      passagesQuery.refetch();
    } catch {
      toast.error("Failed to delete");
    } finally {
      setDeletePassageChildTarget(null);
    }
  };

  const previewQuestionText = previewQuestion
    ? stripHtml(previewQuestion.questionText)
    : "";
  const previewPassageText = previewPassage
    ? stripHtml(previewPassage.content)
    : "";
  const previewPassageQuestions = previewPassage?.questions ?? [];
  const previewLevelNames = Array.from(
    new Set(
      previewQuestion?.mappedTo
        ?.map((mapping) => mapping.levelName)
        .filter(Boolean) ?? [],
    ),
  ) as string[];
  const previewTopicNames = Array.from(
    new Set(
      previewQuestion?.mappedTo
        ?.map((mapping) => mapping.topicName)
        .filter(Boolean) ?? [],
    ),
  ) as string[];
  const previewPassageLevelNames = Array.from(
    new Set(
      previewPassage?.mappedTo
        ?.map((mapping) => mapping.levelName)
        .filter(Boolean) ?? [],
    ),
  ) as string[];
  const previewPassageTopicNames = Array.from(
    new Set(
      previewPassage?.mappedTo
        ?.map((mapping) => mapping.topicName)
        .filter(Boolean) ?? [],
    ),
  ) as string[];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-base font-semibold tracking-tight text-foreground">
            Question Library
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {pagination?.total ?? 0}{" "}
            {filters.mode === "QUESTIONS" ? "questions" : "passages"} — browse with URL-linked filters.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center border border-border bg-muted/40 p-1">
            <button
              type="button"
              onClick={() => handleFilterChange({ view: "grid" })}
              className={cn(
                "flex h-7 w-7 cursor-pointer items-center justify-center transition-colors",
                filters.view === "grid"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <LayoutGrid className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleFilterChange({ view: "list" })}
              className={cn(
                "flex h-7 w-7 cursor-pointer items-center justify-center transition-colors",
                filters.view === "list"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <List className="size-3.5" />
            </button>
          </div>

          <Button
            size="sm"
            onClick={() => router.push("/questions/add-update-question")}
          >
            <Plus className="size-3.5" />
            New Question
          </Button>
        </div>
      </div>

      <QuestionFilterBar
        filters={filters}
        advancedFilterCount={advancedFilterCount}
        onFilterChange={handleFilterChange}
        onOpenAdvanced={() => setAdvancedOpen(true)}
        onClearFilters={clearFilters}
      />

      {activeFilterChips.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {activeFilterChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.onClear}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-border bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground"
            >
              <span>{chip.label}</span>
              <span className="text-muted-foreground/60">×</span>
            </button>
          ))}
        </div>
      ) : null}

      <CuratorAIBanner />

      {isLoading ? (
        <div className="flex flex-col gap-3">
          {filters.view === "grid" ? (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: filters.limit }).map((_, i) => (
                <div
                  key={i}
                  className="h-[160px] animate-pulse bg-muted"
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-1.5">
              {Array.from({ length: filters.limit }).map((_, i) => (
                <div
                  key={i}
                  className="h-12 animate-pulse bg-muted"
                />
              ))}
            </div>
          )}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center gap-3 border border-border bg-card py-14 text-center">
          <p className="text-sm font-medium text-muted-foreground">
            Failed to load library items.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => activeQuery.refetch()}
          >
            Retry
          </Button>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-4 border border-border bg-card py-14 text-center">
          <div className="flex size-12 items-center justify-center bg-muted">
            <BookOpen className="size-5 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">
              No items found
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Try adjusting your filters or create new content.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
            <Button
              size="sm"
              onClick={() =>
                router.push(
                  filters.mode === "PASSAGES"
                    ? "/questions/add-update-question?mode=passage"
                    : "/questions/add-update-question",
                )
              }
            >
              <Plus className="size-3.5" />
              Create {filters.mode === "PASSAGES" ? "Passage" : "Question"}
            </Button>
          </div>
        </div>
      ) : filters.view === "grid" ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filters.mode === "QUESTIONS"
            ? (items as Question[]).map((question) => (
                <QuestionCard
                  key={`q-${question.qId}`}
                  question={question}
                  onView={(q) =>
                    setPreviewTarget({ kind: "question", qId: q.qId })
                  }
                  onDelete={(q) =>
                    setDeleteTarget({ kind: "question", item: q })
                  }
                />
              ))
            : (items as Passage[]).map((passage) => (
                <PassageCard
                  key={`p-${passage.pId}`}
                  passage={passage}
                  onView={(p) =>
                    setPreviewTarget({ kind: "passage", pId: p.pId })
                  }
                  onViewQuestion={(q) =>
                    setPreviewTarget({ kind: "question", qId: q.qId })
                  }
                  onDelete={(p) =>
                    setDeleteTarget({ kind: "passage", item: p })
                  }
                  onDeleteQuestion={setDeletePassageChildTarget}
                />
              ))}
          {filters.mode === "QUESTIONS" ? (
            <AddNewQuestionCard />
          ) : (
            <AddNewPassageCard />
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-3 border-b border-border bg-muted/40 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            <span className="w-12 shrink-0 text-center">Type</span>
            <span className="flex-1">
              {filters.mode === "QUESTIONS" ? "Question" : "Passage"}
            </span>
            <span className="w-16 shrink-0 text-right">
              {filters.mode === "QUESTIONS" ? "Difficulty" : "Children"}
            </span>
            <span className="w-12 shrink-0 text-right">Marks</span>
            <span className="w-24 shrink-0 text-right">Status</span>
            <span className="w-24 shrink-0 text-right">Created</span>
            <span className="w-[76px] shrink-0" />
          </div>

          {filters.mode === "QUESTIONS"
            ? (items as Question[]).map((question) => (
                <QuestionListRow
                  key={`q-${question.qId}`}
                  question={question}
                  onView={(q) =>
                    setPreviewTarget({ kind: "question", qId: q.qId })
                  }
                  onDelete={(q) =>
                    setDeleteTarget({ kind: "question", item: q })
                  }
                />
              ))
            : (items as Passage[]).map((passage) => (
                <PassageListRow
                  key={`p-${passage.pId}`}
                  passage={passage}
                  onView={(p) =>
                    setPreviewTarget({ kind: "passage", pId: p.pId })
                  }
                  onViewQuestion={(q) =>
                    setPreviewTarget({ kind: "question", qId: q.qId })
                  }
                  onDelete={(p) =>
                    setDeleteTarget({ kind: "passage", item: p })
                  }
                  onDeleteQuestion={setDeletePassageChildTarget}
                />
              ))}
        </div>
      )}

      {pagination ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs text-muted-foreground">
              Page{" "}
              <span className="font-semibold text-foreground">
                {pagination.page}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-foreground">
                {pagination.totalPages}
              </span>{" "}
              &middot;{" "}
              <span className="font-semibold text-foreground">
                {pagination.total}
              </span>{" "}
              total
            </p>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Per page</span>
              <select
                value={filters.limit}
                onChange={(event) =>
                  handleFilterChange({
                    limit: Number(event.target.value),
                    page: 1,
                  })
                }
                className="h-8 border border-border bg-card px-2 text-xs text-foreground outline-none"
              >
                <option value={12}>12</option>
                <option value={24}>24</option>
                <option value={48}>48</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!pagination.hasPrev}
              onClick={() =>
                handleFilterChange({ page: Math.max(1, filters.page - 1) })
              }
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!pagination.hasNext}
              onClick={() => handleFilterChange({ page: filters.page + 1 })}
            >
              Next
            </Button>
          </div>
        </div>
      ) : null}

      <QuestionAdvancedFilterSidebar
        key={`${advancedOpen}-${JSON.stringify(filters)}`}
        open={advancedOpen}
        filters={filters}
        onFiltersChange={(next) => {
          const query = buildQuery(next);
          router.replace(query ? `${pathname}?${query}` : pathname, {
            scroll: false,
          });
        }}
        onClose={() => setAdvancedOpen(false)}
      />

      <Dialog
        open={!!previewTarget}
        onOpenChange={(open) => !open && setPreviewTarget(null)}
      >
        <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto border-border p-0">
          <div className="border-b border-border bg-muted/40 px-6 py-4">
            <DialogHeader>
              <DialogTitle className="text-sm font-semibold">
                {previewTarget?.kind === "passage"
                  ? "Passage Details"
                  : "Question Details"}
              </DialogTitle>
              <DialogDescription className="text-xs">
                Full content and metadata for the selected library item.
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="px-6 py-5">
            {previewLoading ? (
              <div className="flex items-center gap-3 py-12 text-sm text-muted-foreground">
                <div className="size-4 animate-spin border-2 border-border border-t-foreground" />
                Loading details…
              </div>
            ) : previewTarget?.kind === "question" && previewQuestion ? (
              <div className="space-y-5">
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="border border-border bg-muted/40 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Type
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-foreground">
                      {previewQuestion.type}
                    </p>
                  </div>
                  <div className="border border-border bg-muted/40 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Difficulty
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-foreground">
                      {previewQuestion.difficulty}
                    </p>
                  </div>
                  <div className="border border-border bg-muted/40 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Status
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-foreground">
                      {previewQuestion.status}
                    </p>
                  </div>
                  <div className="border border-border bg-muted/40 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Marks
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-foreground tabular-nums">
                      {previewQuestion.marks} / -{previewQuestion.negativeMarks}
                    </p>
                  </div>
                </div>

                <section className="space-y-1.5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Question
                  </p>
                  <div className="border border-border bg-card p-4">
                    <div
                      className="prose prose-slate max-w-none text-sm"
                      dangerouslySetInnerHTML={{
                        __html: previewQuestion.questionText,
                      }}
                    />
                    {!previewQuestion.questionText && (
                      <p className="text-sm text-muted-foreground">
                        {previewQuestionText || "No question text."}
                      </p>
                    )}
                  </div>
                </section>

                {previewQuestion.options &&
                previewQuestion.options.length > 0 ? (
                  <section className="space-y-1.5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Options
                    </p>
                    <div className="grid gap-1.5">
                      {previewQuestion.options.map((option, index) => (
                        <div
                          key={option.id}
                          className={cn(
                            "border px-4 py-2.5 text-sm",
                            option.isCorrect
                              ? "border-success-200 bg-success-100 text-success-900"
                              : "border-border bg-muted/40 text-foreground",
                          )}
                        >
                          <span className="mr-2 font-semibold text-muted-foreground">
                            {index + 1}.
                          </span>
                          {option.text}
                        </div>
                      ))}
                    </div>
                  </section>
                ) : null}

                <div className="grid gap-4 lg:grid-cols-2">
                  <section className="space-y-2">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Correct Answer
                    </p>
                    <div className="border border-border bg-muted/40 p-3 text-sm text-foreground">
                      {Array.isArray(previewQuestion.correctAnswer)
                        ? previewQuestion.correctAnswer.join(", ")
                        : previewQuestion.correctAnswer || "Not set"}
                    </div>
                  </section>
                  <section className="space-y-2">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Explanation
                    </p>
                    <div className="border border-border bg-muted/40 p-3 text-sm text-foreground">
                      {previewQuestion.explanation || "No explanation."}
                    </div>
                  </section>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  <section className="space-y-2">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Mapped Levels
                    </p>
                    <div className="border border-border bg-muted/40 p-3 text-sm text-foreground">
                      {previewLevelNames.length
                        ? previewLevelNames.join(", ")
                        : "No level mapping."}
                    </div>
                  </section>
                  <section className="space-y-2">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Mapped Topics
                    </p>
                    <div className="border border-border bg-muted/40 p-3 text-sm text-foreground">
                      {previewTopicNames.length
                        ? previewTopicNames.join(", ")
                        : "No topic mapping."}
                    </div>
                  </section>
                </div>

                <div className="grid gap-4 lg:grid-cols-3">
                  <div className="border border-border bg-muted/40 p-3 text-sm text-foreground">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Bloom&apos;s
                    </p>
                    <p className="mt-1.5 font-medium text-foreground">
                      {previewQuestion.bloomsLevel || "Not set"}
                    </p>
                  </div>
                  <div className="border border-border bg-muted/40 p-3 text-sm text-foreground">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Language
                    </p>
                    <p className="mt-1.5 font-medium text-foreground">
                      {previewQuestion.language || "Not set"}
                    </p>
                  </div>
                  <div className="border border-border bg-muted/40 p-3 text-sm text-foreground">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Time Limit
                    </p>
                    <p className="mt-1.5 font-medium text-foreground">
                      {previewQuestion.timeLimit
                        ? `${previewQuestion.timeLimit} sec`
                        : "Not set"}
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  <section className="space-y-2">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Hint
                    </p>
                    <div className="border border-border bg-muted/40 p-3 text-sm text-foreground">
                      {previewQuestion.hint || "No hint."}
                    </div>
                  </section>
                  <section className="space-y-2">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Tags
                    </p>
                    <div className="border border-border bg-muted/40 p-3 text-sm text-foreground">
                      {previewQuestion.tags?.length
                        ? previewQuestion.tags.join(", ")
                        : "No tags."}
                    </div>
                  </section>
                </div>

                <div className="grid gap-4 lg:grid-cols-3">
                  <div className="border border-border bg-muted/40 p-3 text-sm text-foreground">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Source
                    </p>
                    <p className="mt-1.5 font-medium text-foreground">
                      {previewQuestion.source || "Not set"}
                    </p>
                  </div>
                  <div className="border border-border bg-muted/40 p-3 text-sm text-foreground">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Premium
                    </p>
                    <p className="mt-1.5 font-medium text-foreground">
                      {previewQuestion.isPremium ? "Yes" : "No"}
                    </p>
                  </div>
                  <div className="border border-border bg-muted/40 p-3 text-sm text-foreground">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Passage
                    </p>
                    <p className="mt-1.5 font-medium text-foreground">
                      {previewQuestion.pId
                        ? `P-${previewQuestion.pId}`
                        : "Standalone"}
                    </p>
                  </div>
                </div>
              </div>
            ) : previewTarget?.kind === "passage" && previewPassage ? (
              <div className="space-y-6">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="border border-border bg-muted/40 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Status
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-foreground">
                      {previewPassage.status}
                    </p>
                  </div>
                  <div className="border border-border bg-muted/40 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Questions
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-foreground">
                      {previewPassageQuestions.length}
                    </p>
                  </div>
                  <div className="border border-border bg-muted/40 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Marks
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-foreground">
                      {previewPassage.totalMarks ?? "Not set"}
                    </p>
                  </div>
                  <div className="border border-border bg-muted/40 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Language
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-foreground">
                      {previewPassage.language || "Not set"}
                    </p>
                  </div>
                </div>

                <section className="space-y-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Title
                  </p>
                  <div className="border border-border bg-muted/40 p-3 text-sm font-medium text-foreground">
                    {previewPassage.title || "Untitled passage"}
                  </div>
                </section>

                <section className="space-y-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Passage Content
                  </p>
                  <div className="border border-border bg-card p-3">
                    <div
                      className="prose prose-slate max-w-none text-sm"
                      dangerouslySetInnerHTML={{
                        __html: previewPassage.content,
                      }}
                    />
                    {!previewPassage.content && (
                      <p className="text-sm text-muted-foreground">
                        {previewPassageText || "No passage content."}
                      </p>
                    )}
                  </div>
                </section>

                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="border border-border bg-muted/40 p-3 text-sm text-foreground">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Source
                    </p>
                    <p className="mt-1.5 font-medium text-foreground">
                      {previewPassage.source || "Not set"}
                    </p>
                  </div>
                  <div className="border border-border bg-muted/40 p-3 text-sm text-foreground">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Premium
                    </p>
                    <p className="mt-1.5 font-medium text-foreground">
                      {previewPassage.isPremium ? "Yes" : "No"}
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  <section className="space-y-2">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Mapped Levels
                    </p>
                    <div className="border border-border bg-muted/40 p-3 text-sm text-foreground">
                      {previewPassageLevelNames.length
                        ? previewPassageLevelNames.join(", ")
                        : "No level mapping."}
                    </div>
                  </section>
                  <section className="space-y-2">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Mapped Topics
                    </p>
                    <div className="border border-border bg-muted/40 p-3 text-sm text-foreground">
                      {previewPassageTopicNames.length
                        ? previewPassageTopicNames.join(", ")
                        : "No topic mapping."}
                    </div>
                  </section>
                </div>

                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Child Questions
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        router.push(
                          `/questions/add-update-question?pId=${previewPassage.pId}&mode=add-child`,
                        )
                      }
                    >
                      <Plus className="size-3.5" />
                      Add Question
                    </Button>
                  </div>
                  {previewPassageQuestions.length > 0 ? (
                    <div className="space-y-2">
                      {previewPassageQuestions.map((question, index) => (
                        <button
                          key={question.qId}
                          type="button"
                          onClick={() =>
                            setPreviewTarget({
                              kind: "question",
                              qId: question.qId,
                            })
                          }
                          className="flex w-full cursor-pointer items-start justify-between gap-3 border border-border bg-muted/40 px-4 py-3 text-left transition-colors hover:border-primary/25 hover:bg-card"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                              Question {index + 1} • {question.type}
                            </p>
                            <p className="mt-1 line-clamp-2 text-sm text-foreground">
                              {stripHtml(question.questionText)}
                            </p>
                          </div>
                          <div className="shrink-0 text-right text-xs text-muted-foreground">
                            <p>{question.marks} marks</p>
                            <p>{question.status}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                      No child questions in this passage yet.
                    </div>
                  )}
                </section>
              </div>
            ) : (
              <div className="py-12 text-sm text-muted-foreground">
                Unable to load details.
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialogRoot
        open={!!deleteTarget}
        onOpenChange={(v) => {
          if (!v) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {deleteTarget?.kind === "passage"
                ? "Delete Passage"
                : "Delete Question"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget?.kind === "passage"
                ? "This will permanently delete the passage and all its child questions."
                : "This will permanently delete this question."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className={cn(
                (deletingQ || deletingP) && "pointer-events-none opacity-70",
              )}
            >
              {deletingQ || deletingP ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialogRoot>

      <AlertDialogRoot
        open={!!deletePassageChildTarget}
        onOpenChange={(v) => {
          if (!v) setDeletePassageChildTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Question</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this child question from the passage.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeletePassageChild}>
              {deletingQ ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialogRoot>
    </div>
  );
}
