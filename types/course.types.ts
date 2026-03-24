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