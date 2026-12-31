import { Search } from "lucide-react"

import {
  MEDICINE_KIND_OPTIONS,
  type MedicineKind,
} from "@/app/medicines/data/medicine-kinds"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  WAREHOUSE_LOCATION_OPTIONS,
  type WarehouseLocationCode,
} from "../data/warehouse-locations"
import type { StockStatus } from "../services/inventory-api"

export type InventoryTab =
  | "stock-in"
  | "stock"
  | "transfer"
  | "stocktake"
  | "trace"
  | "climate"
export type RemainingFilter = "ALL" | "IN_STOCK" | "OUT_OF_STOCK"
export type StockStatusFilter = "ALL" | StockStatus
export type LocationFilter = "ALL" | WarehouseLocationCode

export interface InventoryFilters {
  search: string
  kind: MedicineKind | ""
  remaining: RemainingFilter
  status: StockStatusFilter
  locationCode: LocationFilter
}

const STOCK_STATUS_OPTIONS: { value: StockStatus; label: string }[] = [
  { value: "EXPIRING", label: "Sắp hết hạn" },
  { value: "EXPIRED", label: "Hết hạn" },
  { value: "LOW_STOCK", label: "Sắp hết hàng" },
  { value: "OUT_OF_STOCK", label: "Hết hàng" },
]

const SEARCH_PLACEHOLDER: Record<InventoryTab, string> = {
  "stock-in": "Tìm tên, số lô, nhà cung cấp, hoá đơn",
  stock: "Tìm tên hoặc số lô",
  transfer: "",
  stocktake: "Tìm tên, số lô, lý do, người kiểm kê",
  trace: "",
  climate: "",
}

interface InventoryFiltersBarProps {
  tab: InventoryTab
  filters: InventoryFilters
  onFiltersChange: (next: InventoryFilters) => void
  onApply: () => void
}

export function InventoryFiltersBar({
  tab,
  filters,
  onFiltersChange,
  onApply,
}: InventoryFiltersBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative min-w-[200px] flex-1">
        <Search className="absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          value={filters.search}
          onChange={(event) =>
            onFiltersChange({ ...filters, search: event.target.value })
          }
          onKeyDown={(event) => event.key === "Enter" && onApply()}
          placeholder={SEARCH_PLACEHOLDER[tab]}
          className="h-8 bg-white pl-8 text-sm"
        />
      </div>
      <Select
        value={filters.kind || "ALL"}
        onValueChange={(value) =>
          onFiltersChange({
            ...filters,
            kind: value === "ALL" ? "" : (value as MedicineKind),
          })
        }
      >
        <SelectTrigger className="h-8 w-[160px] bg-white text-sm">
          <SelectValue placeholder="Phân loại" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">Tất cả phân loại</SelectItem>
          {MEDICINE_KIND_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {tab === "stock-in" || tab === "stock" || tab === "stocktake" ? (
        <Select
          value={filters.locationCode}
          onValueChange={(value) =>
            onFiltersChange({
              ...filters,
              locationCode: value as LocationFilter,
            })
          }
        >
          <SelectTrigger className="h-8 w-[200px] bg-white text-sm">
            <SelectValue placeholder="Vị trí kho" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tất cả vị trí</SelectItem>
            {WAREHOUSE_LOCATION_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : null}
      {tab === "stock-in" ? (
        <Select
          value={filters.remaining}
          onValueChange={(value) =>
            onFiltersChange({
              ...filters,
              remaining: value as RemainingFilter,
            })
          }
        >
          <SelectTrigger className="h-8 w-[180px] bg-white text-sm">
            <SelectValue placeholder="Tồn lô" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tất cả lô</SelectItem>
            <SelectItem value="IN_STOCK">Còn hàng</SelectItem>
            <SelectItem value="OUT_OF_STOCK">Không còn hàng</SelectItem>
          </SelectContent>
        </Select>
      ) : null}
      {tab === "stock" ? (
        <Select
          value={filters.status}
          onValueChange={(value) =>
            onFiltersChange({
              ...filters,
              status: value as StockStatusFilter,
            })
          }
        >
          <SelectTrigger className="h-8 w-[160px] bg-white text-sm">
            <SelectValue placeholder="Trạng thái" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tất cả trạng thái</SelectItem>
            {STOCK_STATUS_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : null}
      <Button type="button" size="sm" onClick={onApply}>
        Lọc
      </Button>
    </div>
  )
}
