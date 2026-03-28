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
  roleId: string;
  roleName: string;
  roleDescription?: string | null;
  createdAt: string;
}

export type { ApiResponse, PaginatedApiResponse };
