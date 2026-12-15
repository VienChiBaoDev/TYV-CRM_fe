import { FLOW_STEPS } from "@/app/appointments/constants/flow"
import type { AppointmentStage } from "@/app/appointments/services/appointmentService"

/**
 * Các bước khách đang ở phòng khám: đã tiếp nhận, chưa xong (từ "Đã đến" tới "Điều trị"), tức mọi bước của `FLOW_STEPS`
 * trừ "Đã đặt" và "Xong". Mirror BE: `IN_PROGRESS_STAGES` ở `dashboard/utils/today-stage.ts`.
 */
export const IN_CLINIC_STAGES: readonly AppointmentStage[] = FLOW_STEPS.filter(
  (step) => step.stage !== "booked" && step.stage !== "done"
).map((step) => step.stage)
