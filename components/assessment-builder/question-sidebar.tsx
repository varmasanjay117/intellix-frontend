"use client";

import type { DragEndEvent } from "@dnd-kit/core";
import { LayoutPanelTop, Plus } from "lucide-react";
import { QuestionListItem } from "@/components/assessment-builder/question-list-item";
import { SortableList } from "@/components/assessment-builder/shared/sortable-list";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAssessmentBuilderStore } from "@/components/assessment-builder/lib/store";

export function QuestionSidebar() {
  const questions = useAssessmentBuilderStore((state) => state.questions);
  const selectedQuestionId = useAssessmentBuilderStore((state) => state.selectedQuestionId);
  const selectQuestion = useAssessmentBuilderStore((state) => state.selectQuestion);
  const addQuestion = useAssessmentBuilderStore((state) => state.addQuestion);
  const deleteQuestion = useAssessmentBuilderStore((state) => state.deleteQuestion);
  const reorderQuestions = useAssessmentBuilderStore((state) => state.reorderQuestions);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }
    reorderQuestions(String(active.id), String(over.id));
  };

  return (
    <aside className="flex w-[280px] shrink-0 flex-col gap-4 rounded-[32px] border border-white/80 bg-white/70 p-4 shadow-sm shadow-slate-200/50 backdrop-blur">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
            Question({questions.length})
          </span>
          <p className="text-sm text-slate-500">Arrange and edit your assessment flow.</p>
        </div>
        <Button type="button" size="icon-sm" className="rounded-full" onClick={() => addQuestion()}>
          <Plus />
        </Button>
      </div>

      <div className="flex flex-1 flex-col gap-2 overflow-y-auto pr-1">
        <SortableList ids={questions.map((question) => question.id)} onDragEnd={handleDragEnd}>
          <div className="flex flex-col gap-2">
            {questions.map((question, index) => (
              <QuestionListItem
                key={question.id}
                question={question}
                index={index}
                selected={question.id === selectedQuestionId}
                onClick={() => selectQuestion(question.id)}
                onDelete={() => deleteQuestion(question.id)}
              />
            ))}
          </div>
        </SortableList>
      </div>

      <Card className="rounded-[24px] border border-slate-200 bg-slate-50 p-4 shadow-none">
        <div className="flex items-start gap-3">
          <div className="flex size-10 items-center justify-center rounded-2xl bg-white text-slate-500 shadow-sm">
            <LayoutPanelTop className="size-4" />
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-sm font-semibold text-slate-800">Result Screen</p>
            <p className="text-xs leading-5 text-slate-500">
              Configure the post-assessment summary and final learner message.
            </p>
          </div>
        </div>
      </Card>
    </aside>
  );
}
