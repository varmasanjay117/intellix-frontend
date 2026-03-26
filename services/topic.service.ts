import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { topicApi } from "@/api/topic.api";
import { CreateTopicInput, UpdateTopicInput } from "@/schemas/topic.schema";

export const topicKeys = {
  byLevel: (lId: number) => ["topics", lId] as const,
  detail: (tId: number) => ["topic", tId] as const,
};

export function useGetTopicsByLevel(lId: number, page = 1, limit = 20) {
  return useQuery({
    queryKey: [...topicKeys.byLevel(lId), page, limit],
    queryFn: () => topicApi.getByLevel(lId, page, limit),
    select: (res) => ({ data: res.data.data, pagination: res.data.pagination }),
    enabled: !!lId,
  });
}

export function useGetTopicById(tId: number) {
  return useQuery({
    queryKey: topicKeys.detail(tId),
    queryFn: () => topicApi.getById(tId),
    select: (res) => res.data.data,
    enabled: !!tId,
  });
}

export function useCreateTopic() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTopicInput) => topicApi.create(data),
    onSuccess: (_res, data) => {
      qc.invalidateQueries({ queryKey: topicKeys.byLevel(data.lId) });
    },
  });
}

export function useUpdateTopic() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ tId, data }: { tId: number; data: UpdateTopicInput }) =>
      topicApi.update(tId, data),
    onSuccess: (_res, { tId, data }) => {
      qc.invalidateQueries({ queryKey: topicKeys.detail(tId) });
      if (data.lId) {
        qc.invalidateQueries({ queryKey: topicKeys.byLevel(data.lId) });
      }
    },
  });
}

export function useDeleteTopic(lId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (tId: number) => topicApi.delete(tId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: topicKeys.byLevel(lId) });
    },
  });
}
