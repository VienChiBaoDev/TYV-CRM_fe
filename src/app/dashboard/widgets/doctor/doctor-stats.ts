import { FLOW_STEPS } from "@/app/appointments/constants/flow"
import type { AppointmentStage } from "@/app/appointments/services/appointmentService"
import type { DoctorAppointmentsData } from "../../types/dashboard"

export type DoctorTodayRow = DoctorAppointmentsData["today"][number]
export type DoctorFollowUpRow =
  DoctorAppointmentsData["followUpsDue"]["items"][number]

/** Số dòng mỗi trang: hai tab "Lịch hôm nay" và "Tái khám tới hạn" (6), "Mỗi bệnh nhân hẹn bao nhiêu lịch" (7). Spec dashboard 5.8. */
export const APPOINTMENT_LIST_PAGE_SIZE = 6
export const PATIENT_COUNTS_PAGE_SIZE = 7

/** Các bước khách đã vào phòng khám nhưng chưa xong: từ "Đã đến" tới "Điều trị". */
const IN_CLINIC_STAGES: readonly AppointmentStage[] = [
  "arrived",
  "screening",
  "ready",
  "exam",
  "treatment",
]

export interface WaitingStats {
  total: number
  /** Chỉ các bước có khách, theo thứ tự quy trình. */
  steps: { label: string; count: number }[]
}

/** Khách của bác sĩ đang chờ hoặc đang khám trong lịch hôm nay. */
export function waitingStats(today: DoctorTodayRow[]): WaitingStats {
  const steps = FLOW_STEPS.filter((step) =>
    IN_CLINIC_STAGES.includes(step.stage)
  )
    .map((step) => ({
      label: step.label,
      count: today.filter((row) => row.stage === step.stage).length,
    }))
    .filter((step) => step.count > 0)
  return {
    total: steps.reduce((sum, step) => sum + step.count, 0),
    steps,
  }
}

/**
 * Cột "Đang ở bước": tên bước kèm phòng khi có; chưa đến thì "Chưa đến"; hủy hoặc không đến thì "—".
 * BE gửi `stage: "booked"` cho mọi lịch `BOOKED` / `CONFIRMED`, chỉ lịch hủy / không đến mới không có bước (`null`).
 */
export function stageText(row: DoctorTodayRow): string {
  if (!row.stage) return "—"
  if (row.stage === "booked") return "Chưa đến"
  const label =
    FLOW_STEPS.find((step) => step.stage === row.stage)?.label ?? row.stage
  return row.roomName ? `${label} · ${row.roomName}` : label
}

/** Tỉ lệ hủy trong kỳ (0 đến 1) = số lịch hủy / mọi lịch; chưa có lịch nào thì `null`. */
export function cancelRate(
  byStatus: DoctorAppointmentsData["byStatus"]
): number | null {
  const total = Object.values(byStatus).reduce((sum, n) => sum + (n ?? 0), 0)
  return total > 0 ? (byStatus.CANCELLED ?? 0) / total : null
}

/** Chữ cái đầu của hai từ cuối trong tên, ví dụ "Nguyễn Văn An" thành "VA". */
export function initialsOf(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("")
}
