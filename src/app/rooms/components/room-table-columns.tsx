import type { ColumnDef } from "@tanstack/react-table"
import { ArrowRightLeft, Pencil, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

import type { Room } from "../types/room"

interface RoomTableColumnsOptions {
  onEdit: (room: Room) => void
  onDelete: (room: Room) => void
  onMoveBed: (room: Room) => void
}

function getRoomCapacityLabel(room: Room): string {
  return room.roomType.hasBeds
    ? `${room.beds.length} giường`
    : `${room.capacity ?? 0} người`
}

export function createRoomTableColumns({
  onEdit,
  onDelete,
  onMoveBed,
}: RoomTableColumnsOptions): ColumnDef<Room>[] {
  return [
    {
      accessorKey: "name",
      header: "Tên phòng",
      cell: ({ row }) => (
        <span className="font-medium">{row.original.name}</span>
      ),
    },
    {
      id: "floor",
      header: "Tầng",
      cell: ({ row }) =>
        row.original.floor?.name ?? (
          <span className="text-muted-foreground">Chưa xếp tầng</span>
        ),
    },
    {
      id: "roomType",
      header: "Loại phòng",
      cell: ({ row }) => row.original.roomType.name,
    },
    {
      id: "capacity",
      header: "Sức chứa",
      cell: ({ row }) => getRoomCapacityLabel(row.original),
    },
    {
      accessorKey: "occupiedCount",
      header: "Đang ở",
    },
    {
      id: "doctor",
      header: "Bác sĩ phụ trách",
      cell: ({ row }) => row.original.doctor?.fullName ?? "—",
    },
    {
      accessorKey: "isActive",
      header: "Trạng thái",
      cell: ({ row }) =>
        row.original.isActive ? (
          <Badge variant="secondary">Đang sử dụng</Badge>
        ) : (
          <Badge variant="outline">Ngừng sử dụng</Badge>
        ),
    },
    {
      id: "actions",
      header: () => <div className="text-right">Hành động</div>,
      cell: ({ row }) => {
        const room = row.original
        const deleteBlockReason =
          room.occupiedCount > 0
            ? "Phòng đang có bệnh nhân, không thể xoá"
            : null

        return (
          <div className="flex items-center justify-end gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              title="Sửa"
              aria-label={`Sửa phòng ${room.name}`}
              onClick={() => onEdit(room)}
            >
              <Pencil />
            </Button>
            {room.roomType.hasBeds && room.beds.length > 0 ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                title="Chuyển giường sang phòng khác"
                aria-label={`Chuyển giường của ${room.name}`}
                onClick={() => onMoveBed(room)}
              >
                <ArrowRightLeft />
              </Button>
            ) : null}
            <span title={deleteBlockReason ?? "Xóa"}>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Xóa phòng ${room.name}`}
                disabled={deleteBlockReason !== null}
                onClick={() => onDelete(room)}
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
