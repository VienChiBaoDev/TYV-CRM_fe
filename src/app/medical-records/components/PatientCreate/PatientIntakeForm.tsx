import type { ReactNode } from "react"

import { MultiSelect } from "@/components/FieldCustom/MultiSelect"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useStaffPickerOptions } from "@/hooks/use-staff-picker-options"
import type { Gender } from "@/app/medical-records/services/patient-api"
import {
  GENDER_LABELS,
  OCCUPATION_OPTIONS,
  RELATIONSHIP_OPTIONS,
  SERVICE_OPTIONS,
  SOURCE_OPTIONS,
  SPECIAL_NEEDS,
  type PatientFormState,
  type SetPatientField,
} from "./patientForm"
import { AddressPicker } from "./AddressPicker"
import { AppointmentTimePicker } from "./AppointmentTimePicker"
import { BirthDatePicker } from "./BirthDatePicker"
import { PhoneInput } from "./PhoneInput"

interface PatientIntakeFormProps {
  form: PatientFormState
  setField: SetPatientField
}

const CONTROL_CLASS = "h-9 bg-white text-sm"
const SELECT_CLASS =
  "h-9 w-full rounded-lg border border-input bg-white px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

function Field({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: ReactNode
}) {
  return (
    <label className={`flex min-w-0 flex-col gap-1 ${className ?? ""}`}>
      <span className="text-xs text-stone-500">{label}</span>
      {children}
    </label>
  )
}

