import { AxiosResponse } from "axios";
import apiClient from "./axios";
import {
  Question,
  Passage,
  QuestionFilters,
} from "@/types/question.types";
import { ApiResponse, PaginatedApiResponse } from "@/types/course.types";

export const questionApi = {
  getAllQuestions: (
    filters: QuestionFilters = {},
    page = 1,
    limit = 20
  ): Promise<AxiosResponse<PaginatedApiResponse<Question>>> =>
    apiClient.get("/questions", { params: { ...filters, page, limit } }),

  getQuestionById: (qId: number): Promise<AxiosResponse<ApiResponse<Question>>> =>
    apiClient.get(`/questions/${qId}`),

  deleteQuestion: (qId: number): Promise<AxiosResponse<ApiResponse<null>>> =>
    apiClient.delete(`/questions/${qId}`),

  getAllPassages: (
    filters: Pick<QuestionFilters, "courseId" | "levelId" | "topicId" | "status" | "search"> = {},
    page = 1,
    limit = 20
  ): Promise<AxiosResponse<PaginatedApiResponse<Passage>>> =>
    apiClient.get("/questions/passages", { params: { ...filters, page, limit } }),

  getPassageById: (pId: number): Promise<AxiosResponse<ApiResponse<Passage>>> =>
    apiClient.get(`/questions/passages/${pId}`),

  getPassageQuestions: (pId: number): Promise<AxiosResponse<ApiResponse<Question[]>>> =>
    apiClient.get(`/questions/passages/${pId}/questions`),

  deletePassage: (pId: number): Promise<AxiosResponse<ApiResponse<null>>> =>
    apiClient.delete(`/questions/passages/${pId}`),
};
