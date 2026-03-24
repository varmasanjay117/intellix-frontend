"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Level } from "@/types/level.types";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { DeleteDialog } from "@/components/shared/DeleteDialog";
import { Button } from "@/components/ui/button";
import { HugeiconsIcon } from "@hugeicons/react";
import { PencilEdit01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";

interface LevelColumnsOptions {
  onEdit: (level: Level) => void;
  onDelete: (level: Level) => void;
  onViewTopics: (level: Level) => void;
  deletingId: number | null;
}

export function getLevelColumns({
  onEdit,
  onDelete,
  onViewTopics,
  deletingId,
}: LevelColumnsOptions): ColumnDef<Level>[] {
  return [
    {
      id: "index",
      header: "#",
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.index + 1}</span>
      ),
    },
    {
      accessorKey: "levelName",
      header: "Level Name",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          {row.original.icon && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={row.original.icon} alt="" className="size-6 rounded object-cover" />
          )}
          <span className="font-medium text-gray-900">{row.original.levelName}</span>
        </div>
      ),
    },
    {
      accessorKey: "levelDisplayName",
      header: "Display Name",
    },
    {
      accessorKey: "sequenceNo",
      header: "Sequence",
      cell: ({ getValue }) => (
        <span className="font-mono text-xs bg-gray-100 px-1.5 py-0.5 rounded">{getValue<number>()}</span>
      ),
    },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: ({ getValue }) => <StatusBadge isActive={getValue<boolean>()} />,
    },
    {
      accessorKey: "createdAt",
      header: "Created At",
      cell: ({ getValue }) => (
        <span className="text-muted-foreground text-xs">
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
        const level = row.original;
        return (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1 px-2 text-xs text-primary hover:text-primary"
              onClick={() => onViewTopics(level)}
            >
              Topics
              <HugeiconsIcon icon={ArrowRight01Icon} className="size-3" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground hover:text-foreground"
              onClick={() => onEdit(level)}
            >
              <HugeiconsIcon icon={PencilEdit01Icon} className="size-4" />
            </Button>
            <DeleteDialog
              name={level.levelName}
              onConfirm={() => onDelete(level)}
              isLoading={deletingId === level.lId}
            />
          </div>
        );
      },
    },
  ];
}
