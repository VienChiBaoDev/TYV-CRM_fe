import { createPortal } from "react-dom"

import {
  GENDER_LABELS,
  SPECIAL_NEEDS,
  type PatientFormState,
} from "./patientForm"
import { composeAddress } from "./address"
import { toStoredPhone } from "./phone"
import "./intake-print.css"

interface IntakePrintSheetProps {
  form: PatientFormState
  receptionistName: string
  doctorNames: string
  assistantNames: string
}

/** Phiếu tiếp đón — ẩn trên màn hình, chỉ hiện khi in. */
export function IntakePrintSheet({
  form,
  receptionistName,
  doctorNames,
  assistantNames,
}: IntakePrintSheetProps) {
  const needs = SPECIAL_NEEDS.filter((need) => form[need.key])
    .map((need) => need.label)
    .join(", ")

  const rows: [string, string][] = [
    ["Họ và tên", form.fullName],
    ["Ngày sinh", form.birth],
    ["Giới", GENDER_LABELS[form.gender]],
    ["CCCD / CMND", form.nationalId],
    ["Nghề nghiệp", form.occupation],
    ["Số điện thoại", toStoredPhone(form.phone, form.phoneCountry)],
    [
      "SĐT người thân",
      toStoredPhone(form.relativePhone, form.relativePhoneCountry),
    ],
    ["Quan hệ với khách", form.relativeRelationship],
    ["Địa chỉ", composeAddress(form)],
    ["Nguồn", form.source],
    ["Nhu cầu đặc biệt", needs],
    ["Đồ uống ưa thích", form.preferredDrink],
    ["Nhiệt độ phòng", form.roomTemperature ? `${form.roomTemperature}°C` : ""],
    [
      "Giới tính KTV mong muốn",
      form.preferredTherapistGender
        ? GENDER_LABELS[form.preferredTherapistGender]
        : "Không yêu cầu",
    ],
    ["Ghi chú nhu cầu", form.needsNote],
    ["Dịch vụ", form.serviceName],
    ["Giờ hẹn", form.appointmentTime],
    ["Lễ tân tiếp đón", receptionistName],
    ["Bác sĩ phụ trách", doctorNames],
    ["Trợ lý phụ trách", assistantNames],
  ]

  return createPortal(
    <div id="intake-print">
      <h1>Thượng Y Viên — Phiếu tiếp đón khách hàng</h1>
      <table>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label}>
              <th>{label}</th>
              <td>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>,
    document.body
  )
}
