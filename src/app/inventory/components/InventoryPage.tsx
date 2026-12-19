import { useState } from "react"

import {
  MEDICINE_KIND_OPTIONS,
  type MedicineKind,
} from "@/app/medicines/data/medicine-kinds"
import { SelectField } from "@/components/FieldCustom/SelectField"
import { PageHeader } from "@/components/UiCustom/PageHeader"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useActiveClinic } from "@/hooks/use-active-clinic"
import { ClimateTab } from "./ClimateTab"
import { InventoryAlerts } from "./InventoryAlerts"
import { StockInTab } from "./StockInTab"
import { StockTab } from "./StockTab"
import { StocktakeTab } from "./StocktakeTab"

export function InventoryPage() {
  const { activeClinicId, activeClinic } = useActiveClinic()
  const [tab, setTab] = useState("stock-in")
  const [kind, setKind] = useState<MedicineKind | "">("")

  if (!activeClinicId) {
    return <p className="p-6 text-sm text-slate-500">Chưa chọn cơ sở.</p>
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-auto px-4 py-4 md:px-6">
      <PageHeader
        title="Quản lý kho dược"
        description={`Kho của cơ sở ${activeClinic?.name ?? ""}`}
      />
      <InventoryAlerts clinicId={activeClinicId} />

      <Tabs value={tab} onValueChange={setTab} className="mt-4">
        <div className="mb-2 flex flex-wrap items-center gap-3">
          <TabsList>
            <TabsTrigger value="stock-in">Nhập kho</TabsTrigger>
            <TabsTrigger value="stock">Tồn kho</TabsTrigger>
            <TabsTrigger value="stocktake">Kiểm kê</TabsTrigger>
            <TabsTrigger value="climate">Nhiệt độ - độ ẩm</TabsTrigger>
          </TabsList>
          {tab !== "climate" ? (
            <label className="flex items-center gap-2 text-sm text-slate-600">
              Phân loại
              <SelectField
                value={kind}
                onChange={(next) => setKind(next as MedicineKind | "")}
                options={MEDICINE_KIND_OPTIONS}
                emptyLabel="Tất cả"
                className="w-44 bg-white"
              />
            </label>
          ) : null}
        </div>

        <TabsContent value="stock-in">
          <StockInTab
            key={`${activeClinicId}-${kind}`}
            clinicId={activeClinicId}
            kind={kind || undefined}
          />
        </TabsContent>
        <TabsContent value="stock">
          <StockTab clinicId={activeClinicId} kind={kind || undefined} />
        </TabsContent>
        <TabsContent value="stocktake">
          <StocktakeTab
            key={`${activeClinicId}-${kind}`}
            clinicId={activeClinicId}
            kind={kind || undefined}
          />
        </TabsContent>
        <TabsContent value="climate">
          <ClimateTab key={activeClinicId} clinicId={activeClinicId} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
