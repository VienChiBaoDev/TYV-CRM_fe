import { VISIT_STATUSES } from "@/app/medical-records/constants/visit-form"
import type { Visit } from "@/app/medical-records/interfaces/types"
import { longTextareaClassName } from "./visit-form-config"

interface Props {
  visit: Partial<Visit>
  updateVisit: (patch: Partial<Visit>) => void
  showPulseDiagnosis?: boolean
}

export function VisitExamSection({
  visit,
  updateVisit,
  showPulseDiagnosis = true,
}: Props) {
  return (
    <>
      <div>
        <label className="mb-1 block text-[11px] font-bold text-slate-500 uppercase">
          Trạng thái tiến trình
        </label>
        <div className="flex flex-wrap gap-2">
          {VISIT_STATUSES.map((stat) => (
            <button
              key={stat}
              type="button"
              onClick={() => updateVisit({ status: stat })}
              className={`cursor-pointer rounded-lg border px-3 py-1 text-xs font-semibold transition-colors ${
                visit.status === stat
                  ? "border-emerald-600 bg-emerald-600 text-white"
                  : "border-slate-205 bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {stat}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-bold text-slate-500 uppercase">
          Triệu chứng & bệnh sử bệnh nhân
        </label>
        <textarea
          value={visit.symptoms || ""}
          onChange={(e) => updateVisit({ symptoms: e.target.value })}
          rows={8}
          className={longTextareaClassName}
          placeholder="Mô tả các triệu chứng mệt mỏi, nóng dạ dạ, nhức mỏi xương khớp..."
        />
      </div>

      {showPulseDiagnosis ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <span className="mb-2 block text-[10px] font-bold text-slate-500 uppercase">
            Mạch chẩn
          </span>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-[10px] font-medium text-slate-600">
                Mạch tả(Trái)
              </label>
              <input
                type="text"
                value={visit.pulseDiagnosis?.ta || ""}
                onChange={(e) =>
                  updateVisit({
                    pulseDiagnosis: {
                      ta: e.target.value,
                      huu: visit.pulseDiagnosis?.huu || "",
                      bung: visit.pulseDiagnosis?.bung || "",
                    },
                  })
                }
                className="border-slate-250 mt-1 w-full rounded-md border bg-white px-2 py-1 text-xs"
                placeholder="e.g. Tế sắc, trầm tế"
              />
            </div>
            <div>
              <label className="block text-[10px] font-medium text-slate-600">
                Mạch hữu(Phải)
              </label>
              <input
                type="text"
                value={visit.pulseDiagnosis?.huu || ""}
                onChange={(e) =>
                  updateVisit({
                    pulseDiagnosis: {
                      ta: visit.pulseDiagnosis?.ta || "",
                      huu: e.target.value,
                      bung: visit.pulseDiagnosis?.bung || "",
                    },
                  })
                }
                className="border-slate-250 mt-1 w-full rounded-md border bg-white px-2 py-1 text-xs"
                placeholder="e.g. Tế"
              />
            </div>
            <div>
              <label className="block text-[10px] font-medium text-slate-600">
                Thiệt chẩn(Nhìn lưỡi)
              </label>
              <input
                type="text"
                value={visit.pulseDiagnosis?.bung || ""}
                onChange={(e) =>
                  updateVisit({
                    pulseDiagnosis: {
                      ta: visit.pulseDiagnosis?.ta || "",
                      huu: visit.pulseDiagnosis?.huu || "",
                      bung: e.target.value,
                    },
                  })
                }
                className="border-slate-250 mt-1 w-full rounded-md border bg-white px-2 py-1 text-xs"
                placeholder="Lưỡi hồng, rêu trắng mỏng"
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
