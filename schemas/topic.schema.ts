import { z } from "zod";

export const createTopicSchema = z.object({
  lId: z.number().int().positive("Level ID must be a positive integer"),
  topicName: z.string().min(2, "Topic name must be at least 2 characters"),
  topicDisplayName: z.string().min(2, "Display name must be at least 2 characters"),
  icon: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  sequenceNo: z.number().int().positive("Sequence must be a positive integer").default(1),
  description: z.string().optional(),
});

export const updateTopicSchema = createTopicSchema.partial().extend({
  isActive: z.boolean().optional(),
});

export const topicFormSchema = z.object({
  lId: z.number().int().positive("Level ID must be a positive integer"),
  topicName: z.string().min(2, "Topic name must be at least 2 characters"),
  topicDisplayName: z.string().min(2, "Display name must be at least 2 characters"),
  icon: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  sequenceNo: z.number().int().positive("Sequence must be a positive integer"),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
});

export type CreateTopicInput = z.infer<typeof createTopicSchema>;
export type UpdateTopicInput = z.infer<typeof updateTopicSchema>;
export type TopicFormValues = z.infer<typeof topicFormSchema>;
