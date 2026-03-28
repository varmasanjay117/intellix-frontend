import { AxiosResponse } from "axios";
import apiClient from "./axios";
import {
  Question,
  Passage,
  CreateBulkQuestionsInput,
  CreatePassageInput,
  SaveAssessmentContentInput,
} from "@/types/question.types";
import { ApiResponse, PaginatedApiResponse } from "@/types/course.types";

interface QuestionListParams {
  q?: string;
  type?: string;
  difficulty?: string;
  status?: string;
  bloomsLevel?: string;
  isPremium?: boolean;
  standalone?: boolean;
  cId?: number;
  lId?: number;
  tId?: number;
  marksMin?: number;
  marksMax?: number;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

interface PassageListParams {
  q?: string;
  status?: string;
  isPremium?: boolean;
  cId?: number;
  lId?: number;
  tId?: number;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

export const questionApi = {
  createQuestion: (
    data: CreateBulkQuestionsInput["questions"][number]
  ): Promise<AxiosResponse<ApiResponse<Question>>> =>
    apiClient.post("/questions", data),

  createPassage: (
    data: CreatePassageInput
  ): Promise<AxiosResponse<ApiResponse<Passage>>> =>
    apiClient.post("/questions/passages", data),

  saveAssessmentContent: (
    data: SaveAssessmentContentInput
  ): Promise<AxiosResponse<ApiResponse<{
    standaloneQuestions: Question[];
    passages: Passage[];
  }>>> => apiClient.post("/questions/content", data),

  updateQuestion: (
    qId: number,
    data: Partial<CreateBulkQuestionsInput["questions"][number]>
  ): Promise<AxiosResponse<ApiResponse<Question>>> =>
    apiClient.patch(`/questions/${qId}`, data),

  updatePassage: (
    pId: number,
    data: Partial<CreatePassageInput>
  ): Promise<AxiosResponse<ApiResponse<Passage>>> =>
    apiClient.patch(`/questions/passages/${pId}`, data),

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
