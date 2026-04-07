import { ApiResponse, PaginatedApiResponse, Pagination } from "./course.types";

export interface Product {
  prdId: number;
  productId: string;
  productName: string;
  displayName: string;
  description?: string;
  price: number;
  thumbnailUrl?: string;
  isActive: boolean;
  createdAt: string;
}

export interface ProductCourseMap {
  mapId: number;
  prdId: number;
  cId: number;
  sequenceNo: number;
  courseId: string;
  courseName: string;
  courseDisplayName: string;
  icon?: string;
}

export interface ProductLevelMap {
  mapId: number;
  prdId: number;
  lId: number;
  cId: number;
  sequenceNo: number;
  levelId: string;
  levelName: string;
  levelDisplayName: string;
  icon?: string;
}

export interface ProductTopicMap {
  mapId: number;
  prdId: number;
  tId: number;
  lId: number;
  sequenceNo: number;
  topicId: string;
  topicName: string;
  topicDisplayName: string;
  icon?: string;
}

export interface ProductTopicTest {
  mapId: number;
  prdId: number;
  tId: number;
  testId: number;
  sequenceNo: number;
  testCode: string;
  title: string;
  type: string;
  status: string;
  duration?: number;
  totalMarks?: number;
}

export interface UserProductMap {
  mapId: number;
  userId: string;
  prdId: number;
  assignedAt: string;
  expiresAt?: string;
  userName: string;
  userEmail: string;
}

export interface ProductDetail extends Product {
  courses: Array<
    ProductCourseMap & {
      levels: Array<
        ProductLevelMap & {
          topics: Array<ProductTopicMap & { tests: ProductTopicTest[] }>;
        }
      >;
    }
  >;
}

export type { ApiResponse, PaginatedApiResponse, Pagination };
