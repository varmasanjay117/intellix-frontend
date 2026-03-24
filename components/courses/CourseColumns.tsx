"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Course } from "@/types/course.types";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { DeleteDialog } from "@/components/shared/DeleteDialog";
import { Button } from "@/components/ui/button";
import { HugeiconsIcon } from "@hugeicons/react";
import { PencilEdit01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";

interface CourseColumnsOptions {
  onEdit: (course: Course) => void;
  onDelete: (course: Course) => void;
  onViewLevels: (course: Course) => void;
  deletingId: number | null;
}

export function getCourseColumns({
  onEdit,
  onDelete,
  onViewLevels,
  deletingId,
}: CourseColumnsOptions): ColumnDef<Course>[] {
  return [
    {
      id: "index",
      header: "#",
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.index + 1}</span>
      ),
    },
    {
      accessorKey: "courseName",
      header: "Course Name",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          {row.original.icon && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={row.original.icon} alt="" className="size-6 rounded object-cover" />
          )}
          <span className="font-medium text-gray-900">{row.original.courseName}</span>
        </div>
      ),
    },
    {
      accessorKey: "courseDisplayName",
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
        const course = row.original;
        return (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1 px-2 text-xs text-primary hover:text-primary"
              onClick={() => onViewLevels(course)}
            >
              Levels
              <HugeiconsIcon icon={ArrowRight01Icon} className="size-3" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground hover:text-foreground"
              onClick={() => onEdit(course)}
            >
              <HugeiconsIcon icon={PencilEdit01Icon} className="size-4" />
            </Button>
            <DeleteDialog
              name={course.courseName}
              onConfirm={() => onDelete(course)}
              isLoading={deletingId === course.cId}
            />
          </div>
        );
      },
    },
  ];
}
