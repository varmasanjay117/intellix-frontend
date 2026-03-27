"use client";

import { useState, useCallback, useMemo } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/PageHeader";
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
import { QuestionListRow } from "./QuestionListRow";
import { PassageCard } from "./PassageCard";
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
import type { Question, Passage, QuestionFilters, BankItemType } from "@/types/question.types";
import { cn } from "@/lib/utils";

export function QuestionBankPage() {
  const [filters, setFilters] = useState<QuestionFilters>({});
  const [activeType, setActiveType] = useState<BankItemType | "all">("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<
    | { kind: "question"; item: Question }
    | { kind: "passage"; item: Passage }
    | null
  >(null);

  const questionsFilters = useMemo(() => filters, [filters]);

  const passagesFilters = useMemo(() => ({
    courseId: filters.courseId,
    levelId: filters.levelId,
    topicId: filters.topicId,
    status: filters.status,
    search: filters.search,
  }), [filters]);

  const showQuestions = activeType === "all" || activeType === "question";
  const showPassages = activeType === "all" || activeType === "passage";

  const questionsQuery = useGetAllQuestions(questionsFilters, 1, 50);
  const passagesQuery = useGetAllPassages(passagesFilters, 1, 50);

  const { mutateAsync: deleteQuestion, isPending: deletingQuestion } = useDeleteQuestion();
  const { mutateAsync: deletePassage, isPending: deletingPassage } = useDeletePassage();

  const handleSearchChange = useCallback((search: string) => {
    setFilters((f) => ({ ...f, search: search || undefined }));
  }, []);

  const hasActiveFilters = useMemo(
    () => Object.entries(filters).some(([k, v]) => k !== "search" && v !== undefined && v !== ""),
    [filters],
  );

  const handleResetFilters = () => setFilters((f) => ({ search: f.search }));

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
      toast.error("Failed to delete");
    } finally {
      setDeleteTarget(null);
    }
  };

  const isLoading = questionsQuery.isLoading || passagesQuery.isLoading;

  return (
    <div className="relative flex flex-col gap-6">
      <PageHeader
        title="Question Bank"
        description="Manage standalone questions and passage-based question sets."
        actionLabel="Add Question"
        onAction={() => {/* open question drawer */}}
      />

      <CuratorAIBanner />

      <QuestionFilterBar
        filters={filters}
        activeType={activeType}
        viewMode={viewMode}
        onTypeChange={setActiveType}
        onSearchChange={handleSearchChange}
        onViewModeChange={setViewMode}
        onOpenAdvancedFilters={() => setSidebarOpen((v) => !v)}
        hasActiveFilters={hasActiveFilters}
      />

      {/* Content area + optional sidebar */}
      <div className="flex items-start gap-4">
        {/* Main grid/list */}
        <div className="flex-1 min-w-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="size-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div
              className={cn(
                viewMode === "grid"
                  ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
                  : "flex flex-col gap-3",
              )}
            >
              {/* Passages */}
              {showPassages &&
                passagesQuery.data?.data.map((passage) =>
                  viewMode === "grid" ? (
                    <PassageCard
                      key={`passage-${passage.pId}`}
                      passage={passage}
                      onEdit={() => {}}
                      onDelete={(p) => setDeleteTarget({ kind: "passage", item: p })}
                      onAddQuestion={() => {}}
                    />
                  ) : (
                    <PassageListRow
                      key={`passage-${passage.pId}`}
                      passage={passage}
                      onEdit={() => {}}
                      onDelete={(p) => setDeleteTarget({ kind: "passage", item: p })}
                      onAddQuestion={() => {}}
                    />
                  ),
                )}

              {/* Standalone questions */}
              {showQuestions &&
                questionsQuery.data?.data.map((question) =>
                  viewMode === "grid" ? (
                    <QuestionCard
                      key={`q-${question.qId}`}
                      question={question}
                      onEdit={() => {}}
                      onDelete={(q) => setDeleteTarget({ kind: "question", item: q })}
                    />
                  ) : (
                    <QuestionListRow
                      key={`q-${question.qId}`}
                      question={question}
                      onEdit={() => {}}
                      onDelete={(q) => setDeleteTarget({ kind: "question", item: q })}
                    />
                  ),
                )}

              {/* Add new cards */}
              {showQuestions && <AddNewQuestionCard />}
              {showPassages && <AddNewPassageCard />}

              {/* Empty state */}
              {!isLoading &&
                (showQuestions ? (questionsQuery.data?.data.length ?? 0) : 0) === 0 &&
                (showPassages ? (passagesQuery.data?.data.length ?? 0) : 0) === 0 && (
                  <div
                    className={cn(
                      "py-16 text-center text-sm text-muted-foreground",
                      viewMode === "grid" && "col-span-full",
                    )}
                  >
                    No items found. Try adjusting your filters.
                  </div>
                )}
            </div>
          )}
        </div>

        {/* Advanced filter sidebar — inline panel */}
        {sidebarOpen && (
          <div className="sticky top-0 w-72 shrink-0">
            <QuestionAdvancedFilterSidebar
              open={sidebarOpen}
              filters={filters}
              onFiltersChange={setFilters}
              onClose={() => setSidebarOpen(false)}
              onReset={handleResetFilters}
            />
          </div>
        )}
      </div>

      {/* Delete confirmation */}
      <AlertDialogRoot
        open={!!deleteTarget}
        onOpenChange={(v) => { if (!v) setDeleteTarget(null); }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {deleteTarget?.kind === "passage" ? "Delete Passage" : "Delete Question"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget?.kind === "passage"
                ? "This will permanently delete the passage and all its associated questions. This action cannot be undone."
                : "This will permanently delete the question. This action cannot be undone."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className={cn((deletingQuestion || deletingPassage) && "opacity-70 pointer-events-none")}
            >
              {(deletingQuestion || deletingPassage) ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialogRoot>
    </div>
  );
}
