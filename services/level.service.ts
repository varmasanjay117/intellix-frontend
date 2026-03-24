import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { levelApi } from "@/api/level.api";
import { CreateLevelInput, UpdateLevelInput } from "@/schemas/level.schema";

export const levelKeys = {
  byCourse: (cId: number) => ["levels", cId] as const,
  detail: (lId: number) => ["level", lId] as const,
};

export function useGetLevelsByCourse(cId: number) {
  return useQuery({
    queryKey: levelKeys.byCourse(cId),
    queryFn: () => levelApi.getByCourse(cId),
    select: (res) => res.data.data,
    enabled: !!cId,
  });
}

export function useGetLevelById(lId: number) {
  return useQuery({
    queryKey: levelKeys.detail(lId),
    queryFn: () => levelApi.getById(lId),
    select: (res) => res.data.data,
    enabled: !!lId,
  });
}

export function useCreateLevel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateLevelInput) => levelApi.create(data),
    onSuccess: (_res, data) => {
      qc.invalidateQueries({ queryKey: levelKeys.byCourse(data.cId) });
    },
  });
}

export function useUpdateLevel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ lId, data }: { lId: number; data: UpdateLevelInput }) =>
      levelApi.update(lId, data),
    onSuccess: (_res, { lId, data }) => {
      qc.invalidateQueries({ queryKey: levelKeys.detail(lId) });
      if (data.cId) {
        qc.invalidateQueries({ queryKey: levelKeys.byCourse(data.cId) });
      }
    },
  });
}

export function useDeleteLevel(cId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (lId: number) => levelApi.delete(lId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: levelKeys.byCourse(cId) });
    },
  });
}
