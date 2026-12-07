import { toast } from "sonner"
import { type Herb, type Visit } from "@/app/medical-records/interfaces/types"
import { applyFormulaToVisit } from "@/app/prescription-formulas/utils/apply-formula-to-visit"
import { type PrescriptionFormula } from "@/app/prescription-formulas/types/prescription-formula"
import { suggestVisitPrescription } from "@/app/medical-records/services/ai-prescription-service"
import { getApiErrorMessage } from "@/app/medical-records/mappers/map-visit-request"
import { useState } from "react"

export function useVisitAiTools({
  patientId,
  visit,
  updateVisit,
}: {
  patientId: string | undefined
  visit: Partial<Visit>
  updateVisit: (patch: Partial<Visit>) => void
}) {
  const [isApplyingFormula, setIsApplyingFormula] = useState(false)
  const [isSuggestingAi, setIsSuggestingAi] = useState(false)
  const [aiRationale, setAiRationale] = useState<string | null>(null)

  const handleApplyFormula = async (formula: PrescriptionFormula) => {
    setIsApplyingFormula(true)
    try {
      const applied = await applyFormulaToVisit(formula)
      updateVisit({
        prescriptionFormula: applied.prescriptionFormula,
        prescriptionDosage: applied.prescriptionDosage,
        herbs: applied.herbs,
      })
    } catch {
      toast.error("Không thể áp dụng công thức. Vui lòng thử lại.")
    } finally {
      setIsApplyingFormula(false)
    }
  }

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

      updateVisit({
        prescriptionFormula:
          suggestion.prescriptionFormula || visit.prescriptionFormula,
        prescriptionDosage:
          suggestion.prescriptionDosage || visit.prescriptionDosage,
        herbs: herbs.length > 0 ? herbs : visit.herbs,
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
    isApplyingFormula,
    isSuggestingAi,
    aiRationale,
    handleApplyFormula,
    handleAiSuggest,
  }
}
