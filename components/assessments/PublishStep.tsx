"use client";

import { Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
  return (
    <div className="mx-auto w-full max-w-4xl flex flex-col gap-5">

      {/* Review summary */}
      <Card className="shadow-sm">
        <CardHeader className="gap-1.5 pb-4">
          <CardTitle className="text-base font-semibold">Review</CardTitle>
          <CardDescription>Confirm details, breakdown, and release settings.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="border border-border bg-muted/40 p-3">
              <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Title</p>
              <p className="mt-1.5 text-sm font-medium">{setup.title || "Untitled assessment"}</p>
            </div>
            <div className="border border-border bg-muted/40 p-3">
              <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Type / Status</p>
              <p className="mt-1.5 text-sm font-medium">{setup.type} • {setup.status}</p>
            </div>
            <div className="border border-border bg-muted/40 p-3">
              <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Questions / Marks</p>
              <p className="mt-1.5 text-sm font-medium">{totalQuestions} questions • {totalMarks} marks</p>
            </div>
            <div className="border border-border bg-muted/40 p-3">
              <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Visibility</p>
              <p className="mt-1.5 text-sm font-medium">{setup.visibility}</p>
            </div>
          </div>

          <div className="border border-border p-4">
            <p className="text-sm font-semibold">Section Breakdown</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {section.name} • {section.type} • {totalQuestions} questions • {totalMarks} marks
            </p>
            {section.type === "OPTIONAL" && section.questionsToAttempt ? (
              <p className="mt-1 text-sm text-muted-foreground">
                Students attempt {section.questionsToAttempt} questions.
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {/* Configuration + Mappings */}
      <div className="grid gap-5 md:grid-cols-2">

        {/* Additional Configuration */}
        <Card className="shadow-sm">
          <CardHeader className="gap-1.5 pb-4">
            <CardTitle className="text-base font-semibold">Additional Configuration</CardTitle>
            <CardDescription>Type, visibility, and behaviour settings.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label className="text-xs font-medium text-muted-foreground">Test Type</Label>
                <Select
                  value={setup.type}
                  onValueChange={(v) => setSetup((s) => ({ ...s, type: v as typeof s.type }))}
                >
                  <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {(["PRACTICE", "MOCK", "SECTIONAL", "PREVIOUS_YEAR", "CUSTOM", "LIVE"] as const).map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs font-medium text-muted-foreground">Visibility</Label>
                <Select
                  value={setup.visibility}
                  onValueChange={(v) => setSetup((s) => ({ ...s, visibility: v as typeof s.visibility }))}
                >
                  <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {(["PUBLIC", "PREMIUM", "PRIVATE"] as const).map((v) => (
                        <SelectItem key={v} value={v}>{v}</SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs font-medium text-muted-foreground">Status</Label>
                <Select
                  value={setup.status}
                  onValueChange={(v) => setSetup((s) => ({ ...s, status: v as typeof s.status }))}
                >
                  <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {(["DRAFT", "REVIEW", "PUBLISHED", "ARCHIVED"] as const).map((s) => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              {(
                [
                  { key: "shuffleQuestions", label: "Shuffle Questions" },
                  { key: "shuffleOptions", label: "Shuffle Options" },
                  { key: "showResult", label: "Show Result" },
                  { key: "showSolution", label: "Show Solution" },
                  { key: "allowReview", label: "Allow Review" },
                  { key: "negativeMarking", label: "Negative Marking" },
                ] as Array<{ key: keyof SetupForm; label: string }>
              ).map(({ key, label }) => (
                <div key={key} className="flex items-center justify-between border border-border bg-muted/40 px-3 py-2">
                  <Label
                    className="cursor-pointer text-xs font-medium"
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

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label className="text-xs font-medium text-muted-foreground">Start Time (Optional)</Label>
                <Input
                  type="datetime-local"
                  className="mt-2"
                  value={setup.startTime}
                  onChange={(e) => setSetup((s) => ({ ...s, startTime: e.target.value }))}
                />
              </div>
              <div>
                <Label className="text-xs font-medium text-muted-foreground">End Time (Optional)</Label>
                <Input
                  type="datetime-local"
                  className="mt-2"
                  value={setup.endTime}
                  onChange={(e) => setSetup((s) => ({ ...s, endTime: e.target.value }))}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Mappings and Defaults */}
        <Card className="shadow-sm">
          <CardHeader className="gap-1.5 pb-4">
            <CardTitle className="text-base font-semibold">Mappings and Defaults</CardTitle>
            <CardDescription>Link this assessment to a course, level, or topic.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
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
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Select course" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="none">None</SelectItem>
                    {courses.map((c) => (
                      <SelectItem key={c.cId} value={String(c.cId)}>{c.courseName}</SelectItem>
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
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder={cId ? "Select level" : "Select a course first"} />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="none">None</SelectItem>
                    {levels.map((l) => (
                      <SelectItem key={l.lId} value={String(l.lId)}>{l.levelName}</SelectItem>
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
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder={lId ? "Select topic" : "Select a level first"} />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="none">None</SelectItem>
                    {topics.map((t) => (
                      <SelectItem key={t.tId} value={String(t.tId)}>{t.topicName}</SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <Separator />

            <div>
              <Label className="text-xs font-medium text-muted-foreground">Section Name</Label>
              <Input
                className="mt-2"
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
                <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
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
                <Label className="text-xs font-medium text-muted-foreground">Questions to Attempt</Label>
                <Input
                  type="number"
                  className="mt-2"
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
          </CardContent>
        </Card>
      </div>

      {/* Publish actions */}
      <div className="border-t border-border pt-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button
            type="button"
            variant="ghost"
            className="justify-start text-muted-foreground hover:text-destructive"
            onClick={onBack}
          >
            Back to Builder
          </Button>
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" onClick={() => onSubmit("ARCHIVED")} disabled={busy}>
              Archive
            </Button>
            <Button variant="outline" onClick={() => onSubmit("REVIEW")} disabled={busy}>
              Send for Review
            </Button>
            <Button variant="secondary" onClick={() => onSubmit("DRAFT")} disabled={busy}>
              <Save data-icon="inline-start" />
              Save Draft
            </Button>
            <Button onClick={() => onSubmit("PUBLISHED")} disabled={busy}>
              Publish
            </Button>
          </div>
        </div>
      </div>

    </div>
  );
}
