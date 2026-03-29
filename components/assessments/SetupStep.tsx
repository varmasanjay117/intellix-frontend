"use client";

import { useMemo } from "react";
import { Link2 } from "lucide-react";

import { Button } from "@/components/ui/button";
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
import { RichTextEditor } from "@/components/shared/RichTextEditor/RichTextEditor";
import type { SetupErrors, SetupForm } from "./types";

interface SetupStepProps {
  setup: SetupForm;
  setSetup: React.Dispatch<React.SetStateAction<SetupForm>>;
  setupErrors: SetupErrors;
  setSetupErrors: React.Dispatch<React.SetStateAction<SetupErrors>>;
  onNext: () => void;
  onSaveDraft: () => void;
  onCancel: () => void;
}

export function SetupStep({
  setup,
  setSetup,
  setupErrors,
  setSetupErrors,
  onNext,
  onSaveDraft,
  onCancel,
}: SetupStepProps) {
  const tagList = useMemo(
    () =>
      setup.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    [setup.tags],
  );

  const removeTag = (target: string) => {
    setSetup((curr) => ({
      ...curr,
      tags: curr.tags
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t && t !== target)
        .join(", "),
    }));
  };

  return (
    <div className="mx-auto w-full max-w-4xl flex flex-col gap-6 py-2">

      {/* ── Card 1: Core Details ───────────────────────────── */}
      <div className="clay-card overflow-hidden">
        <div className="flex items-center gap-3 border-b-[2.5px] border-primary-200 bg-primary-100 px-6 py-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground shadow-[0_4px_0_0_hsl(var(--primary-800))]">
            01
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">Core Details</p>
            <p className="text-xs text-muted-foreground">Title, duration and language</p>
          </div>
        </div>
        <div className="grid gap-5 p-6 md:grid-cols-2">
          <div className="md:col-span-2">
            <Label htmlFor="assessment-title" className="text-xs font-semibold text-muted-foreground">
              Assessment Title
            </Label>
            <Input
              id="assessment-title"
              className="clay-input mt-2"
              value={setup.title}
              onChange={(e) => {
                setSetup((s) => ({ ...s, title: e.target.value }));
                setSetupErrors((c) => ({ ...c, title: undefined }));
              }}
              placeholder="e.g., Advanced Macroeconomics — Spring 2024 Final"
            />
            {setupErrors.title ? (
              <p className="mt-1.5 text-xs text-destructive">{setupErrors.title}</p>
            ) : null}
          </div>
          <div>
            <Label htmlFor="assessment-duration" className="text-xs font-semibold text-muted-foreground">
              Duration (minutes)
            </Label>
            <div className="relative mt-2">
              <Input
                id="assessment-duration"
                type="number"
                className="clay-input pr-16"
                value={setup.duration}
                onChange={(e) => {
                  setSetup((s) => ({ ...s, duration: Number(e.target.value) || 0 }));
                  setSetupErrors((c) => ({ ...c, duration: undefined }));
                }}
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold tracking-widest text-primary-500">
                MINS
              </span>
            </div>
            {setupErrors.duration ? (
              <p className="mt-1.5 text-xs text-destructive">{setupErrors.duration}</p>
            ) : null}
          </div>
          <div>
            <Label htmlFor="assessment-language" className="text-xs font-semibold text-muted-foreground">
              Language
            </Label>
            <Select
              value={setup.language}
              onValueChange={(value) => {
                setSetup((s) => ({ ...s, language: value }));
                setSetupErrors((c) => ({ ...c, language: undefined }));
              }}
            >
              <SelectTrigger id="assessment-language" className="clay-input mt-2">
                <SelectValue placeholder="Select language" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="en-US">English (US)</SelectItem>
                  <SelectItem value="en-GB">English (UK)</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
            {setupErrors.language ? (
              <p className="mt-1.5 text-xs text-destructive">{setupErrors.language}</p>
            ) : null}
          </div>
        </div>
      </div>

      {/* ── Card 2: Instructions ───────────────────────────── */}
      <div className="clay-card-secondary overflow-hidden">
        <div className="flex items-center gap-3 border-b-[2.5px] border-secondary-200 bg-secondary-100 px-6 py-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary-600 text-xs font-bold text-white shadow-[0_4px_0_0_hsl(var(--secondary-800))]">
            02
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">Instructions</p>
            <p className="text-xs text-muted-foreground">Candidate guidance shown before the test begins</p>
          </div>
        </div>
        <div className="p-6">
          <Label className="text-xs font-semibold text-muted-foreground">
            Assessment Instructions
          </Label>
          <RichTextEditor
            value={setup.instructions}
            onChange={(value) => {
              setSetup((s) => ({ ...s, instructions: value }));
              setSetupErrors((c) => ({ ...c, instructions: undefined }));
            }}
            placeholder="Enter detailed candidate instructions..."
            minHeight={220}
            className="mt-2"
          />
          {setupErrors.instructions ? (
            <p className="mt-1.5 text-xs text-destructive">{setupErrors.instructions}</p>
          ) : null}
        </div>
      </div>

      {/* ── Card 3: Metrics ────────────────────────────────── */}
      <div className="clay-card-success overflow-hidden">
        <div className="flex items-center gap-3 border-b-[2.5px] border-success-200 bg-success-100 px-6 py-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-success-600 text-xs font-bold text-white shadow-[0_4px_0_0_hsl(var(--success-800))]">
            03
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">Assessment Metrics</p>
            <p className="text-xs text-muted-foreground">Scoring and attempt configuration</p>
          </div>
        </div>
        <div className="grid gap-5 p-6 md:grid-cols-2">
          <div>
            <Label htmlFor="assessment-total-marks" className="text-xs font-semibold text-muted-foreground">
              Total Marks
            </Label>
            <Input
              id="assessment-total-marks"
              type="number"
              className="clay-input mt-2"
              value={setup.totalMarks ?? ""}
              onChange={(e) => {
                setSetup((s) => ({ ...s, totalMarks: e.target.value ? Number(e.target.value) : null }));
                setSetupErrors((c) => ({ ...c, totalMarks: undefined }));
              }}
              placeholder="e.g. 100"
            />
            {setupErrors.totalMarks ? (
              <p className="mt-1.5 text-xs text-destructive">{setupErrors.totalMarks}</p>
            ) : null}
          </div>
          <div>
            <Label htmlFor="assessment-max-attempts" className="text-xs font-semibold text-muted-foreground">
              Max Attempts
            </Label>
            <Input
              id="assessment-max-attempts"
              type="number"
              className="clay-input mt-2"
              value={setup.maxAttempts}
              onChange={(e) => {
                setSetup((s) => ({ ...s, maxAttempts: Number(e.target.value) || 1 }));
                setSetupErrors((c) => ({ ...c, maxAttempts: undefined }));
              }}
              placeholder="e.g. 1"
            />
            {setupErrors.maxAttempts ? (
              <p className="mt-1.5 text-xs text-destructive">{setupErrors.maxAttempts}</p>
            ) : null}
          </div>
        </div>
      </div>

      {/* ── Card 4: Media & Tags ───────────────────────────── */}
      <div className="clay-card-warning overflow-hidden">
        <div className="flex items-center gap-3 border-b-[2.5px] border-warning-200 bg-warning-100 px-6 py-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-warning-600 text-xs font-bold text-white shadow-[0_4px_0_0_hsl(var(--warning-800))]">
            04
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">Media &amp; Tags</p>
            <p className="text-xs text-muted-foreground">Optional intro video and discovery tags</p>
          </div>
        </div>
        <div className="space-y-5 p-6">
          <div>
            <Label htmlFor="assessment-video-url" className="text-xs font-semibold text-muted-foreground">
              Intro Video Link
              <span className="ml-1.5 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                Optional
              </span>
            </Label>
            <div className="relative mt-2">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                <Link2 className="size-4" />
              </span>
              <Input
                id="assessment-video-url"
                className="clay-input pl-9"
                value={setup.videoUrl}
                onChange={(e) => {
                  setSetup((s) => ({ ...s, videoUrl: e.target.value }));
                  setSetupErrors((c) => ({ ...c, videoUrl: undefined }));
                }}
                placeholder="YouTube / Vimeo URL"
              />
            </div>
            {setupErrors.videoUrl ? (
              <p className="mt-1.5 text-xs text-destructive">{setupErrors.videoUrl}</p>
            ) : null}
            {setup.videoUrl ? (
              <button
                type="button"
                className="mt-2 cursor-pointer text-xs text-muted-foreground underline-offset-2 transition-colors hover:text-destructive hover:underline"
                onClick={() => {
                  setSetup((s) => ({ ...s, videoUrl: "" }));
                  setSetupErrors((c) => ({ ...c, videoUrl: undefined }));
                }}
              >
                Remove video
              </button>
            ) : null}
          </div>

          <div>
            <Label htmlFor="assessment-tags" className="text-xs font-semibold text-muted-foreground">
              Tags
              <span className="ml-1.5 text-[10px] font-normal text-muted-foreground">(comma-separated)</span>
            </Label>
            <Input
              id="assessment-tags"
              className="clay-input mt-2"
              value={setup.tags}
              onChange={(e) => setSetup((s) => ({ ...s, tags: e.target.value }))}
              placeholder="e.g. midterm, economics, spring-2024"
            />
            {tagList.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {tagList.map((tag) => (
                  <span
                    key={tag}
                    className="flex items-center gap-1.5 rounded-full border-2 border-warning-200 bg-warning-100 px-3 py-1 text-xs font-semibold text-warning-700 shadow-[0_3px_0_0_hsl(var(--warning-200))]"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full text-warning-500 transition-colors hover:bg-warning-200 hover:text-warning-800"
                      aria-label={`Remove tag ${tag}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* ── Action Bar ─────────────────────────────────────── */}
      <div className="flex flex-col gap-3 rounded-[1.25rem] border-[2.5px] border-primary-200 bg-primary-100 px-6 py-4 shadow-[0_4px_0_0_hsl(var(--primary-200))] sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="ghost"
          className="cursor-pointer justify-start rounded-xl text-muted-foreground hover:text-destructive"
          onClick={onCancel}
        >
          Cancel
        </Button>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            variant="secondary"
            className="clay-btn-secondary cursor-pointer"
            onClick={onSaveDraft}
          >
            Save as Draft
          </Button>
          <Button
            type="button"
            className="clay-btn-primary cursor-pointer"
            onClick={onNext}
          >
            Next: Build Questions
          </Button>
        </div>
      </div>

    </div>
  );
}
