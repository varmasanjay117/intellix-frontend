"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { toast } from "sonner";

import { questionApi } from "@/api/question.api";
import { AssessmentPassageEditor } from "@/components/assessments/AssessmentPassageEditor";
import { AssessmentQuestionEditor } from "@/components/assessments/AssessmentQuestionEditor";
import { useAssessmentEditorStore } from "@/components/assessments/builder/store";
import type {
  AssessmentBuilderItem,
  AssessmentBuilderPassage,
  AssessmentBuilderQuestion,
} from "@/components/assessments/builder/types";
import {
  createAssessmentQuestion,
  getAssessmentQuestionCount,
  getAssessmentTotalMarks,
} from "@/components/assessments/builder/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useGetAllPassages,
  useGetAllQuestions,
  useGetCoursesForFilter,
  useGetLevelsForFilter,
  useGetTopicsForFilter,
  useSaveAssessmentContent,
} from "@/services/question.service";
import {
  useCreateFullTest,
  useGetFullTest,
  useUpdateFullTest,
} from "@/services/test.service";
import type {
  Passage,
  Question,
  QuestionBankFilters,
} from "@/types/question.types";
import type { SaveFullTestInput, TestStatus } from "@/types/test.types";

import { BuilderStep } from "./BuilderStep";
import { PublishStep } from "./PublishStep";
import type { SectionForm, SetupForm } from "./types";
import { defaultSection, defaultSetup } from "./types";

// ─── constants ────────────────────────────────────────────────────────────────

const defaultFilters: QuestionBankFilters = {
  mode: "QUESTIONS",
  search: "",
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
  page: 1,
  limit: 8,
};

// ─── helpers ──────────────────────────────────────────────────────────────────

