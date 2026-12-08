import type { ColumnDef } from "@tanstack/react-table"
import { Pencil, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ALL_PERMISSION_CODES } from "@/constants/permissions"
import { ROLE_LABEL } from "@/interfaces/auth"

import type { Role } from "../types/role"

interface RoleTableColumnsOptions {
  onEditRole: (role: Role) => void
  onDeleteRole: (role: Role) => void
}

function getDeleteBlockReason(role: Role): string | null {
  if (role.isSystem) return "Không thể xoá vai trò hệ thống"
  if (role.staffCount > 0) {
    return `Vai trò đang được gán cho ${role.staffCount} nhân sự`
  }
  return null
}

export function createRoleTableColumns({
  onEditRole,
  onDeleteRole,
}: RoleTableColumnsOptions): ColumnDef<Role>[] {
  return [
    {
      accessorKey: "name",
      header: "Tên vai trò",
      cell: ({ row }) => (
        <span className="font-medium">{row.original.name}</span>
      ),
    },
    {
      accessorKey: "type",
      header: "Loại",
      cell: ({ row }) => ROLE_LABEL[row.original.type],
    },
    {
      accessorKey: "description",
      header: "Mô tả",
      cell: ({ row }) => (
        <span className="block max-w-xs whitespace-normal text-muted-foreground">
          {row.original.description || "—"}
        </span>
      ),
    },
    {
      id: "permissions",
      header: "Quyền",
      cell: ({ row }) => (
        <Badge variant="secondary">
          {row.original.permissionCodes.length}/{ALL_PERMISSION_CODES.length}
        </Badge>
      ),
    },
    {
      accessorKey: "staffCount",
      header: "Số nhân sự",
    },
    {
      id: "actions",
      header: () => <div className="text-right">Hành động</div>,
      cell: ({ row }) => {
        const role = row.original
        const deleteBlockReason = getDeleteBlockReason(role)

        return (
          <div className="flex items-center justify-end gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              title="Sửa"
              aria-label={`Sửa vai trò ${role.name}`}
              onClick={() => onEditRole(role)}
            >
              <Pencil />
            </Button>
            {/* Button disabled có pointer-events-none: đặt title ở span bọc ngoài để hover vẫn thấy lý do. */}
            <span title={deleteBlockReason ?? "Xóa"}>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Xóa vai trò ${role.name}`}
                disabled={deleteBlockReason !== null}
                onClick={() => onDeleteRole(role)}
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 />
              </Button>
            </span>
          </div>
        )
      },
    },
  ]
}
