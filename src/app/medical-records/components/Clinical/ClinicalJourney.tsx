import { useQuery } from "@tanstack/react-query"

import { visitJourneyQueryOptions } from "@/app/medical-records/queries/visit-intake-query"
import type { JourneyStep } from "@/app/medical-records/services/visit-intake-api"
import { Section } from "./ClinicalFields"

const STEP_LABELS: Record<JourneyStep["key"], string> = {
  booked: "Đã đặt lịch",
  arrived: "Đã đến",
  screening: "Đang sàng lọc",
  ready: "Sẵn sàng khám",
}

function formatAt(iso: string): string {
  const date = new Date(iso)
  const time = date.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  })
  return date.toDateString() === new Date().toDateString()
    ? time
    : `${time} ${date.toLocaleDateString("vi-VN")}`
}

function formatDuration(from: string, to: string): string {
  const minutes = Math.max(
    0,
    Math.round((new Date(to).getTime() - new Date(from).getTime()) / 60_000)
  )
  if (minutes < 60) return `${minutes} phút`
  return `${Math.floor(minutes / 60)} giờ ${minutes % 60} phút`
}

/** Các mốc của khách quanh phiếu lâm sàng và thời gian giữa hai mốc. */
export function ClinicalJourney({
  patientId,
  intakeId,
}: {
  patientId: string
  intakeId: string
}) {
  const { data: steps = [] } = useQuery(
    visitJourneyQueryOptions(patientId, intakeId)
  )
  if (steps.length === 0) return null

  return (
    <Section title="Hành trình khách hàng">
      <ol className="divide-y divide-dashed divide-slate-200">
        {steps.map((step, index) => {
          const next = steps[index + 1]
          return (
            <li key={step.key} className="flex items-center gap-3 py-1.5">
              <span className="w-28 shrink-0 text-xs text-slate-500 tabular-nums">
                {formatAt(step.at)}
              </span>
              <span className="flex-1 text-sm text-slate-700">
                {STEP_LABELS[step.key]}
              </span>
              {next && (
                <span className="text-xs text-slate-500">
                  {formatDuration(step.at, next.at)}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </Section>
  )
}
