import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { getApiErrorMessage } from "@/app/medical-records/mappers/map-visit-request"
import { treatmentComboKeys } from "../queries/treatment-combo-query"
import {
  createTreatmentCombo,
  deleteTreatmentCombo,
  updateTreatmentCombo,
} from "../services/treatment-combo-api"
import type { TreatmentComboPayload } from "../types/treatment-combo"

export function useSaveTreatmentComboMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id?: string
      payload: TreatmentComboPayload
    }) =>
      id ? updateTreatmentCombo(id, payload) : createTreatmentCombo(payload),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: treatmentComboKeys.all })
      toast.success(id ? "Đã cập nhật combo" : "Đã thêm combo")
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error))
    },
  })
}

export function useDeleteTreatmentComboMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => deleteTreatmentCombo(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: treatmentComboKeys.all })
      toast.success("Đã xóa combo")
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error))
    },
  })
}
