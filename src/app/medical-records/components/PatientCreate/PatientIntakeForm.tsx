import type { ReactNode } from "react"

import {
  GENDER_LABELS,
  OCCUPATION_OPTIONS,
  RELATIONSHIP_OPTIONS,
  SERVICE_OPTIONS,
  SOURCE_OPTIONS,
  SPECIAL_NEEDS,
} from "@/app/medical-records/constants/patient-create"
import type {
  PatientFormState,
  SetPatientField,
} from "@/app/medical-records/schemas/patient-create-form"
import type { Gender } from "@/app/medical-records/services/patient-api"
import { MultiSelect } from "@/components/FieldCustom/MultiSelect"
import { SelectField } from "@/components/FieldCustom/SelectField"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useActiveClinic } from "@/hooks/use-active-clinic"
import { useStaffPickerOptions } from "@/hooks/use-staff-picker-options"
import { cn } from "@/lib/utils"
import { AddressPicker } from "./AddressPicker"
import { AppointmentTimePicker } from "./AppointmentTimePicker"
import { BirthDatePicker } from "./BirthDatePicker"
import { PhoneInput } from "./PhoneInput"

interface PatientIntakeFormProps {
  form: PatientFormState
  setField: SetPatientField
}

// Cao bằng MultiSelect (min-h-9) để các ô trong một hàng thẳng nhau
const CONTROL_CLASS = "h-9 bg-white"
const SELECT_CLASS = "w-full bg-white data-[size=default]:h-9"
const LABEL_CLASS = "text-xs font-normal text-muted-foreground"

const GENDER_OPTIONS = (["MALE", "FEMALE"] as const).map((value) => ({
  value,
  label: GENDER_LABELS[value],
}))
const toOptions = (items: readonly string[]) =>
  items.map((item) => ({ value: item, label: item }))

/** MultiSelect chỉ lưu một lễ tân (receptionistId là string). */
function applySingleStaffPick(
  ids: string[],
  currentId: string,
  setId: (id: string) => void
) {
  if (ids.length === 0) {
    setId("")
    return
  }
  if (ids.length === 1) {
    setId(ids[0])
    return
  }
  setId(ids.find((id) => id !== currentId) ?? ids[0])
}

/** htmlFor: bộ chọn có nhiều nút bên trong nên gắn nhãn theo id thay vì bọc trong <label>. */
function Field({
  label,
  htmlFor,
  className,
  children,
}: {
  label: string
  htmlFor?: string
  className?: string
  children: ReactNode
}) {
  if (htmlFor) {
    return (
      <div className={cn("flex min-w-0 flex-col gap-1", className)}>
        <Label htmlFor={htmlFor} className={LABEL_CLASS}>
          {label}
        </Label>
        {children}
      </div>
    )
  }
  return (
    <Label
      className={cn(
        "min-w-0 flex-col items-stretch gap-1 font-normal",
        className
      )}
    >
      <span className="text-xs text-muted-foreground">{label}</span>
      {children}
    </Label>
  )
}

/** Nhãn cho MultiSelect: không gắn với ô, vì bấm nhãn sẽ kích hoạt nút xoá badge đầu tiên. */
function GroupLabel({ children }: { children: ReactNode }) {
  return <span className="text-xs text-muted-foreground">{children}</span>
}

