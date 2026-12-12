import { Tabs, TabsContent } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { CardTabsList, CardTabsTrigger } from "../../components/ui/CardTabs"
import { SectionCard } from "../../components/ui/SectionCard"
import type { DoctorAppointmentsData } from "../../types/dashboard"
import { FollowUpsTable } from "./FollowUpsTable"
import { TodayAppointmentsTable } from "./TodayAppointmentsTable"

/** Thẻ hai tab: "Lịch hôm nay" (6 dòng, link "Xem tất cả →" ở đáy) và "Tái khám tới hạn" (6 dòng, chuyển trang). Không theo kỳ. */
export function AppointmentListsCard({
  today,
  followUpsDue,
  className,
}: {
  today: DoctorAppointmentsData["today"]
  followUpsDue: DoctorAppointmentsData["followUpsDue"]
  className?: string
}) {
  return (
    <Tabs defaultValue="today" className={cn("min-w-0", className)}>
      <SectionCard
        className="h-full"
        ariaLabel="Lịch hôm nay và tái khám tới hạn"
        header={
          <CardTabsList>
            <CardTabsTrigger value="today">
              Lịch hôm nay ({today.length})
            </CardTabsTrigger>
            <CardTabsTrigger value="follow-ups">
              Tái khám tới hạn ({followUpsDue.total})
            </CardTabsTrigger>
          </CardTabsList>
        }
      >
        <TabsContent value="today" className="flex min-h-0 flex-1 flex-col">
          <TodayAppointmentsTable rows={today} />
        </TabsContent>
        <TabsContent
          value="follow-ups"
          className="flex min-h-0 flex-1 flex-col"
        >
          <FollowUpsTable followUps={followUpsDue} />
        </TabsContent>
      </SectionCard>
    </Tabs>
  )
}
