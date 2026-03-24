"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { CourseTable } from "@/components/courses/CourseTable";

export default function CoursesPage() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Courses"
        description="Manage all your learning courses"
        actionLabel="Add Course"
        onAction={() => setDrawerOpen(true)}
      />
      <CourseTable
        drawerOpen={drawerOpen}
        onCloseDrawer={() => setDrawerOpen(false)}
        onOpenDrawer={() => setDrawerOpen(true)}
      />
    </div>
  );
}
