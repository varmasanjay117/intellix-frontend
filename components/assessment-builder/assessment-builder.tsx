"use client";

import { Button } from "@/components/ui/button";
import { Plus, Sparkles } from "lucide-react";
import { CreateQuestionBar } from "@/components/assessment-builder/create-question-bar";
import { QuestionEditor } from "@/components/assessment-builder/question-editor";
import { QuestionSidebar } from "@/components/assessment-builder/question-sidebar";
import { useAssessmentBuilderStore } from "@/components/assessment-builder/lib/store";

export function AssessmentBuilder() {
  const questions = useAssessmentBuilderStore((state) => state.questions);
  const selectedQuestionId = useAssessmentBuilderStore((state) => state.selectedQuestionId);
  const addQuestion = useAssessmentBuilderStore((state) => state.addQuestion);

  const selectedQuestion = questions.find((question) => question.id === selectedQuestionId) ?? questions[0];

  return (
    <div className="min-h-screen bg-[#f5f6f8] px-5 py-6 md:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-[1440px] gap-6">
        <QuestionSidebar />
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <div className="flex items-center justify-between rounded-[28px] border border-white/70 bg-white/70 px-5 py-4 shadow-sm shadow-slate-200/40 backdrop-blur">
            <div className="flex flex-col gap-1">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                Assessment Builder
              </p>
              <h1 className="text-lg font-semibold text-slate-900">Question Builder Workspace</h1>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="rounded-full px-3"
              onClick={() => addQuestion("MCQ_SINGLE")}
            >
              <Plus data-icon="inline-start" />
              Add Question
            </Button>
          </div>

          <div className="flex flex-1 flex-col gap-6">
            {selectedQuestion ? (
              <QuestionEditor question={selectedQuestion} />
            ) : (
              <div className="flex min-h-[480px] items-center justify-center rounded-[28px] border border-dashed border-slate-200 bg-white text-sm text-slate-500">
                Start by adding your first question.
              </div>
            )}

            <CreateQuestionBar
              actions={
                <>
                  <Button variant="outline" size="lg" className="rounded-full px-6">
                    <Plus data-icon="inline-start" />
                    Create from Scratch
                  </Button>
                  <Button size="lg" className="rounded-full px-6">
                    <Sparkles data-icon="inline-start" />
                    Create with AI
                  </Button>
                </>
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}
