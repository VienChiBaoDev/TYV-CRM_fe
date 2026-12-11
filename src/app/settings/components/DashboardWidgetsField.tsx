import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import {
  DASHBOARD_WIDGETS,
  getAllowedDashboardWidgets,
  type DashboardWidgetKey,
} from "@/constants/dashboard-widgets"
import type { StaffRole } from "@/interfaces/auth"
import { cn } from "@/lib/utils"

interface DashboardWidgetsFieldProps {
  roleType: StaffRole
  value: DashboardWidgetKey[]
  onChange: (next: DashboardWidgetKey[]) => void
  className?: string
}

export function DashboardWidgetsField({
  roleType,
  value,
  onChange,
  className,
}: DashboardWidgetsFieldProps) {
  const allowed = getAllowedDashboardWidgets(roleType)
  const selected = new Set(value)

  function toggle(key: DashboardWidgetKey, checked: boolean) {
    const next = new Set(selected)
    if (checked) {
      next.add(key)
    } else {
      next.delete(key)
    }
    // Giữ thứ tự danh mục và bỏ key không thuộc loại đang chọn.
    onChange(allowed.filter((item) => next.has(item)))
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div>
        <Label>Dashboard hiển thị</Label>
        <p className="mt-0.5 text-xs text-slate-500">
          Chỉ hiện các ô dùng được cho loại này. Ô cần quyền mà vai trò không có
          sẽ không hiện trên dashboard.
        </p>
      </div>

      <div className="grid gap-1.5 rounded-md border border-gray-200 p-3 sm:grid-cols-2">
        {allowed.map((key) => (
          <label
            key={key}
            className="flex items-start gap-2 rounded-md px-1.5 py-1 text-sm text-slate-700 hover:bg-emerald-50/60"
          >
            <Checkbox
              className="mt-0.5"
              checked={selected.has(key)}
              onChange={(event) => toggle(key, event.target.checked)}
            />
            <span className="leading-snug">{DASHBOARD_WIDGETS[key].label}</span>
          </label>
        ))}
      </div>
    </div>
  )
}
