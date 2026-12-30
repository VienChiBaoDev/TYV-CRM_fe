import type { StaffRole } from "@/interfaces/auth"

/** Permission codes — fixed catalog (not admin-created). */
export const PERMISSIONS = {
  PATIENTS_READ: "patients:read",
  PATIENTS_WRITE: "patients:write",
  VISITS_WRITE: "visits:write",
  VISITS_INTAKE: "visits:intake",
  VISITS_PRESCRIBE: "visits:prescribe",
  APPOINTMENTS_READ: "appointments:read",
  APPOINTMENTS_WRITE: "appointments:write",
  SERVICES_READ: "services:read",
  SERVICES_WRITE: "services:write",
  PAYMENTS_READ: "payments:read",
  PAYMENTS_WRITE: "payments:write",
  TREATMENT_WRITE: "treatment:write",
  FOLLOWUPS_WRITE: "followups:write",
  CATALOG_READ: "catalog:read",
  CATALOG_WRITE: "catalog:write",
  MEDICINES_READ: "medicines:read",
  MEDICINES_WRITE: "medicines:write",
  FORMULAS_READ: "formulas:read",
  FORMULAS_WRITE: "formulas:write",
  CONSUMABLES_READ: "consumables:read",
  CONSUMABLES_WRITE: "consumables:write",
  SHIFTS_READ: "shifts:read",
  SHIFTS_WRITE: "shifts:write",
  REFERRERS_WRITE: "referrers:write",
  SETTINGS_STAFF: "settings:staff",
  SETTINGS_CLINICS: "settings:clinics",
  SETTINGS_BANKS: "settings:banks",
  SETTINGS_ROLES: "settings:roles",
  PHARMACY_REPORT: "pharmacy:report",
  PHARMACY_READ: "pharmacy:read",
  PHARMACY_FULFILL: "pharmacy:fulfill",
  INVENTORY_READ: "inventory:read",
  INVENTORY_WRITE: "inventory:write",
  SETTINGS_ROOMS: "settings:rooms",
  SETTINGS_PROCESSING_FEES: "settings:processing-fees",
  REVENUE_READ: "revenue:read",
  /** Xem sơ đồ phòng (khác với quản lý phòng). */
  ROOMS_READ: "rooms:read",
} as const

export type PermissionCode = (typeof PERMISSIONS)[keyof typeof PERMISSIONS]

export interface PermissionDef {
  code: PermissionCode
  label: string
}

export interface PermissionGroup {
  id: string
  label: string
  items: PermissionDef[]
}

