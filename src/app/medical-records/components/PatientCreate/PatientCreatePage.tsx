import { useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "sonner"

import { appointmentKeys } from "@/app/appointments/queries/appointment-query"
import { checkInAppointment } from "@/app/appointments/services/appointmentService"
import { createTodayAppointment } from "@/app/appointments/utils/quick-check-in"
import { useCreatePatientMutation } from "@/app/medical-records/hooks/use-patient-mutations"
import { getApiErrorMessage } from "@/app/medical-records/mappers/map-visit-request"
import { patientKeys } from "@/app/medical-records/queries/patient-query"
import { Button } from "@/components/ui/button"
import { urlPaths } from "@/constants/urlPaths"
import {
  staffNameById,
  useStaffPickerOptions,
} from "@/hooks/use-staff-picker-options"
import { useClinicStore } from "@/stores/clinic-store"
import { composeAddress } from "./address"
import { IntakePrintSheet } from "./IntakePrintSheet"
import { PatientIntakeForm } from "./PatientIntakeForm"
import {
  emptyPatientForm,
  parseBirth,
  type PatientFormState,
  type SetPatientField,
  validateNationalId,
  validatePatientAssignments,
} from "./patientForm"
import { sanitizePhone, toStoredPhone, validatePhone } from "./phone"

/** Điền sẵn SĐT/tên khi chuyển từ ô tìm kiếm ở danh sách khách hàng sang tạo mới. */
function prefillFromSearch(
  phone: string | null,
  name: string | null
): Partial<PatientFormState> {
  const prefill: Partial<PatientFormState> = {}
  const digits = sanitizePhone(phone ?? "", "VN")
  if (digits) prefill.phone = digits
  if (name?.trim()) prefill.fullName = name.trim()
  return prefill
}

export default function PatientCreatePage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const activeClinicId = useClinicStore((state) => state.activeClinicId)
  const createPatientMutation = useCreatePatientMutation()
  const { staffOptions } = useStaffPickerOptions()
  const [searchParams] = useSearchParams()
  const [form, setForm] = useState<PatientFormState>(() => ({
    ...emptyPatientForm,
    ...prefillFromSearch(searchParams.get("phone"), searchParams.get("name")),
  }))
  const [submitting, setSubmitting] = useState(false)

  const setField: SetPatientField = (key, value) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const staffNames = (ids: string[]) =>
    ids
      .map((id) => staffNameById(staffOptions, id))
      .filter(Boolean)
      .join(", ")

  const handleSubmit = async (checkIn: boolean) => {
    if (!form.fullName.trim()) {
      toast.error("Vui lòng nhập họ và tên")
      return
    }
    const phoneError = validatePhone(form.phone, form.phoneCountry)
    if (phoneError) {
      toast.error(phoneError)
      return
    }
    // Số người thân không bắt buộc, nhưng đã nhập thì phải đủ số
    const relativePhoneError = form.relativePhone
      ? validatePhone(form.relativePhone, form.relativePhoneCountry)
      : null
    if (relativePhoneError) {
      toast.error(`Người thân: ${relativePhoneError}`)
      return
    }
    const nationalIdError = validateNationalId(form.nationalId)
    if (nationalIdError) {
      toast.error(nationalIdError)
      return
    }
    const birthDate = form.birth.trim() ? parseBirth(form.birth) : undefined
    if (birthDate === null) {
      toast.error("Ngày sinh không hợp lệ (dd-mm-yyyy)")
      return
    }
    if (!activeClinicId) {
      toast.error("Vui lòng chọn cơ sở")
      return
    }
    const assignmentError = validatePatientAssignments(form.assignedDoctorIds)
    if (assignmentError) {
      toast.error(assignmentError)
      return
    }
    // Dịch vụ được lưu theo lịch hẹn, thiếu giờ thì sẽ bị mất
    if (!checkIn && form.serviceName && !form.appointmentTime) {
      toast.error("Vui lòng chọn giờ hẹn cho dịch vụ")
      return
    }

    setSubmitting(true)
    try {
      const created = await createPatientMutation.mutateAsync({
        fullName: form.fullName.trim(),
        gender: form.gender,
        phone: toStoredPhone(form.phone, form.phoneCountry),
        birthDate,
        nationalId: form.nationalId || undefined,
        occupation: form.occupation || undefined,
        address: composeAddress(form) || undefined,
        source: form.source || undefined,
        clinicId: activeClinicId,
        receptionistId: form.receptionistId || undefined,
        assignedDoctorIds: form.assignedDoctorIds,
        assignedAssistantIds: form.assignedAssistantIds,
        isElderly: form.isElderly,
        needsWheelchair: form.needsWheelchair,
        needsPrivacy: form.needsPrivacy,
        isVip: form.isVip,
        preferredDrink: form.preferredDrink.trim() || undefined,
        roomTemperature: form.roomTemperature
          ? `${form.roomTemperature}°C`
          : undefined,
        preferredTherapistGender: form.preferredTherapistGender || undefined,
        needsNote: form.needsNote.trim() || undefined,
        relativePhone:
          toStoredPhone(form.relativePhone, form.relativePhoneCountry) ||
          undefined,
        relativeRelationship: form.relativeRelationship || undefined,
      })

      if (checkIn || form.appointmentTime) {
        try {
          const doctorId = form.assignedDoctorIds[0]
          const assistantId = form.assignedAssistantIds[0]
          const appointment = await createTodayAppointment({
            patientId: created.id,
            time: form.appointmentTime,
            doctorId,
            assistantId,
            doctorName: staffNameById(staffOptions, doctorId),
            assistantName: staffNameById(staffOptions, assistantId),
            serviceName: form.serviceName || undefined,
            clinicId: activeClinicId,
          })
          if (checkIn) await checkInAppointment(appointment.id)
          queryClient.invalidateQueries({ queryKey: appointmentKeys.all })
          queryClient.invalidateQueries({ queryKey: patientKeys.all })
        } catch (error) {
          queryClient.invalidateQueries({ queryKey: appointmentKeys.all })
          // Hồ sơ đã tạo rồi: rời form để bấm lại không sinh hồ sơ trùng
          toast.error(
            `Đã lưu hồ sơ ${created.patientCode} nhưng chưa ${checkIn ? "check-in" : "tạo lịch hẹn"} được: ${getApiErrorMessage(error)}`
          )
          navigate(urlPaths.medicalRecordList)
          return
        }
      }

      toast.success(
        checkIn
          ? `Đã lưu hồ sơ ${created.patientCode} và check-in`
          : form.appointmentTime
            ? `Đã lưu hồ sơ ${created.patientCode} và lịch hẹn`
            : `Đã lưu hồ sơ ${created.patientCode}`
      )
      navigate(urlPaths.medicalRecordList)
    } catch {
      // Lỗi tạo hồ sơ đã được toast trong mutation.
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="h-full overflow-y-auto bg-[#f5f2ec] p-4">
      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <h2 className="mb-3 text-base font-bold text-[#1f4d3a]">
          Khách hàng check in
        </h2>

        <PatientIntakeForm form={form} setField={setField} />

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button
            type="button"
            onClick={() => handleSubmit(true)}
            disabled={submitting}
            className="h-9 bg-[#b08d57] px-4 font-semibold text-white hover:bg-[#9a7a49]"
          >
            ✓ Check-in (khách đã đến)
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => handleSubmit(false)}
            disabled={submitting}
            className="h-9 border-[#1f4d3a] px-4 font-semibold text-[#1f4d3a]"
          >
            {submitting ? "Đang lưu..." : "Lưu"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => window.print()}
            className="h-9 border-[#1f4d3a] px-4 font-semibold text-[#1f4d3a]"
          >
            📄 Hồ sơ &amp; phiếu in
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => navigate(urlPaths.medicalRecordList)}
            disabled={submitting}
            className="ml-auto h-9 px-4 text-stone-600"
          >
            Đóng
          </Button>
        </div>
      </section>

      <IntakePrintSheet
        form={form}
        receptionistName={staffNames([form.receptionistId])}
        doctorNames={staffNames(form.assignedDoctorIds)}
        assistantNames={staffNames(form.assignedAssistantIds)}
      />
    </div>
  )
}
