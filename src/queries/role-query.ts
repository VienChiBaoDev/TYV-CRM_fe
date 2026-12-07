import { queryOptions } from "@tanstack/react-query"

import {
  fetchRoleOptions,
  fetchRoles,
  type RoleOption,
} from "@/services/roleService"

export const roleKeys = {
  all: ["roles"] as const,
  list: () => [...roleKeys.all, "list"] as const,
  options: () => [...roleKeys.all, "options"] as const,
}

export function roleListQueryOptions(enabled = true) {
  return queryOptions({
    queryKey: roleKeys.list(),
    queryFn: fetchRoles,
    enabled,
    staleTime: 60_000,
  })
}

export function roleOptionsQueryOptions(enabled = true) {
  return queryOptions({
    queryKey: roleKeys.options(),
    queryFn: fetchRoleOptions,
    enabled,
    staleTime: 60_000,
  })
}

export type { RoleOption }
