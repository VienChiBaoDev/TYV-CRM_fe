import type { KpiTileProps } from "../../components/ui/KpiTile"
import type { DashboardPeriod } from "../../types/dashboard"

/** Từ chỉ kỳ trong câu: "hôm nay", "tuần này", "tháng này". */
export const PERIOD_WORD: Record<DashboardPeriod, string> = {
  today: "hôm nay",
  week: "tuần này",
  month: "tháng này",
}

/** Từ chỉ kỳ trước, để so sánh: "hôm qua", "tuần trước", "tháng trước". */
const PREVIOUS_PERIOD_WORD: Record<DashboardPeriod, string> = {
  today: "hôm qua",
  week: "tuần trước",
  month: "tháng trước",
}

/** Nhãn so với kỳ trước, ví dụ "+3 so với hôm qua". Bằng nhau thì không có nhãn. */
export function compareToPrevious(
  current: number,
  previous: number,
  period: DashboardPeriod
): KpiTileProps["delta"] {
  const diff = current - previous
  if (diff === 0) return undefined
  const word = PREVIOUS_PERIOD_WORD[period]
  return diff > 0
    ? { text: `+${diff} so với ${word}`, tone: "up" }
    : { text: `−${-diff} so với ${word}`, tone: "down" }
}
