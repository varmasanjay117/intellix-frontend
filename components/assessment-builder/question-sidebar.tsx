"use client";

import { BookOpen, ChevronRight, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAssessmentBuilderStore } from "@/components/assessment-builder/lib/store";
import { QUESTION_TYPE_LABELS, QUESTION_TYPE_TONES } from "@/components/assessment-builder/lib/constants";
import { getPassagePreview, getQuestionCount, getQuestionPreview } from "@/components/assessment-builder/lib/utils";
import { cn } from "@/lib/utils";

export function QuestionSidebar() {
  const items = useAssessmentBuilderStore((state) => state.items);
  const selected = useAssessmentBuilderStore((state) => state.selected);
  const selectNode = useAssessmentBuilderStore((state) => state.selectNode);
  const addQuestion = useAssessmentBuilderStore((state) => state.addQuestion);
  const addPassage = useAssessmentBuilderStore((state) => state.addPassage);
  const deleteQuestion = useAssessmentBuilderStore((state) => state.deleteQuestion);
  const deletePassage = useAssessmentBuilderStore((state) => state.deletePassage);

  return (
    <aside className="flex w-[320px] shrink-0 flex-col gap-4 rounded-[32px] border border-white/80 bg-white/70 p-4 shadow-sm shadow-slate-200/50 backdrop-blur">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
            Items ({items.length})
          </span>
          <p className="text-sm text-slate-500">
            {getQuestionCount(items)} total question{getQuestionCount(items) !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" size="icon-sm" variant="outline" className="rounded-full" onClick={() => addPassage()}>
            <BookOpen />
          </Button>
          <Button type="button" size="icon-sm" className="rounded-full" onClick={() => addQuestion()}>
            <Plus />
          </Button>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 overflow-y-auto pr-1">
        {items.map((item, index) => {
          if (item.kind === "QUESTION") {
            const isSelected =
              selected?.kind === "QUESTION" && selected.questionId === item.question.id;

            return (
              <div
                key={item.id}
                onClick={() => selectNode({ kind: "QUESTION", questionId: item.question.id })}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    selectNode({ kind: "QUESTION", questionId: item.question.id });
                  }
                }}
                role="button"
                tabIndex={0}
                className={cn(
                  "flex items-start gap-3 rounded-2xl border px-3 py-3 text-left transition",
                  isSelected
                    ? "border-slate-300 bg-white shadow-sm shadow-slate-200/70"
                    : "border-transparent bg-slate-50 hover:border-slate-200 hover:bg-white",
                )}
              >
                <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-xs font-semibold text-slate-500">
                  {index + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-800">
                    {getQuestionPreview(item.question)}
                  </p>
                  <span className={cn("mt-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium", QUESTION_TYPE_TONES[item.question.type])}>
                    {QUESTION_TYPE_LABELS[item.question.type]}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  className="rounded-full text-slate-400 hover:text-rose-600"
                  onClick={(event) => {
                    event.stopPropagation();
                    deleteQuestion(item.question.id);
                  }}
                >
                  <Trash2 />
                </Button>
              </div>
            );
          }

          const passageSelected =
            selected?.kind === "PASSAGE" && selected.passageId === item.passage.id;

          return (
            <div key={item.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-2">
              <div
                onClick={() => selectNode({ kind: "PASSAGE", passageId: item.passage.id })}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    selectNode({ kind: "PASSAGE", passageId: item.passage.id });
                  }
                }}
                role="button"
                tabIndex={0}
                className={cn(
                  "flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition",
                  passageSelected ? "bg-white shadow-sm shadow-slate-200/70" : "hover:bg-white",
                )}
              >
                <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                  <BookOpen className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {getPassagePreview(item.passage)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.passage.questions.length} child question{item.passage.questions.length !== 1 ? "s" : ""}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  className="rounded-full text-slate-400 hover:text-rose-600"
                  onClick={(event) => {
                    event.stopPropagation();
                    deletePassage(item.passage.id);
                  }}
                >
                  <Trash2 />
                </Button>
              </div>

              <div className="mt-2 space-y-2 pl-4">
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
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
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
                        "flex w-full items-start gap-2 rounded-xl border px-3 py-2 text-left transition",
                        isSelected
                          ? "border-slate-300 bg-white shadow-sm shadow-slate-200/70"
                          : "border-transparent bg-white/70 hover:border-slate-200",
                      )}
                    >
                      <ChevronRight className="mt-0.5 size-3.5 shrink-0 text-slate-400" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-slate-700">
                          {questionIndex + 1}. {getQuestionPreview(question)}
                        </p>
                        <span className={cn("mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium", QUESTION_TYPE_TONES[question.type])}>
                          {QUESTION_TYPE_LABELS[question.type]}
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        className="rounded-full text-slate-400 hover:text-rose-600"
                        onClick={(event) => {
                          event.stopPropagation();
                          deleteQuestion(question.id, item.passage.id);
                        }}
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

      <Card className="rounded-[24px] border border-slate-200 bg-slate-50 p-4 shadow-none">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-800">Add Content</p>
            <p className="text-xs leading-5 text-slate-500">
              Use the book button for a passage group or the plus button for a standalone question.
            </p>
          </div>
        </div>
      </Card>
    </aside>
  );
}
