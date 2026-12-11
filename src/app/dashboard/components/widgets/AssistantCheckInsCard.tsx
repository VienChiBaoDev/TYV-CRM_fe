import { HeartHandshake } from "lucide-react"
import { Link } from "react-router-dom"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DASHBOARD_WIDGETS } from "@/constants/dashboard-widgets"
import { urlPaths } from "@/constants/urlPaths"
import { cn } from "@/lib/utils"
import type {
  AssistantCheckInsData,
  CheckInReason,
} from "../../types/dashboard"
import { StatCard } from "../StatCard"

const CHECK_IN_REASON_LABEL: Record<CheckInReason, string> = {
  FOLLOW_UP_DUE: "Tới hạn tái khám",
  RECENTLY_SHIPPED: "Vừa nhận thuốc",
}

export function AssistantCheckInsCard({
  data,
  className,
}: {
  data: AssistantCheckInsData
  className?: string
}) {
  const { label } = DASHBOARD_WIDGETS["assistant-check-ins"]
  return (
    <Card className={cn(className)}>
      <CardHeader>
        <CardTitle>{label}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <StatCard
          icon={<HeartHandshake className="h-4 w-4" />}
          label="Cần hỏi thăm"
          value={data.total.toLocaleString("vi-VN")}
          sub="Hôm nay"
        />
        {data.items.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Hôm nay chưa có khách cần hỏi thăm.
          </p>
        ) : (
          <ul className="divide-y">
            {data.items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 py-2"
              >
                <div className="min-w-0">
                  <Link
                    to={urlPaths.medicalRecords(item.id)}
                    className="block truncate font-medium hover:underline"
                  >
                    {item.fullName}
                  </Link>
                  <p className="truncate text-xs text-muted-foreground">
                    {item.patientCode} · {item.phone}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap justify-end gap-1">
                  {item.reasons.map((reason) => (
                    <Badge key={reason} variant="outline">
                      {CHECK_IN_REASON_LABEL[reason]}
                    </Badge>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
        <Link
          to={urlPaths.medicalRecordList}
          className="inline-block text-xs text-primary hover:underline"
        >
          Xem tất cả →
        </Link>
      </CardContent>
    </Card>
  )
}
