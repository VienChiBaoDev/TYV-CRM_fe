import API_PATHS from "@/constants/apiPaths"
import httpService from "@/services/httpService"
import {
  DEFAULT_LIMIT,
  DEFAULT_PAGE,
  type PaginatedResponse,
} from "@/types/pagination"
import type { PatientImportApiResponse } from "../interfaces/patient-import"
import {
  chunkArray,
  PATIENT_IMPORT_BATCH_SIZE,
} from "../utils/patient-import-batch"

export type Gender = "MALE" | "FEMALE"

export interface AssignedStaff {
  id: string
  fullName: string
}

export interface CreatePatientPayload {
  fullName: string
  gender: Gender
  phone: string
  birthDate?: string
  occupation?: string
  address?: string
  nationalId?: string
  source?: string
  clinicId: string
  referrerId?: string
  isElderly?: boolean
  needsWheelchair?: boolean
  needsPrivacy?: boolean
  isVip?: boolean
  preferredDrink?: string
  roomTemperature?: string
  preferredTherapistGender?: Gender
  needsNote?: string
  relativePhone?: string
  relativeRelationship?: string
  receptionistId?: string
  assignedDoctorIds: string[]
  assignedAssistantIds: string[]
  assignedAdvisorIds?: string[]
}

export type UpdatePatientPayload = Partial<CreatePatientPayload>

export interface PatientApi {
  id: string
  patientCode: string
  fullName: string
  gender: Gender
  phone: string
  birthDate: string | null
  occupation: string | null
  address: string | null
  nationalId?: string | null
  source: string | null
  clinicId: string
  customerStatus: string
  /** ISO datetime hoặc date (yyyy-MM-dd…), null nếu chưa hẹn tái khám. */
  nextFollowUpDate?: string | null
  isVip?: boolean
  isElderly?: boolean
  needsWheelchair?: boolean
  needsPrivacy?: boolean
  referrer: { id: string; fullName: string } | null
  assignedDoctors?: AssignedStaff[]
  assignedAssistants?: AssignedStaff[]
  assignedAdvisors?: AssignedStaff[]
  createdAt: string
}

export interface FetchPatientsParams {
  search?: string
  clinicId?: string
  referrerId?: string
  page?: number
  limit?: number
}

export interface ImportPatientPayload {
  fullName: string
  phone: string
  gender: Gender
  clinicCode: string
  address?: string
  birthDate?: string
  createdAt?: string
}

export interface ImportPatientsBatchProgress {
  currentBatch: number
  totalBatches: number
}

export async function fetchPatients(
  params: FetchPatientsParams = {}
): Promise<PaginatedResponse<PatientApi>> {
  const { data } = await httpService.get<PaginatedResponse<PatientApi>>(
    API_PATHS.patients.list,
    {
      params: {
        page: params.page ?? DEFAULT_PAGE,
        limit: params.limit ?? DEFAULT_LIMIT,
        search: params.search?.trim() || undefined,
        clinicId: params.clinicId,
        referrerId: params.referrerId,
      },
    }
  )
  return data
}

export async function fetchPatientById(patientId: string): Promise<PatientApi> {
  const { data } = await httpService.get<PatientApi>(
    API_PATHS.patients.detail(patientId)
  )
  return data
}

export async function createPatient(
  payload: CreatePatientPayload
): Promise<PatientApi> {
  const { data } = await httpService.post<PatientApi>(
    API_PATHS.patients.create,
    payload
  )
  return data
}

export async function updatePatient(
  patientId: string,
  payload: UpdatePatientPayload
): Promise<PatientApi> {
  const { data } = await httpService.patch<PatientApi>(
    API_PATHS.patients.update(patientId),
    payload
  )
  return data
}

export async function importPatients(
  items: ImportPatientPayload[]
): Promise<PatientImportApiResponse> {
  const { data } = await httpService.post<PatientImportApiResponse>(
    API_PATHS.patients.import,
    { items }
  )
  return data
}

export async function importPatientsInBatches(
  items: ImportPatientPayload[],
  options?: {
    batchSize?: number
    onProgress?: (progress: ImportPatientsBatchProgress) => void
  }
): Promise<PatientImportApiResponse> {
  const batchSize = options?.batchSize ?? PATIENT_IMPORT_BATCH_SIZE
  const batches = chunkArray(items, batchSize)

  let created = 0
  let skipped = 0
  const errors: PatientImportApiResponse["errors"] = []

  for (let i = 0; i < batches.length; i++) {
    options?.onProgress?.({
      currentBatch: i + 1,
      totalBatches: batches.length,
    })

    const result = await importPatients(batches[i])
    created += result.created
    skipped += result.skipped
    errors.push(...result.errors)
  }

  return { created, skipped, errors }
}
