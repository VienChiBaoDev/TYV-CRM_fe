import type { PaginatedResponse } from "@/types/pagination"
import type { MedicineKind } from "../data/medicine-kinds"

export interface MedicineApi {
  id: string
  name: string
  unit: string
  unitPrice: number
  category: string | null
  scientificName: string | null
  natureFlavor: string | null
  meridians: string | null
  minDose: number | null
  maxDose: number | null
  incompatibilities: string | null
  interactions: string | null
  cautions: string | null
  pregnancyCaution: boolean
  preparation: string | null
  kind: MedicineKind
  minStock: number
}

export type PaginatedMedicinesApi = PaginatedResponse<MedicineApi>
