import type { Visit } from "@/app/medical-records/interfaces/types"
import { longTextareaClassName } from "./visit-form-config"

interface Props {
  visit: Partial<Visit>
  updateVisit: (patch: Partial<Visit>) => void
}

export function VisitDiagnosisSection({ visit, updateVisit }: Props) {
  return (
    <>
      <div>
        <label className="block text-[11px] font-bold text-slate-500 uppercase">
          Chuẩn đoán
        </label>
        <textarea
          value={visit.labResults || ""}
          onChange={(e) => updateVisit({ labResults: e.target.value })}
          rows={3}
          className={longTextareaClassName}
          placeholder="Nhập chuẩn đoán..."
        />
      </div>
    </>
  )
}
