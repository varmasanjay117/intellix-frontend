"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { DataTable } from "@/components/shared/DataTable";
import { EmptyState } from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/TableSkeleton";
import { CourseDrawer } from "./CourseDrawer";
import { getCourseColumns } from "./CourseColumns";
import { useGetAllCourses, useDeleteCourse } from "@/services/course.service";
import { Course } from "@/types/course.types";

interface CourseTableProps {
  drawerOpen: boolean;
  onCloseDrawer: () => void;
  onOpenDrawer: () => void;
}

export function CourseTable({
  drawerOpen,
  onCloseDrawer,
  onOpenDrawer,
}: CourseTableProps) {
  const router = useRouter();
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [page, setPage] = useState(1);

  const { data: result, isLoading } = useGetAllCourses(page);
  const courses = result?.data;
  const pagination = result?.pagination;
  const deleteMutation = useDeleteCourse();

  const handleEdit = (course: Course) => {
    setEditingCourse(course);
  };

  const handleCloseDrawer = () => {
    setEditingCourse(null);
    onCloseDrawer();
  };

  const handleDelete = async (course: Course) => {
    setDeletingId(course.cId);
    try {
      await deleteMutation.mutateAsync(course.cId);
      toast.success(`"${course.courseName}" deleted successfully`);
    } catch {
      toast.error("Failed to delete course");
    } finally {
      setDeletingId(null);
    }
  };

  const handleViewLevels = (course: Course) => {
    router.push(`/courses/${course.cId}/levels`);
  };

  const columns = getCourseColumns({
    onEdit: handleEdit,
    onDelete: handleDelete,
    onViewLevels: handleViewLevels,
    deletingId,
  });
  if (isLoading) return <TableSkeleton rows={5} cols={7} />;

  return (
    <>
      {courses && courses.length > 0 ? (
        <DataTable
          columns={columns}
          data={courses}
          searchKey="courseName"
          searchPlaceholder="Search courses..."
          pagination={pagination}
          onPageChange={setPage}
        />
      ) : (
        <EmptyState
          title="No courses found"
          description="Get started by creating your first course."
          actionLabel="Add Course"
          onAction={onOpenDrawer}
        />
      )}

      <CourseDrawer
        open={drawerOpen || !!editingCourse}
        onClose={handleCloseDrawer}
        course={editingCourse}
      />
    </>
  );
}
