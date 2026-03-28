import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { testApi } from "@/api/test.api"
import type { SaveFullTestInput } from "@/types/test.types"

export const testKeys = {
  all: ["tests"] as const,
  list: (params: object) => ["tests", "list", params] as const,
  detail: (testId: number) => ["tests", "detail", testId] as const,
}

export function useGetTests(params: {
  q?: string
  type?: string
  status?: string
  visibility?: string
  isPremium?: boolean
  page: number
  limit: number
}) {
  return useQuery({
    queryKey: testKeys.list(params),
    queryFn: () => testApi.getAll(params),
    select: (res) => ({ data: res.data.data, pagination: res.data.pagination }),
  })
}

export function useGetFullTest(testId: number, enabled: boolean) {
  return useQuery({
    queryKey: testKeys.detail(testId),
    queryFn: () => testApi.getFullById(testId),
    select: (res) => res.data.data,
    enabled: enabled && !!testId,
  })
}

export function useCreateFullTest() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: SaveFullTestInput) => testApi.createFull(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: testKeys.all })
    },
  })
}

export function useUpdateFullTest() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ testId, data }: { testId: number; data: SaveFullTestInput }) =>
      testApi.updateFull(testId, data),
    onSuccess: (_res, { testId }) => {
      qc.invalidateQueries({ queryKey: testKeys.all })
      qc.invalidateQueries({ queryKey: testKeys.detail(testId) })
    },
  })
}

export function useDeleteTest() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (testId: number) => testApi.delete(testId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: testKeys.all })
    },
  })
}
