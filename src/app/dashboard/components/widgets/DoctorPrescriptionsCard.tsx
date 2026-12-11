import { Pill } from "lucide-react"

import { DASHBOARD_WIDGETS } from "@/constants/dashboard-widgets"
import type { DoctorPrescriptionsData } from "../../types/dashboard"
import { StatCard } from "../StatCard"

export function DoctorPrescriptionsCard({
  data,
  periodLabel,
}: {
  data: DoctorPrescriptionsData
  periodLabel: string
}) {
  return (
    <StatCard
      icon={<Pill className="h-4 w-4" />}
      label={DASHBOARD_WIDGETS["doctor-prescriptions"].label}
      value={data.total.toLocaleString("vi-VN")}
      sub={periodLabel}
    />
  )
}
