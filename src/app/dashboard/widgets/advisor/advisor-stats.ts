import { getFlowStep } from "@/app/appointments/constants/flow"
import { removeAccents } from "@/app/medical-records/utils/address"
import type { AdvisorPatientRow } from "../../types/dashboard"
import { formatDate } from "../format"

/** Số dòng mỗi trang của các danh sách cố định của Cố vấn (spec dashboard 5.8). */
export const ADVISOR_PAGE_SIZE = 6

/**
 * Bề rộng tối thiểu của bảng khách theo số cột đang hiện (xem `MyPatientsTable`): 7 cột dưới 1280px, 5 cột từ 1280px,
 * 6 cột từ 1536px, 7 cột từ 1800px. Hẹp hơn mức đó bảng cuộn ngang trong thẻ.
 */
export const MY_PATIENTS_MIN_WIDTH_CLASS =
  "min-w-[800px] xl:min-w-[560px] 2xl:min-w-[680px] min-[1800px]:min-w-[850px]"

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

/**
 * Cột "Khám gần nhất": "Hôm nay · {bước}" khi khách đã đến trong hôm nay, không thì ngày khám mới nhất; chưa khám thì `null`.
 * Lịch hôm nay mà khách chưa đến (`booked`) chưa phải một lượt khám, giờ hẹn đã có ở cột "Lịch hẹn kế tiếp".
 */
export function lastVisitText(row: AdvisorPatientRow): string | null {
  if (row.todayStage && row.todayStage !== "booked") {
    return `Hôm nay · ${getFlowStep(row.todayStage).label.toLocaleLowerCase("vi")}`
  }
  return row.lastVisitDate ? formatDate(row.lastVisitDate) : null
}

/** Tỉ lệ buổi còn lại của gói (0 đến 1); gói không có buổi nào thì 0. */
export function remainingRatio(remaining: number, total: number): number {
  return total > 0 ? Math.min(Math.max(remaining / total, 0), 1) : 0
}
