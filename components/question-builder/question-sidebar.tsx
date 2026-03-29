"use client";

import { BookOpen, ChevronRight, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuestionBuilderStore } from "@/store/question-builder.store";
import { QUESTION_TYPE_LABELS, QUESTION_TYPE_TONES } from "@/components/question-builder/lib/constants";
import { getPassagePreview, getQuestionCount, getQuestionPreview } from "@/components/question-builder/lib/utils";
import { cn } from "@/lib/utils";

export function QuestionSidebar() {
  const items = useQuestionBuilderStore((state) => state.items);
  const selected = useQuestionBuilderStore((state) => state.selected);
  const selectNode = useQuestionBuilderStore((state) => state.selectNode);
  const addQuestion = useQuestionBuilderStore((state) => state.addQuestion);
  const addPassage = useQuestionBuilderStore((state) => state.addPassage);
  const deleteQuestion = useQuestionBuilderStore((state) => state.deleteQuestion);
  const deletePassage = useQuestionBuilderStore((state) => state.deletePassage);

  return (
    <aside
      className="flex w-[280px] shrink-0 flex-col gap-3 overflow-hidden rounded-[20px] p-4"
      style={{
        background: "linear-gradient(145deg, hsl(var(--card)) 0%, hsl(var(--primary-100)) 100%)",
        border: "2.5px solid hsl(var(--primary-200))",
        boxShadow:
          "0 8px 24px -4px hsl(var(--primary-500) / 0.12), 0 2px 6px -1px hsl(var(--primary-500) / 0.06), inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -3px 0 hsl(var(--primary-200) / 0.55)",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
            Items ({items.length})
          </span>
          <p className="text-xs font-medium text-foreground">
            {getQuestionCount(items)} question{getQuestionCount(items) !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="icon-sm"
            variant="outline"
            className="cursor-pointer rounded-full border-[2px] border-secondary-200 bg-secondary-100 text-secondary-700 hover:bg-secondary-200"
            onClick={() => addPassage()}
            aria-label="Add passage"
          >
            <BookOpen />
          </Button>
          <Button
            type="button"
            size="icon-sm"
            className="clay-btn-primary cursor-pointer rounded-full"
            onClick={() => addQuestion()}
            aria-label="Add question"
          >
            <Plus />
          </Button>
        </div>
      </div>

      {/* Item list */}
      <div className="flex flex-1 flex-col gap-2 overflow-y-auto pr-0.5">
        {items.map((item, index) => {
          if (item.kind === "QUESTION") {
            const isSelected =
              selected?.kind === "QUESTION" && selected.questionId === item.question.id;

            return (
              <div
                key={item.id}
                onClick={() => selectNode({ kind: "QUESTION", questionId: item.question.id })}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    selectNode({ kind: "QUESTION", questionId: item.question.id });
                  }
                }}
                role="button"
                tabIndex={0}
                className={cn(
                  "flex cursor-pointer items-start gap-2.5 rounded-2xl border-[2px] px-3 py-2.5 text-left transition-all duration-150",
                  isSelected
                    ? "border-primary-300 bg-primary-50 shadow-[0_3px_0_0_hsl(var(--primary-200))]"
                    : "border-transparent bg-muted/60 hover:border-primary-200 hover:bg-primary-50",
                )}
              >
                <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border-[1.5px] border-primary-200 bg-primary-100 text-[10px] font-bold text-primary-700">
                  {index + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-foreground">
                    {getQuestionPreview(item.question)}
                  </p>
                  <span className={cn("mt-1.5 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold", QUESTION_TYPE_TONES[item.question.type])}>
                    {QUESTION_TYPE_LABELS[item.question.type]}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  className="cursor-pointer rounded-full text-muted-foreground hover:bg-danger-100 hover:text-danger-600"
                  onClick={(e) => { e.stopPropagation(); deleteQuestion(item.question.id); }}
                  aria-label="Delete question"
                >
                  <Trash2 />
                </Button>
              </div>
            );
          }

          const passageSelected =
            selected?.kind === "PASSAGE" && selected.passageId === item.passage.id;

          return (
            <div
              key={item.id}
              className="rounded-2xl border-[2px] border-secondary-200 bg-secondary-100/50 p-2"
            >
              <div
                onClick={() => selectNode({ kind: "PASSAGE", passageId: item.passage.id })}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    selectNode({ kind: "PASSAGE", passageId: item.passage.id });
                  }
                }}
                role="button"
                tabIndex={0}
                className={cn(
                  "flex w-full cursor-pointer items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all duration-150",
                  passageSelected
                    ? "bg-card shadow-[0_2px_0_0_hsl(var(--secondary-200))]"
                    : "hover:bg-card",
                )}
              >
                <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border-[1.5px] border-secondary-200 bg-secondary-100 text-secondary-600">
                  <BookOpen className="size-3.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-foreground">
                    {getPassagePreview(item.passage)}
                  </p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    {item.passage.questions.length} child question{item.passage.questions.length !== 1 ? "s" : ""}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  className="cursor-pointer rounded-full text-muted-foreground hover:bg-danger-100 hover:text-danger-600"
                  onClick={(e) => { e.stopPropagation(); deletePassage(item.passage.id); }}
                  aria-label="Delete passage"
                >
                  <Trash2 />
                </Button>
              </div>

              <div className="mt-1.5 space-y-1.5 pl-3">
                {item.passage.questions.map((question, questionIndex) => {
                  const isSelected =
                    selected?.kind === "PASSAGE_QUESTION" &&
                    selected.passageId === item.passage.id &&
                    selected.questionId === question.id;

                  return (
                    <div
                      key={question.id}
                      onClick={() =>
                        selectNode({
                          kind: "PASSAGE_QUESTION",
                          passageId: item.passage.id,
                          questionId: question.id,
                        })
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          selectNode({
                            kind: "PASSAGE_QUESTION",
                            passageId: item.passage.id,
                            questionId: question.id,
                          });
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      className={cn(
                        "flex w-full cursor-pointer items-start gap-2 rounded-xl border-[1.5px] px-2.5 py-2 text-left transition-all duration-150",
                        isSelected
                          ? "border-secondary-300 bg-card shadow-[0_2px_0_0_hsl(var(--secondary-200))]"
                          : "border-transparent bg-card/60 hover:border-secondary-200",
                      )}
                    >
                      <ChevronRight className="mt-0.5 size-3 shrink-0 text-muted-foreground" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs text-foreground">
                          {questionIndex + 1}. {getQuestionPreview(question)}
                        </p>
                        <span className={cn("mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold", QUESTION_TYPE_TONES[question.type])}>
                          {QUESTION_TYPE_LABELS[question.type]}
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        className="cursor-pointer rounded-full text-muted-foreground hover:bg-danger-100 hover:text-danger-600"
                        onClick={(e) => { e.stopPropagation(); deleteQuestion(question.id, item.passage.id); }}
                        aria-label="Delete question"
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Hint footer */}
      <div
        className="rounded-2xl border-[2px] border-warning-200 bg-warning-100 p-3"
        style={{
          boxShadow: "0 3px 0 0 hsl(var(--warning-200))",
        }}
      >
        <p className="text-xs font-semibold text-warning-700">Add Content</p>
        <p className="mt-0.5 text-[11px] leading-4 text-warning-600">
          Use <span className="font-semibold">+</span> for a standalone question or the book icon for a passage group.
        </p>
      </div>
    </aside>
  );
}
