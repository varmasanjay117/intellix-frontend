import { z } from "zod";

export const createCourseSchema = z.object({
  courseName: z.string().min(2, "Course name must be at least 2 characters"),
  courseDisplayName: z.string().min(2, "Display name must be at least 2 characters"),
  icon: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  sequenceNo: z.number().int().positive("Sequence must be a positive integer").default(1),
  description: z.string().optional(),
});

export const updateCourseSchema = createCourseSchema.partial().extend({
  isActive: z.boolean().optional(),
});

// Single form schema covering all possible fields
export const courseFormSchema = z.object({
  courseName: z.string().min(2, "Course name must be at least 2 characters"),
  courseDisplayName: z.string().min(2, "Display name must be at least 2 characters"),
  icon: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  sequenceNo: z.number().int().positive("Sequence must be a positive integer"),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
});

export type CreateCourseInput = z.infer<typeof createCourseSchema>;
export type UpdateCourseInput = z.infer<typeof updateCourseSchema>;
export type CourseFormValues = z.infer<typeof courseFormSchema>;
