import { format } from "date-fns"

import { PHARMACY_ORDER_STATUS_LABEL } from "@/app/pharmacy-orders/constants/pharmacy-order-status"
import { DayBarChart } from "../../components/ui/DayBarChart"
import { HBarList } from "../../components/ui/HBarList"
import { SectionCard } from "../../components/ui/SectionCard"
import type { ClinicPharmacyData } from "../../types/dashboard"
import { describeDaySeries } from "../format"
import { PharmacyQueueTable } from "./PharmacyQueueTable"

/** Dạng đầy đủ của `clinic-pharmacy` (Dược sĩ): hàng chờ, số theo trạng thái, đã gửi gần đây và biểu đồ 7 ngày. */
export function PharmacyBoard({ data }: { data: ClinicPharmacyData }) {
  const hasShipped = data.shippedByDay.some((day) => day.count > 0)

  return (
    <div className="flex flex-wrap gap-4">
      <PharmacyQueueTable queue={data.queue} className="flex-[3_1_620px]" />

      <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-4">
        <SectionCard title="Phiếu theo trạng thái">
          <HBarList
            items={[
              {
                label: PHARMACY_ORDER_STATUS_LABEL.REPORTED,
                value: data.byStatus.REPORTED,
              },
              {
                label: PHARMACY_ORDER_STATUS_LABEL.PACKING,
                value: data.byStatus.PACKING,
              },
              {
                label: PHARMACY_ORDER_STATUS_LABEL.PACKED,
                value: data.byStatus.PACKED,
              },
            ]}
          />
        </SectionCard>

        <SectionCard title="Đã gửi gần đây">
          {data.recentShipped.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Chưa có phiếu nào đã gửi.
            </p>
          ) : (
            <ul className="divide-y">
              {data.recentShipped.map((order) => (
                <li
                  key={order.id}
                  className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {order.patientName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {order.patientCode} · {order.prescriptionSummary}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                    {format(new Date(order.shippedAt), "HH:mm dd/MM")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>

      <SectionCard title="Phiếu đã gửi, 7 ngày gần nhất" className="basis-full">
        {hasShipped ? (
          <DayBarChart
            data={data.shippedByDay}
            unit="phiếu"
            ariaLabel={`Phiếu đã gửi 7 ngày gần nhất. ${describeDaySeries(data.shippedByDay, "phiếu")}`}
          />
        ) : (
          <p className="text-sm text-muted-foreground">
            Chưa có phiếu nào đã gửi trong 7 ngày.
          </p>
        )}
      </SectionCard>
    </div>
  )
}