export function PatientIntakeForm({ form, setField }: PatientIntakeFormProps) {
  const { activeClinicId } = useActiveClinic()
  const { clinicStaffOptions } = useStaffPickerOptions(
    true,
    activeClinicId ?? undefined
  )

  const staffEmptyHint = activeClinicId
    ? undefined
    : "Chọn cơ sở trên menu trước"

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
        <Field label="Ngày sinh" htmlFor="intake-birth">
          <BirthDatePicker
            id="intake-birth"
            value={form.birth}
            onChange={(value) => setField("birth", value)}
          />
        </Field>
        <Field label="Giới">
          <SelectField
            className={SELECT_CLASS}
            value={form.gender}
            onChange={(value) => setField("gender", value as Gender)}
            options={GENDER_OPTIONS}
          />
        </Field>
        <Field label="Số điện thoại" htmlFor="intake-phone">
          <PhoneInput
            id="intake-phone"
            country={form.phoneCountry}
            value={form.phone}
            onCountryChange={(code) => setField("phoneCountry", code)}
            onChange={(value) => setField("phone", value)}
          />
        </Field>
        <Field label="Địa chỉ" htmlFor="intake-address">
          <AddressPicker id="intake-address" form={form} setField={setField} />
        </Field>
        <Field label="Nguồn">
          <SelectField
            className={SELECT_CLASS}
            value={form.source}
            onChange={(value) => setField("source", value)}
            options={toOptions(SOURCE_OPTIONS)}
          />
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
        <Field label="SĐT người thân" htmlFor="intake-relative-phone">
          <PhoneInput
            id="intake-relative-phone"
            country={form.relativePhoneCountry}
            value={form.relativePhone}
            onCountryChange={(code) => setField("relativePhoneCountry", code)}
            onChange={(value) => setField("relativePhone", value)}
          />
        </Field>
        <Field label="Quan hệ với khách">
          <SelectField
            className={SELECT_CLASS}
            value={form.relativeRelationship}
            onChange={(value) => setField("relativeRelationship", value)}
            emptyLabel="Chọn quan hệ"
            options={toOptions(RELATIONSHIP_OPTIONS)}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 xl:grid-cols-6">
        <Field label="Nghề nghiệp">
          <SelectField
            className={SELECT_CLASS}
            value={form.occupation}
            onChange={(value) => setField("occupation", value)}
            emptyLabel="Chọn nghề nghiệp"
            options={toOptions(OCCUPATION_OPTIONS)}
          />
        </Field>
        <div className="flex min-w-0 flex-col gap-1 sm:col-span-2">
          <GroupLabel>Đối tượng khách hàng</GroupLabel>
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
            <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-sm text-muted-foreground">
              °C
            </span>
          </div>
        </Field>
        <Field label="Giới tính KTV mong muốn">
          <SelectField
            className={SELECT_CLASS}
            value={form.preferredTherapistGender}
            onChange={(value) =>
              setField("preferredTherapistGender", value as Gender | "")
            }
            emptyLabel="Không yêu cầu"
            options={GENDER_OPTIONS}
          />
        </Field>
      </div>

      <Field label="Ghi chú nhu cầu">
        <Textarea
          className="min-h-[60px] bg-white"
          value={form.needsNote}
          onChange={(e) => setField("needsNote", e.target.value)}
        />
      </Field>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-6">
        <Field label="Dịch vụ">
          <SelectField
            className={SELECT_CLASS}
            value={form.serviceName}
            onChange={(value) => setField("serviceName", value)}
            placeholder="Chọn dịch vụ"
            options={toOptions(SERVICE_OPTIONS)}
          />
        </Field>
        <Field label="Giờ hẹn" htmlFor="intake-time">
          <AppointmentTimePicker
            id="intake-time"
            value={form.appointmentTime}
            onChange={(value) => setField("appointmentTime", value)}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-1">
          <GroupLabel>Lễ tân tiếp đón (không bắt buộc)</GroupLabel>
          <MultiSelect
            options={clinicStaffOptions}
            value={form.receptionistId ? [form.receptionistId] : []}
            onChange={(ids) =>
              applySingleStaffPick(ids, form.receptionistId, (id) =>
                setField("receptionistId", id)
              )
            }
            placeholder={staffEmptyHint ?? "Chọn lễ tân"}
            searchPlaceholder="Tìm nhân sự..."
            emptyMessage={staffEmptyHint ?? "Không có nhân sự tại cơ sở này"}
            className="bg-white"
          />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <GroupLabel>Bác sĩ phụ trách</GroupLabel>
          <MultiSelect
            options={clinicStaffOptions}
            value={form.assignedDoctorIds}
            onChange={(ids) => setField("assignedDoctorIds", ids)}
            placeholder={staffEmptyHint ?? "Chọn bác sĩ phụ trách"}
            searchPlaceholder="Tìm nhân sự..."
            emptyMessage={staffEmptyHint ?? "Không có nhân sự tại cơ sở này"}
            className="bg-white"
          />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <GroupLabel>Trợ lý phụ trách (không bắt buộc)</GroupLabel>
          <MultiSelect
            options={clinicStaffOptions}
            value={form.assignedAssistantIds}
            onChange={(ids) => setField("assignedAssistantIds", ids)}
            placeholder={staffEmptyHint ?? "Chọn trợ lý phụ trách"}
            searchPlaceholder="Tìm nhân sự..."
            emptyMessage={staffEmptyHint ?? "Không có nhân sự tại cơ sở này"}
            className="bg-white"
          />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <GroupLabel>Cố vấn phụ trách</GroupLabel>
          <MultiSelect
            options={clinicStaffOptions}
            value={form.assignedAdvisorIds}
            onChange={(ids) => setField("assignedAdvisorIds", ids)}
            placeholder={staffEmptyHint ?? "Chọn cố vấn"}
            searchPlaceholder="Tìm nhân sự..."
            emptyMessage={staffEmptyHint ?? "Không có nhân sự tại cơ sở này"}
            className="bg-white"
          />
        </div>
      </div>
    </div>
  )
}
