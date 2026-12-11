import type { RoleFormValues } from "../schemas/role-form"
import type { RolePayload } from "../types/role"

export function mapRoleFormValuesToPayload(
  values: RoleFormValues
): RolePayload {
  return {
    name: values.name,
    description: values.description,
    type: values.type,
    // Loại ADMIN luôn toàn quyền: không gửi danh sách.
    ...(values.type === "ADMIN"
      ? {}
      : { permissionCodes: values.permissionCodes }),
    dashboardWidgets: values.dashboardWidgets,
  }
}
