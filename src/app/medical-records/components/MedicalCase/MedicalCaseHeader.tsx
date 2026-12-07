import type { MedicalCaseData } from "./medical-case-types"
import { Field } from "./medical-case-fields"

interface Props {
  data: MedicalCaseData
  set: <K extends keyof MedicalCaseData>(
    key: K,
    value: MedicalCaseData[K]
  ) => void
}

export function MedicalCaseHeader({ data, set }: Props) {
  return (
    <>
      {/* ============ HEADER ============ */}
      <div className="mc-header">
        <div className="mc-header-left">
          <div className="mc-row">
            <label>Sở Y tế:</label>
            <Field
              value={data.soYTe}
              onChange={(v) => set("soYTe", v)}
              className="mc-field-lg"
            />
          </div>
          <div className="mc-row">
            <label>BV:</label>
            <Field
              value={data.benhVien}
              onChange={(v) => set("benhVien", v)}
              className="mc-field-lg"
            />
          </div>
          <div className="mc-row">
            <label>Khoa:</label>
            <Field
              value={data.khoa}
              onChange={(v) => set("khoa", v)}
              className="mc-field-lg"
            />
          </div>
          <div className="mc-row">
            <label>Buồng:</label>
            <Field
              value={data.buong}
              onChange={(v) => set("buong", v)}
              className="mc-field-md"
            />
            <label>Giường:</label>
            <Field
              value={data.giuong}
              onChange={(v) => set("giuong", v)}
              className="mc-field-md"
            />
          </div>
        </div>
        <div className="mc-header-right">
          <div className="mc-row" style={{ justifyContent: "flex-end" }}>
            <label>Số nhập viện:</label>
            <Field
              value={data.soNhapVien}
              onChange={(v) => set("soNhapVien", v)}
              className="mc-field-md"
            />
          </div>
          <div className="mc-row" style={{ justifyContent: "flex-end" }}>
            <label>Số lưu trữ:</label>
            <Field
              value={data.soLuuTru}
              onChange={(v) => set("soLuuTru", v)}
              className="mc-field-md"
            />
          </div>
          <div className="mc-row" style={{ justifyContent: "flex-end" }}>
            <label>Mã số bệnh tật:</label>
            <Field
              value={data.maSoBenhTat}
              onChange={(v) => set("maSoBenhTat", v)}
              className="mc-field-md"
            />
          </div>
        </div>
      </div>

      {/* ============ TITLE ============ */}
      <div className="mc-title">
        <h2>BỆNH ÁN NGOẠI TRÚ</h2>
        <h3>Y HỌC CỔ TRUYỀN</h3>
      </div>
    </>
  )
}
