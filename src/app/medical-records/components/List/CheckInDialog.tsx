import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { isAxiosError } from "axios"
import { CheckCircle2, Clock, UserRound } from "lucide-react"
import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"

import {
  APPOINTMENT_STATUS_LABELS,
  canCheckInAppointment,
} from "@/app/appointments/constants/calendar"
import {
  appointmentKeys,
  todayAppointmentsQueryOptions,
} from "@/app/appointments/queries/appointment-query"
import {
  checkInAppointment,
  type Appointment,
} from "@/app/appointments/services/appointmentService"
import { quickCheckIn } from "@/app/appointments/utils/quick-check-in"
import { medicalRecordKeys } from "@/app/medical-records/queries/patient-medical-record-query"
import { patientKeys } from "@/app/medical-records/queries/patient-query"
import { roomKeys } from "@/app/rooms/queries/room-query"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { urlPaths } from "@/constants/urlPaths"
import { useStaffPickerOptions } from "@/hooks/use-staff-picker-options"
import type { Patient } from "../../data/patientService"

interface CheckInDialogProps {
  patient: Patient | null
  clinicId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

const NO_ASSISTANT = "none"

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

function getErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message
    if (typeof message === "string") return message
    if (Array.isArray(message) && typeof message[0] === "string") {
      return message[0]
    }
  }
  return "Không thể check-in. Vui lòng thử lại."
}

/**
 * Check-in nhanh từ danh sách khách hàng:
 * - Khách có lịch hôm nay (Đã đặt/Xác nhận) → xác nhận check-in lịch đó.
 * - Khách đã check-in hôm nay → báo trạng thái và mở hồ sơ.
 * - Khách vãng lai → chọn bác sĩ rồi tạo lịch hôm nay và check-in ngay.
 */
