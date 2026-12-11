import { Users } from "lucide-react"
import { Link } from "react-router-dom"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DASHBOARD_WIDGETS } from "@/constants/dashboard-widgets"
import { urlPaths } from "@/constants/urlPaths"
import { cn } from "@/lib/utils"
import type {
  AdvisorMyPatientsData,
  AdvisorPatientItem,
} from "../../types/dashboard"
import { StatCard } from "../StatCard"

function describePackage(pkg: AdvisorPatientItem["packages"][number]) {
  const remaining = `còn ${Math.max(0, pkg.remainingSessions)} buổi`
  const expiry = pkg.expiryDate ? `, hết hạn ${pkg.expiryDate}` : ""
  return `${pkg.serviceName}: ${remaining}${expiry}`
}

/** Ngày BE đã format sẵn (`dd-MM-yyyy`, `HH:mm dd-MM-yyyy`): hiện nguyên chuỗi. */
function describeSchedule(item: AdvisorPatientItem) {
  return [
    item.nextFollowUpDate ? `Tái khám: ${item.nextFollowUpDate}` : null,
    item.nextAppointmentAt ? `Lịch hẹn: ${item.nextAppointmentAt}` : null,
  ]
    .filter(Boolean)
    .join(" · ")
}

export function AdvisorMyPatientsCard({
  data,
  className,
}: {
  data: AdvisorMyPatientsData
  className?: string
}) {
  const { label } = DASHBOARD_WIDGETS["advisor-my-patients"]
  return (
    <Card className={cn(className)}>
      <CardHeader>
        <CardTitle>{label}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <StatCard
          icon={<Users className="h-4 w-4" />}
          label="Tổng số khách"
          value={data.total.toLocaleString("vi-VN")}
          sub="Đang chăm sóc"
        />
        {data.items.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Chưa có khách được gán cho bạn.
          </p>
        ) : (
          <ul className="divide-y">
            {data.items.map((item) => {
              const schedule = describeSchedule(item)
              const packages = item.packages.map(describePackage).join(" · ")
              return (
                <li key={item.id} className="py-2">
                  <Link
                    to={urlPaths.medicalRecords(item.id)}
                    className="block truncate font-medium hover:underline"
                  >
                    {item.fullName}
                  </Link>
                  <p className="truncate text-xs text-muted-foreground">
                    {item.patientCode} · {item.phone}
                  </p>
                  {schedule ? (
                    <p className="truncate text-xs text-muted-foreground">
                      {schedule}
                    </p>
                  ) : null}
                  {packages ? (
                    <p className="truncate text-xs text-muted-foreground">
                      {packages}
                    </p>
                  ) : null}
                </li>
              )
            })}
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
