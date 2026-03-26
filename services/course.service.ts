import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { courseApi } from "@/api/course.api";
import { CreateCourseInput, UpdateCourseInput } from "@/schemas/course.schema";

export const courseKeys = {
  all: ["courses"] as const,
  detail: (cId: number) => ["courses", cId] as const,
};

export function useGetAllCourses(page = 1, limit = 20) {
  return useQuery({
    queryKey: [...courseKeys.all, page, limit],
    queryFn: () => courseApi.getAll(page, limit),
    select: (res) => ({ data: res.data.data, pagination: res.data.pagination }),
  });
}

export function useGetCourseById(cId: number) {
  return useQuery({
    queryKey: courseKeys.detail(cId),
    queryFn: () => courseApi.getById(cId),
    select: (res) => res.data.data,
    enabled: !!cId,
  });
}

export function useCreateCourse() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCourseInput) => courseApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: courseKeys.all });
    },
  });
}

export function useUpdateCourse() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ cId, data }: { cId: number; data: UpdateCourseInput }) =>
      courseApi.update(cId, data),
    onSuccess: (_res, { cId }) => {
      qc.invalidateQueries({ queryKey: courseKeys.all });
      qc.invalidateQueries({ queryKey: courseKeys.detail(cId) });
    },
  });
}

export function useDeleteCourse() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (cId: number) => courseApi.delete(cId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: courseKeys.all });
    },
  });
}
