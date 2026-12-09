import { Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { PharmacyOrderStatus } from "../constants/pharmacy-order-status"
import { PHARMACY_ORDER_STATUS_LABEL } from "../constants/pharmacy-order-status"

export interface PharmacyOrderFilters {
  search: string
  status: PharmacyOrderStatus | "ALL"
}

interface PharmacyOrderFiltersBarProps {
  filters: PharmacyOrderFilters
  onFiltersChange: (next: PharmacyOrderFilters) => void
  onApply: () => void
}

const STATUS_OPTIONS: PharmacyOrderStatus[] = [
  "REPORTED",
  "PACKING",
  "PACKED",
  "SHIPPED",
  "CANCELLED",
]

export function PharmacyOrderFiltersBar({
  filters,
  onFiltersChange,
  onApply,
}: PharmacyOrderFiltersBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border-b border-slate-100 bg-white px-4 py-3">
      <div className="relative min-w-[200px] flex-1">
        <Search className="absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          value={filters.search}
          onChange={(event) =>
            onFiltersChange({ ...filters, search: event.target.value })
          }
          onKeyDown={(event) => event.key === "Enter" && onApply()}
          placeholder="Tìm theo tên, mã KH, SĐT"
          className="h-8 bg-white pl-8 text-sm"
        />
      </div>
      <Select
        value={filters.status}
        onValueChange={(value) =>
          onFiltersChange({
            ...filters,
            status: value as PharmacyOrderFilters["status"],
          })
        }
      >
        <SelectTrigger className="h-8 w-[180px] text-sm">
          <SelectValue placeholder="Trạng thái" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">Tất cả trạng thái</SelectItem>
          {STATUS_OPTIONS.map((status) => (
            <SelectItem key={status} value={status}>
              {PHARMACY_ORDER_STATUS_LABEL[status]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button type="button" size="sm" onClick={onApply}>
        Lọc
      </Button>
    </div>
  )
}
