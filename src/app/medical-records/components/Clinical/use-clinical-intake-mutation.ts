import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { appointmentKeys } from "@/app/appointments/queries/appointment-query"
import { getApiErrorMessage } from "@/app/medical-records/mappers/map-visit-request"
import { medicalRecordKeys } from "@/app/medical-records/queries/patient-medical-record-query"
import { visitIntakeKeys } from "@/app/medical-records/queries/visit-intake-query"
import {
  markVisitIntakeReady,
  saveVisitIntake,
  type VisitIntake,
  type VisitIntakePayload,
} from "@/app/medical-records/services/visit-intake-api"

/** Cập nhật cache phiếu, hành trình và hàng chờ "Hôm nay" sau khi ghi. */
function useRefreshIntake(patientId: string, visitId: string) {
  const queryClient = useQueryClient()

  return (saved: VisitIntake) => {
    queryClient.setQueryData(visitIntakeKeys.detail(patientId, visitId), saved)
    queryClient.invalidateQueries({
      queryKey: visitIntakeKeys.journey(patientId, visitId),
    })
    queryClient.invalidateQueries({ queryKey: appointmentKeys.all })
  }
}

export function useSaveVisitIntakeMutation(patientId: string, visitId: string) {
  const queryClient = useQueryClient()
  const refresh = useRefreshIntake(patientId, visitId)

  return useMutation({
    mutationFn: (payload: VisitIntakePayload) =>
      saveVisitIntake(patientId, visitId, payload),
    onSuccess: (saved) => {
      refresh(saved)
      // Huyết áp/mạch được đồng bộ sang lần khám nên cần tải lại hồ sơ
      queryClient.invalidateQueries({
        queryKey: medicalRecordKeys.detail(patientId),
      })
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error))
    },
  })
}

export function useMarkVisitReadyMutation(patientId: string, visitId: string) {
  const refresh = useRefreshIntake(patientId, visitId)

  return useMutation({
    mutationFn: () => markVisitIntakeReady(patientId, visitId),
    onSuccess: (saved) => {
      refresh(saved)
      toast.success("Đã chuyển khách sang trạng thái Sẵn sàng khám")
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error))
    },
  })
}
