import { AxiosResponse } from "axios";
import apiClient from "./axios";
import {
  ApiResponse,
  LeaderboardEntry,
  PaginatedApiResponse,
  Role,
  User,
  UserPoints,
} from "@/types/user.types";
import { CreateUserInput, UpdateUserInput } from "@/schemas/user.schema";

export const userApi = {
  getAll: (page = 1, limit = 20): Promise<AxiosResponse<PaginatedApiResponse<User>>> =>
    apiClient.get("/users", { params: { page, limit } }),

  getById: (id: string): Promise<AxiosResponse<ApiResponse<User>>> =>
    apiClient.get(`/users/${id}`),

  getPoints: (id: string): Promise<AxiosResponse<ApiResponse<UserPoints>>> =>
    apiClient.get(`/users/${id}/points`),

  getRoles: (): Promise<AxiosResponse<ApiResponse<Role[]>>> =>
    apiClient.get("/users/roles"),

  getLeaderboard: (): Promise<AxiosResponse<ApiResponse<LeaderboardEntry[]>>> =>
    apiClient.get("/leaderboard"),

  create: (data: CreateUserInput): Promise<AxiosResponse<ApiResponse<User>>> =>
    apiClient.post("/users", data),

  update: (id: string, data: UpdateUserInput): Promise<AxiosResponse<ApiResponse<User>>> =>
    apiClient.patch(`/users/${id}`, data),

  delete: (id: string): Promise<AxiosResponse<ApiResponse<null>>> =>
    apiClient.delete(`/users/${id}`),
};
