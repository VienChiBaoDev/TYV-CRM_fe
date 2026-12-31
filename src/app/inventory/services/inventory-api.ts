import type { WarehouseLocationCode } from "@/app/inventory/data/warehouse-locations"
import type { MedicineKind } from "@/app/medicines/data/medicine-kinds"
import API_PATHS from "@/constants/apiPaths"
import httpService from "@/services/httpService"
import type { PaginatedResponse } from "@/types/pagination"

export interface StockLot {
  id: string
  name: string
  unit: string
  kind: MedicineKind
  lotNumber: string
  quantity: number
  remainingQuantity: number
  locationCode: WarehouseLocationCode
  locationName: string
  receivedAt: string
  manufacturedAt: string | null
  expiresAt: string | null
  supplier: string | null
  origin: string | null
  invoiceNumber: string | null
  passedInspection: boolean
  performedByName: string
  canDelete: boolean
}

export type StockStatus = "EXPIRED" | "EXPIRING" | "OUT_OF_STOCK" | "LOW_STOCK"

export interface StockRow {
  lotId: string
  medicineId: string
  name: string
  unit: string
  kind: MedicineKind
  lotNumber: string
  expiresAt: string | null
  availableQuantity: number
  totalQuantity: number
  minStock: number
  locationCode: WarehouseLocationCode
  locationName: string
  statuses: StockStatus[]
}

export interface InventoryAlerts {
  pendingOrders: number
  expiringLots: number
  expiredLots: number
  lowStockItems: number
  outOfStockItems: number
}

export interface ClimateLog {
  id: string
  recordedAt: string
  temperature: number
  humidity: number
  measuredByName: string
  passed: boolean
}

export type RemainingFilter = "IN_STOCK" | "OUT_OF_STOCK"

export interface InventoryParams {
  clinicId: string
  kind?: MedicineKind
  search?: string
  remaining?: RemainingFilter
  status?: StockStatus
  locationCode?: WarehouseLocationCode
  page?: number
  limit?: number
}

export interface CreateStockLotPayload {
  clinicId: string
  medicineId: string
  lotNumber: string
  quantity: number
  receivedAt: string
  manufacturedAt: string
  expiresAt: string
  supplier?: string
  origin?: string
  invoiceNumber?: string
  passedInspection: boolean
  performedById: string
}

export interface CreateClimateLogPayload {
  clinicId: string
  temperature: number
  humidity: number
  measuredById: string
}

export interface StocktakeLot {
  lotId: string
  name: string
  unit: string
  lotNumber: string
  remainingQuantity: number
  passedInspection: boolean
  locationCode: WarehouseLocationCode
  locationName: string
}

export interface Stocktake {
  id: string
  createdAt: string
  name: string
  lotNumber: string
  unit: string
  locationName: string
  theoretical: number
  actual: number
  difference: number
  reason: string
  performedByName: string
}

export interface CreateStocktakePayload {
  clinicId: string
  lotId: string
  actual: number
  reason: string
  performedById: string
}

export async function fetchStockLots(params: InventoryParams) {
  const { data } = await httpService.get<PaginatedResponse<StockLot>>(
    API_PATHS.inventory.lots,
    { params }
  )
  return data
}

export async function createStockLot(payload: CreateStockLotPayload) {
  await httpService.post(API_PATHS.inventory.lots, payload)
}

export async function deleteStockLot(id: string) {
  await httpService.delete(API_PATHS.inventory.lot(id))
}

export async function fetchStock(params: InventoryParams) {
  const { data } = await httpService.get<StockRow[]>(
    API_PATHS.inventory.stock,
    { params }
  )
  return data
}

export interface MedicineStockAvailability {
  medicineId: string
  unit: string
  available: number
  expiredRemaining: number
}
/**
 * Lô vị có thể được phát hành cho vị trong cơ sở dữ liệu.
 * */
export interface DispensableLot {
  lotId: string
  lotNumber: string
  remainingQuantity: number
  expiresAt: string | null
  unit: string
  locationName: string
}

/**
 * Lấy các lô vị có thể được phát hành cho vị.
 * */
export async function fetchDispensableLots(
  clinicId: string,
  medicineId: string
) {
  const { data } = await httpService.get<DispensableLot[]>(
    API_PATHS.inventory.dispensableLots,
    { params: { clinicId, medicineId } }
  )
  return data
}

export async function fetchMedicineAvailability(
  clinicId: string,
  medicineIds: string[]
) {
  const { data } = await httpService.get<MedicineStockAvailability[]>(
    API_PATHS.inventory.availability,
    { params: { clinicId, medicineIds: medicineIds.join(",") } }
  )
  return data
}

export async function fetchInventoryAlerts(clinicId: string) {
  const { data } = await httpService.get<InventoryAlerts>(
    API_PATHS.inventory.alerts,
    { params: { clinicId } }
  )
  return data
}

export async function fetchClimateLogs(params: InventoryParams) {
  const { data } = await httpService.get<PaginatedResponse<ClimateLog>>(
    API_PATHS.inventory.climateLogs,
    { params }
  )
  return data
}

export async function createClimateLog(payload: CreateClimateLogPayload) {
  await httpService.post(API_PATHS.inventory.climateLogs, payload)
}

