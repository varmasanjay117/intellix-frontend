"use client";

import { usePathname } from "next/navigation";
import { Breadcrumb, BreadcrumbItem } from "./Breadcrumb";
import { HugeiconsIcon } from "@hugeicons/react";
import { Notification03Icon, UserCircleIcon } from "@hugeicons/core-free-icons";

const SEGMENT_LABELS: Record<string, string> = {
  courses: "Courses",
  levels: "Levels",
  topics: "Topics",
  dashboard: "Dashboard",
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
  // last non-numeric segment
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
    <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-gray-100 bg-white px-6 lg:px-8">
      {/* Left: title + breadcrumb */}
      <div className="flex flex-col justify-center gap-0.5">
        <h1 className="text-sm font-semibold text-gray-900 leading-none">{title}</h1>
        {breadcrumbs.length > 1 && (
          <div className="text-xs">
            <Breadcrumb items={breadcrumbs} />
          </div>
        )}
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-1">
        <button className="relative flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors">
          <HugeiconsIcon icon={Notification03Icon} size={18} />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-green-500" />
        </button>
        <button className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors">
          <HugeiconsIcon icon={UserCircleIcon} size={18} />
        </button>
      </div>
    </header>
  );
}
