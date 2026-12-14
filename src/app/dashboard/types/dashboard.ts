import type {
  AppointmentStage,
  AppointmentStatus,
} from "@/app/appointments/services/appointmentService"
import type { PharmacyOrderStatus } from "@/app/pharmacy-orders/constants/pharmacy-order-status"
import type { DashboardWidgetKey } from "@/constants/dashboard-widgets"

/**
 * Kiểu response `GET /dashboard/me` — keep in sync with BE
 * `src/dashboard/dashboard.service.ts` và `src/dashboard/widgets/*.widget.ts`.
 * Mọi ô `server` trả thời điểm ISO 8601 và ngày không giờ `yyyy-MM-dd`, FE tự format bằng các hàm trong `lib/date-vi.ts`.
 */

export type DashboardPeriod = "today" | "week" | "month"

/** Mirror BE `src/dashboard/widgets/advisor-my-patients.widget.ts`. Thời điểm là ISO 8601, ngày là `yyyy-MM-dd`. */
export interface AdvisorPatientRow {
  id: string
  patientCode: string
  fullName: string
  phone: string
  /** Bước của lịch hôm nay (bất kỳ bác sĩ) nếu có. */
  todayStage: AppointmentStage | null
  /** `yyyy-MM-dd`: lượt khám mới nhất ở cơ sở này. */
  lastVisitDate: string | null
  /** ISO 8601: lịch `BOOKED` / `CONFIRMED` sớm nhất từ bây giờ. */
  nextAppointmentAt: string | null
  /** Tái khám tới hạn (`overdueDays` >= 0) hoặc sắp tới gần nhất (`overdueDays` < 0). */
  followUp: {
    /** `yyyy-MM-dd`. */
    dueDate: string
    overdueDays: number
  } | null
  packages: {
    serviceName: string
    remainingSessions: number
    totalSessions: number
  }[]
  latestPharmacyOrder: {
    status: PharmacyOrderStatus
    /** ISO 8601: `shippedAt` nếu đã gửi, `packedAt` nếu đã đóng gói, còn lại `reportedAt`. */
    at: string
  } | null
}

/** Khách của tôi = `assignedAdvisors` có tôi, không `INACTIVE`, đúng cơ sở. Luôn là hiện tại, không theo kỳ. */
export interface AdvisorMyPatientsData {
  total: number
  /** Khách của tôi có hồ sơ tạo trong tháng hiện tại. */
  newThisMonth: number
  followUp: { overdue: number; dueToday: number }
  /** Khách tới hạn tái khám: `items` cắt còn 20, quá hạn lâu nhất trước. */
  calls: {
    total: number
    items: {
      id: string
      patientCode: string
      fullName: string
      phone: string
      /** `yyyy-MM-dd`. */
      dueDate: string
      /** 0 là tới hạn hôm nay. */
      overdueDays: number
      /** ISO 8601. */
      nextAppointmentAt: string | null
    }[]
  }
  /** Gói `ACTIVE`: `items` cắt còn 10, còn ít buổi trước. */
  packages: {
    active: number
    remainingSessions: number
    items: {
      patientId: string
      fullName: string
      serviceName: string
      remainingSessions: number
      totalSessions: number
      /** `yyyy-MM-dd`. */
      expiryDate: string | null
    }[]
  }
  /** Lịch `BOOKED` / `CONFIRMED` từ 0h ngày mai đến hết 7 ngày. */
  upcoming: {
    total: number
    /** Đúng 7 phần tử, bắt đầu ngày mai. */
    byDay: { date: string; count: number }[]
    /** Cắt còn 20, sớm nhất trước. */
    items: {
      id: string
      /** ISO 8601. */
      scheduledAt: string
      patientId: string
      patientCode: string
      fullName: string
      status: AppointmentStatus
    }[]
  }
  /** `items` cắt còn 100: quá hạn lâu nhất, tới hạn hôm nay, lịch hẹn gần nhất, rồi theo tên. */
  patients: { total: number; items: AdvisorPatientRow[] }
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

/** Mirror BE `src/dashboard/widgets/assistant-check-ins.widget.ts`. Thời điểm là ISO 8601, ngày là `yyyy-MM-dd`. */
export type CheckInReason = "FOLLOW_UP_DUE" | "RECENTLY_SHIPPED"

export interface AssistantCheckInItem {
  id: string
  patientCode: string
  fullName: string
  phone: string
  reasons: CheckInReason[]
  /** Tái khám tới hạn sớm nhất của khách; `null` khi không có lý do `FOLLOW_UP_DUE`. */
  followUp: {
    /** `yyyy-MM-dd`. */
    dueDate: string
    /** 0 là tới hạn hôm nay. */
    overdueDays: number
  } | null
  /** ISO 8601: lần nhận thuốc gần nhất trong 3 ngày; `null` khi không có lý do `RECENTLY_SHIPPED`. */
  shippedAt: string | null
}

/** Khách của tôi = `assignedAssistants` có tôi. Luôn là hiện tại, không theo kỳ. */
export interface AssistantCheckInsData {
  /** Số khách cần hỏi thăm, mỗi khách một lần dù có cả hai lý do. */
  total: number
  /** Đếm khách, không đếm dòng tái khám; khách có cả hai lý do có mặt ở cả hai nhóm. */
  counts: {
    followUpOverdue: number
    followUpToday: number
    recentlyShipped: number
  }
  /** Khách của tôi có lịch hôm nay ở bước `arrived` đến `treatment`. */
  inClinic: number
  /** Cắt còn 50: tái khám quá hạn lâu nhất trước, rồi vừa nhận thuốc. */
  items: AssistantCheckInItem[]
  /** Lịch `BOOKED` / `CONFIRMED` từ bây giờ đến hết 7 ngày tới, sớm nhất trước, cắt còn 10. */
  upcoming: {
    id: string
    /** ISO 8601. */
    scheduledAt: string
    patientCode: string
    fullName: string
    status: AppointmentStatus
  }[]
  /** Số khách của tôi có lịch hôm nay ở từng bước, đủ 7 bước (mỗi khách một bước). */
  todayStages: Record<AppointmentStage, number>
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
