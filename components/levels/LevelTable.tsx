"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { DataTable } from "@/components/shared/DataTable";
import { EmptyState } from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/TableSkeleton";
import { LevelDrawer } from "./LevelDrawer";
import { getLevelColumns } from "./LevelColumns";
import { useGetLevelsByCourse, useDeleteLevel } from "@/services/level.service";
import { Level } from "@/types/level.types";

interface LevelTableProps {
  cId: number;
  drawerOpen: boolean;
  onCloseDrawer: () => void;
  onOpenDrawer: () => void;
}

export function LevelTable({ cId, drawerOpen, onCloseDrawer, onOpenDrawer }: LevelTableProps) {
  const router = useRouter();
  const [editingLevel, setEditingLevel] = useState<Level | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [page, setPage] = useState(1);

  const { data: result, isLoading } = useGetLevelsByCourse(cId, page);
  const levels = result?.data;
  const pagination = result?.pagination;
  const deleteMutation = useDeleteLevel(cId);

  const handleEdit = (level: Level) => setEditingLevel(level);

  const handleCloseDrawer = () => {
    setEditingLevel(null);
    onCloseDrawer();
  };

  const handleDelete = async (level: Level) => {
    setDeletingId(level.lId);
    try {
      await deleteMutation.mutateAsync(level.lId);
      toast.success(`"${level.levelName}" deleted successfully`);
    } catch {
      toast.error("Failed to delete level");
    } finally {
      setDeletingId(null);
    }
  };

  const handleViewTopics = (level: Level) => {
    router.push(`/courses/${cId}/levels/${level.lId}/topics`);
  };

  const columns = getLevelColumns({
    onEdit: handleEdit,
    onDelete: handleDelete,
    onViewTopics: handleViewTopics,
    deletingId,
  });

  if (isLoading) return <TableSkeleton rows={5} cols={7} />;

  return (
    <>
      {levels && levels.length > 0 ? (
        <DataTable
          columns={columns}
          data={levels}
          searchKey="levelName"
          searchPlaceholder="Search levels..."
          pagination={pagination}
          onPageChange={setPage}
        />
      ) : (
        <EmptyState
          title="No levels found"
          description="Get started by creating your first level for this course."
          actionLabel="Add Level"
          onAction={onOpenDrawer}
        />
      )}

      <LevelDrawer
        open={drawerOpen || !!editingLevel}
        onClose={handleCloseDrawer}
        level={editingLevel}
        cId={cId}
      />
    </>
  );
}
