import { useState } from "react"
import { FollowUpSchedule } from "./FollowUpSchedule"
import { ClinicalAssessmentScale } from "./ClinicalAssessmentScale"
import type { FollowUpListTab } from "../types/follow-up-tab"

export function StandardMedicalRecord() {
  const [tab, setTab] = useState<FollowUpListTab>("upcoming")

  return (
    <div className="p-4">
      <FollowUpSchedule tab={tab} onTabChange={setTab} />
      <ClinicalAssessmentScale followUpScope={tab} />
    </div>
  )
}