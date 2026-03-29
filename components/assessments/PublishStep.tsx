"use client";

import { useState } from "react";
import { ArrowLeft, CalendarClock, CheckCircle2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import type { Course } from "@/types/course.types";
import type { Level } from "@/types/level.types";
import type { Topic } from "@/types/topic.types";
import type { SectionType, TestStatus } from "@/types/test.types";
import type { SectionForm, SetupForm } from "./types";

interface PublishStepProps {
  setup: SetupForm;
  setSetup: React.Dispatch<React.SetStateAction<SetupForm>>;
  section: SectionForm;
  setSection: React.Dispatch<React.SetStateAction<SectionForm>>;
  cId: number | null;
  setCId: React.Dispatch<React.SetStateAction<number | null>>;
  lId: number | null;
  setLId: React.Dispatch<React.SetStateAction<number | null>>;
  tId: number | null;
  setTId: React.Dispatch<React.SetStateAction<number | null>>;
  totalQuestions: number;
  totalMarks: number;
  busy: boolean;
  courses: Course[];
  levels: Level[];
  topics: Topic[];
  onBack: () => void;
  onSubmit: (status: TestStatus) => void;
}

const TOGGLE_ROWS: Array<{ key: keyof SetupForm; label: string; col: "left" | "right" }> = [
  { key: "shuffleQuestions", label: "Shuffle Questions", col: "left" },
  { key: "showSolution", label: "Show Solution after Test", col: "right" },
  { key: "shuffleOptions", label: "Shuffle Options", col: "left" },
  { key: "allowReview", label: "Allow Review Toggles", col: "right" },
  { key: "showResult", label: "Show Result Immediately", col: "left" },
];

export function PublishStep({
  setup,
  setSetup,
  section,
  setSection,
  cId,
  setCId,
  lId,
  setLId,
  tId,
  setTId,
  totalQuestions,
  totalMarks,
  busy,
  courses,
  levels,
  topics,
  onBack,
  onSubmit,
}: PublishStepProps) {
  const [confirmed, setConfirmed] = useState(false);

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Hero */}
      <div className="shrink-0 border-b border-border/60 bg-muted/20 px-8 py-6 text-center">
        <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-primary shadow-md">
          <CheckCircle2 className="size-6 text-primary-foreground" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Almost Ready!</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Final Review &amp; Comprehensive Configuration Hub
        </p>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto grid max-w-5xl gap-8 px-8 py-8 lg:grid-cols-[1fr_320px]">

          {/* ── Left column ── */}
          <div className="space-y-8">

            {/* Assessment Summary */}
            <section>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                General Overview
              </p>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Assessment Summary</h2>
                <Badge className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                  {setup.status === "DRAFT" ? "ACTIVE DRAFT" : setup.status}
                </Badge>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-border/60 bg-card p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                    Title
                  </p>
                  <p className="mt-2 text-sm font-semibold leading-snug">
                    {setup.title || "Untitled Assessment"}
                  </p>
                </div>
                <div className="rounded-xl border border-border/60 bg-card p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                    Duration
                  </p>
                  <p className="mt-2 text-sm font-semibold">{setup.duration} Minutes</p>
                </div>
                <div className="rounded-xl border border-border/60 bg-card p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                    Visibility
                  </p>
                  <p className="mt-2 text-sm font-semibold">{setup.visibility}</p>
                </div>
              </div>
            </section>

            {/* Section Breakdown */}
            <section>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                Content Structure
              </p>
              <h2 className="mb-4 text-xl font-bold">Section Breakdown</h2>
              <div className="rounded-xl border border-border/60 bg-card p-4">
                <div className="flex items-center gap-4">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold text-muted-foreground">
                    01
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold">{section.name || "Main Section"}</p>
                    <p className="text-xs text-muted-foreground">
                      {section.type === "FIXED" ? "FIXED SECTION" : "OPTIONAL POOL"} •{" "}
                      {totalQuestions} Question{totalQuestions !== 1 ? "s" : ""}
                      {section.type === "OPTIONAL" && section.questionsToAttempt
                        ? ` • ${section.questionsToAttempt}/${totalQuestions} to attempt`
                        : ""}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-sm">{totalMarks} Marks</p>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Auto-Graded
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Integrity & Review Settings */}
            <section>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                Behavioral Logic
              </p>
              <h2 className="mb-4 text-xl font-bold">Integrity &amp; Review Settings</h2>
              <div className="grid grid-cols-2 gap-3">
                {TOGGLE_ROWS.map(({ key, label }) => (
                  <div
                    key={key}
                    className="flex items-center justify-between rounded-xl border border-border/60 bg-card px-4 py-3"
                  >
                    <Label
                      className="cursor-pointer text-sm font-medium"
                      onClick={() => setSetup((s) => ({ ...s, [key]: !s[key] }))}
                    >
                      {label}
                    </Label>
                    <Switch
                      checked={setup[key] as boolean}
                      onCheckedChange={(checked) => setSetup((s) => ({ ...s, [key]: checked }))}
                    />
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* ── Right column ── */}
          <div className="space-y-8">

            {/* Status & Lifecycle */}
            <section>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                Publishing Hub
              </p>
              <h2 className="mb-4 text-xl font-bold">Status &amp; Lifecycle</h2>
              <div className="space-y-3">
                <div>
                  <Label className="text-xs font-medium text-muted-foreground">Test Type</Label>
                  <Select
                    value={setup.type}
                    onValueChange={(v) => setSetup((s) => ({ ...s, type: v as typeof s.type }))}
                  >
                    <SelectTrigger className="mt-1.5">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {(
                          ["PRACTICE", "MOCK", "SECTIONAL", "PREVIOUS_YEAR", "CUSTOM", "LIVE"] as const
                        ).map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-xs font-medium text-muted-foreground">Status</Label>
                  <Select
                    value={setup.status}
                    onValueChange={(v) =>
                      setSetup((s) => ({ ...s, status: v as typeof s.status }))
                    }
                  >
                    <SelectTrigger className="mt-1.5">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {(["DRAFT", "REVIEW", "PUBLISHED", "ARCHIVED"] as const).map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-xs font-medium text-muted-foreground">Visibility</Label>
                  <Select
                    value={setup.visibility}
                    onValueChange={(v) =>
                      setSetup((s) => ({ ...s, visibility: v as typeof s.visibility }))
                    }
                  >
                    <SelectTrigger className="mt-1.5">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {(["PUBLIC", "PREMIUM", "PRIVATE"] as const).map((v) => (
                          <SelectItem key={v} value={v}>
                            {v}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                {/* Live Event Window */}
                <div className="rounded-xl border border-border/60 bg-muted/30 p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <CalendarClock className="size-4 text-muted-foreground" />
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                      Live Event Window
                    </span>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                        Start Time
                      </Label>
                      <Input
                        type="datetime-local"
                        className="mt-1"
                        value={setup.startTime}
                        onChange={(e) => setSetup((s) => ({ ...s, startTime: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                        End Time
                      </Label>
                      <Input
                        type="datetime-local"
                        className="mt-1"
                        value={setup.endTime}
                        onChange={(e) => setSetup((s) => ({ ...s, endTime: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Taxonomy */}
            <section>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                Taxonomy
              </p>
              <h2 className="mb-4 text-xl font-bold">Mappings</h2>
              <div className="space-y-3">
                <div>
                  <Label className="text-xs font-medium text-muted-foreground">Course</Label>
                  <Select
                    value={cId ? String(cId) : "none"}
                    onValueChange={(v) => {
                      setCId(v === "none" ? null : Number(v));
                      setLId(null);
                      setTId(null);
                    }}
                  >
                    <SelectTrigger className="mt-1.5">
                      <SelectValue placeholder="Select course" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="none">None</SelectItem>
                        {courses.map((c) => (
                          <SelectItem key={c.cId} value={String(c.cId)}>
                            {c.courseName}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-xs font-medium text-muted-foreground">Level</Label>
                  <Select
                    value={lId ? String(lId) : "none"}
                    onValueChange={(v) => {
                      setLId(v === "none" ? null : Number(v));
                      setTId(null);
                    }}
                    disabled={!cId}
                  >
                    <SelectTrigger className="mt-1.5">
                      <SelectValue
                        placeholder={cId ? "Select level" : "Select a course first"}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="none">None</SelectItem>
                        {levels.map((l) => (
                          <SelectItem key={l.lId} value={String(l.lId)}>
                            {l.levelName}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-xs font-medium text-muted-foreground">Topic</Label>
                  <Select
                    value={tId ? String(tId) : "none"}
                    onValueChange={(v) => setTId(v === "none" ? null : Number(v))}
                    disabled={!lId}
                  >
                    <SelectTrigger className="mt-1.5">
                      <SelectValue
                        placeholder={lId ? "Select topic" : "Select a level first"}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="none">None</SelectItem>
                        {topics.map((t) => (
                          <SelectItem key={t.tId} value={String(t.tId)}>
                            {t.topicName}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                <div>
                  <Label className="text-xs font-medium text-muted-foreground">Section Name</Label>
                  <Input
                    className="mt-1.5"
                    value={section.name}
                    onChange={(e) => setSection((s) => ({ ...s, name: e.target.value }))}
                    placeholder="e.g. Main Section"
                  />
                </div>

                <div>
                  <Label className="text-xs font-medium text-muted-foreground">Section Type</Label>
                  <Select
                    value={section.type}
                    onValueChange={(v) => setSection((s) => ({ ...s, type: v as SectionType }))}
                  >
                    <SelectTrigger className="mt-1.5">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="FIXED">Fixed</SelectItem>
                        <SelectItem value="OPTIONAL">Optional</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                {section.type === "OPTIONAL" ? (
                  <div>
                    <Label className="text-xs font-medium text-muted-foreground">
                      Questions to Attempt
                    </Label>
                    <Input
                      type="number"
                      className="mt-1.5"
                      value={section.questionsToAttempt ?? ""}
                      onChange={(e) =>
                        setSection((s) => ({
                          ...s,
                          questionsToAttempt: e.target.value ? Number(e.target.value) : null,
                        }))
                      }
                    />
                  </div>
                ) : null}
              </div>
            </section>
          </div>
        </div>

        {/* Confirmation checkbox */}
        <div className="border-t border-border/60 px-8 py-5">
          <div className="mx-auto max-w-5xl">
            <div className="flex items-start gap-3 rounded-xl border border-border/60 bg-card p-4">
              <Checkbox
                id="publish-confirm"
                checked={confirmed}
                onCheckedChange={(v) => setConfirmed(!!v)}
                className="mt-0.5 shrink-0"
              />
              <Label
                htmlFor="publish-confirm"
                className="cursor-pointer text-sm leading-relaxed text-muted-foreground"
              >
                I have reviewed all assessment details, section weightage, and mapping parameters.
                I understand that publishing will make this content live for selected cohorts based
                on the scheduling provided.
              </Label>
            </div>
          </div>
        </div>
      </div>

      {/* Fixed bottom action bar */}
      <div className="shrink-0 border-t border-border/60 bg-background px-8 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Button variant="ghost" onClick={onBack} disabled={busy}>
            <ArrowLeft className="mr-1.5 size-4" />
            Back to Question Editor
          </Button>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              onClick={() => onSubmit("DRAFT")}
              disabled={busy}
              className="text-muted-foreground"
            >
              Discard Draft
            </Button>
            <Button variant="outline" onClick={() => onSubmit("REVIEW")} disabled={busy}>
              Send for Approval
            </Button>
            <Button onClick={() => onSubmit("PUBLISHED")} disabled={busy || !confirmed}>
              Confirm &amp; Publish Now
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
