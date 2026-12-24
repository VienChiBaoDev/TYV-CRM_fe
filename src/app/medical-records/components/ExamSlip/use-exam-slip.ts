import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

import { useMedicalRecordContext } from "@/app/medical-records/hooks/use-medical-record-context"
import {
  fetchExamSlip,
  saveExamSlip,
} from "@/app/medical-records/services/exam-slip-service"
import {
  buildExamSlipDefaults,
  mergeSavedExamSlip,
  type ExamSlipData,
} from "./exam-slip-types"

export interface ExamSlipSavedInfo {
  readonly formData: Record<string, unknown>
  readonly updatedAt: string
  readonly updatedByName: string | null
}

/** Phiếu đã lưu (hoặc null) của một lần khám, gắn với khoá khách + lần khám đã tải. */
interface LoadedSlip {
  readonly key: string
  readonly saved: ExamSlipSavedInfo | null
}

/** Nội dung đang sửa tay trên phiếu, chỉ có hiệu lực với đúng lần khám đã sửa. */
interface SlipEdits {
  readonly key: string
  readonly data: ExamSlipData
}

/** Phiếu khám bệnh của lần khám đang chọn: tải bản đã lưu, sửa, lưu, in. */
export function useExamSlip() {
  const { activePatient, activeVisit, printRequested, setPrintRequested } =
    useMedicalRecordContext()

  const patientId = activePatient.id
  const visitId = activeVisit?.id ?? null
  const slipKey = `${patientId}:${visitId ?? ""}`
  const canSave = Boolean(patientId && visitId)

  const [loaded, setLoaded] = useState<LoadedSlip | null>(null)
  const [edits, setEdits] = useState<SlipEdits | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (!patientId || !visitId) return

    const key = `${patientId}:${visitId}`
    let cancelled = false

    fetchExamSlip(patientId, visitId)
      .then((response) => {
        if (cancelled) return
        setLoaded({
          key,
          saved: response?.formData
            ? {
                formData: response.formData,
                updatedAt: response.updatedAt,
                updatedByName: response.updatedByName,
              }
            : null,
        })
      })
      .catch(() => {
        if (cancelled) return
        toast.error("Không tải được phiếu khám bệnh đã lưu.")
        setLoaded({ key, saved: null })
      })

    return () => {
      cancelled = true
    }
  }, [patientId, visitId])

  const isLoading = canSave && loaded?.key !== slipKey
  const savedInfo = loaded?.key === slipKey ? loaded.saved : null

  // Chưa lưu thì phiếu luôn theo dữ liệu mới nhất của lần khám; đã lưu thì lấy bản đã lưu
  const defaults = useMemo(
    () => buildExamSlipDefaults(activePatient, activeVisit),
    [activePatient, activeVisit]
  )
  const baseline = useMemo(
    () =>
      savedInfo ? mergeSavedExamSlip(defaults, savedInfo.formData) : defaults,
    [defaults, savedInfo]
  )
  const data = edits?.key === slipKey ? edits.data : baseline
  const isDirty =
    !isLoading && JSON.stringify(data) !== JSON.stringify(baseline)

  // Nút "Phiếu khám bệnh" ở đầu trang chuyển sang tab này rồi bật cờ in
  useEffect(() => {
    if (!printRequested || isLoading) return

    const frame = requestAnimationFrame(() => {
      window.print()
      setPrintRequested(false)
    })

    return () => cancelAnimationFrame(frame)
  }, [printRequested, isLoading, setPrintRequested])

  const set = <K extends keyof ExamSlipData>(
    key: K,
    value: ExamSlipData[K]
  ) => {
    setEdits({ key: slipKey, data: { ...data, [key]: value } })
  }

  const handleSave = async () => {
    if (!patientId || !visitId) return

    const formData = data as unknown as Record<string, unknown>
    setIsSaving(true)
    try {
      const response = await saveExamSlip(patientId, visitId, formData)
      setLoaded({
        key: `${patientId}:${visitId}`,
        saved: {
          formData,
          updatedAt: response.updatedAt,
          updatedByName: response.updatedByName,
        },
      })
      setEdits(null)
      toast.success("Đã lưu phiếu khám bệnh.")
    } catch {
      toast.error("Lưu phiếu khám bệnh thất bại. Vui lòng thử lại.")
    } finally {
      setIsSaving(false)
    }
  }

  /** Điền lại từ dữ liệu lần khám; chưa lưu cho tới khi bấm Lưu. */
  const handleRefill = () => {
    if (
      confirm(
        "Điền lại phiếu từ dữ liệu lần khám? Nội dung đã sửa tay trên phiếu sẽ bị thay."
      )
    ) {
      setEdits({ key: slipKey, data: defaults })
    }
  }

  return {
    data,
    set,
    canSave,
    isLoading,
    isSaving,
    isDirty,
    savedInfo,
    handleSave,
    handleRefill,
  }
}
