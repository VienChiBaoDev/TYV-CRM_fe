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
import { parseIsoDate } from "@/lib/date-vi"
import { formatDayMonthVi } from "@/app/dashboard/widgets/format"

const HIGHLIGHT_FILL = "var(--chart-1)"
const MUTED_FILL = "color-mix(in oklch, var(--chart-1) 40%, var(--background))"

/** `date` dạng `yyyy-MM-dd`; ngày sai định dạng thì giữ nguyên chuỗi gốc. */
function formatDay(date: string, withWeekday: boolean): string {
  const dayMonth = formatDayMonthVi(date)
  const parsed = parseIsoDate(date)
  if (!withWeekday || !parsed) return dayMonth
  // `getDay()`: 0 là Chủ nhật; `WEEKDAY_LABELS` bắt đầu từ thứ Hai.
  return `${WEEKDAY_LABELS[(parsed.getDay() + 6) % 7]} ${dayMonth}`
}

/**
 * Nhãn trục hai dòng cho `labelFormat="weekday"`: thứ ở trên, ngày/tháng ở dưới. Chỉ rộng bằng "dd/MM" nên cả 7 nhãn vẫn vừa
 * trong thẻ hẹp (1/3 hàng ở 1280px) mà không bị Recharts bỏ bớt nhãn.
 */
function WeekdayTick({
  x = 0,
  y = 0,
  payload,
}: {
  x?: number
  y?: number
  payload?: { value?: string }
}) {
  const [weekday = "", dayMonth = ""] = String(payload?.value ?? "").split(" ")
  return (
    <text x={x} y={y} textAnchor="middle" fill="var(--muted-foreground)">
      <tspan x={x} dy="0.71em">
        {weekday}
      </tspan>
      <tspan x={x} dy="1.25em">
        {dayMonth}
      </tspan>
    </text>
  )
}

/**
 * Biểu đồ cột theo ngày, một chuỗi. `data[].date` là `yyyy-MM-dd`.
 * Cột cuối (hôm nay) đậm hơn khi `highlightLast` (mặc định bật); tắt thì mọi cột cùng màu đậm.
 * `labelFormat`: `dd/MM` (mặc định) hoặc `weekday` (nhãn hai dòng "T2" / "14/12", luôn đủ nhãn). Tooltip: "dd/MM: n {unit}".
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
          {...(labelFormat === "weekday"
            ? { interval: 0, height: 46, tick: <WeekdayTick /> }
            : {})}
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
