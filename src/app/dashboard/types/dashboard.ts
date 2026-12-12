import type {
  AppointmentStage,
  AppointmentStatus,
} from "@/app/appointments/services/appointmentService"
import type { PharmacyOrderStatus } from "@/app/pharmacy-orders/constants/pharmacy-order-status"
import type { DashboardWidgetKey } from "@/constants/dashboard-widgets"

/**
 * Kiểu response `GET /dashboard/me` — keep in sync with BE
 * `src/dashboard/dashboard.service.ts` và `src/dashboard/widgets/*.widget.ts`.
 * Ô vai trò chưa làm lại (cố vấn, trợ lý) còn trả ngày giờ đã format sẵn: ngày `dd-MM-yyyy`, ngày giờ `HH:mm dd-MM-yyyy`;
 * hiển thị nguyên chuỗi. `clinic-pharmacy` và `doctor-*` trả ISO 8601 và `yyyy-MM-dd`, FE tự format bằng date-fns.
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

/** Mirror BE `src/dashboard/widgets/doctor-appointments.widget.ts`. Thời điểm là ISO 8601, ngày là `yyyy-MM-dd`. */
export interface DoctorAppointmentsData {
  /** Kỳ hiện tại, đủ mọi trạng thái, kể cả `CANCELLED`. */
  byStatus: Partial<Record<AppointmentStatus, number>>
  /** Lịch không hủy trong kỳ. */
  total: number
  /** Lịch không hủy trong kỳ trước (hôm qua, tuần trước, tháng trước). */
  previousTotal: number
  /** Không tính lịch `CANCELLED`. */
  patientCount: number
  /** Không tính lịch `CANCELLED`, tối đa 10, hẹn nhiều nhất trước. */
  topPatients: {
    id: string
    patientCode: string
    fullName: string
    count: number
  }[]
  /** 14 ngày VN kết thúc hôm nay, không tính lịch hủy, không theo kỳ. */
  trend: { date: string; count: number }[]
  /** Lịch hôm nay của bác sĩ, mọi trạng thái, sắp theo giờ, không theo kỳ. */
  today: {
    id: string
    /** ISO 8601. */
    scheduledAt: string
    patientId: string
    patientCode: string
    fullName: string
    status: AppointmentStatus
    stage: AppointmentStage | null
    roomName: string | null
  }[]
  /** `total` là số đầy đủ, `items` cắt còn 20, quá hạn lâu nhất trước. */
  followUpsDue: {
    total: number
    items: {
      patientId: string
      patientCode: string
      fullName: string
      phone: string
      /** `yyyy-MM-dd`. */
      dueDate: string
      /** 0 là tới hạn hôm nay. */
      overdueDays: number
    }[]
  }
  /** Tháng hiện tại, không theo kỳ. */
  month: {
    total: number
    patientCount: number
    done: number
    cancelledOrNoShow: number
  }
}

/** Mirror BE `src/dashboard/widgets/doctor-prescriptions.widget.ts`. */
export interface DoctorPrescriptionsData {
  total: number
  previousTotal: number
  /** Tháng hiện tại, không theo kỳ. */
  monthTotal: number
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
