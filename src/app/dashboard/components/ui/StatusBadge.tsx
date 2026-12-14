import {
  BADGE_TONE_COLORS,
  followUpLabel,
  followUpTone,
  type BadgeTone,
} from "../../constants/status-colors"

export type { BadgeTone }

/** Nhãn trạng thái dạng viên thuốc, luôn có chữ; màu theo `tone`. */
export function StatusBadge({
  label,
  tone,
}: {
  label: string
  tone: BadgeTone
}) {
  return (
    <span
      className="inline-flex items-center rounded-full px-2.5 py-[3px] text-xs font-medium whitespace-nowrap"
      style={BADGE_TONE_COLORS[tone]}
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
