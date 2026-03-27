import { AxiosResponse } from "axios";
import apiClient from "./axios";
import { Question, Passage, CreateBulkQuestionsInput } from "@/types/question.types";
import { ApiResponse, PaginatedApiResponse } from "@/types/course.types";

interface QuestionListParams {
  type?: string;
  difficulty?: string;
  status?: string;
  bloomsLevel?: string;
  isPremium?: boolean;
  hasPassage?: boolean;
  marksMin?: number;
  marksMax?: number;
  dateFrom?: string;
  dateTo?: string;
  tId?: number;
  page?: number;
  limit?: number;
}

interface PassageListParams {
  status?: string;
  isPremium?: boolean;
  tId?: number;
  page?: number;
  limit?: number;
}

export const questionApi = {
  createBulkQuestions: (
    data: CreateBulkQuestionsInput
  ): Promise<AxiosResponse<ApiResponse<Question[]>>> =>
    apiClient.post("/questions/bulk", data),

  getAllQuestions: (
    params: QuestionListParams = {}
  ): Promise<AxiosResponse<PaginatedApiResponse<Question>>> =>
    apiClient.get("/questions", { params: { ...params, page: params.page ?? 1, limit: params.limit ?? 50 } }),

  getQuestionById: (qId: number): Promise<AxiosResponse<ApiResponse<Question>>> =>
    apiClient.get(`/questions/${qId}`),

  deleteQuestion: (qId: number): Promise<AxiosResponse<ApiResponse<null>>> =>
    apiClient.delete(`/questions/${qId}`),

  getAllPassages: (
    params: PassageListParams = {}
  ): Promise<AxiosResponse<PaginatedApiResponse<Passage>>> =>
    apiClient.get("/questions/passages", { params: { ...params, page: params.page ?? 1, limit: params.limit ?? 50 } }),

  getPassageById: (pId: number): Promise<AxiosResponse<ApiResponse<Passage>>> =>
    apiClient.get(`/questions/passages/${pId}`),

  deletePassage: (pId: number): Promise<AxiosResponse<ApiResponse<null>>> =>
    apiClient.delete(`/questions/passages/${pId}`),
};
