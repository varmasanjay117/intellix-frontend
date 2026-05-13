import axios from "axios";
import type { SubmitAttemptInput } from "@/types/live-assessment.types";

/**
 * Public axios client — no auth interceptors, no cookie credentials.
 * Used for live assessment endpoints which are fully public (no login required).
 */
const publicClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

export const liveAssessmentApi = {
  getDetails: (testId: number) =>
    publicClient.get(`/live-assessment/${testId}`),

  startAttempt: (testId: number) =>
    publicClient.post(`/live-assessment/${testId}/attempt`),

  submitAttempt: (
    testId: number,
    attemptId: string,
    body: SubmitAttemptInput,
  ) =>
    publicClient.post(
      `/live-assessment/${testId}/attempt/${attemptId}/submit`,
      body,
    ),
};
