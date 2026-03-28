"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth.store";
import apiClient from "@/api/axios";
import { LoginResponse } from "@/types/auth.types";

interface AuthGuardProps {
  children: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const { isAuthenticated, setUser } = useAuthStore();
  const [isRefreshing, setIsRefreshing] = useState(!isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) {
      return;
    }

    // Try silent token refresh to rehydrate user from cookie
    apiClient
      .get<LoginResponse>("/auth/refresh")
      .then((res) => {
        if (res.data?.user) setUser(res.data.user);
      })
      .catch(() => {
        router.replace("/login");
      })
      .finally(() => setIsRefreshing(false));
  }, [isAuthenticated, setUser, router]);

  const checking = !isAuthenticated && isRefreshing;

  if (checking) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#f8fafc]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-[#0D4F4F]" />
          <p className="text-sm text-muted-foreground">Checking session...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
