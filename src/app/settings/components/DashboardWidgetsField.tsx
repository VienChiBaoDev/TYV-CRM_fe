import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import {
  DASHBOARD_WIDGET_KEYS,
  DASHBOARD_WIDGETS,
  getDefaultDashboardWidgets,
  type DashboardWidgetKey,
} from "@/constants/dashboard-widgets"
import {
  getPermissionLabel,
  type PermissionCode,
} from "@/constants/permissions"
import { ROLE_LABEL, type StaffRole } from "@/interfaces/auth"
import { cn } from "@/lib/utils"

interface DashboardWidgetsFieldProps {
  roleType: StaffRole
  value: DashboardWidgetKey[]
  /** Quyền đang chọn trên form: ô thiếu quyền bị làm mờ. Loại ADMIN luôn đủ quyền. */
  permissionCodes: readonly PermissionCode[]
  onChange: (next: DashboardWidgetKey[]) => void
  className?: string
}

interface WidgetOptionProps {
  widgetKey: DashboardWidgetKey
  roleType: StaffRole
  checked: boolean
  /** Quyền của ô mà vai trò đang chọn chưa có. */
  missingPermissions: PermissionCode[]
  onToggle: (checked: boolean) => void
}

function WidgetOption({
  widgetKey,
  roleType,
  checked,
  missingPermissions,
  onToggle,
}: WidgetOptionProps) {
  const widget = DASHBOARD_WIDGETS[widgetKey]
  const lacksPermission = missingPermissions.length > 0
  // Thiếu quyền thì không tích thêm được; ô đang tích vẫn bỏ tích được.
  const disabled = lacksPermission && !checked
  // Ô "của tôi" chỉ cần ghi chú khi loại này không tick sẵn nó.
  const hint = widget.defaultFor.includes(roleType) ? undefined : widget.hint

  return (
    <Label
      className={cn(
        "flex items-start gap-2 rounded-md px-1.5 py-1 text-sm font-normal text-slate-700",
        disabled ? "cursor-not-allowed" : "hover:bg-emerald-50/60"
      )}
    >
      <Checkbox
        className="mt-0.5"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onToggle(event.target.checked)}
      />
      <span className="leading-snug">
        <span className={cn(lacksPermission && "text-slate-400")}>
          {widget.label}
        </span>
        {hint ? (
          <span className="mt-0.5 block text-xs text-slate-500">{hint}</span>
        ) : null}
        {lacksPermission ? (
          <span className="mt-0.5 block text-xs text-amber-700">
            Cần quyền {missingPermissions.map(getPermissionLabel).join(", ")}
          </span>
        ) : null}
      </span>
    </Label>
  )
}

export function DashboardWidgetsField({
  roleType,
  value,
  permissionCodes,
  onChange,
  className,
}: DashboardWidgetsFieldProps) {
  const selected = new Set(value)
  const granted = new Set(permissionCodes)
  const defaults = getDefaultDashboardWidgets(roleType)
  const groups = [
    {
      id: "default",
      title: `Ô mặc định của loại ${ROLE_LABEL[roleType]}`,
      keys: defaults,
    },
    {
      id: "other",
      title: "Ô khác",
      keys: DASHBOARD_WIDGET_KEYS.filter((key) => !defaults.includes(key)),
    },
  ].filter((group) => group.keys.length > 0)

  function getMissingPermissions(key: DashboardWidgetKey) {
    if (roleType === "ADMIN") return []
    return DASHBOARD_WIDGETS[key].permissions.filter(
      (code) => !granted.has(code)
    )
  }

  function toggle(key: DashboardWidgetKey, checked: boolean) {
    const next = new Set(selected)
    if (checked) {
      next.add(key)
    } else {
      next.delete(key)
    }
    // Giữ thứ tự danh mục.
    onChange(DASHBOARD_WIDGET_KEYS.filter((item) => next.has(item)))
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div>
        <Label>Dashboard hiển thị</Label>
        <p className="mt-0.5 text-xs text-slate-500">
          Ô mặc định của loại được xếp ở nhóm đầu; tích thêm để hiện ô khác. Ô
          thiếu quyền sẽ không hiện trên dashboard.
        </p>
        <p className="mt-0.5 text-xs text-slate-500">
          Không tích ô nào thì dashboard dùng ô mặc định của loại.
        </p>
      </div>

      <div className="space-y-3 rounded-md border border-gray-200 p-3">
        {groups.map((group) => (
          <div key={group.id} className="space-y-2">
            <p className="border-b border-gray-100 pb-1.5 text-xs font-semibold text-slate-700">
              {group.title}
            </p>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {group.keys.map((key) => (
                <WidgetOption
                  key={key}
                  widgetKey={key}
                  roleType={roleType}
                  checked={selected.has(key)}
                  missingPermissions={getMissingPermissions(key)}
                  onToggle={(checked) => toggle(key, checked)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
