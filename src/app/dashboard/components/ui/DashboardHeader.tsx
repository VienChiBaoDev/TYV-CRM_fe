import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { DashboardPeriod } from "../../types/dashboard"

const PERIOD_LABEL: Record<DashboardPeriod, string> = {
  today: "Hôm nay",
  week: "Tuần này",
  month: "Tháng này",
}

const PERIODS = Object.keys(PERIOD_LABEL) as DashboardPeriod[]

/**
 * Đầu trang dashboard: dòng nhỏ màu vàng, câu chào `h1`, dòng ngày và cơ sở.
 * Chọn kỳ ở bên phải, chỉ hiện khi có `onPeriodChange`; màn hình hẹp thì xuống dưới tiêu đề.
 */
export function DashboardHeader({
  eyebrow,
  title,
  subtitle,
  period,
  onPeriodChange,
}: {
  eyebrow: string
  title: string
  subtitle: string
  period?: DashboardPeriod
  onPeriodChange?: (period: DashboardPeriod) => void
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
      <div className="min-w-0">
        <p className="text-xs font-medium tracking-[0.06em] text-chart-5 uppercase">
          {eyebrow}
        </p>
        <h1 className="mt-1 text-[28px] leading-tight font-bold text-primary">
          {title}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      </div>
      {onPeriodChange ? (
        <Tabs
          value={period}
          onValueChange={(value) => {
            const next = PERIODS.find((p) => p === value)
            if (next) onPeriodChange(next)
          }}
        >
          {/* Mỗi tab cao 36px (spec 5.7); danh sách tự cao theo tab + padding 3px. */}
          <TabsList className="group-data-horizontal/tabs:h-auto">
            {PERIODS.map((value) => (
              <TabsTrigger key={value} value={value} className="h-9 px-3">
                {PERIOD_LABEL[value]}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      ) : null}
    </header>
  )
}
