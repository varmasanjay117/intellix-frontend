"use client";

import { Sparkles, TrendingDown, TrendingUp } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UserPoints } from "@/types/user.types";

interface PointsOverviewProps {
  data?: UserPoints;
  isLoading: boolean;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function PointsOverviewSkeleton() {
  return (
    <section className="space-y-4">
      <div className="max-w-2xl">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="mt-2 h-6 w-52" />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card key={index} className="border-border/60 shadow-xs">
            <CardContent className="space-y-3 p-5">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-8 w-20" />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-border/60 shadow-xs">
        <CardHeader className="pb-3">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </CardContent>
      </Card>
    </section>
  );
}

export function PointsOverview({ data, isLoading }: PointsOverviewProps) {
  if (isLoading) {
    return <PointsOverviewSkeleton />;
  }

  const transactions = data?.transactions ?? [];
  const positiveCount = transactions.filter((item) => item.points_awarded > 0).length;
  const negativeCount = transactions.filter((item) => item.points_awarded < 0).length;

  return (
    <section className="space-y-4">
      <div className="max-w-2xl">
        <p className="text-xs font-medium tracking-wide text-muted-foreground">
          Rewards
        </p>
        <h2 className="mt-1 text-lg font-semibold tracking-tight">
          Points and history
        </h2>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-border/60 bg-gradient-to-br from-emerald-50 via-white to-cyan-50 shadow-xs">
          <CardContent className="flex items-start justify-between p-5">
            <div>
              <p className="text-xs font-medium tracking-wide text-muted-foreground">
                Total Points
              </p>
              <p className="mt-3 text-4xl font-semibold tracking-tight text-foreground">
                {data?.points ?? 0}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <Sparkles className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-xs">
          <CardContent className="flex items-start justify-between p-5">
            <div>
              <p className="text-xs font-medium tracking-wide text-muted-foreground">
                Correct Answers Rewarded
              </p>
              <p className="mt-3 text-3xl font-semibold tracking-tight">
                {positiveCount}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <TrendingUp className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-xs">
          <CardContent className="flex items-start justify-between p-5">
            <div>
              <p className="text-xs font-medium tracking-wide text-muted-foreground">
                Wrong Answers Penalized
              </p>
              <p className="mt-3 text-3xl font-semibold tracking-tight">
                {negativeCount}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <TrendingDown className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/60 shadow-xs">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">
            Transaction history
          </CardTitle>
          <CardDescription>
            Every reward and penalty applied to your quiz attempts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-10 text-center">
              <p className="text-sm font-medium text-foreground">
                No point transactions yet
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Complete a quiz attempt to start building your history.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Question</TableHead>
                  <TableHead className="text-right">Points Awarded</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(transaction.created_at)}
                    </TableCell>
                    <TableCell>
                      <span className="font-medium text-foreground">
                        {transaction.question_code}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span
                        className={
                          transaction.points_awarded >= 0
                            ? "font-semibold text-emerald-700"
                            : "font-semibold text-rose-700"
                        }
                      >
                        {transaction.points_awarded > 0 ? "+" : ""}
                        {transaction.points_awarded}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
