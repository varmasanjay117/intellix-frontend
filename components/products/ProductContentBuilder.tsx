"use client";

import { useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AddCircleIcon,
  Delete02Icon,
  ArrowDown01Icon,
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useGetProductDetail,
  useAddCourseToProduct,
  useRemoveCourseFromProduct,
  useAddLevelToProduct,
  useRemoveLevelFromProduct,
  useAddTopicToProduct,
  useRemoveTopicFromProduct,
  useAddTopicTest,
  useRemoveTopicTest,
} from "@/services/product.service";
import { useGetAllCourses } from "@/services/course.service";
import { useGetLevelsByCourse } from "@/services/level.service";
import { useGetTopicsByLevel } from "@/services/topic.service";
import { useGetTests } from "@/services/test.service";
import { ProductTopicTest } from "@/types/product.types";

interface ProductContentBuilderProps {
  prdId: number;
}

// ─── Add-Course row ───────────────────────────────────────────────────────────

function AddCourseRow({
  prdId,
  mappedCIds,
}: {
  prdId: number;
  mappedCIds: number[];
}) {
  const [selected, setSelected] = useState("");
  const { data: result } = useGetAllCourses(1, 100);
  const courses = result?.data ?? [];
  const available = courses.filter((c) => !mappedCIds.includes(c.cId));
  const addMutation = useAddCourseToProduct();

  const handleAdd = async () => {
    if (!selected) return;
    try {
      await addMutation.mutateAsync({ prdId, cId: Number(selected) });
      setSelected("");
      toast.success("Course added");
    } catch (err: unknown) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Failed to add course",
      );
    }
  };

  return (
    <div className="flex items-center gap-2 mt-2">
      <Select value={selected} onValueChange={setSelected}>
        <SelectTrigger className="h-8 w-56 text-xs">
          <SelectValue placeholder="Select course..." />
        </SelectTrigger>
        <SelectContent>
          {available.length === 0 ? (
            <SelectItem value="__none__" disabled>
              All courses added
            </SelectItem>
          ) : (
            available.map((c) => (
              <SelectItem key={c.cId} value={String(c.cId)}>
                {c.courseDisplayName}
              </SelectItem>
            ))
          )}
        </SelectContent>
      </Select>
      <Button
        size="sm"
        variant="outline"
        className="h-8 text-xs gap-1"
        disabled={!selected || addMutation.isPending}
        onClick={handleAdd}
      >
        <HugeiconsIcon icon={AddCircleIcon} className="size-3" />
        Add Course
      </Button>
    </div>
  );
}

// ─── Add-Level row ────────────────────────────────────────────────────────────

function AddLevelRow({
  prdId,
  cId,
  mappedLIds,
}: {
  prdId: number;
  cId: number;
  mappedLIds: number[];
}) {
  const [selected, setSelected] = useState("");
  const { data: result } = useGetLevelsByCourse(cId, 1, 100);
  const levels = result?.data ?? [];
  const available = levels.filter((l) => !mappedLIds.includes(l.lId));
  const addMutation = useAddLevelToProduct();

  const handleAdd = async () => {
    if (!selected) return;
    try {
      await addMutation.mutateAsync({ prdId, lId: Number(selected) });
      setSelected("");
      toast.success("Level added");
    } catch (err: unknown) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Failed to add level",
      );
    }
  };

  return (
    <div className="flex items-center gap-2 mt-1.5">
      <Select value={selected} onValueChange={setSelected}>
        <SelectTrigger className="h-7 w-48 text-xs">
          <SelectValue placeholder="Select level..." />
        </SelectTrigger>
        <SelectContent>
          {available.length === 0 ? (
            <SelectItem value="__none__" disabled>
              All levels added
            </SelectItem>
          ) : (
            available.map((l) => (
              <SelectItem key={l.lId} value={String(l.lId)}>
                {l.levelDisplayName}
              </SelectItem>
            ))
          )}
        </SelectContent>
      </Select>
      <Button
        size="sm"
        variant="ghost"
        className="h-7 text-xs gap-1 text-primary hover:text-primary"
        disabled={!selected || addMutation.isPending}
        onClick={handleAdd}
      >
        <HugeiconsIcon icon={AddCircleIcon} className="size-3" />
        Add Level
      </Button>
    </div>
  );
}

// ─── Add-Topic row ────────────────────────────────────────────────────────────

