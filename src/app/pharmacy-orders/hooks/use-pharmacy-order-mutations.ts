import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { getApiErrorMessage } from "@/app/medical-records/mappers/map-visit-request"
import type { PharmacyOrderStatus } from "../constants/pharmacy-order-status"
import { pharmacyOrderKeys } from "../queries/pharmacy-order-query"
import {
  reportPharmacyOrder,
  updatePharmacyOrderStatus,
} from "../services/pharmacy-order-api"

export function useReportPharmacyOrderMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      patientId,
      visitId,
      note,
    }: {
      patientId: string
      visitId: string
      note?: string
    }) => reportPharmacyOrder(patientId, visitId, note ? { note } : undefined),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({
        queryKey: pharmacyOrderKeys.activeByVisit(
          variables.patientId,
          variables.visitId
        ),
      })
      void queryClient.invalidateQueries({ queryKey: pharmacyOrderKeys.all })
      toast.success("Đã báo đơn cho dược sĩ.")
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error) || "Không thể báo đơn."),
  })
}

export function useUpdatePharmacyOrderStatusMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: PharmacyOrderStatus }) =>
      updatePharmacyOrderStatus(id, status),
    onSuccess: (data) => {
      void queryClient.invalidateQueries({
        queryKey: pharmacyOrderKeys.detail(data.id),
      })
      void queryClient.invalidateQueries({ queryKey: pharmacyOrderKeys.all })
      toast.success("Đã cập nhật trạng thái phiếu.")
    },
    onError: (error) =>
      toast.error(
        getApiErrorMessage(error) || "Không thể cập nhật trạng thái."
      ),
  })
}
