import { useMemo, useState } from "react"
import { Navigate } from "react-router-dom"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { isAxiosError } from "axios"
import {
  Building2,
  Landmark,
  Loader2,
  Pencil,
  Pill,
  Plus,
  ShieldCheck,
  Trash2,
  UserCog,
} from "lucide-react"
import { toast } from "sonner"

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import BankAccountsSettings from "../BankAccountsSettings"
import ClinicsSettings from "../ClinicsSettings"
import { DoctorColorField } from "./DoctorColorField"
import { ProcessingFeesSettings } from "./ProcessingFeesSettings"
import { RolesSettings } from "./RolesSettings"
import { StaffPermissionsField } from "./StaffPermissionsField"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  ALL_PERMISSION_CODES,
  PERMISSIONS,
  isPermissionCode,
  type PermissionCode,
} from "@/constants/permissions"
import { urlPaths } from "@/constants/urlPaths"
import {
  type CreateStaffPayload,
  type Staff,
  type StaffRole,
  type UpdateStaffPayload,
} from "@/interfaces/auth"
import { userHasAnyPermission } from "@/lib/permissions"
import { cn } from "@/lib/utils"
import { clinicOptionsQueryOptions } from "@/queries/clinic-query"
import { roleKeys, roleOptionsQueryOptions } from "../queries/role-query"
import type { RoleOption } from "../types/role"
import {
  findDoctorUsingColor,
  type UsedDoctorColor,
} from "../utils/doctor-color"
import {
  createStaff,
  deleteStaff,
  fetchStaffList,
  updateStaff,
} from "@/services/staffService"
import { useAuthStore } from "@/stores/auth-store"

const staffKeys = { all: ["staff"] as const }

function formatStaffClinics(
  staff: Staff,
  clinicOptions: { id: string; name: string }[]
): string {
  if (staff.role === "ADMIN") return "Tất cả cơ sở"
  if (staff.clinicIds?.length === 0) return "—"
  return (staff.clinicIds ?? [])
    .map((id) => clinicOptions.find((clinic) => clinic.id === id)?.name ?? id)
    .join(", ")
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (isAxiosError(err)) {
    const message = err.response?.data?.message
    if (Array.isArray(message)) return message[0]
    if (typeof message === "string") return message
  }
  return fallback
}

