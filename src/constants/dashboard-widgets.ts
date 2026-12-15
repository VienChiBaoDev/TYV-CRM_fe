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

/**
 * Mọi loại vai trò đều được lưu bất kỳ ô nào trong danh mục; ô nào hiện ra do `defaultFor`
 * (khi vai trò chưa chọn) hoặc do vai trò tick thêm, rồi lọc theo quyền.
 */
export interface DashboardWidgetDefinition {
  /** Nhãn hiện trong form vai trò. */
  readonly label: string
  /**
   * Ghi chú dưới ô trong form vai trò, chỉ có ở ô "của tôi" (tính theo người đăng nhập).
   * Chỉ hiện khi loại vai trò đang sửa không tick sẵn ô này.
   */
  readonly hint?: string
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
    defaultFor: CLINIC_VIEWERS,
    permissions: [PERMISSIONS.APPOINTMENTS_READ],
    source: "client",
  },
  "clinic-week-chart": {
    label: "Lịch hẹn 7 ngày (cơ sở)",
    defaultFor: CLINIC_VIEWERS,
    permissions: [PERMISSIONS.APPOINTMENTS_READ],
    source: "client",
  },
  "clinic-today-flow": {
    label: "Quy trình hôm nay (cơ sở)",
    defaultFor: CLINIC_VIEWERS,
    permissions: [PERMISSIONS.APPOINTMENTS_READ],
    source: "client",
  },
  "clinic-upcoming": {
    label: "Khách sắp đến (cơ sở)",
    defaultFor: CLINIC_VIEWERS,
    permissions: [PERMISSIONS.APPOINTMENTS_READ],
    source: "client",
  },
  "clinic-pharmacy": {
    label: "Phiếu thuốc (cơ sở)",
    defaultFor: ["ADMIN", "MANAGER", "PHARMACIST"],
    permissions: [PERMISSIONS.PHARMACY_READ],
    source: "server",
  },
  "advisor-my-patients": {
    label: "Khách tôi đang chăm sóc",
    hint: "Chỉ tính khách gán người này làm cố vấn",
    defaultFor: ["ADVISOR"],
    permissions: [
      PERMISSIONS.PATIENTS_READ,
      PERMISSIONS.APPOINTMENTS_READ,
      PERMISSIONS.SERVICES_READ,
      PERMISSIONS.PHARMACY_READ,
    ],
    source: "server",
  },
  "doctor-appointments": {
    label: "Lịch khám của tôi",
    hint: "Chỉ tính lịch mà người này là bác sĩ khám",
    defaultFor: ["DOCTOR"],
    permissions: [PERMISSIONS.APPOINTMENTS_READ, PERMISSIONS.PATIENTS_READ],
    source: "server",
  },
  "doctor-prescriptions": {
    label: "Số đơn thuốc đã kê",
    hint: "Chỉ tính lịch mà người này là bác sĩ khám",
    defaultFor: ["DOCTOR"],
    permissions: [PERMISSIONS.PATIENTS_READ],
    source: "server",
  },
  "assistant-check-ins": {
    label: "Bệnh nhân cần hỏi thăm",
    hint: "Chỉ tính khách gán người này làm trợ lý",
    defaultFor: ["ASSISTANT"],
    permissions: [
      PERMISSIONS.PATIENTS_READ,
      PERMISSIONS.APPOINTMENTS_READ,
      PERMISSIONS.PHARMACY_READ,
    ],
    source: "server",
  },
}

export function isDashboardWidgetKey(
  value: string
): value is DashboardWidgetKey {
  return (DASHBOARD_WIDGET_KEYS as readonly string[]).includes(value)
}

/** Các ô tick sẵn của loại vai trò, theo thứ tự danh mục. */
export function getDefaultDashboardWidgets(
  type: StaffRole
): DashboardWidgetKey[] {
  return DASHBOARD_WIDGET_KEYS.filter((key) =>
    DASHBOARD_WIDGETS[key].defaultFor.includes(type)
  )
}
