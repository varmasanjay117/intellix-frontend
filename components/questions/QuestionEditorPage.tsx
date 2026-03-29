"use client";

import { startTransition, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import {
  QuestionBuilder,
  type QuestionBuilderMapping,
} from "@/components/question-builder/question-builder";
import { useQuestionBuilderStore } from "@/store/question-builder.store";
import {
  createQuestionByType,
  passageToPayload,
  questionToPayload,
} from "@/components/question-builder/lib/utils";
import {
  useGetCoursesForFilter,
  useGetLevelsForFilter,
  useGetPassageById,
  useGetQuestionById,
  useSaveAssessmentContent,
  useGetTopicsForFilter,
} from "@/services/question.service";
import type { AssessmentPassage, AssessmentQuestion } from "@/types/question-builder.types";
import type { Passage, Question } from "@/types/question.types";

// ─── API → builder model adapters ────────────────────────────────────────────

function questionFromApi(q: Question): AssessmentQuestion {
  const normalizedOptions = (q.options ?? []).map((o, index) => ({
    id: String(o.id ?? index + 1),
    text: o.text,
  }));

  const base = {
    id: `question-${q.qId}`,
    serverId: q.qId,
    questionText: q.questionText,
    explanation: q.explanation ?? "",
    hint: q.hint ?? "",
    type: q.type as AssessmentQuestion["type"],
    difficulty: q.difficulty,
    bloomsLevel: q.bloomsLevel ?? null,
    marks: q.marks,
    negativeMarks: q.negativeMarks,
    timeLimit: q.timeLimit ?? null,
    tags: q.tags ?? [],
    language: q.language ?? "en",
    source: q.source ?? "",
    status: q.status,
    isPremium: q.isPremium,
  } as const;

  switch (q.type) {
    case "MCQ_SINGLE":
      return {
        ...base,
        type: "MCQ_SINGLE",
        options: normalizedOptions,
        correctAnswer:
          q.correctAnswer !== null && q.correctAnswer !== undefined
            ? String(q.correctAnswer)
            : "",
      };
    case "MCQ_MULTIPLE":
      return {
        ...base,
        type: "MCQ_MULTIPLE",
        options: normalizedOptions,
        correctAnswer: Array.isArray(q.correctAnswer)
          ? q.correctAnswer.map((answer) => String(answer))
          : [],
      };
    case "TRUE_FALSE":
      return {
        ...base,
        type: "TRUE_FALSE",
        correctAnswer: q.correctAnswer === "false" ? "false" : "true",
      };
    case "FILL_BLANK":
      return {
        ...base,
        type: "FILL_BLANK",
        correctAnswer: Array.isArray(q.correctAnswer)
          ? q.correctAnswer.map((answer) => String(answer))
          : q.correctAnswer
            ? [String(q.correctAnswer)]
            : [],
        options: normalizedOptions,
      };
    case "SHORT_ANSWER":
      return {
        ...base,
        type: "SHORT_ANSWER",
        correctAnswer:
          q.correctAnswer !== null && q.correctAnswer !== undefined
            ? String(q.correctAnswer)
            : "",
      };
    case "INTEGER":
      return {
        ...base,
        type: "INTEGER",
        correctAnswer:
          q.correctAnswer !== null && q.correctAnswer !== undefined
            ? String(q.correctAnswer)
            : "",
      };
    default:
      return createQuestionByType("MCQ_SINGLE", 1);
  }
}

function passageFromApi(p: Passage): AssessmentPassage {
  return {
    id: `passage-${p.pId}`,
    serverId: p.pId,
    title: p.title ?? "",
    content: p.content,
    totalMarks: p.totalMarks ?? null,
    language: p.language,
    source: p.source ?? "",
    status: p.status,
    isPremium: p.isPremium,
    questions: (p.questions ?? []).map(questionFromApi),
  };
}

// ─── Validation ───────────────────────────────────────────────────────────────

function stripHtml(html: string) {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function validateQuestion(q: AssessmentQuestion, label: string): string | null {
  if (!stripHtml(q.questionText)) return `${label}: question text is required.`;
  if (!stripHtml(q.explanation)) return `${label}: explanation is required.`;
  if (!q.marks || q.marks < 1) return `${label}: marks must be at least 1.`;

  switch (q.type) {
    case "MCQ_SINGLE": {
      const filled = q.options.filter((o) => o.text.trim());
      if (filled.length < 2) return `${label}: needs at least 2 options.`;
      if (!q.correctAnswer) return `${label}: select a correct option.`;
      return null;
    }
    case "MCQ_MULTIPLE": {
      const filled = q.options.filter((o) => o.text.trim());
      if (filled.length < 2) return `${label}: needs at least 2 options.`;
      if (q.correctAnswer.length < 2) return `${label}: select at least 2 correct options.`;
      return null;
    }
    case "TRUE_FALSE":
      return q.correctAnswer ? null : `${label}: answer required.`;
    case "FILL_BLANK":
      return q.correctAnswer.some((a) => a.trim()) ? null : `${label}: at least one answer required.`;
    case "SHORT_ANSWER":
    case "INTEGER":
      return q.correctAnswer.trim() ? null : `${label}: answer required.`;
  }
}

function validatePassage(p: AssessmentPassage, index: number): string | null {
  if (!stripHtml(p.content)) return `Passage ${index + 1}: content is required.`;
  if (!p.questions.length) return `Passage ${index + 1}: add at least one question.`;
  for (const [qi, q] of p.questions.entries()) {
    const err = validateQuestion(q, `Passage ${index + 1} Q${qi + 1}`);
    if (err) return err;
  }
  return null;
}

// ─── Mapping resolver ─────────────────────────────────────────────────────────

function resolvePrimaryMapping(
  item?: { mappedTo?: Array<{ cId: number | null; lId: number | null; tId: number | null }> },
): QuestionBuilderMapping {
  const m = item?.mappedTo?.[0];
  return { cId: m?.cId ?? null, lId: m?.lId ?? null, tId: m?.tId ?? null };
}

// ─── Error helper ─────────────────────────────────────────────────────────────

function getErrorMessage(err: unknown, fallback: string) {
  return (
    (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
    (err instanceof Error ? err.message : fallback)
  );
}

// ─── Page component ───────────────────────────────────────────────────────────

export function QuestionEditorPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const qId = Number(searchParams.get("qId") ?? 0);
  const pId = Number(searchParams.get("pId") ?? 0);
  const mode = searchParams.get("mode") ?? "create";

  // Derived: if editing a passage-child question, we need to load the parent passage
  const questionQuery = useGetQuestionById(qId, !!qId);
  const derivedPId = pId || (questionQuery.data?.pId ? Number(questionQuery.data.pId) : 0);
  const passageQuery = useGetPassageById(derivedPId, !!derivedPId);

  // Taxonomy queries — driven by active mapping
  const [mapping, setMapping] = useState<QuestionBuilderMapping>({
    cId: null,
    lId: null,
    tId: null,
  });

  const coursesQuery = useGetCoursesForFilter();
  const levelsQuery = useGetLevelsForFilter(mapping.cId);
  const topicsQuery = useGetTopicsForFilter(mapping.lId);

  const saveMutation = useSaveAssessmentContent();

  // Builder store actions
  const replaceBuilderState = useQuestionBuilderStore((s) => s.replaceBuilderState);
  const resetBuilder = useQuestionBuilderStore((s) => s.resetBuilder);
  const items = useQuestionBuilderStore((s) => s.items);

  // ── One-time initialisation from API data ──────────────────────────────────
  // useRef prevents double-fire without adding qId/pId to deps (they don't change mid-session)
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;

    // Editing a standalone question or passage-child question
    if (qId && questionQuery.data) {
      if (questionQuery.data.pId && passageQuery.data) {
        const passage = passageFromApi(passageQuery.data);
        replaceBuilderState(
          [{ id: passage.id, kind: "PASSAGE", passage }],
          { kind: "PASSAGE_QUESTION", passageId: passage.id, questionId: `question-${qId}` },
        );
        startTransition(() => {
          setMapping(resolvePrimaryMapping(passageQuery.data));
        });
      } else if (!questionQuery.data.pId) {
        const question = questionFromApi(questionQuery.data);
        replaceBuilderState(
          [{ id: question.id, kind: "QUESTION", question }],
          { kind: "QUESTION", questionId: question.id },
        );
        startTransition(() => {
          setMapping(resolvePrimaryMapping(questionQuery.data));
        });
      }
      initializedRef.current = true;
      return;
    }

    // Editing a full passage (or adding a child to it)
    if (!qId && pId && passageQuery.data) {
      const passage = passageFromApi(passageQuery.data);

      if (mode === "add-child") {
        const newQ = createQuestionByType("MCQ_SINGLE", passage.questions.length + 1);
        passage.questions = [...passage.questions, newQ];
        replaceBuilderState(
          [{ id: passage.id, kind: "PASSAGE", passage }],
          { kind: "PASSAGE_QUESTION", passageId: passage.id, questionId: newQ.id },
        );
      } else {
        replaceBuilderState(
          [{ id: passage.id, kind: "PASSAGE", passage }],
          { kind: "PASSAGE", passageId: passage.id },
        );
      }

      startTransition(() => {
        setMapping(resolvePrimaryMapping(passageQuery.data));
      });
      initializedRef.current = true;
      return;
    }

    // Create mode — start fresh
    if (!qId && !pId) {
      resetBuilder();
      initializedRef.current = true;
    }
  }, [
    mode,
    pId,
    passageQuery.data,
    qId,
    questionQuery.data,
    replaceBuilderState,
    resetBuilder,
  ]);

  // ── Submit ─────────────────────────────────────────────────────────────────
  const standaloneQuestions = useMemo(
    () =>
      items
        .filter((i): i is Extract<(typeof items)[number], { kind: "QUESTION" }> => i.kind === "QUESTION")
        .map((i) => i.question),
    [items],
  );

  const passages = useMemo(
    () =>
      items
        .filter((i): i is Extract<(typeof items)[number], { kind: "PASSAGE" }> => i.kind === "PASSAGE")
        .map((i) => i.passage),
    [items],
  );

  const handleSubmit = async () => {
    // Validate all content before hitting the network
    for (const [i, q] of standaloneQuestions.entries()) {
      const err = validateQuestion(q, `Question ${i + 1}`);
      if (err) { toast.error(err); return; }
    }
    for (const [i, p] of passages.entries()) {
      const err = validatePassage(p, i);
      if (err) { toast.error(err); return; }
    }

    try {
      await saveMutation.mutateAsync({
        lId: mapping.lId,
        tId: mapping.tId,
        standaloneQuestions: standaloneQuestions.map((q) => ({
          qId: q.serverId ?? null,
          ...questionToPayload(q),
        })),
        passages: passages.map((p) => ({
          pId: p.serverId ?? null,
          ...passageToPayload(p),
          questions: p.questions.map((q) => ({
            qId: q.serverId ?? null,
            ...questionToPayload(q),
          })),
        })),
      });

      toast.success(isEditMode ? "Content updated." : "Content saved.");
      router.push("/questions");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to save content."));
    }
  };

  const isEditMode = !!(qId || pId);
  const isPending =
    saveMutation.isPending ||
    questionQuery.isLoading ||
    passageQuery.isLoading;

  return (
    <QuestionBuilder
      isEditMode={isEditMode}
      isPending={isPending}
      mapping={mapping}
      courses={coursesQuery.data ?? []}
      levels={levelsQuery.data ?? []}
      topics={topicsQuery.data ?? []}
      onMappingChange={setMapping}
      onSubmit={handleSubmit}
    />
  );
}
