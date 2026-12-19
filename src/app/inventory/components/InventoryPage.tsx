import { useState } from "react"

import { PageHeader } from "@/components/UiCustom/PageHeader"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useActiveClinic } from "@/hooks/use-active-clinic"
import { ClimateTab } from "./ClimateTab"
import { InventoryAlerts } from "./InventoryAlerts"
import { LotTraceTab } from "./LotTraceTab"
import {
  InventoryFiltersBar,
  type InventoryFilters,
  type InventoryTab,
} from "./InventoryFiltersBar"
import { StockInTab } from "./StockInTab"
import { StockTab } from "./StockTab"
import { StocktakeTab } from "./StocktakeTab"

const DEFAULT_FILTERS: InventoryFilters = {
  search: "",
  kind: "",
  remaining: "ALL",
  status: "ALL",
}

export function InventoryPage() {
  const { activeClinicId, activeClinic } = useActiveClinic()
  const [tab, setTab] = useState<InventoryTab>("stock-in")
  const [draftFilters, setDraftFilters] =
    useState<InventoryFilters>(DEFAULT_FILTERS)
  const [appliedFilters, setAppliedFilters] =
    useState<InventoryFilters>(DEFAULT_FILTERS)

  if (!activeClinicId) {
    return <p className="p-6 text-sm text-slate-500">Chưa chọn cơ sở.</p>
  }

  const kind = appliedFilters.kind || undefined
  const search = appliedFilters.search.trim() || undefined
  const remaining =
    appliedFilters.remaining === "ALL" ? undefined : appliedFilters.remaining
  const status =
    appliedFilters.status === "ALL" ? undefined : appliedFilters.status

  return (
    <div className="flex h-full min-h-0 flex-col overflow-auto px-4 py-4 md:px-6">
      <PageHeader
        title="Quản lý kho dược"
        description={`Kho của cơ sở ${activeClinic?.name ?? ""}`}
      />
      <InventoryAlerts clinicId={activeClinicId} />

      <Tabs
        value={tab}
        onValueChange={(next) => setTab(next as InventoryTab)}
        className="mt-4"
      >
        <div className="mb-2 space-y-2">
          <TabsList>
            <TabsTrigger value="stock-in">Nhập kho</TabsTrigger>
            <TabsTrigger value="stock">Tồn kho</TabsTrigger>
            <TabsTrigger value="stocktake">Kiểm kê</TabsTrigger>
            <TabsTrigger value="trace">Truy xuất</TabsTrigger>
            <TabsTrigger value="climate">Nhiệt độ - độ ẩm</TabsTrigger>
          </TabsList>
          {tab !== "climate" && tab !== "trace" ? (
            <InventoryFiltersBar
              tab={tab}
              filters={draftFilters}
              onFiltersChange={setDraftFilters}
              onApply={() => setAppliedFilters(draftFilters)}
            />
          ) : null}
        </div>

        <TabsContent value="stock-in">
          <StockInTab
            key={`${activeClinicId}-${kind}-${search}-${remaining}`}
            clinicId={activeClinicId}
            kind={kind}
            search={search}
            remaining={remaining}
          />
        </TabsContent>
        <TabsContent value="stock">
          <StockTab
            clinicId={activeClinicId}
            kind={kind}
            search={search}
            status={status}
          />
        </TabsContent>
        <TabsContent value="stocktake">
          <StocktakeTab
            key={`${activeClinicId}-${kind}-${search}`}
            clinicId={activeClinicId}
            kind={kind}
            search={search}
          />
        </TabsContent>
        <TabsContent value="trace">
          <LotTraceTab key={activeClinicId} clinicId={activeClinicId} />
        </TabsContent>
        <TabsContent value="climate">
          <ClimateTab key={activeClinicId} clinicId={activeClinicId} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
