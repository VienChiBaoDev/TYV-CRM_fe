import { useCallback, useEffect, useState } from "react"

import { useMedicalRecordContext } from "@/app/medical-records/hooks/use-medical-record-context"
import {
  fetchMedicalCase,
  saveMedicalCase,
} from "@/app/medical-records/services/medical-case-service"
import { defaultData, type MedicalCaseData } from "./medical-case-types"

export interface MedicalCaseSaveMessage {
  type: "success" | "error"
  text: string
}

export function useMedicalCase() {
  const { activePatient, printRequested, setPrintRequested } =
    useMedicalRecordContext()

  const patientDefaults: Partial<MedicalCaseData> = {
    hoTen: activePatient?.name ?? "",
    tuoi: activePatient?.age ? activePatient.age.toString() : "",
    gioiTinh: activePatient?.gender ?? "",
    soNha: activePatient?.address ?? "",
  }

  const [data, setData] = useState<MedicalCaseData>(() => ({
    ...defaultData,
    ...patientDefaults,
  }))
  const [loadedPatientId, setLoadedPatientId] = useState<string | null>(null)
  const isLoading = !!activePatient?.id && loadedPatientId !== activePatient.id
  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState<{
    type: "success" | "error"
    text: string
  } | null>(null)

  // Load dữ liệu bệnh án đã lưu khi mount
  useEffect(() => {
    const patientId = activePatient?.id
    if (!patientId) return

    let cancelled = false

    fetchMedicalCase(patientId)
      .then((response) => {
        if (cancelled) return
        if (response?.formData) {
          setData((prev) => ({
            ...prev,
            ...(response.formData as Partial<MedicalCaseData>),
          }))
        }
      })
      .catch(() => {
        // Nếu chưa có bệnh án thì giữ default, không cần báo lỗi
      })
      .finally(() => {
        if (!cancelled) setLoadedPatientId(patientId)
      })

    return () => {
      cancelled = true
    }
  }, [activePatient?.id])

  // Nút "Xuất BA" ở đầu trang chuyển sang tab này rồi bật cờ in
  useEffect(() => {
    if (!printRequested || isLoading) return

    const frame = requestAnimationFrame(() => {
      window.print()
      setPrintRequested(false)
    })

    return () => cancelAnimationFrame(frame)
  }, [printRequested, isLoading, setPrintRequested])

  const set = useCallback(
    <K extends keyof MedicalCaseData>(key: K, value: MedicalCaseData[K]) => {
      setData((prev) => ({ ...prev, [key]: value }))
    },
    []
  )

  const handleSave = async () => {
    const patientId = activePatient?.id
    if (!patientId) {
      setSaveMessage({
        type: "error",
        text: "Không tìm thấy thông tin bệnh nhân.",
      })
      return
    }

    setIsSaving(true)
    setSaveMessage(null)

    try {
      await saveMedicalCase(
        patientId,
        data as unknown as Record<string, unknown>
      )
      setSaveMessage({ type: "success", text: "Đã lưu bệnh án thành công!" })
      setTimeout(() => setSaveMessage(null), 3000)
    } catch {
      setSaveMessage({
        type: "error",
        text: "Lưu bệnh án thất bại. Vui lòng thử lại.",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleReset = () => {
    if (confirm("Bạn có chắc muốn xóa toàn bộ dữ liệu đã nhập?")) {
      setData({
        ...defaultData,
        ...patientDefaults,
      })
    }
  }

  return {
    data,
    set,
    isLoading,
    isSaving,
    saveMessage,
    handleSave,
    handleReset,
  }
}
