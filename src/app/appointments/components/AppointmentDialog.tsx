import { useEffect, useMemo } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQuery } from "@tanstack/react-query"

import { toast } from "sonner"

import { FormDialog } from "@/components/UiCustom/FormDialog"
import { AppointmentStatusBadge } from "@/components/UiCustom/AppointmentStatusBadge"
import { FormAppointmentTimeRange } from "@/components/FieldCustom/FormAppointmentTimeRange"
import { FormPatientSearch } from "@/components/FieldCustom/FormPatientSearch"
import { FormSelect } from "@/components/FieldCustom/FormSelect"
import { FormTextarea } from "@/components/FieldCustom/FormTextarea"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { Separator } from "@/components/ui/separator"
import type {
  Appointment,
  AppointmentStatus,
} from "@/app/appointments/services/appointmentService"
import {
  DEFAULT_APPOINTMENT_DURATION_MINUTES,
  canCancelAppointment,
  canCheckInAppointment,
  getEditableStatusOptions,
} from "../constants/calendar"
import {
  useCancelAppointmentMutation,
  useCheckInAppointmentMutation,
  useCreateAppointmentMutation,
  useUpdateAppointmentMutation,
} from "../hooks/use-appointment-mutations"
import {
  appointmentFormSchema,
  type AppointmentFormValues,
} from "../schemas/appointment-form"
import { addMinutesToFormDatetime, parseFormDatetime } from "@/lib/date-vi"
import { slotToDatetimeLocal, toDatetimeLocalValue } from "../utils/time-slots"
import { urlPaths } from "@/constants/urlPaths"
import { Link } from "react-router-dom"
import { ArrowRightIcon } from "lucide-react"
import {
  findStaffIdByName,
  staffNameById,
  useStaffPickerOptions,
} from "@/hooks/use-staff-picker-options"
import { roomOptionsQueryOptions } from "@/app/rooms/queries/room-query"
import {
  NO_ROOM_VALUE,
  buildBedSelectOptions,
  buildRoomSelectOptions,
  type RoomOccupancyBasis,
} from "@/app/rooms/utils/room-options"
import type { RoomOptionsSlot } from "@/app/rooms/types/room"

/** Lịch đã kết thúc: không xếp phòng nữa. */
const ROOM_LOCKED_STATUSES: readonly AppointmentStatus[] = [
  "DONE",
  "CANCELLED",
  "NO_SHOW",
]

export interface AppointmentDialogContext {
  mode: "create" | "edit"
  day?: Date
  hour?: number
  minute?: number
  appointment?: Appointment
  defaultDoctorId?: string
  /** BN cố định khi đặt lịch từ hồ sơ */
  fixedPatient?: {
    id: string
    fullName: string
    patientCode: string
    phone: string
  }
}

interface AppointmentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  clinicId: string | null
  context: AppointmentDialogContext | null
  /** UUID bệnh nhân — ưu tiên hơn context.fixedPatient.id */
  fixedPatientId?: string
}

function buildDefaultValues(
  context: AppointmentDialogContext | null
): AppointmentFormValues {
  if (context?.mode === "edit" && context.appointment) {
    const scheduledAt = toDatetimeLocalValue(context.appointment.scheduledAt)
    return {
      patientId: context.appointment.patientId,
      scheduledAt,
      endedAt: toDatetimeLocalValue(context.appointment.endedAt),
      doctorId: context.appointment.doctorId ?? "",
      assistantId: context.appointment.assistantId ?? "",
      note: context.appointment.note ?? "",
      status: context.appointment.status,
      roomId: context.appointment.roomId ?? "",
      bedId: context.appointment.bedId ?? "",
    }
  }

  if (context?.mode === "create" && context.day != null) {
    const scheduledAt = slotToDatetimeLocal(
      context.day,
      context.hour ?? 9,
      context.minute ?? 0
    )
    return {
      patientId: context.fixedPatient?.id ?? "",
      scheduledAt,
      endedAt: addMinutesToFormDatetime(
        scheduledAt,
        DEFAULT_APPOINTMENT_DURATION_MINUTES
      ),
      doctorId: context.defaultDoctorId ?? "",
      assistantId: "",
      note: "",
      status: "BOOKED",
      roomId: "",
      bedId: "",
    }
  }

  return {
    patientId: "",
    scheduledAt: "",
    endedAt: "",
    doctorId: context?.defaultDoctorId ?? "",
    assistantId: "",
    note: "",
    status: "BOOKED",
    roomId: "",
    bedId: "",
  }
}