function AddTopicRow({
  prdId,
  lId,
  mappedTIds,
}: {
  prdId: number;
  lId: number;
  mappedTIds: number[];
}) {
  const [selected, setSelected] = useState("");
  const { data: result } = useGetTopicsByLevel(lId, 1, 100);
  const topicsList = result?.data ?? [];
  const available = topicsList.filter((t) => !mappedTIds.includes(t.tId));
  const addMutation = useAddTopicToProduct();

  const handleAdd = async () => {
    if (!selected) return;
    try {
      await addMutation.mutateAsync({ prdId, tId: Number(selected) });
      setSelected("");
      toast.success("Topic added");
    } catch (err: unknown) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Failed to add topic",
      );
    }
  };

  return (
    <div className="flex items-center gap-2 mt-1.5">
      <Select value={selected} onValueChange={setSelected}>
        <SelectTrigger className="h-7 w-44 text-xs">
          <SelectValue placeholder="Select topic..." />
        </SelectTrigger>
        <SelectContent>
          {available.length === 0 ? (
            <SelectItem value="__none__" disabled>
              All topics added
            </SelectItem>
          ) : (
            available.map((t) => (
              <SelectItem key={t.tId} value={String(t.tId)}>
                {t.topicDisplayName}
              </SelectItem>
            ))
          )}
        </SelectContent>
      </Select>
      <Button
        size="sm"
        variant="ghost"
        className="h-7 text-xs gap-1 text-primary hover:text-primary"
        disabled={!selected || addMutation.isPending}
        onClick={handleAdd}
      >
        <HugeiconsIcon icon={AddCircleIcon} className="size-3" />
        Add Topic
      </Button>
    </div>
  );
}

// ─── Add-Test row ─────────────────────────────────────────────────────────────

function AddTestRow({
  prdId,
  tId,
  existingTests,
}: {
  prdId: number;
  tId: number;
  existingTests: ProductTopicTest[];
}) {
  const [selected, setSelected] = useState("");
  const { data: result } = useGetTests({ page: 1, limit: 100, status: "PUBLISHED" });
  const testsList = result?.data ?? [];
  const mappedTestIds = existingTests.map((t) => t.testId);
  const available = testsList.filter((t) => !mappedTestIds.includes(t.testId));
  const addMutation = useAddTopicTest();

  const handleAdd = async () => {
    if (!selected) return;
    try {
      await addMutation.mutateAsync({ prdId, tId, testId: Number(selected) });
      setSelected("");
      toast.success("Test assigned");
    } catch (err: unknown) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Failed to assign test",
      );
    }
  };

  return (
    <div className="flex items-center gap-2 mt-1.5">
      <Select value={selected} onValueChange={setSelected}>
        <SelectTrigger className="h-7 w-52 text-xs">
          <SelectValue placeholder="Select test..." />
        </SelectTrigger>
        <SelectContent>
          {available.length === 0 ? (
            <SelectItem value="__none__" disabled>
              No published tests available
            </SelectItem>
          ) : (
            available.map((t) => (
              <SelectItem key={t.testId} value={String(t.testId)}>
                {t.title}
              </SelectItem>
            ))
          )}
        </SelectContent>
      </Select>
      <Button
        size="sm"
        variant="ghost"
        className="h-7 text-xs gap-1 text-primary hover:text-primary"
        disabled={!selected || addMutation.isPending}
        onClick={handleAdd}
      >
        <HugeiconsIcon icon={AddCircleIcon} className="size-3" />
        Assign Test
      </Button>
    </div>
  );
}

// ─── Main Builder ─────────────────────────────────────────────────────────────

