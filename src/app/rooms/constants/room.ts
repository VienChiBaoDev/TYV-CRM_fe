import type { RoomDrawStyle, RoomOccupancyStatus } from "../types/room"

/** Nhãn trạng thái phòng; phòng tính theo giường dùng chữ "giường". */
export function getRoomStatusLabel(
  status: RoomOccupancyStatus,
  hasBeds: boolean
): string {
  if (status === "EMPTY") return "Trống"
  if (status === "FULL") return "Kín"
  return hasBeds ? "Còn giường" : "Còn chỗ"
}

/** Màu theo trạng thái: viền thẻ phòng và nhãn trạng thái. */
export const ROOM_STATUS_STYLE: Record<
  RoomOccupancyStatus,
  { card: string; badge: string; dot: string }
> = {
  EMPTY: {
    card: "border-emerald-200",
    badge: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  AVAILABLE: {
    card: "border-amber-200",
    badge: "bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },
  FULL: {
    card: "border-rose-200",
    badge: "bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
  },
}

/** Giá trị "không có bác sĩ phụ trách" trong ô chọn (Select không nhận chuỗi rỗng). */
export const NO_ROOM_DOCTOR_VALUE = "__none__"

/** Giá trị "chưa xếp tầng" trong ô chọn tầng. */
export const NO_FLOOR_VALUE = "__none__"

/** Nhóm "chưa xếp tầng" trên sơ đồ (phòng có `floor = null`). */
export const UNASSIGNED_FLOOR_LABEL = "Chưa xếp tầng"

export const ROOM_DRAW_STYLE_OPTIONS: {
  value: RoomDrawStyle
  label: string
  hint: string
}[] = [
  { value: "BED", label: "Giường", hint: "Phòng nghỉ, điều trị, thủ thuật" },
  { value: "DESK", label: "Bàn khám", hint: "Bàn + ghế BS + ghế bệnh nhân" },
  { value: "CHAIR", label: "Ghế", hint: "Xông, truyền, phòng chờ" },
]

export const ROOM_DRAW_STYLE_LABEL: Record<RoomDrawStyle, string> = {
  BED: "Giường",
  DESK: "Bàn khám",
  CHAIR: "Ghế",
}

export const ROOM_MODE_LABEL = {
  beds: "Theo giường",
  capacity: "Theo sức chứa phòng",
} as const
