import { BedDouble, Check, Stethoscope } from "lucide-react"
import { useState } from "react"

import { canCheckInAppointment } from "@/app/appointments/constants/calendar"
import {
  FLOW_STEPS,
  getFlowStepIndex,
  type FlowStep,
} from "@/app/appointments/constants/flow"
import {
  useAdvanceStageMutation,
  useCompleteAppointmentMutation,
} from "@/app/appointments/hooks/use-appointment-mutations"
import type {
  Appointment,
  AppointmentStage,
} from "@/app/appointments/services/appointmentService"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

import { TreatmentMoveDialog } from "./TreatmentMoveDialog"

interface FlowBoardProps {
  appointments: Appointment[]
  onOpenProfile: (patientId: string) => void
  onCheckIn: (appointment: Appointment) => void
  checkInBusyId?: string
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

/** Thanh các bước: đã qua tô màu, bước hiện tại đậm hơn. */
function StepTrack({ stage }: { stage: AppointmentStage }) {
  const current = getFlowStepIndex(stage)
  return (
    <div
      className="flex items-center gap-1"
      role="img"
      aria-label={`Bước ${current + 1}/${FLOW_STEPS.length}`}
    >
      {FLOW_STEPS.map((step, index) => (
        <span
          key={step.stage}
          title={step.label}
          className={cn(
            "h-1.5 flex-1 rounded-full",
            index < current && "bg-emerald-300",
            index === current && step.accent,
            index > current && "bg-slate-100"
          )}
        />
      ))}
    </div>
  )
}

export function FlowBoard({
  appointments,
  onOpenProfile,
  onCheckIn,
  checkInBusyId,
}: FlowBoardProps) {
  const [moving, setMoving] = useState<Appointment | null>(null)
  const [completing, setCompleting] = useState<Appointment | null>(null)
  const advance = useAdvanceStageMutation()
  const complete = useCompleteAppointmentMutation()

  const byStage = (step: FlowStep) =>
    appointments.filter((appointment) => appointment.stage === step.stage)

  const actionFor = (appointment: Appointment) => {
    const busy = advance.isPending || complete.isPending
    const moveToTreatment = (
      <Button
        size="sm"
        className="h-7 gap-1 px-2 text-xs"
        disabled={busy}
        onClick={() => setMoving(appointment)}
      >
        <BedDouble className="h-3.5 w-3.5" />
        Chuyển điều trị
      </Button>
    )
    const startExam = (
      <Button
        size="sm"
        className="h-7 gap-1 px-2 text-xs"
        disabled={busy}
        onClick={() =>
          advance.mutate({
            id: appointment.id,
            payload: { stage: "EXAM" },
          })
        }
      >
        <Stethoscope className="h-3.5 w-3.5" />
        Bắt đầu khám
      </Button>
    )
    switch (appointment.stage) {
      case "booked":
        return canCheckInAppointment(
          appointment.status,
          appointment.visitId
        ) ? (
          <Button
            size="sm"
            variant="outline"
            className="h-7 border-emerald-200 px-2 text-xs text-emerald-700 hover:bg-emerald-50"
            disabled={checkInBusyId !== undefined}
            onClick={() => onCheckIn(appointment)}
          >
            {checkInBusyId === appointment.id ? "Đang..." : "Check-in"}
          </Button>
        ) : null
      case "arrived":
      case "screening":
        return (
          <div className="flex flex-wrap gap-1">
            <Button
              size="sm"
              variant="outline"
              className="h-7 px-2 text-xs"
              onClick={() => onOpenProfile(appointment.patientId)}
            >
              Điền phiếu lâm sàng
            </Button>
            {startExam}
            {moveToTreatment}
          </div>
        )
      case "ready":
        return (
          <div className="flex flex-wrap gap-1">
            {startExam}
            {moveToTreatment}
          </div>
        )
      case "exam":
        return moveToTreatment
      case "treatment":
        return (
          <Button
            size="sm"
            className="h-7 gap-1 px-2 text-xs"
            disabled={busy}
            onClick={() => setCompleting(appointment)}
          >
            <Check className="h-3.5 w-3.5" />
            Hoàn tất
          </Button>
        )
      default:
        return null
    }
  }

  return (
    <>
      <div className="flex gap-3 overflow-x-auto pb-2">
        {FLOW_STEPS.map((step) => {
          const cards = byStage(step)
          return (
            <section
              key={step.stage}
              className="flex min-w-44 flex-1 flex-col rounded-lg border border-slate-100 bg-slate-50/60"
            >
              <header className="px-3 pt-2.5 pb-2">
                <div className="flex items-center gap-2">
                  <span
                    className={cn("h-2.5 w-2.5 rounded-full", step.accent)}
                  />
                  <h3 className="text-xs font-semibold text-slate-800">
                    {step.label}
                  </h3>
                  <span className="ml-auto rounded-full bg-white px-1.5 text-[10px] font-semibold text-slate-600 tabular-nums">
                    {cards.length}
                  </span>
                </div>
                <p className="mt-0.5 pl-4.5 text-[10px] text-slate-400">
                  {step.hint}
                </p>
              </header>

              <div className="flex-1 space-y-2 px-2 pb-2">
                {cards.length === 0 ? (
                  <p className="py-4 text-center text-[11px] text-slate-300">
                    Chưa có khách
                  </p>
                ) : (
                  cards.map((appointment) => {
                    // Xong thì phòng đã trả trống, không hiện nữa
                    const place =
                      step.stage === "done"
                        ? ""
                        : [appointment.room?.name, appointment.bed?.name]
                            .filter(Boolean)
                            .join(" · ")
                    return (
                      <article
                        key={appointment.id}
                        className="space-y-2 rounded-md border border-slate-200 bg-white p-2.5 shadow-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenProfile(appointment.patientId)}
                            className="min-w-0 text-left"
                          >
                            <p className="truncate text-sm font-medium text-slate-800 hover:underline">
                              {appointment.patient?.fullName ?? "Khách hàng"}
                            </p>
                            <p className="truncate text-[11px] text-slate-500">
                              {appointment.patient?.patientCode}
                              {appointment.serviceName
                                ? ` · ${appointment.serviceName}`
                                : ""}
                            </p>
                          </button>
                          <span className="shrink-0 text-xs font-semibold text-slate-600 tabular-nums">
                            {formatTime(appointment.scheduledAt)}
                          </span>
                        </div>

                        <StepTrack stage={step.stage} />

                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500">
                          <span className="truncate">
                            {appointment.doctorName ?? "Chưa phân công"}
                          </span>
                          {place ? (
                            <span className="inline-flex items-center gap-1 rounded bg-teal-50 px-1.5 py-0.5 font-medium text-teal-800">
                              <BedDouble className="h-3 w-3" />
                              {place}
                            </span>
                          ) : null}
                        </div>

                        {actionFor(appointment)}
                      </article>
                    )
                  })
                )}
              </div>
            </section>
          )
        })}
      </div>

      <TreatmentMoveDialog
        appointment={moving}
        onOpenChange={(open) => {
          if (!open) setMoving(null)
        }}
      />

      <Dialog
        open={completing !== null}
        onOpenChange={(open) => {
          if (!open && !complete.isPending) setCompleting(null)
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Hoàn tất lượt khám?</DialogTitle>
            <DialogDescription>
              {completing?.patient?.fullName ?? "Khách hàng"} sẽ chuyển sang
              Xong và phòng/giường được trả trống. Không hoàn tác được.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCompleting(null)}
              disabled={complete.isPending}
            >
              Hủy
            </Button>
            <Button
              disabled={complete.isPending}
              onClick={() => {
                if (!completing) return
                complete.mutate(completing.id, {
                  onSuccess: () => setCompleting(null),
                })
              }}
            >
              {complete.isPending ? "Đang lưu..." : "Hoàn tất"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
