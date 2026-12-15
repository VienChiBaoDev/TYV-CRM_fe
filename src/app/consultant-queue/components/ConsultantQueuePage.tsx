import { useQuery } from "@tanstack/react-query"

import { PageHeader } from "@/components/UiCustom/PageHeader"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useActiveClinic } from "@/hooks/use-active-clinic"
import { pendingIndicationsQueryOptions } from "../queries/consultant-queue-query"
import { PendingIndicationsTab } from "./PendingIndicationsTab"
import { UpcomingTreatmentsTab } from "./UpcomingTreatmentsTab"

export function ConsultantQueuePage() {
  const { activeClinicId } = useActiveClinic()
  // Chỉ lấy tổng để hiện số trên tab
  const { data: pendingCount } = useQuery({
    ...pendingIndicationsQueryOptions({
      clinicId: activeClinicId ?? "",
      page: 1,
      limit: 1,
    }),
    select: (res) => res.meta.total,
  })

  return (
    <div className="flex h-full min-h-0 flex-col">
      <section className="flex min-h-0 flex-1 flex-col px-4 py-4 md:px-6">
        <PageHeader
          title="Cố vấn / CSKH"
          description="Chốt chỉ định trị liệu của bác sĩ và nhắc lịch điều trị tiếp theo"
        />
        <Tabs
          defaultValue="pending"
          className="mt-2 flex min-h-0 flex-1 flex-col"
        >
          <TabsList>
            <TabsTrigger value="pending">
              Chờ chốt chỉ định{pendingCount ? ` (${pendingCount})` : ""}
            </TabsTrigger>
            <TabsTrigger value="upcoming">Lịch điều trị tiếp theo</TabsTrigger>
          </TabsList>
          <TabsContent value="pending" className="flex min-h-0 flex-1 flex-col">
            <PendingIndicationsTab clinicId={activeClinicId} />
          </TabsContent>
          <TabsContent
            value="upcoming"
            className="flex min-h-0 flex-1 flex-col"
          >
            <UpcomingTreatmentsTab clinicId={activeClinicId} />
          </TabsContent>
        </Tabs>
      </section>
    </div>
  )
}
