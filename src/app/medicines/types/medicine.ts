import type { PaginatedMeta } from "@/types/pagination"
import type { MedicineKind } from "../data/medicine-kinds"

export interface Medicine {
  id: string
  name: string
  unit: string
  unitPrice: number
  category?: string
  scientificName?: string
  natureFlavor?: string
  meridians?: string
  /** Liều tối thiểu / tối đa (g) cho 1 thang */
  minDose?: number
  maxDose?: number
  /** Tên các vị tương kỵ, cách nhau bởi dấu phẩy */
  incompatibilities?: string
  interactions?: string
  cautions?: string
  /** Thận trọng với phụ nữ có thai */
  pregnancyCaution?: boolean
  preparation?: string
  kind: MedicineKind
  /** Tồn tối thiểu, so với tổng tồn các lô tại từng cơ sở */
  minStock: number
}

export const ALL_MEDICINE_KINDS_LABEL = "Tất cả phân loại" as const

export interface MedicineFilters {
  search?: string
  unit?: string
  kind?: MedicineKind | typeof ALL_MEDICINE_KINDS_LABEL
  /** Ô chọn thuốc khi kê đơn: bỏ vật tư của dược sĩ */
  excludeSupplies?: boolean
}

export interface FetchMedicinesParams extends MedicineFilters {
  page: number
  limit: number
}

export interface MedicineListResult {
  data: Medicine[]
  meta: PaginatedMeta
}
