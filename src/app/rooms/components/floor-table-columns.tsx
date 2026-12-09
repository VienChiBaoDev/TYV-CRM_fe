import type { ColumnDef } from "@tanstack/react-table"
import { Pencil, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"

import type { Floor } from "../types/room"

interface FloorTableColumnsOptions {
  onEdit: (floor: Floor) => void
  onDelete: (floor: Floor) => void
}

export function createFloorTableColumns({
  onEdit,
  onDelete,
}: FloorTableColumnsOptions): ColumnDef<Floor>[] {
  return [
    {
      accessorKey: "name",
      header: "Tầng",
      cell: ({ row }) => (
        <span className="font-medium">{row.original.name}</span>
      ),
    },
    {
      accessorKey: "sortOrder",
      header: "Thứ tự",
    },
    {
      accessorKey: "roomCount",
      header: "Số phòng",
    },
    {
      id: "actions",
      header: () => <div className="text-right">Hành động</div>,
      cell: ({ row }) => {
        const floor = row.original
        return (
          <div className="flex items-center justify-end gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              title="Sửa"
              aria-label={`Sửa ${floor.name}`}
              onClick={() => onEdit(floor)}
            >
              <Pencil />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              title="Xóa"
              aria-label={`Xóa ${floor.name}`}
              onClick={() => onDelete(floor)}
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 />
            </Button>
          </div>
        )
      },
    },
  ]
}
