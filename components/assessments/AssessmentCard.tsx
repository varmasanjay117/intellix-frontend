"use client";

import { CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Assessment } from "@/types/assessment.types";

const COMPLEXITY_VARIANT = {
  low: "success",
  medium: "warning",
  high: "danger",
} as const;

const COMPLEXITY_LABEL = {
  low: "Low",
  medium: "Medium",
  high: "High",
} as const;

interface AssessmentCardProps {
  assessment: Assessment;
  selected: boolean;
  onToggle: (id: string) => void;
}

export function AssessmentCard({
  assessment,
  selected,
  onToggle,
}: AssessmentCardProps) {
  return (
    <button
      type="button"
      onClick={() => onToggle(assessment.id)}
      className="w-full text-left"
    >
      <Card
        className={cn(
          "flex h-full flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md",
          selected && "ring-2 ring-primary/25 border-primary/50 shadow-md",
        )}
      >
        <CardHeader className="gap-3">
          {/* Tags row + selection indicator */}
          <div className="flex items-start justify-between gap-3">
            {/* Tags */}
            <div className="flex flex-wrap gap-1.5">
              {assessment.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-secondary/70 px-2.5 py-0.5 text-[11px] font-medium text-secondary-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Selection indicator */}
            {selected ? (
              <CheckCircle2
                className="mt-0.5 size-5 shrink-0 text-primary"
                strokeWidth={2.5}
              />
            ) : (
              <span className="mt-0.5 flex size-5 shrink-0 rounded-full border-2 border-border transition-colors group-hover:border-primary/40" />
            )}
          </div>

          {/* Title */}
          <CardTitle className="text-base leading-snug">
            {assessment.title}
          </CardTitle>

          {/* Description */}
          <CardDescription className="line-clamp-2 leading-relaxed">
            {assessment.description}
          </CardDescription>
        </CardHeader>

        {/* Stats */}
        <CardContent className="mt-auto grid grid-cols-3 gap-2">
          <div className="rounded-lg border border-border bg-muted/40 p-3">
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              Questions
            </p>
            <p className="mt-1 text-sm font-semibold text-card-foreground">
              {assessment.questionCount}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-muted/40 p-3">
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              Duration
            </p>
            <p className="mt-1 text-sm font-semibold text-card-foreground">
              {assessment.durationMinutes} min
            </p>
          </div>
          <div className="rounded-lg border border-border bg-muted/40 p-3">
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              Complexity
            </p>
            <Badge
              variant={COMPLEXITY_VARIANT[assessment.complexity]}
              className="mt-1.5 text-[10px] py-0.5 px-2"
            >
              {COMPLEXITY_LABEL[assessment.complexity]}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </button>
  );
}
