import { PageHeader } from "@/components/UiCustom/PageHeader"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PERMISSIONS } from "@/constants/permissions"
import { useCan } from "@/lib/permissions"
import { useRevenueQueryParams } from "../hooks/use-revenue-query-params"
import type { RevenueTabKey } from "../types/revenue"
import { KpiPlaceholder } from "./KpiPlaceholder"
import { RevenueTab } from "./RevenueTab"

export function RevenueKpiPage() {
  const canRead = useCan(PERMISSIONS.REVENUE_READ)

  return (
    <div className="flex h-full min-h-0 flex-col">
      <section className="flex min-h-0 flex-1 flex-col px-4 py-4 md:px-6">
        <PageHeader
          title="Doanh thu & KPI"
          description="Doanh thu từ phiếu thu và phiếu hoàn tiền"
        />
        {canRead ? (
          <RevenueKpiTabs />
        ) : (
          <p className="mt-6 text-sm text-muted-foreground">
            Bạn không có quyền xem doanh thu
          </p>
        )}
      </section>
    </div>
  )
}

function RevenueKpiTabs() {
  const { tab, setTab } = useRevenueQueryParams()

  return (
    <Tabs value={tab} onValueChange={(value) => setTab(value as RevenueTabKey)}>
      <TabsList className="mb-4">
        <TabsTrigger value="revenue">Doanh thu</TabsTrigger>
        <TabsTrigger value="kpi">KPI</TabsTrigger>
      </TabsList>
      <TabsContent value="revenue">
        <RevenueTab />
      </TabsContent>
      <TabsContent value="kpi">
        <KpiPlaceholder />
      </TabsContent>
    </Tabs>
  )
}
