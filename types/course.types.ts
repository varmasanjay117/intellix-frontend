export interface Course {
  cId: number;
  courseId: string;
  courseName: string;
  courseDisplayName: string;
  icon?: string;
  sequenceNo: number;
  description?: string;
  isActive: boolean;
  createdAt: string;
}

export interface ApiResponse<T> {
  message: string;
  data: T;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedApiResponse<T> {
  message: string;
  data: T[];
  pagination: Pagination;
}