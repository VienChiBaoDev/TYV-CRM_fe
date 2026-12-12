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

/** Cập nhật cache danh sách phiếu, hành trình và hàng chờ "Hôm nay" sau khi ghi. */
function useRefreshIntake(patientId: string) {
  const queryClient = useQueryClient()

  return (saved: VisitIntake) => {
    queryClient.setQueryData<VisitIntake[]>(
      visitIntakeKeys.list(patientId),
      (prev = []) =>
        prev.some((item) => item.id === saved.id)
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...prev]
    )
    queryClient.invalidateQueries({
      queryKey: visitIntakeKeys.journey(patientId, saved.id),
    })
    queryClient.invalidateQueries({ queryKey: appointmentKeys.all })
  }
}

/** intakeId null: lần lưu đầu của phiếu vừa thêm sẽ tạo phiếu mới. */
export function useSaveVisitIntakeMutation(
  patientId: string,
  intakeId: string | null
) {
  const queryClient = useQueryClient()
  const refresh = useRefreshIntake(patientId)

  return useMutation({
    mutationFn: (payload: VisitIntakePayload) =>
      saveVisitIntake(patientId, intakeId, payload),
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

export function useMarkVisitReadyMutation(patientId: string) {
  const refresh = useRefreshIntake(patientId)

  return useMutation({
    mutationFn: (intakeId: string) => markVisitIntakeReady(patientId, intakeId),
    onSuccess: (saved) => {
      refresh(saved)
      toast.success("Đã chuyển khách sang trạng thái Sẵn sàng khám")
    },
    onError: (error) => {
      // Lý do cảnh báo đỏ khá dài: giữ toast lâu hơn để kịp đọc
      toast.error(getApiErrorMessage(error), { duration: 10_000 })
    },
  })
}