export default function SettingsPage() {
  const currentUser = useAuthStore((state) => state.user)
  const queryClient = useQueryClient()

  const canStaff = userHasAnyPermission(currentUser, [
    PERMISSIONS.SETTINGS_STAFF,
  ])
  const canClinics = userHasAnyPermission(currentUser, [
    PERMISSIONS.SETTINGS_CLINICS,
  ])
  const canBanks = userHasAnyPermission(currentUser, [
    PERMISSIONS.SETTINGS_BANKS,
  ])
  const canRoles = userHasAnyPermission(currentUser, [
    PERMISSIONS.SETTINGS_ROLES,
  ])
  const canProcessingFees = userHasAnyPermission(currentUser, [
    PERMISSIONS.SETTINGS_PROCESSING_FEES,
  ])
  const defaultTab = canStaff
    ? "staff"
    : canRoles
      ? "roles"
      : canClinics
        ? "clinics"
        : canBanks
          ? "bank-accounts"
          : "processing-fees"

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Staff | null>(null)

  const { data: staffList = [], isLoading } = useQuery({
    queryKey: staffKeys.all,
    queryFn: fetchStaffList,
    enabled: canStaff,
  })

  const { data: clinicOptions = [] } = useQuery({
    ...clinicOptionsQueryOptions(),
    enabled: canStaff,
  })

  const { data: roleOptions = [] } = useQuery(roleOptionsQueryOptions(canStaff))

  const doctorColors = useMemo(
    () =>
      staffList.flatMap((staff) =>
        staff.role === "DOCTOR" && staff.color
          ? [
              {
                staffId: staff.id,
                color: staff.color,
                fullName: staff.fullName,
              },
            ]
          : []
      ),
    [staffList]
  )

  const deleteMutation = useMutation({
    mutationFn: deleteStaff,
    onSuccess: () => {
      toast.success("Đã xóa tài khoản")
      queryClient.invalidateQueries({ queryKey: staffKeys.all })
      queryClient.invalidateQueries({ queryKey: roleKeys.all })
    },
    onError: (err) => toast.error(getErrorMessage(err, "Xóa thất bại")),
  })

  // Cần ít nhất một quyền settings:* (hoặc ADMIN).
  if (
    currentUser &&
    !userHasAnyPermission(currentUser, [
      PERMISSIONS.SETTINGS_STAFF,
      PERMISSIONS.SETTINGS_CLINICS,
      PERMISSIONS.SETTINGS_BANKS,
      PERMISSIONS.SETTINGS_ROLES,
      PERMISSIONS.SETTINGS_PROCESSING_FEES,
    ])
  ) {
    return <Navigate to={urlPaths.medicalRecordList} replace />
  }

  function openCreate() {
    setEditing(null)
    setDialogOpen(true)
  }

  function openEdit(staff: Staff) {
    setEditing(staff)
    setDialogOpen(true)
  }

  function handleDelete(staff: Staff) {
    if (window.confirm(`Xóa tài khoản "${staff.fullName}" (${staff.email})?`)) {
      deleteMutation.mutate(staff.id)
    }
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-white p-6">
      <h1 className="mb-4 text-lg font-bold text-slate-800">Cài đặt</h1>

      <Tabs defaultValue={defaultTab}>
        <TabsList className="mb-4">
          {canStaff ? (
            <TabsTrigger value="staff" className="gap-1.5">
              <UserCog className="h-4 w-4" /> Tài khoản nhân sự
            </TabsTrigger>
          ) : null}
          {canRoles ? (
            <TabsTrigger value="roles" className="gap-1.5">
              <ShieldCheck className="h-4 w-4" /> Vai trò
            </TabsTrigger>
          ) : null}
          {canClinics ? (
            <TabsTrigger value="clinics" className="gap-1.5">
              <Building2 className="h-4 w-4" /> Cơ sở
            </TabsTrigger>
          ) : null}
          {canBanks ? (
            <TabsTrigger value="bank-accounts" className="gap-1.5">
              <Landmark className="h-4 w-4" /> Tài khoản ngân hàng
            </TabsTrigger>
          ) : null}
          {canProcessingFees ? (
            <TabsTrigger value="processing-fees" className="gap-1.5">
              <Pill className="h-4 w-4" /> Chi phí xử lý thuốc
            </TabsTrigger>
          ) : null}
        </TabsList>

        {canRoles ? (
          <TabsContent value="roles">
            <RolesSettings />
          </TabsContent>
        ) : null}

        {canClinics ? (
          <TabsContent value="clinics">
            <ClinicsSettings />
          </TabsContent>
        ) : null}

        {canBanks ? (
          <TabsContent value="bank-accounts">
            <BankAccountsSettings />
          </TabsContent>
        ) : null}

        {canProcessingFees ? (
          <TabsContent value="processing-fees">
            <ProcessingFeesSettings />
          </TabsContent>
        ) : null}

        {canStaff ? (
          <TabsContent value="staff">
            <div className="mb-4 flex items-start justify-between">
              <p className="hidden max-w-xl text-sm text-slate-500 md:block">
                Thêm, sửa, xóa tài khoản. Chọn vai trò để lấy quyền mặc định,
                rồi tick thêm/bớt theo từng người.
              </p>
              <Button
                onClick={openCreate}
                className="shrink-0 bg-primary hover:bg-primary/80"
              >
                <Plus className="h-4 w-4" /> Thêm tài khoản
              </Button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 bg-[#f8fbfb] text-xs font-semibold text-slate-700 uppercase">
                  <tr>
                    <th className="px-4 py-3">Họ tên</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Vai trò</th>
                    <th className="px-4 py-3">Quyền</th>
                    <th className="px-4 py-3">Chi nhánh</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3 text-right">Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-10 text-center text-slate-400"
                      >
                        Đang tải...
                      </td>
                    </tr>
                  ) : staffList.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-10 text-center text-slate-400"
                      >
                        Chưa có tài khoản nào
                      </td>
                    </tr>
                  ) : (
                    staffList.map((staff) => (
                      <tr
                        key={staff.id}
                        className="border-b border-gray-100 hover:bg-gray-50"
                      >
                        <td className="px-4 py-3 font-medium text-slate-700">
                          {staff.role === "DOCTOR" && staff.color ? (
                            <span
                              className="mr-2 inline-block size-2.5 rounded-full align-middle"
                              style={{ backgroundColor: staff.color }}
                              title={`Màu trên lịch hẹn: ${staff.color}`}
                              aria-hidden
                            />
                          ) : null}
                          {staff.fullName}
                          {staff.id === currentUser?.id ? (
                            <span className="ml-2 text-[10px] text-emerald-600">
                              (Bạn)
                            </span>
                          ) : null}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {staff.email}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {staff.roleName}
                        </td>
                        <td className="px-4 py-3">
                          <PermissionCountBadge staff={staff} />
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {formatStaffClinics(staff, clinicOptions)}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={
                              staff.isActive
                                ? "rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700"
                                : "rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500"
                            }
                          >
                            {staff.isActive ? "Hoạt động" : "Đã khóa"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => openEdit(staff)}
                              title="Sửa"
                              className="rounded-md p-1.5 text-slate-500 hover:bg-emerald-50 hover:text-emerald-700"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(staff)}
                              disabled={staff.id === currentUser?.id}
                              title={
                                staff.id === currentUser?.id
                                  ? "Không thể xóa chính bạn"
                                  : "Xóa"
                              }
                              className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <StaffFormDialog
              open={dialogOpen}
              onOpenChange={setDialogOpen}
              editing={editing}
              clinicOptions={clinicOptions}
              roleOptions={roleOptions}
              doctorColors={doctorColors}
              onSaved={() => {
                setDialogOpen(false)
                queryClient.invalidateQueries({ queryKey: staffKeys.all })
                queryClient.invalidateQueries({ queryKey: roleKeys.all })
                queryClient.invalidateQueries({ queryKey: ["auth", "me"] })
                // Màu bác sĩ trên lịch hẹn lấy từ danh sách này.
                queryClient.invalidateQueries({
                  queryKey: ["staff", "options"],
                })
              }}
            />
          </TabsContent>
        ) : null}
      </Tabs>
    </div>
  )
}

function PermissionCountBadge({ staff }: { staff: Staff }) {
  const total = ALL_PERMISSION_CODES.length
  const count = staff.permissionCodes.filter(isPermissionCode).length
  const extraCount = staff.extraPermissionCodes.length

  return (
    <Badge
      variant="secondary"
      className={cn(extraCount > 0 && "bg-amber-50 text-amber-800")}
      title={
        extraCount > 0
          ? "Có quyền riêng ngoài quyền của vai trò"
          : "Theo quyền của vai trò"
      }
    >
      {count}/{total}
      {extraCount > 0 ? ` · +${extraCount} riêng` : ""}
    </Badge>
  )
}

interface FormState {
  fullName: string
  email: string
  password: string
  roleId: string
  /** Loại của vai trò đang chọn: dùng cho cơ sở và quyền toàn bộ của ADMIN. */
  role: StaffRole
  clinicIds: string[]
  isActive: boolean
  /** Quyền riêng cấp thêm; quyền của vai trò lấy từ roleOptions. */
  extraPermissionCodes: PermissionCode[]
  /** Màu bác sĩ trên lịch hẹn (#rrggbb); chuỗi rỗng khi chưa chọn. */
  color: string
}

function buildInitialForm(editing: Staff | null): FormState {
  const role = editing?.role ?? "STAFF"
  return {
    fullName: editing?.fullName ?? "",
    email: editing?.email ?? "",
    password: "",
    roleId: editing?.roleId ?? "",
    role,
    clinicIds: editing?.clinicIds ?? [],
    isActive: editing?.isActive ?? true,
    extraPermissionCodes: (editing?.extraPermissionCodes ?? []).filter(
      isPermissionCode
    ),
    color: editing?.color ?? "",
  }
}

function StaffFormDialog({
  open,
  onOpenChange,
  editing,
  clinicOptions,
  roleOptions,
  doctorColors,
  onSaved,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  editing: Staff | null
  clinicOptions: { id: string; name: string }[]
  roleOptions: RoleOption[]
  doctorColors: (UsedDoctorColor & { staffId: string })[]
  onSaved: () => void
}) {
  const isEdit = Boolean(editing)
  const [form, setForm] = useState<FormState>(() => buildInitialForm(editing))
  // Đồng bộ lại form mỗi khi mở dialog cho bản ghi khác nhau.
  const [syncedId, setSyncedId] = useState<string | null>(editing?.id ?? null)
  if (open && syncedId !== (editing?.id ?? null)) {
    setSyncedId(editing?.id ?? null)
    setForm(buildInitialForm(editing))
  }

  const rolePermissionCodes =
    roleOptions.find((role) => role.id === form.roleId)?.permissionCodes ?? []

  const isDoctor = form.role === "DOCTOR"
  const otherDoctorColors = doctorColors.filter(
    (item) => item.staffId !== editing?.id
  )

  const mutation = useMutation({
    mutationFn: async () => {
      const clinicIds = form.role === "ADMIN" ? [] : form.clinicIds
      // Gửi toàn bộ quyền muốn có; BE chỉ lưu phần vai trò chưa cấp.
      const permissionCodes = [
        ...new Set([...rolePermissionCodes, ...form.extraPermissionCodes]),
      ]
      // Chỉ bác sĩ có màu; vai trò khác BE tự bỏ màu.
      const color = isDoctor ? form.color : undefined

      if (isEdit && editing) {
        const payload: UpdateStaffPayload = {
          fullName: form.fullName,
          email: form.email,
          roleId: form.roleId,
          clinicIds,
          isActive: form.isActive,
          permissionCodes,
          color,
        }
        if (form.password.trim()) payload.password = form.password
        return updateStaff(editing.id, payload)
      }

      const payload: CreateStaffPayload = {
        fullName: form.fullName,
        email: form.email,
        password: form.password,
        roleId: form.roleId,
        clinicIds,
        isActive: form.isActive,
        permissionCodes,
        color,
      }
      return createStaff(payload)
    },
    onSuccess: () => {
      toast.success(isEdit ? "Đã cập nhật tài khoản" : "Đã tạo tài khoản")
      onSaved()
    },
    onError: (err) => toast.error(getErrorMessage(err, "Lưu thất bại")),
  })

  function toggleClinic(clinicId: string) {
    setForm((prev) => ({
      ...prev,
      clinicIds: prev.clinicIds.includes(clinicId)
        ? prev.clinicIds.filter((id) => id !== clinicId)
        : [...prev.clinicIds, clinicId],
    }))
  }

  function handleRoleChange(nextRoleId: string) {
    const nextRoleOption = roleOptions.find((role) => role.id === nextRoleId)
    if (!nextRoleOption) return
    const nextRole = nextRoleOption.type
    // Quyền của vai trò mới tự khoá sẵn; quyền riêng giữ nguyên (ADMIN thì bỏ, vì toàn quyền).
    setForm((prev) => ({
      ...prev,
      roleId: nextRoleId,
      role: nextRole,
      clinicIds: nextRole === "ADMIN" ? [] : prev.clinicIds,
      extraPermissionCodes:
        nextRole === "ADMIN" ? [] : prev.extraPermissionCodes,
    }))
  }

  const showClinicPicker = form.role !== "ADMIN"

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!form.roleId) {
      toast.error("Vui lòng chọn vai trò")
      return
    }
    if (
      form.role !== "ADMIN" &&
      rolePermissionCodes.length === 0 &&
      form.extraPermissionCodes.length === 0
    ) {
      toast.error("Vai trò chưa có quyền nào: chọn ít nhất một quyền riêng")
      return
    }
    if (isDoctor) {
      if (!form.color) {
        toast.error("Vui lòng chọn màu cho bác sĩ")
        return
      }
      const owner = findDoctorUsingColor(form.color, otherDoctorColors)
      if (owner) {
        toast.error(`Màu này đã dùng cho ${owner.fullName}, chọn màu khác`)
        return
      }
    }
    mutation.mutate()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
        <DialogHeader className="shrink-0 border-b border-gray-100 px-6 py-4">
          <DialogTitle>
            {isEdit ? "Sửa tài khoản" : "Thêm tài khoản"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-4">
            <div className="space-y-1.5">
              <Label htmlFor="fullName">Họ tên</Label>
              <Input
                id="fullName"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">
                Mật khẩu{" "}
                {isEdit ? (
                  <span className="text-xs font-normal text-slate-400">
                    (để trống nếu không đổi)
                  </span>
                ) : null}
              </Label>
              <Input
                id="password"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required={!isEdit}
                placeholder={isEdit ? "••••••" : ""}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Vai trò</Label>
                <Select value={form.roleId} onValueChange={handleRoleChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn vai trò" />
                  </SelectTrigger>
                  <SelectContent>
                    {roleOptions.map((role) => (
                      <SelectItem key={role.id} value={role.id}>
                        {role.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {showClinicPicker ? (
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Cơ sở được phép</Label>
                  <div className="max-h-36 space-y-2 overflow-y-auto rounded-md border border-gray-200 p-3">
                    {clinicOptions.length === 0 ? (
                      <p className="text-sm text-slate-400">Chưa có cơ sở</p>
                    ) : (
                      clinicOptions.map((clinic) => (
                        <label
                          key={clinic.id}
                          className="flex items-center gap-2 text-sm text-slate-700"
                        >
                          <input
                            type="checkbox"
                            checked={form.clinicIds.includes(clinic.id)}
                            onChange={() => toggleClinic(clinic.id)}
                            className="h-4 w-4 accent-emerald-600"
                          />
                          {clinic.name}
                        </label>
                      ))
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <Label>Cơ sở</Label>
                  <p className="rounded-md border border-gray-200 px-3 py-2 text-sm text-slate-500">
                    Quản trị viên truy cập mọi cơ sở
                  </p>
                </div>
              )}
            </div>

            {isDoctor ? (
              <DoctorColorField
                value={form.color}
                onChange={(color) => setForm((prev) => ({ ...prev, color }))}
                usedColors={otherDoctorColors}
              />
            ) : null}

            <StaffPermissionsField
              role={form.role}
              value={form.extraPermissionCodes}
              lockedCodes={rolePermissionCodes}
              onChange={(extraPermissionCodes) =>
                setForm((prev) => ({ ...prev, extraPermissionCodes }))
              }
              resetLabel="Bỏ quyền riêng"
              onReset={() =>
                setForm((prev) => ({ ...prev, extraPermissionCodes: [] }))
              }
            />

            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm({ ...form, isActive: e.target.checked })
                }
                className="h-4 w-4 accent-emerald-600"
              />
              Kích hoạt tài khoản
            </label>
          </div>

          <DialogFooter className="shrink-0 border-t border-gray-100 px-6 py-4">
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
