import { useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import { fetchStaffOptions, type StaffOption } from "@/services/staffService"
import type { FormSelectOption } from "@/components/FieldCustom/FormSelect"

function matchesClinic(staff: StaffOption, clinicId?: string): boolean {
  if (!clinicId) return true
  const ids = staff.clinicIds ?? []
  if (ids.length === 0) return false
  return ids.includes(clinicId)
}

/** Nhân viên của một vai trò (và của cơ sở `clinicId` nếu có) dưới dạng lựa chọn cho ô chọn. */
function optionsByRole(
  staffOptions: StaffOption[],
  role: StaffOption["role"],
  clinicId?: string
): FormSelectOption[] {
  return staffOptions
    .filter((staff) => staff.role === role && matchesClinic(staff, clinicId))
    .map((staff) => ({ value: staff.id, label: staff.fullName }))
}

export function findStaffIdByName(
  staffList: StaffOption[],
  name: string
): string {
  return staffList.find((staff) => staff.fullName === name)?.id ?? ""
}

export function staffNameById(
  staffList: StaffOption[],
  id: string | undefined
): string | undefined {
  if (!id) return undefined
  return staffList.find((staff) => staff.id === id)?.fullName
}

export function useStaffPickerOptions(enabled = true, clinicId?: string) {
  const { data: staffOptions = [], isLoading } = useQuery<StaffOption[]>({
    queryKey: ["staff", "options"],
    queryFn: fetchStaffOptions,
    enabled,
  })

  const optionsByRoleName = useMemo(
    () => ({
      doctorOptions: optionsByRole(staffOptions, "DOCTOR", clinicId),
      assistantOptions: optionsByRole(staffOptions, "ASSISTANT", clinicId),
      advisorOptions: optionsByRole(staffOptions, "ADVISOR", clinicId),
      receptionistOptions: optionsByRole(staffOptions, "STAFF", clinicId),
    }),
    [staffOptions, clinicId]
  )

  return { staffOptions, ...optionsByRoleName, isLoading }
}
