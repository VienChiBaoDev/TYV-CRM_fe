import { type Visit } from "@/app/medical-records/interfaces/types"
import {
  visitInputClassName,
  VISIT_MODE_OPTIONS,
  resolveLocationValue,
} from "./visit-form-config"
import { VisitFormSelect } from "./VisitFormSelect"

interface Props {
  visit: Partial<Visit>
  updateVisit: (patch: Partial<Visit>) => void
  doctorSelectOptions: readonly { value: string; label: string }[]
  isDoctorsLoading: boolean
  locationOptions: readonly { value: string; label: string }[]
}

export function VisitGeneralSection({
  visit,
  updateVisit,
  doctorSelectOptions,
  isDoctorsLoading,
  locationOptions,
}: Props) {
  return (
    <>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase">
            Tiêu đề lần khám
          </label>
          <input
            type="text"
            value={visit.title || ""}
            onChange={(e) => updateVisit({ title: e.target.value })}
            className={visitInputClassName}
            placeholder="e.g. Tái khám tuần 2"
            required
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase">
            Ngày khám
          </label>
          <input
            type="text"
            value={visit.date || ""}
            onChange={(e) => updateVisit({ date: e.target.value })}
            className={`${visitInputClassName} font-mono`}
            placeholder="DD/MM/YYYY"
            required
          />
        </div>
        <VisitFormSelect
          id="visit-doctor"
          label="Bác sĩ khám"
          value={visit.doctor || ""}
          onValueChange={(value) => updateVisit({ doctor: value })}
          options={doctorSelectOptions}
          disabled={isDoctorsLoading}
          placeholder="Chọn bác sĩ"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
        <VisitFormSelect
          id="visit-mode"
          label="Hình thức"
          value={visit.mode || "Trực tiếp"}
          onValueChange={(value) =>
            updateVisit({ mode: value as Visit["mode"] })
          }
          options={VISIT_MODE_OPTIONS}
        />
        <VisitFormSelect
          id="visit-location"
          label="Địa điểm"
          value={resolveLocationValue(visit.location, locationOptions)}
          onValueChange={(value) => updateVisit({ location: value })}
          options={locationOptions}
        />
        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase">
            Huyết áp
          </label>
          <input
            type="text"
            value={visit.bloodPressure || ""}
            onChange={(e) => updateVisit({ bloodPressure: e.target.value })}
            className={`${visitInputClassName} font-mono`}
            placeholder="120/80"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase">
            Mạch (nhịp tim)
          </label>
          <input
            type="text"
            value={visit.pulse || ""}
            onChange={(e) => updateVisit({ pulse: e.target.value })}
            className={`${visitInputClassName} font-mono`}
            placeholder="75"
          />
        </div>
      </div>
    </>
  )
}
