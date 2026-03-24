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
import { Course } from "@/types/course.types";
import { courseFormSchema, CourseFormValues } from "@/schemas/course.schema";
import { useCreateCourse, useUpdateCourse } from "@/services/course.service";

interface CourseDrawerProps {
  open: boolean;
  onClose: () => void;
  course?: Course | null;
}

export function CourseDrawer({ open, onClose, course }: CourseDrawerProps) {
  const isEdit = !!course;
  const createMutation = useCreateCourse();
  const updateMutation = useUpdateCourse();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CourseFormValues>({
    resolver: zodResolver(courseFormSchema),
    defaultValues: { sequenceNo: 1 },
  });

  useEffect(() => {
    if (open) {
      if (course) {
        reset({
          courseName: course.courseName,
          courseDisplayName: course.courseDisplayName,
          icon: course.icon ?? "",
          sequenceNo: course.sequenceNo,
          description: course.description ?? "",
          isActive: course.isActive,
        });
      } else {
        reset({ courseName: "", courseDisplayName: "", icon: "", sequenceNo: 1, description: "", isActive: undefined });
      }
    }
  }, [open, course, reset]);

  const iconValue = watch("icon");
  const isActiveValue = watch("isActive");
  const isPending = createMutation.isPending || updateMutation.isPending;

  const onSubmit = async (data: CourseFormValues) => {
    const payload = {
      ...data,
      icon: data.icon === "" ? undefined : data.icon,
      description: data.description === "" ? undefined : data.description,
    };

    try {
      if (isEdit && course) {
        await updateMutation.mutateAsync({ cId: course.cId, data: payload });
        toast.success("Course updated successfully");
      } else {
        const { isActive: _ia, ...createPayload } = payload;
        await createMutation.mutateAsync(createPayload);
        toast.success("Course created successfully");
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
          <SheetTitle>{isEdit ? "Edit Course" : "Add Course"}</SheetTitle>
          <SheetDescription>
            {isEdit
              ? "Update the course details below."
              : "Fill in the details to create a new course."}
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit(onSubmit)} id="course-form" className="flex flex-col h-full">
          <SheetBody className="flex flex-col gap-5">
            {/* Course Name */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="courseName">
                Course Name <span className="text-destructive">*</span>
              </Label>
              <Input id="courseName" placeholder="e.g. web-development" {...register("courseName")} />
              {errors.courseName && (
                <p className="text-xs text-destructive">{errors.courseName.message}</p>
              )}
            </div>

            {/* Display Name */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="courseDisplayName">
                Display Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="courseDisplayName"
                placeholder="e.g. Web Development"
                {...register("courseDisplayName")}
              />
              {errors.courseDisplayName && (
                <p className="text-xs text-destructive">{errors.courseDisplayName.message}</p>
              )}
            </div>

            {/* Icon URL */}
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

            {/* Sequence No */}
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
                    Toggle to activate or deactivate this course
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
              form="course-form"
              size="sm"
              className="h-9 px-4"
              disabled={isPending}
            >
              {isPending ? "Saving..." : isEdit ? "Update Course" : "Create Course"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