export function CheckInDialog({
  patient,
  clinicId,
  open,
  onOpenChange,
}: CheckInDialogProps) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { doctorOptions, assistantOptions, staffOptions } =
    useStaffPickerOptions(open, clinicId ?? undefined)

  const { data: todayAppointments = [], isLoading } = useQuery({
    ...todayAppointmentsQueryOptions(clinicId ?? undefined),
    enabled: open && Boolean(clinicId),
  })

  const [doctorId, setDoctorId] = useState<string>("")
  const [assistantId, setAssistantId] = useState<string>(NO_ASSISTANT)
  const [serviceName, setServiceName] = useState("")
  const [forceWalkIn, setForceWalkIn] = useState(false)

  const patientAppointments = useMemo(
    () =>
      todayAppointments.filter(
        (appointment) =>
          appointment.patientId === patient?.id &&
          appointment.status !== "CANCELLED" &&
          appointment.status !== "NO_SHOW"
      ),
    [todayAppointments, patient?.id]
  )

  const checkable: Appointment | undefined = patientAppointments.find(
    (appointment) =>
      canCheckInAppointment(appointment.status, appointment.visitId)
  )
  const alreadyIn: Appointment | undefined = patientAppointments.find(
    (appointment) =>
      !canCheckInAppointment(appointment.status, appointment.visitId)
  )

  // Gợi ý bác sĩ phụ trách của khách nếu còn nằm trong danh sách bác sĩ của cơ sở
  const defaultDoctorId = useMemo(() => {
    const assigned = patient?.assignedDoctors?.[0]?.id
    return assigned && doctorOptions.some((option) => option.value === assigned)
      ? assigned
      : ""
  }, [patient?.assignedDoctors, doctorOptions])
  const selectedDoctorId = doctorId || defaultDoctorId

  const openProfile = () => {
    if (!patient) return
    onOpenChange(false)
    navigate(urlPaths.medicalRecords(patient.id))
  }

  const handleSuccess = (message: string) => {
    queryClient.invalidateQueries({ queryKey: appointmentKeys.all })
    queryClient.invalidateQueries({ queryKey: roomKeys.all })
    queryClient.invalidateQueries({ queryKey: patientKeys.all })
    if (patient) {
      queryClient.invalidateQueries({
        queryKey: medicalRecordKeys.detail(patient.id),
      })
    }
    toast.success(message, {
      action: { label: "Mở hồ sơ", onClick: openProfile },
    })
    onOpenChange(false)
  }

  const confirmMutation = useMutation({
    mutationFn: (appointmentId: string) =>
      checkInAppointment(appointmentId, {}),
    onSuccess: () =>
      handleSuccess(`Đã check-in ${patient?.fullName ?? "khách hàng"}`),
    onError: (error) => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all })
      toast.error(getErrorMessage(error))
    },
  })

  const walkInMutation = useMutation({
    mutationFn: () => {
      if (!patient || !clinicId) throw new Error("Thiếu thông tin check-in")
      const doctor = staffOptions.find((staff) => staff.id === selectedDoctorId)
      const assistant = staffOptions.find((staff) => staff.id === assistantId)
      return quickCheckIn({
        patientId: patient.id,
        clinicId,
        doctorId: selectedDoctorId,
        doctorName: doctor?.fullName,
        assistantId: assistant?.id,
        assistantName: assistant?.fullName,
        serviceName: serviceName.trim() || undefined,
      })
    },
    onSuccess: () =>
      handleSuccess(`Đã check-in ${patient?.fullName ?? "khách hàng"}`),
    onError: (error) => {
      // Lịch có thể đã được tạo trước khi check-in lỗi: làm mới để dialog nhận ra lịch đó
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all })
      toast.error(getErrorMessage(error))
    },
  })

  const busy = confirmMutation.isPending || walkInMutation.isPending
  const showWalkIn = !isLoading && !checkable && (!alreadyIn || forceWalkIn)

  const handleOpenChange = (next: boolean) => {
    if (busy) return
    if (!next) setForceWalkIn(false)
    onOpenChange(next)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Check-in khách hàng</DialogTitle>
          <DialogDescription>
            {patient ? (
              <span className="inline-flex items-center gap-1.5">
                <UserRound className="h-3.5 w-3.5" />
                <span className="font-medium text-slate-700">
                  {patient.fullName}
                </span>
                · {patient.patientCode} · {patient.phone}
              </span>
            ) : null}
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Đang kiểm tra lịch hẹn hôm nay...
          </p>
        ) : checkable ? (
          <div className="space-y-3 rounded-lg border border-emerald-100 bg-emerald-50/60 p-3 text-sm">
            <p className="flex items-center gap-1.5 font-medium text-emerald-800">
              <Clock className="h-4 w-4" />
              Có lịch hẹn hôm nay lúc {formatTime(checkable.scheduledAt)}
            </p>
            <p className="text-slate-600">
              Bác sĩ: {checkable.doctorName ?? "Chưa phân công"}
              {checkable.serviceName ? ` · ${checkable.serviceName}` : ""}
            </p>
            <p className="text-xs text-slate-500">
              Trạng thái: {APPOINTMENT_STATUS_LABELS[checkable.status]}
            </p>
          </div>
        ) : alreadyIn && !forceWalkIn ? (
          <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
            <p className="flex items-center gap-1.5 font-medium text-slate-700">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Hôm nay đã{" "}
              {alreadyIn.status === "DONE" ? "khám xong" : "check-in"} lúc{" "}
              {formatTime(alreadyIn.scheduledAt)}
            </p>
            <button
              type="button"
              onClick={() => setForceWalkIn(true)}
              className="text-xs text-emerald-700 underline underline-offset-2"
            >
              Check-in thêm một lượt khám mới
            </button>
          </div>
        ) : showWalkIn ? (
          <div className="space-y-3">
            <p className="text-xs text-slate-500">
              Khách chưa có lịch hôm nay. Chọn bác sĩ để tạo lịch và check-in
              ngay.
            </p>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Bác sĩ khám *
              </label>
              <Select value={selectedDoctorId} onValueChange={setDoctorId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Chọn bác sĩ" />
                </SelectTrigger>
                <SelectContent>
                  {doctorOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Trợ lý (không bắt buộc)
              </label>
              <Select value={assistantId} onValueChange={setAssistantId}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_ASSISTANT}>Không chọn</SelectItem>
                  {assistantOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Dịch vụ (không bắt buộc)
              </label>
              <Input
                value={serviceName}
                onChange={(event) => setServiceName(event.target.value)}
                placeholder="VD: Khám tổng quát"
                maxLength={255}
              />
            </div>
          </div>
        ) : null}

        <DialogFooter>
          {alreadyIn && !checkable && !forceWalkIn ? (
            <Button onClick={openProfile}>Mở hồ sơ</Button>
          ) : (
            <>
              <Button
                variant="outline"
                onClick={() => handleOpenChange(false)}
                disabled={busy}
              >
                Đóng
              </Button>
              {checkable ? (
                <Button
                  onClick={() => confirmMutation.mutate(checkable.id)}
                  disabled={busy}
                >
                  {busy ? "Đang check-in..." : "Xác nhận check-in"}
                </Button>
              ) : showWalkIn ? (
                <Button
                  onClick={() => walkInMutation.mutate()}
                  disabled={busy || !selectedDoctorId}
                >
                  {busy ? "Đang check-in..." : "Check-in"}
                </Button>
              ) : null}
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