export function PatientIntakeForm({ form, setField }: PatientIntakeFormProps) {
  const { doctorOptions, assistantOptions, receptionistOptions } =
    useStaffPickerOptions()

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <Field label="Họ và tên">
          <Input
            className={CONTROL_CLASS}
            value={form.fullName}
            onChange={(e) => setField("fullName", e.target.value)}
          />
        </Field>
        {/* Bộ chọn có nhiều nút bên trong nên không bọc bằng <label> */}
        <div className="flex min-w-0 flex-col gap-1">
          <label htmlFor="intake-birth" className="text-xs text-stone-500">
            Ngày sinh
          </label>
          <BirthDatePicker
            id="intake-birth"
            value={form.birth}
            onChange={(value) => setField("birth", value)}
          />
        </div>
        <Field label="Giới">
          <select
            className={SELECT_CLASS}
            value={form.gender}
            onChange={(e) => setField("gender", e.target.value as Gender)}
          >
            <option value="MALE">{GENDER_LABELS.MALE}</option>
            <option value="FEMALE">{GENDER_LABELS.FEMALE}</option>
          </select>
        </Field>
        <div className="flex min-w-0 flex-col gap-1">
          <label htmlFor="intake-phone" className="text-xs text-stone-500">
            Số điện thoại
          </label>
          <PhoneInput
            id="intake-phone"
            country={form.phoneCountry}
            value={form.phone}
            onCountryChange={(code) => setField("phoneCountry", code)}
            onChange={(value) => setField("phone", value)}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <label htmlFor="intake-address" className="text-xs text-stone-500">
            Địa chỉ
          </label>
          <AddressPicker id="intake-address" form={form} setField={setField} />
        </div>
        <Field label="Nguồn">
          <select
            className={SELECT_CLASS}
            value={form.source}
            onChange={(e) => setField("source", e.target.value)}
          >
            {SOURCE_OPTIONS.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-6">
        <Field label="CCCD / CMND (không bắt buộc)">
          <Input
            className={CONTROL_CLASS}
            inputMode="numeric"
            autoComplete="off"
            maxLength={12}
            placeholder="12 số"
            value={form.nationalId}
            onChange={(e) =>
              setField("nationalId", e.target.value.replace(/\D/g, ""))
            }
          />
        </Field>
        <div className="flex min-w-0 flex-col gap-1">
          <label
            htmlFor="intake-relative-phone"
            className="text-xs text-stone-500"
          >
            SĐT người thân
          </label>
          <PhoneInput
            id="intake-relative-phone"
            country={form.relativePhoneCountry}
            value={form.relativePhone}
            onCountryChange={(code) => setField("relativePhoneCountry", code)}
            onChange={(value) => setField("relativePhone", value)}
          />
        </div>
        <Field label="Quan hệ với khách">
          <select
            className={SELECT_CLASS}
            value={form.relativeRelationship}
            onChange={(e) => setField("relativeRelationship", e.target.value)}
          >
            <option value="">Chọn quan hệ</option>
            {RELATIONSHIP_OPTIONS.map((relationship) => (
              <option key={relationship} value={relationship}>
                {relationship}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 xl:grid-cols-6">
        <Field label="Nghề nghiệp">
          <select
            className={SELECT_CLASS}
            value={form.occupation}
            onChange={(e) => setField("occupation", e.target.value)}
          >
            <option value="">Chọn nghề nghiệp</option>
            {OCCUPATION_OPTIONS.map((occupation) => (
              <option key={occupation} value={occupation}>
                {occupation}
              </option>
            ))}
          </select>
        </Field>
        <div className="flex min-w-0 flex-col gap-1 sm:col-span-2">
          <span className="text-xs text-stone-500">Đối tượng khách hàng</span>
          <MultiSelect
            options={SPECIAL_NEEDS.map((need) => ({
              value: need.key,
              label: `${need.icon} ${need.label}`,
            }))}
            value={SPECIAL_NEEDS.filter((need) => form[need.key]).map(
              (need) => need.key
            )}
            onChange={(keys) =>
              SPECIAL_NEEDS.forEach((need) =>
                setField(need.key, keys.includes(need.key))
              )
            }
            placeholder="Chọn đối tượng"
            searchPlaceholder="Tìm đối tượng..."
            className="bg-white"
          />
        </div>
        <Field label="Đồ uống ưa thích">
          <Input
            className={CONTROL_CLASS}
            value={form.preferredDrink}
            onChange={(e) => setField("preferredDrink", e.target.value)}
          />
        </Field>
        <Field label="Nhiệt độ phòng (°C)">
          <div className="relative">
            <Input
              className={`${CONTROL_CLASS} pr-9`}
              inputMode="numeric"
              maxLength={2}
              placeholder="VD: 26"
              value={form.roomTemperature}
              onChange={(e) =>
                setField("roomTemperature", e.target.value.replace(/\D/g, ""))
              }
            />
            <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-sm text-stone-500">
              °C
            </span>
          </div>
        </Field>
        <Field label="Giới tính KTV mong muốn">
          <select
            className={SELECT_CLASS}
            value={form.preferredTherapistGender}
            onChange={(e) =>
              setField(
                "preferredTherapistGender",
                e.target.value as Gender | ""
              )
            }
          >
            <option value="">Không yêu cầu</option>
            <option value="MALE">{GENDER_LABELS.MALE}</option>
            <option value="FEMALE">{GENDER_LABELS.FEMALE}</option>
          </select>
        </Field>
      </div>

      <Field label="Ghi chú nhu cầu">
        <Textarea
          className="min-h-[60px] bg-white text-sm"
          value={form.needsNote}
          onChange={(e) => setField("needsNote", e.target.value)}
        />
      </Field>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-6">
        <Field label="Dịch vụ">
          <select
            className={SELECT_CLASS}
            value={form.serviceName}
            onChange={(e) => setField("serviceName", e.target.value)}
          >
            {/* Chỉ hiện khi chưa chọn, không nằm trong danh sách xổ xuống */}
            <option value="" disabled hidden>
              Chọn dịch vụ
            </option>
            {SERVICE_OPTIONS.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </Field>
        <div className="flex min-w-0 flex-col gap-1">
          <label htmlFor="intake-time" className="text-xs text-stone-500">
            Giờ hẹn
          </label>
          <AppointmentTimePicker
            id="intake-time"
            value={form.appointmentTime}
            onChange={(value) => setField("appointmentTime", value)}
          />
        </div>
      </div>

      {/* Không dùng <label> ở đây: bấm nhãn sẽ kích hoạt nút xoá badge đầu tiên */}
      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
        <Field label="Lễ tân tiếp đón (không bắt buộc)">
          <select
            className={SELECT_CLASS}
            value={form.receptionistId}
            onChange={(e) => setField("receptionistId", e.target.value)}
          >
            <option value="">
              {receptionistOptions.length
                ? "Chọn lễ tân"
                : "Chưa có tài khoản lễ tân"}
            </option>
            {receptionistOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-xs text-stone-500">Bác sĩ phụ trách</span>
          <MultiSelect
            options={doctorOptions}
            value={form.assignedDoctorIds}
            onChange={(ids) => setField("assignedDoctorIds", ids)}
            placeholder="Chọn bác sĩ phụ trách"
            searchPlaceholder="Tìm bác sĩ..."
            emptyMessage="Không có bác sĩ"
            className="bg-white"
          />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-xs text-stone-500">
            Trợ lý phụ trách (không bắt buộc)
          </span>
          <MultiSelect
            options={assistantOptions}
            value={form.assignedAssistantIds}
            onChange={(ids) => setField("assignedAssistantIds", ids)}
            placeholder="Chọn trợ lý phụ trách"
            searchPlaceholder="Tìm trợ lý..."
            emptyMessage="Không có trợ lý"
            className="bg-white"
          />
        </div>
      </div>
    </div>
  )
}
