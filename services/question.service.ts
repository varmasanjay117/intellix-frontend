import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { questionApi } from "@/api/question.api";
import { QuestionFilters } from "@/types/question.types";

export const questionKeys = {
  allQuestions: ["questions"] as const,
  questionsList: (filters: QuestionFilters, page: number, limit: number) =>
    ["questions", "list", filters, page, limit] as const,
  questionDetail: (qId: number) => ["questions", "detail", qId] as const,
  allPassages: ["passages"] as const,
  passagesList: (filters: object, page: number, limit: number) =>
    ["passages", "list", filters, page, limit] as const,
  passageDetail: (pId: number) => ["passages", "detail", pId] as const,
  passageQuestions: (pId: number) => ["passages", pId, "questions"] as const,
};

export function useGetAllQuestions(
  filters: QuestionFilters = {},
  page = 1,
  limit = 20
) {
  return useQuery({
    queryKey: questionKeys.questionsList(filters, page, limit),
    queryFn: () => questionApi.getAllQuestions(filters, page, limit),
    select: (res) => ({ data: res.data.data, pagination: res.data.pagination }),
  });
}

export function useGetAllPassages(
  filters: Pick<QuestionFilters, "courseId" | "levelId" | "topicId" | "status" | "search"> = {},
  page = 1,
  limit = 20
) {
  return useQuery({
    queryKey: questionKeys.passagesList(filters, page, limit),
    queryFn: () => questionApi.getAllPassages(filters, page, limit),
    select: (res) => ({ data: res.data.data, pagination: res.data.pagination }),
  });
}

export function useGetPassageQuestions(pId: number, enabled: boolean) {
  return useQuery({
    queryKey: questionKeys.passageQuestions(pId),
    queryFn: () => questionApi.getPassageQuestions(pId),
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

export function useDeletePassage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (pId: number) => questionApi.deletePassage(pId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: questionKeys.allPassages });
    },
  });
}
