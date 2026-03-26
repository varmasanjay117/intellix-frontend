import { AxiosResponse } from "axios";
import apiClient from "./axios";
import { Topic } from "@/types/topic.types";
import { ApiResponse, PaginatedApiResponse } from "@/types/course.types";
import { CreateTopicInput, UpdateTopicInput } from "@/schemas/topic.schema";

export const topicApi = {
  getByLevel: (lId: number, page = 1, limit = 20): Promise<AxiosResponse<PaginatedApiResponse<Topic>>> =>
    apiClient.get(`/courses/levels/${lId}/topics`, { params: { page, limit } }),

  getById: (tId: number): Promise<AxiosResponse<ApiResponse<Topic>>> =>
    apiClient.get(`/courses/topics/${tId}`),

  create: (data: CreateTopicInput): Promise<AxiosResponse<ApiResponse<Topic>>> =>
    apiClient.post("/courses/topics", data),

  update: (
    tId: number,
    data: UpdateTopicInput
  ): Promise<AxiosResponse<ApiResponse<Topic>>> =>
    apiClient.patch(`/courses/topics/${tId}`, data),

  delete: (tId: number): Promise<AxiosResponse<ApiResponse<null>>> =>
    apiClient.delete(`/courses/topics/${tId}`),
};
