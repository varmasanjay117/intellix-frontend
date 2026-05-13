"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Search } from "lucide-react";

import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth.store";
import {
  useDashboardOverview,
  useDashboardTodayActivity,
  useDashboardUserReport,
} from "@/services/dashboard.service";
import { useGetUserPoints } from "@/services/user.service";
import { PointsOverview } from "./points-overview";

function OverviewCardsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <Card key={index} className="border-border/60 shadow-xs">
          <CardContent className="space-y-3 p-5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-8 w-20" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function ActivitySkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {Array.from({ length: 2 }).map((_, index) => (
        <Card key={index} className="border-border/60 shadow-xs">
          <CardContent className="space-y-3 p-5">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-3 w-36" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function UserReportSkeleton() {
  return (
    <Card className="border-border/60 shadow-xs">
      <CardHeader className="pb-3">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-64" />
      </CardHeader>
      <CardContent className="space-y-3">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
      </CardContent>
    </Card>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  const overviewQuery = useDashboardOverview();
  const activityQuery = useDashboardTodayActivity();
  const pointsQuery = useGetUserPoints(user?.id ?? "");

  const isAdmin = useMemo(() => {
    const roleName = overviewQuery.data?.role ?? user?.roleName ?? "";
    return roleName.toLowerCase() === "admin";
  }, [overviewQuery.data?.role, user?.roleName]);

  const userReportQuery = useDashboardUserReport(
    {
      page,
      limit: 10,
      q: deferredQuery,
    },
    isAdmin,
  );

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Dashboard"
        description="A concise operational view of content, assessments, and user activity."
      />

      <section className="space-y-4">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-muted-foreground">
            Overview
          </p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight">
            System snapshot
          </h2>
        </div>

        {overviewQuery.isLoading ? (
          <OverviewCardsSkeleton />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {(overviewQuery.data?.cards ?? []).map((card) => (
              <Card key={card.key} className="border-border/60 shadow-xs">
                <CardContent className="p-5">
                  <p className="text-xs font-medium tracking-wide text-muted-foreground">
                    {card.label}
                  </p>
                  <p className="mt-3 text-3xl font-semibold tracking-tight">
                    {card.value}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-muted-foreground">
            Daily Activity
          </p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight">
            Today&apos;s creation flow
          </h2>
        </div>

        {activityQuery.isLoading ? (
          <ActivitySkeleton />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="border-border/60 shadow-xs">
              <CardContent className="p-5">
                <p className="text-xs font-medium tracking-wide text-muted-foreground">
                  Questions Created Today
                </p>
                <p className="mt-3 text-3xl font-semibold tracking-tight">
                  {activityQuery.data?.questionsToday ?? 0}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Includes all questions authored since midnight.
                </p>
              </CardContent>
            </Card>
            <Card className="border-border/60 shadow-xs">
              <CardContent className="p-5">
                <p className="text-xs font-medium tracking-wide text-muted-foreground">
                  Assessments Created Today
                </p>
                <p className="mt-3 text-3xl font-semibold tracking-tight">
                  {activityQuery.data?.assessmentsToday ?? 0}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Fresh tests authored today across the platform scope.
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </section>

      <PointsOverview
        data={pointsQuery.data}
        isLoading={pointsQuery.isLoading}
      />

      {isAdmin ? (
        <section className="space-y-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-wide text-muted-foreground">
                User Report
              </p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight">
                Contribution by user
              </h2>
            </div>

            <div className="relative w-full md:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => {
                  setPage(1);
                  setQuery(event.target.value);
                }}
                placeholder="Search users"
                className="pl-9"
              />
            </div>
          </div>

          {userReportQuery.isLoading ? (
            <UserReportSkeleton />
          ) : (
            <Card className="border-border/60 shadow-xs">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold">
                  User report table
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Questions</TableHead>
                      <TableHead>Courses</TableHead>
                      <TableHead>Levels</TableHead>
                      <TableHead>Assessments</TableHead>
                      <TableHead>Joined</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(userReportQuery.data?.data ?? []).map((row) => (
                      <TableRow key={row.id}>
                        <TableCell>
                          <div className="min-w-0">
                            <p className="truncate font-medium">{row.name}</p>
                            <p className="truncate text-sm text-muted-foreground">
                              {row.email}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="capitalize">{row.roleName}</TableCell>
                        <TableCell>{row.questionCount}</TableCell>
                        <TableCell>{row.courseCount}</TableCell>
                        <TableCell>{row.levelCount}</TableCell>
                        <TableCell>{row.assessmentCount}</TableCell>
                        <TableCell>{formatDate(row.createdAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    Page {userReportQuery.data?.pagination.page ?? 1} of{" "}
                    {userReportQuery.data?.pagination.totalPages ?? 1}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={!userReportQuery.data?.pagination.hasPrev}
                      onClick={() => setPage((current) => Math.max(1, current - 1))}
                    >
                      Back
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={!userReportQuery.data?.pagination.hasNext}
                      onClick={() => setPage((current) => current + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </section>
      ) : null}
    </div>
  );
}
