import type { ClinicPharmacyData } from "../../types/dashboard"
import type { WidgetInput } from "../types"

/** Dạng gọn khi trang cũng có `clinic-today-summary` (Quản trị, Quản lý, Nhân viên); không thì dạng đầy đủ (Dược sĩ). */
export function isCompact(input: WidgetInput): boolean {
  return input.widgets.includes("clinic-today-summary")
}

export function pharmacyData(
  input: WidgetInput
): ClinicPharmacyData | undefined {
  return input.me.data["clinic-pharmacy"]
}