export function AppointmentDialog({
  open,
  onOpenChange,
  clinicId,
  context,
  fixedPatientId,
}: AppointmentDialogProps) {
  const createMutation = useCreateAppointmentMutation()
  const updateMutation = useUpdateAppointmentMutation()
  const cancelMutation = useCancelAppointmentMutation()
  const checkInMutation = useCheckInAppointmentMutation()
  const { staffOptions, doctorOptions, assistantOptions } =
    useStaffPickerOptions(open, clinicId ?? undefined)

  const isEdit = context?.mode === "edit"
  const appointment = context?.appointment
  const fixedPatient = context?.fixedPatient
  const lockedPatientId = fixedPatientId ?? fixedPatient?.id

  const form = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentFormSchema),
    defaultValues: buildDefaultValues(context),
  })

  const isCheckedIn = appointment?.status === "CHECKED_IN"
  // Đã tiếp nhận: chỗ tính theo người đang nằm. Chưa tiếp nhận: theo lịch đã đặt chồng khung giờ
  // đang chọn (không tính chính lịch đang sửa), BE cũng chặn khi lưu.
  const occupancyBasis: RoomOccupancyBasis = isCheckedIn ? "now" : "slot"
  const watchedStart = useWatch({ control: form.control, name: "scheduledAt" })
  const watchedEnd = useWatch({ control: form.control, name: "endedAt" })
  const appointmentId = appointment?.id
  const roomSlot = useMemo<RoomOptionsSlot | null>(() => {
    if (isCheckedIn) return null
    const start = parseFormDatetime(watchedStart)
    const end = parseFormDatetime(watchedEnd)
    if (!start || !end || start >= end) return null
    return {
      from: start.toISOString(),
      to: end.toISOString(),
      excludeAppointmentId: appointmentId,
    }
  }, [isCheckedIn, watchedStart, watchedEnd, appointmentId])
  const { data: roomOptions = [] } = useQuery(
    roomOptionsQueryOptions(
      clinicId,
      // Chưa có khung giờ hợp lệ thì chưa biết phòng nào trống: chờ chọn giờ.
      open && (isCheckedIn || roomSlot != null),
      roomSlot
    )
  )
  const selectedRoomId = useWatch({ control: form.control, name: "roomId" })
  const selectedRoom = roomOptions.find((room) => room.id === selectedRoomId)
  // Chưa tiếp nhận: chỉ phòng dùng cho lịch hẹn (BE cũng chặn). Đã tiếp nhận: chuyển phòng nào cũng
  // được. Giữ phòng lịch đang gán để ô chọn không trống với lịch cũ.
  const currentRoomId = appointment?.roomId ?? null
  const roomSelectOptions = useMemo(
    () =>
      buildRoomSelectOptions(
        isCheckedIn
          ? roomOptions
          : roomOptions.filter(
              (room) => room.forAppointments || room.id === currentRoomId
            ),
        occupancyBasis
      ),
    [roomOptions, isCheckedIn, currentRoomId, occupancyBasis]
  )
  // Lịch đang nằm ở giường đó thì giường không tính là "có người" với chính nó.
  const ownBedId = isCheckedIn ? (appointment?.bedId ?? null) : null
  const bedSelectOptions = useMemo(
    () => buildBedSelectOptions(selectedRoom, ownBedId, occupancyBasis),
    [selectedRoom, ownBedId, occupancyBasis]
  )
  const isRoomLocked =
    appointment != null && ROOM_LOCKED_STATUSES.includes(appointment.status)

  useEffect(() => {
    if (!open) return
    form.reset(buildDefaultValues(context))
  }, [open, context, form])

  useEffect(() => {
    if (!open || !isEdit || !appointment || staffOptions.length === 0) return

    const doctorId =
      appointment.doctorId ||
      findStaffIdByName(staffOptions, appointment.doctorName ?? "")

    const assistantId =
      appointment.assistantId ||
      findStaffIdByName(staffOptions, appointment.assistantName ?? "")

    form.setValue("doctorId", doctorId)
    form.setValue("assistantId", assistantId)
  }, [open, isEdit, appointment, staffOptions, form])

  const isPending =
    createMutation.isPending ||
    updateMutation.isPending ||
    cancelMutation.isPending ||
    checkInMutation.isPending
  const canCheckIn =
    isEdit &&
    appointment != null &&
    canCheckInAppointment(appointment.status, appointment.visitId)

  const canCancel =
    isEdit && appointment != null && canCancelAppointment(appointment.status)

  const statusOptions =
    appointment != null
      ? getEditableStatusOptions(appointment.status, appointment.visitId)
      : []

  const showStatusSelect =
    isEdit && appointment != null && statusOptions.length > 0

  /**
   * Phòng/giường từ form. Phòng tính theo giường mà chưa chọn giường thì báo lỗi ở ô
   * Giường và trả null (BE cũng chặn).
   */
  const resolvePlacement = (
    values: AppointmentFormValues
  ): { roomId: string | null; bedId: string | null } | null => {
    const roomId =
      values.roomId && values.roomId !== NO_ROOM_VALUE ? values.roomId : null
    const room = roomOptions.find((option) => option.id === roomId)
    // Phòng không có trong danh sách (đã ngừng, hoặc chưa tải xong): giữ nguyên giường,
    // để BE coi là không đổi chỗ thay vì báo lỗi khi chỉ sửa ghi chú.
    const keptBedId = values.bedId || null
    const bedId = !roomId
      ? null
      : room
        ? room.hasBeds
          ? keptBedId
          : null
        : keptBedId
    if (room?.hasBeds && !bedId) {
      form.setError("bedId", { message: "Vui lòng chọn giường" })
      return null
    }
    return { roomId, bedId }
  }

  const handleCheckIn = async () => {
    if (!appointment) return
    const placement = resolvePlacement(form.getValues())
    if (!placement) return
    await checkInMutation.mutateAsync({
      id: appointment.id,
      payload: placement,
    })
    onOpenChange(false)
  }

  const resolveStaffPayload = (values: AppointmentFormValues) => ({
    doctorName: staffNameById(staffOptions, values.doctorId),
    assistantName: staffNameById(staffOptions, values.assistantId),
  })

  const submitCreate = async (
    patientId: string,
    values: AppointmentFormValues
  ) => {
    if (!patientId) {
      toast.error("Thiếu mã bệnh nhân")
      return
    }

    const start = parseFormDatetime(values.scheduledAt)
    const end = parseFormDatetime(values.endedAt)
    if (!start || !end) {
      toast.error("Thời gian không hợp lệ")
      return
    }

    const staff = resolveStaffPayload(values)
    if (!staff.doctorName) {
      toast.error("Vui lòng chọn bác sĩ")
      return
    }

    const placement = resolvePlacement(values)
    if (!placement) return

    await createMutation.mutateAsync({
      patientId,
      scheduledAt: start.toISOString(),
      endedAt: end.toISOString(),
      doctorId: values.doctorId,
      assistantId: values.assistantId || undefined,
      doctorName: staff.doctorName,
      assistantName: staff.assistantName,
      note: values.note?.trim() || undefined,
      clinicId: clinicId ?? undefined,
      roomId: placement.roomId ?? undefined,
      bedId: placement.bedId ?? undefined,
    })
    onOpenChange(false)
  }

  const onSubmit = form.handleSubmit(async (values) => {
    const start = parseFormDatetime(values.scheduledAt)
    const end = parseFormDatetime(values.endedAt)
    if (!start || !end) {
      toast.error("Thời gian không hợp lệ")
      return
    }

    const scheduledAt = start.toISOString()
    const endedAt = end.toISOString()
    const staff = resolveStaffPayload(values)

    if (isEdit && appointment) {
      const placement = resolvePlacement(values)
      if (!placement) return
      await updateMutation.mutateAsync({
        id: appointment.id,
        payload: {
          scheduledAt,
          endedAt,
          doctorName: staff.doctorName,
          doctorId: values.doctorId,
          assistantId: values.assistantId || undefined,
          assistantName: staff.assistantName,
          note: values.note?.trim() || undefined,
          status: values.status,
          roomId: placement.roomId,
          bedId: placement.bedId,
        },
      })
      onOpenChange(false)
      return
    }

    await submitCreate(values.patientId, values)
  })

  const handleSubmitClick = async () => {
    if (lockedPatientId && !isEdit) {
      const isValid = await form.trigger(["scheduledAt", "endedAt", "doctorId"])
      if (!isValid) return
      await submitCreate(lockedPatientId, form.getValues())
      return
    }
    await onSubmit()
  }

  const handleCancelAppointment = async () => {
    if (!appointment) return
    await cancelMutation.mutateAsync(appointment.id)
    onOpenChange(false)
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEdit ? "Chi tiết lịch hẹn" : "Đặt lịch hẹn mới"}
      description={
        isEdit
          ? "Cập nhật thông tin hoặc hủy lịch hẹn"
          : lockedPatientId
            ? "Chọn thời gian khám"
            : "Chọn bệnh nhân và thời gian khám"
      }
      footerClassName="flex flex-1 sm:justify-between"
      footer={
        <>
          <div className="flex justify-end gap-2">
            {canCancel ? (
              <Button
                type="button"
                variant="destructive"
                disabled={isPending}
                onClick={handleCancelAppointment}
              >
                Hủy lịch
              </Button>
            ) : (
              <span />
            )}
            {canCheckIn ? (
              <Button
                type="button"
                disabled={isPending}
                onClick={() => void handleCheckIn()}
                className="bg-green-500 text-white hover:bg-green-600"
              >
                {checkInMutation.isPending ? "Đang tiếp nhận..." : "Tiếp nhận"}
              </Button>
            ) : null}
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Đóng
            </Button>
            <Button
              type="button"
              disabled={isPending}
              onClick={() => void handleSubmitClick()}
            >
              {isPending ? "Đang xử lý..." : isEdit ? "Cập nhật" : "Đặt lịch"}
            </Button>
          </div>
        </>
      }
    >
      <Form {...form}>
        <div className="flex flex-col gap-4">
          {isEdit && appointment ? (
            <Alert>
              <AlertTitle className="flex items-center gap-2">
                {appointment.patient?.fullName ?? "Bệnh nhân"}
                <AppointmentStatusBadge
                  status={appointment.status}
                  stage={appointment.stage}
                />
              </AlertTitle>
              <AlertDescription>
                Mã BN: {appointment.patient?.patientCode ?? "—"} ·{" "}
                {appointment.patient?.phone ?? "—"}
                {appointment.visitId && appointment.patient?.id ? (
                  <Link to={urlPaths.medicalRecords(appointment.patient.id)}>
                    <span className="mt-2 flex items-center gap-1 text-sm text-blue-500 underline-offset-2 hover:text-blue-600">
                      <ArrowRightIcon className="h-4 w-4" /> Mở hồ sơ khám
                    </span>
                  </Link>
                ) : null}
              </AlertDescription>
            </Alert>
          ) : fixedPatient || lockedPatientId ? (
            <Alert>
              <AlertTitle>{fixedPatient?.fullName ?? "Bệnh nhân"}</AlertTitle>
              <AlertDescription>
                Mã BN: {fixedPatient?.patientCode ?? "—"} ·{" "}
                {fixedPatient?.phone ?? "—"}
              </AlertDescription>
            </Alert>
          ) : (
            <FormPatientSearch
              control={form.control}
              name="patientId"
              clinicId={clinicId ?? undefined}
              required
            />
          )}

          <Separator />

          <FormAppointmentTimeRange
            control={form.control}
            startName="scheduledAt"
            endName="endedAt"
            label="Thời gian hẹn"
            required
            defaultDurationMinutes={DEFAULT_APPOINTMENT_DURATION_MINUTES}
          />
          <FormSelect
            control={form.control}
            name="doctorId"
            label="Bác sĩ"
            placeholder="Chọn bác sĩ"
            options={doctorOptions}
            required
          />
          <FormSelect
            control={form.control}
            name="assistantId"
            label="Trợ lý"
            placeholder="Chọn trợ lý (tuỳ chọn)"
            options={assistantOptions}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormSelect
              control={form.control}
              name="roomId"
              label="Phòng"
              placeholder="Chọn phòng (tuỳ chọn)"
              options={roomSelectOptions}
              disabled={isRoomLocked}
              onValueChange={() => {
                // Giường thuộc phòng cũ: chọn phòng khác thì chọn lại giường.
                form.setValue("bedId", "")
                form.clearErrors("bedId")
              }}
            />
            {selectedRoom?.hasBeds ? (
              <FormSelect
                control={form.control}
                name="bedId"
                label="Giường"
                placeholder="Chọn giường"
                options={bedSelectOptions}
                disabled={isRoomLocked}
                required
              />
            ) : null}
          </div>
          <FormTextarea control={form.control} name="note" label="Ghi chú" />

          {showStatusSelect ? (
            <FormSelect
              control={form.control}
              name="status"
              label="Trạng thái"
              options={statusOptions}
            />
          ) : isEdit && appointment ? (
            <div className="space-y-1.5">
              <p className="text-sm font-medium">Trạng thái</p>
              <AppointmentStatusBadge
                status={appointment.status}
                stage={appointment.stage}
              />
            </div>
          ) : null}
        </div>
      </Form>
    </FormDialog>
  )
}
