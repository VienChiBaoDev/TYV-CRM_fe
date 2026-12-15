import { FLOW_STEPS } from "@/app/appointments/constants/flow"
import { IN_CLINIC_STAGES } from "@/app/dashboard/constants/in-clinic-stages"
import { formatTimeVi } from "@/lib/date-vi"
import { formatDayMonthVi } from "@/app/dashboard/widgets/format"
import { isToday, isValid, parseISO } from "date-fns"

import {
  followUpLabel,
  followUpTone,
  type BadgeTone,
} from "../../components/ui/badge-tone"
import type {
  AssistantCheckInItem,
  AssistantCheckInReason,
  AssistantCheckInsData,
} from "../../types/dashboard"

/** Số dòng mỗi trang của bảng khách cần hỏi thăm, và của danh sách lịch hẹn sắp tới (spec dashboard 5.8). */
export const CHECK_IN_PAGE_SIZE = 6
export const UPCOMING_PAGE_SIZE = 7

/** Nhãn từng lý do hỏi thăm, dùng cho tab lẫn nhãn trong bảng. "Tới hạn hôm nay" dùng chung chữ với nhãn tái khám của các bảng khác. */
export const REASON_LABEL: Record<
  Exclude<AssistantCheckInReason, "all">,
  string
> = {
  overdue: "Quá hạn tái khám",
  today: followUpLabel(0),
  shipped: "Vừa nhận thuốc",
}

/** Bốn tab lý do, theo thứ tự hiện; `empty` là câu khi tab không có khách nào. */
export const REASON_TABS: readonly {
  key: AssistantCheckInReason
  label: string
  empty: string
}[] = [
  {
    key: "all",
    label: "Tất cả",
    empty: "Hôm nay chưa có khách cần hỏi thăm.",
  },
  {
    key: "overdue",
    label: REASON_LABEL.overdue,
    empty: "Không có khách quá hạn tái khám.",
  },
  {
    key: "today",
    label: REASON_LABEL.today,
    empty: "Không có khách tới hạn tái khám hôm nay.",
  },
  {
    key: "shipped",
    label: REASON_LABEL.shipped,
    empty: "Không có khách vừa nhận thuốc.",
  },
]

/** Số khách đầy đủ của một tab, từ `total` và `counts` của BE. */
export function tabTotal(
  data: AssistantCheckInsData,
  tab: AssistantCheckInReason
): number {
  switch (tab) {
    case "all":
      return data.total
    case "overdue":
      return data.counts.followUpOverdue
    case "today":
      return data.counts.followUpToday
    case "shipped":
      return data.counts.recentlyShipped
  }
}

/** Các nhãn "Lý do" của một khách: tái khám (quá hạn hoặc tới hạn hôm nay, màu theo `followUpTone`) và vừa nhận thuốc. */
export function reasonTags(
  item: AssistantCheckInItem
): { label: string; tone: BadgeTone }[] {
  const tags: { label: string; tone: BadgeTone }[] = []
  if (item.followUp && item.followUp.overdueDays >= 0) {
    const { overdueDays } = item.followUp
    tags.push({
      label: overdueDays > 0 ? REASON_LABEL.overdue : REASON_LABEL.today,
      tone: followUpTone(overdueDays),
    })
  }
  if (item.reasons.includes("RECENTLY_SHIPPED")) {
    tags.push({ label: REASON_LABEL.shipped, tone: "info" })
  }
  return tags
}

/** Cột "Chi tiết": các phần "Tái khám dd/MM" và "Nhận thuốc dd/MM", chỉ phần nào có; ghép bằng " · " thành "Tái khám dd/MM · Nhận thuốc dd/MM". */
export function detailParts(item: AssistantCheckInItem): string[] {
  const parts: string[] = []
  if (item.followUp) {
    parts.push(`Tái khám ${formatDayMonthVi(item.followUp.dueDate)}`)
  }
  if (item.shippedAt) {
    parts.push(`Nhận thuốc ${formatDayMonthVi(item.shippedAt)}`)
  }
  return parts
}

/** Dòng phụ của ô "Đang ở phòng khám": các bước từ "Đã đến" tới "Điều trị" có khách, ví dụ "Sàng lọc 1 · Đang khám 1". */
export function inClinicBreakdown(
  todayStages: AssistantCheckInsData["todayStages"]
): string | undefined {
  const text = FLOW_STEPS.filter((step) =>
    IN_CLINIC_STAGES.includes(step.stage)
  )
    .filter((step) => todayStages[step.stage] > 0)
    .map((step) => `${step.label} ${todayStages[step.stage]}`)
    .join(" · ")
  return text || undefined
}

/** Tổng khách của tôi có lịch hôm nay (mỗi khách một bước). */
export function todayStagesTotal(
  todayStages: AssistantCheckInsData["todayStages"]
): number {
  return FLOW_STEPS.reduce((sum, step) => sum + todayStages[step.stage], 0)
}

/** Giờ và ngày của một lịch sắp tới: "09:00" và "Hôm nay" hoặc "13/12"; chuỗi sai định dạng thì giữ nguyên. */
export function upcomingSlot(iso: string): { time: string; day: string } {
  const at = parseISO(iso)
  if (!isValid(at)) return { time: iso, day: "" }
  return {
    time: formatTimeVi(at),
    day: isToday(at) ? "Hôm nay" : formatDayMonthVi(at),
  }
}
