import { Link } from "react-router-dom"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { urlPaths } from "@/constants/urlPaths"
import { cn } from "@/lib/utils"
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
    <section
      aria-label="Lịch hôm nay và tái khám tới hạn"
      className={cn(
        "min-w-0 rounded-[14px] border bg-card p-5 text-card-foreground",
        className
      )}
    >
      <Tabs defaultValue="today" className="gap-3">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          {/* Mỗi tab cao 36px (spec 5.7); danh sách tự cao theo tab + padding 3px. */}
          <TabsList className="group-data-horizontal/tabs:h-auto">
            <TabsTrigger value="today" className="h-9 px-3">
              Lịch hôm nay ({today.length})
            </TabsTrigger>
            <TabsTrigger value="follow-ups" className="h-9 px-3">
              Tái khám tới hạn ({followUpsDue.total})
            </TabsTrigger>
          </TabsList>
          <Link
            to={urlPaths.appointments}
            className="inline-flex h-9 items-center text-sm text-primary hover:underline"
          >
            Mở trang lịch hẹn →
          </Link>
        </div>
        <TabsContent value="today">
          <TodayAppointmentsTable rows={today} />
        </TabsContent>
        <TabsContent value="follow-ups">
          <FollowUpsTable followUps={followUpsDue} />
        </TabsContent>
      </Tabs>
    </section>
  )
}
