import { toast } from "sonner"
import {
  type Herb,
  type Visit,
  type VisitPrescription,
} from "@/app/medical-records/interfaces/types"
import { suggestVisitPrescription } from "@/app/medical-records/services/ai-prescription-service"
import { getApiErrorMessage } from "@/app/medical-records/mappers/map-visit-request"
import { useState } from "react"

export function useVisitAiTools({
  patientId,
  visit,
  prescriptions,
  updateVisit,
}: {
  patientId: string | undefined
  visit: Partial<Visit>
  prescriptions: VisitPrescription[]
  updateVisit: (patch: Partial<Visit>) => void
}) {
  const [isSuggestingAi, setIsSuggestingAi] = useState(false)
  const [aiRationale, setAiRationale] = useState<string | null>(null)

  const handleAiSuggest = async () => {
    const symptoms = visit.symptoms?.trim()
    if (!patientId) {
      toast.error("Không tìm thấy thông tin bệnh nhân.")
      return
    }
    if (!symptoms) {
      toast.error("Nhập triệu chứng & bệnh sử trước khi gợi ý AI.")
      return
    }

    setIsSuggestingAi(true)
    setAiRationale(null)
    try {
      const suggestion = await suggestVisitPrescription(patientId, {
        symptoms,
        bloodPressure: visit.bloodPressure || undefined,
        pulse: visit.pulse || undefined,
        labResults: visit.labResults || undefined,
        pulseDiagnosis: visit.pulseDiagnosis
          ? {
              ta: visit.pulseDiagnosis.ta || undefined,
              huu: visit.pulseDiagnosis.huu || undefined,
              bung: visit.pulseDiagnosis.bung || undefined,
            }
          : undefined,
      })

      const herbs: Herb[] = suggestion.herbs.map((herb) => {
        const quantity = Number.parseFloat(
          herb.weight.replace(/[^\d.,]/g, "").replace(",", ".")
        )
        const qty =
          Number.isFinite(quantity) && quantity > 0 ? quantity : undefined
        return {
          name: herb.name,
          weight: herb.weight,
          medicineId: herb.medicineId ?? undefined,
          unit: herb.unit ?? undefined,
          quantity: qty,
        }
      })

      const [current, ...rest] = prescriptions
      updateVisit({
        prescriptions: [
          {
            ...current,
            formula: suggestion.prescriptionFormula || current.formula,
            dosage: suggestion.prescriptionDosage || current.dosage,
            herbs: herbs.length > 0 ? herbs : current.herbs,
          },
          ...rest,
        ],
      })

      setAiRationale(
        [
          suggestion.diagnosis
            ? `Chẩn đoán YHCT: ${suggestion.diagnosis}`
            : null,
          suggestion.rationale,
          ...(suggestion.warnings ?? []),
        ]
          .filter(Boolean)
          .join("\n")
      )

      const unmatched = suggestion.herbs.filter((h) => !h.matchedFromCatalog)
      if (unmatched.length > 0) {
        toast.warning(
          `Đã điền gợi ý AI. ${unmatched.length} vị chưa khớp kho — hãy chọn lại từ danh mục.`
        )
      } else {
        toast.success("Đã điền gợi ý AI — vui lòng kiểm tra trước khi lưu.")
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    } finally {
      setIsSuggestingAi(false)
    }
  }

  return {
    isSuggestingAi,
    aiRationale,
    handleAiSuggest,
  }
}
