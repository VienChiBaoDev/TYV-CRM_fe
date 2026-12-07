import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { getApiErrorMessage } from "@/app/medical-records/mappers/map-visit-request"
import { medicalRecordKeys } from "@/app/medical-records/queries/patient-medical-record-query"
import { visitIntakeKeys } from "@/app/medical-records/queries/visit-intake-query"
import {
  saveVisitIntake,
  type VisitIntakePayload,
} from "@/app/medical-records/services/visit-intake-api"

export function useSaveVisitIntakeMutation(patientId: string, visitId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: VisitIntakePayload) =>
      saveVisitIntake(patientId, visitId, payload),
    onSuccess: (saved) => {
      queryClient.setQueryData(
        visitIntakeKeys.detail(patientId, visitId),
        saved
      )
      // Huyết áp/mạch được đồng bộ sang lần khám nên cần tải lại hồ sơ
      queryClient.invalidateQueries({
        queryKey: medicalRecordKeys.detail(patientId),
      })
      toast.success("Đã lưu phiếu lâm sàng")
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error))
    },
  })
}
