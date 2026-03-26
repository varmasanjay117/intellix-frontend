import { AxiosResponse } from "axios";
import apiClient from "./axios";
import { Level } from "@/types/level.types";
import { ApiResponse, PaginatedApiResponse } from "@/types/course.types";
import { CreateLevelInput, UpdateLevelInput } from "@/schemas/level.schema";

export const levelApi = {
  getByCourse: (cId: number, page = 1, limit = 20): Promise<AxiosResponse<PaginatedApiResponse<Level>>> =>
    apiClient.get(`/courses/${cId}/levels`, { params: { page, limit } }),

  getById: (lId: number): Promise<AxiosResponse<ApiResponse<Level>>> =>
    apiClient.get(`/courses/levels/${lId}`),

  create: (data: CreateLevelInput): Promise<AxiosResponse<ApiResponse<Level>>> =>
    apiClient.post("/courses/levels", data),

  update: (
    lId: number,
    data: UpdateLevelInput
  ): Promise<AxiosResponse<ApiResponse<Level>>> =>
    apiClient.patch(`/courses/levels/${lId}`, data),

  delete: (lId: number): Promise<AxiosResponse<ApiResponse<null>>> =>
    apiClient.delete(`/courses/levels/${lId}`),
};
