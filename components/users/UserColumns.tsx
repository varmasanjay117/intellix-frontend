"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { DeleteDialog } from "@/components/shared/DeleteDialog";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle02Icon, PencilEdit01Icon, CancelCircleIcon } from "@hugeicons/core-free-icons";
import { User } from "@/types/user.types";

interface UserColumnsOptions {
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
  deletingId: string | null;
}

export function getUserColumns({
  onEdit,
  onDelete,
  deletingId,
}: UserColumnsOptions): ColumnDef<User>[] {
  return [
    {
      id: "index",
      header: "#",
      cell: ({ row }) => <span className="text-muted-foreground">{row.index + 1}</span>,
    },
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => (
        <div>
          <p className="font-medium text-gray-900">{row.original.name}</p>
          <p className="text-xs text-muted-foreground">{row.original.email}</p>
        </div>
      ),
    },
    {
      accessorKey: "roleName",
      header: "Role",
      cell: ({ row }) => (
        <div>
          <p className="font-medium capitalize text-gray-900">{row.original.roleName}</p>
          <p className="text-xs text-muted-foreground">{row.original.roleDescription || "No description"}</p>
        </div>
      ),
    },
    {
      accessorKey: "isEmailVerified",
      header: "Email Verified",
      cell: ({ getValue }) =>
        getValue<boolean>() ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700">
            <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-3.5" />
            Verified
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700">
            <HugeiconsIcon icon={CancelCircleIcon} className="size-3.5" />
            Pending
          </span>
        ),
    },
    {
      accessorKey: "createdAt",
      header: "Created At",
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
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground hover:text-foreground"
              onClick={() => onEdit(user)}
            >
              <HugeiconsIcon icon={PencilEdit01Icon} className="size-4" />
            </Button>
            <DeleteDialog
              name={user.name}
              onConfirm={() => onDelete(user)}
              isLoading={deletingId === user.id}
            />
          </div>
        );
      },
    },
  ];
}
