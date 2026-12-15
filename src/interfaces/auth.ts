export type StaffRole =
  | "ADMIN"
  | "DOCTOR"
  | "ASSISTANT"
  | "STAFF"
  | "MANAGER"
  | "ADVISOR"
  | "PHARMACIST"
  | "ACCOUNTANT"

export const ROLE_LABEL: Record<StaffRole, string> = {
  ADMIN: "Quản trị viên",
  DOCTOR: "Bác sĩ",
  ASSISTANT: "Trợ lý",
  STAFF: "Nhân viên",
  MANAGER: "Quản lý",
  ADVISOR: "Cố vấn y khoa",
  PHARMACIST: "Dược sĩ",
  ACCOUNTANT: "Kế toán",
}

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthUser {
  id: string
  email: string
  fullName: string
  /** Loại nghiệp vụ của vai trò (roles.type). */
  role: StaffRole
  /** Tên vai trò hiển thị. Có thể thiếu ở user cũ lưu trong localStorage. */
  roleName?: string
  clinicIds: string[]
  allClinics: boolean
  permissions: string[]
}

export interface LoginResponse {
  user: AuthUser
}

export interface Staff {
  id: string
  email: string
  fullName: string
  /** Loại nghiệp vụ của vai trò (roles.type). */
  role: StaffRole
  roleId: string
  roleName: string
  clinicIds: string[]
  /** Quyền thật: quyền của vai trò + quyền riêng. */
  permissionCodes: string[]
  /** Quyền riêng cấp thêm ngoài quyền của vai trò. */
  extraPermissionCodes: string[]
  isActive: boolean
  /** Màu trên lịch hẹn (#rrggbb). Chỉ bác sĩ có; bác sĩ cũ có thể chưa chọn. */
  color: string | null
  createdAt: string
  updatedAt: string
}

export interface CreateStaffPayload {
  email: string
  password: string
  fullName: string
  roleId: string
  clinicIds?: string[]
  isActive?: boolean
  permissionCodes?: string[]
  /** Bắt buộc khi vai trò là bác sĩ. */
  color?: string
}

export interface UpdateStaffPayload {
  email?: string
  password?: string
  fullName?: string
  roleId?: string
  clinicIds?: string[]
  isActive?: boolean
  permissionCodes?: string[]
  /** Bắt buộc khi vai trò là bác sĩ. */
  color?: string
}
