"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BookOpen, Plus, Save, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { CreateQuestionBar } from "@/components/assessment-builder/create-question-bar";
import { PassageEditor } from "@/components/assessment-builder/passage-editor";
import { QuestionEditor } from "@/components/assessment-builder/question-editor";
import { QuestionSidebar } from "@/components/assessment-builder/question-sidebar";
import type {
  AssessmentPassage,
  AssessmentQuestion,
} from "@/components/assessment-builder/lib/types";
import { createQuestionByType, passageToPayload, questionToPayload } from "@/components/assessment-builder/lib/utils";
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
  useGetCoursesForFilter,
  useGetLevelsForFilter,
  useGetPassageById,
  useGetQuestionById,
  useSaveAssessmentContent,
  useGetTopicsForFilter,
} from "@/services/question.service";
import type { Passage, Question } from "@/types/question.types";

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof Error) return error.message;
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data?.message ??
    fallback
  );
}

function stripHtmlContent(value: string) {
  return value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function getPrimaryMapping(item?: { mappedTo?: Array<{ cId: number | null; lId: number | null; tId: number | null }> }) {
  return item?.mappedTo?.[0] ?? null;
}

function questionFromApi(question: Question): AssessmentQuestion {
  const base = {
    id: `question-${question.qId}`,
    serverId: question.qId,
    questionText: question.questionText,
    explanation: question.explanation ?? "",
    hint: question.hint ?? "",
    type: question.type as AssessmentQuestion["type"],
    difficulty: question.difficulty,
    bloomsLevel: question.bloomsLevel ?? null,
    marks: question.marks,
    negativeMarks: question.negativeMarks,
    timeLimit: question.timeLimit ?? null,
    tags: question.tags ?? [],
    language: question.language ?? "en",
    source: question.source ?? "",
    status: question.status,
    isPremium: question.isPremium,
  } as const;

  switch (question.type) {
    case "MCQ_SINGLE":
      return {
        ...base,
        type: "MCQ_SINGLE",
        options: (question.options ?? []).map((option) => ({ id: option.id, text: option.text })),
        correctAnswer:
          typeof question.correctAnswer === "string" ? question.correctAnswer : "",
      };
    case "MCQ_MULTIPLE":
      return {
        ...base,
        type: "MCQ_MULTIPLE",
        options: (question.options ?? []).map((option) => ({ id: option.id, text: option.text })),
        correctAnswer:
          Array.isArray(question.correctAnswer) ? question.correctAnswer : [],
      };
    case "TRUE_FALSE":
      return {
        ...base,
        type: "TRUE_FALSE",
        correctAnswer:
          question.correctAnswer === "false" ? "false" : "true",
      };
    case "FILL_BLANK":
      return {
        ...base,
        type: "FILL_BLANK",
        correctAnswer:
          Array.isArray(question.correctAnswer)
            ? question.correctAnswer
            : question.correctAnswer
              ? [question.correctAnswer]
              : [],
        options: (question.options ?? []).map((option) => ({ id: option.id, text: option.text })),
      };
    case "SHORT_ANSWER":
      return {
        ...base,
        type: "SHORT_ANSWER",
        correctAnswer:
          typeof question.correctAnswer === "string" ? question.correctAnswer : "",
      };
    case "INTEGER":
      return {
        ...base,
        type: "INTEGER",
        correctAnswer:
          typeof question.correctAnswer === "string" ? question.correctAnswer : "",
      };
    default:
      return createQuestionByType("MCQ_SINGLE", 1);
  }
}

function passageFromApi(passage: Passage): AssessmentPassage {
  return {
    id: `passage-${passage.pId}`,
    serverId: passage.pId,
    title: passage.title ?? "",
    content: passage.content,
    totalMarks: passage.totalMarks ?? null,
    language: passage.language,
    source: passage.source ?? "",
    status: passage.status,
    isPremium: passage.isPremium,
    questions: (passage.questions ?? []).map(questionFromApi),
  };
}

function validateQuestion(question: AssessmentQuestion, indexLabel: string) {
  if (!stripHtmlContent(question.questionText)) return `${indexLabel}: question text is required.`;
  if (!stripHtmlContent(question.explanation)) return `${indexLabel}: explanation is required.`;
  if (!question.marks || question.marks < 1) return `${indexLabel}: marks must be at least 1.`;

  switch (question.type) {
    case "MCQ_SINGLE": {
      const filledOptions = question.options.filter((option) => option.text.trim() !== "");
      if (filledOptions.length < 2) return `${indexLabel}: single MCQ needs at least 2 options.`;
      if (!question.correctAnswer) return `${indexLabel}: select one correct option.`;
      return null;
    }
    case "MCQ_MULTIPLE": {
      const filledOptions = question.options.filter((option) => option.text.trim() !== "");
      if (filledOptions.length < 2) return `${indexLabel}: multiple MCQ needs at least 2 options.`;
      if (question.correctAnswer.length < 2) return `${indexLabel}: select at least 2 correct options.`;
      return null;
    }
    case "TRUE_FALSE":
      return question.correctAnswer ? null : `${indexLabel}: true/false needs a correct answer.`;
    case "FILL_BLANK":
      return question.correctAnswer.some((answer) => answer.trim() !== "")
        ? null
        : `${indexLabel}: fill blank needs at least one answer.`;
    case "SHORT_ANSWER":
    case "INTEGER":
      return question.correctAnswer.trim() ? null : `${indexLabel}: answer is required.`;
  }
}

function validatePassage(passage: AssessmentPassage, index: number) {
  if (!stripHtmlContent(passage.content)) {
    return `Passage ${index + 1}: passage content is required.`;
  }
  if (passage.questions.length === 0) {
    return `Passage ${index + 1}: add at least one child question.`;
  }
  for (const [questionIndex, question] of passage.questions.entries()) {
    const error = validateQuestion(question, `Passage ${index + 1} Question ${questionIndex + 1}`);
    if (error) return error;
  }
  return null;
}

export function AssessmentBuilder() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const qId = Number(searchParams.get("qId") ?? 0);
  const explicitPassageId = Number(searchParams.get("pId") ?? 0);
  const mode = searchParams.get("mode") ?? "create";

  const items = useAssessmentBuilderStore((state) => state.items);
  const selected = useAssessmentBuilderStore((state) => state.selected);
  const addQuestion = useAssessmentBuilderStore((state) => state.addQuestion);
  const addPassage = useAssessmentBuilderStore((state) => state.addPassage);
  const addQuestionToPassage = useAssessmentBuilderStore((state) => state.addQuestionToPassage);
  const updatePassage = useAssessmentBuilderStore((state) => state.updatePassage);
  const replaceBuilderState = useAssessmentBuilderStore((state) => state.replaceBuilderState);
  const resetBuilder = useAssessmentBuilderStore((state) => state.resetBuilder);

  const [mappingDraft, setMappingDraft] = useState<{
    routeKey: string;
    cId: number | null;
    lId: number | null;
    tId: number | null;
  } | null>(null);

  const questionQuery = useGetQuestionById(qId, !!qId);
  const derivedPassageId =
    explicitPassageId || (questionQuery.data?.pId ? Number(questionQuery.data.pId) : 0);
  const passageQuery = useGetPassageById(derivedPassageId, !!derivedPassageId);
  const initializedRef = useRef(false);
  const routeKey = `${qId}-${explicitPassageId}-${mode}`;

  const saveAssessmentContentMutation = useSaveAssessmentContent();
  const derivedMapping = useMemo(() => {
    if (qId && questionQuery.data) {
      if (questionQuery.data.pId && passageQuery.data) {
        const mapping = getPrimaryMapping(passageQuery.data);
        return {
          cId: mapping?.cId ?? null,
          lId: mapping?.lId ?? null,
          tId: mapping?.tId ?? null,
        };
      }

      const mapping = getPrimaryMapping(questionQuery.data);
      return {
        cId: mapping?.cId ?? null,
        lId: mapping?.lId ?? null,
        tId: mapping?.tId ?? null,
      };
    }

    if (!qId && explicitPassageId && passageQuery.data) {
      const mapping = getPrimaryMapping(passageQuery.data);
      return {
        cId: mapping?.cId ?? null,
        lId: mapping?.lId ?? null,
        tId: mapping?.tId ?? null,
      };
    }

    return { cId: null, lId: null, tId: null };
  }, [explicitPassageId, passageQuery.data, qId, questionQuery.data]);
  const activeMapping =
    mappingDraft?.routeKey === routeKey
      ? mappingDraft
      : { routeKey, ...derivedMapping };
  const cId = activeMapping.cId;
  const lId = activeMapping.lId;
  const tId = activeMapping.tId;
  const coursesQuery = useGetCoursesForFilter();
  const levelsQuery = useGetLevelsForFilter(cId);
  const topicsQuery = useGetTopicsForFilter(lId);

  useEffect(() => {
    if (initializedRef.current) return;

    if (qId && questionQuery.data) {
      if (questionQuery.data.pId && passageQuery.data) {
        const passage = passageFromApi(passageQuery.data);
        replaceBuilderState(
          [{ id: passage.id, kind: "PASSAGE", passage }],
          {
            kind: "PASSAGE_QUESTION",
            passageId: passage.id,
            questionId: `question-${qId}`,
          },
        );
      } else if (!questionQuery.data.pId) {
        const question = questionFromApi(questionQuery.data);
        replaceBuilderState(
          [{ id: question.id, kind: "QUESTION", question }],
          { kind: "QUESTION", questionId: question.id },
        );
      }
      initializedRef.current = true;
      return;
    }

    if (!qId && explicitPassageId && passageQuery.data) {
      const passage = passageFromApi(passageQuery.data);
      if (mode === "add-child") {
        const nextQuestion = createQuestionByType("MCQ_SINGLE", passage.questions.length + 1);
        passage.questions = [...passage.questions, nextQuestion];
        replaceBuilderState(
          [{ id: passage.id, kind: "PASSAGE", passage }],
          {
            kind: "PASSAGE_QUESTION",
            passageId: passage.id,
            questionId: nextQuestion.id,
          },
        );
      } else {
        replaceBuilderState(
          [{ id: passage.id, kind: "PASSAGE", passage }],
          { kind: "PASSAGE", passageId: passage.id },
        );
      }
      initializedRef.current = true;
      return;
    }

    if (!qId && !explicitPassageId) {
      resetBuilder();
      initializedRef.current = true;
    }
  }, [
    explicitPassageId,
    mode,
    passageQuery.data,
    qId,
    questionQuery.data,
    replaceBuilderState,
    resetBuilder,
  ]);

  const standaloneQuestions = items
    .filter((item): item is Extract<(typeof items)[number], { kind: "QUESTION" }> => item.kind === "QUESTION")
    .map((item) => item.question);
  const passages = items
    .filter((item): item is Extract<(typeof items)[number], { kind: "PASSAGE" }> => item.kind === "PASSAGE")
    .map((item) => item.passage);

  const selectedContent = useMemo(() => {
    if (!selected) return null;
    if (selected.kind === "QUESTION") {
      const question = standaloneQuestions.find((item) => item.id === selected.questionId);
      return question ? <QuestionEditor question={question} /> : null;
    }
    if (selected.kind === "PASSAGE") {
      const passage = passages.find((item) => item.id === selected.passageId);
      return passage ? (
        <PassageEditor
          passage={passage}
          onChange={(next) => updatePassage(passage.id, () => next)}
          onAddQuestion={() => addQuestionToPassage(passage.id)}
        />
      ) : null;
    }
    const passage = passages.find((item) => item.id === selected.passageId);
    const questionIndex = passage?.questions.findIndex((item) => item.id === selected.questionId) ?? -1;
    const question = passage?.questions[questionIndex];
    return passage && question ? (
      <QuestionEditor question={question} passageId={passage.id} index={questionIndex} />
    ) : null;
  }, [addQuestionToPassage, passages, selected, standaloneQuestions, updatePassage]);

  const handleSubmit = async () => {
    for (const [index, question] of standaloneQuestions.entries()) {
      const error = validateQuestion(question, `Question ${index + 1}`);
      if (error) {
        toast.error(error);
        return;
      }
    }

    for (const [index, passage] of passages.entries()) {
      const error = validatePassage(passage, index);
      if (error) {
        toast.error(error);
        return;
      }
    }

    try {
      await saveAssessmentContentMutation.mutateAsync({
        lId,
        tId,
        standaloneQuestions: standaloneQuestions.map((question) => ({
          qId: question.serverId ?? null,
          ...questionToPayload(question),
        })),
        passages: passages.map((passage) => ({
          pId: passage.serverId ?? null,
          ...passageToPayload(passage),
          questions: passage.questions.map((question) => ({
            qId: question.serverId ?? null,
            ...questionToPayload(question),
          })),
        })),
      });

      toast.success(qId || explicitPassageId ? "Content updated successfully." : "Content created successfully.");
      router.push("/questions");
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to save content."));
    }
  };

  const isPending =
    saveAssessmentContentMutation.isPending ||
    questionQuery.isLoading ||
    passageQuery.isLoading;

  return (
    <div className="min-h-screen bg-[#f5f6f8] px-5 py-6 md:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-[1600px] gap-6">
        <QuestionSidebar />
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <div className="flex flex-col gap-4 rounded-[28px] border border-white/70 bg-white/70 px-5 py-4 shadow-sm shadow-slate-200/40 backdrop-blur">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-col gap-1">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Add / Update Question
                </p>
                <h1 className="text-lg font-semibold text-slate-900">
                  {qId || explicitPassageId ? "Update Content Workspace" : "Create Content Workspace"}
                </h1>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full px-3"
                  onClick={() => addPassage()}
                >
                  <BookOpen data-icon="inline-start" />
                  Add Passage
                </Button>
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
                  disabled={isPending || items.length === 0}
                >
                  <Save data-icon="inline-start" />
                  {isPending ? "Saving..." : qId || explicitPassageId ? "Update" : "Submit"}
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-end gap-3 rounded-[22px] border border-slate-200/80 bg-slate-50 px-4 py-3">
              <div className="min-w-[120px]">
                <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                  Mapping
                </p>
                <p className="text-xs text-slate-400">Course / level / topic</p>
              </div>
              <div className="min-w-[180px] flex-1">
                <p className="mb-1 text-xs font-medium text-slate-600">Course</p>
                <Select
                  value={cId?.toString() ?? "NONE"}
                  onValueChange={(value) => {
                    const nextCId = value === "NONE" ? null : Number(value);
                    setMappingDraft({
                      routeKey,
                      cId: nextCId,
                      lId: null,
                      tId: null,
                    });
                  }}
                >
                  <SelectTrigger className="h-10 border-none bg-white shadow-none">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="NONE">None</SelectItem>
                      {(coursesQuery.data ?? []).map((course) => (
                        <SelectItem key={course.cId} value={course.cId.toString()}>
                          {course.courseDisplayName}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div className="min-w-[180px] flex-1">
                <p className="mb-1 text-xs font-medium text-slate-600">Level</p>
                <Select
                  value={lId?.toString() ?? "NONE"}
                  onValueChange={(value) => {
                    const nextLId = value === "NONE" ? null : Number(value);
                    setMappingDraft({
                      routeKey,
                      cId,
                      lId: nextLId,
                      tId: null,
                    });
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
                        <SelectItem key={level.lId} value={level.lId.toString()}>
                          {level.levelDisplayName}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div className="min-w-[180px] flex-1">
                <p className="mb-1 text-xs font-medium text-slate-600">Topic</p>
                <Select
                  value={tId?.toString() ?? "NONE"}
                  onValueChange={(value) =>
                    setMappingDraft({
                      routeKey,
                      cId,
                      lId,
                      tId: value === "NONE" ? null : Number(value),
                    })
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
                        <SelectItem key={topic.tId} value={topic.tId.toString()}>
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
            {selectedContent ? (
              selectedContent
            ) : (
              <div className="flex min-h-[480px] items-center justify-center rounded-[28px] border border-dashed border-slate-200 bg-white text-sm text-slate-500">
                {isPending ? "Loading content..." : "Start by adding a question or a passage."}
              </div>
            )}

            <CreateQuestionBar
              actions={
                <>
                  <Button
                    variant="outline"
                    size="lg"
                    className="rounded-full px-6"
                    onClick={() => addPassage()}
                  >
                    <BookOpen data-icon="inline-start" />
                    Add Passage
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    className="rounded-full px-6"
                    onClick={() => addQuestion("MCQ_SINGLE")}
                  >
                    <Plus data-icon="inline-start" />
                    Add Question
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
