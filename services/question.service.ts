import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { questionApi } from "@/api/question.api";
import { levelApi } from "@/api/level.api";
import { topicApi } from "@/api/topic.api";
import { courseApi } from "@/api/course.api";
import type { CreateBulkQuestionsInput, QuestionBankFilters } from "@/types/question.types";

export const questionKeys = {
  allQuestions: ["questions"] as const,
  questionsList: (params: object) => ["questions", "list", params] as const,
  questionDetail: (qId: number) => ["questions", qId] as const,
  allPassages: ["passages"] as const,
  passagesList: (params: object) => ["passages", "list", params] as const,
  passageDetail: (pId: number) => ["passages", pId] as const,
};

export function useGetAllQuestions(filters: QuestionBankFilters) {
  const params: Record<string, unknown> = {};
  if (filters.typeFilter && filters.typeFilter !== 'PASSAGE') params.type = filters.typeFilter;
  if (filters.tId) params.tId = filters.tId;
  if (filters.difficulty.length === 1) params.difficulty = filters.difficulty[0];
  if (filters.status.length === 1) params.status = filters.status[0];
  if (filters.bloomsLevel.length === 1) params.bloomsLevel = filters.bloomsLevel[0];
  if (filters.isPremium) params.isPremium = true;
  if (filters.hasPassage) params.hasPassage = true;
  if (filters.marksMin !== null) params.marksMin = filters.marksMin;
  if (filters.marksMax !== null) params.marksMax = filters.marksMax;
  if (filters.dateFrom) params.dateFrom = filters.dateFrom;
  if (filters.dateTo) params.dateTo = filters.dateTo;

  return useQuery({
    queryKey: questionKeys.questionsList(params),
    queryFn: () => questionApi.getAllQuestions(params),
    select: (res) => res.data.data,
    enabled: filters.typeFilter !== 'PASSAGE', // don't fetch questions when Passages-only
  });
}

export function useGetAllPassages(filters: QuestionBankFilters) {
  const params: Record<string, unknown> = {};
  if (filters.tId) params.tId = filters.tId;
  if (filters.status.length === 1) params.status = filters.status[0];
  if (filters.isPremium) params.isPremium = true;

  return useQuery({
    queryKey: questionKeys.passagesList(params),
    queryFn: () => questionApi.getAllPassages(params),
    select: (res) => res.data.data,
    enabled: !filters.typeFilter || filters.typeFilter === 'PASSAGE', // only fetch passages when needed
  });
}

export function useGetPassageById(pId: number, enabled: boolean) {
  return useQuery({
    queryKey: questionKeys.passageDetail(pId),
    queryFn: () => questionApi.getPassageById(pId),
    select: (res) => res.data.data,
    enabled: enabled && !!pId,
  });
}

export function useDeleteQuestion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (qId: number) => questionApi.deleteQuestion(qId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: questionKeys.allQuestions });
    },
  });
}

export function useCreateBulkQuestions() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateBulkQuestionsInput) => questionApi.createBulkQuestions(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: questionKeys.allQuestions });
    },
  });
}

export function useDeletePassage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (pId: number) => questionApi.deletePassage(pId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: questionKeys.allPassages });
    },
  });
}

// Cascading dropdown hooks
export function useGetCoursesForFilter() {
  return useQuery({
    queryKey: ["courses", "filter"],
    queryFn: () => courseApi.getAll(1, 100),
    select: (res) => res.data.data,
  });
}

export function useGetLevelsForFilter(cId: number | null) {
  return useQuery({
    queryKey: ["levels", "filter", cId],
    queryFn: () => levelApi.getByCourse(cId!, 1, 100),
    select: (res) => res.data.data,
    enabled: !!cId,
  });
}

export function useGetTopicsForFilter(lId: number | null) {
  return useQuery({
    queryKey: ["topics", "filter", lId],
    queryFn: () => topicApi.getByLevel(lId!, 1, 100),
    select: (res) => res.data.data,
    enabled: !!lId,
  });
}
