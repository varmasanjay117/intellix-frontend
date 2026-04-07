"use client";

import { CheckCircle2, XCircle, Trophy } from "lucide-react";
import type { LiveTest, SubmitAttemptResponse, SolutionAnswer } from "@/types/live-assessment.types";

interface Props {
  result: SubmitAttemptResponse;
  test: LiveTest;
}

// ─── Score ring ───────────────────────────────────────────────────────────────

function ScoreRing({ score, total }: { score: number; total: number }) {
  const pct = total > 0 ? Math.max(0, Math.min(100, (score / total) * 100)) : 0;
  const r = 52;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;

  return (
    <div className="relative flex items-center justify-center">
      <svg width="136" height="136" viewBox="0 0 136 136">
        <circle cx="68" cy="68" r={r} fill="none" stroke="#e2e8f0" strokeWidth="12" />
        <circle
          cx="68"
          cy="68"
          r={r}
          fill="none"
          stroke={pct >= 50 ? "#22c55e" : "#ef4444"}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ - dash}`}
          strokeDashoffset={circ / 4}
          className="transition-all duration-1000"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-bold text-slate-900">{score}</span>
        <span className="text-sm text-slate-400">/ {total}</span>
      </div>
    </div>
  );
}

// ─── Solution card ────────────────────────────────────────────────────────────

function SolutionCard({ answer, test, index }: { answer: SolutionAnswer; test: LiveTest; index: number }) {
  let questionText = `Question ${index + 1}`;
  let explanation: string | null | undefined = null;
  let options: { id: string; text: string }[] | null = null;

  for (const section of test.sections) {
    for (const tq of section.questions) {
      if (tq.testQuestionId === answer.testQuestionId && tq.type === "QUESTION" && tq.question) {
        questionText = tq.question.questionText;
        explanation = tq.question.explanation;
        options = tq.question.options ?? null;
      }
    }
  }

  const correctArr = Array.isArray(answer.correctAnswer)
    ? answer.correctAnswer
    : answer.correctAnswer ? [answer.correctAnswer] : [];
  const selectedArr =
    answer.selectedOptionIds ?? (answer.selectedOptionId ? [answer.selectedOptionId] : []);

  return (
    <div className={`overflow-hidden rounded-xl border bg-white shadow-sm ${answer.isCorrect ? "border-emerald-200" : "border-red-200"}`}>
      <div className={`flex items-center justify-between px-5 py-3 ${answer.isCorrect ? "bg-emerald-50" : "bg-red-50"}`}>
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Question {index + 1}
        </span>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-bold ${answer.isCorrect ? "text-emerald-600" : "text-red-600"}`}>
            {answer.marksAwarded > 0 ? `+${answer.marksAwarded}` : answer.marksAwarded} marks
          </span>
          {answer.isCorrect ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          ) : (
            <XCircle className="h-4 w-4 text-red-500" />
          )}
        </div>
      </div>

      <div className="p-5">
        <div
          className="mb-4 text-sm font-medium text-slate-800"
          dangerouslySetInnerHTML={{ __html: questionText }}
        />

        {options && options.length > 0 && (
          <div className="space-y-2">
            {options.map((opt) => {
              const isCorrect = correctArr.includes(opt.id);
              const isSelected = selectedArr.includes(opt.id);
              return (
                <div
                  key={opt.id}
                  className={`flex items-start gap-3 rounded-lg px-3 py-2.5 text-sm ${
                    isCorrect
                      ? "bg-emerald-50 text-emerald-800"
                      : isSelected && !isCorrect
                        ? "bg-red-50 text-red-800"
                        : "bg-slate-50 text-slate-600"
                  }`}
                >
                  <span className="shrink-0 font-bold">{opt.id}.</span>
                  <span className="flex-1" dangerouslySetInnerHTML={{ __html: opt.text }} />
                  {isCorrect && <span className="shrink-0 text-xs font-semibold text-emerald-600">✓ Correct</span>}
                  {isSelected && !isCorrect && <span className="shrink-0 text-xs font-semibold text-red-600">✗ Your answer</span>}
                </div>
              );
            })}
          </div>
        )}

        {answer.textAnswer && (
          <p className="mt-2 text-sm text-slate-500">
            Your answer:{" "}
            <span className={`font-medium ${answer.isCorrect ? "text-emerald-700" : "text-red-700"}`}>
              {answer.textAnswer}
            </span>
            {!answer.isCorrect && correctArr[0] && (
              <> · Correct: <span className="font-medium text-emerald-700">{correctArr[0]}</span></>
            )}
          </p>
        )}

        {explanation && (
          <div className="mt-3 border-t border-slate-100 pt-3">
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">Explanation</p>
            <div
              className="prose prose-sm max-w-none text-sm text-slate-600"
              dangerouslySetInnerHTML={{ __html: explanation }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

// ─── ResultPage ───────────────────────────────────────────────────────────────

export function ResultPage({ result, test }: Props) {
  const score = result.totalScore ?? 0;
  const total = result.totalMarks ?? test.totalMarks;
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const passed = result.isPassed;

  return (
    <div className="min-h-screen bg-[#f8f9fa]">
      {/* Navbar */}
      <header className="flex h-16 items-center border-b border-slate-200 bg-white px-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900">
            <span className="text-sm font-bold text-white">I</span>
          </div>
          <span className="text-base font-semibold text-slate-900">Intellix</span>
          <span className="mx-2 h-5 w-px bg-slate-300" />
          <span className="text-sm text-slate-500">{test.title}</span>
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-4 py-10 space-y-6">
        {/* Score card */}
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm border border-slate-200">
          <div className="bg-slate-900 px-8 py-6 text-white text-center">
            <div className="mb-1 flex items-center justify-center gap-2 text-slate-400">
              <Trophy className="h-4 w-4" />
              <span className="text-xs font-medium uppercase tracking-wide">Assessment Complete</span>
            </div>
            <h1 className="text-lg font-bold">{test.title}</h1>
          </div>

          <div className="flex flex-col items-center px-8 py-8">
            <ScoreRing score={score} total={total} />
            <p className="mt-3 text-sm text-slate-500">{pct}% score</p>

            {passed === true && (
              <div className="mt-4 flex items-center gap-2 rounded-full bg-emerald-50 px-5 py-2 text-sm font-bold text-emerald-700 border border-emerald-200">
                <CheckCircle2 className="h-4 w-4" />
                Passed
              </div>
            )}
            {passed === false && (
              <div className="mt-4 flex items-center gap-2 rounded-full bg-red-50 px-5 py-2 text-sm font-bold text-red-700 border border-red-200">
                <XCircle className="h-4 w-4" />
                Not Passed
              </div>
            )}

            {result.passingMarks != null && (
              <p className="mt-2 text-xs text-slate-400">
                Passing marks: {result.passingMarks}
              </p>
            )}

            {/* Summary row */}
            <div className="mt-6 grid w-full grid-cols-3 gap-4 border-t border-slate-100 pt-6">
              {[
                { label: "Your Score", value: score },
                { label: "Total Marks", value: total },
                { label: "Percentage", value: `${pct}%` },
              ].map(({ label, value }) => (
                <div key={label} className="text-center">
                  <p className="text-xl font-bold text-slate-900">{value}</p>
                  <p className="text-xs text-slate-400">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Solutions */}
        {result.showSolution && result.answers && result.answers.length > 0 && (
          <div>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">
              Detailed Solutions
            </h2>
            <div className="space-y-3">
              {result.answers.map((answer, idx) => (
                <SolutionCard key={answer.testQuestionId} answer={answer} test={test} index={idx} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
