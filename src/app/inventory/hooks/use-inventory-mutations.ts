import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { getApiErrorMessage } from "@/app/medical-records/mappers/map-visit-request"
import { inventoryKeys } from "../queries/inventory-query"
import {
  createClimateLog,
  createStockLot,
  createStocktake,
  createStockTransfer,
  deleteStockLot,
  deleteStockTransfer,
  postStockTransfer,
  uploadStockTransferImages,
  type CreateStockTransferPayload,
} from "../services/inventory-api"

function useInventoryMutation<TVars>(
  mutationFn: (vars: TVars) => Promise<void>,
  successMessage: string
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: inventoryKeys.all })
      toast.success(successMessage)
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}

export const useCreateStockLotMutation = () =>
  useInventoryMutation(createStockLot, "Đã nhập kho.")

export const useDeleteStockLotMutation = () =>
  useInventoryMutation(deleteStockLot, "Đã xoá lô.")

export const useCreateClimateLogMutation = () =>
  useInventoryMutation(createClimateLog, "Đã ghi nhiệt độ - độ ẩm.")

export const useCreateStocktakeMutation = () =>
  useInventoryMutation(createStocktake, "Đã ghi kiểm kê.")

/** Tạo phiếu xuất kho. */
export const useCreateStockTransferMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateStockTransferPayload) =>
      createStockTransfer(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: inventoryKeys.all })
      toast.success("Đã tạo phiếu xuất kho.")
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}
/** Tải ảnh ký / scan. */
export const useUploadTransferImagesMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, files }: { id: string; files: File[] }) =>
      uploadStockTransferImages(id, files),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: inventoryKeys.all })
      toast.success("Đã tải ảnh ký / scan.")
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}

/** Xác nhận phiếu xuất kho. */
export const usePostStockTransferMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => postStockTransfer(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: inventoryKeys.all })
      toast.success("Đã xuất kho sang tủ.")
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}

/** Huỷ phiếu xuất kho. */
export const useDeleteStockTransferMutation = () =>
  useInventoryMutation(deleteStockTransfer, "Đã huỷ phiếu nháp.")
