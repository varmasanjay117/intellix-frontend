"use client";

import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AssessmentCard } from "./AssessmentCard";
import { cn } from "@/lib/utils";
import type { Assessment } from "@/types/assessment.types";

// ─── Sample data ───────────────────────────────────────────────────────────
const ALL_ASSESSMENTS: Assessment[] = [
  {
    id: "1",
    title: "Big Five Factor Markers – Eggup Version",
    description:
      "A comprehensive personality assessment covering the five core dimensions: openness, conscientiousness, extraversion, agreeableness, and neuroticism, adapted for professional talent contexts.",
    tags: ["open mindedness", "energy"],
    questionCount: 23,
    durationMinutes: 15,
    complexity: "medium",
  },
  {
    id: "2",
    title: "Leadership Potential Index",
    description:
      "Evaluates key leadership competencies including vision-setting, team motivation, decision-making under pressure, and adaptability in ambiguous organizational environments.",
    tags: ["leadership", "energy"],
    questionCount: 28,
    durationMinutes: 18,
    complexity: "medium",
  },
  {
    id: "3",
    title: "Cognitive Agility Test",
    description:
      "Measures fluid reasoning, abstract thinking, and problem-solving speed. Ideal for roles requiring rapid analysis, pattern recognition, and logical decision-making.",
    tags: ["problem solving", "logic"],
    questionCount: 20,
    durationMinutes: 12,
    complexity: "medium",
  },
  {
    id: "4",
    title: "Empathy & Communication Scale",
    description:
      "Assesses active listening, perspective-taking, emotional attunement, and the ability to communicate with clarity and sensitivity across diverse professional contexts.",
    tags: ["empathy", "communication"],
    questionCount: 22,
    durationMinutes: 14,
    complexity: "medium",
  },
  {
    id: "5",
    title: "Creativity & Innovation Assessment",
    description:
      "Explores originality, divergent thinking, and the capacity to generate novel solutions. Ideal for roles in product design, marketing, R&D, and creative strategy.",
    tags: ["creativity", "innovation"],
    questionCount: 23,
    durationMinutes: 15,
    complexity: "low",
  },
  {
    id: "6",
    title: "Big Five Factor Markers (Teamwork Edition)",
    description:
      "Adapted from the classic Big Five framework with a focus on collaborative work styles, group dynamics, conflict resolution, and interpersonal reliability in team settings.",
    tags: ["teamwork", "adaptability"],
    questionCount: 26,
    durationMinutes: 32,
    complexity: "high",
  },
  {
    id: "7",
    title: "Emotional Resilience Index",
    description:
      "Examines how individuals manage stress, recover from setbacks, and maintain performance under sustained pressure. Critical for leadership and high-stakes individual contributor roles.",
    tags: ["resilience", "stress management"],
    questionCount: 24,
    durationMinutes: 16,
    complexity: "medium",
  },
  {
    id: "8",
    title: "Strategic Thinking Profile",
    description:
      "Measures long-range planning, systems thinking, and competitive analysis capabilities. Connects operational decisions with broader organizational objectives.",
    tags: ["strategy", "leadership"],
    questionCount: 30,
    durationMinutes: 22,
    complexity: "high",
  },
  {
    id: "9",
    title: "Numerical Reasoning Assessment",
    description:
      "Tests the ability to interpret and work with numerical data, graphs, and financial information under timed conditions. Core requirement for analytical and finance-oriented roles.",
    tags: ["numerical", "logic"],
    questionCount: 18,
    durationMinutes: 20,
    complexity: "high",
  },
];

const PAGE_SIZE = 6;

interface AssessmentSelectPageProps {
  onBack?: () => void;
  onContinue?: (selectedIds: string[]) => void;
}

export function AssessmentSelectPage({ onBack, onContinue }: AssessmentSelectPageProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set(["2"]));
  const [page, setPage] = useState(1);

  const totalPages = Math.ceil(ALL_ASSESSMENTS.length / PAGE_SIZE);

  const pageItems = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return ALL_ASSESSMENTS.slice(start, start + PAGE_SIZE);
  }, [page]);

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div className="page-shell flex flex-col gap-6">
      {/* Page header card — matches pattern from assessments-page.tsx */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              Step 2 of 3
            </p>
            <h1 className="mt-0.5 text-2xl font-semibold tracking-tight">
              Select Assessments
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Choose the assessments you want to include in this evaluation session. You can select multiple.
            </p>
          </div>

          {/* Selected count + progress */}
          <div className="flex shrink-0 flex-col items-end gap-3 lg:min-w-[200px]">
            {selected.size > 0 && (
              <span className="rounded-full bg-accent px-3.5 py-1.5 text-sm font-medium text-accent-foreground">
                {selected.size} assessment{selected.size !== 1 ? "s" : ""} selected
              </span>
            )}

            {/* Step progress bars */}
            <div className="flex w-full items-end gap-1.5">
              {[
                { label: "Setup", step: 1 },
                { label: "Select Tests", step: 2 },
                { label: "Review", step: 3 },
              ].map(({ label, step }) => (
                <div key={step} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className={cn(
                      "h-1 w-full rounded-full transition-colors",
                      step <= 2 ? "bg-primary" : "bg-border",
                    )}
                  />
                  <span
                    className={cn(
                      "hidden text-[10px] font-medium lg:block",
                      step <= 2 ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Card grid */}
      <div className="grid gap-4 xl:grid-cols-3 sm:grid-cols-2">
        {pageItems.map((assessment) => (
          <AssessmentCard
            key={assessment.id}
            assessment={assessment}
            selected={selected.has(assessment.id)}
            onToggle={toggleSelect}
          />
        ))}
      </div>

      {/* Pagination — matches pattern from assessments-page.tsx */}
      <div className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 text-sm shadow-sm">
        <p className="text-muted-foreground">
          Page {page} of {totalPages}
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft data-icon="inline-start" className="size-4" />
            Back
          </Button>

          {/* Page number pills */}
          <div className="hidden items-center gap-1 sm:flex">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={cn(
                  "flex size-7 items-center justify-center rounded-md text-xs font-medium transition-colors",
                  p === page
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                )}
              >
                {p}
              </button>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            disabled={page === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
            <ChevronRight data-icon="inline-end" className="size-4" />
          </Button>
        </div>
      </div>

      {/* Bottom action bar */}
      <div className="flex items-center justify-between rounded-xl border border-border bg-card px-5 py-4 shadow-sm">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          className="gap-2"
        >
          <ChevronLeft className="size-4" />
          Back
        </Button>

        <div className="flex items-center gap-3">
          {selected.size === 0 && (
            <p className="text-sm text-muted-foreground">
              Select at least one assessment to continue
            </p>
          )}
          <Button
            type="button"
            disabled={selected.size === 0}
            onClick={() => onContinue?.(Array.from(selected))}
            className="gap-2"
          >
            Continue to Review
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
