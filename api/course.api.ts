import { AxiosResponse } from "axios";
import apiClient from "./axios";
import { Course, ApiResponse } from "@/types/course.types";
import { CreateCourseInput, UpdateCourseInput } from "@/schemas/course.schema";

export const courseApi = {
  getAll: (): Promise<AxiosResponse<ApiResponse<Course[]>>> =>
    apiClient.get("/courses"),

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
