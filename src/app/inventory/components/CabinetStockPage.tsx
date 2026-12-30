import { useQuery } from "@tanstack/react-query"
import { useState } from "react"

import { DataTable } from "@/components/data-table/data-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PageHeader } from "@/components/UiCustom/PageHeader"
import { useActiveClinic } from "@/hooks/use-active-clinic"
import {
  CABINET_LOCATION_OPTIONS,
  type CabinetLocationCode,
} from "../data/warehouse-locations"
import { cabinetStockQueryOptions } from "../queries/inventory-query"
import { STOCK_TABLE_COLUMNS } from "./stock-table-columns"

export function CabinetStockPage() {
  const { activeClinicId, activeClinic } = useActiveClinic()
  const [search, setSearch] = useState("")
  const [appliedSearch, setAppliedSearch] = useState("")
  const [location, setLocation] = useState<"ALL" | CabinetLocationCode>("ALL")

  if (!activeClinicId) {
    return <p className="p-6 text-sm text-slate-500">Chưa chọn cơ sở.</p>
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-auto px-4 py-4 md:px-6">
      <PageHeader
        title="Tồn tủ"
        description={`Tủ bốc trà tầng 2 và tủ thuốc tầng 7 — ${activeClinic?.name ?? ""}`}
      />
      <div className="mt-4 mb-2 flex flex-wrap items-center gap-2">
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") setAppliedSearch(search.trim())
          }}
          placeholder="Tìm tên hoặc số lô"
          className="h-8 flex-1 bg-white text-sm"
        />
        <Select
          value={location}
          onValueChange={(value) =>
            setLocation(value as "ALL" | CabinetLocationCode)
          }
        >
          <SelectTrigger className="h-8 w-[200px] bg-white text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tất cả tủ</SelectItem>
            {CABINET_LOCATION_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          type="button"
          size="sm"
          onClick={() => setAppliedSearch(search.trim())}
        >
          Lọc
        </Button>
      </div>
      <CabinetStockTable
        clinicId={activeClinicId}
        search={appliedSearch || undefined}
        locationCode={location === "ALL" ? undefined : location}
      />
    </div>
  )
}

function CabinetStockTable({
  clinicId,
  search,
  locationCode,
}: {
  clinicId: string
  search?: string
  locationCode?: CabinetLocationCode
}) {
  const { data, isLoading, isError } = useQuery(
    cabinetStockQueryOptions({ clinicId, search, locationCode })
  )
  if (isError) {
    return <p className="text-sm text-red-600">Không tải được tồn tủ.</p>
  }
  return (
    <DataTable
      columns={STOCK_TABLE_COLUMNS}
      data={data ?? []}
      loading={isLoading}
      classNameTable="!space-y-0 border-0 !p-0 shadow-none"
    />
  )
}
