import { AxiosResponse } from "axios";

import apiClient from "./axios";
import type { ApiResponse, PaginatedApiResponse } from "@/types/course.types";
import type {
  DashboardOverview,
  DashboardTodayActivity,
  DashboardUserReportRow,
} from "@/types/dashboard.types";

export const dashboardApi = {
  getOverview: (): Promise<AxiosResponse<ApiResponse<DashboardOverview>>> =>
    apiClient.get("/dashboard/overview"),

  getTodayActivity: (): Promise<AxiosResponse<ApiResponse<DashboardTodayActivity>>> =>
    apiClient.get("/dashboard/activity-today"),

  getUserReport: (params: { page?: number; limit?: number; q?: string }) =>
    apiClient.get<
      PaginatedApiResponse<DashboardUserReportRow>
    >("/dashboard/user-report", {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 10,
        q: params.q?.trim() || undefined,
      },
    }),
};
