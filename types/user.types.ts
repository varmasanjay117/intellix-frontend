import { ApiResponse, PaginatedApiResponse } from "./course.types";

export interface Role {
  id: string;
  name: string;
  description?: string | null;
}

export interface User {
  id: string;
  name: string;
  email: string;
  isEmailVerified: boolean;
  points: number;
  roleId: string;
  roleName: string;
  roleDescription?: string | null;
  createdAt: string;
}

export interface PointTransaction {
  id: number;
  quiz_attempt_id: string;
  question_id: number;
  question_code: string;
  points_awarded: number;
  created_at: string;
}

export interface UserPoints {
  user_id: string;
  username: string;
  email: string;
  points: number;
  transactions: PointTransaction[];
}

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  username: string;
  email: string;
  points: number;
}

export type { ApiResponse, PaginatedApiResponse };
