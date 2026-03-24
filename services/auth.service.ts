import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import axios from "axios";
import apiClient from "@/api/axios";
import { useAuthStore } from "@/store/auth.store";
import { LoginInput, RegisterInput, ForgotPasswordInput } from "@/schemas/auth.schema";
import { LoginResponse, RegisterResponse, AuthUser } from "@/types/auth.types";

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || fallback;
  }
  return fallback;
}

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  AUTH_EMAIL_UNVERIFIED: "Please verify your email before signing in.",
  AUTH_EMAIL_ALREADY_EXISTS: "An account with this email already exists.",
  AUTH_TOO_MANY_ATTEMPTS: "Too many attempts. Please wait 3 minutes and try again.",
};

function resolveErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const code = error.response?.data?.errorCode as string | undefined;
    if (code && AUTH_ERROR_MESSAGES[code]) return AUTH_ERROR_MESSAGES[code];
    return error.response?.data?.message || fallback;
  }
  return fallback;
}

export function useLogin() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);

  return useMutation<LoginResponse, unknown, LoginInput>({
    mutationFn: (data) =>
      apiClient.post<LoginResponse>("/auth/login", data).then((r) => r.data),
    onSuccess: (data) => {
      setUser(data.user);
      toast.success(`Welcome back, ${data.user.name}!`);
      router.push("/courses");
    },
    onError: (error) => {
      toast.error(resolveErrorMessage(error, "Login failed. Please try again."));
    },
  });
}

export function useRegister() {
  return useMutation<RegisterResponse, unknown, RegisterInput>({
    mutationFn: (data) =>
      apiClient.post<RegisterResponse>("/auth/register", data).then((r) => r.data),
    onError: (error) => {
      toast.error(resolveErrorMessage(error, "Registration failed. Please try again."));
    },
  });
}

export function useForgotPassword() {
  return useMutation<{ message: string }, unknown, ForgotPasswordInput>({
    mutationFn: (data) =>
      apiClient
        .post<{ message: string }>("/auth/password/forgot", data)
        .then((r) => r.data),
    onError: (error) => {
      toast.error(getErrorMessage(error, "Request failed. Please try again."));
    },
  });
}

export function useResetPassword() {
  const router = useRouter();

  return useMutation<{ message: string }, unknown, { code: string; password: string }>({
    mutationFn: ({ code, password }) =>
      apiClient
        .post<{ message: string }>("/auth/password/reset", { code, password })
        .then((r) => r.data),
    onSuccess: () => {
      toast.success("Password reset successfully. Please log in.");
      router.push("/login");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Password reset failed. The link may have expired."));
    },
  });
}

export function useLogout() {
  const router = useRouter();
  const clearUser = useAuthStore((s) => s.clearUser);

  return useMutation<{ message: string }, unknown, void>({
    mutationFn: () =>
      apiClient.post<{ message: string }>("/auth/logout").then((r) => r.data),
    onSuccess: () => {
      clearUser();
      router.push("/login");
    },
    onError: () => {
      // Still clear local state even if server call fails
      clearUser();
      router.push("/login");
    },
  });
}

export function useRefreshToken() {
  const setUser = useAuthStore((s) => s.setUser);

  return useQuery<AuthUser | null>({
    queryKey: ["auth", "refresh"],
    queryFn: async () => {
      const res = await apiClient.get<LoginResponse>("/auth/refresh");
      const user = res.data?.user ?? null;
      if (user) setUser(user);
      return user;
    },
    retry: false,
    staleTime: Infinity,
  });
}

export function useVerifyEmail(code: string) {
  return useQuery<{ message: string }>({
    queryKey: ["auth", "verify-email", code],
    queryFn: () =>
      apiClient
        .post<{ message: string }>(`/auth/verify/email?code=${code}`)
        .then((r) => r.data),
    enabled: !!code,
    retry: false,
  });
}
