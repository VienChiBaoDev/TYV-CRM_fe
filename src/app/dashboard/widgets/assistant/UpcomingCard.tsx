import { APPOINTMENT_STATUS_LABELS } from "@/app/appointments/constants/calendar"
import { urlPaths } from "@/constants/urlPaths"
import { cn } from "@/lib/utils"
import { FixedList } from "../../components/ui/FixedList"
import { ListFooter } from "../../components/ui/ListFooter"
import {
  LIST_ITEM_CLASS,
  LIST_ITEM_HEIGHT,
} from "../../components/ui/list-layout"
import { SectionCard } from "../../components/ui/SectionCard"
import { StatusBadge } from "../../components/ui/StatusBadge"
import { usePagedRows } from "../../components/ui/use-paged-rows"
import { APPOINTMENT_STATUS_TONE } from "../../constants/status-colors"
import type { AssistantCheckInsData } from "../../types/dashboard"
import { UPCOMING_PAGE_SIZE, upcomingSlot } from "./assistant-stats"

/**
 * "Lịch hẹn sắp tới của khách tôi": 7 dòng cố định, giờ và ngày ở bên trái, tên khách và trạng thái ở bên phải;
 * đáy có link "Xem tất cả →" sang trang Lịch hẹn (trang riêng đã có nên không chuyển trang ở đây).
 * BE cắt danh sách còn 10 và không gửi tổng, nên đáy không ghi "từ–đến / n" (n trông như tổng thật): chỉ ghi số lịch đang hiện (danh sách rỗng thì đáy không ghi gì, câu rỗng đã nói rồi).
 */
export function UpcomingCard({
  upcoming,
}: {
  upcoming: AssistantCheckInsData["upcoming"]
}) {
  const paged = usePagedRows(upcoming, UPCOMING_PAGE_SIZE)

  return (
    <SectionCard
      title="Lịch hẹn sắp tới của khách tôi"
      description="Trong 7 ngày tới, đã đặt hoặc đã xác nhận"
    >
      <FixedList
        rows={UPCOMING_PAGE_SIZE}
        rowHeight={LIST_ITEM_HEIGHT}
        empty={
          upcoming.length === 0
            ? "Không có lịch hẹn nào trong 7 ngày tới."
            : undefined
        }
        footer={
          <ListFooter
            summary={
              upcoming.length > 0
                ? `${paged.rows.length} lịch gần nhất`
                : undefined
            }
            linkTo={urlPaths.appointments}
            label="lịch hẹn sắp tới của khách tôi"
          />
        }
      >
        <ul>
          {paged.rows.map((item) => {
            const slot = upcomingSlot(item.scheduledAt)
            return (
              <li
                key={item.id}
                className={cn(
                  "flex items-center gap-3 text-[13px]",
                  LIST_ITEM_CLASS
                )}
              >
                <div className="w-16 shrink-0 rounded-lg bg-muted py-1 text-center">
                  <p className="font-bold text-primary tabular-nums">
                    {slot.time}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {slot.day}
                  </p>
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="truncate font-medium" title={item.fullName}>
                    {item.fullName}
                  </p>
                  <StatusBadge
                    label={APPOINTMENT_STATUS_LABELS[item.status]}
                    tone={APPOINTMENT_STATUS_TONE[item.status]}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      </FixedList>
    </SectionCard>
  )
}
