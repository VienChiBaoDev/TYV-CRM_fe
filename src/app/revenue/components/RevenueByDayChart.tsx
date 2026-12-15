import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import { formatDayMonthVi } from "@/app/dashboard/widgets/format"
import { formatPrice } from "@/app/treatment-services/utils/format-price"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import type { RevenueSummary } from "../types/revenue"
import { formatMoneyVnd } from "../utils/format-money"

const config = {
  collected: { label: "Thu", color: "var(--chart-1)" },
  refunded: { label: "Hoàn", color: "var(--chart-4)" },
} satisfies ChartConfig

interface RevenueByDayChartProps {
  data?: RevenueSummary["byDay"]
  loading: boolean
}

export function RevenueByDayChart({ data, loading }: RevenueByDayChartProps) {
  const rows = (data ?? []).map((day) => ({
    ...day,
    tick: formatDayMonthVi(day.date),
    net: day.collected - day.refunded,
  }))
  const isEmpty = rows.every((row) => row.collected === 0 && row.refunded === 0)

  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>Thu và hoàn theo ngày</CardTitle>
      </CardHeader>
      <CardContent>
        {loading || !data ? (
          <Skeleton className="h-[220px] w-full" />
        ) : isEmpty ? (
          <p className="py-16 text-center text-sm text-muted-foreground">
            Không có phiếu trong khoảng này
          </p>
        ) : (
          <ChartContainer
            config={config}
            role="figure"
            aria-label="Biểu đồ thu và hoàn theo ngày"
            className="aspect-auto h-[220px] w-full"
          >
            <BarChart accessibilityLayer data={rows} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="tick" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis hide />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    labelFormatter={(_label, payload) => {
                      const row = payload?.[0]?.payload as (typeof rows)[number] | undefined
                      return row ? `${row.tick} · Thực thu ${formatMoneyVnd(row.net)}` : ""
                    }}
                    formatter={(value, name) => (
                      <span className="text-foreground">
                        {config[name as keyof typeof config]?.label}: {formatPrice(Number(value))} ₫
                      </span>
                    )}
                  />
                }
              />
              <Bar dataKey="collected" fill="var(--color-collected)" radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false} />
              <Bar dataKey="refunded" fill="var(--color-refunded)" radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false} />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}
