import { AxiosResponse } from "axios";
import apiClient from "./axios";
import type {
  GenerateQuestionsRequest,
  GenerateQuestionsResponse,
  BatchDetailResponse,
  ApproveDraftResponse,
  ApproveAllResponse,
  UpdateDraftQuestionRequest,
  DraftQuestion,
  PdfValidationResult,
} from "@/types/curator.types";
import type { ApiResponse } from "@/types/course.types";

export const curatorApi = {
  /** Start generating questions from a URL or PDF link */
  generateQuestions: (
    data: GenerateQuestionsRequest,
  ): Promise<AxiosResponse<GenerateQuestionsResponse>> =>
    apiClient.post("/curator/generate", data),

  /** Validate a PDF path before generation */
  validatePdf: (
    pdfPath: string,
  ): Promise<AxiosResponse<PdfValidationResult>> =>
    apiClient.post("/curator/validate-pdf", { pdfPath }),

  /** Get a batch with all its draft questions */
  getBatch: (
    batchId: string,
  ): Promise<AxiosResponse<BatchDetailResponse>> =>
    apiClient.get(`/curator/drafts/${batchId}`),

  /** Approve a single draft question (publishes to main question table) */
  approveDraft: (
    draftId: string,
  ): Promise<AxiosResponse<ApproveDraftResponse>> =>
    apiClient.patch(`/curator/drafts/${draftId}/approve`),

  /** Bulk approve all pending questions in a batch */
  approveAllInBatch: (
    batchId: string,
  ): Promise<AxiosResponse<ApproveAllResponse>> =>
    apiClient.post(`/curator/drafts/${batchId}/approve-all`),

  /** Inline edit a draft question's content */
  updateDraft: (
    draftId: string,
    data: UpdateDraftQuestionRequest,
  ): Promise<AxiosResponse<ApiResponse<DraftQuestion>>> =>
    apiClient.patch(`/curator/drafts/${draftId}`, data),

  /** Reject / soft-delete a draft question */
  rejectDraft: (
    draftId: string,
  ): Promise<AxiosResponse<{ message: string }>> =>
    apiClient.delete(`/curator/drafts/${draftId}`),
};
