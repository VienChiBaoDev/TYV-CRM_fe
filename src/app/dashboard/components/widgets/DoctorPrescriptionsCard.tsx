import { Pill } from "lucide-react"

import { DASHBOARD_WIDGETS } from "@/constants/dashboard-widgets"
import type { DoctorPrescriptionsData } from "../../types/dashboard"
import { KpiTile } from "../ui/KpiTile"

export function DoctorPrescriptionsCard({
  data,
  periodLabel,
}: {
  data: DoctorPrescriptionsData
  periodLabel: string
}) {
  return (
    <KpiTile
      icon={Pill}
      label={DASHBOARD_WIDGETS["doctor-prescriptions"].label}
      value={data.total.toLocaleString("vi-VN")}
      sub={periodLabel}
    />
  )
}
