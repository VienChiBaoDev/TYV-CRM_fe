import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ConfirmDialog } from "@/components/UiCustom/DialogConfirm"
import { getApiErrorMessage } from "@/app/medical-records/mappers/map-visit-request"
import { StaffPermissionsField } from "@/app/settings/StaffPermissionsField"
import {
  ALL_PERMISSION_CODES,
  getRoleDefaultPermissions,
  type PermissionCode,
} from "@/constants/permissions"
import { ROLE_LABEL, type StaffRole } from "@/interfaces/auth"
import { roleKeys, roleListQueryOptions } from "@/queries/role-query"
import {
  createRole,
  deleteRole,
  updateRole,
  type Role,
  type RolePayload,
} from "@/services/roleService"

/** Loại được chọn cho vai trò tự tạo. Quản trị viên chỉ có vai trò hệ thống. */
const CUSTOM_ROLE_TYPES: StaffRole[] = ["DOCTOR", "ASSISTANT", "STAFF"]

function getDeleteBlockReason(role: Role): string | null {
  if (role.isSystem) return "Không thể xoá vai trò hệ thống"
  if (role.staffCount > 0) {
    return `Vai trò đang được gán cho ${role.staffCount} nhân sự`
  }
  return null
}

export default function RolesSettings() {
  const queryClient = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Role | null>(null)
  const [deleting, setDeleting] = useState<Role | null>(null)

  const { data: roles = [], isLoading } = useQuery(roleListQueryOptions())

  // Tên vai trò hiện ở bảng nhân sự và ở Sidebar (auth/me).
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: roleKeys.all })
    queryClient.invalidateQueries({ queryKey: ["staff"] })
    queryClient.invalidateQueries({ queryKey: ["auth", "me"] })
  }

  const deleteMutation = useMutation({
    mutationFn: deleteRole,
    onSuccess: () => {
      toast.success("Đã xoá vai trò")
      setDeleting(null)
      invalidate()
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  })

  return (
    <div>
      <div className="mb-4 flex items-start justify-between">
        <p className="hidden max-w-xl text-sm text-slate-500 md:block">
          Danh sách vai trò gán cho nhân sự. Mỗi vai trò thuộc một loại (Bác sĩ,
          Trợ lý, Nhân viên) để hệ thống biết ai được chọn làm bác sĩ, trợ lý.
          Quyền của vai trò áp cho mọi người giữ vai trò; từng tài khoản có thể
          được cấp thêm quyền riêng.
        </p>
        <Button
          onClick={() => {
            setEditing(null)
            setDialogOpen(true)
          }}
          className="shrink-0 bg-primary hover:bg-primary/80"
        >
          <Plus className="h-4 w-4" /> Thêm vai trò
        </Button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-[#f8fbfb] text-xs font-semibold text-slate-700 uppercase">
            <tr>
              <th className="px-4 py-3">Tên vai trò</th>
              <th className="px-4 py-3">Loại</th>
              <th className="px-4 py-3">Mô tả</th>
              <th className="px-4 py-3">Quyền</th>
              <th className="px-4 py-3">Số nhân sự</th>
              <th className="px-4 py-3 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-slate-400"
                >
                  Đang tải...
                </td>
              </tr>
            ) : roles.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-slate-400"
                >
                  Chưa có vai trò nào
                </td>
              </tr>
            ) : (
              roles.map((role) => {
                const deleteBlockReason = getDeleteBlockReason(role)
                return (
                  <tr
                    key={role.id}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td className="px-4 py-3 font-medium text-slate-700">
                      {role.name}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {ROLE_LABEL[role.type]}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {role.description || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                        {role.permissionCodes.length}/
                        {ALL_PERMISSION_CODES.length}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {role.staffCount}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(role)
                            setDialogOpen(true)
                          }}
                          title="Sửa"
                          className="rounded-md p-1.5 text-slate-500 hover:bg-emerald-50 hover:text-emerald-700"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(role)}
                          disabled={deleteBlockReason !== null}
                          title={deleteBlockReason ?? "Xóa"}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      <RoleFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editing={editing}
        onSaved={() => {
          setDialogOpen(false)
          invalidate()
        }}
      />

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null)
        }}
        message={`Xóa vai trò "${deleting?.name ?? ""}"?`}
        onConfirm={() => {
          if (deleting) deleteMutation.mutate(deleting.id)
        }}
        loading={deleteMutation.isPending}
      />
    </div>
  )
}

