"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { TableSkeleton } from "@/components/shared/TableSkeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { DeleteDialog } from "@/components/shared/DeleteDialog";
import { DataTable } from "@/components/shared/DataTable";
import { ColumnDef } from "@tanstack/react-table";
import { UserProductMap } from "@/types/product.types";
import {
  useGetUsersForProduct,
  useUnassignUser,
} from "@/services/product.service";
import { ProductAssignUserDrawer } from "./ProductAssignUserDrawer";
import { HugeiconsIcon } from "@hugeicons/react";
import { UserAdd01Icon } from "@hugeicons/core-free-icons";

interface ProductUsersTableProps {
  prdId: number;
}

export function ProductUsersTable({ prdId }: ProductUsersTableProps) {
  const [page, setPage] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [removingId, setRemovingId] = useState<number | null>(null);

  const { data: result, isLoading } = useGetUsersForProduct(prdId, page);
  const userMaps = result?.data;
  const pagination = result?.pagination;
  const unassignMutation = useUnassignUser();

  const handleUnassign = async (row: UserProductMap) => {
    setRemovingId(row.mapId);
    try {
      await unassignMutation.mutateAsync({ mapId: row.mapId, prdId });
      toast.success(`${row.userName} unassigned`);
    } catch {
      toast.error("Failed to unassign user");
    } finally {
      setRemovingId(null);
    }
  };

  const columns: ColumnDef<UserProductMap>[] = [
    {
      id: "index",
      header: "#",
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.index + 1}</span>
      ),
    },
    {
      accessorKey: "userName",
      header: "Name",
      cell: ({ row }) => (
        <div>
          <p className="font-medium text-sm">{row.original.userName}</p>
          <p className="text-xs text-muted-foreground">{row.original.userEmail}</p>
        </div>
      ),
    },
    {
      accessorKey: "assignedAt",
      header: "Assigned At",
      cell: ({ getValue }) => (
        <span className="text-xs text-muted-foreground">
          {new Date(getValue<string>()).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </span>
      ),
    },
    {
      accessorKey: "expiresAt",
      header: "Expires At",
      cell: ({ getValue }) => {
        const val = getValue<string | undefined>();
        return (
          <span className="text-xs text-muted-foreground">
            {val
              ? new Date(val).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })
              : "Lifetime"}
          </span>
        );
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <DeleteDialog
          name={row.original.userName}
          onConfirm={() => handleUnassign(row.original)}
          isLoading={removingId === row.original.mapId}
        />
      ),
    },
  ];

  if (isLoading) return <TableSkeleton rows={4} cols={5} />;

  return (
    <>
      <div className="flex justify-end mb-3">
        <Button
          size="sm"
          className="h-8 gap-1.5 text-xs"
          onClick={() => setDrawerOpen(true)}
        >
          <HugeiconsIcon icon={UserAdd01Icon} className="size-4" />
          Assign User
        </Button>
      </div>

      {userMaps && userMaps.length > 0 ? (
        <DataTable
          columns={columns}
          data={userMaps}
          searchKey="userName"
          searchPlaceholder="Search users..."
          pagination={pagination}
          onPageChange={setPage}
        />
      ) : (
        <EmptyState
          title="No users assigned"
          description="Assign this product to users to give them access."
          actionLabel="Assign User"
          onAction={() => setDrawerOpen(true)}
        />
      )}

      <ProductAssignUserDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        prdId={prdId}
      />
    </>
  );
}
