import httpService from "@/services/httpService"
import API_PATHS from "@/constants/apiPaths"
import type { PatientPaymentsListApi } from "@/app/medical-records/interfaces/patient-payment-api"
import type {
  CreatePatientDepositPayload,
  CreatePatientPaymentPayload,
} from "@/app/medical-records/mappers/map-patient-payment-request"
import type { PatientPaymentApi } from "@/app/medical-records/interfaces/patient-payment-api"
import type { CreatePatientRefundPayload } from "../mappers/map-patient-refund-request"

export interface FetchPatientPaymentsParams {
  page?: number
  limit?: number
  /** `deposit`: chỉ các phiếu làm thay đổi số dư cọc. */
  kind?: "deposit"
}

export async function fetchPatientPayments(
  patientId: string,
  params: FetchPatientPaymentsParams = {}
): Promise<PatientPaymentsListApi> {
  const { data } = await httpService.get<PatientPaymentsListApi>(
    API_PATHS.patientPayments.list(patientId),
    { params }
  )
  return data
}

export async function createPatientPayment(
  patientId: string,
  payload: CreatePatientPaymentPayload
): Promise<PatientPaymentApi> {
  const { data } = await httpService.post<PatientPaymentApi>(
    API_PATHS.patientPayments.create(patientId),
    payload
  )
  return data
}

export async function createPatientRefund(
  patientId: string,
  payload: CreatePatientRefundPayload
): Promise<PatientPaymentApi> {
  const { data } = await httpService.post(
    API_PATHS.patientPayments.createRefund(patientId),
    payload
  )
  return data
}

export async function createPatientDeposit(
  patientId: string,
  payload: CreatePatientDepositPayload
): Promise<PatientPaymentApi> {
  const { data } = await httpService.post<PatientPaymentApi>(
    API_PATHS.patientPayments.createDeposit(patientId),
    payload
  )
  return data
}

export async function createPatientDepositRefund(
  patientId: string,
  payload: CreatePatientDepositPayload
): Promise<PatientPaymentApi> {
  const { data } = await httpService.post<PatientPaymentApi>(
    API_PATHS.patientPayments.createDepositRefund(patientId),
    payload
  )
  return data
}
