/** Trạng thái phòng trên sơ đồ. Mirror BE: `room/room.rules.ts` (`ROOM_OCCUPANCY_STATUS`). */
export const ROOM_OCCUPANCY_STATUSES = ["EMPTY", "AVAILABLE", "FULL"] as const

export type RoomOccupancyStatus = (typeof ROOM_OCCUPANCY_STATUSES)[number]

/** Kiểu vẽ chỗ trên sơ đồ phòng. Mirror BE: enum Prisma `RoomDrawStyle`. */
export const ROOM_DRAW_STYLES = ["BED", "DESK", "CHAIR"] as const

export type RoomDrawStyle = (typeof ROOM_DRAW_STYLES)[number]

export interface RoomFloorRef {
  id: string
  name: string
  sortOrder: number
}

/** Tầng ở Cài đặt › Phòng. */
export interface Floor extends RoomFloorRef {
  clinicId: string
  roomCount: number
}

export interface FloorPayload {
  clinicId?: string
  name: string
  sortOrder: number
}

export interface MoveBedPayload {
  roomId: string
  name: string
}

export interface MoveBedResult {
  bedId: string
  fromRoomId: string
  toRoomId: string
  name: string
  /** Số lịch hẹn (đang nằm hoặc đã gán sẵn) đi theo giường. */
  movedAppointments: number
}

export interface RoomTypeRef {
  id: string
  name: string
  /** true = tính theo giường (mỗi giường 1 bệnh nhân). */
  hasBeds: boolean
  /** Kiểu vẽ chỗ trên sơ đồ phòng. */
  drawStyle: RoomDrawStyle
}

export interface RoomDoctorRef {
  id: string
  fullName: string
}

export interface RoomBed {
  id: string
  name: string
  /** Đang có bệnh nhân. */
  occupied: boolean
}

interface RoomOptionBed extends RoomBed {
  /** Có bệnh nhân đã tiếp nhận đang nằm trên giường. */
  hasPatient: boolean
}

/** Loại phòng ở Cài đặt › Phòng. */
export interface RoomType extends RoomTypeRef {
  /** Chọn được khi đặt lịch / tiếp nhận (vd. phòng khám). */
  forAppointments: boolean
  sortOrder: number
  /** Số phòng đang dùng loại này (mọi cơ sở). */
  roomCount: number
}

export interface RoomTypePayload {
  name: string
  hasBeds: boolean
  drawStyle: RoomDrawStyle
  forAppointments: boolean
}

/** Phòng ở Cài đặt › Phòng. */
export interface Room {
  id: string
  clinicId: string
  name: string
  /** Sức chứa đã cấu hình; null với loại tính theo giường. */
  capacity: number | null
  /** Hình vẽ riêng của phòng; null = theo loại phòng. */
  drawStyle: RoomDrawStyle | null
  note: string | null
  isActive: boolean
  sortOrder: number
  roomType: RoomTypeRef
  /** null = chưa xếp tầng. */
  floor: RoomFloorRef | null
  doctor: RoomDoctorRef | null
  beds: RoomBed[]
  occupiedCount: number
}

export interface RoomBedPayload {
  /** Có id = giường đã có (đổi tên), không có = giường mới. */
  id?: string
  name: string
}

export interface RoomPayload {
  clinicId?: string
  roomTypeId: string
  /** null = chưa xếp tầng. */
  floorId: string | null
  name: string
  capacity?: number
  /** null = theo loại phòng. */
  drawStyle: RoomDrawStyle | null
  doctorId: string | null
  note: string
  isActive: boolean
  beds?: RoomBedPayload[]
}

/** Phòng trong ô chọn của lịch hẹn. */
export interface RoomOption {
  id: string
  name: string
  roomTypeName: string
  floorName: string | null
  hasBeds: boolean
  /** Theo loại phòng: chọn được khi đặt lịch / tiếp nhận. */
  forAppointments: boolean
  /** Sức chứa thực: số giường, hoặc sức chứa phòng. */
  capacity: number
  /** Số người đang ở, hoặc số chỗ không còn chọn được khi tải kèm `RoomOptionsSlot`. */
  occupiedCount: number
  /** `occupied` cũng tính lịch chồng giờ khi tải kèm `RoomOptionsSlot`. */
  beds: RoomOptionBed[]
}

/** Khung giờ đang đặt lịch: ô chọn phòng tính chỗ theo lịch đã đặt chồng giờ. */
export interface RoomOptionsSlot {
  /** ISO */
  from: string
  /** ISO */
  to: string
  /** Lịch đang sửa: không tính chỗ của chính nó. */
  excludeAppointmentId?: string
}

export interface RoomOccupant {
  appointmentId: string
  bedId: string | null
  /** Giờ hẹn (ISO). */
  scheduledAt: string
  /** Bác sĩ của lịch hẹn. */
  doctorName: string | null
  patient: {
    id: string
    fullName: string
    patientCode: string
  }
  /** Bác sĩ được phân công phụ trách khách. */
  assignedDoctorNames: string[]
}

/** Một phòng trên sơ đồ phòng. */
export interface RoomBoardItem {
  id: string
  name: string
  /** Hình vẽ dùng để vẽ (BE đã tính: của phòng, rỗng thì theo loại). */
  drawStyle: RoomDrawStyle
  note: string | null
  roomType: RoomTypeRef
  /** null = chưa xếp tầng. */
  floor: RoomFloorRef | null
  doctor: RoomDoctorRef | null
  capacity: number
  occupiedCount: number
  status: RoomOccupancyStatus
  beds: { id: string; name: string }[]
  occupants: RoomOccupant[]
}
