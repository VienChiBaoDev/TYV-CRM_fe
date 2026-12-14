import type { PaginatedMeta } from "@/types/pagination"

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
}

export interface MedicineFilters {
  search?: string
  unit?: string
}

export interface FetchMedicinesParams extends MedicineFilters {
  page: number
  limit: number
}

export interface MedicineListResult {
  data: Medicine[]
  meta: PaginatedMeta
}
