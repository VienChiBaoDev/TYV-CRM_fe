import { getFlowStep } from "@/app/appointments/constants/flow"
import { removeAccents } from "@/app/medical-records/utils/address"
import { formatIsoDateToVi } from "@/lib/date-vi"
import type { AdvisorPatientRow } from "../../types/dashboard"

/** Số dòng mỗi trang của các danh sách cố định của Cố vấn (spec dashboard 5.8). */
export const ADVISOR_PAGE_SIZE = 6

/** Chiều cao một dòng của "Gói dịch vụ đang chạy": tên khách, thanh tiến độ và tên dịch vụ xếp ba tầng. */
export const PACKAGE_ROW_HEIGHT = 60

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

/** Khách đã đến trong hôm nay (có `todayStage` và không còn ở bước "Đã đặt"). */
export function visitedToday(row: AdvisorPatientRow): boolean {
  return Boolean(row.todayStage) && row.todayStage !== "booked"
}

/**
 * Khám gần nhất: "Hôm nay · {bước}" khi khách đã đến trong hôm nay, không thì ngày khám mới nhất; chưa khám thì `null`.
 * Lịch hôm nay mà khách chưa đến (`booked`) chưa phải một lượt khám, giờ hẹn đã có ở "Hẹn kế tiếp".
 */
export function lastVisitText(row: AdvisorPatientRow): string | null {
  if (row.todayStage && visitedToday(row)) {
    return `Hôm nay · ${getFlowStep(row.todayStage).label.toLocaleLowerCase("vi")}`
  }
  return row.lastVisitDate ? formatIsoDateToVi(row.lastVisitDate) : null
}

/** Tỉ lệ buổi còn lại của gói (0 đến 1); gói không có buổi nào thì 0. */
export function remainingRatio(remaining: number, total: number): number {
  return total > 0 ? Math.min(Math.max(remaining / total, 0), 1) : 0
}
