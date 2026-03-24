"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { HugeiconsIcon } from "@hugeicons/react";
import { Mail01Icon, LockPasswordIcon, Eye, EyeOff } from "@hugeicons/core-free-icons";
import { loginSchema, LoginInput } from "@/schemas/auth.schema";
import { useLogin } from "@/services/auth.service";

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

function AppleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.7 9.05 7.42c1.37.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.39-1.32 2.76-2.53 3.97zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  );
}

const COMPANIES = ["Discord", "Mailchimp", "Grammarly", "Attentive", "HelloSign", "Intercom", "Square", "Dropbox"];

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const { mutate: login, isPending } = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginInput) => login(data);

  return (
    <main className="flex min-h-screen">
      {/* ── LEFT PANEL ── */}
      <div className="w-full lg:w-1/2 flex flex-col bg-white">
        <div className="flex-1 flex flex-col justify-center px-8 py-12 sm:px-12 lg:px-16 max-w-md mx-auto w-full">

          {/* Logo */}
          <div className="flex items-center gap-2.5 mb-10">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: "#0D4F4F" }}
            >
              <span className="text-white font-mono text-[11px] font-bold leading-none">{"{...}"}</span>
            </div>
            <span className="text-xl font-bold text-gray-900">SoftQA</span>
          </div>

          {/* Heading */}
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back!</h1>
          <p className="text-gray-500 text-sm leading-relaxed mb-8">
            Sign in to access your dashboard and continue optimizing your QA process.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            {/* Email */}
            <div className="mb-4">
              <Label htmlFor="email" className="text-gray-700 mb-1.5 block">Email</Label>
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

            {/* Password */}
            <div className="mb-2">
              <Label htmlFor="password" className="text-gray-700 mb-1.5 block">Password</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                  <HugeiconsIcon icon={LockPasswordIcon} size={17} />
                </span>
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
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

            {/* Forgot password */}
            <div className="flex justify-end mb-6">
              <Link
                href="/forgot-password"
                className="text-sm font-medium hover:underline"
                style={{ color: "#0D4F4F" }}
              >
                Forgot Password?
              </Link>
            </div>

            {/* Sign In button */}
            <Button
              type="submit"
              disabled={isPending}
              className="w-full h-11 text-sm font-semibold text-white mb-4"
              style={{ backgroundColor: "#0D4F4F" }}
            >
              {isPending ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          {/* OR divider */}
          <div className="relative flex items-center my-4">
            <div className="flex-1 border-t border-gray-200" />
            <span className="mx-4 text-xs text-gray-400 font-medium">OR</span>
            <div className="flex-1 border-t border-gray-200" />
          </div>

          {/* Google */}
          <Button
            type="button"
            variant="outline"
            className="w-full h-11 text-sm font-medium text-gray-700 border-gray-200 hover:bg-gray-50 mb-3 gap-2.5"
          >
            <GoogleLogo />
            Continue with Google
          </Button>

          {/* Apple */}
          <Button
            type="button"
            variant="outline"
            className="w-full h-11 text-sm font-medium text-gray-700 border-gray-200 hover:bg-gray-50 gap-2.5"
          >
            <AppleLogo />
            Continue with Apple
          </Button>

          {/* Sign up */}
          <p className="text-center text-sm text-gray-500 mt-8">
            Don&apos;t have an Account?{" "}
            <Link href="/register" className="font-semibold hover:underline" style={{ color: "#0D4F4F" }}>
              Sign Up
            </Link>
          </p>
        </div>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div
        className="hidden lg:flex lg:w-1/2 flex-col justify-center px-14 py-16 text-white"
        style={{ background: "linear-gradient(150deg, #0f6060 0%, #0D4F4F 45%, #072e2e 100%)" }}
      >
        <div className="max-w-lg">
          <h2 className="text-4xl font-bold leading-tight mb-10">
            Revolutionize QA with Smarter Automation
          </h2>
          <blockquote className="rounded-2xl p-6 mb-10" style={{ backgroundColor: "rgba(255,255,255,0.1)" }}>
            <p className="text-white/90 text-base leading-relaxed mb-5">
              &ldquo;SoftQA has completely transformed our testing process. It&apos;s reliable, efficient, and ensures our releases are always top-notch.&rdquo;
            </p>
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
              >
                MC
              </div>
              <div>
                <p className="font-semibold text-sm">Michael Carter</p>
                <p className="text-white/60 text-xs mt-0.5">Software Engineer at DevCore</p>
              </div>
            </div>
          </blockquote>
          <div className="flex items-center gap-4 mb-6">
            <span className="text-xs font-bold tracking-widest text-white/50 whitespace-nowrap">
              JOIN 1K TEAMS
            </span>
            <div className="flex-1 border-t border-white/15" />
          </div>
          <div className="grid grid-cols-4 gap-3">
            {COMPANIES.map((name) => (
              <div
                key={name}
                className="rounded-lg px-2 py-2.5 flex items-center justify-center"
                style={{ backgroundColor: "rgba(255,255,255,0.08)" }}
              >
                <span className="text-white/50 text-xs font-semibold text-center leading-tight">
                  {name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
