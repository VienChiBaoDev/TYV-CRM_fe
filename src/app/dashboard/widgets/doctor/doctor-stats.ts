import { FLOW_STEPS, getFlowStep } from "@/app/appointments/constants/flow"
import { IN_CLINIC_STAGES } from "@/app/dashboard/constants/in-clinic-stages"
import type { DoctorAppointmentsData } from "../../types/dashboard"

export type DoctorTodayRow = DoctorAppointmentsData["today"][number]
export type DoctorFollowUpRow =
  DoctorAppointmentsData["followUpsDue"]["items"][number]

/** Số dòng mỗi trang: hai tab "Lịch hôm nay" và "Tái khám tới hạn" (6), "Mỗi bệnh nhân hẹn bao nhiêu lịch" (7). Spec dashboard 5.8. */
export const APPOINTMENT_LIST_PAGE_SIZE = 6
export const PATIENT_COUNTS_PAGE_SIZE = 7

export interface WaitingStats {
  total: number
  /** Chỉ các bước có khách, theo thứ tự quy trình. */
  steps: { label: string; count: number }[]
}

/**
 * Số khách đang chờ hoặc đang khám hôm nay. Mỗi khách chỉ tính một lần,
 * theo lịch đang diễn ra muộn nhất, như `loadTodayStageByPatient` ở BE.
 */
export function waitingStats(today: DoctorTodayRow[]): WaitingStats {
  const latestByPatient = new Map<string, DoctorTodayRow>()

  for (const row of today) {
    if (!row.stage || !IN_CLINIC_STAGES.includes(row.stage)) continue

    const latest = latestByPatient.get(row.patientId)
    if (latest) {
      const elapsed =
        Date.parse(row.scheduledAt) - Date.parse(latest.scheduledAt)
      if (elapsed < 0 || (elapsed === 0 && row.id <= latest.id)) continue
    }

    latestByPatient.set(row.patientId, row)
  }

  const patients = [...latestByPatient.values()]
  const steps = FLOW_STEPS.map((step) => ({
    label: step.label,
    count: patients.filter((row) => row.stage === step.stage).length,
  })).filter((step) => step.count > 0)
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
  const label = getFlowStep(row.stage).label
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
