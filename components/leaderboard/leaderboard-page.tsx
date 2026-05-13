"use client";

import { Medal, ShieldAlert, Star, Trophy } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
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
import { useAuthStore } from "@/store/auth.store";
import { useGetLeaderboard } from "@/services/user.service";
import { LeaderboardEntry } from "@/types/user.types";

const podiumStyles = [
  {
    ring: "border-amber-200 bg-gradient-to-br from-amber-50 via-white to-yellow-50",
    badge: "bg-amber-100 text-amber-800",
    iconWrap: "bg-amber-100 text-amber-700",
    icon: Trophy,
    label: "Gold",
  },
  {
    ring: "border-slate-200 bg-gradient-to-br from-slate-50 via-white to-zinc-50",
    badge: "bg-slate-100 text-slate-700",
    iconWrap: "bg-slate-100 text-slate-700",
    icon: Medal,
    label: "Silver",
  },
  {
    ring: "border-orange-200 bg-gradient-to-br from-orange-50 via-white to-amber-50",
    badge: "bg-orange-100 text-orange-700",
    iconWrap: "bg-orange-100 text-orange-700",
    icon: Star,
    label: "Bronze",
  },
];

function LeaderboardSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="space-y-2">
        <Skeleton className="h-7 w-44" />
        <Skeleton className="h-4 w-96" />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card key={index} className="border-border/60 shadow-xs">
            <CardContent className="space-y-3 p-5">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-7 w-32" />
              <Skeleton className="h-4 w-40" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="border-border/60 shadow-xs">
        <CardContent className="space-y-3 p-5">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </CardContent>
      </Card>
    </div>
  );
}

function PodiumCard({
  entry,
  index,
}: {
  entry: LeaderboardEntry;
  index: number;
}) {
  const style = podiumStyles[index];
  const Icon = style.icon;

  return (
    <Card className={`${style.ring} border shadow-xs`}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span
              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${style.badge}`}
            >
              #{entry.rank} {style.label}
            </span>
            <h3 className="mt-4 text-xl font-semibold tracking-tight text-foreground">
              {entry.username}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">{entry.email}</p>
          </div>
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-full ${style.iconWrap}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        </div>

        <div className="mt-6">
          <p className="text-xs font-medium tracking-wide text-muted-foreground">
            Total Points
          </p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            {entry.points}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export function LeaderboardPage() {
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.roleName?.toLowerCase() === "admin";
  const leaderboardQuery = useGetLeaderboard();

  if (!isAdmin) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Leaderboard"
          description="This page is available to administrators only."
        />
        <Card className="border-border/60 shadow-xs">
          <CardContent className="flex items-start gap-3 p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-amber-700">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <p className="font-medium text-foreground">Access restricted</p>
              <p className="mt-1 text-sm text-muted-foreground">
                You need an admin role to view the points leaderboard.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (leaderboardQuery.isLoading) {
    return <LeaderboardSkeleton />;
  }

  const entries = leaderboardQuery.data ?? [];
  const topThree = entries.slice(0, 3);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Leaderboard"
        description="See how users rank by cumulative reward points across quiz attempts."
      />

      {topThree.length > 0 ? (
        <section className="grid gap-4 lg:grid-cols-3">
          {topThree.map((entry, index) => (
            <PodiumCard key={entry.user_id} entry={entry} index={index} />
          ))}
        </section>
      ) : null}

      <Card className="border-border/60 shadow-xs">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">
            Full standings
          </CardTitle>
          <CardDescription>
            Users ordered by total points earned, including negative balances.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {entries.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-10 text-center">
              <p className="text-sm font-medium text-foreground">
                No leaderboard data yet
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Users will appear here after their points history is created.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rank</TableHead>
                  <TableHead>Username</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead className="text-right">Total Points</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.map((entry) => (
                  <TableRow
                    key={entry.user_id}
                    className={
                      entry.rank <= 3 ? "bg-amber-50/30 hover:bg-amber-50/50" : ""
                    }
                  >
                    <TableCell className="font-semibold text-foreground">
                      #{entry.rank}
                    </TableCell>
                    <TableCell className="font-medium text-foreground">
                      {entry.username}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {entry.email}
                    </TableCell>
                    <TableCell className="text-right">
                      <span
                        className={
                          entry.points >= 0
                            ? "font-semibold text-emerald-700"
                            : "font-semibold text-rose-700"
                        }
                      >
                        {entry.points}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
