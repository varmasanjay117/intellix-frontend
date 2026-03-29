import type { Pagination } from "./course.types";

export type DashboardOverviewCard = {
  key: string;
  label: string;
  value: number;
};

export type DashboardOverview = {
  role: "admin" | "user";
  cards: DashboardOverviewCard[];
};

export type DashboardTodayActivity = {
  questionsToday: number;
  assessmentsToday: number;
};

export type DashboardUserReportRow = {
  id: string;
  name: string;
  email: string;
  roleName: string;
  createdAt: string;
  questionCount: number;
  courseCount: number;
  levelCount: number;
  assessmentCount: number;
};

export type DashboardUserReportResponse = {
  data: DashboardUserReportRow[];
  pagination: Pagination;
};
