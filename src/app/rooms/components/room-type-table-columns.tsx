import type { ColumnDef } from "@tanstack/react-table"
import { Pencil, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"

import { ROOM_DRAW_STYLE_LABEL, ROOM_MODE_LABEL } from "../constants/room"
import type { RoomType } from "../types/room"

interface RoomTypeTableColumnsOptions {
  onEdit: (roomType: RoomType) => void
  onDelete: (roomType: RoomType) => void
}

export function createRoomTypeTableColumns({
  onEdit,
  onDelete,
}: RoomTypeTableColumnsOptions): ColumnDef<RoomType>[] {
  return [
    {
      accessorKey: "name",
      header: "Loại phòng",
      cell: ({ row }) => (
        <span className="font-medium">{row.original.name}</span>
      ),
    },
    {
      accessorKey: "hasBeds",
      header: "Cách tính",
      cell: ({ row }) =>
        row.original.hasBeds ? ROOM_MODE_LABEL.beds : ROOM_MODE_LABEL.capacity,
    },
    {
      accessorKey: "drawStyle",
      header: "Hình vẽ",
      cell: ({ row }) => ROOM_DRAW_STYLE_LABEL[row.original.drawStyle],
    },
    {
      accessorKey: "forAppointments",
      header: "Đặt lịch",
      cell: ({ row }) =>
        row.original.forAppointments ? (
          <span className="font-medium text-emerald-700">Có</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      accessorKey: "roomCount",
      header: "Số phòng",
    },
    {
      id: "actions",
      header: () => <div className="text-right">Hành động</div>,
      cell: ({ row }) => {
        const roomType = row.original
        const deleteBlockReason =
          roomType.roomCount > 0
            ? `Loại phòng đang được dùng cho ${roomType.roomCount} phòng`
            : null

        return (
          <div className="flex items-center justify-end gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              title="Sửa"
              aria-label={`Sửa loại phòng ${roomType.name}`}
              onClick={() => onEdit(roomType)}
            >
              <Pencil />
            </Button>
            {/* Button disabled có pointer-events-none: đặt title ở span bọc ngoài để hover vẫn thấy lý do. */}
            <span title={deleteBlockReason ?? "Xóa"}>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Xóa loại phòng ${roomType.name}`}
                disabled={deleteBlockReason !== null}
                onClick={() => onDelete(roomType)}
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
