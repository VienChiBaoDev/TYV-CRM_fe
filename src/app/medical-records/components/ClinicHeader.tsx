import { ArrowLeft, FileText, Plus } from "lucide-react"
import { useState } from "react"
import { Link } from "react-router-dom"

import {
  AppointmentDialog,
  type AppointmentDialogContext,
} from "@/app/appointments/components/AppointmentDialog"
import { useMedicalRecordContext } from "@/app/medical-records/hooks/use-medical-record-context"
import { Button } from "@/components/ui/button"
import { urlPaths } from "@/constants/urlPaths"

export default function ClinicHeader() {
  const { activePatient, activeClinicId, patientId } = useMedicalRecordContext()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogContext, setDialogContext] =
    useState<AppointmentDialogContext | null>(null)

  const openAppointmentDialog = () => {
    if (!patientId) return

    const now = new Date()
    setDialogContext({
      mode: "create",
      day: now,
      hour: now.getHours(),
      minute: now.getMinutes(),
      fixedPatient: {
        id: patientId,
        fullName: activePatient.name,
        patientCode: activePatient.patientCode,
        phone: activePatient.phone,
      },
    })
    setDialogOpen(true)
  }

  return (
    <>
      <header
        className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2.5 sm:px-6 sm:py-3"
        id="top-bar"
      >
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to={urlPaths.medicalRecordList}
            className="inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Danh sách khách hàng
          </Link>
          <span className="font-display flex min-w-0 items-center gap-1.5 text-sm font-bold text-slate-800 sm:text-base">
            <FileText className="h-4 w-4 shrink-0 text-emerald-700 sm:h-5 sm:w-5" />
            <span className="truncate">Hồ sơ bệnh án</span>
          </span>
        </div>

        <Button
          id="top-book-btn"
          type="button"
          disabled={!patientId}
          onClick={openAppointmentDialog}
          className="h-9 shrink-0 gap-1.5 text-xs font-bold"
        >
          <Plus className="h-4 w-4" />
          Đặt lịch
        </Button>
      </header>

      <AppointmentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        clinicId={activeClinicId}
        context={dialogContext}
        fixedPatientId={patientId}
      />
    </>
  )
}
