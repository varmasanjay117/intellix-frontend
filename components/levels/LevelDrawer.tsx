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
import { Level } from "@/types/level.types";
import { levelFormSchema, LevelFormValues } from "@/schemas/level.schema";
import { useCreateLevel, useUpdateLevel } from "@/services/level.service";

interface LevelDrawerProps {
  open: boolean;
  onClose: () => void;
  level?: Level | null;
  cId: number;
}

export function LevelDrawer({ open, onClose, level, cId }: LevelDrawerProps) {
  const isEdit = !!level;
  const createMutation = useCreateLevel();
  const updateMutation = useUpdateLevel();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<LevelFormValues>({
    resolver: zodResolver(levelFormSchema),
    defaultValues: { sequenceNo: 1, cId },
  });

  useEffect(() => {
    if (open) {
      if (level) {
        reset({
          cId: level.cId,
          levelName: level.levelName,
          levelDisplayName: level.levelDisplayName,
          icon: level.icon ?? "",
          sequenceNo: level.sequenceNo,
          description: level.description ?? "",
          isActive: level.isActive,
        });
      } else {
        reset({ cId, levelName: "", levelDisplayName: "", icon: "", sequenceNo: 1, description: "", isActive: undefined });
      }
    }
  }, [open, level, cId, reset]);

  const iconValue = watch("icon");
  const isActiveValue = watch("isActive");
  const isPending = createMutation.isPending || updateMutation.isPending;

  const onSubmit = async (data: LevelFormValues) => {
    const payload = {
      ...data,
      icon: data.icon === "" ? undefined : data.icon,
      description: data.description === "" ? undefined : data.description,
    };

    try {
      if (isEdit && level) {
        await updateMutation.mutateAsync({ lId: level.lId, data: payload });
        toast.success("Level updated successfully");
      } else {
        const { isActive: _ia, ...createPayload } = payload;
        await createMutation.mutateAsync(createPayload);
        toast.success("Level created successfully");
      }
      onClose();
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? "Something went wrong";
      toast.error(msg);
    }
  };

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{isEdit ? "Edit Level" : "Add Level"}</SheetTitle>
          <SheetDescription>
            {isEdit
              ? "Update the level details below."
              : "Fill in the details to create a new level."}
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit(onSubmit)} id="level-form" className="flex flex-col h-full">
          <SheetBody className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="levelName">
                Level Name <span className="text-destructive">*</span>
              </Label>
              <Input id="levelName" placeholder="e.g. beginner" {...register("levelName")} />
              {errors.levelName && (
                <p className="text-xs text-destructive">{errors.levelName.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="levelDisplayName">
                Display Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="levelDisplayName"
                placeholder="e.g. Beginner"
                {...register("levelDisplayName")}
              />
              {errors.levelDisplayName && (
                <p className="text-xs text-destructive">{errors.levelDisplayName.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="icon">Icon URL</Label>
              <Input
                id="icon"
                placeholder="https://example.com/icon.png"
                {...register("icon")}
              />
              {errors.icon && (
                <p className="text-xs text-destructive">{errors.icon.message}</p>
              )}
              {iconValue && !errors.icon && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={iconValue}
                  alt="Icon preview"
                  className="h-10 w-10 rounded-md border object-cover"
                  onError={(e) => (e.currentTarget.style.display = "none")}
                />
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="sequenceNo">Sequence No</Label>
              <Input
                id="sequenceNo"
                type="number"
                min={1}
                {...register("sequenceNo", { valueAsNumber: true })}
              />
              {errors.sequenceNo && (
                <p className="text-xs text-destructive">{errors.sequenceNo.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Optional description..."
                rows={3}
                {...register("description")}
              />
            </div>

            {isEdit && (
              <div className="flex items-center justify-between rounded-lg border border-border p-3">
                <div>
                  <p className="text-sm font-medium">Active Status</p>
                  <p className="text-xs text-muted-foreground">
                    Toggle to activate or deactivate this level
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
              form="level-form"
              size="sm"
              className="h-9 px-4"
              disabled={isPending}
            >
              {isPending ? "Saving..." : isEdit ? "Update Level" : "Create Level"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
