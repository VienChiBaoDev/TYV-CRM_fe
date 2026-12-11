import {
  getAllowedDashboardWidgets,
  getDefaultDashboardWidgets,
} from "@/constants/dashboard-widgets"

import type { RoleFormInput } from "../schemas/role-form"
import type { Role } from "../types/role"

// Rỗng nghĩa là "dùng mặc định của loại" nên form tick sẵn bộ mặc định. Key
// không còn thuộc loại (dữ liệu cũ hoặc nhập tay) bị bỏ để form không bị chặn.
function getInitialDashboardWidgets(role: Role) {
  const allowed = new Set(getAllowedDashboardWidgets(role.type))
  const stored = role.dashboardWidgets.filter((key) => allowed.has(key))
  return stored.length > 0 ? stored : getDefaultDashboardWidgets(role.type)
}

export function mapRoleToFormValues(role: Role): RoleFormInput {
  return {
    name: role.name,
    description: role.description ?? "",
    type: role.type,
    permissionCodes: role.permissionCodes,
    dashboardWidgets: getInitialDashboardWidgets(role),
  }
}
