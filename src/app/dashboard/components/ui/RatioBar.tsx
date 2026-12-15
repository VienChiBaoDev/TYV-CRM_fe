import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

/** Thanh chỉ để so sánh bằng mắt, số đã có bên cạnh nên ẩn khỏi trình đọc màn hình. */
export function RatioBar({
  ratio,
  className,
}: {
  ratio: number
  className?: string
}) {
  return (
    <Progress
      value={ratio * 100}
      aria-hidden="true"
      className={cn(
        "h-2 *:data-[slot=progress-indicator]:rounded-full *:data-[slot=progress-indicator]:bg-[color-mix(in_oklch,var(--chart-1)_55%,var(--background))]",
        className
      )}
    />
  )
}
