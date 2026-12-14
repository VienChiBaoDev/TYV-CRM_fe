import type { ClinicalFormState } from "@/app/medical-records/schemas/clinical-intake-form"
import { emptyClinicalForm } from "@/app/medical-records/schemas/clinical-intake-form"
import type {
  VisitIntake,
  VisitIntakePayload,
} from "@/app/medical-records/services/visit-intake-api"
import { toNumber } from "@/app/medical-records/utils/clinical-intake"

const text = (value: string | null | undefined) => value ?? ""
const num = (value: number | null | undefined) =>
  value === null || value === undefined ? "" : String(value)

export function intakeToForm(intake: VisitIntake | null): ClinicalFormState {
  if (!intake) return emptyClinicalForm
  const lifeChips: Record<string, string[]> = {}
  for (const [key, value] of Object.entries(intake.life)) {
    if (Array.isArray(value)) lifeChips[key] = value
  }
  const nocturia = intake.life.nocturia
  const cycle = intake.life.cycle
  return {
    reason: text(intake.reason),
    onset: text(intake.onset),
    onsetType: text(intake.onsetType),
    site: text(intake.site),
    worstSymptom: text(intake.worstSymptom),
    painScale: intake.painScale,
    previousTreatment: text(intake.previousTreatment),
    bringDocs:
      intake.bringDocs === null ? "" : intake.bringDocs ? "Có" : "Không",
    safety: intake.safety,
    safetyNote: text(intake.safetyNote),
    allergy: text(intake.allergy),
    noAllergy: intake.noAllergy,
    pregnancyStatus: text(intake.pregnancyStatus),
    pregnancyWeek: text(intake.pregnancyWeek),
    medications: text(intake.medications),
    otherHistory: text(intake.otherHistory),
    obstetricHistory: text(intake.obstetricHistory),
    habits: text(intake.habits),
    familyHistory: text(intake.familyHistory),
    lifeChips,
    nocturia: typeof nocturia === "string" ? nocturia : "",
    cycle: typeof cycle === "string" ? cycle : "",
    systolic: num(intake.systolic),
    diastolic: num(intake.diastolic),
    pulse: num(intake.pulse),
    temperature: num(intake.temperature),
    spo2: num(intake.spo2),
    weightKg: num(intake.weightKg),
    heightCm: num(intake.heightCm),
    spine: intake.spine,
    redFlag: intake.redFlag,
    redFlagNote: text(intake.redFlagNote),
    goal: text(intake.goal),
    timePreference: intake.timePreference,
    infectionControl: intake.infectionControl,
    checkedById: text(intake.checkedById),
    alertAcknowledged: intake.alertAcknowledged,
  }
}

export function formToPayload(form: ClinicalFormState): VisitIntakePayload {
  const life: Record<string, string[] | string> = { ...form.lifeChips }
  if (form.nocturia.trim()) life.nocturia = form.nocturia.trim()
  if (form.cycle.trim()) life.cycle = form.cycle.trim()
  return {
    reason: form.reason.trim() || null,
    onset: form.onset.trim() || null,
    onsetType: form.onsetType || null,
    site: form.site.trim() || null,
    worstSymptom: form.worstSymptom.trim() || null,
    painScale: form.painScale,
    previousTreatment: form.previousTreatment.trim() || null,
    bringDocs: form.bringDocs === "" ? null : form.bringDocs === "Có",
    safety: form.safety,
    safetyNote: form.safetyNote.trim() || null,
    allergy: form.allergy.trim() || null,
    noAllergy: form.noAllergy,
    pregnancyStatus: form.pregnancyStatus || null,
    pregnancyWeek: form.pregnancyWeek.trim() || null,
    medications: form.medications.trim() || null,
    otherHistory: form.otherHistory.trim() || null,
    obstetricHistory: form.obstetricHistory.trim() || null,
    habits: form.habits.trim() || null,
    familyHistory: form.familyHistory.trim() || null,
    life,
    systolic: toNumber(form.systolic),
    diastolic: toNumber(form.diastolic),
    pulse: toNumber(form.pulse),
    temperature: toNumber(form.temperature),
    spo2: toNumber(form.spo2),
    weightKg: toNumber(form.weightKg),
    heightCm: toNumber(form.heightCm),
    spine: form.spine,
    redFlag: form.redFlag,
    redFlagNote: form.redFlag ? form.redFlagNote.trim() || null : null,
    goal: form.goal.trim() || null,
    timePreference: form.timePreference,
    infectionControl: form.infectionControl,
    checkedById: form.checkedById || null,
    alertAcknowledged: form.alertAcknowledged,
  }
}
