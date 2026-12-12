import { FLOW_STEPS } from "@/app/appointments/constants/flow"
import { removeAccents } from "@/app/medical-records/utils/address"
import type { AdvisorPatientRow } from "../../types/dashboard"
import { formatDate } from "../format"

/** Lọc khách theo tên, mã khách hoặc SĐT, không phân biệt hoa thường và dấu. Ô tìm trống thì giữ nguyên. */
export function filterPatients(
  rows: AdvisorPatientRow[],
  query: string
): AdvisorPatientRow[] {
  const needle = removeAccents(query.trim())
  if (!needle) return rows
  return rows.filter((row) =>
    [row.fullName, row.patientCode, row.phone].some((field) =>
      removeAccents(field).includes(needle)
    )
  )
}

/**
 * Cột "Khám gần nhất": "Hôm nay · {bước}" khi khách đã đến trong hôm nay, không thì ngày khám mới nhất; chưa khám thì `null`.
 * Lịch hôm nay mà khách chưa đến (`booked`) chưa phải một lượt khám, giờ hẹn đã có ở cột "Lịch hẹn kế tiếp".
 */
export function lastVisitText(row: AdvisorPatientRow): string | null {
  if (row.todayStage && row.todayStage !== "booked") {
    const label =
      FLOW_STEPS.find((step) => step.stage === row.todayStage)?.label ??
      row.todayStage
    return `Hôm nay · ${label.toLocaleLowerCase("vi")}`
  }
  return row.lastVisitDate ? formatDate(row.lastVisitDate) : null
}

/** Đường dẫn `tel:` của số điện thoại (chỉ giữ chữ số và dấu "+"); không có chữ số nào thì `null`. */
export function telHref(phone: string): string | null {
  const number = phone.replace(/[^\d+]/g, "")
  return number ? `tel:${number}` : null
}

/** Tỉ lệ buổi còn lại của gói (0 đến 1); gói không có buổi nào thì 0. */
export function remainingRatio(remaining: number, total: number): number {
  return total > 0 ? Math.min(Math.max(remaining / total, 0), 1) : 0
}
