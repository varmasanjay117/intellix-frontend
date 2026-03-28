import type { ApiResponse, PaginatedApiResponse } from "./course.types"
import type { Passage, Question } from "./question.types"

export type TestType =
  | "PRACTICE"
  | "MOCK"
  | "SECTIONAL"
  | "PREVIOUS_YEAR"
  | "CUSTOM"
  | "LIVE"

export type TestStatus = "DRAFT" | "REVIEW" | "PUBLISHED" | "ARCHIVED"
export type TestVisibility = "PUBLIC" | "PREMIUM" | "PRIVATE"
export type SectionType = "FIXED" | "OPTIONAL"
export type TestMapTarget = "COURSE" | "LEVEL" | "TOPIC"

export interface TestMapInput {
  targetType: TestMapTarget
  cId?: number | null
  lId?: number | null
  tId?: number | null
}

export interface FullTestQuestionInput {
  qId?: number | null
  pId?: number | null
  sequenceNo: number
  marksOverride?: number | null
  negativeMarksOverride?: number | null
}

export interface FullTestSectionInput {
  name: string
  description?: string | null
  sequenceNo: number
  type: SectionType
  totalQuestionsInSection: number
  questionsToAttempt?: number | null
  duration?: number | null
  totalMarks: number
  negativeMarking: boolean
  questions: FullTestQuestionInput[]
}

export interface SaveFullTestInput {
  title: string
  description?: string | null
  instructions?: string | null
  thumbnailUrl?: string | null
  videoUrl?: string | null
  type: TestType
  status: TestStatus
  visibility: TestVisibility
  duration: number
  startTime?: string | null
  endTime?: string | null
  totalMarks: number
  passingMarks?: number | null
  totalQuestions: number
  negativeMarking: boolean
  shuffleQuestions: boolean
  shuffleOptions: boolean
  showResult: boolean
  showSolution: boolean
  allowReview: boolean
  maxAttempts: number
  language: string
  tags?: string[] | null
  isPremium: boolean
  maps: TestMapInput[]
  sections: FullTestSectionInput[]
}

export interface TestListItem {
  testId: number
  testCode: string
  title: string
  thumbnailUrl?: string | null
  videoUrl?: string | null
  type: TestType
  status: TestStatus
  visibility: TestVisibility
  duration: number
  totalMarks: number
  passingMarks?: number | null
  totalQuestions: number
  isPremium: boolean
  tags?: string[] | null
  createdAt: string
}

export interface TestQuestionItem {
  testQuestionId: number
  sequenceNo: number
  marksOverride?: number | null
  negativeMarksOverride?: number | null
  type: "QUESTION" | "PASSAGE"
  question?: Question | null
  passage?: (Passage & { questions: Question[] }) | null
}

export interface FullTestSection {
  sectionId: number
  name: string
  description?: string | null
  sequenceNo: number
  type: SectionType
  totalQuestionsInSection: number
  questionsToAttempt?: number | null
  duration?: number | null
  totalMarks: number
  negativeMarking: boolean
  questions: Array<TestQuestionItem | null>
}

export interface FullTest {
  testId: number
  testCode: string
  title: string
  description?: string | null
  instructions?: string | null
  thumbnailUrl?: string | null
  videoUrl?: string | null
  type: TestType
  status: TestStatus
  visibility: TestVisibility
  duration: number
  startTime?: string | null
  endTime?: string | null
  totalMarks: number
  passingMarks?: number | null
  totalQuestions: number
  negativeMarking: boolean
  shuffleQuestions: boolean
  shuffleOptions: boolean
  showResult: boolean
  showSolution: boolean
  allowReview: boolean
  maxAttempts: number
  language: string
  tags?: string[] | null
  isPremium: boolean
  createdAt: string
  updatedAt?: string | null
  maps: Array<
    TestMapInput & {
      mapId: number
      testId: number
      createdBy: string
      createdAt: string
    }
  >
  sections: FullTestSection[]
}

export type { ApiResponse, PaginatedApiResponse }
