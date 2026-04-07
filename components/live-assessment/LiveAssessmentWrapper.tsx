"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import {
  useGetLiveAssessment,
  useStartAttempt,
  useSubmitAttempt,
} from "@/services/live-assessment.service";
import type {
  LiveTest,
  LiveTestQuestion,
  QuestionOption,
} from "@/types/live-assessment.types";

import {
  useLiveAssessmentStore,
  answersToMap,
  answersToArray,
} from "@/store/live-assessment.store";

import { AssessmentEndedPage } from "./AssessmentEndedPage";
import { InstructionsPage } from "./InstructionsPage";
import { QuizPage } from "./QuizPage";
import { UserDetailsModal } from "./UserDetailsModal";
import { ResultPage } from "./ResultPage";
import { ThankYouPage } from "./ThankYouPage";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers (pure, outside component)
// ─────────────────────────────────────────────────────────────────────────────

function resolveQuestionOrder(
  test: LiveTest,
  questionOrder: number[],
  optionOrder: Record<string, string[]>,
): LiveTestQuestion[] {
  const tqMap = new Map<number, LiveTestQuestion>();
  for (const section of test.sections) {
    for (const tq of section.questions) {
      if (tq) tqMap.set(tq.testQuestionId, tq);
    }
  }

  const applyOptionOrder = (
    tqId: number,
    options: QuestionOption[] | null | undefined,
  ): QuestionOption[] => {
    if (!options || options.length === 0) return options ?? [];
    const order = optionOrder[String(tqId)];
    if (!order || order.length === 0) return options;
    const optMap = new Map(options.map((o) => [o.id, o]));
    return order.map((id) => optMap.get(id)).filter(Boolean) as QuestionOption[];
  };

  const applyPassageOptionOrder = (
    tqId: number,
    tq: LiveTestQuestion,
  ): LiveTestQuestion => {
    if (tq.type !== "PASSAGE" || !tq.passage) return tq;
    const shuffledChildren = tq.passage.questions.map((childQ) => {
      const childKey = `p_${tqId}_q_${childQ.qId}`;
      const childOptions = optionOrder[childKey]
        ? (optionOrder[childKey]
            .map((id) => (childQ.options ?? []).find((o) => o.id === id))
            .filter(Boolean) as QuestionOption[])
        : (childQ.options ?? []);
      return { ...childQ, options: childOptions };
    });
    return { ...tq, passage: { ...tq.passage, questions: shuffledChildren } };
  };

  return questionOrder
    .map((tqId) => {
      const tq = tqMap.get(tqId);
      if (!tq) return null;
      if (tq.type === "QUESTION" && tq.question) {
        return {
          ...tq,
          question: {
            ...tq.question,
            options: applyOptionOrder(tqId, tq.question.options),
          },
        } as LiveTestQuestion;
      }
      return applyPassageOptionOrder(tqId, tq);
    })
    .filter(Boolean) as LiveTestQuestion[];
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

interface Props {
  testId: number;
}

export function LiveAssessmentWrapper({ testId }: Props) {
  // ── Store ──────────────────────────────────────────────────────────────────
  const {
    storedTestId,
    phase,
    attemptId,
    endTime,
    orderedQuestions,
    optionOrder,
    answers,
    currentQuestionIndex,
    guestName,
    submitResult,
    initForTest,
    setPhase,
    setAttemptStarted,
    setAnswer,
    setCurrentQuestionIndex,
    setSubmitResult,
    reset,
  } = useLiveAssessmentStore();

  // Track attempt wall-clock start for totalTimeTaken calculation
  const attemptStartedAt = useRef<number>(Date.now());

  // ── Queries & mutations ────────────────────────────────────────────────────
  const detailsQuery = useGetLiveAssessment(testId);
  const startAttemptMutation = useStartAttempt();
  const submitAttemptMutation = useSubmitAttempt();

  // ── Initialise store for this testId (wipes state if different test) ───────
  useEffect(() => {
    initForTest(testId);
  }, [testId, initForTest]);

  // ── Sync windowStatus → phase (only when phase is still "loading") ─────────
  useEffect(() => {
    if (!detailsQuery.data || phase !== "loading") return;
    const status = detailsQuery.data.windowStatus;
    if (status === "ENDED") setPhase("ended");
    else if (status === "NOT_STARTED") setPhase("not_started");
    else setPhase("instructions");
  }, [detailsQuery.data, phase, setPhase]);

  // ── If there's an active in-progress attempt but endTime has passed, auto-submit ──
  useEffect(() => {
    if (phase !== "quiz" || !endTime) return;
    const remaining = new Date(endTime).getTime() - Date.now();
    if (remaining <= 0) {
      setPhase("user_details");
    }
  }, [phase, endTime, setPhase]);

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handleStart = async () => {
    if (!detailsQuery.data || detailsQuery.data.windowStatus !== "OPEN") return;
    try {
      const result = await startAttemptMutation.mutateAsync(testId);
      const test = detailsQuery.data.test as LiveTest;
      const ordered = resolveQuestionOrder(test, result.questionOrder, result.optionOrder);
      attemptStartedAt.current = Date.now();
      setAttemptStarted({
        attemptId:        result.attemptId,
        endTime:          result.endTime,
        orderedQuestions: ordered,
        optionOrder:      result.optionOrder,
      });
    } catch {
      toast.error("Failed to start assessment. Please try again.");
    }
  };

  const handleAnswerChange = (tqId: number, answer: Partial<import("@/types/live-assessment.types").SubmitAnswerInput>) => {
    setAnswer(tqId, answer);
  };

  const handleSubmitRequest = () => setPhase("user_details");

  const handleUserDetailsConfirm = async (values: { name: string; email: string }) => {
    if (!attemptId) return;
    setPhase("submitting");

    try {
      const result = await submitAttemptMutation.mutateAsync({
        testId,
        attemptId,
        body: {
          guestUser:      values,
          answers:        answersToArray(answers),
          totalTimeTaken: Math.floor((Date.now() - attemptStartedAt.current) / 1000),
        },
      });
      setSubmitResult(result, values.name);
    } catch {
      toast.error("Submission failed. Please try again.");
      setPhase("user_details");
    }
  };

  const handleUserDetailsCancel = () => setPhase("quiz");

  // ── Render ─────────────────────────────────────────────────────────────────

  // Still loading from API
  if (detailsQuery.isLoading || phase === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f9fa]">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    );
  }

  if (detailsQuery.isError || !detailsQuery.data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f9fa] px-4">
        <p className="text-sm font-medium text-red-600">
          Assessment not found or unavailable.
        </p>
      </div>
    );
  }

  const { data } = detailsQuery;
  const test = data.test as LiveTest;

  if (phase === "ended" || phase === "not_started") {
    return (
      <AssessmentEndedPage
        title={data.test?.title ?? "Assessment"}
        endTime={data.test?.endTime}
        windowStatus={phase === "ended" ? "ENDED" : "NOT_STARTED"}
      />
    );
  }

  if (phase === "instructions") {
    return (
      <InstructionsPage
        test={test}
        onStart={handleStart}
        isStarting={startAttemptMutation.isPending}
      />
    );
  }

  if (phase === "quiz" || phase === "user_details") {
    return (
      <>
        <QuizPage
          testTitle={test?.title ?? "Assessment"}
          questions={orderedQuestions}
          endTime={endTime}
          answers={answersToMap(answers)}
          optionOrder={optionOrder}
          currentIndex={currentQuestionIndex}
          onIndexChange={setCurrentQuestionIndex}
          onAnswerChange={handleAnswerChange}
          onSubmitRequest={handleSubmitRequest}
        />
        {phase === "user_details" && (
          <UserDetailsModal
            onConfirm={handleUserDetailsConfirm}
            onCancel={handleUserDetailsCancel}
            isSubmitting={submitAttemptMutation.isPending}
          />
        )}
      </>
    );
  }

  if (phase === "submitting") {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-white">
        <Loader2 className="h-8 w-8 animate-spin text-slate-900" />
        <p className="text-sm text-slate-500">Submitting your answers…</p>
      </div>
    );
  }

  if (phase === "result" && submitResult && test) {
    return <ResultPage result={submitResult} test={test} />;
  }

  if (phase === "thankyou") {
    return <ThankYouPage name={guestName} />;
  }

  return null;
}
