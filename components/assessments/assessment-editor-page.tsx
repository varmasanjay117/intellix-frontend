"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { PassageEditor } from "@/components/question-builder/passage-editor";
import { QuestionEditor } from "@/components/question-builder/question-editor";
import { useQuestionBuilderStore } from "@/store/question-builder.store";
import type {
  AssessmentItem,
  AssessmentPassage,
  AssessmentQuestion,
} from "@/types/question-builder.types";
import {
  createQuestionByType,
  passageToPayload,
  questionToPayload,
} from "@/components/question-builder/lib/utils";
import { questionApi } from "@/api/question.api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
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

import StepHeader from "./StepHeader";
import { SetupStep } from "./SetupStep";
import { BuilderStep } from "./BuilderStep";
import { PublishStep } from "./PublishStep";
import type { SectionForm, SetupErrors, SetupForm, StepId } from "./types";
import { defaultSection, defaultSetup } from "./types";

// ─── constants ────────────────────────────────────────────────────────────────

const stepOrder: StepId[] = ["setup", "builder", "publish"];

const stepMeta: Record<StepId, { index: number }> = {
  setup: { index: 1 },
  builder: { index: 2 },
  publish: { index: 3 },
};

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
  return value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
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
        options: (question.options ?? []).map((o) => ({ id: o.id, text: o.text })),
        correctAnswer: typeof question.correctAnswer === "string" ? question.correctAnswer : "",
      };
    case "MCQ_MULTIPLE":
      return {
        ...base,
        type: "MCQ_MULTIPLE",
        options: (question.options ?? []).map((o) => ({ id: o.id, text: o.text })),
        correctAnswer: Array.isArray(question.correctAnswer) ? question.correctAnswer : [],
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
        options: (question.options ?? []).map((o) => ({ id: o.id, text: o.text })),
      };
    case "SHORT_ANSWER":
      return {
        ...base,
        type: "SHORT_ANSWER",
        correctAnswer: typeof question.correctAnswer === "string" ? question.correctAnswer : "",
      };
    case "INTEGER":
      return {
        ...base,
        type: "INTEGER",
        correctAnswer: typeof question.correctAnswer === "string" ? question.correctAnswer : "",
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

function getQuestionCount(items: AssessmentItem[]) {
  return items.reduce((count, item) => {
    if (item.kind === "QUESTION") return count + 1;
    return count + item.passage.questions.length;
  }, 0);
}

function getTotalMarks(items: AssessmentItem[]) {
  return items.reduce((total, item) => {
    if (item.kind === "QUESTION") return total + item.question.marks;
    return (
      total +
      (item.passage.totalMarks ??
        item.passage.questions.reduce((sum, q) => sum + q.marks, 0))
    );
  }, 0);
}

function validateQuestion(question: AssessmentQuestion, indexLabel: string) {
  if (!stripHtmlContent(question.questionText))
    return `${indexLabel}: question text is required.`;
  if (!stripHtmlContent(question.explanation))
    return `${indexLabel}: explanation is required.`;

  switch (question.type) {
    case "MCQ_SINGLE": {
      const filled = question.options.filter((o) => o.text.trim());
      if (filled.length < 2) return `${indexLabel}: single MCQ needs at least 2 options.`;
      if (!question.correctAnswer) return `${indexLabel}: select one correct option.`;
      return null;
    }
    case "MCQ_MULTIPLE": {
      const filled = question.options.filter((o) => o.text.trim());
      if (filled.length < 2) return `${indexLabel}: multiple MCQ needs at least 2 options.`;
      if (question.correctAnswer.length < 2) return `${indexLabel}: select at least 2 correct options.`;
      return null;
    }
    case "TRUE_FALSE":
      return question.correctAnswer ? null : `${indexLabel}: true/false needs a correct answer.`;
    case "FILL_BLANK":
      return question.correctAnswer.some((a) => a.trim())
        ? null
        : `${indexLabel}: fill blank needs at least one answer.`;
    case "SHORT_ANSWER":
    case "INTEGER":
      return question.correctAnswer.trim() ? null : `${indexLabel}: answer is required.`;
  }
}

function validatePassage(passage: AssessmentPassage, index: number) {
  if (!stripHtmlContent(passage.content)) return `Passage ${index + 1}: content is required.`;
  if (!passage.questions.length) return `Passage ${index + 1}: add at least one child question.`;
  for (const [qi, question] of passage.questions.entries()) {
    const error = validateQuestion(question, `Passage ${index + 1} Question ${qi + 1}`);
    if (error) return error;
  }
  return null;
}

function getErrorMessage(error: unknown, fallback: string) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data?.message ??
    (error instanceof Error ? error.message : fallback)
  );
}

