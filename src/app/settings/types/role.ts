import type { DashboardWidgetKey } from "@/constants/dashboard-widgets"
import type { PermissionCode } from "@/constants/permissions"
import type { StaffRole } from "@/interfaces/auth"

/** Loại nghiệp vụ của vai trò (cùng giá trị với `StaffRole`). */
export const ROLE_TYPES = [
  "ADMIN",
  "DOCTOR",
  "ASSISTANT",
  "STAFF",
  "MANAGER",
  "ADVISOR",
  "PHARMACIST",
  "ACCOUNTANT",
] as const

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
  /** Ô dashboard đã lưu. Rỗng = dùng bộ mặc định của loại. */
  dashboardWidgets: DashboardWidgetKey[]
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
  /** Bỏ trống khi tạo = mặc định theo loại. Bỏ trống khi sửa mà đổi loại = về rỗng. */
  dashboardWidgets?: DashboardWidgetKey[]
}
