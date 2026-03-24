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
import { Topic } from "@/types/topic.types";
import { topicFormSchema, TopicFormValues } from "@/schemas/topic.schema";
import { useCreateTopic, useUpdateTopic } from "@/services/topic.service";

interface TopicDrawerProps {
  open: boolean;
  onClose: () => void;
  topic?: Topic | null;
  lId: number;
}

export function TopicDrawer({ open, onClose, topic, lId }: TopicDrawerProps) {
  const isEdit = !!topic;
  const createMutation = useCreateTopic();
  const updateMutation = useUpdateTopic();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TopicFormValues>({
    resolver: zodResolver(topicFormSchema),
    defaultValues: { sequenceNo: 1, lId },
  });

  useEffect(() => {
    if (open) {
      if (topic) {
        reset({
          lId: topic.lId,
          topicName: topic.topicName,
          topicDisplayName: topic.topicDisplayName,
          icon: topic.icon ?? "",
          sequenceNo: topic.sequenceNo,
          description: topic.description ?? "",
          isActive: topic.isActive,
        });
      } else {
        reset({ lId, topicName: "", topicDisplayName: "", icon: "", sequenceNo: 1, description: "", isActive: undefined });
      }
    }
  }, [open, topic, lId, reset]);

  const iconValue = watch("icon");
  const isActiveValue = watch("isActive");
  const isPending = createMutation.isPending || updateMutation.isPending;

  const onSubmit = async (data: TopicFormValues) => {
    const payload = {
      ...data,
      icon: data.icon === "" ? undefined : data.icon,
      description: data.description === "" ? undefined : data.description,
    };

    try {
      if (isEdit && topic) {
        await updateMutation.mutateAsync({ tId: topic.tId, data: payload });
        toast.success("Topic updated successfully");
      } else {
        const { isActive: _ia, ...createPayload } = payload;
        await createMutation.mutateAsync(createPayload);
        toast.success("Topic created successfully");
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
          <SheetTitle>{isEdit ? "Edit Topic" : "Add Topic"}</SheetTitle>
          <SheetDescription>
            {isEdit
              ? "Update the topic details below."
              : "Fill in the details to create a new topic."}
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit(onSubmit)} id="topic-form" className="flex flex-col h-full">
          <SheetBody className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="topicName">
                Topic Name <span className="text-destructive">*</span>
              </Label>
              <Input id="topicName" placeholder="e.g. intro-to-html" {...register("topicName")} />
              {errors.topicName && (
                <p className="text-xs text-destructive">{errors.topicName.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="topicDisplayName">
                Display Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="topicDisplayName"
                placeholder="e.g. Intro to HTML"
                {...register("topicDisplayName")}
              />
              {errors.topicDisplayName && (
                <p className="text-xs text-destructive">{errors.topicDisplayName.message}</p>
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
                    Toggle to activate or deactivate this topic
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
              form="topic-form"
              size="sm"
              className="h-9 px-4"
              disabled={isPending}
            >
              {isPending ? "Saving..." : isEdit ? "Update Topic" : "Create Topic"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
