import type { AppointmentStage } from "@/app/appointments/services/appointmentService"

export interface FlowStep {
  stage: AppointmentStage
  label: string
  /** Gợi ý ngắn ở đầu cột. */
  hint: string
  /** Viền / chấm màu của cột và thẻ. */
  accent: string
  /** Badge ở dạng danh sách. */
  badge: string
}

/** Quy trình khách trong ngày, theo thứ tự. Mirror BE: `appointment-stage.rules.ts`. */
export const FLOW_STEPS: readonly FlowStep[] = [
  {
    stage: "booked",
    label: "Đã đặt",
    hint: "Chờ khách đến",
    accent: "bg-slate-400",
    badge: "border-slate-200 bg-slate-50 text-slate-700",
  },
  {
    stage: "arrived",
    label: "Đã đến",
    hint: "Vừa check-in",
    accent: "bg-sky-500",
    badge: "border-sky-200 bg-sky-50 text-sky-700",
  },
  {
    stage: "screening",
    label: "Sàng lọc",
    hint: "Trợ lý điền phiếu lâm sàng",
    accent: "bg-violet-500",
    badge: "border-violet-200 bg-violet-50 text-violet-700",
  },
  {
    stage: "ready",
    label: "Sẵn sàng khám",
    hint: "Chờ bác sĩ",
    accent: "bg-emerald-500",
    badge: "border-emerald-600 bg-emerald-600 text-white",
  },
  {
    stage: "exam",
    label: "Đang khám",
    hint: "Bác sĩ đang khám",
    accent: "bg-amber-500",
    badge: "border-amber-200 bg-amber-50 text-amber-800",
  },
  {
    stage: "treatment",
    label: "Điều trị",
    hint: "Đang trị liệu tại phòng",
    accent: "bg-teal-600",
    badge: "border-teal-200 bg-teal-50 text-teal-800",
  },
  {
    stage: "done",
    label: "Xong",
    hint: "Đã hoàn tất",
    accent: "bg-slate-300",
    badge: "border-slate-200 bg-slate-100 text-slate-500",
  },
]

/**
 * Các bước khách đang ở phòng khám: đã tiếp nhận, chưa xong (từ "Đã đến" tới "Điều trị"), tức mọi bước của `FLOW_STEPS`
 * trừ "Đã đặt" và "Xong". Mirror BE: `IN_PROGRESS_STAGES` ở `dashboard/utils/today-stage.ts`.
 */
export const IN_CLINIC_STAGES: readonly AppointmentStage[] = FLOW_STEPS.filter(
  (step) => step.stage !== "booked" && step.stage !== "done"
).map((step) => step.stage)

export function getFlowStepIndex(stage: AppointmentStage): number {
  return FLOW_STEPS.findIndex((step) => step.stage === stage)
}

export function getFlowStep(stage: AppointmentStage): FlowStep {
  return FLOW_STEPS[getFlowStepIndex(stage)]
}
