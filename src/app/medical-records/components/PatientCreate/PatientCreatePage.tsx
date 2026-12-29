import { useEffect, useRef, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "sonner"

import { useCreatePatientMutation } from "@/app/medical-records/hooks/use-patient-mutations"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { urlPaths } from "@/constants/urlPaths"
import { useActiveClinic } from "@/hooks/use-active-clinic"
import {
  filterStaffIdsForClinic,
  useStaffPickerOptions,
} from "@/hooks/use-staff-picker-options"
import { composeAddress } from "@/app/medical-records/utils/address"
import { PatientIntakeForm } from "./PatientIntakeForm"
import {
  emptyPatientForm,
  type PatientFormState,
  type SetPatientField,
  validateNationalId,
  validatePatientAssignments,
} from "@/app/medical-records/schemas/patient-create-form"
import { parseBirth } from "@/app/medical-records/utils/birth-input"
import {
  sanitizePhone,
  toStoredPhone,
  validatePhone,
} from "@/app/medical-records/utils/phone"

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
  const { activeClinicId } = useActiveClinic()
  const createPatientMutation = useCreatePatientMutation()
  const { staffOptions } = useStaffPickerOptions(true, activeClinicId ?? undefined)
  const prevClinicRef = useRef<string | null>(activeClinicId)
  const [searchParams] = useSearchParams()
  const [form, setForm] = useState<PatientFormState>(() => ({
    ...emptyPatientForm,
    ...prefillFromSearch(searchParams.get("phone"), searchParams.get("name")),
  }))
  const [submitting, setSubmitting] = useState(false)

  const setField: SetPatientField = (key, value) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  useEffect(() => {
    const prev = prevClinicRef.current
    prevClinicRef.current = activeClinicId
    if (!activeClinicId || prev === activeClinicId || prev === null) return

    setForm((prevForm) => ({
      ...prevForm,
      receptionistId: filterStaffIdsForClinic(
        prevForm.receptionistId ? [prevForm.receptionistId] : [],
        staffOptions,
        activeClinicId
      )[0] ?? "",
      assignedDoctorIds: filterStaffIdsForClinic(
        prevForm.assignedDoctorIds,
        staffOptions,
        activeClinicId
      ),
      assignedAssistantIds: filterStaffIdsForClinic(
        prevForm.assignedAssistantIds,
        staffOptions,
        activeClinicId
      ),
      assignedAdvisorIds: filterStaffIdsForClinic(
        prevForm.assignedAdvisorIds,
        staffOptions,
        activeClinicId
      ),
    }))
  }, [activeClinicId, staffOptions])

  const handleSubmit = async () => {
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
        assignedAdvisorIds: form.assignedAdvisorIds,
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

      toast.success(`Đã lưu hồ sơ ${created.patientCode}`)
      navigate(urlPaths.medicalRecordList)
    } catch {
      // Lỗi tạo hồ sơ đã được toast trong mutation.
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="h-full overflow-y-auto bg-[#f5f2ec] p-4">
      <Card>
        <CardHeader>
          <CardTitle
            role="heading"
            aria-level={2}
            className="font-bold text-[#1f4d3a]"
          >
            Khách hàng
          </CardTitle>
        </CardHeader>
        <CardContent>
          <PatientIntakeForm form={form} setField={setField} />

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button
              type="button"
              onClick={() => void handleSubmit()}
              disabled={submitting}
              size="lg"
              className="bg-[#b08d57] px-4 font-semibold text-white hover:bg-[#9a7a49]"
            >
              {submitting ? "Đang lưu..." : "Lưu"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => navigate(urlPaths.medicalRecordList)}
              disabled={submitting}
              size="lg"
              className="ml-auto px-4 text-stone-600"
            >
              Đóng
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
