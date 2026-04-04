import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { questionApi } from "@/api/question.api";
import { levelApi } from "@/api/level.api";
import { topicApi } from "@/api/topic.api";
import { courseApi } from "@/api/course.api";
import type {
  CreateBulkQuestionsInput,
  CreatePassageInput,
  QuestionBankFilters,
  SaveAssessmentContentInput,
} from "@/types/question.types";

export const questionKeys = {
  allQuestions: ["questions"] as const,
  questionsList: (params: object) => ["questions", "list", params] as const,
  questionDetail: (qId: number) => ["questions", qId] as const,
  allPassages: ["passages"] as const,
  passagesList: (params: object) => ["passages", "list", params] as const,
  passageDetail: (pId: number) => ["passages", pId] as const,
};

function normalizeQuestionParams(filters: QuestionBankFilters) {
  const params: Record<string, unknown> = {
    page: filters.page,
    limit: filters.limit,
    includeOptions: true,
    includeAnswer: true,
    includeExplanation: true,
  };

  if (filters.search.trim()) params.q = filters.search.trim();
  if (filters.typeFilter && filters.typeFilter !== "PASSAGE") params.type = filters.typeFilter;
  if (filters.questionTypes.length > 0) params.type = filters.questionTypes.join(",");
  if (filters.cId) params.cId = filters.cId;
  if (filters.lId) params.lId = filters.lId;
  if (filters.tId) params.tId = filters.tId;
  if (filters.difficulty.length > 0) params.difficulty = filters.difficulty.join(",");
  if (filters.status.length > 0) params.status = filters.status.join(",");
  if (filters.bloomsLevel.length > 0) params.bloomsLevel = filters.bloomsLevel.join(",");
  if (filters.isPremium) params.isPremium = true;
  if (filters.contentTypes.length === 1 && filters.contentTypes[0] === "question") {
    params.standalone = true;
  }
  if (
    filters.hasPassage ||
    (filters.contentTypes.length === 1 && filters.contentTypes[0] === "passage_child")
  ) {
    params.standalone = false;
  }
  if (filters.marksMin !== null) params.marksMin = filters.marksMin;
  if (filters.marksMax !== null) params.marksMax = filters.marksMax;
  if (filters.dateFrom) params.dateFrom = filters.dateFrom;
  if (filters.dateTo) params.dateTo = filters.dateTo;

  return params;
}

function normalizePassageParams(filters: QuestionBankFilters) {
  const params: Record<string, unknown> = {
    page: filters.page,
    limit: filters.limit,
  };

  if (filters.search.trim()) params.q = filters.search.trim();
  if (filters.cId) params.cId = filters.cId;
  if (filters.lId) params.lId = filters.lId;
  if (filters.tId) params.tId = filters.tId;
  if (filters.status.length > 0) params.status = filters.status.join(",");
  if (filters.isPremium) params.isPremium = true;
  if (filters.dateFrom) params.dateFrom = filters.dateFrom;
  if (filters.dateTo) params.dateTo = filters.dateTo;

  return params;
}

export function useInfiniteQuestions(search: string, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: ["questions", "infinite", search],
    queryFn: ({ pageParam }) =>
      questionApi.getAllQuestions({
        page: pageParam as number,
        limit: 20,
        standalone: true,
        includeOptions: true,
        includeAnswer: true,
        includeExplanation: true,
        ...(search.trim() ? { q: search.trim() } : {}),
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const p = lastPage.data.pagination;
      return p.hasNext ? p.page + 1 : undefined;
    },
    enabled,
  });
}

export function useInfinitePassages(search: string, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: ["passages", "infinite", search],
    queryFn: ({ pageParam }) =>
      questionApi.getAllPassages({
        page: pageParam as number,
        limit: 20,
        ...(search.trim() ? { q: search.trim() } : {}),
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const p = lastPage.data.pagination;
      return p.hasNext ? p.page + 1 : undefined;
    },
    enabled,
  });
}

export function useGetAllQuestions(filters: QuestionBankFilters) {
  const params = normalizeQuestionParams(filters);

  return useQuery({
    queryKey: questionKeys.questionsList(params),
    queryFn: () => questionApi.getAllQuestions(params),
    select: (res) => ({ data: res.data.data, pagination: res.data.pagination }),
    enabled: filters.mode === "QUESTIONS",
  });
}

export function useGetAllPassages(filters: QuestionBankFilters) {
  const params = normalizePassageParams(filters);

  return useQuery({
    queryKey: questionKeys.passagesList(params),
    queryFn: () => questionApi.getAllPassages(params),
    select: (res) => ({ data: res.data.data, pagination: res.data.pagination }),
    enabled: filters.mode === "PASSAGES",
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

export function useGetQuestionById(qId: number, enabled: boolean) {
  return useQuery({
    queryKey: questionKeys.questionDetail(qId),
    queryFn: () => questionApi.getQuestionById(qId),
    select: (res) => res.data.data,
    enabled: enabled && !!qId,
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

export function useCreateQuestion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateBulkQuestionsInput["questions"][number]) =>
      questionApi.createQuestion(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: questionKeys.allQuestions });
    },
  });
}

export function useSaveAssessmentContent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: SaveAssessmentContentInput) => questionApi.saveAssessmentContent(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: questionKeys.allQuestions });
      qc.invalidateQueries({ queryKey: questionKeys.allPassages });
    },
  });
}

export function useUpdateQuestion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      qId,
      data,
    }: {
      qId: number;
      data: Partial<CreateBulkQuestionsInput["questions"][number]>;
    }) => questionApi.updateQuestion(qId, data),
    onSuccess: (_res, { qId }) => {
      qc.invalidateQueries({ queryKey: questionKeys.allQuestions });
      qc.invalidateQueries({ queryKey: questionKeys.questionDetail(qId) });
    },
  });
}

export function useCreatePassage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreatePassageInput) => questionApi.createPassage(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: questionKeys.allPassages });
    },
  });
}

export function useUpdatePassage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ pId, data }: { pId: number; data: Partial<CreatePassageInput> }) =>
      questionApi.updatePassage(pId, data),
    onSuccess: (_res, { pId }) => {
      qc.invalidateQueries({ queryKey: questionKeys.allPassages });
      qc.invalidateQueries({ queryKey: questionKeys.passageDetail(pId) });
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
