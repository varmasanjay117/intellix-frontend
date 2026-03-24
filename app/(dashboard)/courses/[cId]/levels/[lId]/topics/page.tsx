"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { TopicTable } from "@/components/topics/TopicTable";
import { useGetLevelById } from "@/services/level.service";

export default function TopicsPage() {
  const params = useParams();
  const lId = Number(params.lId);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const { data: level } = useGetLevelById(lId);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Topics"
        description={level ? `Topics for ${level.levelDisplayName}` : "Manage level topics"}
        actionLabel="Add Topic"
        onAction={() => setDrawerOpen(true)}
      />
      <TopicTable
        lId={lId}
        drawerOpen={drawerOpen}
        onCloseDrawer={() => setDrawerOpen(false)}
        onOpenDrawer={() => setDrawerOpen(true)}
      />
    </div>
  );
}
