import { useMutation, useQueryClient } from "@tanstack/react-query"
import { isAxiosError } from "axios"
import { toast } from "sonner"

import { staffShiftKeys } from "../queries/staff-shift-query"
import {
  createStaffShift,
  createStaffShiftBulk,
  deleteStaffShift,
  updateStaffShift,
  type CreateStaffShiftBulkPayload,
  type CreateStaffShiftPayload,
  type UpdateStaffShiftPayload,
} from "../services/staffShiftService"

function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!isAxiosError(error)) return fallback
  const message = error.response?.data?.message
  if (typeof message === "string") return message
  if (Array.isArray(message)) return message[0] ?? fallback
  return fallback
}

export function useCreateStaffShiftMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateStaffShiftPayload) => createStaffShift(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: staffShiftKeys.all })
      toast.success("Đã tạo ca làm")
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Không thể tạo ca làm"))
    },
  })
}
/** Tạo nhiều ca làm cùng lúc. */
export function useCreateStaffShiftBulkMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateStaffShiftBulkPayload) =>
      createStaffShiftBulk(payload),
    onSuccess: ({ count }) => {
      queryClient.invalidateQueries({ queryKey: staffShiftKeys.all })
      toast.success(`Đã tạo ${count} ca`)
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Không thể áp dụng lịch"))
    },
  })
}

export function useUpdateStaffShiftMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: UpdateStaffShiftPayload
    }) => updateStaffShift(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: staffShiftKeys.all })
      toast.success("Đã cập nhật ca làm")
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Không thể cập nhật ca làm"))
    },
  })
}

export function useDeleteStaffShiftMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteStaffShift(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: staffShiftKeys.all })
      toast.success("Đã xóa ca làm")
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Không thể xóa ca làm"))
    },
  })
}
