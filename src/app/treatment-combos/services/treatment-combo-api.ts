import API_PATHS from "@/constants/apiPaths"
import httpService from "@/services/httpService"
import type {
  TreatmentCombo,
  TreatmentComboPayload,
} from "../types/treatment-combo"

export async function fetchTreatmentCombos(): Promise<TreatmentCombo[]> {
  const { data } = await httpService.get<TreatmentCombo[]>(
    API_PATHS.treatmentCombos.list
  )
  return data
}

export async function createTreatmentCombo(
  payload: TreatmentComboPayload
): Promise<TreatmentCombo> {
  const { data } = await httpService.post<TreatmentCombo>(
    API_PATHS.treatmentCombos.create,
    payload
  )
  return data
}

export async function updateTreatmentCombo(
  id: string,
  payload: TreatmentComboPayload
): Promise<TreatmentCombo> {
  const { data } = await httpService.patch<TreatmentCombo>(
    API_PATHS.treatmentCombos.update(id),
    payload
  )
  return data
}

export async function deleteTreatmentCombo(id: string): Promise<void> {
  await httpService.delete(API_PATHS.treatmentCombos.delete(id))
}
