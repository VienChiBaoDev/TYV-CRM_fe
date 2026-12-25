import type { PatientServiceApi } from "@/app/medical-records/interfaces/patient-service-api"
import type {
  CreatePatientServicePayload,
  UpdatePatientServicePayload,
} from "@/app/medical-records/mappers/map-patient-service-request"
import API_PATHS from "@/constants/apiPaths"
import httpService from "@/services/httpService"

export async function fetchPatientServices(
  patientId: string
): Promise<PatientServiceApi[]> {
  const { data } = await httpService.get<PatientServiceApi[]>(
    API_PATHS.patientServices.list(patientId)
  )
  return data
}

/** Thêm một hoặc nhiều dịch vụ lẻ; BE ghi cùng một transaction. */
export async function createPatientServices(
  patientId: string,
  items: CreatePatientServicePayload[],
  options?: {
    indicationIds?: string[]
    assignedDoctorIds?: string[]
  }
): Promise<PatientServiceApi[]> {
  const { data } = await httpService.post<PatientServiceApi[]>(
    API_PATHS.patientServices.createMany(patientId),
    {
      items,
      indicationIds: options?.indicationIds,
      assignedDoctorIds: options?.assignedDoctorIds,
    }
  )
  return data
}

export async function deletePatientService(
  patientId: string,
  serviceId: string
): Promise<void> {
  await httpService.delete(
    API_PATHS.patientServices.delete(patientId, serviceId)
  )
}

export async function updatePatientService(
  patientId: string,
  serviceId: string,
  payload: UpdatePatientServicePayload
): Promise<PatientServiceApi> {
  const { data } = await httpService.patch<PatientServiceApi>(
    API_PATHS.patientServices.update(patientId, serviceId),
    payload
  )
  return data
}

export async function cancelPatientService(
  patientId: string,
  serviceId: string
): Promise<PatientServiceApi> {
  const { data } = await httpService.patch<PatientServiceApi>(
    API_PATHS.patientServices.cancel(patientId, serviceId)
  )
  return data
}

export async function applyComboToPatient(
  patientId: string,
  payload: {
    comboId: string
    consultantId: string
    telesaleId?: string
    note?: string
    items?: { catalogServiceId: string; quantity: number }[]
    indicationIds?: string[]
    assignedDoctorIds?: string[]
  }
): Promise<PatientServiceApi[]> {
  const { data } = await httpService.post<PatientServiceApi[]>(
    API_PATHS.patientServices.applyCombo(patientId),
    payload
  )
  return data
}
