import { differenceInSeconds } from "date-fns"

import { formatDatetimeVi } from "@/lib/date-vi"

import type { RoomBoardItem, RoomFloorRef, RoomOccupant } from "../types/room"

/** Một chỗ trên sơ đồ: giường thật (phòng theo giường) hoặc "Chỗ n" (phòng theo sức chứa). */
export interface PlanSlot {
  key: string
  label: string
  number: number
  occupant: RoomOccupant | null
}

/**
 * Chỗ để vẽ trong phòng. Phòng theo giường: mỗi giường một chỗ, bệnh nhân khớp theo `bedId`.
 * Phòng theo sức chứa: tự sinh "Chỗ 1…N", xếp bệnh nhân lần lượt.
 * `unplaced`: bệnh nhân không khớp chỗ nào (dữ liệu lệch) — vẫn hiện để không "mất" người.
 */
export function buildPlanSlots(room: RoomBoardItem): {
  slots: PlanSlot[]
  unplaced: RoomOccupant[]
} {
  if (room.roomType.hasBeds) {
    const byBed = new Map(
      room.occupants.flatMap((occupant) =>
        occupant.bedId ? [[occupant.bedId, occupant] as const] : []
      )
    )
    const bedIds = new Set(room.beds.map((bed) => bed.id))
    return {
      slots: room.beds.map((bed, index) => ({
        key: bed.id,
        label: bed.name,
        number: index + 1,
        occupant: byBed.get(bed.id) ?? null,
      })),
      unplaced: room.occupants.filter(
        (occupant) => !occupant.bedId || !bedIds.has(occupant.bedId)
      ),
    }
  }

  return {
    slots: Array.from({ length: room.capacity }, (_, index) => ({
      key: `slot-${index}`,
      label: `Chỗ ${index + 1}`,
      number: index + 1,
      occupant: room.occupants[index] ?? null,
    })),
    unplaced: room.occupants.slice(room.capacity),
  }
}

function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}

/** "Đặng Quốc Huy" → "Đặng Q. Huy": vừa chiếc giường nhỏ; tên đầy đủ nằm trong tooltip. */
export function shortenPersonName(fullName: string, max = 12): string {
  const words = fullName.trim().split(/\s+/).filter(Boolean)
  if (words.length <= 2) return truncate(words.join(" "), max)
  const middle = words
    .slice(1, -1)
    .map((word) => `${word.charAt(0)}.`)
    .join(" ")
  return truncate(`${words[0]} ${middle} ${words.at(-1)}`, max)
}

/** Bỏ tiền tố "Bác sĩ"/"BS" có sẵn trong tên rồi thêm "BS " ngắn gọn. */
export function shortDoctorName(name: string | null, max = 14): string {
  if (!name) return "Chưa phân công"
  const bare = name.replace(/^\s*(bác sĩ|bs\.?)\s+/i, "").trim()
  return truncate(`BS ${bare}`, max)
}

/**
 * Thời gian đã ở phòng: dưới 1 giờ hiện phút/giây ("25p 08s"), từ 1 giờ hiện giờ/phút ("1g 05p").
 * Viết tắt để vừa khoảng cách giữa hai ghế. Đồng hồ máy chậm hơn server thì tính từ 0, không ra số âm.
 */
export function formatStayDuration(enteredAt: string, now: Date): string {
  const seconds = Math.max(0, differenceInSeconds(now, new Date(enteredAt)))
  const minutes = Math.floor(seconds / 60)
  const pad = (value: number) => String(value).padStart(2, "0")
  if (minutes < 60) return `${minutes}p ${pad(seconds % 60)}s`
  return `${Math.floor(minutes / 60)}g ${pad(minutes % 60)}p`
}

/** Nội dung tooltip (`<title>`) của một chỗ có người. */
export function buildOccupantTooltip(slot: PlanSlot): string {
  const occupant = slot.occupant
  if (!occupant) return `${slot.label} · trống`
  const others = occupant.assignedDoctorNames.filter(
    (name) => name !== occupant.doctorName
  )
  return [
    `${slot.label} · ${occupant.patient.fullName} (${occupant.patient.patientCode})`,
    `BS khám: ${occupant.doctorName ?? "Chưa phân công"}`,
    others.length > 0 ? `BS phụ trách: ${others.join(", ")}` : null,
    `Hẹn lúc: ${formatDatetimeVi(occupant.scheduledAt)}`,
    `Vào phòng lúc: ${formatDatetimeVi(occupant.roomEnteredAt)}`,
  ]
    .filter(Boolean)
    .join("\n")
}

export interface FloorGroup {
  key: string
  /** null = nhóm "Chưa xếp tầng". */
  floor: RoomFloorRef | null
  rooms: RoomBoardItem[]
}

/** Nhóm phòng theo tầng: tầng cao lên trên (như mặt cắt toà nhà), chưa xếp tầng xuống cuối. */
export function groupRoomsByFloor(
  rooms: readonly RoomBoardItem[]
): FloorGroup[] {
  const groups = new Map<string, FloorGroup>()
  for (const room of rooms) {
    const key = room.floor?.id ?? "unassigned"
    const group = groups.get(key) ?? { key, floor: room.floor, rooms: [] }
    group.rooms.push(room)
    groups.set(key, group)
  }
  return [...groups.values()].sort((a, b) => {
    if (!a.floor) return 1
    if (!b.floor) return -1
    return (
      b.floor.sortOrder - a.floor.sortOrder ||
      a.floor.name.localeCompare(b.floor.name, "vi")
    )
  })
}

export interface CapacitySummary {
  bedTotal: number
  bedFree: number
  seatTotal: number
  seatFree: number
  occupied: number
  capacity: number
}

/** Tổng giường/chỗ và số còn trống của một nhóm phòng. */
export function summarizeCapacity(
  rooms: readonly RoomBoardItem[]
): CapacitySummary {
  return rooms.reduce<CapacitySummary>(
    (sum, room) => {
      const free = Math.max(room.capacity - room.occupiedCount, 0)
      if (room.roomType.hasBeds) {
        sum.bedTotal += room.capacity
        sum.bedFree += free
      } else {
        sum.seatTotal += room.capacity
        sum.seatFree += free
      }
      sum.occupied += room.occupiedCount
      sum.capacity += room.capacity
      return sum
    },
    {
      bedTotal: 0,
      bedFree: 0,
      seatTotal: 0,
      seatFree: 0,
      occupied: 0,
      capacity: 0,
    }
  )
}

/** "5/9 giường trống · 2/7 chỗ trống" (bỏ phần không có). */
export function formatCapacitySummary(summary: CapacitySummary): string {
  const parts = [
    summary.bedTotal > 0
      ? `${summary.bedFree}/${summary.bedTotal} giường trống`
      : null,
    summary.seatTotal > 0
      ? `${summary.seatFree}/${summary.seatTotal} chỗ trống`
      : null,
  ].filter(Boolean)
  return parts.length > 0 ? parts.join(" · ") : "Chưa có chỗ nào"
}

/** Màu thanh mức kín: tô theo áp lực (xanh → cam → đỏ), không theo danh mục. */
export function getPressureColor(occupied: number, capacity: number): string {
  if (capacity <= 0 || occupied <= 0) return "bg-green-500"
  const ratio = occupied / capacity
  if (ratio >= 1) return "bg-rose-500"
  if (ratio >= 0.5) return "bg-amber-500"
  return "bg-green-500"
}
