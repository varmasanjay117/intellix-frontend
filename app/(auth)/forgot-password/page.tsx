"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { HugeiconsIcon } from "@hugeicons/react";
import { Mail01Icon } from "@hugeicons/core-free-icons";
import { forgotPasswordSchema, ForgotPasswordInput } from "@/schemas/auth.schema";
import { useForgotPassword } from "@/services/auth.service";

export default function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);
  const { mutate: forgotPassword, isPending } = useForgotPassword();

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = (data: ForgotPasswordInput) => {
    forgotPassword(data, {
      onSuccess: () => setSubmitted(true),
    });
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center gap-2.5 mb-10 justify-center">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: "#0D4F4F" }}
          >
            <span className="text-white font-mono text-[11px] font-bold leading-none">{"{...}"}</span>
          </div>
          <span className="text-xl font-bold text-gray-900">SoftQA</span>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          {submitted ? (
            <div className="text-center py-4">
              <div
                className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full"
                style={{ backgroundColor: "rgba(13,79,79,0.1)" }}
              >
                <HugeiconsIcon icon={Mail01Icon} size={24} style={{ color: "#0D4F4F" }} />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Check Your Email</h2>
              <p className="text-gray-500 text-sm leading-relaxed mb-2">
                We&apos;ve sent a password reset link to:
              </p>
              <p className="font-semibold text-gray-800 text-sm mb-6">{getValues("email")}</p>
              <p className="text-gray-400 text-xs mb-6">
                Didn&apos;t receive it? Check your spam folder or{" "}
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="font-medium hover:underline"
                  style={{ color: "#0D4F4F" }}
                >
                  try again
                </button>
                .
              </p>
              <Link
                href="/login"
                className="text-sm font-medium hover:underline"
                style={{ color: "#0D4F4F" }}
              >
                ← Back to Sign In
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Forgot Password?</h1>
              <p className="text-gray-500 text-sm leading-relaxed mb-6">
                No worries. Enter your email and we&apos;ll send you a reset link.
              </p>

              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="mb-6">
                  <Label htmlFor="email" className="text-gray-700 mb-1.5 block">Email Address</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                      <HugeiconsIcon icon={Mail01Icon} size={17} />
                    </span>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      className="pl-10 h-11 focus-visible:ring-[#0D4F4F]/30 focus-visible:ring-2 focus-visible:border-[#0D4F4F]"
                      aria-invalid={!!errors.email}
                      {...register("email")}
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={isPending}
                  className="w-full h-11 text-sm font-semibold text-white mb-4"
                  style={{ backgroundColor: "#0D4F4F" }}
                >
                  {isPending ? "Sending..." : "Send Reset Link"}
                </Button>
              </form>

              <Link
                href="/login"
                className="block text-center text-sm font-medium hover:underline"
                style={{ color: "#0D4F4F" }}
              >
                ← Back to Sign In
              </Link>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
