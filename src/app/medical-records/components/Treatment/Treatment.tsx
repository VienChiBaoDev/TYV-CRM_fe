import { useQuery } from "@tanstack/react-query"
import { useState, type ReactNode } from "react"
import { useParams } from "react-router-dom"
import { treatmentHistoryQueryOptions } from "../../queries/patient-treatment-query"
import TreatmentAction from "./TreatmentAction"
import { TreatmentHistoryTable } from "./TreatmentHistoryTable"

export default function Treatment({
  toolbarStart,
}: {
  toolbarStart?: ReactNode
}) {
  const { patientId = "" } = useParams()
  const { data = [], isLoading } = useQuery(
    treatmentHistoryQueryOptions(patientId)
  )
  const [treatment, setTreatment] = useState(false)

  return (
    <div>
      {treatment ? (
        <div className="space-y-3">
          {toolbarStart}
          <TreatmentAction onClose={() => setTreatment(false)} />
        </div>
      ) : (
        <TreatmentHistoryTable
          data={data}
          loading={isLoading}
          onStartTreatment={() => setTreatment(true)}
          toolbarStart={toolbarStart}
        />
      )}
    </div>
  )
}
