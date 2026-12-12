import { Tabs, TabsContent } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { CardTabsList, CardTabsTrigger } from "../../components/ui/CardTabs"
import { SectionCard } from "../../components/ui/SectionCard"
import type { AssistantCheckInsData } from "../../types/dashboard"
import { CheckInsTable } from "./CheckInsTable"
import { filterByTab, REASON_TABS, tabTotal } from "./assistant-stats"

/** Thẻ 4 tab lý do hỏi thăm (lọc trên `items`, nhãn tab ghi số khách đầy đủ của BE). Luôn là hiện tại, không theo kỳ. */
export function CheckInListCard({
  data,
  className,
}: {
  data: AssistantCheckInsData
  className?: string
}) {
  return (
    <Tabs defaultValue="all" className={cn("min-w-0", className)}>
      <SectionCard
        className="h-full"
        ariaLabel="Khách cần hỏi thăm theo lý do"
        header={
          <CardTabsList>
            {REASON_TABS.map((tab) => (
              <CardTabsTrigger key={tab.key} value={tab.key}>
                {tab.label} ({tabTotal(data, tab.key)})
              </CardTabsTrigger>
            ))}
          </CardTabsList>
        }
      >
        {REASON_TABS.map((tab) => (
          <TabsContent
            key={tab.key}
            value={tab.key}
            className="flex min-h-0 flex-1 flex-col"
          >
            <CheckInsTable
              rows={filterByTab(data.items, tab.key)}
              total={tabTotal(data, tab.key)}
              loadedCount={data.items.length}
              emptyText={tab.empty}
            />
          </TabsContent>
        ))}
      </SectionCard>
    </Tabs>
  )
}
