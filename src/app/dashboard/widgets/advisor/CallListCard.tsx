import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { SectionCard } from "../../components/ui/SectionCard"
import type { AdvisorMyPatientsData } from "../../types/dashboard"
import { CallsTable } from "./CallsTable"
import { UpcomingTable } from "./UpcomingTable"

/** Thẻ hai tab: "Cần gọi tái khám" (có nút Gọi) và "Lịch hẹn sắp tới". Luôn là hiện tại, không theo kỳ. */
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
          // Mỗi tab cao 36px (spec 5.7); hai tab không vừa một hàng trên điện thoại thì xuống dòng.
          <TabsList className="max-w-full flex-wrap group-data-horizontal/tabs:h-auto">
            <TabsTrigger value="calls" className="h-9 px-3">
              Cần gọi tái khám ({calls.total})
            </TabsTrigger>
            <TabsTrigger value="upcoming" className="h-9 px-3">
              Lịch hẹn sắp tới ({upcoming.total})
            </TabsTrigger>
          </TabsList>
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
