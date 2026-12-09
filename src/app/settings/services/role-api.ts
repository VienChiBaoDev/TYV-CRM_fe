import API_PATHS from "@/constants/apiPaths"
import httpService from "@/services/httpService"

import type { Role, RoleOption, RolePayload } from "../types/role"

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
