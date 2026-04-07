"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, LogOut } from "lucide-react";
import type {
  LiveTestQuestion,
  LivePassageChildQuestion,
  QuestionOption,
  SubmitAnswerInput,
} from "@/types/live-assessment.types";

// ─────────────────────────────────────────────────────────────────────────────
// Timer
// ─────────────────────────────────────────────────────────────────────────────

function useCountdown(endTime: string | null, onExpired: () => void) {
  const [secondsLeft, setSecondsLeft] = useState(0);
  const cbRef = useRef(onExpired);
  cbRef.current = onExpired;

  useEffect(() => {
    if (!endTime) return;
    const calc = () =>
      Math.max(0, Math.floor((new Date(endTime).getTime() - Date.now()) / 1000));
    setSecondsLeft(calc());
    const id = setInterval(() => {
      const s = calc();
      setSecondsLeft(s);
      if (s === 0) { clearInterval(id); cbRef.current(); }
    }, 1000);
    return () => clearInterval(id);
  }, [endTime]);

  const h = Math.floor(secondsLeft / 3600);
  const m = Math.floor((secondsLeft % 3600) / 60);
  const s = secondsLeft % 60;
  return {
    formatted: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`,
    isWarning: secondsLeft > 0 && secondsLeft <= 300,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Option card
// ─────────────────────────────────────────────────────────────────────────────

function OptionCard({
  option,
  selected,
  isMulti,
  onClick,
}: {
  option: QuestionOption;
  selected: boolean;
  isMulti: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex w-full items-center gap-4 rounded-xl border-2 px-5 py-4 text-left transition-all duration-150 ${
        selected
          ? "border-slate-800 bg-slate-50 shadow-sm"
          : "border-slate-200 bg-white hover:border-slate-400 hover:bg-slate-50"
      }`}
    >
      {/* Radio / Checkbox circle */}
      <span
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
          selected
            ? "border-slate-800 bg-slate-800"
            : "border-slate-400 bg-white group-hover:border-slate-600"
        }`}
      >
        {selected && (
          <span className={`rounded-full bg-white ${isMulti ? "h-2 w-2" : "h-2 w-2"}`} />
        )}
      </span>

      <span
        className="flex-1 text-sm leading-relaxed text-slate-700"
        dangerouslySetInnerHTML={{ __html: option.text }}
      />
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Single question renderer
// ─────────────────────────────────────────────────────────────────────────────

function QuestionBlock({
  q,
  testQuestionId,
  answers,
  optionOrder,
  onAnswer,
}: {
  q: LivePassageChildQuestion | NonNullable<LiveTestQuestion["question"]>;
  testQuestionId: number;
  answers: Map<number, SubmitAnswerInput>;
  optionOrder: Record<string, string[]>;
  onAnswer: (tqId: number, answer: Partial<SubmitAnswerInput>) => void;
}) {
  const current = answers.get(testQuestionId);

  const rawOptions = q.options ?? [];
  const orderKey = String(testQuestionId);
  const orderedOptions: QuestionOption[] =
    optionOrder[orderKey]
      ? (optionOrder[orderKey]
          .map((id) => rawOptions.find((o) => o.id === id))
          .filter(Boolean) as QuestionOption[])
      : rawOptions;

  const isMCQSingle = q.type === "MCQ_SINGLE" || q.type === "TRUE_FALSE";
  const isMCQMultiple = q.type === "MCQ_MULTIPLE";
  const isText = ["SHORT_ANSWER", "FILL_BLANK", "INTEGER"].includes(q.type);

  return (
    <div className="space-y-3">
      {(isMCQSingle || isMCQMultiple) &&
        orderedOptions.map((opt) => {
          const selected = isMCQSingle
            ? current?.selectedOptionId === opt.id
            : (current?.selectedOptionIds ?? []).includes(opt.id);

          return (
            <OptionCard
              key={opt.id}
              option={opt}
              selected={selected}
              isMulti={isMCQMultiple}
              onClick={() => {
                if (isMCQSingle) {
                  onAnswer(testQuestionId, { selectedOptionId: opt.id });
                } else {
                  const prev = current?.selectedOptionIds ?? [];
                  const next = prev.includes(opt.id)
                    ? prev.filter((id) => id !== opt.id)
                    : [...prev, opt.id];
                  onAnswer(testQuestionId, { selectedOptionIds: next });
                }
              }}
            />
          );
        })}

      {isText && (
        <textarea
          value={current?.textAnswer ?? ""}
          onChange={(e) => onAnswer(testQuestionId, { textAnswer: e.target.value })}
          placeholder={q.type === "INTEGER" ? "Enter a number…" : "Type your answer here…"}
          rows={3}
          className="w-full rounded-xl border-2 border-slate-200 bg-white px-5 py-4 text-sm text-slate-700 placeholder:text-slate-400 focus:border-slate-800 focus:outline-none"
        />
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────────────────────────────────────

interface Props {
  testTitle: string;
  questions: LiveTestQuestion[];
  endTime: string | null;
  answers: Map<number, SubmitAnswerInput>;
  optionOrder: Record<string, string[]>;
  currentIndex: number;
  onIndexChange: (index: number) => void;
  onAnswerChange: (tqId: number, answer: Partial<SubmitAnswerInput>) => void;
  onSubmitRequest: () => void;
}

// ─────────────────────────────────────────────────────────────────────────────
// QuizPage
// ─────────────────────────────────────────────────────────────────────────────

export function QuizPage({
  testTitle,
  questions,
  endTime,
  answers,
  optionOrder,
  currentIndex,
  onIndexChange,
  onAnswerChange,
  onSubmitRequest,
}: Props) {
  // currentIndex is now controlled by the parent (persisted in Zustand store)
  const { formatted, isWarning } = useCountdown(endTime, onSubmitRequest);

  const isAnswered = useCallback(
    (tq: LiveTestQuestion): boolean => {
      const a = answers.get(tq.testQuestionId);
      if (!a) return false;
      if (tq.type === "QUESTION") {
        const qt = tq.question?.type;
        if (qt === "MCQ_SINGLE" || qt === "TRUE_FALSE") return !!a.selectedOptionId;
        if (qt === "MCQ_MULTIPLE") return (a.selectedOptionIds?.length ?? 0) > 0;
        return (a.textAnswer?.trim().length ?? 0) > 0;
      }
      return true;
    },
    [answers],
  );

  const currentTQ = questions[currentIndex];
  const answeredCount = questions.filter(isAnswered).length;
  const isLastQuestion = currentIndex === questions.length - 1;

  const handleSaveAndContinue = () => {
    if (isLastQuestion) {
      onSubmitRequest();
    } else {
      onIndexChange(currentIndex + 1);
    }
  };

  const handleSkip = () => {
    if (!isLastQuestion) onIndexChange(currentIndex + 1);
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#f8f9fa]">

      {/* ── Top navbar ───────────────────────────────────────────────────── */}
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900">
            <span className="text-sm font-bold text-white">I</span>
          </div>
          <span className="text-base font-semibold text-slate-900">Intellix</span>
          <span className="mx-2 h-5 w-px bg-slate-300" />
          <span className="text-sm text-slate-500">{testTitle}</span>
        </div>

        {/* Timer + leave */}
        <div className="flex items-center gap-4">
          {/* Leave button */}
          <button
            type="button"
            onClick={onSubmitRequest}
            className="flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-100"
          >
            <LogOut className="h-4 w-4" />
            Leave Assessment
          </button>

          {/* Timer */}
          <div className="flex items-center gap-2">
            <span
              className={`font-mono text-2xl font-bold tabular-nums tracking-tight ${
                isWarning ? "text-red-600" : "text-slate-900"
              }`}
            >
              {formatted}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                isWarning
                  ? "bg-red-100 text-red-600"
                  : "bg-emerald-100 text-emerald-700"
              }`}
            >
              Time Left
            </span>
          </div>
        </div>
      </header>

      {/* ── Body ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">

        {/* ── Left sidebar: question list ──────────────────────────────── */}
        <aside className="flex w-72 shrink-0 flex-col overflow-hidden border-r border-slate-200 bg-white">
          {/* Sidebar header */}
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <span className="text-sm font-semibold text-slate-700">
              Overall Questions
            </span>
            <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-xs font-bold text-white">
              {questions.length}
            </span>
          </div>

          {/* Progress bar */}
          <div className="px-5 py-2">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{
                  width: `${questions.length > 0 ? (answeredCount / questions.length) * 100 : 0}%`,
                }}
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              {answeredCount} of {questions.length} answered
            </p>
          </div>

          {/* Question list */}
          <div className="flex-1 overflow-y-auto py-2">
            {questions.map((tq, idx) => {
              const answered = isAnswered(tq);
              const isCurrent = idx === currentIndex;

              // Get short question preview
              let preview = "";
              if (tq.type === "QUESTION" && tq.question) {
                const tmp = document.createElement?.("div");
                if (tmp) {
                  tmp.innerHTML = tq.question.questionText;
                  preview = tmp.textContent ?? "";
                } else {
                  preview = tq.question.questionText.replace(/<[^>]+>/g, "");
                }
              } else if (tq.type === "PASSAGE" && tq.passage) {
                preview = tq.passage.title ?? "Passage";
              }

              return (
                <button
                  key={tq.testQuestionId}
                  type="button"
                  onClick={() => onIndexChange(idx)}
                  className={`w-full border-b border-slate-50 px-5 py-3 text-left transition-colors ${
                    isCurrent
                      ? "bg-slate-900 text-white"
                      : "hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {/* Check / number indicator */}
                    {answered ? (
                      <CheckCircle2
                        className={`h-4.5 w-4.5 shrink-0 ${isCurrent ? "text-emerald-400" : "text-emerald-600"}`}
                        style={{ width: 18, height: 18 }}
                      />
                    ) : (
                      <span
                        className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold ${
                          isCurrent
                            ? "border-white text-white"
                            : "border-slate-300 text-slate-400"
                        }`}
                      >
                        {idx + 1}
                      </span>
                    )}

                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-xs font-semibold ${
                          isCurrent ? "text-white" : answered ? "text-slate-800" : "text-slate-600"
                        }`}
                      >
                        Question {String(idx + 1).padStart(2, "0")}
                      </p>
                      {preview && (
                        <p
                          className={`mt-0.5 truncate text-[11px] ${
                            isCurrent ? "text-slate-300" : "text-slate-400"
                          }`}
                        >
                          {preview}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* ── Main question area ───────────────────────────────────────── */}
        <main className="flex flex-1 flex-col overflow-y-auto">
          <div className="mx-auto w-full max-w-2xl px-8 py-8">

            {currentTQ ? (
              <>
                {/* Question counter pill */}
                <div className="mb-6 inline-flex items-center rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm font-medium text-slate-600 shadow-sm">
                  Question {String(currentIndex + 1).padStart(2, "0")} /{" "}
                  {String(questions.length).padStart(2, "0")}
                </div>

                {/* Question text */}
                {currentTQ.type === "QUESTION" && currentTQ.question && (
                  <>
                    <h2
                      className="mb-8 text-2xl font-bold leading-snug text-slate-900"
                      dangerouslySetInnerHTML={{
                        __html: currentTQ.question.questionText,
                      }}
                    />

                    <QuestionBlock
                      q={currentTQ.question}
                      testQuestionId={currentTQ.testQuestionId}
                      answers={answers}
                      optionOrder={optionOrder}
                      onAnswer={onAnswerChange}
                    />
                  </>
                )}

                {/* Passage */}
                {currentTQ.type === "PASSAGE" && currentTQ.passage && (
                  <>
                    {currentTQ.passage.title && (
                      <h2 className="mb-4 text-2xl font-bold text-slate-900">
                        {currentTQ.passage.title}
                      </h2>
                    )}

                    <div
                      className="mb-6 rounded-xl border border-slate-200 bg-white p-5 text-sm leading-relaxed text-slate-700 shadow-sm"
                      dangerouslySetInnerHTML={{ __html: currentTQ.passage.content }}
                    />

                    <div className="space-y-8">
                      {currentTQ.passage.questions.map((childQ, idx) => {
                        const childKey = `p_${currentTQ.testQuestionId}_q_${childQ.qId}`;
                        const childOptOrder = {
                          [String(currentTQ.testQuestionId)]: optionOrder[childKey] ?? [],
                        };
                        return (
                          <div key={childQ.qId}>
                            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                              Part {idx + 1}
                            </p>
                            <div
                              className="mb-4 text-lg font-semibold text-slate-900"
                              dangerouslySetInnerHTML={{ __html: childQ.questionText }}
                            />
                            <QuestionBlock
                              q={childQ}
                              testQuestionId={currentTQ.testQuestionId}
                              answers={answers}
                              optionOrder={childOptOrder}
                              onAnswer={onAnswerChange}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* Actions */}
                <div className="mt-10 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={handleSaveAndContinue}
                    className="rounded-xl bg-slate-900 px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-700 active:bg-slate-800"
                  >
                    {isLastQuestion ? "Submit Assessment" : "Save & Continue"}
                  </button>
                  {!isLastQuestion && (
                    <button
                      type="button"
                      onClick={handleSkip}
                      className="rounded-xl border-2 border-slate-200 bg-white px-8 py-3 text-sm font-semibold text-slate-600 transition-colors hover:border-slate-400 hover:text-slate-800"
                    >
                      Skip for now
                    </button>
                  )}
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-400">No questions available.</p>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
