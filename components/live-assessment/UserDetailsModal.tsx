"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const schema = z.object({
  name:  z.string().min(1, "Name is required"),
  email: z.string().email("Enter a valid email"),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  onConfirm: (values: FormValues) => void;
  onCancel: () => void;
  isSubmitting: boolean;
}

export function UserDetailsModal({ onConfirm, onCancel, isSubmitting }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  return (
    /* Full-screen overlay */
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay backdrop-blur-[2px]">
      <div className="w-full max-w-sm border border-border bg-card p-6 shadow-lg">
        <h2 className="mb-1 text-base font-semibold text-foreground">
          Almost done!
        </h2>
        <p className="mb-5 text-sm text-muted-foreground">
          Enter your details to submit the assessment.
        </p>

        <form onSubmit={handleSubmit(onConfirm)} className="space-y-4">
          <div>
            <Label htmlFor="name" className="mb-1 block text-sm">
              Full Name
            </Label>
            <Input
              id="name"
              placeholder="Your name"
              {...register("name")}
              disabled={isSubmitting}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-danger-700">
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="email" className="mb-1 block text-sm">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              {...register("email")}
              disabled={isSubmitting}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-danger-700">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="flex gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1" disabled={isSubmitting}>
              {isSubmitting ? "Submitting…" : "Submit"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