interface FormState {
  name: string
  description: string
  type: StaffRole
  permissionCodes: PermissionCode[]
}

function buildInitialForm(editing: Role | null): FormState {
  const type = editing?.type ?? "STAFF"
  return {
    name: editing?.name ?? "",
    description: editing?.description ?? "",
    type,
    permissionCodes:
      editing?.permissionCodes ?? getRoleDefaultPermissions(type),
  }
}

function RoleFormDialog({
  open,
  onOpenChange,
  editing,
  onSaved,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  editing: Role | null
  onSaved: () => void
}) {
  const isEdit = Boolean(editing)
  const [form, setForm] = useState<FormState>(() => buildInitialForm(editing))
  const [syncedId, setSyncedId] = useState<string | null>(editing?.id ?? null)
  if (open && syncedId !== (editing?.id ?? null)) {
    setSyncedId(editing?.id ?? null)
    setForm(buildInitialForm(editing))
  }

  // Vai trò hệ thống, hoặc vai trò đang có nhân sự, không đổi được loại.
  const typeLockedReason = editing?.isSystem
    ? "Vai trò hệ thống không đổi được loại"
    : editing && editing.staffCount > 0
      ? `Đang gán cho ${editing.staffCount} nhân sự nên không đổi được loại`
      : null

  const mutation = useMutation({
    mutationFn: async () => {
      const payload: RolePayload = {
        name: form.name.trim(),
        description: form.description.trim(),
        type: form.type,
        // Loại ADMIN luôn toàn quyền: không gửi danh sách.
        ...(form.type === "ADMIN"
          ? {}
          : { permissionCodes: form.permissionCodes }),
      }
      return isEdit && editing
        ? updateRole(editing.id, payload)
        : createRole(payload)
    },
    onSuccess: () => {
      toast.success(isEdit ? "Đã cập nhật vai trò" : "Đã thêm vai trò")
      onSaved()
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  })

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    mutation.mutate()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Sửa vai trò" : "Thêm vai trò"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="roleName">Tên vai trò</Label>
            <Input
              id="roleName"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="eg. Lễ tân"
              maxLength={100}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label>Loại</Label>
            {typeLockedReason ? (
              <>
                <p className="rounded-md border border-gray-200 px-3 py-2 text-sm text-slate-500">
                  {ROLE_LABEL[form.type]}
                </p>
                <p className="text-xs text-slate-400">{typeLockedReason}</p>
              </>
            ) : (
              <>
                <Select
                  value={form.type}
                  onValueChange={(value) => {
                    const type = value as StaffRole
                    // Đổi loại: tick lại theo bộ mặc định của loại mới.
                    setForm({
                      ...form,
                      type,
                      permissionCodes: getRoleDefaultPermissions(type),
                    })
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CUSTOM_ROLE_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>
                        {ROLE_LABEL[type]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-slate-400">
                  Loại Bác sĩ hiện trong danh sách chọn bác sĩ, loại Trợ lý hiện
                  trong danh sách chọn trợ lý. Đổi loại sẽ tick lại quyền theo
                  mặc định của loại đó.
                </p>
              </>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="roleDescription">Mô tả</Label>
            <Input
              id="roleDescription"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="eg. Đón khách, đặt lịch hẹn"
              maxLength={500}
            />
          </div>

          <StaffPermissionsField
            role={form.type}
            value={form.permissionCodes}
            onChange={(permissionCodes) =>
              setForm((prev) => ({ ...prev, permissionCodes }))
            }
          />

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={mutation.isPending}
              className="bg-primary hover:bg-primary/80"
            >
              {mutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Lưu"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
