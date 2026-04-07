import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { productApi } from "@/api/product.api";
import { CreateProductInput, UpdateProductInput } from "@/schemas/product.schema";

export const productKeys = {
  all: ["products"] as const,
  detail: (prdId: number) => ["products", prdId] as const,
  fullDetail: (prdId: number) => ["products", prdId, "detail"] as const,
  courses: (prdId: number) => ["products", prdId, "courses"] as const,
  levels: (prdId: number) => ["products", prdId, "levels"] as const,
  topics: (prdId: number) => ["products", prdId, "topics"] as const,
  topicTests: (prdId: number, tId: number) =>
    ["products", prdId, "topics", tId, "tests"] as const,
  users: (prdId: number) => ["products", prdId, "users"] as const,
};

// ─── Product CRUD ─────────────────────────────────────────────────────────────

export function useGetAllProducts(page = 1, limit = 20) {
  return useQuery({
    queryKey: [...productKeys.all, page, limit],
    queryFn: () => productApi.getAll(page, limit),
    select: (res) => ({ data: res.data.data, pagination: res.data.pagination }),
  });
}

export function useGetProductById(prdId: number) {
  return useQuery({
    queryKey: productKeys.detail(prdId),
    queryFn: () => productApi.getById(prdId),
    select: (res) => res.data.data,
    enabled: !!prdId,
  });
}

export function useGetProductDetail(prdId: number) {
  return useQuery({
    queryKey: productKeys.fullDetail(prdId),
    queryFn: () => productApi.getDetail(prdId),
    select: (res) => res.data.data,
    enabled: !!prdId,
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateProductInput) => productApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: productKeys.all });
    },
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      prdId,
      data,
    }: {
      prdId: number;
      data: UpdateProductInput;
    }) => productApi.update(prdId, data),
    onSuccess: (_res, { prdId }) => {
      qc.invalidateQueries({ queryKey: productKeys.all });
      qc.invalidateQueries({ queryKey: productKeys.detail(prdId) });
      qc.invalidateQueries({ queryKey: productKeys.fullDetail(prdId) });
    },
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (prdId: number) => productApi.delete(prdId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: productKeys.all });
    },
  });
}

// ─── Course mapping ───────────────────────────────────────────────────────────

export function useAddCourseToProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { prdId: number; cId: number; sequenceNo?: number }) =>
      productApi.addCourse(data),
    onSuccess: (_res, { prdId }) => {
      qc.invalidateQueries({ queryKey: productKeys.fullDetail(prdId) });
      qc.invalidateQueries({ queryKey: productKeys.courses(prdId) });
    },
  });
}

export function useRemoveCourseFromProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ mapId, prdId }: { mapId: number; prdId: number }) =>
      productApi.removeCourse(mapId),
    onSuccess: (_res, { prdId }) => {
      qc.invalidateQueries({ queryKey: productKeys.fullDetail(prdId) });
      qc.invalidateQueries({ queryKey: productKeys.courses(prdId) });
    },
  });
}

// ─── Level mapping ────────────────────────────────────────────────────────────

export function useAddLevelToProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { prdId: number; lId: number; sequenceNo?: number }) =>
      productApi.addLevel(data),
    onSuccess: (_res, { prdId }) => {
      qc.invalidateQueries({ queryKey: productKeys.fullDetail(prdId) });
      qc.invalidateQueries({ queryKey: productKeys.levels(prdId) });
    },
  });
}

export function useRemoveLevelFromProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ mapId, prdId }: { mapId: number; prdId: number }) =>
      productApi.removeLevel(mapId),
    onSuccess: (_res, { prdId }) => {
      qc.invalidateQueries({ queryKey: productKeys.fullDetail(prdId) });
      qc.invalidateQueries({ queryKey: productKeys.levels(prdId) });
    },
  });
}

// ─── Topic mapping ────────────────────────────────────────────────────────────

export function useAddTopicToProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { prdId: number; tId: number; sequenceNo?: number }) =>
      productApi.addTopic(data),
    onSuccess: (_res, { prdId }) => {
      qc.invalidateQueries({ queryKey: productKeys.fullDetail(prdId) });
      qc.invalidateQueries({ queryKey: productKeys.topics(prdId) });
    },
  });
}

export function useRemoveTopicFromProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ mapId, prdId }: { mapId: number; prdId: number }) =>
      productApi.removeTopic(mapId),
    onSuccess: (_res, { prdId }) => {
      qc.invalidateQueries({ queryKey: productKeys.fullDetail(prdId) });
      qc.invalidateQueries({ queryKey: productKeys.topics(prdId) });
    },
  });
}

// ─── Topic test mapping ───────────────────────────────────────────────────────

export function useAddTopicTest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      prdId: number;
      tId: number;
      testId: number;
      sequenceNo?: number;
    }) => productApi.addTopicTest(data),
    onSuccess: (_res, { prdId, tId }) => {
      qc.invalidateQueries({ queryKey: productKeys.fullDetail(prdId) });
      qc.invalidateQueries({ queryKey: productKeys.topicTests(prdId, tId) });
    },
  });
}

export function useRemoveTopicTest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      mapId,
      prdId,
      tId,
    }: {
      mapId: number;
      prdId: number;
      tId: number;
    }) => productApi.removeTopicTest(mapId),
    onSuccess: (_res, { prdId, tId }) => {
      qc.invalidateQueries({ queryKey: productKeys.fullDetail(prdId) });
      qc.invalidateQueries({ queryKey: productKeys.topicTests(prdId, tId) });
    },
  });
}

// ─── User assignment ──────────────────────────────────────────────────────────

export function useAssignUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      userId: string;
      prdId: number;
      expiresAt?: string;
    }) => productApi.assignUser(data),
    onSuccess: (_res, { prdId }) => {
      qc.invalidateQueries({ queryKey: productKeys.users(prdId) });
    },
  });
}

export function useUnassignUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ mapId, prdId }: { mapId: number; prdId: number }) =>
      productApi.unassignUser(mapId),
    onSuccess: (_res, { prdId }) => {
      qc.invalidateQueries({ queryKey: productKeys.users(prdId) });
    },
  });
}

export function useGetUsersForProduct(prdId: number, page = 1, limit = 20) {
  return useQuery({
    queryKey: [...productKeys.users(prdId), page, limit],
    queryFn: () => productApi.getUsersForProduct(prdId, page, limit),
    select: (res) => ({ data: res.data.data, pagination: res.data.pagination }),
    enabled: !!prdId,
  });
}
