"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Eye, Grid2X2, List, Pencil, Plus, Search, Share2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDeleteTest, useGetTests } from "@/services/test.service";
import type {
  TestListItem,
  TestStatus,
  TestType,
  TestVisibility,
} from "@/types/test.types";
import { AssessmentPreviewModal } from "@/components/assessments/AssessmentPreviewModal";

const typeOptions: Array<TestType | "ALL"> = [
  "ALL",
  "PRACTICE",
  "MOCK",
  "SECTIONAL",
  "PREVIOUS_YEAR",
  "CUSTOM",
  "LIVE",
];

const statusOptions: Array<TestStatus | "ALL"> = [
  "ALL",
  "DRAFT",
  "REVIEW",
  "PUBLISHED",
  "ARCHIVED",
];

const visibilityOptions: Array<TestVisibility | "ALL"> = [
  "ALL",
  "PUBLIC",
  "PREMIUM",
  "PRIVATE",
];

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function statusVariant(status: TestStatus) {
  if (status === "PUBLISHED") return "success";
  if (status === "REVIEW") return "warning";
  if (status === "ARCHIVED") return "secondary";
  return "default";
}

type Complexity = "low" | "medium" | "high";

function deriveComplexity(test: TestListItem): Complexity {
  if (test.totalQuestions <= 15) return "low";
  if (test.totalQuestions <= 25) return "medium";
  return "high";
}

function deriveTags(test: TestListItem): string[] {
  const typeTag = test.type.toLowerCase().replace(/_/g, " ");
  const visTag = test.visibility.toLowerCase();
  return [typeTag, visTag];
}

function complexityColor(level: Complexity) {
  if (level === "low") return "text-success-700";
  if (level === "medium") return "text-warning-700";
  return "text-danger-700";
}

