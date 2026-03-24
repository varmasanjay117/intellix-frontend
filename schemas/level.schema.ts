import { z } from "zod";

export const createLevelSchema = z.object({
  cId: z.number().int().positive("Course ID must be a positive integer"),
  levelName: z.string().min(2, "Level name must be at least 2 characters"),
  levelDisplayName: z.string().min(2, "Display name must be at least 2 characters"),
  icon: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  sequenceNo: z.number().int().positive("Sequence must be a positive integer").default(1),
  description: z.string().optional(),
});

export const updateLevelSchema = createLevelSchema.partial().extend({
  isActive: z.boolean().optional(),
});

export const levelFormSchema = z.object({
  cId: z.number().int().positive("Course ID must be a positive integer"),
  levelName: z.string().min(2, "Level name must be at least 2 characters"),
  levelDisplayName: z.string().min(2, "Display name must be at least 2 characters"),
  icon: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  sequenceNo: z.number().int().positive("Sequence must be a positive integer"),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
});

export type CreateLevelInput = z.infer<typeof createLevelSchema>;
export type UpdateLevelInput = z.infer<typeof updateLevelSchema>;
export type LevelFormValues = z.infer<typeof levelFormSchema>;