/** Grouped for Settings checklist UI. Nhãn khớp menu / tiêu đề trang. */
export const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    id: "patients",
    label: "Khách hàng",
    items: [
      { code: PERMISSIONS.PATIENTS_READ, label: "Xem khách hàng" },
      { code: PERMISSIONS.PATIENTS_WRITE, label: "Thêm / sửa khách hàng" },
      {
        code: PERMISSIONS.VISITS_INTAKE,
        label: "Thêm / sửa phiếu lâm sàng",
      },
      {
        code: PERMISSIONS.VISITS_WRITE,
        label: "Thêm / sửa lần khám, bệnh án và phiếu khám bệnh",
      },
      {
        code: PERMISSIONS.VISITS_PRESCRIBE,
        label: "Kê đơn, chẩn đoán và AI",
      },
      { code: PERMISSIONS.TREATMENT_WRITE, label: "Thêm / sửa buổi điều trị" },
      {
        code: PERMISSIONS.FOLLOWUPS_WRITE,
        label: "Xem và cập nhật trợ lý khám bệnh",
      },
      { code: PERMISSIONS.SERVICES_READ, label: "Xem dịch vụ khách hàng" },
      {
        code: PERMISSIONS.SERVICES_WRITE,
        label: "Thêm / sửa / hủy dịch vụ khách hàng",
      },
      { code: PERMISSIONS.PAYMENTS_READ, label: "Xem thanh toán" },
      { code: PERMISSIONS.PAYMENTS_WRITE, label: "Thu tiền / hoàn tiền" },
      {
        code: PERMISSIONS.REFERRERS_WRITE,
        label: "Thêm / sửa người giới thiệu",
      },
    ],
  },
  {
    id: "schedule",
    label: "Lịch hẹn & phòng",
    items: [
      { code: PERMISSIONS.APPOINTMENTS_READ, label: "Xem lịch hẹn" },
      {
        code: PERMISSIONS.APPOINTMENTS_WRITE,
        label: "Thêm / sửa / check-in lịch hẹn",
      },
      { code: PERMISSIONS.SHIFTS_READ, label: "Xem lịch làm việc" },
      { code: PERMISSIONS.SHIFTS_WRITE, label: "Thêm / sửa lịch làm việc" },
      { code: PERMISSIONS.ROOMS_READ, label: "Xem sơ đồ phòng" },
    ],
  },
  {
    id: "catalog",
    label: "Danh mục",
    items: [
      {
        code: PERMISSIONS.CATALOG_READ,
        label: "Xem dịch vụ điều trị và combo",
      },
      {
        code: PERMISSIONS.CATALOG_WRITE,
        label: "Thêm / sửa dịch vụ điều trị và combo",
      },
      { code: PERMISSIONS.MEDICINES_READ, label: "Xem danh mục vị thuốc" },
      {
        code: PERMISSIONS.MEDICINES_WRITE,
        label: "Thêm / sửa danh mục vị thuốc",
      },
      { code: PERMISSIONS.FORMULAS_READ, label: "Xem bài thuốc mẫu" },
      { code: PERMISSIONS.FORMULAS_WRITE, label: "Thêm / sửa bài thuốc mẫu" },
      { code: PERMISSIONS.CONSUMABLES_READ, label: "Xem vật tư tiêu hao" },
      {
        code: PERMISSIONS.CONSUMABLES_WRITE,
        label: "Thêm / sửa / nhập kho vật tư tiêu hao",
      },
    ],
  },
  {
    id: "pharmacy",
    label: "Đơn thuốc & kho dược",
    items: [
      { code: PERMISSIONS.PHARMACY_REPORT, label: "Báo đơn thuốc cho dược sĩ" },
      { code: PERMISSIONS.PHARMACY_READ, label: "Xem phiếu đóng gói thuốc" },
      {
        code: PERMISSIONS.PHARMACY_FULFILL,
        label: "Xử lý phiếu đóng gói thuốc",
      },
      { code: PERMISSIONS.INVENTORY_READ, label: "Xem quản lý kho dược" },
      {
        code: PERMISSIONS.INVENTORY_WRITE,
        label: "Nhập kho / chuyển tủ / kiểm kê / ghi nhiệt độ - độ ẩm",
      },
    ],
  },
  {
    id: "settings",
    label: "Cài đặt",
    items: [
      { code: PERMISSIONS.SETTINGS_STAFF, label: "Quản lý tài khoản nhân sự" },
      { code: PERMISSIONS.SETTINGS_CLINICS, label: "Quản lý cơ sở" },
      {
        code: PERMISSIONS.SETTINGS_BANKS,
        label: "Quản lý tài khoản ngân hàng",
      },
      { code: PERMISSIONS.SETTINGS_ROLES, label: "Quản lý vai trò" },
      { code: PERMISSIONS.SETTINGS_ROOMS, label: "Quản lý phòng" },
      {
        code: PERMISSIONS.SETTINGS_PROCESSING_FEES,
        label: "Quản lý chi phí xử lý thuốc",
      },
    ],
  },
  {
    id: "reports",
    label: "Báo cáo",
    items: [{ code: PERMISSIONS.REVENUE_READ, label: "Xem doanh thu & KPI" }],
  },
]

export const ALL_PERMISSION_CODES: PermissionCode[] = PERMISSION_GROUPS.flatMap(
  (group) => group.items.map((item) => item.code)
)

const PERMISSION_LABELS = new Map<PermissionCode, string>(
  PERMISSION_GROUPS.flatMap((group) =>
    group.items.map((item) => [item.code, item.label] as const)
  )
)

/** Tên quyền như hiện ở danh sách quyền trong Cài đặt. */
export function getPermissionLabel(code: PermissionCode): string {
  return PERMISSION_LABELS.get(code) ?? code
}

