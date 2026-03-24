"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { LevelTable } from "@/components/levels/LevelTable";
import { useGetCourseById } from "@/services/course.service";

export default function LevelsPage() {
  const params = useParams();
  const cId = Number(params.cId);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const { data: course } = useGetCourseById(cId);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Levels"
        description={course ? `Levels for ${course.courseDisplayName}` : "Manage course levels"}
        actionLabel="Add Level"
        onAction={() => setDrawerOpen(true)}
      />
      <LevelTable
        cId={cId}
        drawerOpen={drawerOpen}
        onCloseDrawer={() => setDrawerOpen(false)}
        onOpenDrawer={() => setDrawerOpen(true)}
      />
    </div>
  );
}
