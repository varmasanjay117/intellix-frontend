"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { HugeiconsIcon } from "@hugeicons/react";
import { LockPasswordIcon, Eye, EyeOff } from "@hugeicons/core-free-icons";
import { resetPasswordSchema, ResetPasswordInput } from "@/schemas/auth.schema";
import { useResetPassword } from "@/services/auth.service";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const code = searchParams.get("code") ?? "";
  const exp = searchParams.get("exp");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isExpired, setIsExpired] = useState(false);

  const { mutate: resetPassword, isPending } = useResetPassword();

  useEffect(() => {
    if (exp && Number(exp) < Date.now()) {
      setIsExpired(true);
    }
  }, [exp]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = (data: ResetPasswordInput) => {
    resetPassword({ code, password: data.password });
  };

  if (!code || isExpired) {
    return (
      <div className="text-center py-4">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Link Expired</h2>
        <p className="text-gray-500 text-sm leading-relaxed mb-6">
          This password reset link is invalid or has expired. Please request a new one.
        </p>
        <Link
          href="/forgot-password"
          className="inline-flex h-11 items-center justify-center rounded-md px-6 text-sm font-semibold text-white"
          style={{ backgroundColor: "#0D4F4F" }}
        >
          Request New Link
        </Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Reset Password</h1>
      <p className="text-gray-500 text-sm leading-relaxed mb-6">
        Enter your new password below.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        {/* New password */}
        <div className="mb-4">
          <Label htmlFor="password" className="text-gray-700 mb-1.5 block">New Password</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
              <HugeiconsIcon icon={LockPasswordIcon} size={17} />
            </span>
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="At least 8 characters"
              className="pl-10 pr-10 h-11 focus-visible:ring-[#0D4F4F]/30 focus-visible:ring-2 focus-visible:border-[#0D4F4F]"
              aria-invalid={!!errors.password}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword
                ? <HugeiconsIcon icon={EyeOff} size={17} />
                : <HugeiconsIcon icon={Eye} size={17} />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-destructive">{errors.password.message}</p>
          )}
        </div>

        {/* Confirm password */}
        <div className="mb-6">
          <Label htmlFor="confirmPassword" className="text-gray-700 mb-1.5 block">Confirm Password</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
              <HugeiconsIcon icon={LockPasswordIcon} size={17} />
            </span>
            <Input
              id="confirmPassword"
              type={showConfirm ? "text" : "password"}
              placeholder="Confirm your new password"
              className="pl-10 pr-10 h-11 focus-visible:ring-[#0D4F4F]/30 focus-visible:ring-2 focus-visible:border-[#0D4F4F]"
              aria-invalid={!!errors.confirmPassword}
              {...register("confirmPassword")}
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label={showConfirm ? "Hide password" : "Show password"}
            >
              {showConfirm
                ? <HugeiconsIcon icon={EyeOff} size={17} />
                : <HugeiconsIcon icon={Eye} size={17} />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-destructive">{errors.confirmPassword.message}</p>
          )}
        </div>

        <Button
          type="submit"
          disabled={isPending}
          className="w-full h-11 text-sm font-semibold text-white"
          style={{ backgroundColor: "#0D4F4F" }}
        >
          {isPending ? "Resetting..." : "Reset Password"}
        </Button>
      </form>
    </>
  );
}

export default function ResetPasswordPage() {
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
          <Suspense fallback={
            <div className="flex justify-center py-8">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-200 border-t-[#0D4F4F]" />
            </div>
          }>
            <ResetPasswordForm />
          </Suspense>
        </div>

        <Link
          href="/login"
          className="block text-center mt-6 text-sm font-medium hover:underline"
          style={{ color: "#0D4F4F" }}
        >
          ← Back to Sign In
        </Link>
      </div>
    </main>
  );
}
