import type { AppointmentStatus } from "@/app/appointments/services/appointmentService"
import type { PharmacyOrderStatus } from "@/app/pharmacy-orders/constants/pharmacy-order-status"
import type { DashboardWidgetKey } from "@/constants/dashboard-widgets"

/**
 * Kiểu response `GET /dashboard/me` — keep in sync with BE
 * `src/dashboard/dashboard.service.ts` và `src/dashboard/widgets/*.widget.ts`.
 * Mọi ngày giờ BE đã format sẵn: ngày `dd-MM-yyyy`, ngày giờ `HH:mm dd-MM-yyyy`.
 * Hiển thị nguyên chuỗi, không format lại. Riêng `clinic-pharmacy` trả ISO 8601 và `yyyy-MM-dd`.
 */

export type DashboardPeriod = "today" | "week" | "month"

export type DashboardCustomerStatus =
  | "LEAD"
  | "EXAMINING"
  | "IN_TREATMENT"
  | "COMPLETED"
  | "INACTIVE"

export interface AdvisorPatientItem {
  id: string
  patientCode: string
  fullName: string
  phone: string
  customerStatus: DashboardCustomerStatus
  /** `dd-MM-yyyy`. */
  nextFollowUpDate: string | null
  /** `HH:mm dd-MM-yyyy`. */
  nextAppointmentAt: string | null
  packages: {
    serviceName: string
    remainingSessions: number
    /** `dd-MM-yyyy`. */
    expiryDate: string | null
  }[]
}

export interface AdvisorMyPatientsData {
  total: number
  items: AdvisorPatientItem[]
}

export interface DoctorAppointmentsData {
  /** Đủ mọi trạng thái, kể cả `CANCELLED`. */
  byStatus: Partial<Record<AppointmentStatus, number>>
  /** Không tính lịch `CANCELLED`. */
  patientCount: number
  /** Không tính lịch `CANCELLED`. */
  topPatients: {
    id: string
    patientCode: string
    fullName: string
    count: number
  }[]
}

export interface DoctorPrescriptionsData {
  total: number
}

export type CheckInReason = "FOLLOW_UP_DUE" | "RECENTLY_SHIPPED"

export interface AssistantCheckInItem {
  id: string
  patientCode: string
  fullName: string
  phone: string
  reasons: CheckInReason[]
}

export interface AssistantCheckInsData {
  total: number
  items: AssistantCheckInItem[]
}

/** Trạng thái phiếu còn phải xử lý, có trong `byStatus` và `queue` của ô `clinic-pharmacy`. */
export type PharmacyQueueStatus = Extract<
  PharmacyOrderStatus,
  "REPORTED" | "PACKING" | "PACKED"
>

/** Mirror BE `src/dashboard/widgets/clinic-pharmacy.widget.ts`. Thời điểm là ISO 8601, ngày là `yyyy-MM-dd`. */
export interface ClinicPharmacyData {
  byStatus: Record<PharmacyQueueStatus, number>
  shippedToday: number
  /** `total` là số đầy đủ, `items` cắt còn 20, báo sớm nhất trước. */
  queue: {
    total: number
    items: {
      id: string
      status: PharmacyQueueStatus
      patientCode: string
      patientName: string
      visitNumber: number
      /** `yyyy-MM-dd`. */
      visitDate: string
      prescriptionSummary: string
      /** ISO 8601. */
      reportedAt: string
    }[]
  }
  /** 7 ngày VN kết thúc hôm nay, `date` là `yyyy-MM-dd`. */
  shippedByDay: { date: string; count: number }[]
  recentShipped: {
    id: string
    patientName: string
    patientCode: string
    /** ISO 8601. */
    shippedAt: string
    prescriptionSummary: string
  }[]
}

/** Dữ liệu của từng ô `server`. Ô `client` không có trong `data`. */
export interface DashboardWidgetDataMap {
  "clinic-pharmacy": ClinicPharmacyData
  "advisor-my-patients": AdvisorMyPatientsData
  "doctor-appointments": DoctorAppointmentsData
  "doctor-prescriptions": DoctorPrescriptionsData
  "assistant-check-ins": AssistantCheckInsData
}

export interface DashboardMeResponse {
  /** Mọi ô hiện ra cho người dùng, kể cả ô `client`. */
  widgets: DashboardWidgetKey[]
  /** Chỉ có các ô `server`. */
  data: Partial<DashboardWidgetDataMap>
}
