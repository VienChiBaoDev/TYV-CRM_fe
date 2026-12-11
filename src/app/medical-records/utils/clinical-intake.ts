import {
  ALERT_THRESHOLDS,
  SAFETY_QUESTIONS,
} from "@/app/medical-records/constants/clinical-intake"
import type { ClinicalFormState } from "@/app/medical-records/schemas/clinical-intake-form"

export type AlertLevel = "danger" | "warn" | "info"

export interface ClinicalAlert {
  level: AlertLevel
  text: string
}

/** Số từ ô nhập (chấp nhận dấu phẩy), null nếu trống hoặc sai. */
export const toNumber = (value: string): number | null => {
  const parsed = Number(value.replace(",", "."))
  return value.trim() && Number.isFinite(parsed) ? parsed : null
}

/** BMI làm tròn 1 chữ số, null nếu thiếu cân nặng hoặc chiều cao. */
export function computeBmi(weightKg: string, heightCm: string): number | null {
  const weight = toNumber(weightKg)
  const height = toNumber(heightCm)
  if (!weight || !height) return null
  const meters = height / 100
  return Math.round((weight / (meters * meters)) * 10) / 10
}

const LEVEL_ORDER: Record<AlertLevel, number> = { danger: 0, warn: 1, info: 2 }

/** Cảnh báo tự động từ sinh hiệu, thang đau, tiền sử an toàn, thai kỳ, dị ứng. */
export function buildClinicalAlerts(
  form: ClinicalFormState,
  patient: { age: number }
): ClinicalAlert[] {
  const t = ALERT_THRESHOLDS
  const alerts: ClinicalAlert[] = []
  const add = (level: AlertLevel, message: string) =>
    alerts.push({ level, text: message })

  const sys = toNumber(form.systolic)
  const dia = toNumber(form.diastolic)
  const pulse = toNumber(form.pulse)
  const temp = toNumber(form.temperature)
  const spo2 = toNumber(form.spo2)
  const cobb = toNumber(form.spine.cobb ?? "")

  if ((sys ?? 0) >= t.sysCrit || (dia ?? 0) >= t.diaCrit) {
    add(
      "danger",
      `Huyết áp rất cao ${sys ?? "?"}/${dia ?? "?"} mmHg: báo bác sĩ ngay, chưa làm thủ thuật`
    )
  } else if ((sys ?? 0) >= t.sysHigh || (dia ?? 0) >= t.diaHigh) {
    add("warn", `Huyết áp cao ${sys ?? "?"}/${dia ?? "?"} mmHg`)
  }
  if (sys !== null && sys < t.sysLow) {
    add("warn", `Huyết áp thấp ${sys} mmHg: nguy cơ vựng châm`)
  }
  if (pulse !== null && pulse > t.pulseHigh) {
    add("warn", `Mạch nhanh ${pulse} lần/phút`)
  }
  if (pulse !== null && pulse < t.pulseLow) {
    add("warn", `Mạch chậm ${pulse} lần/phút`)
  }
  if (temp !== null && temp >= t.tempHigh) add("warn", `Sốt ${temp}°C`)
  if (spo2 !== null && spo2 < t.spo2Crit) {
    add("danger", `SpO2 ${spo2}%: báo bác sĩ ngay`)
  } else if (spo2 !== null && spo2 < t.spo2Low) {
    add("warn", `SpO2 thấp ${spo2}%`)
  }
  if (form.painScale !== null && form.painScale >= t.painHigh) {
    add("warn", `Đau nặng ${form.painScale}/10`)
  }
  if (cobb !== null && cobb >= t.cobbHigh) {
    add(
      "warn",
      `Góc vẹo ước tính ${cobb}°: cân nhắc chỉ định chẩn đoán hình ảnh`
    )
  }

  if (
    form.pregnancyStatus === "Đang mang thai" ||
    form.pregnancyStatus === "Nghi ngờ có thai"
  ) {
    add(
      "danger",
      `${form.pregnancyStatus}${form.pregnancyWeek ? ` (${form.pregnancyWeek} tuần)` : ""}: bác sĩ xác nhận huyệt/thuốc chống chỉ định trong thai kỳ`
    )
  }
  if (form.pregnancyStatus === "Đang cho con bú") {
    add("info", "Đang cho con bú: lưu ý khi kê thuốc")
  }

  if (form.allergy.trim()) add("danger", `Dị ứng: ${form.allergy.trim()}`)
  else if (!form.noAllergy) add("info", "Chưa xác nhận tình trạng dị ứng")

  for (const question of SAFETY_QUESTIONS) {
    if (form.safety[question.key] === "Có" && question.warning) {
      add(question.warning.level, question.warning.text)
    }
  }
  const unknown = SAFETY_QUESTIONS.filter(
    (question) => form.safety[question.key] === "Không rõ"
  ).map((question) => question.label.split(",")[0])
  if (unknown.length > 0) {
    add("info", `Người bệnh chưa rõ: ${unknown.join("; ")}`)
  }

  if (form.redFlag) {
    add(
      "danger",
      `Cờ đỏ: ${form.redFlagNote.trim() || "chưa ghi rõ"}, báo bác sĩ ngay`
    )
  }
  if (patient.age >= t.elderlyAge) {
    add("info", `Người cao tuổi (${patient.age} tuổi)`)
  }
  if (!form.systolic || !form.diastolic || !form.pulse) {
    add("info", "Chưa đủ sinh hiệu (huyết áp, mạch)")
  }

  return alerts.sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level])
}

/** Chỉ giữ chữ số (và dấu chấm nếu cho phép số thập phân). */
export function sanitizeNumber(value: string, decimal = false): string {
  const cleaned = value.replace(decimal ? /[^\d.,]/g : /\D/g, "")
  return decimal ? cleaned.replace(",", ".") : cleaned
}
