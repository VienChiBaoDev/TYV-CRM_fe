import {
  useMutation,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query"
import { toast } from "sonner"

import { appointmentKeys } from "@/app/appointments/queries/appointment-query"
import { getApiErrorMessage } from "@/app/medical-records/mappers/map-visit-request"

import { floorKeys, roomKeys, roomTypeKeys } from "../queries/room-query"
import {
  createFloor,
  createRoom,
  createRoomType,
  deleteFloor,
  deleteRoom,
  deleteRoomType,
  moveBed,
  updateFloor,
  updateRoom,
  updateRoomType,
} from "../services/room-api"
import type {
  FloorPayload,
  MoveBedPayload,
  RoomPayload,
  RoomTypePayload,
} from "../types/room"

// Số phòng của từng loại/tầng hiện ở bảng Cài đặt; tên phòng/giường hiện trong lịch hẹn.
function invalidateRoomQueries(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: roomKeys.all })
  queryClient.invalidateQueries({ queryKey: roomTypeKeys.all })
  queryClient.invalidateQueries({ queryKey: floorKeys.all })
  queryClient.invalidateQueries({ queryKey: appointmentKeys.all })
}

export function useCreateRoomMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createRoom,
    onSuccess: () => {
      invalidateRoomQueries(queryClient)
      toast.success("Đã thêm phòng")
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}

export function useUpdateRoomMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: RoomPayload }) =>
      updateRoom(id, payload),
    onSuccess: () => {
      invalidateRoomQueries(queryClient)
      toast.success("Đã cập nhật phòng")
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}

export function useDeleteRoomMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteRoom,
    onSuccess: () => {
      invalidateRoomQueries(queryClient)
      toast.success("Đã xoá phòng")
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}

export function useCreateRoomTypeMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createRoomType,
    onSuccess: () => {
      invalidateRoomQueries(queryClient)
      toast.success("Đã thêm loại phòng")
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}

export function useUpdateRoomTypeMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: RoomTypePayload }) =>
      updateRoomType(id, payload),
    onSuccess: () => {
      invalidateRoomQueries(queryClient)
      toast.success("Đã cập nhật loại phòng")
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}

export function useDeleteRoomTypeMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteRoomType,
    onSuccess: () => {
      invalidateRoomQueries(queryClient)
      toast.success("Đã xoá loại phòng")
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}

export function useCreateFloorMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createFloor,
    onSuccess: () => {
      invalidateRoomQueries(queryClient)
      toast.success("Đã thêm tầng")
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}

export function useUpdateFloorMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: FloorPayload }) =>
      updateFloor(id, payload),
    onSuccess: () => {
      invalidateRoomQueries(queryClient)
      toast.success("Đã cập nhật tầng")
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}

export function useDeleteFloorMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteFloor,
    onSuccess: () => {
      invalidateRoomQueries(queryClient)
      toast.success("Đã xoá tầng")
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}

/** Bệnh nhân đang nằm đi theo giường: làm mới cả sơ đồ và lịch hẹn. */
export function useMoveBedMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: MoveBedPayload }) =>
      moveBed(id, payload),
    onSuccess: (result) => {
      invalidateRoomQueries(queryClient)
      toast.success(
        result.movedAppointments > 0
          ? `Đã chuyển giường, ${result.movedAppointments} lịch hẹn đi theo giường`
          : "Đã chuyển giường"
      )
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}
