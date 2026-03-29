import { useQuery } from "@tanstack/react-query";

import { dashboardApi } from "@/api/dashboard.api";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  overview: ["dashboard", "overview"] as const,
  activity: ["dashboard", "activity"] as const,
  userReport: (params: { page: number; limit: number; q?: string }) =>
    ["dashboard", "user-report", params] as const,
};

export function useDashboardOverview() {
  return useQuery({
    queryKey: dashboardKeys.overview,
    queryFn: () => dashboardApi.getOverview(),
    select: (response) => response.data.data,
  });
}

export function useDashboardTodayActivity() {
  return useQuery({
    queryKey: dashboardKeys.activity,
    queryFn: () => dashboardApi.getTodayActivity(),
    select: (response) => response.data.data,
  });
}

export function useDashboardUserReport(
  params: { page: number; limit: number; q?: string },
  enabled: boolean,
) {
  return useQuery({
    queryKey: dashboardKeys.userReport(params),
    queryFn: () => dashboardApi.getUserReport(params),
    select: (response) => ({
      data: response.data.data,
      pagination: response.data.pagination,
    }),
    enabled,
  });
}
