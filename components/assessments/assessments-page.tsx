"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Grid2X2, List, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

function AssessmentCard({
  test,
  onDelete,
}: {
  test: TestListItem;
  onDelete: (testId: number) => void;
}) {
  return (
    <Card className="transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <CardHeader className="gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <Badge variant={statusVariant(test.status)}>{test.status}</Badge>
            <CardTitle>{test.title}</CardTitle>
            <CardDescription>
              {test.type} • {test.visibility}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-lg border border-border bg-muted/40 p-3">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Duration
            </p>
            <p className="mt-1 font-medium">{test.duration} min</p>
          </div>
          <div className="rounded-lg border border-border bg-muted/40 p-3">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Questions
            </p>
            <p className="mt-1 font-medium">{test.totalQuestions}</p>
          </div>
          <div className="rounded-lg border border-border bg-muted/40 p-3">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Marks
            </p>
            <p className="mt-1 font-medium">{test.totalMarks}</p>
          </div>
          <div className="rounded-lg border border-border bg-muted/40 p-3">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Created
            </p>
            <p className="mt-1 font-medium">{formatDate(test.createdAt)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild size="sm" className="flex-1">
            <Link
              href={`/assessments/add-update?testId=${test.testId}&mode=update`}
            >
              <Pencil data-icon="inline-start" />
              Edit
            </Link>
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => onDelete(test.testId)}
          >
            <Trash2 />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function AssessmentsPage() {
  const [q, setQ] = useState("");
  const [type, setType] = useState<TestType | "ALL">("ALL");
  const [status, setStatus] = useState<TestStatus | "ALL">("ALL");
  const [visibility, setVisibility] = useState<TestVisibility | "ALL">("ALL");
  const [page, setPage] = useState(1);
  const [view, setView] = useState<"grid" | "list">("grid");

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
    <div className="page-shell flex flex-col gap-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-sm font-medium text-primary">Assessments</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">
              Create and manage tests
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Setup metadata, compose questions and passages, and control
              publish state from one flow.
            </p>
          </div>
          <Button asChild>
            <Link href="/assessments/add-update">
              <Plus data-icon="inline-start" />
              Create Assessment
            </Link>
          </Button>
        </div>

        <div className="grid gap-3 md:grid-cols-[1.5fr_repeat(3,minmax(0,0.8fr))_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(event) => {
                setPage(1);
                setQ(event.target.value);
              }}
              placeholder="Search assessments"
              className="pl-9"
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
          <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 p-1">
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
      </div>

      {view === "grid" ? (
        <div className="grid gap-4 xl:grid-cols-3">
          {(testsQuery.data?.data ?? []).map((test) => (
            <AssessmentCard
              key={test.testId}
              test={test}
              onDelete={handleDelete}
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
                  <div className="flex justify-end gap-2">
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
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <div className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 text-sm shadow-sm">
        <p className="text-muted-foreground">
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
    </div>
  );
}
