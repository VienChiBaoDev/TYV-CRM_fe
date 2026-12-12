import { useState } from "react"

import { Tabs, TabsContent } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { CardTabsList, CardTabsTrigger } from "../../components/ui/CardTabs"
import { SectionCard } from "../../components/ui/SectionCard"
import type { AdvisorMyPatientsData } from "../../types/dashboard"
import { CallsTable } from "./CallsTable"
import { UpcomingTable } from "./UpcomingTable"

type CallTab = "calls" | "upcoming"

/**
 * Thẻ hai tab: "Cần gọi tái khám" (6 dòng, chuyển trang, nút sao chép số điện thoại) và "Lịch hẹn sắp tới"
 * (6 dòng, link "Xem tất cả →" sang trang Lịch hẹn). Luôn là hiện tại, không theo kỳ.
 */
export function CallListCard({
  calls,
  upcoming,
  className,
}: {
  calls: AdvisorMyPatientsData["calls"]
  upcoming: AdvisorMyPatientsData["upcoming"]
  className?: string
}) {
  const [tab, setTab] = useState<CallTab>("calls")

  return (
    <Tabs
      value={tab}
      onValueChange={(value) => setTab(value as CallTab)}
      className={cn("min-w-0", className)}
    >
      <SectionCard
        className="h-full"
        ariaLabel="Khách cần gọi tái khám và lịch hẹn sắp tới"
        header={
          <CardTabsList>
            <CardTabsTrigger value="calls">
              Cần gọi tái khám ({calls.total})
            </CardTabsTrigger>
            <CardTabsTrigger value="upcoming">
              Lịch hẹn sắp tới ({upcoming.total})
            </CardTabsTrigger>
          </CardTabsList>
        }
      >
        <TabsContent value="calls" className="flex min-h-0 flex-1 flex-col">
          <CallsTable calls={calls} resetKey={tab} />
        </TabsContent>
        <TabsContent value="upcoming" className="flex min-h-0 flex-1 flex-col">
          <UpcomingTable upcoming={upcoming} />
        </TabsContent>
      </SectionCard>
    </Tabs>
  )
}
