import { Link } from "react-router-dom"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { urlPaths } from "@/constants/urlPaths"
import { cn } from "@/lib/utils"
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
          // Mỗi tab cao 36px (spec 5.7); danh sách tự cao theo tab + padding 3px.
          <TabsList className="group-data-horizontal/tabs:h-auto">
            <TabsTrigger value="today" className="h-9 px-3">
              Lịch hôm nay ({today.length})
            </TabsTrigger>
            <TabsTrigger value="follow-ups" className="h-9 px-3">
              Tái khám tới hạn ({followUpsDue.total})
            </TabsTrigger>
          </TabsList>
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
