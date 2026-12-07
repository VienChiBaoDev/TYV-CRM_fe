import type { Visit } from "@/app/medical-records/interfaces/types"
import { Sparkles } from "lucide-react"
import { FormulaPickerCombobox } from "@/app/prescription-formulas/components/FormulaPickerCombobox"
import { visitInputClassName } from "./visit-form-config"
import type { useVisitAiTools } from "./use-visit-ai-tools"

interface Props {
  visit: Partial<Visit>
  updateVisit: (patch: Partial<Visit>) => void
  isSubmittingVisit: boolean
  aiTools: ReturnType<typeof useVisitAiTools>
}

export function VisitPrescriptionSection({
  visit,
  updateVisit,
  isSubmittingVisit,
  aiTools,
}: Props) {
  const {
    isApplyingFormula,
    isSuggestingAi,
    aiRationale,
    handleApplyFormula,
    handleAiSuggest,
  } = aiTools

  return (
    <>
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => {
            void handleAiSuggest()
          }}
          disabled={isSuggestingAi || isSubmittingVisit}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-emerald-900 transition-colors hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          <Sparkles className="h-4 w-4" />
          {isSuggestingAi
            ? "Đang chẩn đoán..."
            : "AI chẩn đoán và kê đơn thuốc"}
        </button>
        {aiRationale && (
          <p className="rounded-lg border border-amber-100 bg-amber-50 px-3 py-2 text-[11px] leading-relaxed whitespace-pre-wrap text-amber-950">
            <span className="font-semibold">Gợi ý AI: </span>
            {aiRationale}
          </p>
        )}
      </div>

      <div className="mb-2 flex items-center justify-between">
        <span className="text-[10px] font-bold text-slate-500 uppercase">
          Công thức mẫu
        </span>
        <FormulaPickerCombobox
          loading={isApplyingFormula}
          onSelect={(formula) => {
            void handleApplyFormula(formula)
          }}
        />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase">
            Kê đơn
          </label>
          <input
            type="text"
            value={visit.prescriptionFormula || ""}
            onChange={(e) =>
              updateVisit({ prescriptionFormula: e.target.value })
            }
            className={visitInputClassName}
            placeholder="e.g. TIỂU SÀI HỒ GIA GIẢM"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase">
            Liều lượng uống
          </label>
          <input
            type="text"
            value={visit.prescriptionDosage || ""}
            onChange={(e) =>
              updateVisit({ prescriptionDosage: e.target.value })
            }
            className={visitInputClassName}
            placeholder="e.g. 7 THÁNG x 14 TÚI 150ML"
          />
        </div>
      </div>
    </>
  )
}