function buildMaps(cId: number | null, lId: number | null, tId: number | null) {
  const maps: SaveFullTestInput["maps"] = [];
  if (cId) maps.push({ targetType: "COURSE", cId });
  if (lId) maps.push({ targetType: "LEVEL", lId });
  if (tId) maps.push({ targetType: "TOPIC", tId });
  return maps;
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

function validateSetupFields(setup: SetupForm): SetupErrors {
  const errors: SetupErrors = {};
  if (!setup.title.trim()) errors.title = "Assessment title is required.";
  if (!setup.duration || setup.duration < 1) errors.duration = "Duration must be at least 1 minute.";
  if (!setup.language.trim()) errors.language = "Language is required.";
  if (!stripHtmlContent(setup.instructions)) errors.instructions = "Instructions are required.";
  if (setup.totalMarks == null || setup.totalMarks < 1) errors.totalMarks = "Total marks must be at least 1.";
  if (!setup.maxAttempts || setup.maxAttempts < 1) errors.maxAttempts = "Max attempts must be at least 1.";
  if (setup.videoUrl.trim()) {
    try { new URL(setup.videoUrl); } catch { errors.videoUrl = "Enter a valid video URL."; }
  }
  return errors;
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
  onAddQuestion: (question: AssessmentQuestion) => void;
  onAddPassage: (passage: AssessmentPassage) => void;
}) {
  const [tab, setTab] = useState<"QUESTIONS" | "PASSAGES">("QUESTIONS");
  const [search, setSearch] = useState("");
  const filters = useMemo<QuestionBankFilters>(
    () => ({ ...defaultFilters, mode: tab, search }),
    [search, tab],
  );

  const questionsQuery = useGetAllQuestions(filters);
  const passagesQuery = useGetAllPassages(filters);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Add from question bank</DialogTitle>
          <DialogDescription>
            Pick standalone questions or full passages and add them into this assessment.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <Tabs value={tab} onValueChange={(v) => setTab(v as "QUESTIONS" | "PASSAGES")}>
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
                      <Badge variant="secondary" className="w-fit">{question.type}</Badge>
                      <CardTitle className="text-base">
                        {stripHtmlContent(question.questionText) || "Untitled question"}
                      </CardTitle>
                      <CardDescription>
                        {question.difficulty} • {question.marks} mark{question.marks !== 1 ? "s" : ""}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex justify-end">
                      <Button
                        size="sm"
                        onClick={() => { onAddQuestion(questionFromApi(question)); onOpenChange(false); }}
                      >
                        Add
                      </Button>
                    </CardContent>
                  </Card>
                ))
              : (passagesQuery.data?.data ?? []).map((passage) => (
                  <Card key={passage.pId}>
                    <CardHeader>
                      <Badge variant="secondary" className="w-fit">Passage</Badge>
                      <CardTitle className="text-base">
                        {passage.title || stripHtmlContent(passage.content) || "Untitled passage"}
                      </CardTitle>
                      <CardDescription>
                        {passage.childCount ?? 0} question{(passage.childCount ?? 0) !== 1 ? "s" : ""}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex justify-end">
                      <Button
                        size="sm"
                        onClick={async () => {
                          const res = await questionApi.getPassageById(passage.pId);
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
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Close</Button>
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

  const [step, setStep] = useState<StepId>("setup");
  const [setup, setSetup] = useState<SetupForm>(defaultSetup);
  const [setupErrors, setSetupErrors] = useState<SetupErrors>({});
  const [section, setSection] = useState<SectionForm>(defaultSection);
  const [cId, setCId] = useState<number | null>(null);
  const [lId, setLId] = useState<number | null>(null);
  const [tId, setTId] = useState<number | null>(null);
  const [questionBankOpen, setQuestionBankOpen] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const items = useQuestionBuilderStore((s) => s.items);
  const selected = useQuestionBuilderStore((s) => s.selected);
  const addQuestion = useQuestionBuilderStore((s) => s.addQuestion);
  const addPassage = useQuestionBuilderStore((s) => s.addPassage);
  const addQuestionToPassage = useQuestionBuilderStore((s) => s.addQuestionToPassage);
  const updatePassage = useQuestionBuilderStore((s) => s.updatePassage);
  const selectNode = useQuestionBuilderStore((s) => s.selectNode);
  const replaceBuilderState = useQuestionBuilderStore((s) => s.replaceBuilderState);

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
        const nextItems: AssessmentItem[] = firstSection.questions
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
          .filter(Boolean) as AssessmentItem[];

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
      if (typeof window !== "undefined") {
        const saved = window.sessionStorage.getItem("assessment-setup-draft");
        if (saved) {
          try {
            const draft = JSON.parse(saved) as {
              setup?: SetupForm;
              section?: SectionForm;
              cId?: number | null;
              lId?: number | null;
              tId?: number | null;
            };
            if (draft.setup) setSetup(draft.setup);
            if (draft.section) setSection(draft.section);
            setCId(draft.cId ?? null);
            setLId(draft.lId ?? null);
            setTId(draft.tId ?? null);
          } catch {
            window.sessionStorage.removeItem("assessment-setup-draft");
          }
        }
      }
      replaceBuilderState([], null);
      setInitialized(true);
    }
  }, [fullTestQuery.data, initialized, mode, replaceBuilderState]);

  const standaloneQuestions = items
    .filter((i): i is Extract<AssessmentItem, { kind: "QUESTION" }> => i.kind === "QUESTION")
    .map((i) => i.question);
  const passages = items
    .filter((i): i is Extract<AssessmentItem, { kind: "PASSAGE" }> => i.kind === "PASSAGE")
    .map((i) => i.passage);

  const totalQuestions = getQuestionCount(items);
  const totalMarks = getTotalMarks(items);

  const progressValue = useMemo(
    () => ((stepMeta[step].index - 1) / (stepOrder.length - 1)) * 100,
    [step],
  );

  const selectedContent = useMemo(() => {
    if (!selected) return null;
    if (selected.kind === "QUESTION") {
      const q = standaloneQuestions.find((i) => i.id === selected.questionId);
      return q ? <QuestionEditor question={q} /> : null;
    }
    if (selected.kind === "PASSAGE") {
      const p = passages.find((i) => i.id === selected.passageId);
      return p ? (
        <PassageEditor
          passage={p}
          onChange={(next) => updatePassage(p.id, () => next)}
          onAddQuestion={() => addQuestionToPassage(p.id)}
        />
      ) : null;
    }
    const p = passages.find((i) => i.id === selected.passageId);
    const qi = p?.questions.findIndex((i) => i.id === selected.questionId) ?? -1;
    const q = p?.questions[qi];
    return p && q ? <QuestionEditor question={q} passageId={p.id} index={qi} /> : null;
  }, [addQuestionToPassage, passages, selected, standaloneQuestions, updatePassage]);

  const addBankQuestion = (question: AssessmentQuestion) => {
    if (selected?.kind === "PASSAGE" || selected?.kind === "PASSAGE_QUESTION") {
      const passageId = selected.passageId;
      updatePassage(passageId, (p) => ({ ...p, questions: [...p.questions, question] }));
      selectNode({ kind: "PASSAGE_QUESTION", passageId, questionId: question.id });
      return;
    }
    replaceBuilderState(
      [...items, { id: question.id, kind: "QUESTION", question }],
      { kind: "QUESTION", questionId: question.id },
    );
  };

  const addBankPassage = (passage: AssessmentPassage) => {
    replaceBuilderState(
      [...items, { id: passage.id, kind: "PASSAGE", passage }],
      { kind: "PASSAGE", passageId: passage.id },
    );
  };

  const validateFull = () => {
    if (!setup.title.trim()) return "Title is required.";
    if (!setup.duration || setup.duration < 1) return "Duration must be at least 1 minute.";
    if (!setup.maxAttempts || setup.maxAttempts < 1) return "Max attempts must be at least 1.";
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
      if (!section.questionsToAttempt || section.questionsToAttempt >= totalQuestions) {
        return "Optional section requires questions to attempt less than total questions.";
      }
    }
    return null;
  };

  const handleSubmit = async (nextStatus: TestStatus) => {
    const err = validateFull();
    if (err) { toast.error(err); return; }

    try {
      const savedContent = await saveContentMutation.mutateAsync({
        lId,
        tId,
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

      const savedQuestions = savedContent.data.data.standaloneQuestions;
      const savedPassages = savedContent.data.data.passages;
      let qi = 0, pi = 0;

      const sectionQuestions = items.map((item, idx) => {
        if (item.kind === "QUESTION") {
          const saved = savedQuestions[qi++];
          return { qId: saved.qId, sequenceNo: idx + 1, marksOverride: null, negativeMarksOverride: null };
        }
        const saved = savedPassages[pi++];
        return { pId: saved.pId, sequenceNo: idx + 1, marksOverride: null, negativeMarksOverride: null };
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
          ? setup.tags.split(",").map((t) => t.trim()).filter(Boolean)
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
            questionsToAttempt: section.type === "OPTIONAL" ? section.questionsToAttempt : null,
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

      toast.success(mode === "update" ? "Assessment updated." : "Assessment created.");
      router.push("/assessments");
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to save assessment."));
    }
  };

  const goToBuilderStep = () => {
    const errors = validateSetupFields(setup);
    setSetupErrors(errors);
    if (Object.keys(errors).length > 0) return;
    setStep("builder");
  };

  const saveSetupDraft = () => {
    const errors = validateSetupFields(setup);
    setSetupErrors(errors);
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(
        "assessment-setup-draft",
        JSON.stringify({ setup, section, cId, lId, tId }),
      );
    }
    toast.success("Assessment setup saved as draft.");
  };

  const busy =
    fullTestQuery.isLoading ||
    saveContentMutation.isPending ||
    createTestMutation.isPending ||
    updateTestMutation.isPending;

  return (
    <div className="flex flex-col gap-5">
      <QuestionBankDialog
        open={questionBankOpen}
        onOpenChange={setQuestionBankOpen}
        onAddQuestion={addBankQuestion}
        onAddPassage={addBankPassage}
      />

      <StepHeader
        step={step}
        setStep={setStep}
        progressValue={progressValue}
        mode={mode === "update" ? "update" : "create"}
      />

      {step === "setup" ? (
        <SetupStep
          setup={setup}
          setSetup={setSetup}
          setupErrors={setupErrors}
          setSetupErrors={setSetupErrors}
          onNext={goToBuilderStep}
          onSaveDraft={saveSetupDraft}
          onCancel={() => router.push("/assessments")}
        />
      ) : null}

      {step === "builder" ? (
        <BuilderStep
          selectedContent={selectedContent}
          onOpenQuestionBank={() => setQuestionBankOpen(true)}
          onAddQuestion={addQuestion}
          onAddPassage={addPassage}
          onBack={() => setStep("setup")}
          onNext={() => setStep("publish")}
        />
      ) : null}

      {step === "publish" ? (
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
          onBack={() => setStep("builder")}
          onSubmit={handleSubmit}
        />
      ) : null}
    </div>
  );
}
