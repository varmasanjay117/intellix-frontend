import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { userApi } from "@/api/user.api";
import { CreateUserInput, UpdateUserInput } from "@/schemas/user.schema";

export const userKeys = {
  all: ["users"] as const,
  detail: (id: string) => ["users", id] as const,
  roles: ["user-roles"] as const,
};

export function useGetAllUsers(page = 1, limit = 20) {
  return useQuery({
    queryKey: [...userKeys.all, page, limit],
    queryFn: () => userApi.getAll(page, limit),
    select: (res) => ({ data: res.data.data, pagination: res.data.pagination }),
  });
}

export function useGetUserById(id: string) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: () => userApi.getById(id),
    select: (res) => res.data.data,
    enabled: !!id,
  });
}

export function useGetAllRoles() {
  return useQuery({
    queryKey: userKeys.roles,
    queryFn: () => userApi.getRoles(),
    select: (res) => res.data.data,
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateUserInput) => userApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUserInput }) => userApi.update(id, data),
    onSuccess: (_res, { id }) => {
      qc.invalidateQueries({ queryKey: userKeys.all });
      qc.invalidateQueries({ queryKey: userKeys.detail(id) });
    },
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => userApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}
