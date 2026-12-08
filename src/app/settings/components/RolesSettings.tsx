import { useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Plus } from "lucide-react"

import { ConfirmDialog } from "@/components/UiCustom/DialogConfirm"
import { DataTable } from "@/components/data-table/data-table"
import { Button } from "@/components/ui/button"
import { MODAL_MODE, type ModalModeType } from "@/constants/common"

import {
  useCreateRoleMutation,
  useDeleteRoleMutation,
  useUpdateRoleMutation,
} from "../hooks/use-role-mutations"
import { mapRoleFormValuesToPayload } from "../mappers/map-role"
import { roleListQueryOptions } from "../queries/role-query"
import type { RoleFormValues } from "../schemas/role-form"
import type { Role } from "../types/role"
import { RoleFormDialog } from "./RoleFormDialog"
import { createRoleTableColumns } from "./role-table-columns"

export function RolesSettings() {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogMode, setDialogMode] = useState<ModalModeType>(MODAL_MODE.ADD)
  const [editingRole, setEditingRole] = useState<Role | null>(null)
  const [roleToDelete, setRoleToDelete] = useState<Role | null>(null)

  const { data: roles = [], isLoading } = useQuery(roleListQueryOptions())

  const createMutation = useCreateRoleMutation()
  const updateMutation = useUpdateRoleMutation()
  const deleteMutation = useDeleteRoleMutation()

  const columns = useMemo(
    () =>
      createRoleTableColumns({
        onEditRole: (role) => {
          setDialogMode(MODAL_MODE.EDIT)
          setEditingRole(role)
          setDialogOpen(true)
        },
        onDeleteRole: setRoleToDelete,
      }),
    []
  )

  const openAddDialog = () => {
    setDialogMode(MODAL_MODE.ADD)
    setEditingRole(null)
    setDialogOpen(true)
  }

  const handleSave = async (values: RoleFormValues): Promise<boolean> => {
    const payload = mapRoleFormValuesToPayload(values)
    try {
      if (dialogMode === MODAL_MODE.ADD) {
        await createMutation.mutateAsync(payload)
        return true
      }

      if (!editingRole) return false

      await updateMutation.mutateAsync({ id: editingRole.id, payload })
      return true
    } catch {
      return false
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-start justify-between gap-4">
        <p className="hidden max-w-xl text-sm text-muted-foreground md:block">
          Danh sách vai trò gán cho nhân sự. Mỗi vai trò thuộc một loại (Bác sĩ,
          Trợ lý, Nhân viên) để hệ thống biết ai được chọn làm bác sĩ, trợ lý.
          Quyền của vai trò áp cho mọi người giữ vai trò; từng tài khoản có thể
          được cấp thêm quyền riêng.
        </p>
        <Button type="button" onClick={openAddDialog}>
          <Plus data-icon="inline-start" />
          Thêm vai trò
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={roles}
        loading={isLoading}
        classNameTable="border-0 p-0 shadow-none"
      />

      <RoleFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        mode={dialogMode}
        role={editingRole}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={roleToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setRoleToDelete(null)
        }}
        title="Xóa vai trò"
        message={`Xóa vai trò "${roleToDelete?.name ?? ""}"?`}
        onConfirm={() => {
          if (!roleToDelete) return
          deleteMutation.mutate(roleToDelete.id, {
            onSuccess: () => setRoleToDelete(null),
          })
        }}
        loading={deleteMutation.isPending}
      />
    </div>
  )
}
