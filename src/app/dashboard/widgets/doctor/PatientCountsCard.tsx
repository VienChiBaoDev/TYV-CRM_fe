import { cn } from "@/lib/utils"
import { FixedList } from "../../components/ui/FixedList"
import { ListFooter } from "../../components/ui/ListFooter"
import {
  LIST_ITEM_CLASS,
  LIST_ITEM_HEIGHT,
} from "../../components/ui/list-layout"
import { SectionCard } from "../../components/ui/SectionCard"
import { usePagedRows } from "../../components/ui/use-paged-rows"
import { PERIOD_LABEL } from "../../constants/period"
import type {
  DashboardPeriod,
  DoctorAppointmentsData,
} from "../../types/dashboard"
import { PatientCell } from "../shared/PatientCell"
import { initialsOf, PATIENT_COUNTS_PAGE_SIZE } from "./doctor-stats"
import { PERIOD_WORD } from "./period-copy"

/** "Mỗi bệnh nhân hẹn bao nhiêu lịch": `topPatients` của kỳ, không tính lịch hủy; 7 dòng mỗi trang, nút chuyển trang ở đáy. */
export function PatientCountsCard({
  patients,
  period,
  className,
}: {
  patients: DoctorAppointmentsData["topPatients"]
  period: DashboardPeriod
  className?: string
}) {
  // Đổi kỳ thì danh sách đổi hẳn nên về trang 1.
  const paged = usePagedRows(patients, PATIENT_COUNTS_PAGE_SIZE, [period])

  return (
    <SectionCard
      title="Mỗi bệnh nhân hẹn bao nhiêu lịch"
      description={`${PERIOD_LABEL[period]} · không tính lịch đã hủy`}
      className={className}
    >
      <FixedList
        rows={PATIENT_COUNTS_PAGE_SIZE}
        rowHeight={LIST_ITEM_HEIGHT}
        empty={
          patients.length === 0
            ? `Chưa có bệnh nhân nào hẹn ${PERIOD_WORD[period]}.`
            : undefined
        }
        footer={
          <ListFooter paged={paged} label="số lịch hẹn của từng bệnh nhân" />
        }
      >
        <ul>
          {paged.rows.map((patient) => (
            <li
              key={patient.id}
              className={cn(
                "flex items-center gap-3 text-[13px]",
                LIST_ITEM_CLASS
              )}
            >
              <span
                aria-hidden="true"
                className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold text-primary"
              >
                {initialsOf(patient.fullName)}
              </span>
              <div className="min-w-0 flex-1">
                <PatientCell
                  patientId={patient.id}
                  fullName={patient.fullName}
                  patientCode={patient.patientCode}
                />
              </div>
              <span className="shrink-0 font-bold text-primary tabular-nums">
                {patient.count} lịch
              </span>
            </li>
          ))}
        </ul>
      </FixedList>
    </SectionCard>
  )
}
