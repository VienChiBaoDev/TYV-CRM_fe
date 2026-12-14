import type { KpiTileProps } from "../../components/ui/KpiTile"
import { PERIOD_LABEL, PERIODS } from "../../constants/period"
import type { DashboardPeriod } from "../../types/dashboard"

/** Từ chỉ kỳ trong câu: "hôm nay", "tuần này", "tháng này"; lấy từ `PERIOD_LABEL` viết thường. */
export const PERIOD_WORD = Object.fromEntries(
  PERIODS.map((period) => [
    period,
    PERIOD_LABEL[period].toLocaleLowerCase("vi"),
  ])
) as Record<DashboardPeriod, string>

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
