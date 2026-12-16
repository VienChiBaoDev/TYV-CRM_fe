import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { RevenueSummary } from "../types/revenue"
import { formatMoneyVnd } from "../utils/format-money"

interface RevenueSummaryCardsProps {
  summary?: RevenueSummary
  loading: boolean
}

export function RevenueSummaryCards({ summary, loading }: RevenueSummaryCardsProps) {
  const items = [
    {
      label: "Thực thu",
      value: summary ? formatMoneyVnd(summary.netRevenue) : "",
      className: cn(
        "text-2xl text-primary",
        summary && summary.netRevenue < 0 && "text-destructive"
      ),
    },
    {
      label: "Tổng thu",
      value: summary ? formatMoneyVnd(summary.totalCollected) : "",
      className: "text-xl",
    },
    {
      label: "Hoàn tiền",
      value: summary ? formatMoneyVnd(summary.totalRefunded) : "",
      className: "text-xl text-destructive",
    },
    {
      label: "Số phiếu",
      value: summary ? `${summary.paymentCount} thu · ${summary.refundCount} hoàn` : "",
      className: "text-xl",
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label} size="sm">
          <CardHeader>
            <CardDescription>{item.label}</CardDescription>
          </CardHeader>
          <CardContent>
            {loading || !summary ? (
              <Skeleton className="h-7 w-32" />
            ) : (
              <p className={cn("font-semibold tabular-nums", item.className)}>
                {item.value}
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
