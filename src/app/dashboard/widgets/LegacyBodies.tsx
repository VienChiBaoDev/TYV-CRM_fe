/**
 * Thân tạm cho 4 ô vai trò: bọc nguyên các thẻ cũ cho tới khi Task 7-9 thay bằng ô mới.
 * Xoá file này (và `legacy.ts`) khi cả 4 ô đã có view thật.
 */
import { AdvisorMyPatientsCard } from "../components/widgets/AdvisorMyPatientsCard"
import { AssistantCheckInsCard } from "../components/widgets/AssistantCheckInsCard"
import { DoctorAppointmentsCard } from "../components/widgets/DoctorAppointmentsCard"
import { DoctorPrescriptionsCard } from "../components/widgets/DoctorPrescriptionsCard"
import { PERIOD_LABEL } from "../constants/period"
import type { WidgetInput } from "./types"

export function AdvisorMyPatientsBody({ input }: { input: WidgetInput }) {
  const data = input.me.data["advisor-my-patients"]
  return data ? <AdvisorMyPatientsCard data={data} /> : null
}

export function DoctorAppointmentsBody({ input }: { input: WidgetInput }) {
  const data = input.me.data["doctor-appointments"]
  return data ? (
    <DoctorAppointmentsCard
      data={data}
      periodLabel={PERIOD_LABEL[input.period]}
    />
  ) : null
}

export function DoctorPrescriptionsBody({ input }: { input: WidgetInput }) {
  const data = input.me.data["doctor-prescriptions"]
  return data ? (
    <DoctorPrescriptionsCard
      data={data}
      periodLabel={PERIOD_LABEL[input.period]}
    />
  ) : null
}

export function AssistantCheckInsBody({ input }: { input: WidgetInput }) {
  const data = input.me.data["assistant-check-ins"]
  return data ? <AssistantCheckInsCard data={data} /> : null
}
