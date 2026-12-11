import { PERMISSIONS, type PermissionCode } from "@/constants/permissions"
import type { StaffRole } from "@/interfaces/auth"

/**
 * Danh mục ô dashboard — keep in sync with BE `src/dashboard/dashboard-widgets.ts`.
 * Thứ tự trong mảng này là thứ tự hiển thị và thứ tự mọi hàm bên dưới trả về.
 */
export const DASHBOARD_WIDGET_KEYS = [
  "clinic-today-summary",
  "clinic-week-chart",
  "clinic-today-flow",
  "clinic-upcoming",
  "clinic-pharmacy",
  "advisor-my-patients",
  "doctor-appointments",
  "doctor-prescriptions",
  "assistant-check-ins",
] as const

export type DashboardWidgetKey = (typeof DASHBOARD_WIDGET_KEYS)[number]

export interface DashboardWidgetDefinition {
  /** Nhãn hiện trong form vai trò. */
  readonly label: string
  /** Loại vai trò được chọn ô này. */
  readonly roleTypes: readonly StaffRole[]
  /** Loại vai trò được tick sẵn ô này (cũng là bộ ô khi vai trò chưa chọn). */
  readonly defaultFor: readonly StaffRole[]
  /** Quyền người dùng phải có để thấy ô (ADMIN bỏ qua). */
  readonly permissions: readonly PermissionCode[]
  /** `server`: dữ liệu lấy từ `/dashboard/me`. `client`: ô tự gọi API riêng. */
  readonly source: "server" | "client"
}

const CLINIC_VIEWERS: readonly StaffRole[] = ["ADMIN", "MANAGER", "STAFF"]

export const DASHBOARD_WIDGETS: Record<
  DashboardWidgetKey,
  DashboardWidgetDefinition
> = {
  "clinic-today-summary": {
    label: "Tổng quan hôm nay (cơ sở)",
    roleTypes: CLINIC_VIEWERS,
    defaultFor: CLINIC_VIEWERS,
    permissions: [PERMISSIONS.APPOINTMENTS_READ],
    source: "client",
  },
  "clinic-week-chart": {
    label: "Lịch hẹn 7 ngày (cơ sở)",
    roleTypes: CLINIC_VIEWERS,
    defaultFor: CLINIC_VIEWERS,
    permissions: [PERMISSIONS.APPOINTMENTS_READ],
    source: "client",
  },
  "clinic-today-flow": {
    label: "Quy trình hôm nay (cơ sở)",
    roleTypes: CLINIC_VIEWERS,
    defaultFor: CLINIC_VIEWERS,
    permissions: [PERMISSIONS.APPOINTMENTS_READ],
    source: "client",
  },
  "clinic-upcoming": {
    label: "Khách sắp đến (cơ sở)",
    roleTypes: CLINIC_VIEWERS,
    defaultFor: CLINIC_VIEWERS,
    permissions: [PERMISSIONS.APPOINTMENTS_READ],
    source: "client",
  },
  "clinic-pharmacy": {
    label: "Phiếu thuốc (cơ sở)",
    roleTypes: ["ADMIN", "MANAGER", "STAFF", "PHARMACIST"],
    defaultFor: ["ADMIN", "MANAGER", "PHARMACIST"],
    permissions: [PERMISSIONS.PHARMACY_READ],
    source: "client",
  },
  "advisor-my-patients": {
    label: "Khách tôi đang chăm sóc",
    roleTypes: ["ADVISOR"],
    defaultFor: ["ADVISOR"],
    permissions: [PERMISSIONS.PATIENTS_READ],
    source: "server",
  },
  "doctor-appointments": {
    label: "Lịch khám của tôi",
    roleTypes: ["DOCTOR"],
    defaultFor: ["DOCTOR"],
    permissions: [PERMISSIONS.APPOINTMENTS_READ],
    source: "server",
  },
  "doctor-prescriptions": {
    label: "Số đơn thuốc đã kê",
    roleTypes: ["DOCTOR"],
    defaultFor: ["DOCTOR"],
    permissions: [PERMISSIONS.PATIENTS_READ],
    source: "server",
  },
  "assistant-check-ins": {
    label: "Bệnh nhân cần hỏi thăm",
    roleTypes: ["ASSISTANT"],
    defaultFor: ["ASSISTANT"],
    permissions: [PERMISSIONS.PATIENTS_READ],
    source: "server",
  },
}

/** Các ô loại vai trò này được chọn, theo thứ tự danh mục. */
export function getAllowedDashboardWidgets(
  type: StaffRole
): DashboardWidgetKey[] {
  return DASHBOARD_WIDGET_KEYS.filter((key) =>
    DASHBOARD_WIDGETS[key].roleTypes.includes(type)
  )
}

/** Các ô tick sẵn của loại vai trò, theo thứ tự danh mục. */
export function getDefaultDashboardWidgets(
  type: StaffRole
): DashboardWidgetKey[] {
  return DASHBOARD_WIDGET_KEYS.filter((key) =>
    DASHBOARD_WIDGETS[key].defaultFor.includes(type)
  )
}
