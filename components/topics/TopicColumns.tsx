"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Topic } from "@/types/topic.types";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { DeleteDialog } from "@/components/shared/DeleteDialog";
import { Button } from "@/components/ui/button";
import { HugeiconsIcon } from "@hugeicons/react";
import { PencilEdit01Icon } from "@hugeicons/core-free-icons";

interface TopicColumnsOptions {
  onEdit: (topic: Topic) => void;
  onDelete: (topic: Topic) => void;
  deletingId: number | null;
}

export function getTopicColumns({
  onEdit,
  onDelete,
  deletingId,
}: TopicColumnsOptions): ColumnDef<Topic>[] {
  return [
    {
      id: "index",
      header: "#",
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.index + 1}</span>
      ),
    },
    {
      accessorKey: "topicName",
      header: "Topic Name",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          {row.original.icon && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={row.original.icon} alt="" className="size-6 rounded object-cover" />
          )}
          <span className="font-medium text-gray-900">{row.original.topicName}</span>
        </div>
      ),
    },
    {
      accessorKey: "topicDisplayName",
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
        const topic = row.original;
        return (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground hover:text-foreground"
              onClick={() => onEdit(topic)}
            >
              <HugeiconsIcon icon={PencilEdit01Icon} className="size-4" />
            </Button>
            <DeleteDialog
              name={topic.topicName}
              onConfirm={() => onDelete(topic)}
              isLoading={deletingId === topic.tId}
            />
          </div>
        );
      },
    },
  ];
}
