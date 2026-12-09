import {
  checkInAppointment,
  createAppointment,
  type Appointment,
} from "@/app/appointments/services/appointmentService"

export const QUICK_APPOINTMENT_MINUTES = 30

/** Hôm nay lúc HH:mm; chuỗi rỗng thì lấy thời điểm hiện tại. */
export function todayAt(time = ""): Date {
  const date = new Date()
  if (time) {
    const [hour, minute] = time.split(":").map(Number)
    date.setHours(hour, minute, 0, 0)
  }
  return date
}

/** Đầu và cuối ngày hôm nay (ISO) để lọc lịch hẹn theo ngày. */
export function todayRangeIso(): { from: string; to: string } {
  const from = new Date()
  from.setHours(0, 0, 0, 0)
  const to = new Date()
  to.setHours(23, 59, 59, 999)
  return { from: from.toISOString(), to: to.toISOString() }
}

export interface TodayAppointmentInput {
  patientId: string
  clinicId: string
  doctorId: string
  doctorName?: string
  assistantId?: string
  assistantName?: string
  serviceName?: string
  /** HH:mm; bỏ trống thì lấy giờ hiện tại. */
  time?: string
}

/** Tạo lịch hẹn hôm nay (mặc định 30 phút kể từ giờ hẹn). */
export function createTodayAppointment(
  input: TodayAppointmentInput
): Promise<Appointment> {
  const scheduledAt = todayAt(input.time)
  const endedAt = new Date(
    scheduledAt.getTime() + QUICK_APPOINTMENT_MINUTES * 60 * 1000
  )
  return createAppointment({
    patientId: input.patientId,
    scheduledAt: scheduledAt.toISOString(),
    endedAt: endedAt.toISOString(),
    doctorId: input.doctorId,
    doctorName: input.doctorName,
    assistantId: input.assistantId,
    assistantName: input.assistantName,
    serviceName: input.serviceName,
    clinicId: input.clinicId,
  })
}

/**
 * Check-in khách vãng lai (chưa có lịch hôm nay): tạo lịch hẹn rồi tiếp nhận ngay.
 * Nếu tạo lịch xong mà check-in lỗi thì lịch vẫn còn, lần mở dialog sau sẽ thấy lịch đó để check-in lại.
 */
export async function quickCheckIn(
  input: TodayAppointmentInput
): Promise<Appointment> {
  const appointment = await createTodayAppointment(input)
  // Không gửi phòng/giường: BE giữ chỗ đã gán cho lịch
  return checkInAppointment(appointment.id, {})
}