function stripHtmlContent(value: string) {
  return value
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeRichText(value?: string | null, fallback = "") {
  if (!value) return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return /<[^>]+>/.test(trimmed) ? trimmed : `<p>${trimmed}</p>`;
}

function questionFromApi(question: Question): AssessmentBuilderQuestion {
  const base = {
    id: `question-${question.qId}`,
    serverId: question.qId,
    addedFrom: question.addedFrom ?? 1,
    questionText: normalizeRichText(question.questionText, ""),
    explanation: normalizeRichText(question.explanation, ""),
    type: question.type as AssessmentBuilderQuestion["type"],
    difficulty: question.difficulty,
    marks: question.marks,
    options: question.options?.map((o) => ({
      id: String(o.id),
      text: normalizeRichText(o.text, ""),
    })),
    correctAnswer:
      question.correctAnswer != null ? String(question.correctAnswer) : "",
    hint: normalizeRichText(question.hint, ""),
  } as const;

  switch (question.type) {
    case "MCQ_SINGLE":
      return {
        ...base,
        type: "MCQ_SINGLE",
        options: (question.options ?? []).map((o) => ({
          id: String(o.id),
          text: normalizeRichText(o.text, ""),
        })),
        correctAnswer:
          question.correctAnswer != null ? String(question.correctAnswer) : "",
      };
    case "MCQ_MULTIPLE":
      return {
        ...base,
        type: "MCQ_MULTIPLE",
        options: (question.options ?? []).map((o) => ({
          id: String(o.id),
          text: normalizeRichText(o.text, ""),
        })),
        correctAnswer: Array.isArray(question.correctAnswer)
          ? question.correctAnswer.map(String)
          : question.correctAnswer != null
            ? [String(question.correctAnswer)]
            : [],
      };
    case "TRUE_FALSE":
      return {
        ...base,
        type: "TRUE_FALSE",
        correctAnswer: question.correctAnswer === "false" ? "false" : "true",
      };
    case "FILL_BLANK":
      return {
        ...base,
        type: "FILL_BLANK",
        correctAnswer: Array.isArray(question.correctAnswer)
          ? question.correctAnswer
          : question.correctAnswer
            ? [question.correctAnswer]
            : [],
      };
    case "SHORT_ANSWER":
      return {
        ...base,
        type: "SHORT_ANSWER",
        correctAnswer:
          typeof question.correctAnswer === "string"
            ? question.correctAnswer
            : "",
      };
    case "INTEGER":
      return {
        ...base,
        type: "INTEGER",
        correctAnswer:
          typeof question.correctAnswer === "string"
            ? question.correctAnswer
            : "",
      };
    default:
      return createAssessmentQuestion("MCQ_SINGLE", 1);
  }
}

function passageFromApi(passage: Passage): AssessmentBuilderPassage {
  return {
    id: `passage-${passage.pId}`,
    serverId: passage.pId,
    title: passage.title ?? "",
    content: normalizeRichText(passage.content, ""),
    questions: (passage.questions ?? []).map(questionFromApi),
  };
}

function validateQuestion(
  question: AssessmentBuilderQuestion,
  indexLabel: string,
) {
  if (!stripHtmlContent(question.questionText))
    return `${indexLabel}: question text is required.`;
  if (!stripHtmlContent(question.explanation))
    return `${indexLabel}: explanation is required.`;

  switch (question.type) {
    case "MCQ_SINGLE": {
      const filled = question.options.filter((o) => stripHtmlContent(o.text));
      if (filled.length < 2)
        return `${indexLabel}: single MCQ needs at least 2 options.`;
      if (!question.correctAnswer)
        return `${indexLabel}: select one correct option.`;
      return null;
    }
    case "MCQ_MULTIPLE": {
      const filled = question.options.filter((o) => stripHtmlContent(o.text));
      if (filled.length < 2)
        return `${indexLabel}: multiple MCQ needs at least 2 options.`;
      if (question.correctAnswer.length < 2)
        return `${indexLabel}: select at least 2 correct options.`;
      return null;
    }
    case "TRUE_FALSE":
      return question.correctAnswer
        ? null
        : `${indexLabel}: true/false needs a correct answer.`;
    case "FILL_BLANK":
      return question.correctAnswer.some((a) => a.trim())
        ? null
        : `${indexLabel}: fill blank needs at least one answer.`;
    case "SHORT_ANSWER":
    case "INTEGER":
      return question.correctAnswer.trim()
        ? null
        : `${indexLabel}: answer is required.`;
  }
}

function validatePassage(passage: AssessmentBuilderPassage, index: number) {
  if (!stripHtmlContent(passage.content))
    return `Passage ${index + 1}: content is required.`;
  if (!passage.questions.length)
    return `Passage ${index + 1}: add at least one child question.`;
  for (const [qi, question] of passage.questions.entries()) {
    const error = validateQuestion(
      question,
      `Passage ${index + 1} Question ${qi + 1}`,
    );
    if (error) return error;
  }
  return null;
}

function getErrorMessage(error: unknown, fallback: string) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data
      ?.message ?? (error instanceof Error ? error.message : fallback)
  );
}

function buildMaps(cId: number | null, lId: number | null, tId: number | null) {
  const maps: SaveFullTestInput["maps"] = [];
  if (cId) maps.push({ targetType: "COURSE", cId });
  if (lId) maps.push({ targetType: "LEVEL", lId });
  if (tId) maps.push({ targetType: "TOPIC", tId });
  return maps;
}

function toQuestionPayload(question: AssessmentBuilderQuestion) {
  return {
    qId: question.addedFrom === 1 ? (question.serverId ?? null) : question.serverId ?? null,
    addedFrom: question.addedFrom,
    questionText: question.questionText,
    explanation: question.explanation || null,
    hint: null,
    type: question.type,
    difficulty: question.difficulty,
    bloomsLevel: null,
    marks: question.marks,
    negativeMarks: 0,
    timeLimit: null,
    options:
      "options" in question
        ? question.options.filter((option) => stripHtmlContent(option.text))
        : null,
    correctAnswer: question.correctAnswer,
    language: "en",
    source: null,
    status: "PUBLISHED" as const,
    isPremium: false,
    tags: null,
  };
}

function toPassagePayload(passage: AssessmentBuilderPassage) {
  return {
    title: passage.title || undefined,
    content: passage.content,
    totalMarks:
      passage.questions.reduce((sum, question) => sum + question.marks, 0) ||
      undefined,
    language: "en",
    source: undefined,
    status: "PUBLISHED" as const,
    isPremium: false,
  };
}

