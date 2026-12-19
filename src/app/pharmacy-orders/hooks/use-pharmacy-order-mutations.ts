import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { getApiErrorMessage } from "@/app/medical-records/mappers/map-visit-request"
import { medicalRecordKeys } from "@/app/medical-records/queries/patient-medical-record-query"
import { patientPaymentKeys } from "@/app/medical-records/queries/patient-payment-query"
import { patientServiceKeys } from "@/app/medical-records/queries/patient-service-query"
import { inventoryKeys } from "@/app/inventory/queries/inventory-query"
import { pharmacyOrderKeys } from "../queries/pharmacy-order-query"
import {
  acknowledgePharmacyOrderChange,
  cancelPharmacyOrder,
  cancelPharmacyOrderForVisit,
  reportPharmacyOrder,
  submitPharmacyStep,
  updatePharmacyOrderAddress,
} from "../services/pharmacy-order-api"
import type { PharmacyOrderDetail } from "../services/pharmacy-order-api"
import { formatStockWarning } from "../utils/format-stock-warning"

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
    onSuccess: (data, variables) => {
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
      const warnings = data.stockWarnings ?? []
      if (warnings.length > 0) {
        toast.warning("Đã báo đơn — kho chưa đủ một số vị", {
          description: warnings.map(formatStockWarning).join(" · "),
          duration: 8000,
        })
      } else {
        toast.success("Đã báo đơn cho dược sĩ.")
      }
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

export function useCancelPharmacyOrderMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      cancelPharmacyOrder(id, reason),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: pharmacyOrderKeys.all })
      invalidateBilling(queryClient)
      toast.success("Đã hủy phiếu.")
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error) || "Không thể hủy phiếu."),
  })
}

/** Mutation trả về chi tiết phiếu mới: làm mới list/detail + báo toast */
function usePharmacyOrderDetailMutation<TVars>(
  mutationFn: (vars: TVars) => Promise<PharmacyOrderDetail>,
  successMessage: string,
  errorMessage: string
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: pharmacyOrderKeys.all })
      toast.success(successMessage)
    },
    onError: (error) => toast.error(getApiErrorMessage(error) || errorMessage),
  })
}

export function useSubmitPharmacyStepMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (
      vars: {
        id: string
        itemId: string
        performerIds: string[]
        note?: string
        files: File[]
        lotPicks?: { herbIndex: number; lotIds: string[] }[]
      }
    ) => submitPharmacyStep(vars.id, vars.itemId, vars),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: pharmacyOrderKeys.all })
      void queryClient.invalidateQueries({ queryKey: inventoryKeys.all })
      toast.success("Đã hoàn thành bước.")
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error) || "Không thể hoàn thành bước."),
  })
}

export function useAcknowledgePharmacyOrderChangeMutation() {
  return usePharmacyOrderDetailMutation(
    (id: string) => acknowledgePharmacyOrderChange(id),
    "Đã ghi nhận, tiếp tục theo phiếu cũ.",
    "Không thể cập nhật phiếu."
  )
}

export function useCancelPharmacyOrderForVisitMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (vars: { patientId: string; visitId: string; reason: string }) =>
      cancelPharmacyOrderForVisit(vars.patientId, vars.visitId, vars.reason),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: pharmacyOrderKeys.all })
      invalidateBilling(queryClient)
      toast.success("Đã hủy phiếu dược.")
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error) || "Không thể hủy phiếu dược."),
  })
}
