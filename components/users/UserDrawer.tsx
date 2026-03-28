"use client";

import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { userFormSchema, UserFormValues } from "@/schemas/user.schema";
import { useCreateUser, useGetAllRoles, useUpdateUser } from "@/services/user.service";
import { User } from "@/types/user.types";

interface UserDrawerProps {
  open: boolean;
  onClose: () => void;
  user?: User | null;
}

export function UserDrawer({ open, onClose, user }: UserDrawerProps) {
  const isEdit = !!user;
  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();
  const { data: roles = [] } = useGetAllRoles();

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      roleId: "",
      isEmailVerified: false,
    },
  });

  useEffect(() => {
    if (!open) return;

    if (user) {
      reset({
        name: user.name,
        email: user.email,
        password: "",
        roleId: user.roleId,
        isEmailVerified: user.isEmailVerified,
      });
      return;
    }

    reset({
      name: "",
      email: "",
      password: "",
      roleId: "",
      isEmailVerified: false,
    });
  }, [open, reset, user]);

  const roleId = useWatch({ control, name: "roleId" });
  const isEmailVerified = useWatch({ control, name: "isEmailVerified" });
  const isPending = createMutation.isPending || updateMutation.isPending;

  const onSubmit = async (data: UserFormValues) => {
    try {
      if (isEdit && user) {
        await updateMutation.mutateAsync({
          id: user.id,
          data: {
            name: data.name,
            email: data.email,
            password: data.password || undefined,
            roleId: data.roleId,
            isEmailVerified: data.isEmailVerified,
          },
        });
        toast.success("User updated successfully");
      } else {
        await createMutation.mutateAsync({
          name: data.name,
          email: data.email,
          password: data.password,
          roleId: data.roleId,
          isEmailVerified: data.isEmailVerified,
        });
        toast.success("User created successfully");
      }
      onClose();
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
            "Something went wrong";
      toast.error(msg);
    }
  };

  return (
    <Sheet open={open} onOpenChange={(value) => !value && onClose()}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{isEdit ? "Edit User" : "Add User"}</SheetTitle>
          <SheetDescription>
            {isEdit
              ? "Update the user account details below."
              : "Create a user and assign a role directly from the dashboard."}
          </SheetDescription>
        </SheetHeader>

        <form id="user-form" onSubmit={handleSubmit(onSubmit)} className="flex h-full flex-col">
          <SheetBody className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="name">
                Name <span className="text-destructive">*</span>
              </Label>
              <Input id="name" placeholder="e.g. Sanjay Varma" {...register("name")} />
              {errors.name ? <p className="text-xs text-destructive">{errors.name.message}</p> : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">
                Email <span className="text-destructive">*</span>
              </Label>
              <Input id="email" type="email" placeholder="e.g. admin@example.com" {...register("email")} />
              {errors.email ? <p className="text-xs text-destructive">{errors.email.message}</p> : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">
                Password {!isEdit ? <span className="text-destructive">*</span> : null}
              </Label>
              <Input
                id="password"
                type="password"
                placeholder={isEdit ? "Leave blank to keep current password" : "Minimum 8 characters"}
                {...register("password")}
              />
              {errors.password ? <p className="text-xs text-destructive">{errors.password.message}</p> : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>
                Role <span className="text-destructive">*</span>
              </Label>
              <Select value={roleId} onValueChange={(value) => setValue("roleId", value, { shouldValidate: true })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((role) => (
                    <SelectItem key={role.id} value={role.id}>
                      {role.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.roleId ? <p className="text-xs text-destructive">{errors.roleId.message}</p> : null}
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <p className="text-sm font-medium">Email Verified</p>
                <p className="text-xs text-muted-foreground">
                  Toggle on to mark the email as directly verified. No verification email will be sent.
                </p>
              </div>
              <Switch checked={!!isEmailVerified} onCheckedChange={(value) => setValue("isEmailVerified", value)} />
            </div>
          </SheetBody>

          <SheetFooter>
            <Button type="button" variant="outline" size="sm" className="h-9 px-4" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" form="user-form" size="sm" className="h-9 px-4" disabled={isPending}>
              {isPending ? "Saving..." : isEdit ? "Update User" : "Create User"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
