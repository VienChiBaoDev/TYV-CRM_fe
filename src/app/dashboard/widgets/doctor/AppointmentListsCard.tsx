import { Link } from "react-router-dom"

import { Tabs, TabsContent } from "@/components/ui/tabs"
import { urlPaths } from "@/constants/urlPaths"
import { cn } from "@/lib/utils"
import { CardTabsList, CardTabsTrigger } from "../../components/ui/CardTabs"
import { SectionCard } from "../../components/ui/SectionCard"
import type { DoctorAppointmentsData } from "../../types/dashboard"
import { FollowUpsTable } from "./FollowUpsTable"
import { TodayAppointmentsTable } from "./TodayAppointmentsTable"

/** Thẻ hai tab: "Lịch hôm nay" và "Tái khám tới hạn", kèm link sang trang lịch hẹn. Không theo kỳ. */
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
        action={
          <Link
            to={urlPaths.appointments}
            className="inline-flex h-9 items-center text-sm text-primary hover:underline"
          >
            Mở trang lịch hẹn →
          </Link>
        }
      >
        <TabsContent value="today">
          <TodayAppointmentsTable rows={today} />
        </TabsContent>
        <TabsContent value="follow-ups">
          <FollowUpsTable followUps={followUpsDue} />
        </TabsContent>
      </SectionCard>
    </Tabs>
  )
}
