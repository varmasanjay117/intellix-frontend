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
    <div className="flex flex-col gap-5">
      <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-white to-slate-50 p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-3">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
                Question Library
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Browse questions and passages with URL-linked filters and
                paginated results.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600">
              <span className="font-medium text-slate-900">
                {pagination?.total ?? 0}
              </span>
              <span>
                {filters.mode === "QUESTIONS" ? "questions" : "passages"}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => handleFilterChange({ view: "grid" })}
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-lg transition-colors",
                  filters.view === "grid"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-400",
                )}
              >
                <LayoutGrid className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => handleFilterChange({ view: "list" })}
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-lg transition-colors",
                  filters.view === "list"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-400",
                )}
              >
                <List className="size-4" />
              </button>
            </div>

            <Button
              size="lg"
              onClick={() => router.push("/questions/add-update-question")}
              className="gap-1.5 rounded-xl bg-green-600 text-white hover:bg-green-700"
            >
              <Plus className="size-4" />
              New Question
            </Button>
          </div>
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
        <div className="flex flex-wrap gap-2">
          {activeFilterChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.onClear}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm transition-colors hover:border-slate-300 hover:text-slate-900"
            >
              <span>{chip.label}</span>
              <span className="text-slate-400">×</span>
            </button>
          ))}
        </div>
      ) : null}

      <CuratorAIBanner />

      {isLoading ? (
        <div className="flex flex-col gap-4">
          {filters.view === "grid" ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: filters.limit }).map((_, i) => (
                <div
                  key={i}
                  className="h-[180px] animate-pulse rounded-2xl bg-slate-100"
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {Array.from({ length: filters.limit }).map((_, i) => (
                <div
                  key={i}
                  className="h-14 animate-pulse rounded-2xl bg-slate-100"
                />
              ))}
            </div>
          )}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-slate-200 bg-white py-16 text-center shadow-sm">
          <p className="text-sm font-medium text-slate-600">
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
        <div className="flex flex-col items-center gap-4 rounded-3xl border border-slate-200 bg-white py-16 text-center shadow-sm">
          <div className="flex size-14 items-center justify-center rounded-full bg-slate-100">
            <BookOpen className="size-6 text-slate-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-700">
              No items found
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Try adjusting your filters or create new content.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
            <Button
              size="sm"
              className="bg-green-600 text-white hover:bg-green-700"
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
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
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-slate-500">
              Page{" "}
              <span className="font-semibold text-slate-900">
                {pagination.page}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-900">
                {pagination.totalPages}
              </span>{" "}
              •{" "}
              <span className="font-semibold text-slate-900">
                {pagination.total}
              </span>{" "}
              total
            </p>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-500">Page size</span>
              <select
                value={filters.limit}
                onChange={(event) =>
                  handleFilterChange({
                    limit: Number(event.target.value),
                    page: 1,
                  })
                }
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none"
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
        <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto rounded-3xl border-slate-200 p-0">
          <div className="border-b border-slate-200 bg-slate-50 px-6 py-5">
            <DialogHeader>
              <DialogTitle>
                {previewTarget?.kind === "passage"
                  ? "Passage Details"
                  : "Question Details"}
              </DialogTitle>
              <DialogDescription>
                Full content and metadata for the selected library item.
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="px-6 py-5">
            {previewLoading ? (
              <div className="flex items-center gap-3 py-12 text-sm text-slate-500">
                <div className="size-4 animate-spin rounded-full border-2 border-slate-200 border-t-slate-700" />
                Loading details...
              </div>
            ) : previewTarget?.kind === "question" && previewQuestion ? (
              <div className="space-y-6">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Type
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-900">
                      {previewQuestion.type}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Difficulty
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-900">
                      {previewQuestion.difficulty}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Status
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-900">
                      {previewQuestion.status}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Marks
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-900">
                      {previewQuestion.marks} / -{previewQuestion.negativeMarks}
                    </p>
                  </div>
                </div>

                <section className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                    Question
                  </p>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div
                      className="prose prose-slate max-w-none text-sm"
                      dangerouslySetInnerHTML={{
                        __html: previewQuestion.questionText,
                      }}
                    />
                    {!previewQuestion.questionText && (
                      <p className="text-sm text-slate-500">
                        {previewQuestionText || "No question text."}
                      </p>
                    )}
                  </div>
                </section>

                {previewQuestion.options &&
                previewQuestion.options.length > 0 ? (
                  <section className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Options
                    </p>
                    <div className="grid gap-2">
                      {previewQuestion.options.map((option, index) => (
                        <div
                          key={option.id}
                          className={cn(
                            "rounded-2xl border px-4 py-3 text-sm",
                            option.isCorrect
                              ? "border-green-200 bg-green-50 text-green-900"
                              : "border-slate-200 bg-slate-50 text-slate-700",
                          )}
                        >
                          <span className="mr-2 font-semibold text-slate-500">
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
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Correct Answer
                    </p>
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                      {Array.isArray(previewQuestion.correctAnswer)
                        ? previewQuestion.correctAnswer.join(", ")
                        : previewQuestion.correctAnswer || "Not set"}
                    </div>
                  </section>
                  <section className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Explanation
                    </p>
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                      {previewQuestion.explanation || "No explanation."}
                    </div>
                  </section>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  <section className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Mapped Levels
                    </p>
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                      {previewLevelNames.length
                        ? previewLevelNames.join(", ")
                        : "No level mapping."}
                    </div>
                  </section>
                  <section className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Mapped Topics
                    </p>
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                      {previewTopicNames.length
                        ? previewTopicNames.join(", ")
                        : "No topic mapping."}
                    </div>
                  </section>
                </div>

                <div className="grid gap-4 lg:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Bloom&apos;s
                    </p>
                    <p className="mt-2 font-medium text-slate-900">
                      {previewQuestion.bloomsLevel || "Not set"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Language
                    </p>
                    <p className="mt-2 font-medium text-slate-900">
                      {previewQuestion.language || "Not set"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Time Limit
                    </p>
                    <p className="mt-2 font-medium text-slate-900">
                      {previewQuestion.timeLimit
                        ? `${previewQuestion.timeLimit} sec`
                        : "Not set"}
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  <section className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Hint
                    </p>
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                      {previewQuestion.hint || "No hint."}
                    </div>
                  </section>
                  <section className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Tags
                    </p>
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                      {previewQuestion.tags?.length
                        ? previewQuestion.tags.join(", ")
                        : "No tags."}
                    </div>
                  </section>
                </div>

                <div className="grid gap-4 lg:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Source
                    </p>
                    <p className="mt-2 font-medium text-slate-900">
                      {previewQuestion.source || "Not set"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Premium
                    </p>
                    <p className="mt-2 font-medium text-slate-900">
                      {previewQuestion.isPremium ? "Yes" : "No"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Passage
                    </p>
                    <p className="mt-2 font-medium text-slate-900">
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
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Status
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-900">
                      {previewPassage.status}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Questions
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-900">
                      {previewPassageQuestions.length}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Marks
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-900">
                      {previewPassage.totalMarks ?? "Not set"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Language
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-900">
                      {previewPassage.language || "Not set"}
                    </p>
                  </div>
                </div>

                <section className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                    Title
                  </p>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm font-medium text-slate-900">
                    {previewPassage.title || "Untitled passage"}
                  </div>
                </section>

                <section className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                    Passage Content
                  </p>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div
                      className="prose prose-slate max-w-none text-sm"
                      dangerouslySetInnerHTML={{
                        __html: previewPassage.content,
                      }}
                    />
                    {!previewPassage.content && (
                      <p className="text-sm text-slate-500">
                        {previewPassageText || "No passage content."}
                      </p>
                    )}
                  </div>
                </section>

                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Source
                    </p>
                    <p className="mt-2 font-medium text-slate-900">
                      {previewPassage.source || "Not set"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Premium
                    </p>
                    <p className="mt-2 font-medium text-slate-900">
                      {previewPassage.isPremium ? "Yes" : "No"}
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  <section className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Mapped Levels
                    </p>
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                      {previewPassageLevelNames.length
                        ? previewPassageLevelNames.join(", ")
                        : "No level mapping."}
                    </div>
                  </section>
                  <section className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Mapped Topics
                    </p>
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                      {previewPassageTopicNames.length
                        ? previewPassageTopicNames.join(", ")
                        : "No topic mapping."}
                    </div>
                  </section>
                </div>

                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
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
                          className="flex w-full items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left transition-colors hover:border-slate-300 hover:bg-white"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                              Question {index + 1} • {question.type}
                            </p>
                            <p className="mt-1 line-clamp-2 text-sm text-slate-800">
                              {stripHtml(question.questionText)}
                            </p>
                          </div>
                          <div className="shrink-0 text-right text-xs text-slate-500">
                            <p>{question.marks} marks</p>
                            <p>{question.status}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500">
                      No child questions in this passage yet.
                    </div>
                  )}
                </section>
              </div>
            ) : (
              <div className="py-12 text-sm text-slate-500">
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
