import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { curatorApi } from "@/api/curator.api";
import type {
  GenerateQuestionsRequest,
  UpdateDraftQuestionRequest,
} from "@/types/curator.types";

// ─── Query Keys ──────────────────────────────────────────────────────────────

export const curatorKeys = {
  all: ["curator"] as const,
  batch: (batchId: string) => ["curator", "batch", batchId] as const,
};

// ─── Mutations ───────────────────────────────────────────────────────────────

/**
 * Starts AI question generation from a URL or PDF source.
 * Returns immediately with a batchId; polling via useGetBatch fetches results.
 */
export function useGenerateQuestions() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: GenerateQuestionsRequest) =>
      curatorApi.generateQuestions(data),
    onSuccess: (_res) => {
      // Invalidate batch queries so polling picks up the new batch
      qc.invalidateQueries({ queryKey: curatorKeys.all });
    },
  });
}

/**
 * Polls a batch's status and returns all draft questions.
 * Refetches every 3 seconds while the batch is "processing".
 */
export function useGetBatch(batchId: string | null) {
  return useQuery({
    queryKey: curatorKeys.batch(batchId ?? ""),
    queryFn: () => curatorApi.getBatch(batchId!),
    enabled: !!batchId,
    refetchInterval: (query) => {
      // Keep polling while the batch is still being processed
      const status = query.state.data?.data?.batch?.status;
      return status === "processing" ? 3000 : false;
    },
    select: (res) => res.data,
  });
}

/**
 * Validates a PDF file path on the server before generation.
 */
export function useValidatePdf() {
  return useMutation({
    mutationFn: (pdfPath: string) => curatorApi.validatePdf(pdfPath),
  });
}

/**
 * Approves a single draft question and publishes it to the main question bank.
 */
export function useApproveDraft() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (draftId: string) => curatorApi.approveDraft(draftId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: curatorKeys.all });
      qc.invalidateQueries({ queryKey: ["questions"] });
    },
  });
}

/**
 * Bulk-approves all pending questions in a batch.
 */
export function useApproveAllInBatch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (batchId: string) => curatorApi.approveAllInBatch(batchId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: curatorKeys.all });
      qc.invalidateQueries({ queryKey: ["questions"] });
    },
  });
}

/**
 * Inline edits a draft question's content, options, answer, etc.
 */
export function useUpdateDraft() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      draftId,
      data,
    }: {
      draftId: string;
      data: UpdateDraftQuestionRequest;
    }) => curatorApi.updateDraft(draftId, data),
    onSuccess: (_res, { draftId }) => {
      // Get the batchId from cache to invalidate the right batch
      const cache = qc.getQueryCache();
      const batchQueries = cache.findAll({ queryKey: curatorKeys.all });
      batchQueries.forEach((query) => {
        qc.invalidateQueries({ queryKey: query.queryKey });
      });
    },
  });
}

/**
 * Rejects / soft-deletes a draft question.
 */
export function useRejectDraft() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (draftId: string) => curatorApi.rejectDraft(draftId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: curatorKeys.all });
    },
  });
}
