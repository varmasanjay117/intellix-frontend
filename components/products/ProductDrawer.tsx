"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  SheetBody,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Product } from "@/types/product.types";
import { productFormSchema, ProductFormValues } from "@/schemas/product.schema";
import { useCreateProduct, useUpdateProduct } from "@/services/product.service";
import { ImageUpload } from "@/components/shared/ImageUpload";

interface ProductDrawerProps {
  open: boolean;
  onClose: () => void;
  product?: Product | null;
}

export function ProductDrawer({ open, onClose, product }: ProductDrawerProps) {
  const isEdit = !!product;
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: { price: 0 },
  });

  useEffect(() => {
    if (open) {
      if (product) {
        reset({
          productName: product.productName,
          displayName: product.displayName,
          description: product.description ?? "",
          price: product.price,
          thumbnailUrl: product.thumbnailUrl ?? "",
          isActive: product.isActive,
        });
      } else {
        reset({
          productName: "",
          displayName: "",
          description: "",
          price: 0,
          thumbnailUrl: "",
          isActive: undefined,
        });
      }
    }
  }, [open, product, reset]);

  const thumbnailValue = watch("thumbnailUrl");
  const isActiveValue = watch("isActive");
  const isPending = createMutation.isPending || updateMutation.isPending;

  const onSubmit = async (data: ProductFormValues) => {
    const payload = {
      ...data,
      thumbnailUrl: data.thumbnailUrl === "" ? undefined : data.thumbnailUrl,
      description: data.description === "" ? undefined : data.description,
    };

    try {
      if (isEdit && product) {
        await updateMutation.mutateAsync({ prdId: product.prdId, data: payload });
        toast.success("Product updated successfully");
      } else {
        const { isActive: _ia, ...createPayload } = payload;
        await createMutation.mutateAsync(createPayload);
        toast.success("Product created successfully");
      }
      onClose();
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : (err as { response?: { data?: { message?: string } } })?.response
              ?.data?.message ?? "Something went wrong";
      toast.error(msg);
    }
  };

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{isEdit ? "Edit Product" : "Add Product"}</SheetTitle>
          <SheetDescription>
            {isEdit
              ? "Update the product details below."
              : "Fill in the details to create a new product."}
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          id="product-form"
          className="flex flex-col h-full"
        >
          <SheetBody className="flex flex-col gap-5">
            {/* Product Name */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="productName">
                Product Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="productName"
                placeholder="e.g. jee-mains-2025"
                {...register("productName")}
              />
              {errors.productName && (
                <p className="text-xs text-destructive">
                  {errors.productName.message}
                </p>
              )}
            </div>

            {/* Display Name */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="displayName">
                Display Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="displayName"
                placeholder="e.g. JEE Mains 2025"
                {...register("displayName")}
              />
              {errors.displayName && (
                <p className="text-xs text-destructive">
                  {errors.displayName.message}
                </p>
              )}
            </div>

            {/* Thumbnail */}
            <ImageUpload
              value={thumbnailValue}
              onChange={(url) =>
                setValue("thumbnailUrl", url, { shouldValidate: true })
              }
              label="Thumbnail"
            />

            {/* Price */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="price">
                Price (in paise) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="price"
                type="number"
                min={0}
                placeholder="0 for free"
                {...register("price", { valueAsNumber: true })}
              />
              <p className="text-xs text-muted-foreground">
                Enter in paise (e.g. 49900 = ₹499.00). Use 0 for free.
              </p>
              {errors.price && (
                <p className="text-xs text-destructive">
                  {errors.price.message}
                </p>
              )}
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Optional description..."
                rows={3}
                {...register("description")}
              />
            </div>

            {/* Is Active (edit only) */}
            {isEdit && (
              <div className="flex items-center justify-between rounded-lg border border-border p-3">
                <div>
                  <p className="text-sm font-medium">Active Status</p>
                  <p className="text-xs text-muted-foreground">
                    Toggle to activate or deactivate this product
                  </p>
                </div>
                <Switch
                  checked={!!isActiveValue}
                  onCheckedChange={(v) => setValue("isActive", v)}
                />
              </div>
            )}
          </SheetBody>

          <SheetFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-9 px-4"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="product-form"
              size="sm"
              className="h-9 px-4"
              disabled={isPending}
            >
              {isPending
                ? "Saving..."
                : isEdit
                  ? "Update Product"
                  : "Create Product"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
