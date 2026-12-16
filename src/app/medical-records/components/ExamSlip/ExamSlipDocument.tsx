import type { ReactNode } from "react"

import { SlipCheck, SlipInput, SlipLines } from "./exam-slip-fields"
import type { ExamSlipData } from "./exam-slip-types"
import logoUrl from "./logo.png"
import "./exam-slip-print.css"

type SetField = <K extends keyof ExamSlipData>(
  key: K,
  value: ExamSlipData[K]
) => void

interface ExamSlipDocumentProps {
  data: ExamSlipData
  set: SetField
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  )
}

/** Phiếu khám bệnh theo mẫu của phòng khám: sửa trực tiếp trên tờ, in ra đúng như trên màn hình. */
export function ExamSlipDocument({ data, set }: ExamSlipDocumentProps) {
  /** Ô nhập một dòng gắn với một trường của phiếu */
  const input = (
    key: {
      [K in keyof ExamSlipData]: ExamSlipData[K] extends string ? K : never
    }[keyof ExamSlipData],
    label: string,
    width?: string
  ) => (
    <SlipInput
      label={label}
      width={width}
      value={data[key] as string}
      onChange={(value) => set(key, value as ExamSlipData[typeof key])}
    />
  )

  const lines = (
    key:
      | "history"
      | "reason"
      | "condition"
      | "labResults"
      | "modernDiagnosis"
      | "diseaseName"
      | "syndrome"
      | "treatmentPrinciple"
      | "testsOrdered"
      | "therapy"
      | "herbs",
    label: string,
    rows: number
  ) => (
    <SlipLines
      label={label}
      rows={rows}
      value={data[key]}
      onChange={(value) => set(key, value)}
    />
  )

  return (
    <div className="exam-slip">
      <header className="head">
        <img src={logoUrl} alt="" className="logo" />
        <div className="clinic">
          <b>PHÒNG KHÁM CHUYÊN KHOA YHCT</b>
          <strong>HOÀ Y VIÊN</strong>
          <span className="row">
            Địa chỉ: {input("clinicAddress", "Địa chỉ phòng khám")}
          </span>
          <span className="row">
            Hotline: {input("hotline", "Hotline", "9em")}
            &nbsp; Website: {input("website", "Website")}
          </span>
        </div>
        <div className="ids">
          <span>Mã BN / ID: {input("patientCode", "Mã bệnh nhân", "8em")}</span>
          <span>Số phiếu / No.: {input("slipNumber", "Số phiếu", "8em")}</span>
        </div>
      </header>

      <div className="title">
        <h1>PHIẾU KHÁM BỆNH</h1>
        <p>MEDICAL EXAMINATION RECORD</p>
      </div>

      <p className="meta">
        Ngày khám / Date: {input("examDate", "Ngày khám", "7em")}
        &emsp; Bác sĩ khám / Doctor: {input("doctor", "Bác sĩ khám", "14em")}
      </p>

      <Section title="I.  HÀNH CHÍNH  /  ADMINISTRATION">
        <p className="row">
          1. Họ và tên (In hoa) / Full name in capital:{" "}
          <SlipInput
            label="Họ và tên"
            className="upper"
            value={data.fullName}
            onChange={(value) => set("fullName", value.toLocaleUpperCase("vi"))}
          />
        </p>
        <p className="row">
          2. Tuổi / Age: {input("age", "Tuổi", "3.5em")}
          &emsp; Giới / Gender:{" "}
          <SlipCheck
            checked={data.gender === "Nam"}
            onToggle={() => set("gender", data.gender === "Nam" ? "" : "Nam")}
          >
            Nam
          </SlipCheck>
          <SlipCheck
            checked={data.gender === "Nữ"}
            onToggle={() => set("gender", data.gender === "Nữ" ? "" : "Nữ")}
          >
            Nữ
          </SlipCheck>
          &emsp; Điện thoại / Phone: {input("phone", "Điện thoại")}
        </p>
        <p className="row">
          3. Địa chỉ / Address: {input("address", "Địa chỉ")}
        </p>
        <p className="row">
          4. Ngày bắt đầu / Start of treatment:{" "}
          {input("startDate", "Ngày bắt đầu điều trị", "7em")}
          &emsp; Lần khám:{" "}
          <SlipCheck
            checked={data.visitKind === "first"}
            onToggle={() =>
              set("visitKind", data.visitKind === "first" ? "" : "first")
            }
          >
            Lần đầu
          </SlipCheck>
          <SlipCheck
            checked={data.visitKind === "followUp"}
            onToggle={() =>
              set("visitKind", data.visitKind === "followUp" ? "" : "followUp")
            }
          >
            Tái khám lần
          </SlipCheck>
          {input("followUpCount", "Tái khám lần thứ", "2.5em")}
        </p>
      </Section>

      <Section title="II.  TÓM TẮT BỆNH ÁN  /  MEDICAL RECORD SUMMARY">
        <p>5. Tiền sử (bản thân, gia đình, dị ứng) / History:</p>
        {lines("history", "Tiền sử", 2)}
        <p>6. Lý do tới khám / Reason for visit:</p>
        {lines("reason", "Lý do tới khám", 2)}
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
              <td>{input("pulse", "Mạch", "100%")}</td>
              <td>{input("bloodPressure", "Huyết áp", "100%")}</td>
              <td>{input("temperature", "Nhiệt độ", "100%")}</td>
              <td>{input("weight", "Cân nặng", "100%")}</td>
              <td>{input("height", "Chiều cao", "100%")}</td>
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
        {lines("condition", "Tình trạng bệnh", 6)}
        <p>9. Kết quả cận lâm sàng đã có / Available test results:</p>
        {lines("labResults", "Kết quả cận lâm sàng", 2)}
      </Section>

      <Section title="III.  CHẨN ĐOÁN  /  DIAGNOSIS">
        <p>10. Chẩn đoán YHHĐ / Modern medicine diagnosis:</p>
        {lines("modernDiagnosis", "Chẩn đoán YHHĐ", 1)}
        <p>11. Chẩn đoán theo YHCT / Traditional Medicine diagnosis:</p>
        <p className="sub">– Bệnh danh:</p>
        {lines("diseaseName", "Bệnh danh", 1)}
        <p className="sub">– Tạng phủ / Thể bệnh:</p>
        {lines("syndrome", "Tạng phủ, thể bệnh", 1)}
      </Section>

      <Section title="IV.  CHỈ ĐỊNH  /  INDICATION">
        <p>12. Pháp điều trị / Treatment principle:</p>
        {lines("treatmentPrinciple", "Pháp điều trị", 2)}
        <p>13. Chỉ định cận lâm sàng / Tests ordered:</p>
        {lines("testsOrdered", "Chỉ định cận lâm sàng", 1)}
        <p>14. Chỉ định trị liệu / thủ thuật / Therapy:</p>
        {lines("therapy", "Chỉ định trị liệu, thủ thuật", 1)}
        <p>
          15. Đơn thuốc / Prescription:{" "}
          <SlipCheck
            checked={data.rxOral}
            onToggle={() => set("rxOral", !data.rxOral)}
          >
            Thuốc uống
          </SlipCheck>
          <SlipCheck
            checked={data.rxExternal}
            onToggle={() => set("rxExternal", !data.rxExternal)}
          >
            Thuốc dùng ngoài
          </SlipCheck>
          <SlipCheck
            checked={data.rxWestern}
            onToggle={() => set("rxWestern", !data.rxWestern)}
          >
            Thuốc Tây y (kèm đơn riêng)
          </SlipCheck>
        </p>
        {lines("herbs", "Đơn thuốc", 4)}
        <p className="row">
          Số ngày dùng: {input("days", "Số ngày dùng", "4em")} ngày &emsp; Mỗi
          ngày: {input("bagsPerDay", "Số túi mỗi ngày", "4em")} túi &emsp; Ghi
          chú (sắc trước/sau…): {input("prescriptionNote", "Ghi chú đơn thuốc")}
        </p>
      </Section>

      <Section title="V.  LỜI DẶN  /  INSTRUCTION">
        <p className="row">– Kiêng ăn: {input("dietAvoid", "Kiêng ăn")}</p>
        <p className="row">
          – Sinh hoạt, vận động: {input("lifestyle", "Sinh hoạt, vận động")}
        </p>
        <p className="row">
          – Kết hợp điều trị: {input("combinedTreatment", "Kết hợp điều trị")}
        </p>
        <p className="row">– Khác: {input("otherAdvice", "Lời dặn khác")}</p>
        <p>
          – Tuân thủ các lưu ý về ăn uống và sinh hoạt theo lời khuyên của bác
          sĩ.
        </p>
        <p className="row">
          – Hẹn tái khám: sau{" "}
          {input("followUpAfterDays", "Tái khám sau số ngày", "3.5em")} ngày
          dùng thuốc, ngày {input("followUpDate", "Ngày hẹn tái khám", "7em")}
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
