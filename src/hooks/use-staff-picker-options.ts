import type { FormSelectOption } from "@/components/FieldCustom/FormSelect"
import { fetchStaffOptions, type StaffOption } from "@/services/staffService"
import { useQuery } from "@tanstack/react-query"
import { useMemo } from "react"

/** Lọc nhân sự theo cơ sở đang chọn; chưa chọn cơ sở → không hiện ai. */
export function matchesClinic(
  staff: StaffOption,
  clinicId?: string
): boolean {
  if (!clinicId) return false
  const ids = staff.clinicIds ?? []
  if (ids.length === 0) return false
  return ids.includes(clinicId)
}

export function filterStaffIdsForClinic(
  ids: string[],
  staffList: StaffOption[],
  clinicId?: string
): string[] {
  if (!clinicId) return []
  const allowed = new Set(
    staffList.filter((staff) => matchesClinic(staff, clinicId)).map((s) => s.id)
  )
  return ids.filter((id) => allowed.has(id))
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

  const doctorOptions = useMemo<FormSelectOption[]>(
    () =>
      staffOptions
        .filter((staff: StaffOption) => staff.role === "DOCTOR")
        .filter((staff) => matchesClinic(staff, clinicId))
        .map((staff: StaffOption) => ({
          value: staff.id,
          label: staff.fullName,
        })),
    [staffOptions, clinicId]
  )

  const assistantOptions = useMemo<FormSelectOption[]>(
    () =>
      staffOptions
        .filter((staff: StaffOption) => staff.role === "ASSISTANT")
        .filter((staff) => matchesClinic(staff, clinicId))
        .map((staff: StaffOption) => ({
          value: staff.id,
          label: staff.fullName,
        })),
    [staffOptions, clinicId]
  )

  const advisorOptions = useMemo<FormSelectOption[]>(
    () =>
      staffOptions
        .filter((staff: StaffOption) => staff.role === "ADVISOR")
        .filter((staff) => matchesClinic(staff, clinicId))
        .map((staff: StaffOption) => ({
          value: staff.id,
          label: staff.fullName,
        })),
    [staffOptions, clinicId]
  )

  const receptionistOptions = useMemo<FormSelectOption[]>(
    () =>
      staffOptions
        .filter((staff: StaffOption) => staff.role === "STAFF")
        .filter((staff) => matchesClinic(staff, clinicId))
        .map((staff: StaffOption) => ({
          value: staff.id,
          label: staff.fullName,
        })),
    [staffOptions, clinicId]
  )

  /** Mọi nhân sự active thuộc cơ sở (không lọc role). */
  const clinicStaffOptions = useMemo<FormSelectOption[]>(
    () =>
      staffOptions
        .filter((staff) => matchesClinic(staff, clinicId))
        .map((staff: StaffOption) => ({
          value: staff.id,
          label: staff.fullName,
        })),
    [staffOptions, clinicId]
  )

  const staffAtClinic = useMemo(
    () => staffOptions.filter((staff) => matchesClinic(staff, clinicId)),
    [staffOptions, clinicId]
  )

  return {
    staffOptions,
    staffAtClinic,
    doctorOptions,
    assistantOptions,
    advisorOptions,
    clinicStaffOptions,
    receptionistOptions,
    isLoading,
  }
}
