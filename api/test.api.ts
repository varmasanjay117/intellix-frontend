import { AxiosResponse } from "axios"

import apiClient from "./axios"
import type { ApiResponse, PaginatedApiResponse } from "@/types/course.types"
import type { FullTest, SaveFullTestInput, TestListItem } from "@/types/test.types"

interface TestListParams {
  q?: string
  type?: string
  status?: string
  visibility?: string
  isPremium?: boolean
  page?: number
  limit?: number
}

export const testApi = {
  getAll: (
    params: TestListParams = {}
  ): Promise<AxiosResponse<PaginatedApiResponse<TestListItem>>> =>
    apiClient.get("/tests", {
      params: { page: params.page ?? 1, limit: params.limit ?? 12, ...params },
    }),

  getFullById: (testId: number): Promise<AxiosResponse<ApiResponse<FullTest>>> =>
    apiClient.get(`/tests/${testId}/full`),

  createFull: (
    data: SaveFullTestInput
  ): Promise<AxiosResponse<ApiResponse<FullTest>>> =>
    apiClient.post("/tests/create-full", data),

  updateFull: (
    testId: number,
    data: SaveFullTestInput
  ): Promise<AxiosResponse<ApiResponse<FullTest>>> =>
    apiClient.patch(`/tests/${testId}/full`, data),

  delete: (testId: number): Promise<AxiosResponse<ApiResponse<{ message: string }>>> =>
    apiClient.delete(`/tests/${testId}`),
}
