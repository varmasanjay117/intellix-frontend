import { z } from "zod";

export const createProductSchema = z.object({
  productName: z.string().min(2, "Product name must be at least 2 characters"),
  displayName: z.string().min(2, "Display name must be at least 2 characters"),
  description: z.string().optional(),
  price: z.number().int().min(0, "Price must be 0 or more").default(0),
  thumbnailUrl: z
    .string()
    .url("Must be a valid URL")
    .optional()
    .or(z.literal("")),
});

export const updateProductSchema = createProductSchema.partial().extend({
  isActive: z.boolean().optional(),
});

export const productFormSchema = z.object({
  productName: z.string().min(2, "Product name must be at least 2 characters"),
  displayName: z.string().min(2, "Display name must be at least 2 characters"),
  description: z.string().optional(),
  price: z.number().int().min(0, "Price must be 0 or more"),
  thumbnailUrl: z
    .string()
    .url("Must be a valid URL")
    .optional()
    .or(z.literal("")),
  isActive: z.boolean().optional(),
});

export const assignUserSchema = z.object({
  userId: z.string().uuid("Must be a valid user ID"),
  prdId: z.number().int().positive(),
  expiresAt: z.string().optional(),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductFormValues = z.infer<typeof productFormSchema>;
export type AssignUserFormValues = z.infer<typeof assignUserSchema>;
