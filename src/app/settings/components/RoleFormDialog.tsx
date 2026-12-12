import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect } from "react"
import { useForm, useWatch } from "react-hook-form"

import { FormInput } from "@/components/FieldCustom/FormInput"
import { FormSelect } from "@/components/FieldCustom/FormSelect"
import { DialogCommon } from "@/components/UiCustom/DialogCommon"
import { Form, FormField, FormItem, FormMessage } from "@/components/ui/form"
import { MODAL_MODE, type ModalModeType } from "@/constants/common"
import { getDefaultDashboardWidgets } from "@/constants/dashboard-widgets"
import { getRoleDefaultPermissions } from "@/constants/permissions"
import { ROLE_LABEL, type StaffRole } from "@/interfaces/auth"

import {
  roleFormDefaultValues,
  roleFormSchema,
  type RoleFormInput,
  type RoleFormValues,
} from "../schemas/role-form"
import type { Role } from "../types/role"
import { mapRoleToFormValues } from "../utils/role-form"
import { DashboardWidgetsField } from "./DashboardWidgetsField"
import { StaffPermissionsField } from "./StaffPermissionsField"

/** Loại được chọn cho vai trò tự tạo. Quản trị viên chỉ có vai trò hệ thống. */
const ROLE_TYPE_OPTIONS = [
  { value: "DOCTOR", label: ROLE_LABEL.DOCTOR },
  { value: "ASSISTANT", label: ROLE_LABEL.ASSISTANT },
  { value: "STAFF", label: ROLE_LABEL.STAFF },
  { value: "MANAGER", label: ROLE_LABEL.MANAGER },
  { value: "ADVISOR", label: ROLE_LABEL.ADVISOR },
  { value: "PHARMACIST", label: ROLE_LABEL.PHARMACIST },
  { value: "ACCOUNTANT", label: ROLE_LABEL.ACCOUNTANT },
] as const

const TYPE_DESCRIPTION =
  "Loại Bác sĩ hiện trong danh sách chọn bác sĩ, loại Trợ lý hiện trong danh sách chọn trợ lý. Loại Cố vấn y khoa hiện trong danh sách chọn cố vấn. Đổi loại sẽ tick lại quyền và ô dashboard theo mặc định của loại đó."

// Vai trò hệ thống, hoặc vai trò đang có nhân sự, không đổi được loại.
function getTypeLockedReason(role: Role | null): string | null {
  if (!role) return null
  if (role.isSystem) return "Vai trò hệ thống không đổi được loại"
  if (role.staffCount > 0) {
    return `Đang gán cho ${role.staffCount} nhân sự nên không đổi được loại`
  }
  return null
}

interface RoleFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: ModalModeType
  role: Role | null
  onSave: (values: RoleFormValues) => Promise<boolean>
}

export function RoleFormDialog({
  open,
  onOpenChange,
  mode,
  role,
  onSave,
}: RoleFormDialogProps) {
  const form = useForm<RoleFormInput, unknown, RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: roleFormDefaultValues,
  })
  const type = useWatch({ control: form.control, name: "type" })
  // Ô dashboard bị mờ theo quyền đang chọn, nên theo dõi quyền ngay trên form.
  const permissionCodes = useWatch({
    control: form.control,
    name: "permissionCodes",
  })

  useEffect(() => {
    if (!open) return

    if (mode === MODAL_MODE.EDIT && role) {
      form.reset(mapRoleToFormValues(role))
      return
    }

    form.reset(roleFormDefaultValues)
  }, [open, mode, role, form])

  const typeLockedReason =
    mode === MODAL_MODE.EDIT ? getTypeLockedReason(role) : null
  // Khi khoá chỉ hiện loại hiện tại (vai trò hệ thống có thể là ADMIN).
  const typeOptions = typeLockedReason
    ? [{ value: type, label: ROLE_LABEL[type] }]
    : ROLE_TYPE_OPTIONS

  const handleSave = form.handleSubmit(async (values) => {
    const isSaved = await onSave(values)
    if (isSaved) {
      onOpenChange(false)
    }
  })

  return (
    <DialogCommon
      open={open}
      onOpenChange={onOpenChange}
      title={mode === MODAL_MODE.ADD ? "Thêm vai trò" : "Sửa vai trò"}
      onSubmit={handleSave}
      loading={form.formState.isSubmitting}
      submitText={mode === MODAL_MODE.ADD ? "Thêm mới" : "Lưu"}
      contentClassName="max-h-[90vh] overflow-y-auto sm:max-w-2xl"
    >
      <Form {...form}>
        <div className="flex flex-col gap-4">
          <FormInput
            control={form.control}
            name="name"
            label="Tên vai trò"
            placeholder="VD: Lễ tân"
            required
          />

          <FormSelect
            control={form.control}
            name="type"
            label="Loại"
            options={typeOptions}
            disabled={typeLockedReason !== null}
            description={typeLockedReason ?? TYPE_DESCRIPTION}
            onValueChange={(value) => {
              // Đổi loại: tick lại quyền và ô dashboard theo mặc định của loại mới.
              const nextType = value as StaffRole
              form.setValue(
                "permissionCodes",
                getRoleDefaultPermissions(nextType)
              )
              form.setValue(
                "dashboardWidgets",
                getDefaultDashboardWidgets(nextType)
              )
            }}
            required
          />

          <FormInput
            control={form.control}
            name="description"
            label="Mô tả"
            placeholder="VD: Đón khách, đặt lịch hẹn"
          />

          <FormField
            control={form.control}
            name="permissionCodes"
            render={({ field }) => (
              <FormItem>
                <StaffPermissionsField
                  role={type}
                  value={field.value}
                  onChange={field.onChange}
                />
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="dashboardWidgets"
            render={({ field }) => (
              <FormItem>
                <DashboardWidgetsField
                  roleType={type}
                  value={field.value}
                  permissionCodes={permissionCodes}
                  onChange={field.onChange}
                />
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </Form>
    </DialogCommon>
  )
}
