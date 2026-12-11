import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import {
  cancelAppointment,
  createAppointment,
  updateAppointment,
  advanceAppointmentStage,
  completeAppointment,
  type AdvanceStagePayload,
  type CheckInAppointmentPayload,
  type CreateAppointmentPayload,
  type UpdateAppointmentPayload,
  checkInAppointment,
} from "@/app/appointments/services/appointmentService"
import { roomKeys } from "@/app/rooms/queries/room-query"
import { appointmentKeys } from "../queries/appointment-query"
import { isAxiosError } from "axios"
import { medicalRecordKeys } from "@/app/medical-records/queries/patient-medical-record-query"
import { followUpKeys } from "@/app/standard-medical-record/queries/follow-up-query"

export function useCreateAppointmentMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateAppointmentPayload) =>
      createAppointment(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all })
      toast.success("Đã tạo lịch hẹn")
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Không thể tạo lịch hẹn"))
    },
  })
}

export function useUpdateAppointmentMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: UpdateAppointmentPayload
    }) => updateAppointment(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all })
      // Đổi phòng/giường hoặc xong lịch (DONE) làm đổi sơ đồ phòng.
      queryClient.invalidateQueries({ queryKey: roomKeys.all })
      toast.success("Đã cập nhật lịch hẹn")
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Không thể cập nhật lịch hẹn"))
    },
  })
}

export function useCancelAppointmentMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => cancelAppointment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all })
      queryClient.invalidateQueries({ queryKey: roomKeys.all })
      toast.success("Đã hủy lịch hẹn")
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Không thể hủy lịch hẹn"))
    },
  })
}

function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!isAxiosError(error)) return fallback
  const message = error.response?.data?.message
  if (typeof message === "string") return message
  if (Array.isArray(message)) return message[0] ?? fallback
  return fallback
}

export function useCheckInAppointmentMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: CheckInAppointmentPayload
    }) => checkInAppointment(id, payload),
    onSuccess: (appointment) => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all })
      queryClient.invalidateQueries({ queryKey: roomKeys.all })
      queryClient.invalidateQueries({
        queryKey: medicalRecordKeys.detail(appointment.patientId),
      })
      // Tiếp nhận lịch đặt từ tái khám thì BE đánh dấu tái khám đó đã thực hiện
      queryClient.invalidateQueries({ queryKey: followUpKeys.all })
      toast.success("Đã tiếp nhận bệnh nhân")
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Không thể tiếp nhận lịch hẹn"))
    },
  })
}

const STAGE_TOASTS = {
  EXAM: "Đã chuyển sang khám",
  TREATMENT: "Đã chuyển sang điều trị",
} as const

export function useAdvanceStageMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: AdvanceStagePayload
    }) => advanceAppointmentStage(id, payload),
    onSuccess: (_appointment, { payload }) => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all })
      queryClient.invalidateQueries({ queryKey: roomKeys.all })
      toast.success(STAGE_TOASTS[payload.stage])
    },
    onError: (error) => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all })
      toast.error(getApiErrorMessage(error, "Không thể chuyển bước"))
    },
  })
}

export function useCompleteAppointmentMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => completeAppointment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all })
      queryClient.invalidateQueries({ queryKey: roomKeys.all })
      toast.success("Đã hoàn tất lượt khám, phòng được trả trống")
    },
    onError: (error) => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all })
      toast.error(getApiErrorMessage(error, "Không thể hoàn tất"))
    },
  })
}
