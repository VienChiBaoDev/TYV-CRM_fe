import type { CatalogServiceStatus } from "@/app/treatment-services/types/treatment-service"

export interface TreatmentComboItem {
  catalogServiceId: string
  code: string
  name: string
  /** Giá niêm yết sau VAT của 1 buổi */
  unitPrice: number
  quantity: number
  status: CatalogServiceStatus
}

export interface TreatmentCombo {
  id: string
  code: string
  name: string
  price: number
  status: CatalogServiceStatus
  note: string | null
  items: TreatmentComboItem[]
  createdAt: string
  updatedAt: string
}

export interface TreatmentComboPayload {
  code: string
  name: string
  price: number
  status: CatalogServiceStatus
  note?: string
  items: { catalogServiceId: string; quantity: number }[]
}

export function getComboListTotal(
  items: Pick<TreatmentComboItem, "unitPrice" | "quantity">[]
): number {
  return items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
}
