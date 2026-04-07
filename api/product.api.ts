import { AxiosResponse } from "axios";
import apiClient from "./axios";
import {
  Product,
  ProductDetail,
  ProductCourseMap,
  ProductLevelMap,
  ProductTopicMap,
  ProductTopicTest,
  UserProductMap,
  ApiResponse,
  PaginatedApiResponse,
} from "@/types/product.types";
import { CreateProductInput, UpdateProductInput } from "@/schemas/product.schema";

// ─── Product CRUD ─────────────────────────────────────────────────────────────

export const productApi = {
  getAll: (
    page = 1,
    limit = 20,
  ): Promise<AxiosResponse<PaginatedApiResponse<Product>>> =>
    apiClient.get("/products", { params: { page, limit } }),

  getById: (prdId: number): Promise<AxiosResponse<ApiResponse<Product>>> =>
    apiClient.get(`/products/${prdId}`),

  getDetail: (
    prdId: number,
  ): Promise<AxiosResponse<ApiResponse<ProductDetail>>> =>
    apiClient.get(`/products/${prdId}/detail`),

  create: (
    data: CreateProductInput,
  ): Promise<AxiosResponse<ApiResponse<Product>>> =>
    apiClient.post("/products", data),

  update: (
    prdId: number,
    data: UpdateProductInput,
  ): Promise<AxiosResponse<ApiResponse<Product>>> =>
    apiClient.patch(`/products/${prdId}`, data),

  delete: (prdId: number): Promise<AxiosResponse<ApiResponse<null>>> =>
    apiClient.delete(`/products/${prdId}`),

  // ─── Course mapping ─────────────────────────────────────────────────────────

  addCourse: (data: {
    prdId: number;
    cId: number;
    sequenceNo?: number;
  }): Promise<AxiosResponse<ApiResponse<ProductCourseMap>>> =>
    apiClient.post("/products/courses", data),

  removeCourse: (mapId: number): Promise<AxiosResponse<ApiResponse<null>>> =>
    apiClient.delete(`/products/courses/${mapId}`),

  getCoursesForProduct: (
    prdId: number,
  ): Promise<AxiosResponse<ApiResponse<ProductCourseMap[]>>> =>
    apiClient.get(`/products/${prdId}/courses`),

  // ─── Level mapping ──────────────────────────────────────────────────────────

  addLevel: (data: {
    prdId: number;
    lId: number;
    sequenceNo?: number;
  }): Promise<AxiosResponse<ApiResponse<ProductLevelMap>>> =>
    apiClient.post("/products/levels", data),

  removeLevel: (mapId: number): Promise<AxiosResponse<ApiResponse<null>>> =>
    apiClient.delete(`/products/levels/${mapId}`),

  getLevelsForProduct: (
    prdId: number,
  ): Promise<AxiosResponse<ApiResponse<ProductLevelMap[]>>> =>
    apiClient.get(`/products/${prdId}/levels`),

  // ─── Topic mapping ──────────────────────────────────────────────────────────

  addTopic: (data: {
    prdId: number;
    tId: number;
    sequenceNo?: number;
  }): Promise<AxiosResponse<ApiResponse<ProductTopicMap>>> =>
    apiClient.post("/products/topics", data),

  removeTopic: (mapId: number): Promise<AxiosResponse<ApiResponse<null>>> =>
    apiClient.delete(`/products/topics/${mapId}`),

  getTopicsForProduct: (
    prdId: number,
  ): Promise<AxiosResponse<ApiResponse<ProductTopicMap[]>>> =>
    apiClient.get(`/products/${prdId}/topics`),

  // ─── Topic test mapping ─────────────────────────────────────────────────────

  addTopicTest: (data: {
    prdId: number;
    tId: number;
    testId: number;
    sequenceNo?: number;
  }): Promise<AxiosResponse<ApiResponse<ProductTopicTest>>> =>
    apiClient.post("/products/topic-tests", data),

  removeTopicTest: (mapId: number): Promise<AxiosResponse<ApiResponse<null>>> =>
    apiClient.delete(`/products/topic-tests/${mapId}`),

  getTestsForProductTopic: (
    prdId: number,
    tId: number,
  ): Promise<AxiosResponse<ApiResponse<ProductTopicTest[]>>> =>
    apiClient.get(`/products/${prdId}/topics/${tId}/tests`),

  // ─── User assignment ────────────────────────────────────────────────────────

  assignUser: (data: {
    userId: string;
    prdId: number;
    expiresAt?: string;
  }): Promise<AxiosResponse<ApiResponse<UserProductMap>>> =>
    apiClient.post("/products/assignments", data),

  unassignUser: (mapId: number): Promise<AxiosResponse<ApiResponse<null>>> =>
    apiClient.delete(`/products/assignments/${mapId}`),

  getUsersForProduct: (
    prdId: number,
    page = 1,
    limit = 20,
  ): Promise<AxiosResponse<PaginatedApiResponse<UserProductMap>>> =>
    apiClient.get(`/products/${prdId}/users`, { params: { page, limit } }),

  getProductsForUser: (
    userId: string,
    page = 1,
    limit = 20,
  ): Promise<AxiosResponse<PaginatedApiResponse<Product>>> =>
    apiClient.get(`/products/users/${userId}/products`, {
      params: { page, limit },
    }),
};
