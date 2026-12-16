import type { ReactNode } from "react"
import { createPortal } from "react-dom"

import { getHerbUsageMethodLabel } from "@/app/medical-records/constants/herb-usage-method"
import { formatIsoDateToVi } from "@/app/medical-records/constants/visit-form"
import type { Patient, Visit } from "@/app/medical-records/interfaces/types"
import logoUrl from "./logo.png"
import "./exam-slip-print.css"

interface ExamSlipProps {
  patient: Patient
  /** Lần khám đang chọn; null nếu khách chưa có lần khám nào */
  visit: Visit | null
}

const DOTS = "……………"

/** Giá trị đã có thì in ra, chưa có thì để dòng chấm cho bác sĩ viết tay. */
function Fill({ value, dots = DOTS }: { value?: string; dots?: string }) {
  return value ? (
    <span className="fill">{value}</span>
  ) : (
    <span className="dots">{dots}</span>
  )
}

function Check({ on, children }: { on: boolean; children: ReactNode }) {
  return (
    <span className="check">
      <i className={on ? "on" : ""} />
      {children}
    </span>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  )
}

/** Dòng kẻ trống, có thể điền sẵn nội dung ở dòng đầu. */
function Lines({ count, text }: { count: number; text?: string }) {
  const rows = text ? text.split("\n") : []
  const total = Math.max(count, rows.length)
  return (
    <>
      {Array.from({ length: total }, (_, index) => (
        <div key={index} className="line">
          {rows[index]}
        </div>
      ))}
    </>
  )
}

function viDate(date: string): string {
  return /^\d{4}-\d{2}-\d{2}/.test(date)
    ? formatIsoDateToVi(date.slice(0, 10))
    : date
}

