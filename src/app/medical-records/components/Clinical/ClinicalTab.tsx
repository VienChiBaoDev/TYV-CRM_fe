import { useQuery } from "@tanstack/react-query"

import { canCheckInAppointment } from "@/app/appointments/constants/calendar"
import { useCheckInAppointmentMutation } from "@/app/appointments/hooks/use-appointment-mutations"
import { todayAppointmentsQueryOptions } from "@/app/appointments/queries/appointment-query"
import { useMedicalRecordContext } from "@/app/medical-records/hooks/use-medical-record-context"
import { visitIntakeQueryOptions } from "@/app/medical-records/queries/visit-intake-query"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { PERMISSIONS } from "@/constants/permissions"
import { useCan } from "@/lib/permissions"
import { useClinicStore } from "@/stores/clinic-store"
import { ClinicalIntakeForm } from "./ClinicalIntakeForm"

/** Tab "Lâm sàng": phiếu sàng lọc trước khám của từng lần khám. */
export function ClinicalTab() {
  const {
    patientId,
    activePatient,
    activeVisit,
    selectedVisitIndex,
    setSelectedVisitIndex,
  } = useMedicalRecordContext()
  // Chỉ người có quyền visits:write mới sửa; BE cũng chặn ghi nếu thiếu quyền
  const canEdit = useCan(PERMISSIONS.VISITS_WRITE)

  const {
    data: intake,
    isLoading,
    isError,
  } = useQuery(visitIntakeQueryOptions(patientId ?? "", activeVisit?.id ?? ""))

  // Khách chưa có lần khám: tìm lịch hẹn hôm nay chưa tiếp nhận để lễ tân tiếp nhận ngay tại đây
  const clinicId = useClinicStore((state) => state.activeClinicId)
  const { data: todayAppointments = [] } = useQuery({
    ...todayAppointmentsQueryOptions(clinicId ?? undefined),
    enabled: !activeVisit && Boolean(clinicId),
  })
  const pendingAppointment = todayAppointments.find(
    (item) =>
      item.patientId === patientId &&
      canCheckInAppointment(item.status, item.visitId)
  )
  const checkInMutation = useCheckInAppointmentMutation()

  const visits = activePatient.visits

  if (!activeVisit) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <p className="text-sm font-medium text-slate-700">
          Khách chưa được tiếp nhận
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {pendingAppointment
            ? "Tiếp nhận lịch hẹn hôm nay để bắt đầu khám sàng lọc."
            : "Khách chưa có lịch hẹn hôm nay. Đặt lịch rồi tiếp nhận để bắt đầu khám sàng lọc."}
        </p>
        {pendingAppointment ? (
          <Button
            className="mt-3"
            disabled={checkInMutation.isPending}
            onClick={() =>
              // Không gửi phòng/giường: BE giữ chỗ đã gán khi đặt lịch
              checkInMutation.mutate({ id: pendingAppointment.id, payload: {} })
            }
          >
            Tiếp nhận &amp; bắt đầu sàng lọc
          </Button>
        ) : null}
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <Label
          htmlFor="clinical-visit"
          className="text-xs font-normal text-muted-foreground"
        >
          Lần khám
        </Label>
        <Select
          value={String(selectedVisitIndex)}
          onValueChange={(value) => setSelectedVisitIndex(Number(value))}
        >
          <SelectTrigger id="clinical-visit" className="w-auto">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {visits.map((visit, index) => (
              <SelectItem key={visit.id} value={String(index)}>
                {`Lần ${visit.visitNumber} · ${visit.date} · ${visit.title}`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading || !patientId ? (
        <div className="space-y-2">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : isError || intake === undefined ? (
        <Alert variant="destructive">
          <AlertDescription>
            Không tải được phiếu lâm sàng. Vui lòng thử lại.
          </AlertDescription>
        </Alert>
      ) : (
        <ClinicalIntakeForm
          key={activeVisit.id}
          patientId={patientId}
          visitId={activeVisit.id}
          intake={intake}
          patient={{
            age: activePatient.age,
            isFemale: activePatient.gender === "Nữ",
          }}
          canEdit={canEdit}
        />
      )}
    </div>
  )
}
