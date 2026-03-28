"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { UserTable } from "@/components/users/UserTable";

export default function UsersPage() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Users"
        description="Create, update, and delete dashboard users with role assignment."
        actionLabel="Add User"
        onAction={() => setDrawerOpen(true)}
      />
      <UserTable
        drawerOpen={drawerOpen}
        onCloseDrawer={() => setDrawerOpen(false)}
        onOpenDrawer={() => setDrawerOpen(true)}
      />
    </div>
  );
}
