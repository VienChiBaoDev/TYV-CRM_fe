import { Loader2 } from "lucide-react"

import { MedicalCaseActionBar } from "./MedicalCaseActionBar"
import { MedicalCaseHeader } from "./MedicalCaseHeader"
import { SectionCase } from "./SectionCase"
import { SectionGeneral } from "./SectionGeneral"
import { SectionSummary } from "./SectionSummary"
import { useMedicalCase } from "./use-medical-case"
import "./medical-case-form.css"

export default function MedicalCaseForm() {
  const {
    data,
    set,
    isLoading,
    isSaving,
    saveMessage,
    handleSave,
    handleReset,
  } = useMedicalCase()

  if (isLoading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: 300,
        }}
      >
        <Loader2 className="h-8 w-8 animate-spin text-emerald-700" />
        <span style={{ marginLeft: 12, color: "#64748b" }}>
          Đang tải bệnh án...
        </span>
      </div>
    )
  }

  return (
    <div
      id="medical-case-print"
      className="mc-print-root"
      style={{ maxHeight: "80vh", overflowY: "auto", padding: "12px 0" }}
    >
      <div className="mc-paper">
        <MedicalCaseHeader data={data} set={set} />

        <SectionGeneral data={data} set={set} />

        <hr className="mc-separator" />

        <SectionCase data={data} set={set} />

        <hr className="mc-separator" />

        <SectionSummary data={data} set={set} />
      </div>

      <MedicalCaseActionBar
        isSaving={isSaving}
        saveMessage={saveMessage}
        onSave={handleSave}
        onReset={handleReset}
      />
    </div>
  )
}
