import { SectionCard } from "../../components/ui/SectionCard"
import { PERIOD_LABEL } from "../../constants/period"
import type {
  DashboardPeriod,
  DoctorAppointmentsData,
} from "../../types/dashboard"
import { initialsOf } from "./doctor-stats"
import { PERIOD_WORD } from "./period-copy"

/** "Mỗi bệnh nhân hẹn bao nhiêu lịch": `topPatients` của kỳ, không tính lịch hủy. */
export function PatientCountsCard({
  patients,
  period,
}: {
  patients: DoctorAppointmentsData["topPatients"]
  period: DashboardPeriod
}) {
  return (
    <SectionCard
      title="Mỗi bệnh nhân hẹn bao nhiêu lịch"
      description={`${PERIOD_LABEL[period]} · không tính lịch đã hủy`}
    >
      {patients.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Chưa có bệnh nhân nào hẹn {PERIOD_WORD[period]}.
        </p>
      ) : (
        <ul className="space-y-3">
          {patients.map((patient) => (
            <li
              key={patient.id}
              className="flex items-center gap-3 text-[13px]"
            >
              <span
                aria-hidden="true"
                className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold text-primary"
              >
                {initialsOf(patient.fullName)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{patient.fullName}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {patient.patientCode}
                </p>
              </div>
              <span className="shrink-0 font-bold text-primary tabular-nums">
                {patient.count} lịch
              </span>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  )
}
