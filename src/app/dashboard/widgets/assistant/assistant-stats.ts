import { FLOW_STEPS } from "@/app/appointments/constants/flow"
import { format, isToday, isValid, parseISO } from "date-fns"

import type { BadgeTone } from "../../constants/status-colors"
import type {
  AssistantCheckInItem,
  AssistantCheckInsData,
} from "../../types/dashboard"
import { formatDayMonth } from "../format"

export type ReasonTab = "all" | "overdue" | "today" | "shipped"

/** Nhãn từng lý do hỏi thăm, dùng cho tab lẫn nhãn trong bảng. */
export const REASON_LABEL = {
  overdue: "Quá hạn tái khám",
  today: "Tới hạn hôm nay",
  shipped: "Vừa nhận thuốc",
} as const

const REASON_TONE: Record<Exclude<ReasonTab, "all">, BadgeTone> = {
  overdue: "warn",
  today: "gold",
  shipped: "info",
}

/** Bốn tab lý do, theo thứ tự hiện; `empty` là câu khi tab không có khách nào. */
export const REASON_TABS: readonly {
  key: ReasonTab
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

function matchesReason(
  item: AssistantCheckInItem,
  reason: Exclude<ReasonTab, "all">
): boolean {
  switch (reason) {
    case "overdue":
      return item.followUp !== null && item.followUp.overdueDays > 0
    case "today":
      return item.followUp?.overdueDays === 0
    case "shipped":
      return item.reasons.includes("RECENTLY_SHIPPED")
  }
}

/** Khách thuộc một tab, giữ thứ tự BE trả về; tab "Tất cả" giữ nguyên mọi dòng. */
export function filterByTab(
  items: AssistantCheckInItem[],
  tab: ReasonTab
): AssistantCheckInItem[] {
  return tab === "all"
    ? items
    : items.filter((item) => matchesReason(item, tab))
}

/** Số khách đầy đủ của một tab (từ `total` và `counts` của BE, không bị cắt như `items`). */
export function tabTotal(data: AssistantCheckInsData, tab: ReasonTab): number {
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

/** Các nhãn "Lý do" của một khách: tái khám (quá hạn hoặc tới hạn hôm nay) và vừa nhận thuốc. */
export function reasonTags(
  item: AssistantCheckInItem
): { label: string; tone: BadgeTone }[] {
  return (["overdue", "today", "shipped"] as const)
    .filter((reason) => matchesReason(item, reason))
    .map((reason) => ({
      label: REASON_LABEL[reason],
      tone: REASON_TONE[reason],
    }))
}

/** Cột "Chi tiết": các phần "Tái khám dd/MM" và "Nhận thuốc dd/MM", chỉ phần nào có; ghép bằng " · " thành "Tái khám dd/MM · Nhận thuốc dd/MM". */
export function detailParts(item: AssistantCheckInItem): string[] {
  const parts: string[] = []
  if (item.followUp) {
    parts.push(`Tái khám ${formatDayMonth(item.followUp.dueDate)}`)
  }
  if (item.shippedAt) {
    parts.push(`Nhận thuốc ${formatDayMonth(item.shippedAt)}`)
  }
  return parts
}

/** Dòng phụ của ô "Đang ở phòng khám": các bước từ "Đã đến" tới "Điều trị" có khách, ví dụ "Sàng lọc 1 · Đang khám 1". */
export function inClinicBreakdown(
  todayStages: AssistantCheckInsData["todayStages"]
): string | undefined {
  const text = FLOW_STEPS.filter(
    (step) => step.stage !== "booked" && step.stage !== "done"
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
    time: format(at, "HH:mm"),
    day: isToday(at) ? "Hôm nay" : format(at, "dd/MM"),
  }
}
