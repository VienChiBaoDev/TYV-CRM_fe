import httpService from "@/services/httpService"
import API_PATHS from "@/constants/apiPaths"
import type { PermissionCode } from "@/constants/permissions"
import type { StaffRole } from "@/interfaces/auth"

export interface Role {
  id: string
  name: string
  description: string | null
  /** Loại nghiệp vụ: quyết định bác sĩ/trợ lý/quản trị và quyền mặc định. */
  type: StaffRole
  /** Vai trò tạo sẵn: không xoá, không đổi loại. */
  isSystem: boolean
  staffCount: number
  /** Quyền của vai trò, mọi nhân sự giữ vai trò đều có (loại ADMIN: toàn bộ). */
  permissionCodes: PermissionCode[]
}

/** Bản rút gọn cho ô chọn vai trò trong form nhân sự. */
export interface RoleOption {
  id: string
  name: string
  type: StaffRole
  /** Quyền của vai trò: khoá sẵn trong form nhân sự. */
  permissionCodes: PermissionCode[]
}

export interface RolePayload {
  name: string
  description?: string
  type: StaffRole
  /** Bỏ trống khi tạo = mặc định theo loại. BE bỏ qua với loại ADMIN. */
  permissionCodes?: PermissionCode[]
}

export async function fetchRoles(): Promise<Role[]> {
  const { data } = await httpService.get<Role[]>(API_PATHS.roles.list)
  return data
}

export async function fetchRoleOptions(): Promise<RoleOption[]> {
  const { data } = await httpService.get<RoleOption[]>(API_PATHS.roles.options)
  return data
}

export async function createRole(payload: RolePayload): Promise<Role> {
  const { data } = await httpService.post<Role>(API_PATHS.roles.create, payload)
  return data
}

export async function updateRole(
  id: string,
  payload: Partial<RolePayload>
): Promise<Role> {
  const { data } = await httpService.patch<Role>(
    API_PATHS.roles.update(id),
    payload
  )
  return data
}

export async function deleteRole(id: string): Promise<void> {
  await httpService.delete(API_PATHS.roles.delete(id))
}
