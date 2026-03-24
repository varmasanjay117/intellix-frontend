"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { HugeiconsIcon } from "@hugeicons/react";
import { Mail01Icon, LockPasswordIcon, Eye, EyeOff, User } from "@hugeicons/core-free-icons";
import { registerSchema, RegisterInput } from "@/schemas/auth.schema";
import { useRegister } from "@/services/auth.service";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [success, setSuccess] = useState(false);
  const { mutate: register, isPending } = useRegister();

  const {
    register: rhfRegister,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = (data: RegisterInput) => {
    register(data, {
      onSuccess: () => setSuccess(true),
    });
  };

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

          {success ? (
            /* Success state */
            <div className="text-center py-8">
              <div
                className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full"
                style={{ backgroundColor: "rgba(13,79,79,0.1)" }}
              >
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#0D4F4F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">Account Created!</h2>
              <p className="text-gray-500 text-sm leading-relaxed mb-6">
                We&apos;ve sent a verification email to your inbox. Please check your email and click the link to verify your account before signing in.
              </p>
              <Link
                href="/login"
                className="inline-flex h-11 items-center justify-center rounded-md px-6 text-sm font-semibold text-white transition-colors"
                style={{ backgroundColor: "#0D4F4F" }}
              >
                Back to Sign In
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Account</h1>
              <p className="text-gray-500 text-sm leading-relaxed mb-8">
                Join thousands of teams using SoftQA to streamline their testing workflow.
              </p>

              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                {/* Name */}
                <div className="mb-4">
                  <Label htmlFor="name" className="text-gray-700 mb-1.5 block">Full Name</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                      <HugeiconsIcon icon={User} size={17} />
                    </span>
                    <Input
                      id="name"
                      type="text"
                      placeholder="Enter your full name"
                      className="pl-10 h-11 focus-visible:ring-[#0D4F4F]/30 focus-visible:ring-2 focus-visible:border-[#0D4F4F]"
                      aria-invalid={!!errors.name}
                      {...rhfRegister("name")}
                    />
                  </div>
                  {errors.name && (
                    <p className="mt-1 text-xs text-destructive">{errors.name.message}</p>
                  )}
                </div>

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
                      {...rhfRegister("email")}
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>
                  )}
                </div>

                {/* Password */}
                <div className="mb-6">
                  <Label htmlFor="password" className="text-gray-700 mb-1.5 block">Password</Label>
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
                      {...rhfRegister("password")}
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

                <Button
                  type="submit"
                  disabled={isPending}
                  className="w-full h-11 text-sm font-semibold text-white"
                  style={{ backgroundColor: "#0D4F4F" }}
                >
                  {isPending ? "Creating Account..." : "Create Account"}
                </Button>
              </form>

              <p className="text-center text-sm text-gray-500 mt-8">
                Already have an account?{" "}
                <Link href="/login" className="font-semibold hover:underline" style={{ color: "#0D4F4F" }}>
                  Sign In
                </Link>
              </p>
            </>
          )}
        </div>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div
        className="hidden lg:flex lg:w-1/2 flex-col justify-center px-14 py-16 text-white"
        style={{ background: "linear-gradient(150deg, #0f6060 0%, #0D4F4F 45%, #072e2e 100%)" }}
      >
        <div className="max-w-lg">
          <h2 className="text-4xl font-bold leading-tight mb-6">
            Start Your QA Journey Today
          </h2>
          <p className="text-white/70 text-base leading-relaxed mb-10">
            Join over 1,000 engineering teams who trust SoftQA to ship with confidence. Set up in minutes, scale as you grow.
          </p>
          <div className="grid grid-cols-1 gap-4">
            {[
              { title: "Automated Test Suites", desc: "Run thousands of tests in parallel with zero config." },
              { title: "Real-time Reporting", desc: "Instant insights into test failures, trends, and coverage." },
              { title: "Team Collaboration", desc: "Share results, assign issues, and track progress together." },
            ].map((f) => (
              <div key={f.title} className="rounded-xl p-4" style={{ backgroundColor: "rgba(255,255,255,0.08)" }}>
                <p className="font-semibold text-sm mb-1">{f.title}</p>
                <p className="text-white/60 text-xs">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
