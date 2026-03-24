"use client";

import { useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { useVerifyEmail } from "@/services/auth.service";

function ConfirmAccountContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const code = searchParams.get("code") ?? "";

  const { isLoading, isSuccess, isError } = useVerifyEmail(code);

  useEffect(() => {
    if (isSuccess) {
      const timer = setTimeout(() => router.push("/login"), 2500);
      return () => clearTimeout(timer);
    }
  }, [isSuccess, router]);

  if (!code) {
    return (
      <div className="text-center py-4">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-yellow-50">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Invalid Link</h2>
        <p className="text-gray-500 text-sm mb-6">
          No verification code found. Please use the link from your email.
        </p>
        <Link href="/login" className="text-sm font-medium hover:underline" style={{ color: "#0D4F4F" }}>
          Go to Sign In
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-gray-200 border-t-[#0D4F4F]" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Verifying Email</h2>
        <p className="text-gray-500 text-sm">Please wait while we verify your email address...</p>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="text-center py-4">
        <div
          className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full"
          style={{ backgroundColor: "rgba(13,79,79,0.1)" }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#0D4F4F" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Email Verified!</h2>
        <p className="text-gray-500 text-sm leading-relaxed mb-2">
          Your account has been verified successfully.
        </p>
        <p className="text-gray-400 text-xs mb-6">Redirecting to sign in page...</p>
        <Link
          href="/login"
          className="text-sm font-medium hover:underline"
          style={{ color: "#0D4F4F" }}
        >
          Sign In Now →
        </Link>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-4">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Verification Failed</h2>
        <p className="text-gray-500 text-sm leading-relaxed mb-6">
          The verification link is invalid or has expired. Please request a new one.
        </p>
        <Link
          href="/login"
          className="inline-flex h-11 items-center justify-center rounded-md px-6 text-sm font-semibold text-white"
          style={{ backgroundColor: "#0D4F4F" }}
        >
          Back to Sign In
        </Link>
      </div>
    );
  }

  return null;
}

export default function ConfirmAccountPage() {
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
          <Suspense
            fallback={
              <div className="flex justify-center py-8">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-200 border-t-[#0D4F4F]" />
              </div>
            }
          >
            <ConfirmAccountContent />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
