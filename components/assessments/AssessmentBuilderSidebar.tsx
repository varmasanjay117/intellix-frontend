"use client";

import { BookOpen, FileText, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { useAssessmentEditorStore } from "./builder/store";
import { getAssessmentItemPreview } from "./builder/utils";

export function AssessmentBuilderSidebar() {
  const items = useAssessmentEditorStore((state) => state.items);
  const selected = useAssessmentEditorStore((state) => state.selected);
  const selectNode = useAssessmentEditorStore((state) => state.selectNode);
  const addQuestion = useAssessmentEditorStore((state) => state.addQuestion);
  const addPassage = useAssessmentEditorStore((state) => state.addPassage);
  const addQuestionToPassage = useAssessmentEditorStore(
    (state) => state.addQuestionToPassage,
  );
  const deleteQuestion = useAssessmentEditorStore(
    (state) => state.deleteQuestion,
  );
  const deletePassage = useAssessmentEditorStore(
    (state) => state.deletePassage,
  );
  console.log("items", items);
  return (
    <aside className="w-full max-w-80 rounded-xl border border-border/60 bg-card shadow-xs">
      <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
        <div>
          <p className="text-sm font-medium">Assessment Outline</p>
          <p className="text-xs text-muted-foreground">
            Questions and passages
          </p>
        </div>
      </div>

      <div className="space-y-2 overflow-y-auto pr-1">
        {items.map((item, index) => {
          if (item.kind === "QUESTION") {
            const active =
              selected?.kind === "QUESTION" &&
              selected.questionId === item.question.id;

            return (
              <div
                key={item.id}
                className={cn(
                  "rounded-lg border border-border/60 bg-background/60 transition-colors",
                  active && "border-primary/40 bg-accent/60",
                )}
              >
                <button
                  type="button"
                  className="flex w-full items-start gap-3 px-3 py-3 text-left"
                  onClick={() =>
                    selectNode({
                      kind: "QUESTION",
                      questionId: item.question.id,
                    })
                  }
                >
                  <FileText className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">Question {index + 1}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {getAssessmentItemPreview(item)}
                    </p>
                  </div>
                </button>
                <div className="flex justify-end px-3 pb-3">
                  <Button
                    size="icon-xs"
                    variant="ghost"
                    onClick={() => deleteQuestion(item.question.id)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
            );
          }

          const passageActive =
            selected?.kind === "PASSAGE" &&
            selected.passageId === item.passage.id;

          return (
            <div
              key={item.id}
              className={cn(
                "rounded-lg border border-border/60 bg-background/60 p-2",
                passageActive && "border-primary/40 bg-accent/60",
              )}
            >
              <button
                type="button"
                className="flex w-full items-start gap-3 rounded-md px-2 py-2 text-left"
                onClick={() =>
                  selectNode({ kind: "PASSAGE", passageId: item.passage.id })
                }
              >
                <BookOpen className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">
                    {item.passage.title || `Passage ${index + 1}`}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {getAssessmentItemPreview(item)}
                  </p>
                </div>
              </button>

              <div className="mt-2 space-y-1 pl-6">
                {item.passage.questions.map((question, questionIndex) => {
                  const active =
                    selected?.kind === "PASSAGE_QUESTION" &&
                    selected.passageId === item.passage.id &&
                    selected.questionId === question.id;

                  return (
                    <div
                      key={question.id}
                      className={cn(
                        "flex w-full items-start justify-between rounded-md px-2 py-2 transition-colors",
                        active
                          ? "bg-accent text-accent-foreground"
                          : "hover:bg-muted/60",
                      )}
                    >
                      <button
                        type="button"
                        className="min-w-0 flex-1 text-left"
                        onClick={() =>
                          selectNode({
                            kind: "PASSAGE_QUESTION",
                            passageId: item.passage.id,
                            questionId: question.id,
                          })
                        }
                      >
                        <p className="text-xs font-medium">
                          Question {questionIndex + 1}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {question.type.replaceAll("_", " ")}
                        </p>
                      </button>
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        onClick={() =>
                          deleteQuestion(question.id, item.passage.id)
                        }
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  );
                })}
              </div>

              <div className="mt-2 flex items-center justify-between px-2">
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => addQuestionToPassage(item.passage.id)}
                >
                  <Plus data-icon="inline-start" />
                  Add question
                </Button>
                <Button
                  size="icon-xs"
                  variant="ghost"
                  onClick={() => deletePassage(item.passage.id)}
                >
                  <Trash2 />
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