export function ProductContentBuilder({ prdId }: ProductContentBuilderProps) {
  const { data: detail, isLoading } = useGetProductDetail(prdId);
  const [expandedCourses, setExpandedCourses] = useState<Set<number>>(
    new Set(),
  );
  const [expandedLevels, setExpandedLevels] = useState<Set<number>>(new Set());

  const removeCourse = useRemoveCourseFromProduct();
  const removeLevel = useRemoveLevelFromProduct();
  const removeTopic = useRemoveTopicFromProduct();
  const removeTest = useRemoveTopicTest();

  const toggleCourse = (cId: number) => {
    setExpandedCourses((prev) => {
      const next = new Set(prev);
      next.has(cId) ? next.delete(cId) : next.add(cId);
      return next;
    });
  };

  const toggleLevel = (lId: number) => {
    setExpandedLevels((prev) => {
      const next = new Set(prev);
      next.has(lId) ? next.delete(lId) : next.add(lId);
      return next;
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12 text-muted-foreground text-sm">
        Loading content...
      </div>
    );
  }

  if (!detail) return null;

  const mappedCIds = detail.courses.map((c) => c.cId);

  return (
    <div className="flex flex-col gap-2">
      {/* Course list */}
      {detail.courses.map((course) => {
        const isCourseExpanded = expandedCourses.has(course.cId);
        const mappedLIds = course.levels.map((l) => l.lId);

        return (
          <div
            key={course.cId}
            className="rounded-lg border border-border bg-card"
          >
            {/* Course header */}
            <div className="flex items-center justify-between px-4 py-3">
              <button
                onClick={() => toggleCourse(course.cId)}
                className="flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors"
              >
                <HugeiconsIcon
                  icon={isCourseExpanded ? ArrowDown01Icon : ArrowRight01Icon}
                  className="size-4 text-muted-foreground"
                />
                <span className="text-xs font-mono text-muted-foreground">
                  {course.courseId}
                </span>
                {course.courseDisplayName}
              </button>
              <button
                onClick={() =>
                  removeCourse
                    .mutateAsync({ mapId: course.mapId, prdId })
                    .then(() => toast.success("Course removed"))
                    .catch(() => toast.error("Failed to remove course"))
                }
                className="text-muted-foreground hover:text-destructive transition-colors p-1"
              >
                <HugeiconsIcon icon={Delete02Icon} className="size-4" />
              </button>
            </div>

            {/* Levels */}
            {isCourseExpanded && (
              <div className="border-t border-border px-4 pb-3 pt-2 flex flex-col gap-1">
                {course.levels.map((level) => {
                  const isLevelExpanded = expandedLevels.has(level.lId);
                  const mappedTIds = level.topics.map((t) => t.tId);

                  return (
                    <div
                      key={level.lId}
                      className="ml-4 rounded border border-border/60 bg-muted/30"
                    >
                      {/* Level header */}
                      <div className="flex items-center justify-between px-3 py-2">
                        <button
                          onClick={() => toggleLevel(level.lId)}
                          className="flex items-center gap-2 text-sm hover:text-primary transition-colors"
                        >
                          <HugeiconsIcon
                            icon={
                              isLevelExpanded
                                ? ArrowDown01Icon
                                : ArrowRight01Icon
                            }
                            className="size-3 text-muted-foreground"
                          />
                          <span className="text-xs font-mono text-muted-foreground">
                            {level.levelId}
                          </span>
                          {level.levelDisplayName}
                        </button>
                        <button
                          onClick={() =>
                            removeLevel
                              .mutateAsync({ mapId: level.mapId, prdId })
                              .then(() => toast.success("Level removed"))
                              .catch(() => toast.error("Failed to remove level"))
                          }
                          className="text-muted-foreground hover:text-destructive transition-colors p-1"
                        >
                          <HugeiconsIcon icon={Delete02Icon} className="size-3" />
                        </button>
                      </div>

                      {/* Topics */}
                      {isLevelExpanded && (
                        <div className="border-t border-border/60 px-3 pb-2 pt-1 flex flex-col gap-1">
                          {level.topics.map((topic) => (
                            <div
                              key={topic.tId}
                              className="ml-3 rounded border border-border/40 bg-background"
                            >
                              {/* Topic header */}
                              <div className="flex items-center justify-between px-3 py-2">
                                <div className="flex items-center gap-2 text-sm">
                                  <span className="text-xs font-mono text-muted-foreground">
                                    {topic.topicId}
                                  </span>
                                  {topic.topicDisplayName}
                                </div>
                                <button
                                  onClick={() =>
                                    removeTopic
                                      .mutateAsync({
                                        mapId: topic.mapId,
                                        prdId,
                                      })
                                      .then(() => toast.success("Topic removed"))
                                      .catch(() =>
                                        toast.error("Failed to remove topic"),
                                      )
                                  }
                                  className="text-muted-foreground hover:text-destructive transition-colors p-1"
                                >
                                  <HugeiconsIcon
                                    icon={Delete02Icon}
                                    className="size-3"
                                  />
                                </button>
                              </div>

                              {/* Tests */}
                              <div className="border-t border-border/40 px-3 pb-2 pt-1 flex flex-col gap-1">
                                {topic.tests.map((test) => (
                                  <div
                                    key={test.testId}
                                    className="flex items-center justify-between py-1 px-2 rounded bg-muted/40"
                                  >
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs font-mono text-muted-foreground">
                                        {test.testCode}
                                      </span>
                                      <span className="text-xs">{test.title}</span>
                                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary font-medium uppercase">
                                        {test.type}
                                      </span>
                                    </div>
                                    <button
                                      onClick={() =>
                                        removeTest
                                          .mutateAsync({
                                            mapId: test.mapId,
                                            prdId,
                                            tId: topic.tId,
                                          })
                                          .then(() =>
                                            toast.success("Test removed"),
                                          )
                                          .catch(() =>
                                            toast.error(
                                              "Failed to remove test",
                                            ),
                                          )
                                      }
                                      className="text-muted-foreground hover:text-destructive transition-colors p-1"
                                    >
                                      <HugeiconsIcon
                                        icon={Delete02Icon}
                                        className="size-3"
                                      />
                                    </button>
                                  </div>
                                ))}

                                {/* Add test */}
                                <AddTestRow
                                  prdId={prdId}
                                  tId={topic.tId}
                                  existingTests={topic.tests}
                                />
                              </div>
                            </div>
                          ))}

                          {/* Add topic */}
                          <AddTopicRow
                            prdId={prdId}
                            lId={level.lId}
                            mappedTIds={mappedTIds}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Add level */}
                <AddLevelRow
                  prdId={prdId}
                  cId={course.cId}
                  mappedLIds={mappedLIds}
                />
              </div>
            )}
          </div>
        );
      })}

      {/* Add course */}
      <AddCourseRow prdId={prdId} mappedCIds={mappedCIds} />
    </div>
  );
}
