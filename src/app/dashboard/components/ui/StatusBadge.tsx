import { cn } from "@/lib/utils"
import {
  BADGE_TONE_CLASS,
  followUpLabel,
  followUpTone,
  type BadgeTone,
} from "./badge-tone"

/**
 * Nhãn dạng viên thuốc, luôn có chữ; màu theo `tone`. Dùng cho nhãn không phải trạng thái lịch hẹn hay phiếu thuốc
 * (hai loại đó dùng `AppointmentStatusBadge` / `PharmacyOrderStatusBadge`); cùng kích cỡ với `PharmacyOrderStatusBadge`.
 */
export function StatusBadge({
  label,
  tone,
}: {
  label: string
  tone: BadgeTone
}) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap",
        BADGE_TONE_CLASS[tone]
      )}
    >
      {label}
    </span>
  )
}

/** Nhãn hạn tái khám ("Quá hạn n ngày", "Tới hạn hôm nay", "Còn n ngày"), màu theo mức quá hạn. */
export function FollowUpBadge({ overdueDays }: { overdueDays: number }) {
  return (
    <StatusBadge
      label={followUpLabel(overdueDays)}
      tone={followUpTone(overdueDays)}
    />
  )
}