const OPS_READ_WRITE: PermissionCode[] = [
  PERMISSIONS.PATIENTS_READ,
  PERMISSIONS.PATIENTS_WRITE,
  PERMISSIONS.VISITS_WRITE,
  PERMISSIONS.APPOINTMENTS_READ,
  PERMISSIONS.APPOINTMENTS_WRITE,
  PERMISSIONS.SERVICES_READ,
  PERMISSIONS.SERVICES_WRITE,
  PERMISSIONS.PAYMENTS_READ,
  PERMISSIONS.TREATMENT_WRITE,
  PERMISSIONS.FOLLOWUPS_WRITE,
  PERMISSIONS.CATALOG_READ,
  PERMISSIONS.MEDICINES_READ,
  PERMISSIONS.FORMULAS_READ,
  PERMISSIONS.CONSUMABLES_READ,
  PERMISSIONS.SHIFTS_READ,
  PERMISSIONS.PHARMACY_REPORT,
  PERMISSIONS.PHARMACY_READ,
  PERMISSIONS.ROOMS_READ,
]

/** Default snapshot when picking a role (before per-staff tweaks). */
export const ROLE_DEFAULT_PERMISSIONS: Record<StaffRole, PermissionCode[]> = {
  ADMIN: [...ALL_PERMISSION_CODES],
  DOCTOR: [
    ...OPS_READ_WRITE,
    PERMISSIONS.VISITS_INTAKE,
    PERMISSIONS.VISITS_PRESCRIBE,
  ],
  ASSISTANT: [
    ...OPS_READ_WRITE,
    PERMISSIONS.VISITS_INTAKE,
    PERMISSIONS.VISITS_PRESCRIBE,
  ],
  STAFF: [
    PERMISSIONS.PATIENTS_READ,
    PERMISSIONS.PATIENTS_WRITE,
    PERMISSIONS.VISITS_INTAKE,
    PERMISSIONS.APPOINTMENTS_READ,
    PERMISSIONS.APPOINTMENTS_WRITE,
    PERMISSIONS.SERVICES_READ,
    PERMISSIONS.SERVICES_WRITE,
    PERMISSIONS.PAYMENTS_READ,
    PERMISSIONS.PAYMENTS_WRITE,
    PERMISSIONS.FOLLOWUPS_WRITE,
    PERMISSIONS.CATALOG_READ,
    PERMISSIONS.MEDICINES_READ,
    PERMISSIONS.FORMULAS_READ,
    PERMISSIONS.CONSUMABLES_READ,
    PERMISSIONS.CONSUMABLES_WRITE,
    PERMISSIONS.SHIFTS_READ,
    PERMISSIONS.REFERRERS_WRITE,
    PERMISSIONS.ROOMS_READ,
  ],
  MANAGER: [
    PERMISSIONS.APPOINTMENTS_READ,
    PERMISSIONS.CATALOG_READ,
    PERMISSIONS.MEDICINES_READ,
    PERMISSIONS.FORMULAS_READ,
    PERMISSIONS.CONSUMABLES_READ,
    PERMISSIONS.PHARMACY_READ,
    PERMISSIONS.INVENTORY_READ,
    PERMISSIONS.SHIFTS_READ,
    PERMISSIONS.SHIFTS_WRITE,
    PERMISSIONS.ROOMS_READ,
  ],
  ADVISOR: [
    ...OPS_READ_WRITE.filter(
      (code) => code !== PERMISSIONS.TREATMENT_WRITE
    ),
    PERMISSIONS.VISITS_INTAKE,
  ],
  PHARMACIST: [
    PERMISSIONS.PHARMACY_READ,
    PERMISSIONS.PHARMACY_FULFILL,
    PERMISSIONS.INVENTORY_READ,
    PERMISSIONS.INVENTORY_WRITE,
    PERMISSIONS.MEDICINES_READ,
    PERMISSIONS.FORMULAS_READ,
    PERMISSIONS.SHIFTS_READ,
    PERMISSIONS.ROOMS_READ,
  ],
  ACCOUNTANT: [
    PERMISSIONS.PHARMACY_READ,
    PERMISSIONS.SHIFTS_READ,
    PERMISSIONS.ROOMS_READ,
  ],
}

export function getRoleDefaultPermissions(role: StaffRole): PermissionCode[] {
  return [...ROLE_DEFAULT_PERMISSIONS[role]]
}

export function isPermissionCode(value: string): value is PermissionCode {
  return ALL_PERMISSION_CODES.includes(value as PermissionCode)
}
