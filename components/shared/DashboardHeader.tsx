"use client";

import { usePathname } from "next/navigation";
import { Breadcrumb, BreadcrumbItem } from "./Breadcrumb";
import { HugeiconsIcon } from "@hugeicons/react";
import { Notification03Icon, UserCircleIcon } from "@hugeicons/core-free-icons";
import { ThemeToggle } from "./ThemeToggle";

const SEGMENT_LABELS: Record<string, string> = {
  courses: "Courses",
  levels: "Levels",
  topics: "Topics",
  dashboard: "Dashboard",
  leaderboard: "Leaderboard",
  settings: "Settings",
};

function generateBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const allSegments = pathname.split("/").filter((s) => s && s !== "dashboard");

  if (allSegments.length === 0) return [];

  let cumulativePath = "";
  const labeledSegments: { label: string; path: string }[] = [];

  for (const segment of allSegments) {
    cumulativePath += `/${segment}`;
    if (!/^\d+$/.test(segment)) {
      const label = SEGMENT_LABELS[segment] ?? segment;
      labeledSegments.push({ label, path: cumulativePath });
    }
  }

  return labeledSegments.map(({ label, path }, i) => {
    const isLast = i === labeledSegments.length - 1;
    return isLast ? { label } : { label, href: path };
  });
}

function getPageTitle(pathname: string): string {
  if (pathname === "/dashboard") return "Dashboard";
  const segments = pathname.split("/").filter(Boolean);
  for (let i = segments.length - 1; i >= 0; i--) {
    if (!/^\d+$/.test(segments[i])) {
      return SEGMENT_LABELS[segments[i]] ?? segments[i];
    }
  }
  return "Dashboard";
}

export function DashboardHeader() {
  const pathname = usePathname();
  const breadcrumbs = generateBreadcrumbs(pathname);
  const title = getPageTitle(pathname);

  return (
    <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-border bg-card px-6 lg:px-8">
      {/* Left: title + breadcrumb */}
      <div className="flex flex-col justify-center gap-0.5">
        <h1 className="text-sm font-semibold text-foreground leading-none tracking-tight">{title}</h1>
        {breadcrumbs.length > 1 && (
          <div className="text-xs">
            <Breadcrumb items={breadcrumbs} />
          </div>
        )}
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-1">
        <ThemeToggle />
        <button className="relative flex h-8 w-8 cursor-pointer items-center justify-center text-muted-foreground hover:bg-accent hover:text-foreground transition-colors">
          <HugeiconsIcon icon={Notification03Icon} size={17} />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 bg-primary" />
        </button>
        <button className="flex h-8 w-8 cursor-pointer items-center justify-center text-muted-foreground hover:bg-accent hover:text-foreground transition-colors">
          <HugeiconsIcon icon={UserCircleIcon} size={17} />
        </button>
      </div>
    </header>
  );
}
