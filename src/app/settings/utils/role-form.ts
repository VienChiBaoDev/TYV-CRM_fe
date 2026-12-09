import type { RoleFormInput } from "../schemas/role-form"
import type { Role } from "../types/role"

export function mapRoleToFormValues(role: Role): RoleFormInput {
  return {
    name: role.name,
    description: role.description ?? "",
    type: role.type,
    permissionCodes: role.permissionCodes,
  }
}
