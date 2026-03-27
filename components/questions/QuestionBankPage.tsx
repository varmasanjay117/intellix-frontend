"use client";

import { useState, useMemo, useCallback } from "react";
import { LayoutGrid, List, Plus, BookOpen } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AlertDialogRoot, AlertDialogContent, AlertDialogHeader, AlertDialogFooter,
  AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel,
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
  useGetAllQuestions,
  useGetAllPassages,
  useDeleteQuestion,
  useDeletePassage,
} from "@/services/question.service";
import type { QuestionBankFilters, Question, Passage, BankItem } from "@/types/question.types";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

const DEFAULT_FILTERS: QuestionBankFilters = {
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
};

export function QuestionBankPage() {
  const router = useRouter();
  const [filters, setFilters] = useState<QuestionBankFilters>(DEFAULT_FILTERS);
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<
    | { kind: "question"; item: Question }
    | { kind: "passage"; item: Passage }
    | null
  >(null);
  const [deletePassageChildTarget, setDeletePassageChildTarget] = useState<Question | null>(null);

  const questionsQuery = useGetAllQuestions(filters);
  const passagesQuery = useGetAllPassages(filters);

  const { mutateAsync: deleteQuestion, isPending: deletingQ } = useDeleteQuestion();
  const { mutateAsync: deletePassage, isPending: deletingP } = useDeletePassage();

  const questions = questionsQuery.data ?? [];
  const passages = passagesQuery.data ?? [];

  // Build combined list sorted by createdAt desc
  const combinedItems = useMemo<BankItem[]>(() => {
    const qItems: BankItem[] = questions.map((q) => ({
      itemType: "QUESTION",
      data: q,
      sortDate: q.createdAt,
    }));
    const pItems: BankItem[] = passages.map((p) => ({
      itemType: "PASSAGE",
      data: p,
      childCount: p.childCount ?? 0,
      sortDate: p.createdAt,
    }));
    return [...qItems, ...pItems].sort(
      (a, b) => new Date(b.sortDate).getTime() - new Date(a.sortDate).getTime(),
    );
  }, [questions, passages]);

  const isLoading = questionsQuery.isLoading || passagesQuery.isLoading;
  const isError = questionsQuery.isError || passagesQuery.isError;

  const handleFilterChange = useCallback((updates: Partial<QuestionBankFilters>) => {
    setFilters((prev) => ({ ...prev, ...updates }));
  }, []);

  const advancedFilterCount = useMemo(() => [
    filters.difficulty.length,
    filters.bloomsLevel.length,
    filters.status.length,
    filters.questionTypes.length,
    filters.contentTypes.length,
    filters.isPremium ? 1 : 0,
    filters.hasPassage ? 1 : 0,
    filters.marksMin !== null ? 1 : 0,
    filters.dateFrom !== null ? 1 : 0,
  ].reduce((a, b) => a + b, 0), [filters]);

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
    } catch {
      toast.error("Failed to delete");
    } finally {
      setDeletePassageChildTarget(null);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Question Bank</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage and organize{" "}
            <span className="font-semibold text-gray-700">{questions.length}</span> questions and{" "}
            <span className="font-semibold text-gray-700">{passages.length}</span> passages.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {/* View toggle */}
          <div className="flex items-center rounded-lg border border-gray-200 bg-white overflow-hidden">
            <button
              type="button"
              onClick={() => handleFilterChange({ view: "grid" })}
              className={cn(
                "flex h-8 w-8 items-center justify-center transition-colors",
                filters.view === "grid" ? "bg-green-50 text-green-700" : "text-gray-400 hover:text-gray-600",
              )}
            >
              <LayoutGrid className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => handleFilterChange({ view: "list" })}
              className={cn(
                "flex h-8 w-8 items-center justify-center transition-colors",
                filters.view === "list" ? "bg-green-50 text-green-700" : "text-gray-400 hover:text-gray-600",
              )}
            >
              <List className="size-4" />
            </button>
          </div>

          <Button
            variant="outline"
            size="lg"
            onClick={() => router.push("/questions/add-update-question?mode=passage")}
            className="gap-1.5 border-blue-200 text-blue-700 hover:bg-blue-50"
          >
            <BookOpen className="size-3.5" />
            New Passage
          </Button>
          <Button
            size="lg"
            onClick={() => router.push("/questions/add-update-question")}
            className="gap-1.5 bg-green-600 hover:bg-green-700 text-white"
          >
            <Plus className="size-3.5" />
            New Question
          </Button>
        </div>
      </div>

      {/* Filter bar */}
      <QuestionFilterBar
        filters={filters}
        advancedFilterCount={advancedFilterCount}
        onFilterChange={handleFilterChange}
        onOpenAdvanced={() => setAdvancedOpen(true)}
      />

      {/* CuratorAI Banner */}
      <CuratorAIBanner />

      {/* Content */}
      {isLoading ? (
        <div className="flex flex-col gap-4">
          {filters.view === "grid" ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-[160px] animate-pulse rounded-xl bg-gray-100" />
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-12 animate-pulse rounded-xl bg-gray-100" />
              ))}
            </div>
          )}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <p className="text-sm font-medium text-gray-600">Failed to load questions.</p>
          <Button variant="outline" size="sm" onClick={() => { questionsQuery.refetch(); passagesQuery.refetch(); }}>
            Retry
          </Button>
        </div>
      ) : combinedItems.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-gray-100">
            <BookOpen className="size-6 text-gray-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-700">No items found</p>
            <p className="mt-1 text-xs text-gray-400">Try adjusting your filters or create a new question.</p>
          </div>
          <div className="flex items-center gap-2">
            {(filters.typeFilter !== null || advancedFilterCount > 0 || filters.cId) && (
              <Button variant="outline" size="sm" onClick={() => setFilters(DEFAULT_FILTERS)}>
                Clear filters
              </Button>
            )}
            <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white" onClick={() => router.push("/questions/add-update-question")}>
              <Plus className="size-3.5" /> Create Question
            </Button>
          </div>
        </div>
      ) : filters.view === "grid" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {combinedItems.map((item) =>
            item.itemType === "QUESTION" ? (
              <QuestionCard
                key={`q-${item.data.qId}`}
                question={item.data}
                onDelete={(q) => setDeleteTarget({ kind: "question", item: q })}
              />
            ) : (
              <PassageCard
                key={`p-${item.data.pId}`}
                passage={item.data}
                onDelete={(p) => setDeleteTarget({ kind: "passage", item: p })}
                onDeleteQuestion={setDeletePassageChildTarget}
              />
            ),
          )}
          <AddNewQuestionCard />
          <AddNewPassageCard />
        </div>
      ) : (
        /* List view */
        <div className="flex flex-col gap-2">
          {/* List header */}
          <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 px-4 py-2 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
            <span className="w-12 shrink-0 text-center">Type</span>
            <span className="flex-1">Question / Passage</span>
            <span className="w-16 shrink-0 text-right">Difficulty</span>
            <span className="w-10 shrink-0 text-right">Marks</span>
            <span className="w-24 shrink-0 text-right">Status</span>
            <span className="w-24 shrink-0 text-right">Created</span>
            <span className="w-[76px] shrink-0" />
          </div>

          {combinedItems.map((item) =>
            item.itemType === "QUESTION" ? (
              <QuestionListRow
                key={`q-${item.data.qId}`}
                question={item.data}
                onDelete={(q) => setDeleteTarget({ kind: "question", item: q })}
              />
            ) : (
              <PassageListRow
                key={`p-${item.data.pId}`}
                passage={item.data}
                onDelete={(p) => setDeleteTarget({ kind: "passage", item: p })}
                onDeleteQuestion={setDeletePassageChildTarget}
              />
            ),
          )}
        </div>
      )}

      {/* Advanced filter sidebar */}
      <QuestionAdvancedFilterSidebar
        open={advancedOpen}
        filters={filters}
        onFiltersChange={(f) => setFilters(f)}
        onClose={() => setAdvancedOpen(false)}
      />

      {/* Delete main item dialog */}
      <AlertDialogRoot open={!!deleteTarget} onOpenChange={(v) => { if (!v) setDeleteTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {deleteTarget?.kind === "passage" ? "Delete Passage" : "Delete Question"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget?.kind === "passage"
                ? "This will permanently delete the passage and all its child questions. This action cannot be undone."
                : "This will permanently delete this question. This action cannot be undone."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className={cn((deletingQ || deletingP) && "opacity-70 pointer-events-none")}
            >
              {deletingQ || deletingP ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialogRoot>

      {/* Delete passage child question dialog */}
      <AlertDialogRoot open={!!deletePassageChildTarget} onOpenChange={(v) => { if (!v) setDeletePassageChildTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Question</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this question from the passage. This action cannot be undone.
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
