"use client";

import { useMemo } from "react";
import { BookOpen, Plus, Save, Sparkles } from "lucide-react";

import { CreateQuestionBar } from "@/components/question-builder/create-question-bar";
import { PassageEditor } from "@/components/question-builder/passage-editor";
import { QuestionEditor } from "@/components/question-builder/question-editor";
import { QuestionSidebar } from "@/components/question-builder/question-sidebar";
import { useQuestionBuilderStore } from "@/store/question-builder.store";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Course } from "@/types/course.types";
import type { Level } from "@/types/level.types";
import type { Topic } from "@/types/topic.types";

export interface QuestionBuilderMapping {
  cId: number | null;
  lId: number | null;
  tId: number | null;
}

export interface QuestionBuilderProps {
  isEditMode: boolean;
  isPending: boolean;
  mapping: QuestionBuilderMapping;
  courses: Course[];
  levels: Level[];
  topics: Topic[];
  onMappingChange: (next: QuestionBuilderMapping) => void;
  onSubmit: () => void;
}

export function QuestionBuilder({
  isEditMode,
  isPending,
  mapping,
  courses,
  levels,
  topics,
  onMappingChange,
  onSubmit,
}: QuestionBuilderProps) {
  const items = useQuestionBuilderStore((s) => s.items);
  const selected = useQuestionBuilderStore((s) => s.selected);
  const addQuestion = useQuestionBuilderStore((s) => s.addQuestion);
  const addPassage = useQuestionBuilderStore((s) => s.addPassage);
  const addQuestionToPassage = useQuestionBuilderStore((s) => s.addQuestionToPassage);
  const updatePassage = useQuestionBuilderStore((s) => s.updatePassage);

  const standaloneQuestions = items
    .filter((i): i is Extract<(typeof items)[number], { kind: "QUESTION" }> => i.kind === "QUESTION")
    .map((i) => i.question);

  const passages = items
    .filter((i): i is Extract<(typeof items)[number], { kind: "PASSAGE" }> => i.kind === "PASSAGE")
    .map((i) => i.passage);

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

    // PASSAGE_QUESTION
    const p = passages.find((i) => i.id === selected.passageId);
    const qi = p?.questions.findIndex((i) => i.id === selected.questionId) ?? -1;
    const q = p?.questions[qi];
    return p && q ? <QuestionEditor question={q} passageId={p.id} index={qi} /> : null;
  }, [addQuestionToPassage, passages, selected, standaloneQuestions, updatePassage]);

  return (
    <div className="min-h-screen bg-[#f5f6f8] px-5 py-6 md:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-[1600px] gap-6">
        <QuestionSidebar />

        <div className="flex min-w-0 flex-1 flex-col gap-6">
          {/* Header toolbar */}
          <div className="flex flex-col gap-4 rounded-[28px] border border-white/70 bg-white/70 px-5 py-4 shadow-sm shadow-slate-200/40 backdrop-blur">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-col gap-1">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Question Editor
                </p>
                <h1 className="text-lg font-semibold text-slate-900">
                  {isEditMode ? "Update Content" : "New Content"}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full px-3"
                  onClick={() => addPassage()}
                >
                  <BookOpen data-icon="inline-start" />
                  Add Passage
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full px-3"
                  onClick={() => addQuestion("MCQ_SINGLE")}
                >
                  <Plus data-icon="inline-start" />
                  Add Question
                </Button>
                <Button
                  size="sm"
                  className="rounded-full px-3"
                  onClick={onSubmit}
                  disabled={isPending || items.length === 0}
                >
                  <Save data-icon="inline-start" />
                  {isPending ? "Saving…" : isEditMode ? "Update" : "Save"}
                </Button>
              </div>
            </div>

            {/* Taxonomy mapping strip */}
            <div className="flex flex-wrap items-end gap-3 rounded-[22px] border border-slate-200/80 bg-slate-50 px-4 py-3">
              <div className="min-w-[120px]">
                <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                  Mapping
                </p>
                <p className="text-xs text-slate-400">Course / Level / Topic</p>
              </div>

              <div className="min-w-[180px] flex-1">
                <p className="mb-1 text-xs font-medium text-slate-600">Course</p>
                <Select
                  value={mapping.cId?.toString() ?? "NONE"}
                  onValueChange={(v) =>
                    onMappingChange({ cId: v === "NONE" ? null : Number(v), lId: null, tId: null })
                  }
                >
                  <SelectTrigger className="h-10 border-none bg-white shadow-none">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="NONE">None</SelectItem>
                      {courses.map((c) => (
                        <SelectItem key={c.cId} value={c.cId.toString()}>
                          {c.courseDisplayName}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="min-w-[180px] flex-1">
                <p className="mb-1 text-xs font-medium text-slate-600">Level</p>
                <Select
                  value={mapping.lId?.toString() ?? "NONE"}
                  disabled={!mapping.cId}
                  onValueChange={(v) =>
                    onMappingChange({ cId: mapping.cId, lId: v === "NONE" ? null : Number(v), tId: null })
                  }
                >
                  <SelectTrigger className="h-10 border-none bg-white shadow-none">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="NONE">None</SelectItem>
                      {levels.map((l) => (
                        <SelectItem key={l.lId} value={l.lId.toString()}>
                          {l.levelDisplayName}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="min-w-[180px] flex-1">
                <p className="mb-1 text-xs font-medium text-slate-600">Topic</p>
                <Select
                  value={mapping.tId?.toString() ?? "NONE"}
                  disabled={!mapping.lId}
                  onValueChange={(v) =>
                    onMappingChange({ cId: mapping.cId, lId: mapping.lId, tId: v === "NONE" ? null : Number(v) })
                  }
                >
                  <SelectTrigger className="h-10 border-none bg-white shadow-none">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="NONE">None</SelectItem>
                      {topics.map((t) => (
                        <SelectItem key={t.tId} value={t.tId.toString()}>
                          {t.topicDisplayName}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Editor canvas */}
          <div className="flex flex-1 flex-col gap-6">
            {selectedContent ?? (
              <div className="flex min-h-[480px] items-center justify-center rounded-[28px] border border-dashed border-slate-200 bg-white text-sm text-slate-500">
                {isPending ? "Loading content…" : "Start by adding a question or a passage."}
              </div>
            )}

            <CreateQuestionBar
              actions={
                <>
                  <Button
                    variant="outline"
                    size="lg"
                    className="rounded-full px-6"
                    onClick={() => addPassage()}
                  >
                    <BookOpen data-icon="inline-start" />
                    Add Passage
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    className="rounded-full px-6"
                    onClick={() => addQuestion("MCQ_SINGLE")}
                  >
                    <Plus data-icon="inline-start" />
                    Add Question
                  </Button>
                  <Button size="lg" className="rounded-full px-6" disabled>
                    <Sparkles data-icon="inline-start" />
                    Create with AI
                  </Button>
                </>
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}
