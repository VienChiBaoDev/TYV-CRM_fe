import { format, isValid, parseISO } from "date-fns"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  XAxis,
  YAxis,
} from "recharts"

import { WEEKDAY_LABELS } from "@/app/appointments/constants/calendar"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

const HIGHLIGHT_FILL = "var(--chart-1)"
const MUTED_FILL = "color-mix(in oklch, var(--chart-1) 40%, var(--background))"

/** `date` dạng `yyyy-MM-dd`; ngày sai định dạng thì giữ nguyên chuỗi gốc. */
function formatDay(date: string, withWeekday: boolean): string {
  const parsed = parseISO(date)
  if (!isValid(parsed)) return date
  const dayMonth = format(parsed, "dd/MM")
  if (!withWeekday) return dayMonth
  // `getDay()`: 0 là Chủ nhật; `WEEKDAY_LABELS` bắt đầu từ thứ Hai.
  return `${WEEKDAY_LABELS[(parsed.getDay() + 6) % 7]} ${dayMonth}`
}

/**
 * Biểu đồ cột theo ngày, một chuỗi. `data[].date` là `yyyy-MM-dd`.
 * Cột cuối (hôm nay) đậm hơn khi `highlightLast` (mặc định bật); tắt thì mọi cột cùng màu đậm.
 * `labelFormat`: `dd/MM` (mặc định) hoặc `weekday` ("T2 14/12"). Tooltip: "dd/MM: n {unit}".
 * `fill`: biểu đồ giãn theo chiều cao còn lại của thẻ (đặt trong `SectionCard`, hàng `CardRow`), `height` là chiều cao tối thiểu;
 * không có thì cao đúng `height`.
 */
export function DayBarChart({
  data,
  unit,
  highlightLast = true,
  labelFormat = "dd/MM",
  height = 220,
  fill = false,
  ariaLabel,
}: {
  data: { date: string; count: number }[]
  unit: string
  highlightLast?: boolean
  labelFormat?: "dd/MM" | "weekday"
  height?: number
  fill?: boolean
  ariaLabel: string
}) {
  const config = {
    count: { label: unit, color: HIGHLIGHT_FILL },
  } satisfies ChartConfig

  const rows = data.map((item) => ({
    date: item.date,
    count: item.count,
    tick: formatDay(item.date, labelFormat === "weekday"),
    tooltip: formatDay(item.date, false),
  }))

  const chart = (
    <ChartContainer
      config={config}
      role="figure"
      aria-label={ariaLabel}
      className={fill ? "absolute inset-0 aspect-auto" : "aspect-auto w-full"}
      style={fill ? undefined : { height }}
    >
      <BarChart
        accessibilityLayer
        data={rows}
        margin={{ top: 20, right: 4, bottom: 0, left: 4 }}
      >
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="tick"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
        />
        <YAxis hide allowDecimals={false} />
        <ChartTooltip
          cursor={false}
          content={
            <ChartTooltipContent
              hideLabel
              formatter={(value, _name, item) => (
                <span className="font-medium text-foreground">
                  {String(item.payload?.tooltip ?? "")}: {String(value)} {unit}
                </span>
              )}
            />
          }
        />
        <Bar
          dataKey="count"
          radius={[4, 4, 0, 0]}
          maxBarSize={56}
          // Tắt hiệu ứng: số trên cột hiện ngay, không nhấp nháy khi đổi kỳ.
          isAnimationActive={false}
        >
          {rows.map((row, index) => (
            <Cell
              key={row.date}
              fill={
                !highlightLast || index === rows.length - 1
                  ? HIGHLIGHT_FILL
                  : MUTED_FILL
              }
            />
          ))}
          <LabelList
            dataKey="count"
            position="top"
            offset={6}
            fontSize={11}
            fill="var(--muted-foreground)"
          />
        </Bar>
      </BarChart>
    </ChartContainer>
  )

  // Biểu đồ đặt tuyệt đối trong khung `flex-1` để kích thước của nó không quay lại làm thẻ cao thêm.
  return fill ? (
    <div className="relative flex-1" style={{ minHeight: height }}>
      {chart}
    </div>
  ) : (
    chart
  )
}
