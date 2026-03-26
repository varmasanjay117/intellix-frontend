import { AxiosResponse } from "axios";
import apiClient from "./axios";
import { Course, ApiResponse, PaginatedApiResponse } from "@/types/course.types";
import { CreateCourseInput, UpdateCourseInput } from "@/schemas/course.schema";

export const courseApi = {
  getAll: (page = 1, limit = 20): Promise<AxiosResponse<PaginatedApiResponse<Course>>> =>
    apiClient.get("/courses", { params: { page, limit } }),

  getById: (cId: number): Promise<AxiosResponse<ApiResponse<Course>>> =>
    apiClient.get(`/courses/${cId}`),

  create: (data: CreateCourseInput): Promise<AxiosResponse<ApiResponse<Course>>> =>
    apiClient.post("/courses", data),

  update: (
    cId: number,
    data: UpdateCourseInput
  ): Promise<AxiosResponse<ApiResponse<Course>>> =>
    apiClient.patch(`/courses/${cId}`, data),

  delete: (cId: number): Promise<AxiosResponse<ApiResponse<null>>> =>
    apiClient.delete(`/courses/${cId}`),
};
