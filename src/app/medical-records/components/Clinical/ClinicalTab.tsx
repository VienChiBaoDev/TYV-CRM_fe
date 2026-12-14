import { useQuery } from "@tanstack/react-query"
import { useState } from "react"

import { canCheckInAppointment } from "@/app/appointments/constants/calendar"
import { useCheckInAppointmentMutation } from "@/app/appointments/hooks/use-appointment-mutations"
import { todayAppointmentsQueryOptions } from "@/app/appointments/queries/appointment-query"
import { useMedicalRecordContext } from "@/app/medical-records/hooks/use-medical-record-context"
import { visitIntakesQueryOptions } from "@/app/medical-records/queries/visit-intake-query"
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

const NEW_INTAKE = "new"

const formatCreatedAt = (iso: string) =>
  new Date(iso).toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })

/** Tab "Lâm sàng": phiếu lâm sàng do bác sĩ chủ động thêm, không tự sinh theo lần khám. */
export function ClinicalTab() {
  const { patientId, activePatient, activeVisit } = useMedicalRecordContext()
  // Chỉ người có quyền visits:write mới sửa; BE cũng chặn ghi nếu thiếu quyền
  const canEdit = useCan(PERMISSIONS.VISITS_WRITE)

  const {
    data: intakes = [],
    isLoading,
    isError,
  } = useQuery(visitIntakesQueryOptions(patientId ?? ""))
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const isNew = selectedId === NEW_INTAKE
  const selected = isNew
    ? null
    : (intakes.find((item) => item.id === selectedId) ?? intakes[0] ?? null)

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
        {(intakes.length > 0 || isNew) && (
          <>
            <Label
              htmlFor="clinical-intake"
              className="text-xs font-normal text-muted-foreground"
            >
              Lần lâm sàng
            </Label>
            <Select
              value={isNew ? NEW_INTAKE : selected?.id}
              onValueChange={setSelectedId}
            >
              <SelectTrigger id="clinical-intake" className="w-auto">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {isNew && (
                  <SelectItem value={NEW_INTAKE}>
                    Phiếu mới (chưa lưu)
                  </SelectItem>
                )}
                {intakes.map((item, index) => (
                  <SelectItem key={item.id} value={item.id}>
                    {`Lần ${intakes.length - index} · ${formatCreatedAt(item.createdAt)}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        )}
        {canEdit && !isLoading && !isError && (
          <Button
            variant="outline"
            size="sm"
            disabled={isNew}
            onClick={() => setSelectedId(NEW_INTAKE)}
          >
            + Thêm lâm sàng
          </Button>
        )}
      </div>

      {isLoading || !patientId ? (
        <div className="space-y-2">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : isError ? (
        <Alert variant="destructive">
          <AlertDescription>
            Không tải được phiếu lâm sàng. Vui lòng thử lại.
          </AlertDescription>
        </Alert>
      ) : !selected && !isNew ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="text-sm font-medium text-slate-700">
            Chưa có phiếu lâm sàng
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {canEdit
              ? "Bấm “Thêm lâm sàng” khi cần khám lâm sàng cho khách."
              : "Bác sĩ chưa thêm phiếu lâm sàng cho khách."}
          </p>
        </div>
      ) : (
        <ClinicalIntakeForm
          key={selected?.id ?? `${patientId}-${NEW_INTAKE}`}
          patientId={patientId}
          intake={selected}
          patient={{
            age: activePatient.age,
            isFemale: activePatient.gender === "Nữ",
          }}
          canEdit={canEdit}
          onCreated={(saved) => setSelectedId(saved.id)}
        />
      )}
    </div>
  )
}