export async function fetchStocktakeLots(params: InventoryParams) {
  const { data } = await httpService.get<StocktakeLot[]>(
    API_PATHS.inventory.stocktakeLots,
    { params }
  )
  return data
}

export async function fetchStocktakes(params: InventoryParams) {
  const { data } = await httpService.get<PaginatedResponse<Stocktake>>(
    API_PATHS.inventory.stocktakes,
    { params }
  )
  return data
}

export async function createStocktake(payload: CreateStocktakePayload) {
  await httpService.post(API_PATHS.inventory.stocktakes, payload)
}

export type LotTraceOrderStatus =
  | "REPORTED"
  | "PACKING"
  | "PACKED"
  | "SHIPPED"
  | "CANCELLED"

export interface LotTraceRecipient {
  orderId: string
  patientCode: string
  fullName: string
  phone: string
  packedAt: string
  quantity: number
  unit: string
  medicineName: string
  formula: string
  orderStatus: LotTraceOrderStatus
}

export interface LotTraceTransfer {
  id: string
  postedAt: string
  fromName: string
  toName: string
  quantity: number
  direction: "IN" | "OUT"
}

export interface LotTrace {
  lotId: string
  lotNumber: string
  name: string
  unit: string
  supplier: string | null
  origin: string | null
  invoiceNumber: string | null
  receivedAt: string
  expiresAt: string | null
  remainingQuantity: number
  locationCode: WarehouseLocationCode
  locationName: string
  statuses: StockStatus[]
  recipients: LotTraceRecipient[]
  transfers: LotTraceTransfer[]
}

export interface WarehouseLocation {
  id: string
  code: WarehouseLocationCode
  name: string
}

/** Lấy danh sách vị trí kho. */
export async function fetchWarehouseLocations(clinicId: string) {
  const { data } = await httpService.get<WarehouseLocation[]>(
    API_PATHS.inventory.locations,
    { params: { clinicId } }
  )
  return data
}

/** Lấy tồn kho của tủ. */
export async function fetchCabinetStock(params: InventoryParams) {
  const { data } = await httpService.get<StockRow[]>(
    API_PATHS.inventory.cabinetStock,
    { params }
  )
  return data
}

/** Trạng thái phiếu xuất kho. */
export type StockTransferStatus = "DRAFT" | "POSTED"

export interface StockTransferLocation {
  id: string
  code: WarehouseLocationCode
  name: string
}

/** Dòng phiếu xuất kho. */
export interface StockTransferLine {
  id: string
  sourceLotId: string
  lotNumber: string
  expiresAt: string | null
  medicineName: string
  unit: string
  quantity: number
  remainingAtSource: number
}

/** Ảnh ký / scan. */
export interface StockTransferImage {
  id: string
  imageUrl: string
  sortOrder: number
}

/** Phiếu xuất kho. */
export interface StockTransfer {
  id: string
  clinicId: string
  status: StockTransferStatus
  note: string | null
  fromLocation: StockTransferLocation
  toLocation: StockTransferLocation
  createdAt: string
  createdByName: string
  postedAt: string | null
  postedByName: string | null
  lines: StockTransferLine[]
  images: StockTransferImage[]
}

/** Payload tạo phiếu xuất kho. */
export interface CreateStockTransferPayload {
  clinicId: string
  toLocationId: string
  note?: string
  lines: { sourceLotId: string; quantity: number }[]
}

/** Lấy danh sách phiếu xuất kho. */
export async function fetchStockTransfers(params: {
  clinicId: string
  status?: StockTransferStatus
  page?: number
  limit?: number
}) {
  const { data } = await httpService.get<PaginatedResponse<StockTransfer>>(
    API_PATHS.inventory.transfers,
    { params }
  )
  return data
}

/** Lấy chi tiết phiếu xuất kho. */
export async function fetchStockTransfer(id: string) {
  const { data } = await httpService.get<StockTransfer>(
    API_PATHS.inventory.transfer(id)
  )
  return data
}

/** Tạo phiếu xuất kho. */
export async function createStockTransfer(payload: CreateStockTransferPayload) {
  const { data } = await httpService.post<StockTransfer>(
    API_PATHS.inventory.transfers,
    payload
  )
  return data
}

/** Tải ảnh ký / scan. */
export async function uploadStockTransferImages(id: string, files: File[]) {
  const form = new FormData()
  files.forEach((file) => form.append("files", file))
  const { data } = await httpService.post<StockTransfer>(
    API_PATHS.inventory.transferImages(id),
    form
  )
  return data
}

/** Xác nhận phiếu xuất kho. */
export async function postStockTransfer(id: string) {
  const { data } = await httpService.post<StockTransfer>(
    API_PATHS.inventory.transferPost(id)
  )
  return data
}

/** Huỷ phiếu xuất kho. */
export async function deleteStockTransfer(id: string) {
  await httpService.delete(API_PATHS.inventory.transfer(id))
}

export async function fetchLotTrace(clinicId: string, lotNumber: string) {
  const { data } = await httpService.get<LotTrace[]>(
    API_PATHS.inventory.lotTrace,
    { params: { clinicId, lotNumber } }
  )
  return data
}
