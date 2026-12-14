import {
  useMutation,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query"
import { toast } from "sonner"

import { dashboardKeys } from "@/app/dashboard/queries/dashboard-query"
import { getApiErrorMessage } from "@/app/medical-records/mappers/map-visit-request"

import { roleKeys } from "../queries/role-query"
import { createRole, deleteRole, updateRole } from "../services/role-api"
import type { RolePayload } from "../types/role"

// Tên vai trò hiện ở bảng nhân sự và ở Sidebar (auth/me). Ô dashboard của vai
// trò đọc từ DB nên dashboard cần tải lại ngay.
function invalidateRoleQueries(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: roleKeys.all })
  queryClient.invalidateQueries({ queryKey: ["staff"] })
  queryClient.invalidateQueries({ queryKey: ["auth", "me"] })
  queryClient.invalidateQueries({ queryKey: dashboardKeys.all })
}

export function useCreateRoleMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createRole,
    onSuccess: () => {
      invalidateRoleQueries(queryClient)
      toast.success("Đã thêm vai trò")
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}

export function useUpdateRoleMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: RolePayload }) =>
      updateRole(id, payload),
    onSuccess: () => {
      invalidateRoleQueries(queryClient)
      toast.success("Đã cập nhật vai trò")
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}

export function useDeleteRoleMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteRole,
    onSuccess: () => {
      invalidateRoleQueries(queryClient)
      toast.success("Đã xoá vai trò")
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}
