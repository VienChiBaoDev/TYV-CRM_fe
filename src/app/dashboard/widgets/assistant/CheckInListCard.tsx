import { useState } from "react"

import { Tabs, TabsContent } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { CardTabsList, CardTabsTrigger } from "../../components/ui/CardTabs"
import { SectionCard } from "../../components/ui/SectionCard"
import type { AssistantCheckInsData } from "../../types/dashboard"
import { CheckInsTable } from "./CheckInsTable"
import {
  filterByTab,
  REASON_TABS,
  tabTotal,
  type ReasonTab,
} from "./assistant-stats"

/** Thẻ 4 tab lý do hỏi thăm (lọc trên `items`, nhãn tab ghi số khách đầy đủ của BE). Luôn là hiện tại, không theo kỳ. */
export function CheckInListCard({
  data,
  className,
}: {
  data: AssistantCheckInsData
  className?: string
}) {
  const [tab, setTab] = useState<ReasonTab>("all")

  return (
    <Tabs
      value={tab}
      onValueChange={(value) => setTab(value as ReasonTab)}
      className={cn("min-w-0", className)}
    >
      <SectionCard
        className="h-full"
        ariaLabel="Khách cần hỏi thăm theo lý do"
        header={
          <CardTabsList>
            {REASON_TABS.map((reason) => (
              <CardTabsTrigger key={reason.key} value={reason.key}>
                {reason.label} ({tabTotal(data, reason.key)})
              </CardTabsTrigger>
            ))}
          </CardTabsList>
        }
      >
        {REASON_TABS.map((reason) => (
          <TabsContent
            key={reason.key}
            value={reason.key}
            className="flex min-h-0 flex-1 flex-col"
          >
            <CheckInsTable
              rows={filterByTab(data.items, reason.key)}
              total={tabTotal(data, reason.key)}
              loadedCount={data.items.length}
              emptyText={reason.empty}
              resetKey={tab}
            />
          </TabsContent>
        ))}
      </SectionCard>
    </Tabs>
  )
}