function toInputDateTime(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

function toIsoDateTime(value: string) {
  if (!value) return null;
  return new Date(value).toISOString();
}

// ─── QuestionBankDialog ───────────────────────────────────────────────────────

function QuestionBankDialog({
  open,
  onOpenChange,
  onAddQuestion,
  onAddPassage,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddQuestion: (question: AssessmentBuilderQuestion) => void;
  onAddPassage: (passage: AssessmentBuilderPassage) => void;
}) {
  const [tab, setTab] = useState<"QUESTIONS" | "PASSAGES">("QUESTIONS");
  const [search, setSearch] = useState("");
  const filters = useMemo<QuestionBankFilters>(
    () => ({ ...defaultFilters, mode: tab, search }),
    [search, tab],
  );

  const questionsQuery = useGetAllQuestions(filters);
  const passagesQuery = useGetAllPassages(filters);
  console.log("questionsQuery", questionsQuery.data?.data);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Add from question bank</DialogTitle>
          <DialogDescription>
            Pick standalone questions or full passages and add them into this
            assessment.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <Tabs
            value={tab}
            onValueChange={(v) => setTab(v as "QUESTIONS" | "PASSAGES")}
          >
            <TabsList>
              <TabsTrigger value="QUESTIONS">Questions</TabsTrigger>
              <TabsTrigger value="PASSAGES">Passages</TabsTrigger>
            </TabsList>
          </Tabs>
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${tab === "QUESTIONS" ? "questions" : "passages"}`}
          />
          <div className="grid max-h-105 gap-3 overflow-y-auto pr-1 md:grid-cols-2">
            {tab === "QUESTIONS"
              ? (questionsQuery.data?.data ?? []).map((question) => (
                  <Card key={question.qId}>
                    <CardHeader>
                      <Badge variant="secondary" className="w-fit">
                        {question.type}
                      </Badge>
                      <CardTitle className="text-base">
                        {stripHtmlContent(question.questionText) ||
                          "Untitled question"}
                      </CardTitle>
                      <CardDescription>
                        {question.difficulty} • {question.marks} mark
                        {question.marks !== 1 ? "s" : ""}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex justify-end">
                      <Button
                        size="sm"
                        onClick={() => {
                          onAddQuestion(questionFromApi(question));
                          onOpenChange(false);
                        }}
                      >
                        Add
                      </Button>
                    </CardContent>
                  </Card>
                ))
              : (passagesQuery.data?.data ?? []).map((passage) => (
                  <Card key={passage.pId}>
                    <CardHeader>
                      <Badge variant="secondary" className="w-fit">
                        Passage
                      </Badge>
                      <CardTitle className="text-base">
                        {passage.title ||
                          stripHtmlContent(passage.content) ||
                          "Untitled passage"}
                      </CardTitle>
                      <CardDescription>
                        {passage.childCount ?? 0} question
                        {(passage.childCount ?? 0) !== 1 ? "s" : ""}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex justify-end">
                      <Button
                        size="sm"
                        onClick={async () => {
                          const res = await questionApi.getPassageById(
                            passage.pId,
                          );
                          onAddPassage(passageFromApi(res.data.data));
                          onOpenChange(false);
                        }}
                      >
                        Add
                      </Button>
                    </CardContent>
                  </Card>
                ))}
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function AssessmentEditorPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode") ?? "create";
  const testId = Number(searchParams.get("testId") ?? 0);

  const [view, setView] = useState<"builder" | "publish">("builder");
  const [setup, setSetup] = useState<SetupForm>(defaultSetup);
  const [section, setSection] = useState<SectionForm>(defaultSection);
  const [cId, setCId] = useState<number | null>(null);
  const [lId, setLId] = useState<number | null>(null);
  const [tId, setTId] = useState<number | null>(null);
  const [questionBankOpen, setQuestionBankOpen] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const items = useAssessmentEditorStore((s) => s.items);
  const selected = useAssessmentEditorStore((s) => s.selected);
  const updatePassage = useAssessmentEditorStore((s) => s.updatePassage);
  const selectNode = useAssessmentEditorStore((s) => s.selectNode);
  const replaceBuilderState = useAssessmentEditorStore((s) => s.replaceState);

  const fullTestQuery = useGetFullTest(testId, mode === "update" && !!testId);
  const saveContentMutation = useSaveAssessmentContent();
  const createTestMutation = useCreateFullTest();
  const updateTestMutation = useUpdateFullTest();

  const coursesQuery = useGetCoursesForFilter();
  const levelsQuery = useGetLevelsForFilter(cId);
  const topicsQuery = useGetTopicsForFilter(lId);

  useEffect(() => {
    if (initialized) return;

    if (mode === "update" && fullTestQuery.data) {
      const ft = fullTestQuery.data;
      setSetup({
        title: ft.title,
        duration: ft.duration,
        totalMarks: ft.totalMarks,
        totalQuestions: ft.totalQuestions,
        type: ft.type,
        instructions: ft.instructions ?? "",
        videoUrl: ft.videoUrl ?? "",
        visibility: ft.visibility,
        status: ft.status,
        passingMarks: ft.passingMarks ?? null,
        maxAttempts: ft.maxAttempts,
        language: ft.language,
        tags: (ft.tags ?? []).join(", "),
        thumbnailUrl: ft.thumbnailUrl ?? "",
        shuffleQuestions: ft.shuffleQuestions,
        shuffleOptions: ft.shuffleOptions,
        showResult: ft.showResult,
        showSolution: ft.showSolution,
        allowReview: ft.allowReview,
        negativeMarking: ft.negativeMarking,
        startTime: toInputDateTime(ft.startTime),
        endTime: toInputDateTime(ft.endTime),
      });
      setCId(ft.maps.find((m) => m.targetType === "COURSE")?.cId ?? null);
      setLId(ft.maps.find((m) => m.targetType === "LEVEL")?.lId ?? null);
      setTId(ft.maps.find((m) => m.targetType === "TOPIC")?.tId ?? null);

      const firstSection = ft.sections[0];
      if (firstSection) {
        setSection({
          name: firstSection.name,
          description: firstSection.description ?? "",
          type: firstSection.type,
          questionsToAttempt: firstSection.questionsToAttempt ?? null,
          duration: firstSection.duration ?? null,
        });
        const nextItems: AssessmentBuilderItem[] = firstSection.questions
          .filter(Boolean)
          .map((item) => {
            if (item?.type === "QUESTION" && item.question) {
              const q = questionFromApi(item.question);
              return { id: q.id, kind: "QUESTION" as const, question: q };
            }
            if (item?.type === "PASSAGE" && item.passage) {
              const p = passageFromApi(item.passage);
              return { id: p.id, kind: "PASSAGE" as const, passage: p };
            }
            return null;
          })
          .filter(Boolean) as AssessmentBuilderItem[];

        replaceBuilderState(
          nextItems,
          nextItems[0]?.kind === "QUESTION"
            ? { kind: "QUESTION", questionId: nextItems[0].question.id }
            : nextItems[0]?.kind === "PASSAGE"
              ? { kind: "PASSAGE", passageId: nextItems[0].passage.id }
              : null,
        );
      } else {
        replaceBuilderState([], null);
      }
      setInitialized(true);
      return;
    }

    if (mode !== "update") {
      replaceBuilderState([], null);
      setInitialized(true);
    }
  }, [fullTestQuery.data, initialized, mode, replaceBuilderState]);

  const standaloneQuestions = items
    .filter(
      (i): i is Extract<AssessmentBuilderItem, { kind: "QUESTION" }> =>
        i.kind === "QUESTION",
    )
    .map((i) => i.question);
  const passages = items
    .filter(
      (i): i is Extract<AssessmentBuilderItem, { kind: "PASSAGE" }> =>
        i.kind === "PASSAGE",
    )
    .map((i) => i.passage);

  const totalQuestions = getAssessmentQuestionCount(items);
  const totalMarks = getAssessmentTotalMarks(items);

  const selectedContent = useMemo(() => {
    if (!selected) return null;
    if (selected.kind === "QUESTION") {
      const q = standaloneQuestions.find((i) => i.id === selected.questionId);
      return q ? <AssessmentQuestionEditor question={q} /> : null;
    }
    if (selected.kind === "PASSAGE") {
      const p = passages.find((i) => i.id === selected.passageId);
      return p ? <AssessmentPassageEditor passage={p} /> : null;
    }
    const p = passages.find((i) => i.id === selected.passageId);
    const qi =
      p?.questions.findIndex((i) => i.id === selected.questionId) ?? -1;
    const q = p?.questions[qi];
    return p && q ? (
      <AssessmentQuestionEditor question={q} passageId={p.id} />
    ) : null;
  }, [passages, selected, standaloneQuestions]);

  const addBankQuestion = (question: AssessmentBuilderQuestion) => {
    if (selected?.kind === "PASSAGE" || selected?.kind === "PASSAGE_QUESTION") {
      const passageId = selected.passageId;
      updatePassage(passageId, (p) => ({
        ...p,
        questions: [...p.questions, question],
      }));
      selectNode({
        kind: "PASSAGE_QUESTION",
        passageId,
        questionId: question.id,
      });
      return;
    }
    console.log("question", question);
    replaceBuilderState(
      [...items, { id: question.id, kind: "QUESTION", question }],
      { kind: "QUESTION", questionId: question.id },
    );
  };

  const addBankPassage = (passage: AssessmentBuilderPassage) => {
    replaceBuilderState(
      [...items, { id: passage.id, kind: "PASSAGE", passage }],
      { kind: "PASSAGE", passageId: passage.id },
    );
  };

  const validateFull = () => {
    if (!setup.title.trim()) return "Assessment title is required.";
    if (!setup.duration || setup.duration < 1)
      return "Duration must be at least 1 minute.";
    if (!setup.maxAttempts || setup.maxAttempts < 1)
      return "Max attempts must be at least 1.";
    if (setup.type === "LIVE" && (!setup.startTime || !setup.endTime)) {
      return "LIVE assessments require both start and end time.";
    }
    if (!items.length) return "Add at least one question or passage.";
    for (const [i, q] of standaloneQuestions.entries()) {
      const err = validateQuestion(q, `Question ${i + 1}`);
      if (err) return err;
    }
    for (const [i, p] of passages.entries()) {
      const err = validatePassage(p, i);
      if (err) return err;
    }
    if (section.type === "OPTIONAL") {
      if (
        !section.questionsToAttempt ||
        section.questionsToAttempt >= totalQuestions
      ) {
        return "Optional section requires questions to attempt less than total questions.";
      }
    }
    return null;
  };

  const handleSubmit = async (nextStatus: TestStatus) => {
    const err = validateFull();
    if (err) {
      toast.error(err);
      return;
    }

    try {
      const savedContent = await saveContentMutation.mutateAsync({
        lId,
        tId,
        standaloneQuestions: standaloneQuestions.map((q) => toQuestionPayload(q)),
        passages: passages.map((p) => ({
          pId: p.serverId ?? null,
          ...toPassagePayload(p),
          questions: p.questions.map((q) => toQuestionPayload(q)),
        })),
      });

      const savedQuestions = savedContent.data.data.standaloneQuestions;
      const savedPassages = savedContent.data.data.passages;
      let qi = 0,
        pi = 0;

      const sectionQuestions = items.map((item, idx) => {
        if (item.kind === "QUESTION") {
          const saved = savedQuestions[qi++];
          return {
            qId: saved.qId,
            sequenceNo: idx + 1,
            marksOverride: null,
            negativeMarksOverride: null,
          };
        }
        const saved = savedPassages[pi++];
        return {
          pId: saved.pId,
          sequenceNo: idx + 1,
          marksOverride: null,
          negativeMarksOverride: null,
        };
      });

      const payload: SaveFullTestInput = {
        title: setup.title.trim(),
        description: null,
        instructions: setup.instructions || null,
        thumbnailUrl: setup.thumbnailUrl || null,
        videoUrl: setup.videoUrl || null,
        type: setup.type,
        status: nextStatus,
        visibility: setup.visibility,
        duration: setup.duration,
        startTime: toIsoDateTime(setup.startTime),
        endTime: toIsoDateTime(setup.endTime),
        totalMarks,
        passingMarks: setup.passingMarks,
        totalQuestions,
        negativeMarking: setup.negativeMarking,
        shuffleQuestions: setup.shuffleQuestions,
        shuffleOptions: setup.shuffleOptions,
        showResult: setup.showResult,
        showSolution: setup.showSolution,
        allowReview: setup.allowReview,
        maxAttempts: setup.maxAttempts,
        language: setup.language,
        tags: setup.tags
          ? setup.tags
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
          : [],
        isPremium: setup.visibility === "PREMIUM",
        maps: buildMaps(cId, lId, tId),
        sections: [
          {
            name: section.name.trim() || "Main Section",
            description: section.description || null,
            sequenceNo: 1,
            type: section.type,
            totalQuestionsInSection: totalQuestions,
            questionsToAttempt:
              section.type === "OPTIONAL" ? section.questionsToAttempt : null,
            duration: section.duration,
            totalMarks,
            negativeMarking: setup.negativeMarking,
            questions: sectionQuestions,
          },
        ],
      };

      if (mode === "update" && testId) {
        await updateTestMutation.mutateAsync({ testId, data: payload });
      } else {
        await createTestMutation.mutateAsync(payload);
      }

      toast.success(
        mode === "update" ? "Assessment updated." : "Assessment created.",
      );
      router.push("/assessments");
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to save assessment."));
    }
  };

  const busy =
    fullTestQuery.isLoading ||
    saveContentMutation.isPending ||
    createTestMutation.isPending ||
    updateTestMutation.isPending;

  return (
    <div className="h-screen flex flex-col">
      <QuestionBankDialog
        open={questionBankOpen}
        onOpenChange={setQuestionBankOpen}
        onAddQuestion={addBankQuestion}
        onAddPassage={addBankPassage}
      />

      {/* ── Top header ── */}
      <header className="flex shrink-0 items-center gap-3 border-b border-border/60 bg-background px-4 py-2.5">
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 text-muted-foreground"
          onClick={() => router.push("/assessments")}
        >
          <ChevronLeft className="size-4" />
          Assessments
        </Button>

        <div className="mx-2 h-5 w-px bg-border" />

        {/* Inline title */}
        <input
          value={setup.title}
          onChange={(e) => setSetup((s) => ({ ...s, title: e.target.value }))}
          placeholder="Untitled Assessment"
          className="min-w-0 flex-1 bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground"
        />

        {/* Duration pill */}
        <div className="flex items-center gap-1.5 rounded-full border border-border/60 bg-muted/40 px-3 py-1">
          <input
            type="number"
            min={1}
            value={setup.duration}
            onChange={(e) =>
              setSetup((s) => ({ ...s, duration: Number(e.target.value) || 1 }))
            }
            className="w-10 bg-transparent text-right text-xs font-semibold outline-none"
          />
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            min
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleSubmit("DRAFT")}
            disabled={busy}
          >
            Save Draft
          </Button>
          <Button size="sm" onClick={() => setView("publish")}>
            Publish Assessment
          </Button>
        </div>
      </header>

      {/* ── Content ── */}
      <main className="flex-1 overflow-hidden">
        {view === "builder" ? (
          <BuilderStep
            selectedContent={selectedContent}
            totalQuestions={totalQuestions}
            totalMarks={totalMarks}
            onOpenQuestionBank={() => setQuestionBankOpen(true)}
            onNext={() => setView("publish")}
          />
        ) : (
          <PublishStep
            setup={setup}
            setSetup={setSetup}
            section={section}
            setSection={setSection}
            cId={cId}
            setCId={setCId}
            lId={lId}
            setLId={setLId}
            tId={tId}
            setTId={setTId}
            totalQuestions={totalQuestions}
            totalMarks={totalMarks}
            busy={busy}
            courses={coursesQuery.data ?? []}
            levels={levelsQuery.data ?? []}
            topics={topicsQuery.data ?? []}
            onBack={() => setView("builder")}
            onSubmit={handleSubmit}
          />
        )}
      </main>
    </div>
  );
}
