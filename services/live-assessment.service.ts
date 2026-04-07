import { useMutation, useQuery } from "@tanstack/react-query";
import { liveAssessmentApi } from "@/api/live-assessment.api";
import type {
  AttemptStartResponse,
  LiveAssessmentDetails,
  SubmitAttemptInput,
  SubmitAttemptResponse,
} from "@/types/live-assessment.types";

export const liveAssessmentKeys = {
  detail: (testId: number) => ["live-assessment", testId] as const,
};

export function useGetLiveAssessment(testId: number) {
  return useQuery<LiveAssessmentDetails>({
    queryKey: liveAssessmentKeys.detail(testId),
    queryFn: async () => {
      const res = await liveAssessmentApi.getDetails(testId);
      return res.data.data as LiveAssessmentDetails;
    },
    retry: false,
    staleTime: 30_000,
    enabled: !!testId,
  });
}

export function useStartAttempt() {
  return useMutation<AttemptStartResponse, Error, number>({
    mutationFn: async (testId: number) => {
      const res = await liveAssessmentApi.startAttempt(testId);
      return res.data.data as AttemptStartResponse;
    },
  });
}

export function useSubmitAttempt() {
  return useMutation<
    SubmitAttemptResponse,
    Error,
    { testId: number; attemptId: string; body: SubmitAttemptInput }
  >({
    mutationFn: async ({ testId, attemptId, body }) => {
      const res = await liveAssessmentApi.submitAttempt(
        testId,
        attemptId,
        body,
      );
      return res.data.data as SubmitAttemptResponse;
    },
  });
}
