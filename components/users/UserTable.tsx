"use client";

import { useState } from "react";
import { toast } from "sonner";
import { DataTable } from "@/components/shared/DataTable";
import { EmptyState } from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/TableSkeleton";
import { getUserColumns } from "./UserColumns";
import { UserDrawer } from "./UserDrawer";
import { useDeleteUser, useGetAllUsers } from "@/services/user.service";
import { User } from "@/types/user.types";

interface UserTableProps {
  drawerOpen: boolean;
  onCloseDrawer: () => void;
  onOpenDrawer: () => void;
}

export function UserTable({ drawerOpen, onCloseDrawer, onOpenDrawer }: UserTableProps) {
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const { data: result, isLoading } = useGetAllUsers(page);
  const users = result?.data;
  const pagination = result?.pagination;
  const deleteMutation = useDeleteUser();

  const handleEdit = (user: User) => {
    setEditingUser(user);
  };

  const handleCloseDrawer = () => {
    setEditingUser(null);
    onCloseDrawer();
  };

  const handleDelete = async (user: User) => {
    setDeletingId(user.id);
    try {
      await deleteMutation.mutateAsync(user.id);
      toast.success(`"${user.name}" deleted successfully`);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
            "Failed to delete user";
      toast.error(msg);
    } finally {
      setDeletingId(null);
    }
  };

  const columns = getUserColumns({
    onEdit: handleEdit,
    onDelete: handleDelete,
    deletingId,
  });

  if (isLoading) return <TableSkeleton rows={5} cols={6} />;

  return (
    <>
      {users && users.length > 0 ? (
        <DataTable
          columns={columns}
          data={users}
          searchKey="name"
          searchPlaceholder="Search users..."
          pagination={pagination}
          onPageChange={setPage}
        />
      ) : (
        <EmptyState
          title="No users found"
          description="Get started by creating your first user."
          actionLabel="Add User"
          onAction={onOpenDrawer}
        />
      )}

      <UserDrawer open={drawerOpen || !!editingUser} onClose={handleCloseDrawer} user={editingUser} />
    </>
  );
}
