/**
 * Views tạm cho 4 ô vai trò (bọc thẻ cũ, chưa có ô số và câu chào).
 * Task 7-9 thay từng view; xoá file này khi xong.
 */
import {
  AdvisorMyPatientsBody,
  AssistantCheckInsBody,
  DoctorAppointmentsBody,
  DoctorPrescriptionsBody,
} from "./LegacyBodies"
import type { WidgetView } from "./types"

export const advisorMyPatientsView: WidgetView = {
  size: "full",
  Body: AdvisorMyPatientsBody,
}

export const doctorAppointmentsView: WidgetView = {
  size: "full",
  periodic: true,
  Body: DoctorAppointmentsBody,
}

export const doctorPrescriptionsView: WidgetView = {
  size: "narrow",
  periodic: true,
  Body: DoctorPrescriptionsBody,
}

export const assistantCheckInsView: WidgetView = {
  size: "full",
  Body: AssistantCheckInsBody,
}
