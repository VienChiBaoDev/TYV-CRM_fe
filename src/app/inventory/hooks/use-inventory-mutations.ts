import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { getApiErrorMessage } from "@/app/medical-records/mappers/map-visit-request"
import { inventoryKeys } from "../queries/inventory-query"
import {
  createClimateLog,
  createStockLot,
  createStocktake,
  deleteStockLot,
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
