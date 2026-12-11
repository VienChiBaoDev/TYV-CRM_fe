import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DASHBOARD_WIDGETS } from "@/constants/dashboard-widgets"
import { cn } from "@/lib/utils"
import type { DashboardMeResponse, DashboardPeriod } from "../types/dashboard"
import { AdvisorMyPatientsCard } from "./widgets/AdvisorMyPatientsCard"
import { AssistantCheckInsCard } from "./widgets/AssistantCheckInsCard"
import { DoctorAppointmentsCard } from "./widgets/DoctorAppointmentsCard"
import { DoctorPrescriptionsCard } from "./widgets/DoctorPrescriptionsCard"

const PERIOD_LABEL: Record<DashboardPeriod, string> = {
  today: "Hôm nay",
  week: "Tuần này",
  month: "Tháng này",
}

const PERIODS = Object.keys(PERIOD_LABEL) as DashboardPeriod[]

/** Khu "Của tôi": các ô `server` của role, dữ liệu riêng của người đăng nhập. */
export function MyDashboardSection({
  me,
  period,
  onPeriodChange,
  refreshing,
}: {
  me: DashboardMeResponse
  period: DashboardPeriod
  onPeriodChange: (period: DashboardPeriod) => void
  /** Đang tải dữ liệu của kỳ hoặc cơ sở mới, số đang hiện là của lần trước. */
  refreshing: boolean
}) {
  const serverWidgets = me.widgets.filter(
    (key) => DASHBOARD_WIDGETS[key]?.source === "server"
  )
  if (serverWidgets.length === 0) return null

  // Chỉ các ô `doctor-*` tính theo kỳ; ô của cố vấn và trợ lý luôn là hiện tại.
  const hasPeriodWidget = serverWidgets.some((key) => key.startsWith("doctor-"))
  const periodLabel = PERIOD_LABEL[period]
  const advisorMyPatients = me.data["advisor-my-patients"]
  const doctorAppointments = me.data["doctor-appointments"]
  const doctorPrescriptions = me.data["doctor-prescriptions"]
  const assistantCheckIns = me.data["assistant-check-ins"]

  return (
    <section className="mt-4 space-y-3" aria-busy={refreshing}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-base font-semibold tracking-tight">
          Của tôi
        </h2>
        {hasPeriodWidget ? (
          <Tabs
            value={period}
            onValueChange={(value) => {
              const next = PERIODS.find((p) => p === value)
              if (next) onPeriodChange(next)
            }}
          >
            <TabsList>
              {PERIODS.map((value) => (
                <TabsTrigger key={value} value={value} className="px-3">
                  {PERIOD_LABEL[value]}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        ) : null}
      </div>

      <div
        className={cn(
          "grid items-start gap-3 transition-opacity lg:grid-cols-3",
          refreshing && "opacity-60"
        )}
      >
        {advisorMyPatients ? (
          <AdvisorMyPatientsCard
            data={advisorMyPatients}
            className="lg:col-span-2"
          />
        ) : null}
        {doctorAppointments ? (
          <DoctorAppointmentsCard
            data={doctorAppointments}
            periodLabel={periodLabel}
            className="lg:col-span-2"
          />
        ) : null}
        {doctorPrescriptions ? (
          <DoctorPrescriptionsCard
            data={doctorPrescriptions}
            periodLabel={periodLabel}
          />
        ) : null}
        {assistantCheckIns ? (
          <AssistantCheckInsCard
            data={assistantCheckIns}
            className="lg:col-span-2"
          />
        ) : null}
      </div>
    </section>
  )
}
