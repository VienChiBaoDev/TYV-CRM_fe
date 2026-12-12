import { Tabs, TabsContent } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { CardTabsList, CardTabsTrigger } from "../../components/ui/CardTabs"
import { SectionCard } from "../../components/ui/SectionCard"
import type { AdvisorMyPatientsData } from "../../types/dashboard"
import { CallsTable } from "./CallsTable"
import { UpcomingTable } from "./UpcomingTable"

/** Thẻ hai tab: "Cần gọi tái khám" (có nút sao chép số điện thoại) và "Lịch hẹn sắp tới". Luôn là hiện tại, không theo kỳ. */
export function CallListCard({
  calls,
  upcoming,
  className,
}: {
  calls: AdvisorMyPatientsData["calls"]
  upcoming: AdvisorMyPatientsData["upcoming"]
  className?: string
}) {
  return (
    <Tabs defaultValue="calls" className={cn("min-w-0", className)}>
      <SectionCard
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
        <TabsContent value="calls">
          <CallsTable calls={calls} />
        </TabsContent>
        <TabsContent value="upcoming">
          <UpcomingTable upcoming={upcoming} />
        </TabsContent>
      </SectionCard>
    </Tabs>
  )
}