/** Nội dung phiếu khám bệnh theo mẫu của phòng khám, dùng cho cả bản xem trước và bản in. */
export function ExamSlipDocument({ patient, visit }: ExamSlipProps) {
  const firstVisit = patient.visits[0]
  const isFollowUp = Boolean(visit && visit.visitNumber > 1)
  const prescription = visit?.prescriptions[0]

  const condition = [
    visit?.symptoms,
    visit?.pulseDiagnosis.ta && `Mạch tả: ${visit.pulseDiagnosis.ta}`,
    visit?.pulseDiagnosis.huu && `Mạch hữu: ${visit.pulseDiagnosis.huu}`,
    visit?.pulseDiagnosis.bung && `Bụng: ${visit.pulseDiagnosis.bung}`,
  ]
    .filter(Boolean)
    .join("\n")

  const [systolic, diastolic] = (visit?.bloodPressure ?? "").split("/")
  const bloodPressure = diastolic ? `${systolic}/${diastolic}` : systolic

  const herbs = (visit?.prescriptions ?? [])
    .flatMap((item) => item.herbs)
    .map((herb) => `${herb.name} ${herb.weight}${herb.unit ?? ""}`.trim())

  const prescriptionNote = [
    prescription?.usageMethod &&
      getHerbUsageMethodLabel(prescription.usageMethod),
    prescription?.dosage,
  ]
    .filter(Boolean)
    .join(", ")

  return (
    <div className="exam-slip">
      <header className="head">
        <img src={logoUrl} alt="" className="logo" />
        <div className="clinic">
          <b>PHÒNG KHÁM CHUYÊN KHOA YHCT</b>
          <strong>HOÀ Y VIÊN</strong>
          <span>
            Địa chỉ: <Fill dots="………………………………………………" />
          </span>
          <span>
            Hotline: <Fill dots="……………………" /> &nbsp; Website:{" "}
            <Fill dots="……………………" />
          </span>
        </div>
        <div className="ids">
          <span>
            Mã BN / ID: <Fill value={patient.patientCode} />
          </span>
          <span>
            Số phiếu / No.: <Fill />
          </span>
        </div>
      </header>

      <div className="title">
        <h1>PHIẾU KHÁM BỆNH</h1>
        <p>MEDICAL EXAMINATION RECORD</p>
      </div>

      <p className="meta">
        Ngày khám / Date:{" "}
        <Fill value={visit ? viDate(visit.date) : ""} dots="……/……/20……" />
        &emsp; Bác sĩ khám / Doctor: <Fill value={visit?.doctor} />
      </p>

      <Section title="I.  HÀNH CHÍNH  /  ADMINISTRATION">
        <p>
          1. Họ và tên (In hoa) / Full name in capital:{" "}
          <b>{patient.name.toLocaleUpperCase("vi")}</b>
        </p>
        <p>
          2. Tuổi / Age: <Fill value={patient.age ? String(patient.age) : ""} />
          &emsp; Giới / Gender: <Check on={patient.gender === "Nam"}>
            Nam
          </Check>{" "}
          <Check on={patient.gender === "Nữ"}>Nữ</Check> &emsp; Điện thoại /
          Phone: <Fill value={patient.phone} />
        </p>
        <p>
          3. Địa chỉ / Address: <Fill value={patient.address} dots="" />
        </p>
        {!patient.address && <Lines count={1} />}
        <p>
          4. Ngày bắt đầu / Start of treatment:{" "}
          <Fill
            value={firstVisit ? viDate(firstVisit.date) : ""}
            dots="……/……/20……"
          />
          &emsp; Lần khám:{" "}
          <Check on={Boolean(visit) && !isFollowUp}>Lần đầu</Check>{" "}
          <Check on={isFollowUp}>Tái khám lần</Check>{" "}
          <Fill
            value={isFollowUp && visit ? String(visit.visitNumber - 1) : ""}
            dots="…"
          />
        </p>
      </Section>

      <Section title="II.  TÓM TẮT BỆNH ÁN  /  MEDICAL RECORD SUMMARY">
        <p>5. Tiền sử (bản thân, gia đình, dị ứng) / History:</p>
        <Lines count={2} />
        <p>6. Lý do tới khám / Reason for visit:</p>
        <Lines count={2} />
        <p>7. Dấu hiệu sinh tồn / Vital signs</p>
        <table className="vitals">
          <tbody>
            <tr>
              <th>Mạch</th>
              <th>Huyết áp</th>
              <th>Nhiệt độ</th>
              <th>Cân nặng</th>
              <th>Chiều cao</th>
            </tr>
            <tr>
              <td>{visit?.pulse}</td>
              <td>{bloodPressure}</td>
              <td />
              <td />
              <td />
            </tr>
            <tr className="unit">
              <td>lần/phút</td>
              <td>mmHg</td>
              <td>°C</td>
              <td>kg</td>
              <td>cm</td>
            </tr>
          </tbody>
        </table>
        <p>
          8. Tình trạng bệnh / Clinical condition (triệu chứng, vọng – văn – vấn
          – thiết, mạch chẩn):
        </p>
        <Lines count={6} text={condition} />
        <p>9. Kết quả cận lâm sàng đã có / Available test results:</p>
        <Lines count={2} text={visit?.labResults} />
      </Section>

      <Section title="III.  CHẨN ĐOÁN  /  DIAGNOSIS">
        <p>10. Chẩn đoán YHHĐ / Modern medicine diagnosis:</p>
        <Lines count={1} />
        <p>11. Chẩn đoán theo YHCT / Traditional Medicine diagnosis:</p>
        <p className="sub">– Bệnh danh:</p>
        <Lines count={1} />
        <p className="sub">– Tạng phủ / Thể bệnh:</p>
        <Lines count={1} />
      </Section>

      <Section title="IV.  CHỈ ĐỊNH  /  INDICATION">
        <p>12. Pháp điều trị / Treatment principle:</p>
        <Lines count={2} />
        <p>13. Chỉ định cận lâm sàng / Tests ordered:</p>
        <Lines count={1} />
        <p>14. Chỉ định trị liệu / thủ thuật / Therapy:</p>
        <Lines count={1} />
        <p>
          15. Đơn thuốc / Prescription:{" "}
          <Check on={herbs.length > 0}>Thuốc uống</Check>{" "}
          <Check on={false}>Thuốc dùng ngoài</Check>{" "}
          <Check on={false}>Thuốc Tây y (kèm đơn riêng)</Check>
        </p>
        <ul className="herbs">
          {herbs.map((herb, index) => (
            <li key={index}>{herb}</li>
          ))}
        </ul>
        {herbs.length === 0 && <Lines count={6} />}
        <p>
          Số ngày dùng:{" "}
          <Fill
            value={
              prescription?.doseCount ? String(prescription.doseCount) : ""
            }
            dots="…………"
          />{" "}
          ngày &emsp; Mỗi ngày: <Fill dots="…………" /> túi &emsp; Ghi chú (sắc
          trước/sau…): <Fill value={prescriptionNote} dots="" />
        </p>
      </Section>

      <Section title="V.  LỜI DẶN  /  INSTRUCTION">
        <p>
          – Kiêng ăn:{" "}
          <Fill value={patient.dietRestrictions.join(", ")} dots="" />
        </p>
        <p>– Sinh hoạt, vận động:</p>
        <p>– Kết hợp điều trị:</p>
        <p>– Khác:</p>
        <p>
          – Tuân thủ các lưu ý về ăn uống và sinh hoạt theo lời khuyên của bác
          sĩ.
        </p>
        <p>
          – Hẹn tái khám: sau <Fill dots="…………" /> ngày dùng thuốc, ngày{" "}
          <Fill
            value={
              visit?.followUpPlan?.followUpDate
                ? formatIsoDateToVi(visit.followUpPlan.followUpDate)
                : ""
            }
            dots="……/……/20……"
          />
        </p>
      </Section>

      <div className="sign">
        <div>
          <b>Người bệnh / Patient</b>
          <i>(Ký, ghi rõ họ tên)</i>
        </div>
        <div>
          <span>Ngày …… tháng …… năm 20……</span>
          <b>Bác sĩ khám / Doctor’s Signature</b>
          <i>(Ký, ghi rõ họ tên)</i>
        </div>
      </div>

      <footer className="foot">
        Phòng khám chuyên khoa YHCT Hoà Y Viên – Phiếu khám bệnh
      </footer>
    </div>
  )
}

/** Bản in gắn vào cuối <body>: ẩn trên màn hình, chỉ hiện khi in. */
export function ExamSlipPrintSheet(props: ExamSlipProps) {
  return createPortal(
    <div id="exam-slip-print">
      <ExamSlipDocument {...props} />
    </div>,
    document.body
  )
}
