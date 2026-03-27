"use client";

import { useMemo, useState } from "react";
import { Plus, Save, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { CreateQuestionBar } from "@/components/assessment-builder/create-question-bar";
import { QuestionEditor } from "@/components/assessment-builder/question-editor";
import { QuestionSidebar } from "@/components/assessment-builder/question-sidebar";
import type { AssessmentQuestion } from "@/components/assessment-builder/lib/types";
import { questionToPayload } from "@/components/assessment-builder/lib/utils";
import { useAssessmentBuilderStore } from "@/components/assessment-builder/lib/store";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useCreateBulkQuestions,
  useGetCoursesForFilter,
  useGetLevelsForFilter,
  useGetTopicsForFilter,
} from "@/services/question.service";

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof Error) {
    return error.message;
  }

  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data
      ?.message ?? fallback
  );
}

function stripHtmlContent(value: string) {
  return value
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function validateQuestion(question: AssessmentQuestion, index: number) {
  const label = `Question ${index + 1}`;

  if (!stripHtmlContent(question.questionText)) {
    return `${label}: question text is required.`;
  }

  if (!stripHtmlContent(question.explanation)) {
    return `${label}: explanation is required.`;
  }

  if (!question.difficulty) {
    return `${label}: difficulty is required.`;
  }

  if (!question.status) {
    return `${label}: status is required.`;
  }

  if (!question.marks || question.marks < 1) {
    return `${label}: marks must be at least 1.`;
  }

  switch (question.type) {
    case "MCQ_SINGLE": {
      const filledOptions = question.options.filter(
        (option) => option.text.trim() !== "",
      );
      if (filledOptions.length < 2) {
        return `${label}: single MCQ needs at least 2 options.`;
      }
      if (!question.correctAnswer) {
        return `${label}: single MCQ needs one correct option selected.`;
      }
      return null;
    }
    case "MCQ_MULTIPLE": {
      const filledOptions = question.options.filter(
        (option) => option.text.trim() !== "",
      );
      if (filledOptions.length < 2) {
        return `${label}: multiple MCQ needs at least 2 options.`;
      }
      if (question.correctAnswer.length < 2) {
        return `${label}: multiple MCQ needs at least 2 correct options selected.`;
      }
      return null;
    }
    case "TRUE_FALSE":
      if (!question.correctAnswer) {
        return `${label}: true/false needs a correct answer.`;
      }
      return null;
    case "FILL_BLANK":
      if (
        question.correctAnswer.filter((answer) => answer.trim() !== "")
          .length === 0
      ) {
        return `${label}: fill in the blank needs at least one correct answer.`;
      }
      return null;
    case "SHORT_ANSWER":
      if (!question.correctAnswer.trim()) {
        return `${label}: short answer needs an expected answer.`;
      }
      return null;
    case "INTEGER":
      if (!question.correctAnswer.trim()) {
        return `${label}: integer question needs a correct answer.`;
      }
      return null;
  }
}

export function AssessmentBuilder() {
  const questions = useAssessmentBuilderStore((state) => state.questions);
  const selectedQuestionId = useAssessmentBuilderStore(
    (state) => state.selectedQuestionId,
  );
  const addQuestion = useAssessmentBuilderStore((state) => state.addQuestion);
  const resetBuilder = useAssessmentBuilderStore((state) => state.resetBuilder);

  const [cId, setCId] = useState<number | null>(null);
  const [lId, setLId] = useState<number | null>(null);
  const [tId, setTId] = useState<number | null>(null);

  const selectedQuestion =
    questions.find((question) => question.id === selectedQuestionId) ??
    questions[0];

  const createBulkMutation = useCreateBulkQuestions();
  const coursesQuery = useGetCoursesForFilter();
  const levelsQuery = useGetLevelsForFilter(cId);
  const topicsQuery = useGetTopicsForFilter(lId);

  const payload = useMemo(
    () => ({
      questions: questions.map(questionToPayload),
      lId,
      tId,
    }),
    [questions, lId, tId],
  );

  const handleSubmit = async () => {
    for (const [index, question] of questions.entries()) {
      const error = validateQuestion(question, index);
      if (error) {
        toast.error(error);
        return;
      }
    }

    try {
      await createBulkMutation.mutateAsync(payload);
      toast.success(
        `${payload.questions.length} question(s) submitted successfully.`,
      );
      resetBuilder();
      setCId(null);
      setLId(null);
      setTId(null);
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to submit questions."));
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f6f8] px-5 py-6 md:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-[1440px] gap-6">
        <QuestionSidebar />
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <div className="flex flex-col gap-4 rounded-[28px] border border-white/70 bg-white/70 px-5 py-4 shadow-sm shadow-slate-200/40 backdrop-blur">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-col gap-1">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Assessment Builder
                </p>
                <h1 className="text-lg font-semibold text-slate-900">
                  Question Builder Workspace
                </h1>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full px-3"
                  onClick={() => addQuestion("MCQ_SINGLE")}
                >
                  <Plus data-icon="inline-start" />
                  Add Question
                </Button>
                <Button
                  size="sm"
                  className="rounded-full px-3"
                  onClick={handleSubmit}
                  disabled={
                    createBulkMutation.isPending || questions.length === 0
                  }
                >
                  <Save data-icon="inline-start" />
                  {createBulkMutation.isPending
                    ? "Submitting..."
                    : "Submit Questions"}
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-end gap-3 rounded-[22px] border border-slate-200/80 bg-slate-50 px-4 py-3">
              <div className="min-w-45 flex-1">
                <p className="mb-1 text-xs font-medium text-slate-600">
                  Course
                </p>
                <Select
                  value={cId?.toString() ?? "NONE"}
                  onValueChange={(value) => {
                    const nextCId = value === "NONE" ? null : Number(value);
                    setCId(nextCId);
                    setLId(null);
                    setTId(null);
                  }}
                >
                  <SelectTrigger className="h-10 border-none bg-white shadow-none">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="NONE">None</SelectItem>
                      {(coursesQuery.data ?? []).map((course) => (
                        <SelectItem
                          key={course.cId}
                          value={course.cId.toString()}
                        >
                          {course.courseDisplayName}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div className="min-w-45 flex-1">
                <p className="mb-1 text-xs font-medium text-slate-600">Level</p>
                <Select
                  value={lId?.toString() ?? "NONE"}
                  onValueChange={(value) => {
                    const nextLId = value === "NONE" ? null : Number(value);
                    setLId(nextLId);
                    setTId(null);
                  }}
                  disabled={!cId}
                >
                  <SelectTrigger className="h-10 border-none bg-white shadow-none">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="NONE">None</SelectItem>
                      {(levelsQuery.data ?? []).map((level) => (
                        <SelectItem
                          key={level.lId}
                          value={level.lId.toString()}
                        >
                          {level.levelDisplayName}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div className="min-w-45 flex-1">
                <p className="mb-1 text-xs font-medium text-slate-600">Topic</p>
                <Select
                  value={tId?.toString() ?? "NONE"}
                  onValueChange={(value) =>
                    setTId(value === "NONE" ? null : Number(value))
                  }
                  disabled={!lId}
                >
                  <SelectTrigger className="h-10 border-none bg-white shadow-none">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="NONE">None</SelectItem>
                      {(topicsQuery.data ?? []).map((topic) => (
                        <SelectItem
                          key={topic.tId}
                          value={topic.tId.toString()}
                        >
                          {topic.topicDisplayName}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>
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
                  <Button
                    variant="outline"
                    size="lg"
                    className="rounded-full px-6"
                    onClick={() => addQuestion("MCQ_SINGLE")}
                  >
                    <Plus data-icon="inline-start" />
                    Create from Scratch
                  </Button>
                  <Button size="lg" className="rounded-full px-6" disabled>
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
