import API_PATHS from "@/constants/apiPaths"
import httpService from "@/services/httpService"
import type { PaginatedResponse } from "@/types/pagination"
import type { PharmacyOrderStatus } from "../constants/pharmacy-order-status"

export interface PharmacyOrderListItem {
  id: string
  visitId: string
  status: PharmacyOrderStatus
  reportedAt: string
  reportedByName: string
  patientCode: string
  patientName: string
  patientPhone: string
  visitNumber: number
  visitTitle: string
  visitDate: string
  doctorName: string
  prescriptionSummary: string
}

export interface PharmacyOrderDetail extends PharmacyOrderListItem {
  note: string | null
  snapshot: {
    patient: {
      fullName: string
      phone: string
      address: string | null
      patientCode: string
    }
    visit: {
      visitNumber: number
      title: string
      visitDate: string
      doctorName: string
      location: string
    }
    prescriptions: Array<{
      formula: string | null
      dosage: string | null
      doseCount: number
      usageMethod?: string
      preparationFee?: number
      sortOrder: number
      herbs: Array<{
        name: string
        weight: string
        medicineId?: string | null
        unit?: string | null
        quantity?: number | null
        unitPrice?: number | null
        lineTotal?: number | null
        decoctionOrder?: string | null
        decoctionPrep?: string | null
      }>
    }>
  }
  packedAt?: string | null
  shippedAt?: string | null
  cancelledAt?: string | null
}

export async function fetchPharmacyOrders(params: {
  clinicId: string
  page?: number
  limit?: number
  status?: PharmacyOrderStatus
  search?: string
}): Promise<PaginatedResponse<PharmacyOrderListItem>> {
  const { data } = await httpService.get(API_PATHS.pharmacyOrders.list, {
    params,
  })
  return data
}

export async function fetchPharmacyOrderById(
  id: string
): Promise<PharmacyOrderDetail> {
  const { data } = await httpService.get(API_PATHS.pharmacyOrders.detail(id))
  return data
}

export async function fetchActivePharmacyOrderForVisit(
  patientId: string,
  visitId: string
): Promise<PharmacyOrderDetail | null> {
  const { data } = await httpService.get(
    API_PATHS.patientVisits.pharmacyOrderActive(patientId, visitId)
  )
  return data
}

export async function reportPharmacyOrder(
  patientId: string,
  visitId: string,
  body?: { note?: string; address?: string }
): Promise<PharmacyOrderDetail> {
  const { data } = await httpService.post(
    API_PATHS.patientVisits.pharmacyOrderReport(patientId, visitId),
    body ?? {}
  )
  return data
}

export async function updatePharmacyOrderAddress(
  id: string,
  address: string
): Promise<PharmacyOrderDetail> {
  const { data } = await httpService.patch(
    API_PATHS.pharmacyOrders.updateAddress(id),
    { address }
  )
  return data
}

export async function updatePharmacyOrderStatus(
  id: string,
  status: PharmacyOrderStatus
): Promise<PharmacyOrderDetail> {
  const { data } = await httpService.patch(
    API_PATHS.pharmacyOrders.updateStatus(id),
    { status }
  )
  return data
}