function AssessmentCard({
  test,
  onDelete,
  onPreview,
}: {
  test: TestListItem;
  onDelete: (id: number) => void;
  onPreview: (id: number) => void;
}) {
  const complexity = deriveComplexity(test);
  const tags = deriveTags(test);
  const description =
    (test as TestListItem & { description?: string }).description ??
    `A ${complexity} complexity assessment with ${test.totalQuestions} questions covering ${tags[0]}.`;

  return (
    <div className="flex h-full flex-col border border-border bg-card p-4 shadow-sm transition-colors duration-200 hover:border-primary/25 hover:shadow-md">
      {/* Header row */}
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="flex flex-wrap gap-1">
          {tags.map((tag) => (
            <span
              key={tag}
              className="bg-muted px-2 py-0.5 text-[11px] font-medium capitalize text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onPreview(test.testId)}
            className="flex h-7 w-7 cursor-pointer items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label={`Preview ${test.title}`}
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
          <Link
            href={`/assessments/add-update?testId=${test.testId}&mode=update`}
            className="flex h-7 w-7 cursor-pointer items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label={`Edit ${test.title}`}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => onDelete(test.testId)}
            className="flex h-7 w-7 cursor-pointer items-center justify-center text-muted-foreground transition-colors hover:bg-danger-100 hover:text-danger-700"
            aria-label={`Delete ${test.title}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
          {test.type === "LIVE" &&
            test.status === "PUBLISHED" &&
            test.visibility === "PUBLIC" && (
              <button
                type="button"
                onClick={() => {
                  const url = `${window.location.origin}/live-assessment/${test.testId}`;
                  navigator.clipboard
                    .writeText(url)
                    .then(() => toast.success("Live link copied to clipboard!"));
                }}
                className="flex h-7 w-7 cursor-pointer items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                aria-label={`Share ${test.title}`}
              >
                <Share2 className="h-3.5 w-3.5" />
              </button>
            )}
        </div>
      </div>

      {/* Title + description */}
      <div className="mb-4">
        <h3 className="mb-1 text-sm font-semibold leading-snug text-foreground">
          {test.title}
        </h3>
        <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
          {description}
        </p>
      </div>

      {/* Stats footer */}
      <div className="mt-auto grid grid-cols-3 gap-2 border-t border-border pt-3">
        <div>
          <p className="text-[10px] font-medium text-muted-foreground">Questions</p>
          <p className="mt-0.5 text-xs font-semibold text-foreground tabular-nums">
            {test.totalQuestions}
          </p>
        </div>
        <div>
          <p className="text-[10px] font-medium text-muted-foreground">Duration</p>
          <p className="mt-0.5 text-xs font-semibold text-foreground tabular-nums">
            {test.duration} min
          </p>
        </div>
        <div>
          <p className="text-[10px] font-medium text-muted-foreground">Complexity</p>
          <p className={`mt-0.5 text-xs font-semibold capitalize ${complexityColor(complexity)}`}>
            {complexity}
          </p>
        </div>
      </div>
    </div>
  );
}

export function AssessmentsPage() {
  const [q, setQ] = useState("");
  const [type, setType] = useState<TestType | "ALL">("ALL");
  const [status, setStatus] = useState<TestStatus | "ALL">("ALL");
  const [visibility, setVisibility] = useState<TestVisibility | "ALL">("ALL");
  const [page, setPage] = useState(1);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [previewTestId, setPreviewTestId] = useState<number | null>(null);

  const query = useMemo(
    () => ({
      q: q.trim() || undefined,
      type: type === "ALL" ? undefined : type,
      status: status === "ALL" ? undefined : status,
      visibility: visibility === "ALL" ? undefined : visibility,
      page,
      limit: 12,
    }),
    [page, q, status, type, visibility],
  );

  const testsQuery = useGetTests(query);
  const deleteMutation = useDeleteTest();

  const handleDelete = async (testId: number) => {
    try {
      await deleteMutation.mutateAsync(testId);
      toast.success("Assessment deleted.");
    } catch (error) {
      toast.error(
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? "Failed to delete assessment.",
      );
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Page header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-base font-semibold tracking-tight text-foreground">Assessments</h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Create, manage and publish tests from one place.
          </p>
        </div>
        <Button asChild size="sm">
          <Link href="/assessments/add-update">
            <Plus data-icon="inline-start" />
            Create Assessment
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <div className="grid gap-2 md:grid-cols-[1.5fr_repeat(3,minmax(0,0.8fr))_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(event) => {
              setPage(1);
              setQ(event.target.value);
            }}
            placeholder="Search assessments…"
            className="pl-9 text-sm"
          />
        </div>
        <Select
          value={type}
          onValueChange={(value) => {
            setPage(1);
            setType(value as TestType | "ALL");
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {typeOptions.map((option) => (
                <SelectItem key={option} value={option}>
                  {option === "ALL" ? "All types" : option}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Select
          value={status}
          onValueChange={(value) => {
            setPage(1);
            setStatus(value as TestStatus | "ALL");
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {statusOptions.map((option) => (
                <SelectItem key={option} value={option}>
                  {option === "ALL" ? "All statuses" : option}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Select
          value={visibility}
          onValueChange={(value) => {
            setPage(1);
            setVisibility(value as TestVisibility | "ALL");
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Visibility" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {visibilityOptions.map((option) => (
                <SelectItem key={option} value={option}>
                  {option === "ALL" ? "All visibility" : option}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <div className="flex items-center gap-1 border border-border bg-muted/40 p-1">
          <Button
            variant={view === "grid" ? "secondary" : "ghost"}
            size="icon-sm"
            onClick={() => setView("grid")}
          >
            <Grid2X2 />
          </Button>
          <Button
            variant={view === "list" ? "secondary" : "ghost"}
            size="icon-sm"
            onClick={() => setView("list")}
          >
            <List />
          </Button>
        </div>
      </div>

      {/* Content */}
      {view === "grid" ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {(testsQuery.data?.data ?? []).map((test) => (
            <AssessmentCard
              key={test.testId}
              test={test}
              onDelete={handleDelete}
              onPreview={setPreviewTestId}
            />
          ))}
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Visibility</TableHead>
              <TableHead>Questions</TableHead>
              <TableHead>Marks</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(testsQuery.data?.data ?? []).map((test) => (
              <TableRow key={test.testId}>
                <TableCell className="font-medium">{test.title}</TableCell>
                <TableCell>{test.type}</TableCell>
                <TableCell>
                  <Badge variant={statusVariant(test.status)}>
                    {test.status}
                  </Badge>
                </TableCell>
                <TableCell>{test.visibility}</TableCell>
                <TableCell>{test.totalQuestions}</TableCell>
                <TableCell>{test.totalMarks}</TableCell>
                <TableCell>{formatDate(test.createdAt)}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1.5">
                    <Button
                      size="icon-sm"
                      variant="outline"
                      onClick={() => setPreviewTestId(test.testId)}
                      aria-label="Preview"
                    >
                      <Eye />
                    </Button>
                    <Button asChild size="sm" variant="outline">
                      <Link
                        href={`/assessments/add-update?testId=${test.testId}&mode=update`}
                      >
                        <Pencil data-icon="inline-start" />
                        Edit
                      </Link>
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="outline"
                      onClick={() => handleDelete(test.testId)}
                    >
                      <Trash2 />
                    </Button>
                    {test.type === "LIVE" &&
                      test.status === "PUBLISHED" &&
                      test.visibility === "PUBLIC" && (
                        <Button
                          size="icon-sm"
                          variant="outline"
                          onClick={() => {
                            const url = `${window.location.origin}/live-assessment/${test.testId}`;
                            navigator.clipboard
                              .writeText(url)
                              .then(() =>
                                toast.success("Live link copied to clipboard!"),
                              );
                          }}
                          aria-label="Share live assessment"
                        >
                          <Share2 />
                        </Button>
                      )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {/* Pagination */}
      <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
        <p>
          Page {testsQuery.data?.pagination.page ?? 1} of{" "}
          {testsQuery.data?.pagination.totalPages ?? 1}
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={!testsQuery.data?.pagination.hasPrev}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!testsQuery.data?.pagination.hasNext}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </Button>
        </div>
      </div>

      {/* Assessment Preview Modal */}
      <AssessmentPreviewModal
        testId={previewTestId}
        open={previewTestId !== null}
        onClose={() => setPreviewTestId(null)}
      />
    </div>
  );
}
