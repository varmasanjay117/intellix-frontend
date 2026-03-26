"use client";

import { useState } from "react";
import { toast } from "sonner";
import { DataTable } from "@/components/shared/DataTable";
import { EmptyState } from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/TableSkeleton";
import { TopicDrawer } from "./TopicDrawer";
import { getTopicColumns } from "./TopicColumns";
import { useGetTopicsByLevel, useDeleteTopic } from "@/services/topic.service";
import { Topic } from "@/types/topic.types";

interface TopicTableProps {
  lId: number;
  drawerOpen: boolean;
  onCloseDrawer: () => void;
  onOpenDrawer: () => void;
}

export function TopicTable({ lId, drawerOpen, onCloseDrawer, onOpenDrawer }: TopicTableProps) {
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [page, setPage] = useState(1);

  const { data: result, isLoading } = useGetTopicsByLevel(lId, page);
  const topics = result?.data;
  const pagination = result?.pagination;
  const deleteMutation = useDeleteTopic(lId);

  const handleEdit = (topic: Topic) => setEditingTopic(topic);

  const handleCloseDrawer = () => {
    setEditingTopic(null);
    onCloseDrawer();
  };

  const handleDelete = async (topic: Topic) => {
    setDeletingId(topic.tId);
    try {
      await deleteMutation.mutateAsync(topic.tId);
      toast.success(`"${topic.topicName}" deleted successfully`);
    } catch {
      toast.error("Failed to delete topic");
    } finally {
      setDeletingId(null);
    }
  };

  const columns = getTopicColumns({
    onEdit: handleEdit,
    onDelete: handleDelete,
    deletingId,
  });

  if (isLoading) return <TableSkeleton rows={5} cols={7} />;

  return (
    <>
      {topics && topics.length > 0 ? (
        <DataTable
          columns={columns}
          data={topics}
          searchKey="topicName"
          searchPlaceholder="Search topics..."
          pagination={pagination}
          onPageChange={setPage}
        />
      ) : (
        <EmptyState
          title="No topics found"
          description="Get started by creating your first topic for this level."
          actionLabel="Add Topic"
          onAction={onOpenDrawer}
        />
      )}

      <TopicDrawer
        open={drawerOpen || !!editingTopic}
        onClose={handleCloseDrawer}
        topic={editingTopic}
        lId={lId}
      />
    </>
  );
}
