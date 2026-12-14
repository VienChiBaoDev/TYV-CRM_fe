import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { getApiErrorMessage } from "@/app/medical-records/mappers/map-visit-request"
import { medicalRecordKeys } from "@/app/medical-records/queries/patient-medical-record-query"
import { patientPaymentKeys } from "@/app/medical-records/queries/patient-payment-query"
import { patientServiceKeys } from "@/app/medical-records/queries/patient-service-query"
import type { PharmacyOrderStatus } from "../constants/pharmacy-order-status"
import { pharmacyOrderKeys } from "../queries/pharmacy-order-query"
import {
  reportPharmacyOrder,
  updatePharmacyOrderAddress,
  updatePharmacyOrderStatus,
} from "../services/pharmacy-order-api"

// Báo/huỷ phiếu dược tạo/huỷ dòng tiền thuốc bên Thanh toán
function invalidateBilling(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: patientServiceKeys.all })
  void queryClient.invalidateQueries({ queryKey: patientPaymentKeys.all })
}

export function useReportPharmacyOrderMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      patientId,
      visitId,
      note,
      address,
    }: {
      patientId: string
      visitId: string
      note?: string
      address?: string
    }) => reportPharmacyOrder(patientId, visitId, { note, address }),
    onSuccess: (_, variables) => {
      // BE có thể vừa lưu địa chỉ vào hồ sơ bệnh nhân
      void queryClient.invalidateQueries({
        queryKey: medicalRecordKeys.detail(variables.patientId),
      })
      void queryClient.invalidateQueries({
        queryKey: pharmacyOrderKeys.activeByVisit(
          variables.patientId,
          variables.visitId
        ),
      })
      void queryClient.invalidateQueries({ queryKey: pharmacyOrderKeys.all })
      invalidateBilling(queryClient)
      toast.success("Đã báo đơn cho dược sĩ.")
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error) || "Không thể báo đơn."),
  })
}

export function useUpdatePharmacyOrderAddressMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, address }: { id: string; address: string }) =>
      updatePharmacyOrderAddress(id, address),
    onSuccess: (data) => {
      void queryClient.invalidateQueries({
        queryKey: pharmacyOrderKeys.detail(data.id),
      })
      void queryClient.invalidateQueries({ queryKey: pharmacyOrderKeys.all })
      toast.success("Đã cập nhật địa chỉ gửi.")
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error) || "Không thể cập nhật địa chỉ."),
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
      invalidateBilling(queryClient)
      toast.success("Đã cập nhật trạng thái phiếu.")
    },
    onError: (error) =>
      toast.error(
        getApiErrorMessage(error) || "Không thể cập nhật trạng thái."
      ),
  })
}
