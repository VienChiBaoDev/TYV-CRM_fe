import API_PATHS from "@/constants/apiPaths"
import httpService from "@/services/httpService"
import type { PaginatedResponse } from "@/types/pagination"
import type { PharmacyOrderStatus } from "../constants/pharmacy-order-status"
import type { HerbLot } from "@/app/medical-records/interfaces/types"
import type {
  PharmacyStepCode,
  PharmacyStepState,
} from "../constants/pharmacy-steps"

export interface PharmacyItemProgress {
  itemId: string
  prescriptionIndex: number
  formula: string
  usageMethod: string
  /** null = bài đã xong */
  currentStep: PharmacyStepCode | null
}

/** Kết quả một bước đã xong (người thực hiện + ảnh minh chứng) */
export interface PharmacyStepResult {
  id: string
  note: string | null
  submittedAt: string
  submittedByName: string
  performers: { id: string; fullName: string }[]
  images: { id: string; imageUrl: string }[]
}

export interface PackedLotLine {
  medicineId: string
  name: string
  unit: string
  lotNumber: string
  quantity: number
}

export interface PharmacyItemDetail extends PharmacyItemProgress {
  completedAt: string | null
  packedLots?: PackedLotLine[]
  steps: {
    code: PharmacyStepCode
    state: PharmacyStepState
    result: PharmacyStepResult | null
  }[]
}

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
  visitChangedAt: string | null
  cancelReason: string | null
  cancelledByName: string | null
  progress: PharmacyItemProgress[]
}

export interface StockWarning {
  medicineId: string
  name: string
  unit: string
  need: number
  available: number
}

export interface PharmacyOrderDetail
  extends Omit<PharmacyOrderListItem, "progress"> {
  clinicId: string
  note: string | null
  items: PharmacyItemDetail[]
  stockWarnings?: StockWarning[]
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
        lots?: HerbLot[]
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

/** Phòng dược hủy phiếu; các trạng thái khác BE tự cập nhật theo bước */
export async function cancelPharmacyOrder(
  id: string,
  reason: string
): Promise<PharmacyOrderDetail> {
  const { data } = await httpService.patch(
    API_PATHS.pharmacyOrders.updateStatus(id),
    { status: "CANCELLED", reason }
  )
  return data
}

export async function submitPharmacyStep(
  id: string,
  itemId: string,
  body: {
    performerIds: string[]
    note?: string
    files: File[]
    lotPicks?: { herbIndex: number; lotIds: string[] }[]
  }
): Promise<PharmacyOrderDetail> {
  const form = new FormData()
  body.performerIds.forEach((staffId) => form.append("performerIds", staffId))
  if (body.note) form.append("note", body.note)
  if (body.lotPicks?.length) {
    form.append("lotPicks", JSON.stringify(body.lotPicks))
  }
  body.files.forEach((file) => form.append("files", file))
  const { data } = await httpService.post(
    API_PATHS.pharmacyOrders.submitStep(id, itemId),
    form
  )
  return data
}

export async function acknowledgePharmacyOrderChange(
  id: string
): Promise<PharmacyOrderDetail> {
  const { data } = await httpService.post(
    API_PATHS.pharmacyOrders.acknowledgeChange(id)
  )
  return data
}

export async function cancelPharmacyOrderForVisit(
  patientId: string,
  visitId: string,
  reason: string
): Promise<PharmacyOrderDetail> {
  const { data } = await httpService.post(
    API_PATHS.patientVisits.pharmacyOrderCancel(patientId, visitId),
    { reason }
  )
  return data
}
