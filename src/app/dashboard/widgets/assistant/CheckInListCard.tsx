import { useState } from "react"

import { Tabs, TabsContent } from "@/components/ui/tabs"
import { CardTabsList, CardTabsTrigger } from "../../components/ui/CardTabs"
import { SectionCard } from "../../components/ui/SectionCard"
import type {
  AssistantCheckInReason,
  AssistantCheckInsData,
} from "../../types/dashboard"
import { CheckInsTable } from "./CheckInsTable"
import { REASON_TABS, tabTotal } from "./assistant-stats"

/** Thẻ 4 tab lý do hỏi thăm. Mỗi tab tải riêng, số trên nhãn lấy từ ô tổng quan. */
export function CheckInListCard({
  clinicId,
  data,
}: {
  clinicId: string
  data: AssistantCheckInsData
}) {
  const [tab, setTab] = useState<AssistantCheckInReason>("all")

  return (
    <Tabs
      value={tab}
      onValueChange={(value) => setTab(value as AssistantCheckInReason)}
      className="min-w-0"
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
            {tab === reason.key ? (
              <CheckInsTable
                clinicId={clinicId}
                reason={reason.key}
                emptyText={reason.empty}
              />
            ) : null}
          </TabsContent>
        ))}
      </SectionCard>
    </Tabs>
  )
}
